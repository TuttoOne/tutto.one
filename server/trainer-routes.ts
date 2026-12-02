/**
 * Trainers: the people who teach a cohort (Rox, and later other Praxis
 * trainers). A trainer signs in at /learn/trainer with an emailed link, like a
 * student, and sees only the cohorts admin has assigned them to.
 *
 * What a trainer can do, and nothing more:
 * - see their cohorts: dates, the people in them, profiles and progress
 * - mark a session scheduled, done or moved
 * - add people to the cohort
 *
 * Inviting, mailing, removing people, editing a cohort and everything else in
 * admin stays behind requireAdmin. Trainers never get an admin session.
 */
import type { Express, Request, Response, NextFunction } from "express";
import { createHash, randomBytes } from "crypto";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { and, asc, eq, gt, inArray, isNull } from "drizzle-orm";
import { db } from "./db";
import { requireAdmin } from "./admin-routes";
import { buildSignInEmail } from "./email/learn-emails";
import {
  JWT_SECRET, FROM_SYSTEM, hash, firstName, sendMail, siteUrl, tickOffSession, addStudentLines,
} from "./learn-routes";
import {
  cohorts, cohortSessions, students, studentProgress, trainers, cohortTrainers, trainerLoginTokens,
  type Trainer,
} from "@shared/schema";
import { getProgramme } from "@shared/learn-programmes";

const COOKIE_NAME = "trainer_token";
const COOKIE_DAYS = 14;
const SIGN_IN_MINUTES = 15;

// Its own key, derived from the learn secret, so a trainer cookie can never
// pass as a student's or the other way round.
const TRAINER_SECRET = createHash("sha256").update(`${JWT_SECRET}:trainer`).digest("hex");

declare global {
  namespace Express {
    interface Request {
      trainer?: Trainer;
    }
  }
}

async function requireTrainer(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) return res.status(401).json({ error: "Unauthorized" });
  try {
    const { tid } = jwt.verify(token, TRAINER_SECRET) as { tid: number };
    if (!Number.isInteger(tid)) return res.status(401).json({ error: "Unauthorized" });
    const [trainer] = await db.select().from(trainers).where(eq(trainers.id, tid));
    if (!trainer) return res.status(401).json({ error: "Unauthorized" });
    req.trainer = trainer;
    next();
  } catch {
    return res.status(401).json({ error: "Unauthorized" });
  }
}

/** The ids of the cohorts this trainer is assigned to. */
async function cohortIdsFor(trainerId: number): Promise<number[]> {
  const rows = await db.select({ cohortId: cohortTrainers.cohortId }).from(cohortTrainers)
    .where(eq(cohortTrainers.trainerId, trainerId));
  return rows.map((r) => r.cohortId);
}

function fail(res: Response, error: unknown, what: string) {
  if (error instanceof z.ZodError) return res.status(400).json({ error: "Invalid input", details: error.errors });
  console.error(`[trainer] ${what}:`, error);
  return res.status(500).json({ error: `Failed to ${what}` });
}

const trainerInput = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.string().trim().email().transform((e) => e.toLowerCase()),
});

