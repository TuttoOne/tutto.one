/**
 * /learn: the students' side of a programme, and the admin side of cohorts.
 *
 * Students sign in with a link we email them, never a password. The link
 * carries a random token; only its sha256 is stored, it works once, and the
 * page at /learn/auth trades it for a cookie with a POST only when the student
 * presses a button, so a mail scanner that opens the link (even one that runs
 * the page's script) can't use it up.
 */
import type { Express, Request, Response, NextFunction } from "express";
import { createHash, randomBytes } from "crypto";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { and, asc, desc, eq, gt, inArray, isNull } from "drizzle-orm";
import { db } from "./db";
import { requireAdmin } from "./admin-routes";
import { getResend } from "./email/resend";
import { buildSignInEmail, buildWelcomeEmail } from "./email/learn-emails";
import { MAILINGS, getMailing } from "./email/learn-mailings";
import { notifyProfileSaved } from "./email/student-notify";
import {
  cohorts, cohortSessions, students, studentProgress, loginTokens, sharedRecords, studentMailings,
  studentProfileSchema,
  type Cohort, type CohortSession, type Student,
} from "@shared/schema";
import { getProgramme, type Material, type Module } from "@shared/learn-programmes";
import { EVERYONE, LIBRARY_TOPICS, hrefKey, libraryInfo, type LibraryItem } from "@shared/learn-library";
// Built by scripts/build-learn-index.mjs from the handout pages.
import learnIndex from "./learn-index.json";
import { POLICY_VERSION } from "@shared/data-policy";
import { eraseStudent } from "./data-routes";

const COOKIE_NAME = "student_token";

/** Daniel's own enrolment in /learn, the one his admin passkey opens. It can view any cohort's dashboard. */
export const ADMIN_LEARN_EMAIL = (process.env.ADMIN_LEARN_EMAIL ?? "daniel@tutto.one").toLowerCase();
/** Which cohort Daniel's own account is viewing, when it isn't his own. */
const VIEW_COOKIE = "learn_view_cohort";
const isOwner = (student: Student) => student.email.toLowerCase() === ADMIN_LEARN_EMAIL;

/**
 * The student as the dashboard should see them. For Daniel's own account that's
 * whichever cohort he picked (read-only, so his ticks don't land in someone
 * else's programme); for everyone else, themselves.
 */
async function viewedStudent(req: Request, student: Student): Promise<{ student: Student; previewing: boolean }> {
  if (!isOwner(student)) return { student, previewing: false };
  const id = Number(req.cookies?.[VIEW_COOKIE]);
  if (!Number.isInteger(id) || id === student.cohortId) return { student, previewing: false };
  const [cohort] = await db.select({ id: cohorts.id }).from(cohorts).where(eq(cohorts.id, id));
  if (!cohort) return { student, previewing: false };
  return { student: { ...student, cohortId: cohort.id }, previewing: true };
}
const COOKIE_DAYS = 30;
const SIGN_IN_MINUTES = 15;
const WELCOME_LINK_DAYS = 14;

export const JWT_SECRET = (() => {
  const secret = process.env.STUDENT_JWT_SECRET || process.env.ADMIN_JWT_SECRET;
  if (secret) return secret;
  if (process.env.NODE_ENV === "production") {
    console.error("FATAL: STUDENT_JWT_SECRET (or ADMIN_JWT_SECRET) is required in production.");
    process.exit(1);
  }
  console.warn("[learn] no STUDENT_JWT_SECRET set, using an ephemeral dev secret");
  return randomBytes(32).toString("hex");
})();

// The welcome comes from Daniel so replies reach him. tutto.one is verified in
// Resend, so any address on it can send.
const FROM_PERSON = process.env.LEARN_FROM_EMAIL ?? "Daniel Forsthofer <daniel@tutto.one>";
export const FROM_SYSTEM = "Tutto <notifications@tutto.one>";
const REPLY_TO = process.env.NOTIFICATION_EMAIL ?? "daniel@tutto.one";

export function siteUrl(req: Request): string {
  if (process.env.PUBLIC_SITE_URL) return process.env.PUBLIC_SITE_URL.replace(/\/$/, "");
  if (process.env.NODE_ENV === "production") return "https://tutto.one";
  return `${req.protocol}://${req.get("host")}`;
}

