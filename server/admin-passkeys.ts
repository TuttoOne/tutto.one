/**
 * Passkey sign-in for /admin (WebAuthn, via @simplewebauthn/server).
 *
 * A passkey replaces both login steps: the device itself checks Face ID,
 * Touch ID or a PIN (userVerification "required"), and the key is bound to
 * the site's domain so it can't be phished. Password + authenticator code
 * keeps working as the fallback.
 *
 * - Adding or removing a passkey needs an admin session (requireAdmin).
 * - Signing in uses discoverable credentials, so the login page never lists
 *   credential IDs to an anonymous visitor.
 * - Challenges travel in a signed 5-minute token and are single-use.
 *
 * Passkeys belong to a domain. In production that's PUBLIC_SITE_URL's host
 * (tutto.one, which also covers www); a passkey made on the Replit preview or
 * on localhost only works there.
 */
import type { Express, Request, Response } from "express";
import { z } from "zod";
import { and, eq, desc } from "drizzle-orm";
import {
  generateRegistrationOptions,
  verifyRegistrationResponse,
  generateAuthenticationOptions,
  verifyAuthenticationResponse,
} from "@simplewebauthn/server";
import type { AuthenticatorTransportFuture } from "@simplewebauthn/server";
import { isoBase64URL, isoUint8Array } from "@simplewebauthn/server/helpers";
import { db } from "./db";
import { adminPasskeys, cohorts, studentPasskeys, students } from "@shared/schema";
import { requireAdmin, issueAdminSession, signStepToken, verifyStepToken } from "./admin-routes";
import { ADMIN_LEARN_EMAIL, requireStudent, startStudentSession } from "./learn-routes";

// Daniel's own enrolment in /learn, opened by the admin passkey (defined in learn-routes).
export { ADMIN_LEARN_EMAIL };

const RP_NAME = "Tutto Admin";
// One admin, so every passkey belongs to the same WebAuthn user.
const ADMIN_USER_ID = isoUint8Array.fromUTF8String("tutto-admin");

function relyingParty(req: Request): { rpID: string; origins: string[] } {
  if (process.env.NODE_ENV === "production") {
    const host = new URL(process.env.PUBLIC_SITE_URL ?? "https://tutto.one").hostname;
    const rpID = host.replace(/^www\./, "");
    return { rpID, origins: [`https://${rpID}`, `https://www.${rpID}`] };
  }
  // Development: whatever host this was opened on (localhost or the Replit preview).
  const host = req.get("host") ?? "localhost";
  const proto = (req.get("x-forwarded-proto") ?? req.protocol).split(",")[0].trim();
  return { rpID: host.split(":")[0], origins: [`${proto}://${host}`] };
}

// Challenges already answered, so a captured response can't be replayed
// inside the token's five minutes. In memory is enough: one server process.
const usedChallenges = new Map<string, number>();
function consumeChallenge(challenge: string): boolean {
  const now = Date.now();
  usedChallenges.forEach((expires, c) => {
    if (expires < now) usedChallenges.delete(c);
  });
  if (usedChallenges.has(challenge)) return false;
  usedChallenges.set(challenge, now + 6 * 60 * 1000);
  return true;
}

type ChallengePayload = { purpose: "passkey-register" | "passkey-login"; challenge: string };

function readChallenge(token: string, purpose: ChallengePayload["purpose"]): string | null {
  const payload = verifyStepToken<ChallengePayload>(token);
  if (!payload || payload.purpose !== purpose) return null;
  if (!consumeChallenge(payload.challenge)) return null;
  return payload.challenge;
}

const parseTransports = (t: string | null): AuthenticatorTransportFuture[] | undefined =>
  t ? (JSON.parse(t) as AuthenticatorTransportFuture[]) : undefined;

const verifyBody = z.object({
  challengeToken: z.string(),
  response: z.any(),
});

