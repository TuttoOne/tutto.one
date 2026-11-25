/**
 * /learn/trainer: where a trainer signs in and runs the cohorts admin has
 * given them. They see the dates, the people and how far each has got, mark
 * sessions and add people. Everything else stays in admin.
 *
 * Private and unlisted, like the rest of /learn. Talks to /api/trainer/* in
 * server/trainer-routes.ts.
 */
import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Header } from "@/components/layout/Layout";
import { SITE_TITLE } from "@/lib/i18n";
import { POLICY_PATH } from "@shared/data-policy";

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
const WRAP: React.CSSProperties = { maxWidth: 880, margin: "0 auto", padding: "112px 16px 96px" };
const CARD: React.CSSProperties = { background: "#fff", border: `1px solid ${RULE}`, borderRadius: 10, padding: 24 };
const H1: React.CSSProperties = { ...ROBOTO, fontSize: 32, fontWeight: 700, lineHeight: 1.15, margin: "0 0 12px" };
const H2: React.CSSProperties = { ...ROBOTO, fontSize: 20, fontWeight: 700, margin: "0 0 8px" };
const H3: React.CSSProperties = { ...ROBOTO, fontSize: 15, fontWeight: 700, margin: "20px 0 8px" };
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
const BUTTON_QUIET: React.CSSProperties = { ...BUTTON, background: "transparent", color: INK, borderColor: INK, padding: "7px 14px" };

function useTitle(title: string) {
  useEffect(() => {
    document.title = `${title} | Tutto`;
    return () => { document.title = SITE_TITLE; };
  }, [title]);
}

// ── Types (as /api/trainer/me sends them) ────────────────────────────────────

type Progress = { moduleNumber: number; status: string; practiceNote: string | null };
type Person = {
  id: number; name: string; email: string; jobTitle: string | null; background: string | null;
  taskToBring: string | null; setupNotes: string | null; invitedAt: string | null;
  profileCompletedAt: string | null; lastLoginAt: string | null; progress: Progress[];
};
type Session = {
  id: number; moduleNumber: number | null; startsAt: string; endsAt: string;
  titleOverride: string | null; status: string; isSpare: boolean;
};
type TrainerCohort = {
  id: number; name: string; organisation: string | null; status: "draft" | "active" | "done";
  programmeName: string; timezone: string; sessionMinutes: number; meetUrl: string | null;
  modules: { number: number; title: string }[]; sessions: Session[]; students: Person[];
};
type Me = { trainer: { name: string; email: string }; cohorts: TrainerCohort[] };

const ME_KEY = ["/api/trainer/me"];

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

function inZone(iso: string, timeZone: string) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone, weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
  }).format(new Date(iso));
}

function shortDate(iso: string | null) {
  return iso ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" }).format(new Date(iso)) : "";
}

// ── /learn/trainer ───────────────────────────────────────────────────────────

export function TrainerLogin() {
  useTitle("Trainer sign-in");
  const [, navigate] = useLocation();
  useEffect(() => {
    fetch("/api/trainer/me", { credentials: "same-origin" })
      .then((r) => { if (r.ok) navigate("/learn/trainer/dashboard", { replace: true }); })
      .catch(() => {});
  }, [navigate]);
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const send = useMutation({
    mutationFn: () => api("POST", "/api/trainer/login", { email }),
    onSuccess: () => setSent(true),
  });

  return (
    <div style={PAGE}>
      <Header />
      <div style={{ ...WRAP, maxWidth: 480 }}>
        <span style={{ ...CAPS, fontSize: 11, color: AMBER }}>Praxis trainers</span>
        <h1 style={{ ...H1, marginTop: 8 }}>Your cohorts</h1>
        {sent ? (
          <div style={CARD}>
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6 }}>
              If {email} is set up as a trainer, a sign-in link is on its way. It lasts 15 minutes.
            </p>
          </div>
        ) : (
          <form style={CARD} onSubmit={(e) => { e.preventDefault(); send.mutate(); }}>
            <p style={{ margin: "0 0 20px", fontSize: 15, lineHeight: 1.6 }}>
              Enter the email Daniel set you up with and we'll send you a link. There's no password.
            </p>
            <label style={LABEL} htmlFor="trainer-email">Email</label>
            <input
              id="trainer-email" type="email" required autoComplete="email"
              value={email} onChange={(e) => setEmail(e.target.value)}
              style={{ ...INPUT, marginBottom: 16 }}
            />
            <button type="submit" style={BUTTON} disabled={send.isPending}>
              {send.isPending ? "Sending..." : "Send me a link"}
            </button>
            {send.error && <p style={{ color: "#b91c1c", fontSize: 13, marginTop: 12 }}>{send.error.message}</p>}
          </form>
        )}
        <p style={{ fontSize: 12, color: MUTED, marginTop: 24, textAlign: "center" }}>
          On a programme yourself? <Link href="/learn" style={{ color: MUTED }}>Student sign-in</Link>
        </p>
      </div>
    </div>
  );
}