export const hash = (token: string) => createHash("sha256").update(token).digest("hex");
export const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? name;

/** The student cookie, after an emailed link or (for Daniel) his admin passkey. */
export function startStudentSession(res: Response, studentId: number) {
  const session = jwt.sign({ sid: studentId }, JWT_SECRET, { expiresIn: `${COOKIE_DAYS}d` });
  res.cookie(COOKIE_NAME, session, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: COOKIE_DAYS * 24 * 60 * 60 * 1000,
  });
}

async function issueToken(studentId: number, minutes: number): Promise<string> {
  const token = randomBytes(32).toString("base64url");
  await db.insert(loginTokens).values({
    studentId,
    tokenHash: hash(token),
    expiresAt: new Date(Date.now() + minutes * 60 * 1000),
  });
  return token;
}

export async function sendMail(opts: { from: string; to: string; subject: string; html: string; text: string }) {
  const resend = getResend();
  if (!resend) {
    // Local verification: the link is the only thing anyone needs from the mail.
    const link = opts.text.match(/https?:\/\/\S+\/learn\/(?:trainer\/)?auth\?token=\S+/)?.[0];
    console.warn(`[learn] RESEND_API_KEY not set, not sending "${opts.subject}" to ${opts.to}. Link: ${link ?? "(none)"}`);
    return;
  }
  const { error } = await resend.emails.send({ ...opts, replyTo: REPLY_TO });
  if (error) throw new Error(error.message);
}

// ── Loading a student's world ────────────────────────────────────────────────

type ModuleView = Module & {
  session: { startsAt: string; endsAt: string; status: string } | null;
  progress: { status: string; practiceNote: string | null };
};

async function loadDashboard(student: Student) {
  const [cohort] = await db.select().from(cohorts).where(eq(cohorts.id, student.cohortId));
  if (!cohort) return null;
  const sessions = await db.select().from(cohortSessions)
    .where(eq(cohortSessions.cohortId, cohort.id))
    .orderBy(asc(cohortSessions.startsAt));
  const progress = await db.select().from(studentProgress).where(eq(studentProgress.studentId, student.id));
  const programme = getProgramme(cohort.programmeKey);
  const shared = await db.select({ id: sharedRecords.id, tool: sharedRecords.tool, title: sharedRecords.title, createdAt: sharedRecords.createdAt })
    .from(sharedRecords).where(eq(sharedRecords.studentId, student.id)).orderBy(desc(sharedRecords.createdAt));

  const modules: ModuleView[] = (programme?.modules ?? []).map((m) => {
    const s = sessions.find((x) => x.moduleNumber === m.number && !x.isSpare);
    const p = progress.find((x) => x.moduleNumber === m.number);
    // The note after a session only shows once we've marked that session done.
    const { afterNote, afterLinks, ...rest } = m;
    return {
      ...rest,
      ...(s?.status === "done" && afterNote ? { afterNote, afterLinks: afterLinks ?? [] } : {}),
      title: s?.titleOverride || m.title,
      session: s ? { startsAt: s.startsAt.toISOString(), endsAt: s.endsAt.toISOString(), status: s.status } : null,
      progress: { status: p?.status ?? "not_started", practiceNote: p?.practiceNote ?? null },
    };
  });

  return {
    student: publicStudent(student),
    cohort: {
      status: cohort.status,
      name: cohort.name,
      organisation: cohort.organisation,
      programmeName: programme?.name ?? cohort.name,
      timezone: cohort.timezone,
      sessionMinutes: cohort.sessionMinutes,
      meetUrl: cohort.meetUrl,
    },
    shared: shared.map((r) => ({ id: r.id, tool: r.tool, title: r.title, createdAt: r.createdAt.toISOString() })),
    policyCurrent: student.policyVersion === POLICY_VERSION,
    spares: sessions.filter((s) => s.isSpare).map((s) => ({ startsAt: s.startsAt.toISOString(), endsAt: s.endsAt.toISOString() })),
    modules,
  };
}

