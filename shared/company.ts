/**
 * The French company behind tutto.one, as the Kbis extract of 21 December 2026
 * gives it. The legal notice, the terms of sale, the privacy page and the
 * footer all read from here, so a change is made once.
 *
 * Don't put these live before ACTIVITY_START: until then the company isn't
 * trading. Fields set to null are not confirmed yet and the pages leave them
 * out: fill them in only from the official source named beside each one.
 *
 * Tutto UK Ltd and Tutto Consulting Services (Pty) Ltd are separate companies.
 * If the site presents them, give each its own block with details from
 * Companies House and CIPC. Never mix them into this one.
 */
export const COMPANY = {
  name: "TUTTO IA",
  legalForm: { fr: "SARL à associé unique", en: "single-member limited company (SARL à associé unique)" },
  capital: { fr: "1 000 €", en: "€1,000" },
  address: ["370 Chemin de Rieuzal", "Manoir de Rieuzal", "46130 Loubressac", "France"],
  rcs: "134 343 599",
  rcsCity: "Cahors",
  siren: "134 343 599",
  /** Head office SIRET: from avis-situation-sirene.insee.fr once INSEE publishes it. */
  siret: null as string | null,
  /** Expected 70.22Z. Add only once INSEE confirms it. */
  ape: null as string | null,
  /**
   * FR77134343599, worked out from the SIREN. VIES said "not valid" on
   * 21 December 2026: the tax office hadn't issued it yet. Set it here once
   * VIES confirms it, and the legal notice shows it.
   */
  vat: null as string | null,
  director: "Daniel Forsthofer",
  activity: { fr: "Conseil et formation en intelligence artificielle", en: "AI consulting and training" },
  email: "daniel@tutto.one",
  phone: "+33 6 84 20 56 38",
} as const;

/** The company starts trading on this date (Kbis). */
export const ACTIVITY_START = "2027-01-04";

/** Shown as "last updated" on the legal notice and the terms of sale. */
export const LEGAL_UPDATED = "2027-01-04";

/**
 * The site's host. Replit runs the site and its database (see shared/data-policy.ts).
 * The address is the one on Replit's 2025 US trademark filing: check it on
 * replit.com's terms page before going live. The law also asks for the host's
 * phone number: add it here once found, the notice shows it when it's set.
 */
export const HOST = {
  name: "Replit, Inc.",
  address: "1001 E Hillsdale Blvd, Suite 400W, Foster City, CA 94404, USA",
  phone: null as string | null,
  web: "https://replit.com",
} as const;

export const LEGAL_PATH = "/mentions-legales";
export const TERMS_PATH = "/cgv";
