import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean as pgBoolean, uniqueIndex, jsonb, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const contactSubmissions = pgTable("contact_submissions", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  message: text("message").notNull(),
  /**
   * The trainer whose link brought this visitor in, if any.
   *
   * Nullable on purpose: no code means the client is Tutto-sourced, which is
   * the rule the trainer split turns on. It is the enquiry's attribution, not
   * the booking's — bookings live in Cal.com — so a sale is still matched back
   * to this row by email.
   */
  trainerCode: text("trainer_code"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// `.pick()` drops anything not listed here silently, so a field added to the
// form but forgotten below posts fine and vanishes.
export const insertContactSubmissionSchema = createInsertSchema(contactSubmissions).pick({
  name: true,
  email: true,
  message: true,
  trainerCode: true,
});

export type InsertContactSubmission = z.infer<typeof insertContactSubmissionSchema>;
export type ContactSubmission = typeof contactSubmissions.$inferSelect;

export const emailLeads = pgTable("email_leads", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  email: text("email").notNull(),
  source: text("source").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertEmailLeadSchema = createInsertSchema(emailLeads).pick({
  email: true,
  source: true,
}).extend({
  email: z.string().trim().email().max(320),
  source: z.string().trim().min(1).max(200),
});

export type InsertEmailLead = z.infer<typeof insertEmailLeadSchema>;
export type EmailLead = typeof emailLeads.$inferSelect;

export const blogPosts = pgTable("blog_posts", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  excerpt: text("excerpt").notNull(),
  date: text("date").notNull(),
  readTime: text("read_time").notNull(),
  content: text("content").notNull(),
  introCard: text("intro_card"),
  published: pgBoolean("published").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

const introCardRefinement = (data: { introCard?: string | null }, ctx: z.RefinementCtx) => {
  if (data.introCard) {
    try {
      JSON.parse(data.introCard);
    } catch {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["introCard"], message: "introCard must be valid JSON" });
    }
  }
};

const baseBlogPostSchema = createInsertSchema(blogPosts).omit({ createdAt: true });

export const insertBlogPostSchema = baseBlogPostSchema.superRefine(introCardRefinement);
export const updateBlogPostSchema = baseBlogPostSchema.partial().omit({ slug: true }).superRefine(introCardRefinement);

export type InsertBlogPost = z.infer<typeof insertBlogPostSchema>;
export type UpdateBlogPost = z.infer<typeof updateBlogPostSchema>;
export type BlogPost = typeof blogPosts.$inferSelect;

export const adminConfig = pgTable("admin_config", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  passwordHash: text("password_hash").notNull(),
  totpSecret: text("totp_secret"),
  isSetupComplete: pgBoolean("is_setup_complete").notNull().default(false),
});

export type AdminConfig = typeof adminConfig.$inferSelect;

/**
 * Passkeys for /admin. A passkey signs in on its own (the device checks
 * Face ID, Touch ID or a PIN), so it stands in for password + authenticator
 * code. Added from the dashboard once signed in; password + code still works.
 */
export const adminPasskeys = pgTable("admin_passkeys", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  credentialId: text("credential_id").notNull().unique(),
  publicKey: text("public_key").notNull(),
  counter: integer("counter").notNull().default(0),
  transports: text("transports"),
  name: text("name").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  lastUsedAt: timestamp("last_used_at"),
});

export type AdminPasskey = typeof adminPasskeys.$inferSelect;