/**
 * Every item in the student's programme once, under the first session it
 * belongs to. The notes after a session only count once that session is done,
 * as on the dashboard (loadDashboard leaves them out before then).
 */
function libraryItems(modules: ModuleView[]): LibraryItem[] {
  const now = Date.now();
  const seen = new Map<string, LibraryItem>();
  const add = (mat: Material, session: number, upcoming: boolean) => {
    const key = hrefKey(mat.href);
    if (seen.has(key)) return;
    const info = libraryInfo(mat.href);
    seen.set(key, {
      label: mat.label, href: mat.href, ...(mat.claude ? { claude: mat.claude } : {}),
      ...info, session, upcoming,
      sections: (learnIndex as Record<string, LibraryItem["sections"]>)[key] ?? [],
    });
  };
  // The next session's reading is already theirs; anything after that is there to read ahead.
  const isPast = (m: ModuleView) => m.progress.status === "done" || (!!m.session && new Date(m.session.endsAt).getTime() < now);
  const next = modules.find((m) => !isPast(m))?.number ?? Infinity;
  for (const m of modules) {
    for (const mat of [...m.materials, ...(m.afterLinks ?? [])]) add(mat, m.number, m.number > next);
  }
  for (const mat of EVERYONE) add(mat, 1, false);
  return Array.from(seen.values());
}

/** What the student sees of their own record. The blurb is ours. */
function publicStudent(s: Student) {
  const { aboutBlurb: _blurb, ...rest } = s;
  return rest;
}

// ── Middleware ───────────────────────────────────────────────────────────────

declare global {
  namespace Express {
    interface Request {
      student?: Student;
    }
  }
}

/** The signed-in student, or null. For routes open to everyone that link to a student when they can. */
export async function studentFromRequest(req: Request): Promise<Student | null> {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) return null;
  try {
    const { sid } = jwt.verify(token, JWT_SECRET) as { sid: number };
    const [student] = await db.select().from(students).where(eq(students.id, sid));
    return student ?? null;
  } catch {
    return null;
  }
}

export async function requireStudent(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) return res.status(401).json({ error: "Unauthorized" });
  try {
    const { sid } = jwt.verify(token, JWT_SECRET) as { sid: number };
    const [student] = await db.select().from(students).where(eq(students.id, sid));
    if (!student) return res.status(401).json({ error: "Unauthorized" });
    req.student = student;
    next();
  } catch {
    return res.status(401).json({ error: "Unauthorized" });
  }
}

/** Marking a session done ticks it off for everyone in the cohort. Their practice notes stay. */
export async function tickOffSession(session: CohortSession) {
  if (session.moduleNumber === null) return;
  const moduleNumber = session.moduleNumber;
  const people = await db.select({ id: students.id }).from(students).where(eq(students.cohortId, session.cohortId));
  const now = new Date();
  for (const p of people) {
    await db.insert(studentProgress)
      .values({ studentId: p.id, moduleNumber, status: "done", updatedAt: now })
      .onConflictDoUpdate({ target: [studentProgress.studentId, studentProgress.moduleNumber], set: { status: "done", updatedAt: now } });
  }
}

/**
 * "Name, email" or "Name <email>", one person per line. Shared by admin and
 * trainers, so both add people the same way.
 */
export async function addStudentLines(cohortId: number, lines: string) {
  const parsed: { name: string; email: string }[] = [];
  const skipped: string[] = [];
  for (const raw of lines.split("\n").map((l) => l.trim()).filter(Boolean)) {
    const email = raw.match(/[^\s<>,;]+@[^\s<>,;]+\.[^\s<>,;]+/)?.[0];
    const name = email ? raw.replace(email, "").replace(/[<>,;]/g, " ").replace(/\s+/g, " ").trim() : "";
    if (!email || !name) skipped.push(raw);
    else parsed.push({ name, email: email.toLowerCase() });
  }
  const added = parsed.length
    ? await db.insert(students).values(parsed.map((p) => ({ ...p, cohortId })))
        .onConflictDoNothing({ target: [students.cohortId, students.email] })
        .returning()
    : [];
  return { added: added.length, skipped };
}

// ── Welcome email (shared by preview and send) ──────────────────────────────