// ── /learn/trainer/auth?token= ───────────────────────────────────────────────

export function TrainerAuth() {
  useTitle("Signing in");
  const [, navigate] = useLocation();
  const qc = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const token = new URLSearchParams(window.location.search).get("token");

  // Spent only when a person presses the button, so mail scanners can't use it up.
  const signIn = () => {
    if (!token) return;
    setBusy(true);
    api("POST", "/api/trainer/auth", { token })
      .then(() => {
        qc.removeQueries({ queryKey: ME_KEY });
        navigate("/learn/trainer/dashboard", { replace: true });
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
        <div style={CARD}>
          {error || !token ? (
            <>
              <p style={{ margin: "0 0 16px", fontSize: 15, lineHeight: 1.6 }}>{error ?? "This link is missing its code."}</p>
              <Link href="/learn/trainer" style={BUTTON}>Send me a new link</Link>
            </>
          ) : (
            <>
              <p style={{ margin: "0 0 16px", fontSize: 15, lineHeight: 1.6 }}>Press the button to sign in as a trainer.</p>
              <button type="button" onClick={signIn} disabled={busy} style={{ ...BUTTON, opacity: busy ? 0.6 : 1 }}>
                {busy ? "Signing you in..." : "Sign me in"}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ── /learn/trainer/dashboard ─────────────────────────────────────────────────

function PersonRow({ p, modules }: { p: Person; modules: TrainerCohort["modules"] }) {
  const [open, setOpen] = useState(false);
  const done = p.progress.filter((x) => x.status === "done").length;
  const notes = p.progress.filter((x) => x.practiceNote);
  const state = p.lastLoginAt ? `last in ${shortDate(p.lastLoginAt)}` : p.invitedAt ? `invited ${shortDate(p.invitedAt)}` : "not invited yet";
  return (
    <li style={{ borderTop: `1px solid ${RULE}`, padding: "10px 0" }}>
      <button
        type="button" onClick={() => setOpen(!open)} aria-expanded={open}
        style={{ all: "unset", cursor: "pointer", display: "flex", gap: 12, width: "100%", alignItems: "baseline", flexWrap: "wrap" }}
      >
        <strong style={{ fontSize: 14 }}>{p.name}</strong>
        <span style={{ fontSize: 13, color: MUTED }}>{p.jobTitle || p.email}</span>
        <span style={{ fontSize: 12, color: MUTED, marginLeft: "auto" }}>
          {done}/{modules.length} done · {state}{p.profileCompletedAt ? "" : " · no profile yet"}
        </span>
      </button>
      {open && (
        <div style={{ fontSize: 13, lineHeight: 1.6, marginTop: 8, color: INK }}>
          <p style={{ margin: "0 0 6px" }}><a href={`mailto:${p.email}`} style={{ color: INK }}>{p.email}</a></p>
          {p.background && <p style={{ margin: "0 0 6px" }}><span style={LABEL}>Background</span>{p.background}</p>}
          {p.taskToBring && <p style={{ margin: "0 0 6px" }}><span style={LABEL}>The task they're bringing</span>{p.taskToBring}</p>}
          {p.setupNotes && <p style={{ margin: "0 0 6px" }}><span style={LABEL}>Their setup</span>{p.setupNotes}</p>}
          {notes.map((n) => (
            <p key={n.moduleNumber} style={{ margin: "0 0 6px" }}>
              <span style={LABEL}>Practice note, session {n.moduleNumber}</span>{n.practiceNote}
            </p>
          ))}
        </div>
      )}
    </li>
  );
}

function CohortPanel({ c }: { c: TrainerCohort }) {
  const qc = useQueryClient();
  const refresh = () => qc.invalidateQueries({ queryKey: ME_KEY });
  const [lines, setLines] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const title = (s: Session) => s.isSpare ? "Spare date" : `${s.moduleNumber}. ${s.titleOverride || c.modules.find((m) => m.number === s.moduleNumber)?.title || "Session"}`;

  const mark = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) => api("PATCH", `/api/trainer/sessions/${id}`, { status }),
    onSuccess: refresh,
    onError: (e: Error) => setMsg(e.message),
  });
  const add = useMutation({
    mutationFn: () => api<{ added: number; skipped: string[] }>("POST", `/api/trainer/cohorts/${c.id}/students`, { lines }),
    onSuccess: (r) => {
      setLines("");
      setMsg(`Added ${r.added}.${r.skipped.length ? ` Couldn't read: ${r.skipped.join("; ")}` : ""} Daniel sends their welcome email from admin.`);
      refresh();
    },
    onError: (e: Error) => setMsg(e.message),
  });

  return (
    <section style={{ ...CARD, marginBottom: 24 }}>
      <div style={{ display: "flex", gap: 12, alignItems: "baseline", flexWrap: "wrap" }}>
        <h2 style={H2}>{c.name}</h2>
        <span style={{ ...CAPS, fontSize: 10, color: c.status === "active" ? AMBER : MUTED }}>
          {c.status === "draft" ? "draft: not signed yet" : c.status}
        </span>
      </div>
      <p style={{ margin: 0, fontSize: 13, color: MUTED }}>
        {c.organisation ? `${c.organisation} · ` : ""}{c.programmeName} · {c.sessionMinutes} min · times in {c.timezone}
        {c.meetUrl && <> · <a href={c.meetUrl} target="_blank" rel="noopener noreferrer" style={{ color: INK }}>call link</a></>}
      </p>

      <h3 style={H3}>Sessions</h3>
      {c.sessions.length === 0 && <p style={{ fontSize: 13, color: MUTED, margin: 0 }}>No dates yet. Daniel adds them in admin.</p>}
      <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
        {c.sessions.map((s) => (
          <li key={s.id} style={{ display: "flex", gap: 12, alignItems: "center", padding: "6px 0", borderTop: `1px solid ${RULE}`, fontSize: 13, flexWrap: "wrap" }}>
            <span style={{ width: 170, fontVariantNumeric: "tabular-nums" }}>{inZone(s.startsAt, c.timezone)}</span>
            <span style={{ flex: 1, color: s.isSpare ? MUTED : INK }}>{title(s)}</span>
            <select
              aria-label={`Status of ${title(s)}`}
              value={s.status}
              disabled={mark.isPending}
              onChange={(e) => {
                const status = e.target.value;
                if (status === "done" && !window.confirm("Mark this session done? It ticks it off for everyone in the cohort and shows them the notes after it.")) return;
                mark.mutate({ id: s.id, status });
              }}
              style={{ fontSize: 12, border: `1px solid ${RULE}`, borderRadius: 4, padding: "2px 4px", background: "#fff" }}
            >
              <option value="scheduled">Scheduled</option>
              <option value="done">Done</option>
              <option value="moved">Moved</option>
            </select>
          </li>
        ))}
      </ul>

      <h3 style={H3}>People ({c.students.length})</h3>
      <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
        {c.students.map((p) => <PersonRow key={p.id} p={p} modules={c.modules} />)}
      </ul>

      <div style={{ borderTop: `1px solid ${RULE}`, paddingTop: 12, marginTop: 4 }}>
        <label style={LABEL} htmlFor={`add-${c.id}`}>Add people, one per line: Name, email</label>
        <textarea
          id={`add-${c.id}`} rows={2} value={lines} onChange={(e) => setLines(e.target.value)}
          placeholder="Jane Smith, jane@example.com" style={{ ...INPUT, resize: "vertical" }}
        />
        <div style={{ display: "flex", gap: 12, alignItems: "center", marginTop: 8, flexWrap: "wrap" }}>
          <button type="button" style={BUTTON_QUIET} disabled={!lines.trim() || add.isPending} onClick={() => add.mutate()}>Add</button>
          {msg && <span style={{ fontSize: 12, color: MUTED }}>{msg}</span>}
        </div>
      </div>
    </section>
  );
}

export function TrainerDashboard() {
  useTitle("Your cohorts");
  const [, navigate] = useLocation();
  const qc = useQueryClient();
  const { data, error, isLoading } = useQuery({ queryKey: ME_KEY, queryFn: () => api<Me>("GET", "/api/trainer/me"), retry: false });
  useEffect(() => {
    if (error?.message === "UNAUTHORIZED") navigate("/learn/trainer");
  }, [error, navigate]);

  const signOut = () => api("POST", "/api/trainer/logout").finally(() => {
    qc.removeQueries({ queryKey: ME_KEY });
    navigate("/learn/trainer");
  });

  return (
    <div style={PAGE}>
      <Header />
      <div style={WRAP}>
        <span style={{ ...CAPS, fontSize: 11, color: AMBER }}>Praxis trainers</span>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
          <h1 style={{ ...H1, marginTop: 8 }}>{data ? `Hi ${data.trainer.name.split(/\s+/)[0]}` : "Your cohorts"}</h1>
          {data && <button type="button" onClick={signOut} style={BUTTON_QUIET}>Sign out</button>}
        </div>
        <p style={{ fontSize: 14, color: MUTED, margin: "0 0 24px", lineHeight: 1.6 }}>
          The cohorts you teach. Marking a session done ticks it off for the whole cohort. Welcome emails, removing
          people and changing dates go through Daniel. What you see here is covered by our <a href={POLICY_PATH} style={{ color: MUTED }}>data policy</a>:
          use it for teaching, and don't copy it anywhere else.
        </p>
        {isLoading && <p style={{ fontSize: 14 }}>Loading...</p>}
        {error && error.message !== "UNAUTHORIZED" && <p style={{ color: "#b91c1c", fontSize: 14 }}>{error.message}</p>}
        {data && data.cohorts.length === 0 && (
          <div style={CARD}><p style={{ margin: 0, fontSize: 15 }}>No cohorts assigned to you yet. Ask Daniel to add you to one.</p></div>
        )}
        {data?.cohorts.map((c) => <CohortPanel key={c.id} c={c} />)}
      </div>
    </div>
  );
}
