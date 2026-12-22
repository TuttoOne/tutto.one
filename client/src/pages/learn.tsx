/**
 * /learn: where a student signs in, tells us about themselves and follows
 * their sessions.
 *
 * Private and unlisted. It is kept out of the nav, the sitemap and
 * client/src/webmcp/site-index.ts, and the server sends noindex for it.
 * The modules come from shared/learn-programmes.ts; the dates from the
 * student's cohort.
 */
import { useEffect, useState } from "react";
import { Link, Redirect, useLocation } from "wouter";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Header } from "@/components/layout/Layout";
import { SITE_TITLE } from "@/lib/i18n";
import type { Material, ModuleIcon as IconName } from "@shared/learn-programmes";
import { ModuleIcon } from "@/components/learn/ModuleIcon";
import { Library } from "@/components/learn/Library";
import { startAuthentication, startRegistration, browserSupportsWebAuthn } from "@simplewebauthn/browser";
import { POLICY_PATH, POLICY_VERSION, BROWSER_DAYS, RETENTION_MONTHS } from "@shared/data-policy";

const ROBOTO: React.CSSProperties = { fontFamily: "'Roboto', -apple-system, sans-serif" };
const INTER: React.CSSProperties = { fontFamily: "'Inter', -apple-system, sans-serif" };
const CAPS: React.CSSProperties = { ...INTER, textTransform: "uppercase", letterSpacing: "0.12em" };

const BG = "#f6f1ea";
const INK = "#1a1a1a";
const AMBER = "#d97706";
const RULE = "#d8d0c5";
const MUTED = "#6b645a";

const PAGE: React.CSSProperties = { minHeight: "100vh", background: BG, color: INK, ...INTER };
// The site header is fixed and 64px tall, so the page starts below it.
const WRAP: React.CSSProperties = { maxWidth: 760, margin: "0 auto", padding: "112px 16px 96px" };
const CARD: React.CSSProperties = { background: "#fff", border: `1px solid ${RULE}`, borderRadius: 10, padding: 24 };
const H1: React.CSSProperties = { ...ROBOTO, fontSize: 32, fontWeight: 700, lineHeight: 1.15, margin: "0 0 12px" };
const H2: React.CSSProperties = { ...ROBOTO, fontSize: 20, fontWeight: 700, margin: "0 0 8px" };
const LABEL: React.CSSProperties = { ...CAPS, fontSize: 10, color: MUTED, display: "block", marginBottom: 6 };
const INPUT: React.CSSProperties = {
  width: "100%", boxSizing: "border-box", background: "#fff", border: `1px solid ${RULE}`,
  borderRadius: 6, color: INK, padding: "10px 12px", fontSize: 14, outline: "none", ...INTER,
};
const BUTTON: React.CSSProperties = {
  display: "inline-flex", alignItems: "center", gap: 8, background: AMBER, color: "#fff",
  border: `1px solid ${AMBER}`, ...ROBOTO, fontSize: 13, fontWeight: 700, padding: "11px 22px",
  borderRadius: 6, textDecoration: "none", letterSpacing: "0.04em", cursor: "pointer",
};
const BUTTON_QUIET: React.CSSProperties = { ...BUTTON, background: "transparent", color: INK, borderColor: INK };

function useTitle(title: string) {
  useEffect(() => {
    document.title = `${title} | Tutto`;
    return () => { document.title = SITE_TITLE; };
  }, [title]);
}

// ── Types (as /api/learn/me sends them) ──────────────────────────────────────

type ProgressStatus = "not_started" | "in_progress" | "done";

type ModuleView = {
  number: number;
  title: string;
  icon: IconName;
  what: string;
  leaveWith?: string;
  practice: string;
  materials: Material[];
  session: { startsAt: string; endsAt: string; status: string } | null;
  progress: { status: ProgressStatus; practiceNote: string | null };
  /** Only sent once the session is done. */
  afterNote?: string[];
  afterLinks?: Material[];
};

type StudentView = {
  id: number;
  name: string;
  email: string;
  jobTitle: string | null;
  linkedinUrl: string | null;
  background: string | null;
  currentAccounts: string | null;
  taskToBring: string | null;
  setupNotes: string | null;
  altContactName: string | null;
  altContactEmail: string | null;
  altContactPhone: string | null;
  profileCompletedAt: string | null;
};

type Me = {
  student: StudentView;
  cohort: {
    /** "draft" until we've been paid: the dashboard is read-only. */
    status: "draft" | "active" | "done";
    name: string;
    organisation: string | null;
    programmeName: string;
    timezone: string;
    sessionMinutes: number;
    meetUrl: string | null;
  };
  /** Copies of their work they chose to share from the tools (the tools keep work in the browser). */
  shared: { id: number; tool: string; title: string; createdAt: string }[];
  /** False until they've agreed to the current data policy. */
  policyCurrent: boolean;
  spares: { startsAt: string; endsAt: string }[];
  modules: ModuleView[];
  /** Daniel's own account can view any cohort's dashboard, read-only. */
  viewer?: { canSwitch: boolean; previewing: boolean; cohortId: number };
};

async function api<T>(method: string, url: string, body?: unknown): Promise<T> {
  const res = await fetch(url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    credentials: "same-origin",
  });
  if (res.status === 401) throw new Error("UNAUTHORIZED");
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong");
  return data as T;
}

function useMe() {
  const [, navigate] = useLocation();
  const query = useQuery({
    queryKey: ["/api/learn/me"],
    queryFn: () => api<Me>("GET", "/api/learn/me"),
    retry: false,
  });
  useEffect(() => {
    if (query.error?.message === "UNAUTHORIZED") navigate("/learn");
  }, [query.error, navigate]);
  return query;
}

// ── Dates ────────────────────────────────────────────────────────────────────

const viewerZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

function formatWhen(iso: string, timeZone?: string): string {
  const d = new Date(iso);
  const day = new Intl.DateTimeFormat("en-GB", { timeZone, weekday: "long", day: "numeric", month: "long" }).format(d);
  const time = new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit" }).format(d);
  return `${day}, ${time}`;
}

function zoneName(timeZone: string): string {
  return timeZone.split("/").pop()!.replace(/_/g, " ");
}

/** One .ics file with every session in it, so the whole run lands in one go. */
function calendarFile(me: Me): string {
  const stamp = (iso: string) => new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const esc = (t: string) => t.replace(/\\/g, "\\\\").replace(/[,;]/g, (m) => `\\${m}`).replace(/\n/g, "\\n");
  const events = me.modules.filter((m) => m.session).map((m) => [
    "BEGIN:VEVENT",
    `UID:tutto-learn-${me.student.id}-${m.number}@tutto.one`,
    `DTSTAMP:${stamp(new Date().toISOString())}`,
    `DTSTART:${stamp(m.session!.startsAt)}`,
    `DTEND:${stamp(m.session!.endsAt)}`,
    `SUMMARY:${esc(`${me.cohort.programmeName} ${m.number}: ${m.title}`)}`,
    ...(me.cohort.meetUrl ? [`LOCATION:${esc(me.cohort.meetUrl)}`, `URL:${me.cohort.meetUrl}`] : []),
    `DESCRIPTION:${esc(`${m.what}\n\nYour dashboard: https://tutto.one/learn/dashboard`)}`,
    "END:VEVENT",
  ].join("\r\n"));
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Tutto//Learn//EN", ...events, "END:VCALENDAR"].join("\r\n");
}

function downloadCalendar(me: Me) {
  const blob = new Blob([calendarFile(me)], { type: "text/calendar" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "tutto-sessions.ics";
  a.click();
  URL.revokeObjectURL(a.href);
}

// ── /learn ───────────────────────────────────────────────────────────────────

export function LearnLogin() {
  useTitle("Sign in");
  const [, navigate] = useLocation();
  // Already signed in: the sign-in button in the header goes straight to the dashboard.
  useEffect(() => {
    fetch("/api/learn/me", { credentials: "same-origin" })
      .then((r) => { if (r.ok) navigate("/learn/dashboard", { replace: true }); })
      .catch(() => {});
  }, [navigate]);
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const send = useMutation({
    mutationFn: () => api("POST", "/api/learn/login", { email }),
    onSuccess: () => setSent(true),
  });
  // A student's own passkey opens their account; Daniel's admin passkey opens his own enrolment (server/admin-passkeys.ts).
  const qc = useQueryClient();
  const [passkeyError, setPasskeyError] = useState("");
  const passkey = useMutation({
    mutationFn: async () => {
      const { options, challengeToken } = await api<{ options: any; challengeToken: string }>(
        "POST", "/api/learn/login/passkey/options", {},
      );
      const response = await startAuthentication({ optionsJSON: options });
      return api("POST", "/api/learn/login/passkey", { response, challengeToken });
    },
    onSuccess: () => {
      qc.invalidateQueries();
      navigate("/learn/dashboard");
    },
    onError: (err: Error) => {
      // Closing the passkey prompt isn't worth a message.
      if (err.name === "NotAllowedError" || err.name === "AbortError") return;
      setPasskeyError(err.message === "UNAUTHORIZED" ? "That passkey isn't recognised." : err.message);
    },
  });
  const passkeysSupported = typeof window !== "undefined" && browserSupportsWebAuthn();

  return (
    <div style={PAGE}>
      <Header />
      <div style={{ ...WRAP, maxWidth: 480 }}>
        <span style={{ ...CAPS, fontSize: 11, color: AMBER }}>Praxis</span>
        <h1 style={{ ...H1, marginTop: 8 }}>Your sessions</h1>
        {sent ? (
          <div style={CARD}>
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6 }}>
              If {email} is on one of our programmes, a sign-in link is on its way. It lasts 30 minutes. Check your spam folder if it hasn't arrived in a couple of minutes.
            </p>
          </div>
        ) : (
          <form
            style={CARD}
            onSubmit={(e) => { e.preventDefault(); send.mutate(); }}
          >
            <p style={{ margin: "0 0 20px", fontSize: 15, lineHeight: 1.6 }}>
              Enter the email address we enrolled you with and we'll send you a link to sign in. There's no password to remember.
            </p>
            <label style={LABEL} htmlFor="learn-email">Email</label>
            <input
              id="learn-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{ ...INPUT, marginBottom: 16 }}
            />
            <button type="submit" style={BUTTON} disabled={send.isPending}>
              {send.isPending ? "Sending..." : "Send me a link"}
            </button>
            {send.error && <p style={{ color: "#b91c1c", fontSize: 13, marginTop: 12 }}>{send.error.message}</p>}
            {passkeysSupported && (
              <div style={{ marginTop: 20, paddingTop: 20, borderTop: `1px solid ${RULE}` }}>
                <p style={{ margin: "0 0 12px", fontSize: 14, lineHeight: 1.6, color: MUTED }}>
                  Added a passkey on this device? Sign in with Face ID, Touch ID or your PIN, with no link to wait for.
                </p>
                <button
                  type="button"
                  data-testid="button-learn-passkey"
                  onClick={() => { setPasskeyError(""); passkey.mutate(); }}
                  disabled={passkey.isPending}
                  style={BUTTON_QUIET}
                >
                  {passkey.isPending ? "Waiting for your passkey..." : "Sign in with a passkey"}
                </button>
                {passkeyError && <p style={{ color: "#b91c1c", fontSize: 13, marginTop: 12 }}>{passkeyError}</p>}
              </div>
            )}
            <p style={{ fontSize: 12, color: MUTED, marginTop: 16 }}>
              <a href={POLICY_PATH} style={{ color: MUTED }}>How we handle your data</a>
            </p>
          </form>
        )}
        <p style={{ fontSize: 12, color: MUTED, marginTop: 24, textAlign: "center" }}>
          Tutto team? <a href="/admin" style={{ color: MUTED }}>Admin sign-in</a>
        </p>
      </div>
    </div>
  );
}