async function welcomeFor(student: Student, cohort: Cohort, signInUrl: string) {
  const programme = getProgramme(cohort.programmeKey);
  const sessions = await db.select().from(cohortSessions)
    .where(eq(cohortSessions.cohortId, cohort.id))
    .orderBy(asc(cohortSessions.startsAt));
  const title = (s: CohortSession) =>
    s.titleOverride || programme?.modules.find((m) => m.number === s.moduleNumber)?.title || "Session";
  const teamSize = (await db.select({ id: students.id }).from(students).where(eq(students.cohortId, cohort.id))).length;
  return buildWelcomeEmail({
    firstName: firstName(student.name),
    programmeName: programme?.name ?? cohort.name,
    isTeam: teamSize > 1,
    timezone: cohort.timezone,
    sessionMinutes: cohort.sessionMinutes,
    meetUrl: cohort.meetUrl,
    sessions: sessions.map((s) => ({ number: s.moduleNumber, title: title(s), startsAt: s.startsAt, isSpare: s.isSpare })),
    signInUrl,
  });
}

// ── Routes ───────────────────────────────────────────────────────────────────

const cohortInput = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().min(1),
  organisation: z.string().nullable().optional(),
  programmeKey: z.string().refine((k) => !!getProgramme(k), "Unknown programme"),
  timezone: z.string().min(1),
  sessionMinutes: z.number().int().positive(),
  meetUrl: z.string().nullable().optional(),
  language: z.string().optional(),
  status: z.enum(["draft", "active", "done"]),
  /** A date (YYYY-MM-DD) from the contract, or null to follow the policy. */
  retainUntil: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional()
    .transform((d): Date | null | undefined => (d === undefined ? undefined : d ? new Date(`${d}T23:59:59Z`) : null)),
});

const sessionInput = z.object({
  moduleNumber: z.number().int().positive().nullable(),
  startsAt: z.coerce.date(),
  endsAt: z.coerce.date(),
  titleOverride: z.string().nullable().optional(),
  status: z.enum(["scheduled", "done", "moved"]).optional(),
  isSpare: z.boolean().optional(),
});

function fail(res: Response, error: unknown, what: string) {
  if (error instanceof z.ZodError) return res.status(400).json({ error: "Invalid input", details: error.errors });
  console.error(`[learn] ${what}:`, error);
  return res.status(500).json({ error: `Failed to ${what}` });
}