export function registerTrainerRoutes(app: Express) {
  // ── Sign-in ──

  // Always answers the same way, so the form can't be used to find out who's a trainer.
  app.post("/api/trainer/login", async (req, res) => {
    try {
      const { email } = z.object({ email: z.string().email() }).parse(req.body);
      const [trainer] = await db.select().from(trainers).where(eq(trainers.email, email.trim().toLowerCase()));
      if (trainer) {
        const token = randomBytes(32).toString("base64url");
        await db.insert(trainerLoginTokens).values({
          trainerId: trainer.id,
          tokenHash: hash(token),
          expiresAt: new Date(Date.now() + SIGN_IN_MINUTES * 60 * 1000),
        });
        const mail = buildSignInEmail({
          firstName: firstName(trainer.name),
          signInUrl: `${siteUrl(req)}/learn/trainer/auth?token=${token}`,
        });
        await sendMail({ from: FROM_SYSTEM, to: trainer.email, ...mail, subject: "Your trainer sign-in link for Tutto" });
      }
      res.json({ ok: true });
    } catch (error) {
      if (error instanceof z.ZodError) return res.status(400).json({ error: "Please enter a valid email address" });
      fail(res, error, "send the sign-in link");
    }
  });

  app.post("/api/trainer/auth", async (req, res) => {
    try {
      const { token } = z.object({ token: z.string().min(10) }).parse(req.body);
      const [row] = await db.select().from(trainerLoginTokens).where(and(
        eq(trainerLoginTokens.tokenHash, hash(token)),
        isNull(trainerLoginTokens.usedAt),
        gt(trainerLoginTokens.expiresAt, new Date()),
      ));
      if (!row) return res.status(401).json({ error: "This link has expired or has already been used." });
      await db.update(trainerLoginTokens).set({ usedAt: new Date() }).where(eq(trainerLoginTokens.id, row.id));
      await db.update(trainers).set({ lastLoginAt: new Date() }).where(eq(trainers.id, row.trainerId));
      const session = jwt.sign({ tid: row.trainerId }, TRAINER_SECRET, { expiresIn: `${COOKIE_DAYS}d` });
      res.cookie(COOKIE_NAME, session, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: COOKIE_DAYS * 24 * 60 * 60 * 1000,
      });
      res.json({ ok: true });
    } catch (error) {
      fail(res, error, "sign in");
    }
  });

  app.post("/api/trainer/logout", (_req, res) => {
    res.clearCookie(COOKIE_NAME);
    res.json({ ok: true });
  });

  // ── The trainer's cohorts ──

  app.get("/api/trainer/me", requireTrainer, async (req, res) => {
    try {
      const t = req.trainer!;
      const ids = await cohortIdsFor(t.id);
      const mine = ids.length ? await db.select().from(cohorts).where(inArray(cohorts.id, ids)).orderBy(asc(cohorts.createdAt)) : [];
      const sessions = ids.length
        ? await db.select().from(cohortSessions).where(inArray(cohortSessions.cohortId, ids)).orderBy(asc(cohortSessions.startsAt))
        : [];
      const people = ids.length
        ? await db.select().from(students).where(inArray(students.cohortId, ids)).orderBy(asc(students.createdAt))
        : [];
      const pids = people.map((p) => p.id);
      const progress = pids.length ? await db.select().from(studentProgress).where(inArray(studentProgress.studentId, pids)) : [];

      res.json({
        trainer: { name: t.name, email: t.email },
        cohorts: mine.map((c) => {
          const programme = getProgramme(c.programmeKey);
          return {
            id: c.id,
            name: c.name,
            organisation: c.organisation,
            status: c.status,
            programmeName: programme?.name ?? c.programmeKey,
            timezone: c.timezone,
            sessionMinutes: c.sessionMinutes,
            meetUrl: c.meetUrl,
            modules: (programme?.modules ?? []).map((m) => ({ number: m.number, title: m.title })),
            sessions: sessions.filter((s) => s.cohortId === c.id).map((s) => ({
              id: s.id, moduleNumber: s.moduleNumber, startsAt: s.startsAt, endsAt: s.endsAt,
              titleOverride: s.titleOverride, status: s.status, isSpare: s.isSpare,
            })),
            // What a trainer needs to teach them. Back-up contacts and our private notes stay in admin.
            students: people.filter((p) => p.cohortId === c.id).map((p) => ({
              id: p.id,
              name: p.name,
              email: p.email,
              jobTitle: p.jobTitle,
              background: p.background,
              taskToBring: p.taskToBring,
              setupNotes: p.setupNotes,
              invitedAt: p.invitedAt,
              profileCompletedAt: p.profileCompletedAt,
              lastLoginAt: p.lastLoginAt,
              progress: progress.filter((x) => x.studentId === p.id)
                .map((x) => ({ moduleNumber: x.moduleNumber, status: x.status, practiceNote: x.practiceNote })),
            })),
          };
        }),
      });
    } catch (error) {
      fail(res, error, "load your cohorts");
    }
  });

  app.patch("/api/trainer/sessions/:id", requireTrainer, async (req, res) => {
    try {
      const id = z.coerce.number().int().parse(req.params.id);
      const { status } = z.object({ status: z.enum(["scheduled", "done", "moved"]) }).parse(req.body);
      const [existing] = await db.select().from(cohortSessions).where(eq(cohortSessions.id, id));
      const ids = await cohortIdsFor(req.trainer!.id);
      if (!existing || !ids.includes(existing.cohortId)) return res.status(404).json({ error: "Not found" });
      const [session] = await db.update(cohortSessions).set({ status }).where(eq(cohortSessions.id, id)).returning();
      if (session && status === "done") await tickOffSession(session);
      res.json({ ok: true });
    } catch (error) {
      fail(res, error, "update the session");
    }
  });

  app.post("/api/trainer/cohorts/:id/students", requireTrainer, async (req, res) => {
    try {
      const cohortId = z.coerce.number().int().parse(req.params.id);
      const ids = await cohortIdsFor(req.trainer!.id);
      if (!ids.includes(cohortId)) return res.status(404).json({ error: "Not found" });
      const { lines } = z.object({ lines: z.string().max(20000) }).parse(req.body);
      res.json(await addStudentLines(cohortId, lines));
    } catch (error) {
      fail(res, error, "add the people");
    }
  });

  // ── Admin: who the trainers are and what they teach ──

  app.get("/api/admin/learn/trainers", requireAdmin, async (_req, res) => {
    try {
      const all = await db.select().from(trainers).orderBy(asc(trainers.name));
      const links = await db.select().from(cohortTrainers);
      res.json(all.map((t) => ({ ...t, cohortIds: links.filter((l) => l.trainerId === t.id).map((l) => l.cohortId) })));
    } catch (error) {
      fail(res, error, "list trainers");
    }
  });

  app.post("/api/admin/learn/trainers", requireAdmin, async (req, res) => {
    try {
      const data = trainerInput.parse(req.body);
      const [trainer] = await db.insert(trainers).values(data).onConflictDoNothing({ target: trainers.email }).returning();
      if (!trainer) return res.status(409).json({ error: "There's already a trainer with that email." });
      res.json(trainer);
    } catch (error) {
      fail(res, error, "add the trainer");
    }
  });

  app.put("/api/admin/learn/trainers/:id/cohorts", requireAdmin, async (req, res) => {
    try {
      const trainerId = z.coerce.number().int().parse(req.params.id);
      const { cohortIds } = z.object({ cohortIds: z.array(z.number().int()) }).parse(req.body);
      await db.delete(cohortTrainers).where(eq(cohortTrainers.trainerId, trainerId));
      if (cohortIds.length) {
        await db.insert(cohortTrainers).values(cohortIds.map((cohortId) => ({ cohortId, trainerId }))).onConflictDoNothing();
      }
      res.json({ ok: true });
    } catch (error) {
      fail(res, error, "save the trainer's cohorts");
    }
  });

  // Removing a trainer ends their access at once: their links and any open sign-in links go too.
  app.delete("/api/admin/learn/trainers/:id", requireAdmin, async (req, res) => {
    try {
      const id = z.coerce.number().int().parse(req.params.id);
      await db.delete(cohortTrainers).where(eq(cohortTrainers.trainerId, id));
      await db.delete(trainerLoginTokens).where(eq(trainerLoginTokens.trainerId, id));
      await db.delete(trainers).where(eq(trainers.id, id));
      res.json({ ok: true });
    } catch (error) {
      fail(res, error, "remove the trainer");
    }
  });
}