export function registerAdminPasskeyRoutes(app: Express) {
  // ── Managing passkeys (signed in) ──────────────────────────────────────────

  app.get("/api/admin/passkeys", requireAdmin, async (_req, res) => {
    const rows = await db
      .select({
        id: adminPasskeys.id,
        name: adminPasskeys.name,
        createdAt: adminPasskeys.createdAt,
        lastUsedAt: adminPasskeys.lastUsedAt,
      })
      .from(adminPasskeys)
      .orderBy(desc(adminPasskeys.createdAt));
    res.json(rows);
  });

  app.post("/api/admin/passkeys/register/options", requireAdmin, async (req, res) => {
    try {
      const { rpID } = relyingParty(req);
      const existing = await db.select().from(adminPasskeys);
      const options = await generateRegistrationOptions({
        rpName: RP_NAME,
        rpID,
        userID: ADMIN_USER_ID,
        userName: "admin",
        userDisplayName: "Tutto admin",
        attestationType: "none",
        excludeCredentials: existing.map((p) => ({
          id: p.credentialId,
          transports: parseTransports(p.transports),
        })),
        authenticatorSelection: { residentKey: "required", userVerification: "required" },
      });
      const challengeToken = signStepToken({ purpose: "passkey-register", challenge: options.challenge });
      res.json({ options, challengeToken });
    } catch (error) {
      console.error("Passkey register options error:", error);
      res.status(500).json({ error: "Couldn't start adding a passkey" });
    }
  });

  app.post("/api/admin/passkeys/register/verify", requireAdmin, async (req, res) => {
    try {
      const body = verifyBody.extend({ name: z.string().trim().min(1).max(60) }).parse(req.body);
      const expectedChallenge = readChallenge(body.challengeToken, "passkey-register");
      if (!expectedChallenge) {
        return res.status(400).json({ error: "That took too long. Try again." });
      }
      const { rpID, origins } = relyingParty(req);
      const verification = await verifyRegistrationResponse({
        response: body.response,
        expectedChallenge,
        expectedOrigin: origins,
        expectedRPID: rpID,
        requireUserVerification: true,
      });
      if (!verification.verified || !verification.registrationInfo) {
        return res.status(400).json({ error: "The passkey couldn't be verified" });
      }
      const { credential } = verification.registrationInfo;
      const [row] = await db
        .insert(adminPasskeys)
        .values({
          credentialId: credential.id,
          publicKey: isoBase64URL.fromBuffer(credential.publicKey),
          counter: credential.counter,
          transports: credential.transports ? JSON.stringify(credential.transports) : null,
          name: body.name,
        })
        .returning({ id: adminPasskeys.id, name: adminPasskeys.name });
      res.json(row);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Give the passkey a name" });
      }
      console.error("Passkey register verify error:", error);
      res.status(400).json({ error: "The passkey couldn't be verified" });
    }
  });

  app.delete("/api/admin/passkeys/:id", requireAdmin, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: "Invalid id" });
    const deleted = await db.delete(adminPasskeys).where(eq(adminPasskeys.id, id)).returning({ id: adminPasskeys.id });
    if (!deleted.length) return res.status(404).json({ error: "Not found" });
    res.json({ success: true });
  });

  // ── Signing in with a passkey ──────────────────────────────────────────────

  app.post("/api/admin/login/passkey/options", async (req, res) => {
    try {
      const { rpID } = relyingParty(req);
      const options = await generateAuthenticationOptions({
        rpID,
        userVerification: "required",
        allowCredentials: [],
      });
      const challengeToken = signStepToken({ purpose: "passkey-login", challenge: options.challenge });
      res.json({ options, challengeToken });
    } catch (error) {
      console.error("Passkey login options error:", error);
      res.status(500).json({ error: "Couldn't start passkey sign-in" });
    }
  });

  app.post("/api/admin/login/passkey/verify", async (req: Request, res: Response) => {
    const result = await checkAdminPasskey(req);
    if (result !== true) return res.status(result.status).json({ error: result.error });
    issueAdminSession(res);
    res.json({ success: true });
  });

  // ── Students' own passkeys (/learn) ────────────────────────────────────────
  // The emailed link is how a student first gets in. From there they can add a
  // passkey on each device and sign in with Face ID, Touch ID or a PIN.

  app.get("/api/learn/passkeys", requireStudent, async (req, res) => {
    const rows = await db
      .select({ id: studentPasskeys.id, name: studentPasskeys.name, createdAt: studentPasskeys.createdAt, lastUsedAt: studentPasskeys.lastUsedAt })
      .from(studentPasskeys)
      .where(eq(studentPasskeys.studentId, req.student!.id))
      .orderBy(desc(studentPasskeys.createdAt));
    res.json(rows);
  });

  app.post("/api/learn/passkeys/register/options", requireStudent, async (req, res) => {
    try {
      const student = req.student!;
      const { rpID } = relyingParty(req);
      const existing = await db.select().from(studentPasskeys).where(eq(studentPasskeys.studentId, student.id));
      const options = await generateRegistrationOptions({
        rpName: "Tutto",
        rpID,
        userID: isoUint8Array.fromUTF8String(`student-${student.id}`),
        userName: student.email,
        userDisplayName: student.name,
        attestationType: "none",
        excludeCredentials: existing.map((p) => ({ id: p.credentialId, transports: parseTransports(p.transports) })),
        authenticatorSelection: { residentKey: "required", userVerification: "required" },
      });
      const challengeToken = signStepToken({ purpose: "passkey-register", challenge: options.challenge, sid: student.id });
      res.json({ options, challengeToken });
    } catch (error) {
      console.error("Student passkey register options error:", error);
      res.status(500).json({ error: "Couldn't start adding a passkey" });
    }
  });

  app.post("/api/learn/passkeys/register/verify", requireStudent, async (req, res) => {
    try {
      const student = req.student!;
      const body = verifyBody.extend({ name: z.string().trim().min(1).max(60) }).parse(req.body);
      // The challenge was issued to this student, so a token can't be carried to another account.
      const payload = verifyStepToken<ChallengePayload & { sid?: number }>(body.challengeToken);
      if (!payload || payload.purpose !== "passkey-register" || payload.sid !== student.id || !consumeChallenge(payload.challenge)) {
        return res.status(400).json({ error: "That took too long. Try again." });
      }
      const { rpID, origins } = relyingParty(req);
      const verification = await verifyRegistrationResponse({
        response: body.response,
        expectedChallenge: payload.challenge,
        expectedOrigin: origins,
        expectedRPID: rpID,
        requireUserVerification: true,
      });
      if (!verification.verified || !verification.registrationInfo) {
        return res.status(400).json({ error: "The passkey couldn't be verified" });
      }
      const { credential } = verification.registrationInfo;
      const [row] = await db
        .insert(studentPasskeys)
        .values({
          studentId: student.id,
          credentialId: credential.id,
          publicKey: isoBase64URL.fromBuffer(credential.publicKey),
          counter: credential.counter,
          transports: credential.transports ? JSON.stringify(credential.transports) : null,
          name: body.name,
        })
        .returning({ id: studentPasskeys.id, name: studentPasskeys.name });
      res.json(row);
    } catch (error) {
      if (error instanceof z.ZodError) return res.status(400).json({ error: "Give the passkey a name" });
      console.error("Student passkey register verify error:", error);
      res.status(400).json({ error: "The passkey couldn't be verified" });
    }
  });

  app.delete("/api/learn/passkeys/:id", requireStudent, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: "Invalid id" });
    const deleted = await db
      .delete(studentPasskeys)
      .where(and(eq(studentPasskeys.id, id), eq(studentPasskeys.studentId, req.student!.id)))
      .returning({ id: studentPasskeys.id });
    if (!deleted.length) return res.status(404).json({ error: "Not found" });
    res.json({ success: true });
  });

  // The same challenge as the admin sign-in: one button on /learn, and the
  // server works out whose passkey it is.
  app.post("/api/learn/login/passkey/options", async (req, res) => {
    try {
      const { rpID } = relyingParty(req);
      const options = await generateAuthenticationOptions({ rpID, userVerification: "required", allowCredentials: [] });
      const challengeToken = signStepToken({ purpose: "passkey-login", challenge: options.challenge });
      res.json({ options, challengeToken });
    } catch (error) {
      console.error("Student passkey login options error:", error);
      res.status(500).json({ error: "Couldn't start passkey sign-in" });
    }
  });

  // Signing in to /learn with a passkey. A student's own passkey opens their
  // account. Daniel's admin passkey opens his own student account (the one
  // enrolled with ADMIN_LEARN_EMAIL), so he needn't wait for an emailed link.
  // Admin can already see and change every student, so this gives the admin
  // passkey nothing it didn't have.
  app.post("/api/learn/login/passkey", async (req: Request, res: Response) => {
    const own = await checkStudentPasskey(req);
    if (own !== null) {
      if ("status" in own) return res.status(own.status).json({ error: own.error });
      await db.update(students).set({ lastLoginAt: new Date() }).where(eq(students.id, own.studentId));
      startStudentSession(res, own.studentId);
      return res.json({ ok: true });
    }
    const result = await checkAdminPasskey(req);
    if (result !== true) return res.status(result.status).json({ error: result.error });
    const matches = await db.select().from(students).where(eq(students.email, ADMIN_LEARN_EMAIL));
    const student = matches.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())[0] ?? (await enrolOwner());
    await db.update(students).set({ lastLoginAt: new Date() }).where(eq(students.id, student.id));
    startStudentSession(res, student.id);
    res.json({ ok: true });
  });
}

