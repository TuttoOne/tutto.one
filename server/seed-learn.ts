/**
 * The first three cohorts, so /learn has them the moment the site is
 * published, with no shell work on Replit.
 *
 * Runs at boot and only inserts a cohort whose slug isn't there yet, so once
 * a cohort exists it belongs to the admin: edits made there are never undone
 * by a restart. New cohorts go in through the admin, not here.
 *
 * Times carry their own UTC offset. Italy, France and the UK all change clocks
 * on 25 October 2026, which is why the offsets change part-way through.
 */
import { createHash } from "crypto";
import { eq } from "drizzle-orm";
import { db } from "./db";
import { cohorts, cohortSessions, deletionLog, students } from "@shared/schema";

type SeedSession = { module: number | null; start: string; spare?: boolean };
type SeedCohort = {
  slug: string;
  name: string;
  organisation: string | null;
  programmeKey: string;
  timezone: string;
  sessionMinutes: number;
  meetUrl: string | null;
  status: "draft" | "active";
  sessions: SeedSession[];
  students: { name: string; email: string }[];
  /**
   * The cohort already exists but its people came later: add them on boot while the cohort
   * has nobody in it. Anyone whose data we've deleted (in deletion_log) is never put back.
   */
  fillIfEmpty?: boolean;
};

const SEED: SeedCohort[] = [
  {
    // Quote 00103, signed 6 October 2026; INV-0005 due 13 October. Draft (read-only
    // dashboard) until it's paid, then set to active in admin. Wednesdays 10:00 to 11:00 Milan time.
    slug: "background-italia-2026",
    name: "Background Italia",
    organisation: "Background Italia S.r.l.",
    programmeKey: "background-italia",
    timezone: "Europe/Rome",
    sessionMinutes: 60,
    meetUrl: "https://meet.google.com/epd-krnx-ujn",
    status: "draft",
    sessions: [
      { module: 1, start: "2026-10-14T10:00:00+02:00" },
      { module: 2, start: "2026-10-21T10:00:00+02:00" },
      { module: 3, start: "2026-10-28T10:00:00+01:00" },
      { module: 4, start: "2026-11-04T10:00:00+01:00" },
      { module: 5, start: "2026-11-11T10:00:00+01:00" },
      { module: 6, start: "2026-11-18T10:00:00+01:00" },
      { module: 7, start: "2026-11-25T10:00:00+01:00" },
      { module: 8, start: "2026-12-02T10:00:00+01:00" },
      { module: null, start: "2026-12-09T10:00:00+01:00", spare: true },
      { module: null, start: "2026-12-16T10:00:00+01:00", spare: true },
    ],
    students: [
      { name: "Alice Cappiello", email: "alice@backgrounditalia.it" },
      { name: "Veronica Pirovano", email: "veronica@backgrounditalia.it" },
      { name: "Manuela Vanotti", email: "manuela@backgrounditalia.it" },
      { name: "Gabriel Prieto", email: "gabriel@backgrounditalia.it" },
      { name: "Riccardo Pezzoli", email: "riccardo@backgrounditalia.it" },
    ],
  },
  {
    // Paid through Stripe on 30 September 2026. Fortnightly Mondays, 17:00 Paris (16:00 UK).
    slug: "alex-boshoff-2026",
    name: "Alex Boshoff",
    organisation: null,
    programmeKey: "solo-fast-track",
    timezone: "Europe/London",
    sessionMinutes: 90,
    meetUrl: "https://meet.google.com/pbs-taaa-pud",
    status: "active",
    sessions: [
      { module: 1, start: "2026-10-12T17:00:00+02:00" },
      { module: 2, start: "2026-10-26T17:00:00+01:00" },
      { module: 3, start: "2026-11-09T17:00:00+01:00" },
      { module: 4, start: "2026-11-23T17:00:00+01:00" },
    ],
    students: [{ name: "Alex Boshoff", email: "aboshoff@me.com" }],
  },
  {
    // Solo Fast Track at the first-10 rate (£600), deposit paid through Cal.com on 26 November 2026,
    // balance before session 3. Agreed on the 7 December call: 07:30 UK, 90 minutes. Session 3 is
    // a joint one with Natalie, time to be confirmed. Each session has its own Meet link in the
    // calendar invite, so the cohort has none.
    slug: "julian-rozario-2026",
    name: "Julian Rozario",
    organisation: "ERI Recoveries Limited",
    programmeKey: "julian-fast-track",
    timezone: "Europe/London",
    sessionMinutes: 90,
    meetUrl: null,
    status: "active",
    sessions: [
      { module: 1, start: "2026-12-15T07:30:00+00:00" },
      { module: 2, start: "2026-12-17T07:30:00+00:00" },
      { module: 3, start: "2026-12-21T07:30:00+00:00" },
      { module: 4, start: "2027-01-05T07:30:00+00:00" },
    ],
    students: [{ name: "Julian Rozario", email: "j.rozario@erigroup.co.uk" }],
  },
  {
    // Natalie's one-to-ones on the case system she built, from our call on 15 December 2026
    // (13:45 to 15:00 UK). Session 2 is before Christmas and session 3 is the joint one
    // with Julian; both get their dates in admin once agreed, so only session 1 is seeded.
    slug: "natalie-mccullins-2026",
    name: "Natalie McCullins",
    organisation: "Intercity Investigations",
    programmeKey: "natalie-case-system",
    timezone: "Europe/London",
    sessionMinutes: 75,
    meetUrl: null,
    status: "active",
    sessions: [
      { module: 1, start: "2026-12-15T13:45:00+00:00" },
    ],
    students: [{ name: "Natalie McCullins", email: "natalie@intercityinvestigations.co.uk" }],
  },
  {
    // Malume (Damian, Malcolm and Sam), after our opening call on 22 December 2026. Active
    // before they buy, so the whole portal is open to teach themselves: what they buy is the
    // live sessions (group €2,000, up to five, or private €600 a person). Only this cohort can
    // open /malume. No dates yet. The three people (from the call invite) were added after the
    // cohort was live, so `fillIfEmpty` puts them in on the next boot; no mail goes out until
    // Daniel sends the welcome from admin.
    slug: "malume-2026",
    fillIfEmpty: true,
    name: "Malume",
    organisation: "Malume",
    programmeKey: "malume",
    timezone: "Europe/Zurich",
    sessionMinutes: 90,
    meetUrl: null,
    status: "active",
    sessions: [],
    students: [
      { name: "Damian Adsetts", email: "damian.adsetts@gmail.com" },
      { name: "Malcolm Rees", email: "rees.malc@gmail.com" },
      { name: "Samantha Jones", email: "sjonesconsulting4u@gmail.com" },
    ],
  },
  {
    // Paid 22 October 2026. The seed only inserts missing cohorts, so the live one is
    // set up in admin: status, programme, dates, call link and the other three people.
    slug: "health-science-academy-2026",
    name: "Health Science Academy",
    organisation: "Health Science Academy",
    programmeKey: "hsa-content-team",
    timezone: "Africa/Johannesburg",
    sessionMinutes: 90,
    meetUrl: null,
    status: "draft",
    sessions: [],
    students: [{ name: "Christine Venter", email: "christinev@healthscience.co.za" }],
  },
  {
    // Daniel's own test login. Same programme and dates as Background Italia, but
    // active, so he sees what a paid student sees and can tick sessions off.
    slug: "test-daniel",
    name: "Test (Daniel)",
    organisation: null,
    programmeKey: "background-italia",
    timezone: "Europe/Paris",
    sessionMinutes: 60,
    meetUrl: null,
    status: "active",
    sessions: [
      { module: 1, start: "2026-10-14T10:00:00+02:00" },
      { module: 2, start: "2026-10-21T10:00:00+02:00" },
      { module: 3, start: "2026-10-28T10:00:00+01:00" },
      { module: 4, start: "2026-11-04T10:00:00+01:00" },
      { module: 5, start: "2026-11-11T10:00:00+01:00" },
      { module: 6, start: "2026-11-18T10:00:00+01:00" },
      { module: 7, start: "2026-11-25T10:00:00+01:00" },
      { module: 8, start: "2026-12-02T10:00:00+01:00" },
    ],
    students: [{ name: "Daniel Forsthofer", email: "dr.forsthofer@gmail.com" }],
  },
];