export function registerLearnRoutes(app: Express) {
  // ── Sign-in ──

  // Always answers the same way, so the form can't be used to find out who's enrolled.
  app.post("/api/learn/login", async (req, res) => {
    try {
      const { email } = z.object({ email: z.string().email() }).parse(req.body);
      const matches = await db.select().from(students).where(eq(students.email, email.trim().toLowerCase()));
      // Someone in two cohorts gets the most recent one.
      const student = matches.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())[0];
      if (student) {
        // A draft cohort (not paid yet) can still sign in and see the programme, read-only.
        const [cohort] = await db.select().from(cohorts).where(eq(cohorts.id, student.cohortId));
        if (cohort) {
          const token = await issueToken(student.id, SIGN_IN_MINUTES);
          const mail = buildSignInEmail({
            firstName: firstName(student.name),
            signInUrl: `${siteUrl(req)}/learn/auth?token=${token}`,
          });
          await sendMail({ from: FROM_SYSTEM, to: student.email, ...mail });
        }
      }
      res.json({ ok: true });
    } catch (error) {
      if (error instanceof z.ZodError) return res.status(400).json({ error: "Please enter a valid email address" });
      fail(res, error, "send the sign-in link");
    }
  });

  app.post("/api/learn/auth", async (req, res) => {
    try {
      const { token } = z.object({ token: z.string().min(10) }).parse(req.body);
      const [row] = await db.select().from(loginTokens).where(and(
        eq(loginTokens.tokenHash, hash(token)),
        isNull(loginTokens.usedAt),
        gt(loginTokens.expiresAt, new Date()),
      ));
      if (!row) return res.status(401).json({ error: "This link has expired or has already been used." });
      await db.update(loginTokens).set({ usedAt: new Date() }).where(eq(loginTokens.id, row.id));
      await db.update(students).set({ lastLoginAt: new Date() }).where(eq(students.id, row.studentId));

      startStudentSession(res, row.studentId);
      res.json({ ok: true });
    } catch (error) {
      fail(res, error, "sign in");
    }
  });

  app.post("/api/learn/logout", (_req, res) => {
    res.clearCookie(COOKIE_NAME);
    res.clearCookie(VIEW_COOKIE);
    res.json({ ok: true });
  });

  // ── The student's own data ──

  app.get("/api/learn/me", requireStudent, async (req, res) => {
    try {
      const { student, previewing } = await viewedStudent(req, req.student!);
      const data = await loadDashboard(student);
      if (!data) return res.status(404).json({ error: "Not found" });
      res.json({ ...data, viewer: { canSwitch: isOwner(req.student!), previewing, cohortId: student.cohortId } });
    } catch (error) {
      fail(res, error, "load the dashboard");
    }
  });

  // Daniel's own account: the cohorts he can view, and switching between them.
  app.get("/api/learn/view-cohorts", requireStudent, async (req, res) => {
    if (!isOwner(req.student!)) return res.status(403).json({ error: "Forbidden" });
    const rows = await db.select({ id: cohorts.id, name: cohorts.name, status: cohorts.status }).from(cohorts).orderBy(asc(cohorts.name));
    res.json({ own: req.student!.cohortId, cohorts: rows });
  });

  app.post("/api/learn/view-cohort", requireStudent, async (req, res) => {
    if (!isOwner(req.student!)) return res.status(403).json({ error: "Forbidden" });
    const parsed = z.object({ cohortId: z.number().int().nullable() }).safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid request" });
    const { cohortId } = parsed.data;
    if (cohortId === null || cohortId === req.student!.cohortId) {
      res.clearCookie(VIEW_COOKIE);
    } else {
      res.cookie(VIEW_COOKIE, String(cohortId), {
        httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", maxAge: COOKIE_DAYS * 24 * 60 * 60 * 1000,
      });
    }
    res.json({ ok: true });
  });

  // The Library view: everything they've been given, with its text, so it can be searched in one place.
  app.get("/api/learn/library", requireStudent, async (req, res) => {
    try {
      const data = await loadDashboard((await viewedStudent(req, req.student!)).student);
      if (!data) return res.status(404).json({ error: "Not found" });
      res.json({ topics: LIBRARY_TOPICS, items: libraryItems(data.modules) });
    } catch (error) {
      fail(res, error, "load the library");
    }
  });

  app.put("/api/learn/profile", requireStudent, async (req, res) => {
    try {
      const profile = studentProfileSchema.parse(req.body);
      const [updated] = await db.update(students)
        .set({ ...profile, profileCompletedAt: req.student!.profileCompletedAt ?? new Date() })
        .where(eq(students.id, req.student!.id))
        .returning();
      res.json({ student: publicStudent(updated) });
      const [cohort] = await db.select({ name: cohorts.name }).from(cohorts).where(eq(cohorts.id, updated.cohortId));
      notifyProfileSaved({
        siteUrl: siteUrl(req),
        cohortName: cohort?.name ?? null,
        firstTime: !req.student!.profileCompletedAt,
        email: updated.email,
        profile,
      });
    } catch (error) {
      fail(res, error, "save the profile");
    }
  });

  app.put("/api/learn/progress/:module", requireStudent, async (req, res) => {
    try {
      if ((await viewedStudent(req, req.student!)).previewing) {
        return res.status(403).json({ error: "You're viewing another cohort. Switch back to your own to tick sessions off." });
      }
      const [cohort] = await db.select({ status: cohorts.status }).from(cohorts).where(eq(cohorts.id, req.student!.cohortId));
      if (cohort?.status === "draft") return res.status(403).json({ error: "Your account isn't active yet." });
      const moduleNumber = z.coerce.number().int().positive().parse(req.params.module);
      const { status, practiceNote } = z.object({
        status: z.enum(["not_started", "in_progress", "done"]),
        practiceNote: z.string().max(5000).nullable().optional(),
      }).parse(req.body);
      const set = { status, updatedAt: new Date(), ...(practiceNote !== undefined ? { practiceNote } : {}) };
      await db.insert(studentProgress)
        .values({ studentId: req.student!.id, moduleNumber, ...set })
        .onConflictDoUpdate({ target: [studentProgress.studentId, studentProgress.moduleNumber], set });
      res.json({ ok: true });
    } catch (error) {
      fail(res, error, "save progress");
    }
  });

  app.post("/api/learn/consent", requireStudent, async (req, res) => {
    try {
      const { version } = z.object({ version: z.literal(POLICY_VERSION) }).parse(req.body);
      await db.update(students).set({ policyVersion: version, policyAcceptedAt: new Date() }).where(eq(students.id, req.student!.id));
      res.json({ ok: true });
    } catch (error) {
      fail(res, error, "record your agreement");
    }
  });

  // ── Admin ──

  app.get("/api/admin/learn/cohorts", requireAdmin, async (_req, res) => {
    try {
      const all = await db.select().from(cohorts).orderBy(asc(cohorts.createdAt));
      const ids = all.map((c) => c.id);
      const sessions = ids.length
        ? await db.select().from(cohortSessions).where(inArray(cohortSessions.cohortId, ids)).orderBy(asc(cohortSessions.startsAt))
        : [];
      const people = ids.length
        ? await db.select().from(students).where(inArray(students.cohortId, ids)).orderBy(asc(students.createdAt))
        : [];
      const pids = people.map((p) => p.id);
      const progress = pids.length
        ? await db.select().from(studentProgress).where(inArray(studentProgress.studentId, pids))
        : [];
      const shared = pids.length
        ? await db.select({ id: sharedRecords.id, studentId: sharedRecords.studentId, tool: sharedRecords.tool, title: sharedRecords.title, createdAt: sharedRecords.createdAt })
          .from(sharedRecords).where(inArray(sharedRecords.studentId, pids)).orderBy(desc(sharedRecords.createdAt))
        : [];
      const mailed = pids.length
        ? await db.select().from(studentMailings).where(inArray(studentMailings.studentId, pids))
        : [];
      res.json(all.map((c) => ({
        ...c,
        programme: getProgramme(c.programmeKey) ?? null,
        sessions: sessions.filter((s) => s.cohortId === c.id),
        students: people.filter((p) => p.cohortId === c.id).map((p) => ({
          ...p,
          progress: progress.filter((x) => x.studentId === p.id),
          shared: shared.filter((x) => x.studentId === p.id),
          mailings: mailed.filter((x) => x.studentId === p.id).map((x) => ({ mailing: x.mailing, sentAt: x.sentAt })),
        })),
      })));
    } catch (error) {
      fail(res, error, "list cohorts");
    }
  });

  app.post("/api/admin/learn/cohorts", requireAdmin, async (req, res) => {
    try {
      const data = cohortInput.parse(req.body);
      const [cohort] = await db.insert(cohorts).values(data).returning();
      res.json(cohort);
    } catch (error) {
      fail(res, error, "create the cohort");
    }
  });

  app.patch("/api/admin/learn/cohorts/:id", requireAdmin, async (req, res) => {
    try {
      const id = z.coerce.number().int().parse(req.params.id);
      const data = cohortInput.partial().parse(req.body);
      const [cohort] = await db.update(cohorts).set(data).where(eq(cohorts.id, id)).returning();
      res.json(cohort);
    } catch (error) {
      fail(res, error, "update the cohort");
    }
  });

  app.post("/api/admin/learn/cohorts/:id/sessions", requireAdmin, async (req, res) => {
    try {
      const cohortId = z.coerce.number().int().parse(req.params.id);
      const data = sessionInput.parse(req.body);
      const [session] = await db.insert(cohortSessions).values({ ...data, cohortId }).returning();
      res.json(session);
    } catch (error) {
      fail(res, error, "add the session");
    }
  });

  app.patch("/api/admin/learn/sessions/:id", requireAdmin, async (req, res) => {
    try {
      const id = z.coerce.number().int().parse(req.params.id);
      const data = sessionInput.partial().parse(req.body);
      const [session] = await db.update(cohortSessions).set(data).where(eq(cohortSessions.id, id)).returning();
      if (session && data.status === "done") await tickOffSession(session);
      res.json(session);
    } catch (error) {
      fail(res, error, "update the session");
    }
  });

  app.delete("/api/admin/learn/sessions/:id", requireAdmin, async (req, res) => {
    try {
      const id = z.coerce.number().int().parse(req.params.id);
      await db.delete(cohortSessions).where(eq(cohortSessions.id, id));
      res.json({ ok: true });
    } catch (error) {
      fail(res, error, "delete the session");
    }
  });

  // One person per line: "Name, email" or "Name <email>".
  app.post("/api/admin/learn/cohorts/:id/students", requireAdmin, async (req, res) => {
    try {
      const cohortId = z.coerce.number().int().parse(req.params.id);
      const { lines } = z.object({ lines: z.string() }).parse(req.body);
      res.json(await addStudentLines(cohortId, lines));
    } catch (error) {
      fail(res, error, "add the students");
    }
  });

  app.patch("/api/admin/learn/students/:id", requireAdmin, async (req, res) => {
    try {
      const id = z.coerce.number().int().parse(req.params.id);
      const data = studentProfileSchema.partial().extend({
        email: z.string().email().transform((e) => e.toLowerCase()).optional(),
        aboutBlurb: z.string().max(5000).nullable().optional(),
      }).parse(req.body);
      const [student] = await db.update(students).set(data).where(eq(students.id, id)).returning();
      res.json(student);
    } catch (error) {
      fail(res, error, "update the student");
    }
  });

  // Removing a student is a deletion under the data policy: everything in that student
  // record goes, and the deletion log keeps a record that it happened.
  app.delete("/api/admin/learn/students/:id", requireAdmin, async (req, res) => {
    try {
      const id = z.coerce.number().int().parse(req.params.id);
      const entry = await eraseStudent(id, "Removed from a cohort in admin");
      if (!entry) return res.status(404).json({ error: "Not found" });
      res.json({ ok: true, reference: entry.reference });
    } catch (error) {
      fail(res, error, "remove the student");
    }
  });

  async function studentAndCohort(id: number) {
    const [student] = await db.select().from(students).where(eq(students.id, id));
    if (!student) return null;
    const [cohort] = await db.select().from(cohorts).where(eq(cohorts.id, student.cohortId));
    return cohort ? { student, cohort } : null;
  }

  // The welcome exactly as it would go, with a placeholder where the link goes.
  app.get("/api/admin/learn/students/:id/welcome-preview", requireAdmin, async (req, res) => {
    try {
      const found = await studentAndCohort(z.coerce.number().int().parse(req.params.id));
      if (!found) return res.status(404).send("Not found");
      const mail = await welcomeFor(found.student, found.cohort, `${siteUrl(req)}/learn/auth?token=PREVIEW`);
      res.type("html").send(mail.html);
    } catch (error) {
      fail(res, error, "preview the welcome");
    }
  });

  app.post("/api/admin/learn/students/:id/invite", requireAdmin, async (req, res) => {
    try {
      const found = await studentAndCohort(z.coerce.number().int().parse(req.params.id));
      if (!found) return res.status(404).json({ error: "Not found" });
      // A draft cohort hasn't signed yet. Nothing goes out until it's set to active.
      if (found.cohort.status === "draft") {
        return res.status(409).json({ error: "This cohort is still a draft. Set it to active before inviting anyone." });
      }
      const token = await issueToken(found.student.id, WELCOME_LINK_DAYS * 24 * 60);
      const mail = await welcomeFor(found.student, found.cohort, `${siteUrl(req)}/learn/auth?token=${token}`);
      await sendMail({ from: FROM_PERSON, to: found.student.email, ...mail });
      const [student] = await db.update(students).set({ invitedAt: new Date() })
        .where(eq(students.id, found.student.id)).returning();
      res.json(student);
    } catch (error) {
      fail(res, error, "send the invite");
    }
  });
  // ── Update emails (server/email/learn-mailings.ts) ──
  // They go only to students who have had their welcome, in cohorts that aren't drafts,
  // and student_mailings makes sure nobody gets the same one twice.

  app.get("/api/admin/learn/mailings", requireAdmin, (_req, res) => {
    res.json(MAILINGS.map((m) => ({ key: m.key, label: m.label, audience: m.audience ?? "cohort" })));
  });

  app.get("/api/admin/learn/mailings/:key/preview", requireAdmin, (req, res) => {
    const mailing = getMailing(String(req.params.key));
    if (!mailing) return res.status(404).send("Not found");
    const site = siteUrl(req);
    res.type("html").send(mailing.build({ firstName: "Alex", signInUrl: `${site}/learn/auth?token=PREVIEW`, site, teamSize: 4 }).html);
  });

  app.post("/api/admin/learn/cohorts/:id/mailings/:key", requireAdmin, async (req, res) => {
    try {
      const mailing = getMailing(String(req.params.key));
      if (!mailing || mailing.audience === "one") return res.status(404).json({ error: "Unknown mailing" });
      const cohortId = z.coerce.number().int().parse(req.params.id);
      const [cohort] = await db.select().from(cohorts).where(eq(cohorts.id, cohortId));
      if (!cohort) return res.status(404).json({ error: "Not found" });
      if (cohort.status === "draft") {
        return res.status(409).json({ error: "This cohort is still a draft. Set it to active before mailing anyone." });
      }
      const people = await db.select().from(students).where(eq(students.cohortId, cohortId));
      const done = new Set((people.length
        ? await db.select().from(studentMailings).where(and(inArray(studentMailings.studentId, people.map((p) => p.id)), eq(studentMailings.mailing, mailing.key)))
        : []).map((x) => x.studentId));
      const site = siteUrl(req);
      let sent = 0;
      const failed: string[] = [];
      for (const s of people) {
        if (!s.invitedAt || done.has(s.id)) continue;
        try {
          const token = await issueToken(s.id, WELCOME_LINK_DAYS * 24 * 60);
          const mail = mailing.build({ firstName: firstName(s.name), signInUrl: `${site}/learn/auth?token=${token}`, site, teamSize: people.length });
          await sendMail({ from: FROM_PERSON, to: s.email, ...mail });
          await db.insert(studentMailings).values({ studentId: s.id, mailing: mailing.key }).onConflictDoNothing();
          sent++;
        } catch (error) {
          console.error(`[learn] mailing ${mailing.key} to student ${s.id}:`, error);
          failed.push(s.name);
        }
      }
      res.json({ sent, failed });
    } catch (error) {
      fail(res, error, "send the mailing");
    }
  });

  // A one-person mailing (audience "one"), sent from that student's row.
  app.post("/api/admin/learn/students/:id/mailings/:key", requireAdmin, async (req, res) => {
    try {
      const mailing = getMailing(String(req.params.key));
      if (!mailing || mailing.audience !== "one") return res.status(404).json({ error: "Unknown mailing" });
      const found = await studentAndCohort(z.coerce.number().int().parse(req.params.id));
      if (!found) return res.status(404).json({ error: "Not found" });
      if (found.cohort.status === "draft") {
        return res.status(409).json({ error: "This cohort is still a draft. Set it to active before mailing anyone." });
      }
      const [had] = await db.select().from(studentMailings)
        .where(and(eq(studentMailings.studentId, found.student.id), eq(studentMailings.mailing, mailing.key)));
      if (had) return res.status(409).json({ error: "They've already had this one." });
      const teamSize = (await db.select({ id: students.id }).from(students).where(eq(students.cohortId, found.cohort.id))).length;
      const site = siteUrl(req);
      const token = await issueToken(found.student.id, WELCOME_LINK_DAYS * 24 * 60);
      const mail = mailing.build({ firstName: firstName(found.student.name), signInUrl: `${site}/learn/auth?token=${token}`, site, teamSize });
      await sendMail({ from: FROM_PERSON, to: found.student.email, ...mail });
      await db.insert(studentMailings).values({ studentId: found.student.id, mailing: mailing.key }).onConflictDoNothing();
      res.json({ sent: 1 });
    } catch (error) {
      fail(res, error, "send the mailing");
    }
  });
}