type CheckFailure = { status: number; error: string };

const OWNER_COHORT = "test-daniel";

/**
 * The first time the admin passkey signs in to /learn with no enrolment under
 * ADMIN_LEARN_EMAIL, enrol that address in Daniel's private test cohort (made
 * if it's missing). From there the "View as" switch shows any real cohort, so
 * he never needs to be a student in one. Nothing is mailed.
 */
async function enrolOwner() {
  let [cohort] = await db.select({ id: cohorts.id }).from(cohorts).where(eq(cohorts.slug, OWNER_COHORT));
  if (!cohort) {
    [cohort] = await db.insert(cohorts).values({
      slug: OWNER_COHORT,
      name: "Test (Daniel)",
      organisation: null,
      programmeKey: "praxis-team-path",
      timezone: "Europe/Paris",
      sessionMinutes: 60,
      meetUrl: null,
      status: "active",
    }).returning({ id: cohorts.id });
  }
  const [student] = await db.insert(students).values({ name: "Daniel", email: ADMIN_LEARN_EMAIL, cohortId: cohort.id }).returning();
  return student;
}

/**
 * A /learn sign-in with one of the students' passkeys. Null when the passkey
 * isn't a student's (it may be the admin's), so the caller can try that next.
 * The challenge is only spent here once we know the passkey is a student's.
 */