const emailHash = (email: string) => createHash("sha256").update(email.trim().toLowerCase()).digest("hex");

/** Adds a cohort's seed people while it has none, skipping anyone whose data has been deleted. */
async function fillEmptyCohort(cohortId: number, c: SeedCohort): Promise<void> {
  const [someone] = await db.select({ id: students.id }).from(students).where(eq(students.cohortId, cohortId)).limit(1);
  if (someone) return;
  const deleted = new Set(
    (await db.select({ h: deletionLog.subjectHash }).from(deletionLog)).map((r) => r.h).filter(Boolean),
  );
  const people = c.students.filter((s) => !deleted.has(emailHash(s.email)));
  if (!people.length) return;
  await db.insert(students).values(people.map((s) => ({ ...s, email: s.email.toLowerCase(), cohortId })));
  console.log(`[learn] added ${people.length} people to cohort ${c.slug}`);
}

export async function seedLearnCohorts(): Promise<void> {
  for (const c of SEED) {
    const [existing] = await db.select({ id: cohorts.id }).from(cohorts).where(eq(cohorts.slug, c.slug));
    if (existing) {
      if (c.fillIfEmpty && c.students.length) await fillEmptyCohort(existing.id, c);
      continue;
    }

    const [cohort] = await db.insert(cohorts).values({
      slug: c.slug,
      name: c.name,
      organisation: c.organisation,
      programmeKey: c.programmeKey,
      timezone: c.timezone,
      sessionMinutes: c.sessionMinutes,
      meetUrl: c.meetUrl,
      status: c.status,
    }).returning();

    if (c.sessions.length) {
      await db.insert(cohortSessions).values(c.sessions.map((s) => {
        const startsAt = new Date(s.start);
        return {
          cohortId: cohort.id,
          moduleNumber: s.module,
          startsAt,
          endsAt: new Date(startsAt.getTime() + c.sessionMinutes * 60 * 1000),
          isSpare: !!s.spare,
        };
      }));
    }
    if (c.students.length) {
      await db.insert(students).values(c.students.map((s) => ({ ...s, cohortId: cohort.id })));
    }
    console.log(`[learn] seeded cohort ${c.slug}`);
  }
}
