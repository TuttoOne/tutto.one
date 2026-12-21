/**
 * The frame the legal notice and the terms of sale share: the same paper
 * background and type as /data-policy, a kicker with the update date, then the
 * sections. Copy is bilingual and follows the site's language toggle.
 */
import { useEffect } from "react";
import { Header, Footer } from "@/components/layout/Layout";
import { SITE_TITLE, useLocale } from "@/lib/i18n";
import { LEGAL_UPDATED } from "@shared/company";

const ROBOTO: React.CSSProperties = { fontFamily: "'Roboto', -apple-system, sans-serif" };
const INTER: React.CSSProperties = { fontFamily: "'Inter', -apple-system, sans-serif" };
const CAPS: React.CSSProperties = { ...INTER, textTransform: "uppercase", letterSpacing: "0.12em" };
export const BG = "#f6f1ea";
export const INK = "#1a1a1a";
export const AMBER = "#d97706";
export const MUTED = "#6b645a";

export const H2: React.CSSProperties = { ...ROBOTO, fontSize: 22, fontWeight: 700, margin: "40px 0 12px" };
export const P: React.CSSProperties = { margin: "0 0 14px", fontSize: 16, lineHeight: 1.65 };
export const UL: React.CSSProperties = { margin: "0 0 14px", paddingLeft: 22, fontSize: 16, lineHeight: 1.65, listStyle: "disc", display: "grid", gap: 6 };
export const A: React.CSSProperties = { color: AMBER };

export function LegalPage({ kicker, title, tabTitle, intro, children }: {
  kicker: string;
  title: string;
  tabTitle: string;
  intro?: React.ReactNode;
  children: React.ReactNode;
}) {
  const locale = useLocale();
  useEffect(() => {
    document.title = tabTitle;
    return () => { document.title = SITE_TITLE; };
  }, [tabTitle]);

  const updated = new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-GB", { day: "numeric", month: "long", year: "numeric" })
    .format(new Date(`${LEGAL_UPDATED}T12:00:00`));

  return (
    <div style={{ minHeight: "100vh", background: BG, color: INK, ...INTER, display: "flex", flexDirection: "column" }}>
      <Header />
      <main style={{ maxWidth: 760, width: "100%", margin: "0 auto", padding: "112px 16px 96px", flex: 1 }}>
        <span style={{ ...CAPS, fontSize: 11, color: AMBER }}>
          {kicker} · {locale === "fr" ? "mis à jour le" : "updated"} {updated}
        </span>
        <h1 style={{ ...ROBOTO, fontSize: 36, fontWeight: 700, lineHeight: 1.15, margin: "8px 0 16px" }}>{title}</h1>
        {intro && <p style={{ ...P, fontSize: 18, color: MUTED }}>{intro}</p>}
        {children}
      </main>
      <Footer />
    </div>
  );
}