async function checkStudentPasskey(req: Request): Promise<{ studentId: number } | CheckFailure | null> {
  const notRecognised: CheckFailure = { status: 401, error: "That passkey isn't recognised" };
  const parsed = verifyBody.safeParse(req.body);
  if (!parsed.success) return { status: 400, error: "Invalid request" };
  const body = parsed.data;
  const credentialId = typeof body.response?.id === "string" ? body.response.id : null;
  if (!credentialId) return notRecognised;
  const [passkey] = await db.select().from(studentPasskeys).where(eq(studentPasskeys.credentialId, credentialId));
  if (!passkey) return null;
  try {
    const expectedChallenge = readChallenge(body.challengeToken, "passkey-login");
    if (!expectedChallenge) return { status: 401, error: "That took too long. Try again." };
    const { rpID, origins } = relyingParty(req);
    const verification = await verifyAuthenticationResponse({
      response: body.response,
      expectedChallenge,
      expectedOrigin: origins,
      expectedRPID: rpID,
      requireUserVerification: true,
      credential: {
        id: passkey.credentialId,
        publicKey: isoBase64URL.toBuffer(passkey.publicKey),
        counter: passkey.counter,
        transports: parseTransports(passkey.transports),
      },
    });
    if (!verification.verified) return notRecognised;
    const [student] = await db.select({ id: students.id }).from(students).where(eq(students.id, passkey.studentId));
    if (!student) return notRecognised;
    await db
      .update(studentPasskeys)
      .set({ counter: verification.authenticationInfo.newCounter, lastUsedAt: new Date() })
      .where(eq(studentPasskeys.id, passkey.id));
    return { studentId: student.id };
  } catch (error) {
    console.error("Student passkey login verify error:", error);
    return notRecognised;
  }
}

/** Verifies a passkey sign-in response against the admin's passkeys. */
async function checkAdminPasskey(req: Request): Promise<true | CheckFailure> {
  const notRecognised: CheckFailure = { status: 401, error: "That passkey isn't recognised" };
  try {
    const body = verifyBody.parse(req.body);
    const credentialId = typeof body.response?.id === "string" ? body.response.id : null;
    if (!credentialId) return notRecognised;

    const expectedChallenge = readChallenge(body.challengeToken, "passkey-login");
    if (!expectedChallenge) return { status: 401, error: "That took too long. Try again." };

    const [passkey] = await db.select().from(adminPasskeys).where(eq(adminPasskeys.credentialId, credentialId));
    if (!passkey) return notRecognised;

    const { rpID, origins } = relyingParty(req);
    const verification = await verifyAuthenticationResponse({
      response: body.response,
      expectedChallenge,
      expectedOrigin: origins,
      expectedRPID: rpID,
      requireUserVerification: true,
      credential: {
        id: passkey.credentialId,
        publicKey: isoBase64URL.toBuffer(passkey.publicKey),
        counter: passkey.counter,
        transports: parseTransports(passkey.transports),
      },
    });
    if (!verification.verified) return notRecognised;

    await db
      .update(adminPasskeys)
      .set({ counter: verification.authenticationInfo.newCounter, lastUsedAt: new Date() })
      .where(eq(adminPasskeys.id, passkey.id));
    return true;
  } catch (error) {
    if (error instanceof z.ZodError) return { status: 400, error: "Invalid request" };
    console.error("Passkey login verify error:", error);
    return notRecognised;
  }
}