// ── /learn/auth?token= ───────────────────────────────────────────────────────

export function LearnAuth() {
  useTitle("Signing in");
  const [, navigate] = useLocation();
  const qc = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const token = new URLSearchParams(window.location.search).get("token");

  // The token is only spent when a person presses the button. Company mail
  // scanners (Microsoft Safe Links, Mimecast) open links in a real browser and
  // run the page's script, so signing in on load used the link up before the
  // student ever saw it.
  const signIn = () => {
    if (!token) return;
    setBusy(true);
    api("POST", "/api/learn/auth", { token })
      .then(() => {
        qc.removeQueries({ queryKey: ["/api/learn/me"] });
        navigate("/learn/dashboard", { replace: true });
      })
      .catch((e: Error) => {
        setBusy(false);
        setError(e.message === "UNAUTHORIZED" ? "This link has expired or has already been used." : e.message);
      });
  };

  return (
    <div style={PAGE}>
      <Header />
      <div style={{ ...WRAP, maxWidth: 480 }}>
        {error || !token ? (
          <div style={CARD}>
            <p style={{ margin: "0 0 16px", fontSize: 15, lineHeight: 1.6 }}>{error ?? "This link is missing its code."}</p>
            <Link href="/learn" style={BUTTON}>Send me a new link</Link>
          </div>
        ) : (
          <div style={CARD}>
            <p style={{ margin: "0 0 16px", fontSize: 15, lineHeight: 1.6 }}>Press the button to sign in to your programme space.</p>
            <button type="button" onClick={signIn} disabled={busy} style={{ ...BUTTON, cursor: busy ? "default" : "pointer", opacity: busy ? 0.6 : 1 }}>
              {busy ? "Signing you in..." : "Sign me in"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ── /learn/dashboard ─────────────────────────────────────────────────────────

const STATUS_LABEL: Record<ProgressStatus, string> = {
  not_started: "Not started",
  in_progress: "In progress",
  done: "Done",
};

// The use case card (the discovery session's scoping worksheet). ?from=learn gives it a way back here.
const WORKSHEET = "/use-case-card?from=learn";
const WORKSHEET_MD = "/use-case-card/praxis-use-case-card.md";
// The VS Code setup pack, a link-only page like the tools.
const SETUP_GUIDE = "/vscode-setup";
const SETUP_GUIDE_MD = "/vscode-setup/praxis-vscode-setup.md";
// How to drop the tools' .md files into a folder and run them with any AI.
const FILES_GUIDE = "/ai-files";
const AI_MD_TITLE = "The same tool as a Markdown file. Open it with your AI assistant (Claude, ChatGPT, Mistral, Gemini, Copilot or any other) and it walks you through it.";

function StepCard({ n, title, done, children }: { n: number; title: string; done?: boolean; children: React.ReactNode }) {
  return (
    <div style={{ ...CARD, display: "flex", gap: 16 }}>
      <div style={{
        flex: "0 0 32px", height: 32, borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center",
        background: done ? AMBER : "transparent", border: `1px solid ${done ? AMBER : RULE}`,
        color: done ? "#fff" : MUTED, ...ROBOTO, fontWeight: 700, fontSize: 14,
      }}>
        {done ? "✓" : n}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <h2 style={{ ...H2, fontSize: 17 }}>{title}</h2>
        {children}
      </div>
    </div>
  );
}

// The first half of a programme lays the foundations, the second half builds on them.
function toneFor(n: number, total: number): "foundations" | "building" {
  return n <= Math.ceil(total / 2) ? "foundations" : "building";
}

function ModuleCard({ m, timezone, past, locked, tone }: {
  m: ModuleView; timezone: string; past: boolean; locked: boolean; tone: "foundations" | "building";
}) {
  const qc = useQueryClient();
  const [open, setOpen] = useState(!!m.afterNote || (!past && m.progress.status !== "done"));
  const save = useMutation({
    mutationFn: (status: ProgressStatus) => api("PUT", `/api/learn/progress/${m.number}`, { status }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/learn/me"] }),
  });
  const done = m.progress.status === "done";

  return (
    <div style={{ ...CARD, padding: 0, overflow: "hidden" }}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        style={{
          width: "100%", textAlign: "left", background: "transparent", border: 0, padding: "18px 24px",
          display: "flex", gap: 14, alignItems: "center", cursor: "pointer", color: INK,
        }}
      >
        <ModuleIcon name={m.icon} size={48} tone={tone} />
        <span style={{ ...ROBOTO, fontWeight: 700, color: done ? AMBER : MUTED, fontSize: 14, minWidth: 24 }}>
          {String(m.number).padStart(2, "0")}
        </span>
        <span style={{ flex: 1, minWidth: 0 }}>
          <span style={{ ...ROBOTO, fontWeight: 700, fontSize: 17, display: "block" }}>{m.title}</span>
          <span style={{ fontSize: 13, color: MUTED }}>
            {m.session ? formatWhen(m.session.startsAt) : "Date to be agreed"}
            {m.session && viewerZone !== timezone ? ` (${zoneName(viewerZone)} time)` : ""}
          </span>
        </span>
        <span style={{ ...CAPS, fontSize: 10, color: done ? AMBER : MUTED, whiteSpace: "nowrap" }}>
          {STATUS_LABEL[m.progress.status]}
        </span>
      </button>

      {open && (
        <div style={{ padding: "0 24px 24px 24px" }}>
          {m.afterNote && (
            <div style={{ border: `1px solid ${AMBER}`, borderRadius: 8, padding: "14px 16px", marginBottom: 16 }}>
              <span style={LABEL}>A note from us after this session</span>
              {m.afterNote.map((para, i) => (
                <p key={i} style={{ margin: "0 0 10px", fontSize: 14, lineHeight: 1.6 }}>{para}</p>
              ))}
              {m.afterLinks && m.afterLinks.length > 0 && (
                <ul style={{ margin: 0, paddingLeft: 18, fontSize: 14, lineHeight: 1.8, listStyle: "disc" }}>
                  {m.afterLinks.map((l) => (
                    <li key={l.href}><a href={l.href} target="_blank" rel="noopener noreferrer" style={{ color: AMBER }}>{l.label}</a></li>
                  ))}
                </ul>
              )}
            </div>
          )}
          <p style={{ margin: "0 0 12px", fontSize: 15, lineHeight: 1.6 }}>{m.what}</p>
          {m.leaveWith && (
            <p style={{ margin: "0 0 16px", fontSize: 14 }}>
              <span style={{ ...CAPS, fontSize: 10, color: AMBER, marginRight: 8 }}>You leave with</span>
              {m.leaveWith}
            </p>
          )}
          <div style={{ background: BG, borderRadius: 8, padding: "12px 16px", marginBottom: 16 }}>
            <span style={LABEL}>Before the next session</span>
            <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6 }}>{m.practice}</p>
          </div>
          {m.materials.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              <span style={LABEL}>Reading and tools</span>
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: 14, lineHeight: 1.8, listStyle: "disc" }}>
                {m.materials.map((mat) => (
                  <li key={mat.href}>
                    <a href={mat.href} target="_blank" rel="noopener noreferrer" style={{ color: INK }}>{mat.label}</a>
                    {mat.claude && (
                      <>
                        {" · "}
                        <a href={mat.claude} download title={AI_MD_TITLE} style={{ color: AMBER }}>Download for your AI (.md)</a>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {locked ? (
              <p style={{ margin: 0, fontSize: 13, color: MUTED }}>You can mark sessions as done once your account is active.</p>
            ) : done ? (
              <button type="button" style={BUTTON_QUIET} onClick={() => save.mutate("in_progress")} disabled={save.isPending}>
                Mark as not done
              </button>
            ) : (
              <button type="button" style={BUTTON} onClick={() => save.mutate("done")} disabled={save.isPending}>
                Mark as done
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function LearnDashboard() {
  useTitle("Your dashboard");
  const [, navigate] = useLocation();
  const qc = useQueryClient();
  const { data: me, isLoading, error } = useMe();

  const logout = useMutation({
    mutationFn: () => api("POST", "/api/learn/logout"),
    onSuccess: () => { qc.clear(); navigate("/learn"); },
  });
  const [agree, setAgree] = useState(false);
  const consent = useMutation({
    mutationFn: () => api("POST", "/api/learn/consent", { version: POLICY_VERSION }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/learn/me"] }),
  });

  if (isLoading || (error && error.message === "UNAUTHORIZED")) {
    return <div style={PAGE}><Header /><div style={WRAP}><p style={{ color: MUTED }}>Loading...</p></div></div>;
  }
  if (!me) {
    return <div style={PAGE}><Header /><div style={WRAP}><p>{error?.message ?? "Something went wrong."}</p></div></div>;
  }

  if (!me.policyCurrent) {
    return (
      <div style={PAGE}>
        <Header />
        <div style={WRAP}>
          <span style={{ ...CAPS, fontSize: 11, color: AMBER }}>Before you start</span>
          <h1 style={{ ...H1, marginTop: 8 }}>How we handle your data</h1>
          <div style={{ ...CARD, fontSize: 15, lineHeight: 1.6 }}>
            <ul style={{ margin: "0 0 16px", paddingLeft: 20, listStyle: "disc", display: "grid", gap: 8 }}>
              <li>Your profile, your dates and which sessions you've done are kept on our server, so this page works. Only Daniel and the trainers on your programme see them.</li>
              <li>The tools you use in the sessions keep your work in your own browser. It's wiped after {BROWSER_DAYS} days unused and doesn't follow you to another computer, so save it to a file at the end of each go. You choose when to share a copy with us.</li>
              <li>Use placeholders for client names, personal details and real figures until your organisation's AI rules say otherwise.</li>
              <li>We keep what you've given us for the length of your programme and {RETENTION_MONTHS} months after, then delete it. You can ask us to delete it sooner, and we confirm in writing when it's done.</li>
            </ul>
            <p style={{ margin: "0 0 16px" }}>
              The full details are in our <a href={POLICY_PATH} target="_blank" rel="noopener noreferrer" style={{ color: AMBER }}>data policy</a>.
            </p>
            <label style={{ display: "flex", gap: 10, alignItems: "flex-start", margin: "0 0 20px", fontSize: 14 }}>
              <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} style={{ marginTop: 4 }} />
              <span>I've read the data policy and agree to it.</span>
            </label>
            <button type="button" style={{ ...BUTTON, opacity: agree ? 1 : 0.5 }} disabled={!agree || consent.isPending} onClick={() => consent.mutate()}>
              Continue to your dashboard
            </button>
            {consent.error && <p style={{ color: "#b91c1c", fontSize: 13, marginTop: 12 }}>{consent.error.message}</p>}
          </div>
        </div>
      </div>
    );
  }

  const cards = me.shared.filter((r) => r.tool === "use-case-card");
  const now = Date.now();
  const next = me.modules.find((m) => m.session && new Date(m.session.endsAt).getTime() > now);
  const doneCount = me.modules.filter((m) => m.progress.status === "done").length;
  const profileDone = !!me.student.profileCompletedAt;
  const previewing = !!me.viewer?.previewing;
  const notActive = me.cohort.status === "draft" || previewing;
  const first = me.student.name.split(" ")[0];

  return (
    <div style={PAGE}>
      <Header />
      <div style={WRAP}>
        {me.viewer?.canSwitch && <CohortSwitch current={me.viewer.cohortId} previewing={previewing} />}
        <ViewSwitch current="sessions" />
        <span style={{ ...CAPS, fontSize: 11, color: AMBER }}>
          {me.cohort.programmeName}{me.cohort.organisation ? ` · ${me.cohort.organisation}` : ""}
        </span>
        <h1 style={{ ...H1, marginTop: 8 }}>Hi {first}</h1>
        <p style={{ margin: "0 0 32px", fontSize: 16, lineHeight: 1.6, color: MUTED }}>
          Everything for your sessions is here: the dates, what we cover each time, the reading and a short task in between.
        </p>

        {/* Setup guide, for every student before the first session */}
        <div style={{ ...CARD, marginBottom: 32, display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap", justifyContent: "space-between" }}>
          <div style={{ flex: "1 1 280px", minWidth: 0 }}>
            <span style={{ ...CAPS, fontSize: 10, color: AMBER, display: "block", marginBottom: 6 }}>Setup guide</span>
            <h2 style={{ ...H2, fontSize: 17 }}>VS Code with Claude and Mistral</h2>
            <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: MUTED }}>
              Six steps from a fresh install to your first task with both agents, each with the screen you should see. About 30 minutes.
            </p>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, alignItems: "flex-start" }}>
            <a href={SETUP_GUIDE} target="_blank" rel="noopener noreferrer" style={BUTTON}>Open the setup guide</a>
            <a href={SETUP_GUIDE_MD} download title={AI_MD_TITLE} style={{ fontSize: 13, color: AMBER }}>Download for your AI (.md)</a>
            <a href={FILES_GUIDE} target="_blank" rel="noopener noreferrer" style={{ fontSize: 13, color: AMBER }}>How to use the tool files with your AI</a>
          </div>
        </div>

        {notActive && !previewing && (
          <div style={{ ...CARD, borderColor: AMBER, marginBottom: 32 }}>
            <span style={{ ...CAPS, fontSize: 10, color: AMBER, display: "block", marginBottom: 8 }}>Account status</span>
            <h2 style={H2}>Your account isn't active yet</h2>
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6, color: MUTED }}>
              It opens as soon as we've received payment. Until then you can look through the sessions and fill in your profile, and you'll be able to tick sessions off once it's active.
            </p>
          </div>
        )}

        {/* Next session */}
        <div style={{ background: INK, color: BG, borderRadius: 10, padding: 24, marginBottom: 32 }}>
          <span style={{ ...CAPS, fontSize: 10, color: AMBER, display: "block", marginBottom: 8 }}>
            {next ? `Next session · ${next.number} of ${me.modules.length}` : "Sessions"}
          </span>
          {next ? (
            <>
              <div style={{ display: "flex", gap: 14, alignItems: "center", marginBottom: 4 }}>
                <ModuleIcon name={next.icon} size={64} tone={toneFor(next.number, me.modules.length)} />
                <p style={{ ...ROBOTO, fontSize: 22, fontWeight: 700, margin: 0, minWidth: 0 }}>{next.title}</p>
              </div>
              <p style={{ margin: "0 0 4px", fontSize: 15 }}>{formatWhen(next.session!.startsAt)}, {me.cohort.sessionMinutes} minutes</p>
              {viewerZone !== me.cohort.timezone && (
                <p style={{ margin: 0, fontSize: 13, color: "rgba(246,241,234,0.6)" }}>
                  That's {formatWhen(next.session!.startsAt, me.cohort.timezone)} {zoneName(me.cohort.timezone)} time.
                </p>
              )}
            </>
          ) : (
            <p style={{ margin: 0, fontSize: 15 }}>
              {me.modules.some((m) => m.session) ? "That was the last one. Keep sending a piece of work a week for review." : "We'll put your dates here as soon as they're agreed."}
            </p>
          )}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 20 }}>
            {me.cohort.meetUrl && next && (
              <a href={me.cohort.meetUrl} target="_blank" rel="noopener noreferrer" style={BUTTON}>Join the call</a>
            )}
            {me.modules.some((m) => m.session) && (
              <button type="button" onClick={() => downloadCalendar(me)} style={{ ...BUTTON_QUIET, color: BG, borderColor: "rgba(246,241,234,0.4)" }}>
                Add all sessions to my calendar
              </button>
            )}
          </div>
        </div>

        {/* Getting started */}
        <h2 style={H2}>Getting started</h2>
        <div style={{ display: "grid", gap: 12, marginBottom: 40 }}>
          <StepCard n={1} title="Tell us about you" done={profileDone}>
            <p style={{ margin: "0 0 12px", fontSize: 14, lineHeight: 1.6, color: MUTED }}>
              {profileDone
                ? "Thanks, we've got it. You can update it any time."
                : "Your role, your background and the task you'd like help with, so we can prepare for you before we meet. About 5 minutes."}
            </p>
            <Link href="/learn/profile" style={profileDone ? BUTTON_QUIET : BUTTON}>
              {profileDone ? "Edit my profile" : "Fill in my profile"}
            </Link>
          </StepCard>
          <StepCard n={2} title="Your use cases" done={cards.length > 0}>
            <p style={{ margin: "0 0 12px", fontSize: 14, lineHeight: 1.6, color: MUTED }}>
              Pick one real task from your week and write it up as a use case card: what starts it, what goes in, what comes out, what AI does and what you keep. It takes about 20 minutes. Your card stays in your browser, so save it to a file under "Your work" when you stop, and choose "Share with Tutto" there when you'd like us to read it before we meet.
            </p>
            {cards.length > 0 && (
              <ul style={{ margin: "0 0 12px", padding: 0, listStyle: "none", display: "grid", gap: 6 }}>
                {cards.map((c) => (
                  <li key={c.id} style={{ fontSize: 14 }}>
                    <span style={{ fontWeight: 600 }}>{c.title || "Untitled card"}</span>
                    <span style={{ color: MUTED, fontSize: 12 }}> · shared with us {new Date(c.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span>
                  </li>
                ))}
              </ul>
            )}
            <a href={WORKSHEET} style={cards.length ? BUTTON_QUIET : BUTTON}>
              {cards.length ? "Open the use case card" : "Start your use case card"}
            </a>
            <p style={{ margin: "10px 0 0", fontSize: 13, color: MUTED }}>
              Rather work directly with your AI? <a href={WORKSHEET_MD} download title={AI_MD_TITLE} style={{ color: AMBER }}>Download for your AI (.md)</a>
            </p>
          </StepCard>
        </div>

        <PasskeyCard />

        {/* Modules */}
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 16, marginBottom: 8 }}>
          <h2 style={{ ...H2, margin: 0 }}>Your sessions</h2>
          <span style={{ fontSize: 13, color: MUTED }}>{doneCount} of {me.modules.length} done</span>
        </div>
        <div style={{ height: 6, background: RULE, borderRadius: 3, marginBottom: 16, overflow: "hidden" }}>
          <div style={{ width: `${(doneCount / Math.max(me.modules.length, 1)) * 100}%`, height: "100%", background: AMBER }} />
        </div>
        <div style={{ display: "grid", gap: 12 }}>
          {me.modules.map((m) => (
            <ModuleCard
              key={m.number}
              m={m}
              timezone={me.cohort.timezone}
              past={!!m.session && new Date(m.session.endsAt).getTime() < now}
              locked={notActive}
              tone={toneFor(m.number, me.modules.length)}
            />
          ))}
        </div>
        {me.spares.length > 0 && (
          <p style={{ fontSize: 13, color: MUTED, marginTop: 16 }}>
            Held spare in case a session moves: {me.spares.map((s) => formatWhen(s.startsAt)).join(" and ")}.
          </p>
        )}

        <div style={{ marginTop: 48, paddingTop: 24, borderTop: `1px solid ${RULE}`, display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap", fontSize: 13, color: MUTED }}>
          <span>
            Questions? Email <a href="mailto:daniel@tutto.one" style={{ color: INK }}>daniel@tutto.one</a>
            {" · "}<a href={POLICY_PATH} style={{ color: INK }}>How we handle your data</a>
          </span>
          <button type="button" onClick={() => logout.mutate()} style={{ background: "none", border: 0, color: MUTED, cursor: "pointer", fontSize: 13, textDecoration: "underline" }}>
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Viewing as another cohort (Daniel's own account only) ────────────────────

/** Shows Daniel any cohort's dashboard as its students see it. Read-only, so his ticks stay in his own cohort. */
function CohortSwitch({ current, previewing }: { current: number; previewing: boolean }) {
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["/api/learn/view-cohorts"],
    queryFn: () => api<{ own: number; cohorts: { id: number; name: string; status: string }[] }>("GET", "/api/learn/view-cohorts"),
  });
  const pick = useMutation({
    mutationFn: (cohortId: number | null) => api("POST", "/api/learn/view-cohort", { cohortId }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/learn/me"] });
      qc.invalidateQueries({ queryKey: ["/api/learn/library"] });
    },
  });
  if (!data) return null;
  return (
    <div style={{ ...CARD, padding: "12px 16px", marginBottom: 24, display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", borderColor: previewing ? AMBER : RULE }}>
      <label htmlFor="view-cohort" style={{ ...CAPS, fontSize: 10, color: AMBER }}>View as</label>
      <select
        id="view-cohort"
        value={current}
        onChange={(e) => { const id = Number(e.target.value); pick.mutate(id === data.own ? null : id); }}
        disabled={pick.isPending}
        style={{ ...INPUT, width: "auto", flex: "1 1 220px", padding: "6px 10px" }}
      >
        {data.cohorts.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}{c.id === data.own ? " (your own)" : c.status === "draft" ? " (draft)" : ""}
          </option>
        ))}
      </select>
      {previewing && <span style={{ fontSize: 13, color: MUTED }}>What this cohort sees. Ticking off is off.</span>}
    </div>
  );
}

// ── Passkeys ─────────────────────────────────────────────────────────────────

type PasskeyRow = { id: number; name: string; createdAt: string; lastUsedAt: string | null };

/** A best guess at what to call this device, so the list reads "iPhone" and "Mac" without asking. */
function deviceName(): string {
  const ua = navigator.userAgent;
  if (/iPhone/.test(ua)) return "iPhone";
  if (/iPad/.test(ua)) return "iPad";
  if (/Android/.test(ua)) return "Android phone";
  if (/Macintosh/.test(ua)) return "Mac";
  if (/Windows/.test(ua)) return "Windows computer";
  return "This device";
}

/** Add a passkey on each device, so signing in is Face ID, Touch ID or a PIN instead of an emailed link. */
function PasskeyCard() {
  const qc = useQueryClient();
  const supported = typeof window !== "undefined" && browserSupportsWebAuthn();
  const { data: keys = [] } = useQuery({
    queryKey: ["/api/learn/passkeys"],
    queryFn: () => api<PasskeyRow[]>("GET", "/api/learn/passkeys"),
    enabled: supported,
  });
  const [error, setError] = useState("");
  const add = useMutation({
    mutationFn: async () => {
      const { options, challengeToken } = await api<{ options: any; challengeToken: string }>("POST", "/api/learn/passkeys/register/options", {});
      const response = await startRegistration({ optionsJSON: options });
      return api("POST", "/api/learn/passkeys/register/verify", { response, challengeToken, name: deviceName() });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/learn/passkeys"] }),
    onError: (err: Error) => {
      if (err.name === "NotAllowedError" || err.name === "AbortError") return;
      setError(err.name === "InvalidStateError" ? "This device already has a passkey for your account." : err.message);
    },
  });
  const remove = useMutation({
    mutationFn: (id: number) => api("DELETE", `/api/learn/passkeys/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/learn/passkeys"] }),
  });
  if (!supported) return null;
  const day = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

  return (
    <div style={{ ...CARD, marginBottom: 40 }}>
      <span style={{ ...CAPS, fontSize: 10, color: AMBER, display: "block", marginBottom: 6 }}>Signing in</span>
      <h2 style={{ ...H2, fontSize: 17 }}>{keys.length ? "Your passkeys" : "Sign in faster with a passkey"}</h2>
      <p style={{ margin: "0 0 12px", fontSize: 14, lineHeight: 1.6, color: MUTED }}>
        A passkey lets you sign in with Face ID, Touch ID or your PIN, so you don't wait for an emailed link each time. It's safer than a password too: it only works on tutto.one, so nobody can trick you into using it on a fake page. Add one on each device you use.
      </p>
      {keys.length > 0 && (
        <ul style={{ margin: "0 0 12px", padding: 0, listStyle: "none", display: "grid", gap: 6 }}>
          {keys.map((k) => (
            <li key={k.id} style={{ fontSize: 14, display: "flex", gap: 8, alignItems: "baseline", flexWrap: "wrap" }}>
              <span style={{ fontWeight: 600 }}>{k.name}</span>
              <span style={{ color: MUTED, fontSize: 12 }}>
                added {day(k.createdAt)}{k.lastUsedAt ? `, last used ${day(k.lastUsedAt)}` : ""}
              </span>
              <button
                type="button"
                onClick={() => remove.mutate(k.id)}
                disabled={remove.isPending}
                style={{ background: "none", border: 0, padding: 0, color: MUTED, fontSize: 12, textDecoration: "underline", cursor: "pointer" }}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
      <button type="button" style={keys.length ? BUTTON_QUIET : BUTTON} onClick={() => { setError(""); add.mutate(); }} disabled={add.isPending}>
        {add.isPending ? "Waiting for your device..." : keys.length ? "Add a passkey on this device" : "Add a passkey"}
      </button>
      {error && <p style={{ color: "#b91c1c", fontSize: 13, marginTop: 12 }}>{error}</p>}
    </div>
  );
}

// ── /learn/library ───────────────────────────────────────────────────────────

/** The two ways to see /learn: the programme session by session, or everything you've been given in one searchable place. */
function ViewSwitch({ current }: { current: "sessions" | "library" }) {
  const tab = (active: boolean): React.CSSProperties => ({
    ...ROBOTO, fontSize: 13, fontWeight: 700, letterSpacing: "0.02em", padding: "7px 14px", borderRadius: 999,
    textDecoration: "none", color: active ? BG : MUTED, background: active ? INK : "transparent",
  });
  return (
    <nav aria-label="Dashboard view" style={{ display: "flex", justifyContent: "flex-end", marginBottom: 20 }}>
      <div style={{ display: "inline-flex", gap: 2, padding: 3, border: `1px solid ${RULE}`, borderRadius: 999, background: "#fff" }}>
        <Link href="/learn/dashboard" style={tab(current === "sessions")} aria-current={current === "sessions" ? "page" : undefined}>Your sessions</Link>
        <Link href="/learn/library" style={tab(current === "library")} aria-current={current === "library" ? "page" : undefined}>Library and search</Link>
      </div>
    </nav>
  );
}

export function LearnLibrary() {
  useTitle("Your library");
  const { data: me, isLoading, error } = useMe();

  if (isLoading || (error && error.message === "UNAUTHORIZED")) {
    return <div style={PAGE}><Header /><div style={WRAP}><p style={{ color: MUTED }}>Loading...</p></div></div>;
  }
  if (!me) {
    return <div style={PAGE}><Header /><div style={WRAP}><p>{error?.message ?? "Something went wrong."}</p></div></div>;
  }
  // The data policy comes first, as on the dashboard.
  if (!me.policyCurrent) return <Redirect to="/learn/dashboard" />;

  const sessions = me.modules.map((m) => ({
    number: m.number,
    title: m.title,
    when: m.session ? formatWhen(m.session.startsAt) : null,
  }));

  return (
    <div style={PAGE}>
      <Header />
      <div style={{ ...WRAP, maxWidth: 980 }}>
        <ViewSwitch current="library" />
        <span style={{ ...CAPS, fontSize: 11, color: AMBER }}>
          {me.cohort.programmeName}{me.cohort.organisation ? ` · ${me.cohort.organisation}` : ""}
        </span>
        <h1 style={{ ...H1, marginTop: 8 }}>Everything from your programme</h1>
        <p style={{ margin: "0 0 8px", fontSize: 16, lineHeight: 1.6, color: MUTED, maxWidth: 640 }}>
          Every handout, guide, tool and course you've been given, in one place. Search inside all of them at once, or browse by topic or by session. New ones appear here as we go.
        </p>
        <Library sessions={sessions} />
        <div style={{ marginTop: 40, paddingTop: 24, borderTop: `1px solid ${RULE}`, fontSize: 13, color: MUTED }}>
          Can't find something we sent you? Email <a href="mailto:daniel@tutto.one" style={{ color: INK }}>daniel@tutto.one</a> and we'll add it.
        </div>
      </div>
    </div>
  );
}

// ── /learn/profile ───────────────────────────────────────────────────────────

const PROFILE_FIELDS = [
  "name", "jobTitle", "linkedinUrl", "background", "currentAccounts", "taskToBring", "setupNotes",
  "altContactName", "altContactEmail", "altContactPhone",
] as const;
type ProfileForm = Record<(typeof PROFILE_FIELDS)[number], string>;

function Field({ id, label, hint, value, onChange, multiline, type = "text", required }: {
  id: string; label: string; hint?: string; value: string; onChange: (v: string) => void;
  multiline?: boolean; type?: string; required?: boolean;
}) {
  return (
    <div style={{ marginBottom: 20 }}>
      <label htmlFor={id} style={LABEL}>{label}</label>
      {hint && <p style={{ margin: "0 0 8px", fontSize: 13, color: MUTED, lineHeight: 1.5 }}>{hint}</p>}
      {multiline ? (
        <textarea id={id} value={value} onChange={(e) => onChange(e.target.value)} rows={5} style={{ ...INPUT, resize: "vertical" }} />
      ) : (
        <input id={id} type={type} value={value} onChange={(e) => onChange(e.target.value)} required={required} style={INPUT} />
      )}
    </div>
  );
}

export function LearnProfile() {
  useTitle("Your profile");
  const [, navigate] = useLocation();
  const qc = useQueryClient();
  const { data: me } = useMe();
  const [form, setForm] = useState<ProfileForm | null>(null);

  useEffect(() => {
    if (me && !form) {
      setForm(Object.fromEntries(PROFILE_FIELDS.map((k) => [k, me.student[k] ?? ""])) as ProfileForm);
    }
  }, [me, form]);

  const save = useMutation({
    mutationFn: (data: ProfileForm) => api("PUT", "/api/learn/profile", data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/learn/me"] });
      navigate("/learn/dashboard");
    },
  });

  if (!me || !form) {
    return <div style={PAGE}><Header /><div style={WRAP}><p style={{ color: MUTED }}>Loading...</p></div></div>;
  }
  const set = (k: keyof ProfileForm) => (v: string) => setForm({ ...form, [k]: v });
  const solo = !me.cohort.organisation;

  return (
    <div style={PAGE}>
      <Header />
      <div style={WRAP}>
        <Link href="/learn/dashboard" style={{ fontSize: 13, color: MUTED }}>Back to your dashboard</Link>
        <h1 style={{ ...H1, marginTop: 16 }}>Tell us about you</h1>
        <p style={{ margin: "0 0 32px", fontSize: 16, lineHeight: 1.6, color: MUTED }}>
          We read this before the first session, so we can work on your real tasks from the start. Only we see it.
        </p>

        <form onSubmit={(e) => { e.preventDefault(); save.mutate(form); }}>
          <div style={{ ...CARD, marginBottom: 16 }}>
            <h2 style={{ ...H2, fontSize: 17, marginBottom: 16 }}>You</h2>
            <Field id="name" label="Your name" value={form.name} onChange={set("name")} required />
            <Field id="jobTitle" label="Your role" value={form.jobTitle} onChange={set("jobTitle")} />
            <Field
              id="linkedinUrl" label="LinkedIn or a profile link" type="url"
              hint="Optional. Any page that says what you do."
              value={form.linkedinUrl} onChange={set("linkedinUrl")}
            />
            <Field
              id="background" label="Your background" multiline
              hint="What your work involves day to day, and how you use AI now, if at all."
              value={form.background} onChange={set("background")}
            />
          </div>

          <div style={{ ...CARD, marginBottom: 16 }}>
            <h2 style={{ ...H2, fontSize: 17, marginBottom: 16 }}>Your setup and your task</h2>
            <Field
              id="currentAccounts" label="Which AI accounts do you have?"
              hint="For example Claude Pro, ChatGPT free, Copilot through work."
              value={form.currentAccounts} onChange={set("currentAccounts")}
            />
            <Field
              id="taskToBring" label="One real task you'd like help with" multiline
              hint="Something from your own week that repeats. Leave out client names and personal data for now."
              value={form.taskToBring} onChange={set("taskToBring")}
            />
            <Field
              id="setupNotes" label="Your computer"
              hint={solo ? "Make, model and operating system, so we can check it's ready before we start." : "Mac or Windows, and whether it's a work laptop with restrictions on what you can install."}
              value={form.setupNotes} onChange={set("setupNotes")}
            />
          </div>

          <div style={{ ...CARD, marginBottom: 24 }}>
            <h2 style={{ ...H2, fontSize: 17, marginBottom: 4 }}>Someone else we can contact</h2>
            <p style={{ margin: "0 0 16px", fontSize: 13, color: MUTED, lineHeight: 1.5 }}>
              Optional. Who we should get in touch with if a session moves and we can't reach you{solo ? "" : ", such as a colleague or an assistant"}. Please ask them first: we only use it for that and delete it with the rest of your details.
            </p>
            <Field id="altContactName" label="Name" value={form.altContactName} onChange={set("altContactName")} />
            <Field id="altContactEmail" label="Email" type="email" value={form.altContactEmail} onChange={set("altContactEmail")} />
            <Field id="altContactPhone" label="Phone" type="tel" value={form.altContactPhone} onChange={set("altContactPhone")} />
          </div>

          <button type="submit" style={BUTTON} disabled={save.isPending}>
            {save.isPending ? "Saving..." : "Save my profile"}
          </button>
          {save.error && <p style={{ color: "#b91c1c", fontSize: 13, marginTop: 12 }}>{save.error.message}</p>}
        </form>
      </div>
    </div>
  );
}