export const siteContent = pgTable("site_content", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  key: text("key").notNull().unique(),
  value: text("value").notNull(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export type SiteContent = typeof siteContent.$inferSelect;

export const conversations = pgTable("conversations", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  title: text("title").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const messages = pgTable("messages", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  conversationId: integer("conversation_id").notNull(),
  role: text("role").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ── Learn: cohorts, students and their progress ──────────────────────────────
//
// The modules themselves are not in the database. They live in
// shared/learn-programmes.ts, keyed by `programmeKey`, so the copy is edited
// like the rest of the site. A cohort only carries what is particular to one
// client: its dates, its timezone, its call link.
//
// Deploys don't run db:push, so every table here is also created in
// server/ensure-schema.ts.

export const cohorts = pgTable("cohorts", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  organisation: text("organisation"),
  programmeKey: text("programme_key").notNull(),
  timezone: text("timezone").notNull().default("Europe/London"),
  sessionMinutes: integer("session_minutes").notNull().default(90),
  meetUrl: text("meet_url"),
  language: text("language").notNull().default("en"),
  /** draft: set up, nobody contacted yet. active: running. done: finished. */
  status: text("status").notNull().default("draft"),
  /** Keep this cohort's personal data until then, when a contract says longer or shorter than the policy. */
  retainUntil: timestamp("retain_until"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type Cohort = typeof cohorts.$inferSelect;

export const cohortSessions = pgTable("cohort_sessions", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  cohortId: integer("cohort_id").notNull(),
  /** Which module this session teaches. Null for a spare date. */
  moduleNumber: integer("module_number"),
  startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
  endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
  /** The client's own wording for this session, if it differs from the programme's. */
  titleOverride: text("title_override"),
  /** scheduled, done or moved. */
  status: text("status").notNull().default("scheduled"),
  isSpare: pgBoolean("is_spare").notNull().default(false),
});

export type CohortSession = typeof cohortSessions.$inferSelect;

export const students = pgTable("students", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  cohortId: integer("cohort_id").notNull(),
  name: text("name").notNull(),
  /** Stored lower-case. Unique within a cohort, so one person can join two. */
  email: text("email").notNull(),
  jobTitle: text("job_title"),
  linkedinUrl: text("linkedin_url"),
  background: text("background"),
  currentAccounts: text("current_accounts"),
  taskToBring: text("task_to_bring"),
  setupNotes: text("setup_notes"),
  altContactName: text("alt_contact_name"),
  altContactEmail: text("alt_contact_email"),
  altContactPhone: text("alt_contact_phone"),
  /** Written by us after reading the profile. Never shown to other students. */
  aboutBlurb: text("about_blurb"),
  invitedAt: timestamp("invited_at"),
  profileCompletedAt: timestamp("profile_completed_at"),
  /** Which data policy version they agreed to on /learn, and when. */
  policyVersion: text("policy_version"),
  policyAcceptedAt: timestamp("policy_accepted_at"),
  lastLoginAt: timestamp("last_login_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (t) => [uniqueIndex("students_cohort_email_idx").on(t.cohortId, t.email)]);

export type Student = typeof students.$inferSelect;

/** What a student may change about themselves. Everything else is ours. */
export const studentProfileSchema = z.object({
  name: z.string().trim().min(1).max(200),
  jobTitle: z.string().trim().max(200).optional().default(""),
  linkedinUrl: z.string().trim().max(500).optional().default(""),
  background: z.string().trim().max(5000).optional().default(""),
  currentAccounts: z.string().trim().max(1000).optional().default(""),
  taskToBring: z.string().trim().max(3000).optional().default(""),
  setupNotes: z.string().trim().max(2000).optional().default(""),
  altContactName: z.string().trim().max(200).optional().default(""),
  altContactEmail: z.string().trim().max(200).optional().default(""),
  altContactPhone: z.string().trim().max(100).optional().default(""),
});

export type StudentProfile = z.infer<typeof studentProfileSchema>;

export const studentProgress = pgTable("student_progress", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  studentId: integer("student_id").notNull(),
  moduleNumber: integer("module_number").notNull(),
  /** not_started, in_progress or done. */
  status: text("status").notNull().default("not_started"),
  practiceNote: text("practice_note"),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (t) => [uniqueIndex("student_progress_student_module_idx").on(t.studentId, t.moduleNumber)]);

export type StudentProgress = typeof studentProgress.$inferSelect;

/**
 * A copy of someone's work in one of the tools, sent to us on purpose with
 * "Share with Tutto". The tools themselves keep work in the user's browser;
 * this is the only place it reaches us. Linked to a student when they shared
 * it while signed in to /learn. Deleted by the retention job (shared/data-policy.ts).
 */
export const sharedRecords = pgTable("shared_records", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  tool: text("tool").notNull(),
  title: text("title").notNull().default(""),
  data: jsonb("data").notNull(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  organisation: text("organisation"),
  note: text("note"),
  studentId: integer("student_id"),
  /** The data policy version they agreed to when they shared. */
  policyVersion: text("policy_version").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (t) => [index("shared_records_email_idx").on(t.email), index("shared_records_student_idx").on(t.studentId)]);

export type SharedRecord = typeof sharedRecords.$inferSelect;

/**
 * Evidence that something was deleted, without the thing itself. `subjectHash`
 * is the sha256 of the person's lowercased email, so we can show a deletion
 * happened for someone who asks, without keeping their address.
 */
export const deletionLog = pgTable("deletion_log", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  reference: text("reference").notNull().unique(),
  subjectHash: text("subject_hash"),
  /** "request" (someone asked) or "retention" (the clean-up job). */
  reason: text("reason").notNull(),
  /** Counts by kind, e.g. { students: 1, sharedRecords: 3 }. Never the data. */
  counts: jsonb("counts").notNull(),
  note: text("note"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type DeletionLogEntry = typeof deletionLog.$inferSelect;

export const loginTokens = pgTable("login_tokens", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  studentId: integer("student_id").notNull(),
  /** sha256 of the token in the link. The token itself is never stored. */
  tokenHash: text("token_hash").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  usedAt: timestamp("used_at"),
});

/**
 * A student's passkeys (server/admin-passkeys.ts), so they sign in with Face ID,
 * Touch ID or a PIN instead of waiting for an emailed link. Only the public key
 * is stored. Deleted with the student.
 */
export const studentPasskeys = pgTable("student_passkeys", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  studentId: integer("student_id").notNull(),
  credentialId: text("credential_id").notNull().unique(),
  publicKey: text("public_key").notNull(),
  counter: integer("counter").notNull().default(0),
  transports: text("transports"),
  name: text("name").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  lastUsedAt: timestamp("last_used_at"),
});

/** Which update emails (server/email/learn-mailings.ts) each student has had, so none goes twice. */
export const studentMailings = pgTable("student_mailings", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  studentId: integer("student_id").notNull(),
  mailing: text("mailing").notNull(),
  sentAt: timestamp("sent_at").notNull().defaultNow(),
}, (t) => [uniqueIndex("student_mailings_student_mailing_idx").on(t.studentId, t.mailing)]);

export type StudentMailing = typeof studentMailings.$inferSelect;

// ── Trainers: the people who teach a cohort, with their own sign-in ─────────
//
// A trainer sees only the cohorts they are assigned to (cohort_trainers): the
// roster, progress and dates. They can add people and mark sessions, nothing
// else in admin. Signing in works like a student's: a one-time emailed link.

export const trainers = pgTable("trainers", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: text("name").notNull(),
  /** Stored lower-case. */
  email: text("email").notNull().unique(),
  lastLoginAt: timestamp("last_login_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type Trainer = typeof trainers.$inferSelect;

export const cohortTrainers = pgTable("cohort_trainers", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  cohortId: integer("cohort_id").notNull(),
  trainerId: integer("trainer_id").notNull(),
}, (t) => [uniqueIndex("cohort_trainers_cohort_trainer_idx").on(t.cohortId, t.trainerId)]);

export const trainerLoginTokens = pgTable("trainer_login_tokens", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  trainerId: integer("trainer_id").notNull(),
  /** sha256 of the token in the link. The token itself is never stored. */
  tokenHash: text("token_hash").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  usedAt: timestamp("used_at"),
});

// ── Events: in-person evenings people book a place at ───────────────────────
//
// A series (e.g. "rieuzal") is a run of evenings with one public page at
// /<series>. Each evening has a fixed number of places. A booking that fits is
// confirmed; one that doesn't joins the waiting list, and a cancellation moves
// the next people on the list up. Created in server/ensure-schema.ts too.

export const events = pgTable("events", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  slug: text("slug").notNull().unique(),
  series: text("series").notNull(),
  title: text("title").notNull(),
  /** One line under the title: the task done live that evening. */
  note: text("note"),
  /** The title and note in English, for the page's EN toggle. Empty falls back to the French. */
  titleEn: text("title_en"),
  noteEn: text("note_en"),
  /** Which hand-drawn icon the page shows beside it (a ModuleIcon name, see shared/learn-programmes.ts). */
  icon: text("icon"),
  startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
  endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
  venue: text("venue").notNull(),
  address: text("address").notNull(),
  capacity: integer("capacity").notNull().default(15),
  /** open: bookable. closed: shown, not bookable. hidden: not shown. cancelled: shown as cancelled. */
  status: text("status").notNull().default("open"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type Event = typeof events.$inferSelect;

export const eventBookings = pgTable("event_bookings", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  eventId: integer("event_id").notNull(),
  name: text("name").notNull(),
  /** Stored lower-case. */
  email: text("email").notNull(),
  company: text("company"),
  /** How many people this booking is for, the booker included. */
  seats: integer("seats").notNull().default(1),
  /** confirmed, waitlist or cancelled. */
  status: text("status").notNull(),
  /** sha256 of the token in the cancel link. The token itself is never stored. */
  tokenHash: text("token_hash").notNull().unique(),
  policyVersion: text("policy_version").notNull(),
  promotedAt: timestamp("promoted_at"),
  reminderSentAt: timestamp("reminder_sent_at"),
  cancelledAt: timestamp("cancelled_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (t) => [index("event_bookings_event_idx").on(t.eventId), index("event_bookings_email_idx").on(t.email)]);

export type EventBooking = typeof eventBookings.$inferSelect;

export const MAX_SEATS_PER_BOOKING = 4;

export const eventBookingInputSchema = z.object({
  name: z.string().trim().min(1, "Indiquez votre nom").max(200),
  email: z.string().trim().email("Indiquez une adresse e-mail valide").max(320),
  company: z.string().trim().max(200).optional().default(""),
  seats: z.coerce.number().int().min(1).max(MAX_SEATS_PER_BOOKING),
});
