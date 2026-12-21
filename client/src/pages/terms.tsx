/**
 * /cgv: the general terms of sale for business clients (Code de commerce L441-1).
 * They cover work TUTTO IA sells. Tutto UK Ltd and the South African company
 * sell on their own terms, set in their quotes.
 *
 * B2B only. Before taking bookings from private individuals, add the consumer
 * rules (a named mediator, the 14-day withdrawal right, price display).
 *
 * The cancellation notice periods and the liability cap are Daniel's call: they
 * are written here as proposals, check them before going live.
 */
import { Link } from "wouter";
import { useT } from "@/lib/i18n";
import { COMPANY, LEGAL_PATH } from "@shared/company";
import { POLICY_PATH } from "@shared/data-policy";
import { LegalPage, H2, P, UL, A } from "@/components/legal/LegalPage";

type Leaf = { en: string; fr: string };
type Section = { h: Leaf; items: Leaf[]; list?: boolean };

const c = COMPANY;

const SECTIONS: Section[] = [
  {
    h: { en: "1. Who these terms are for", fr: "1. Champ d'application" },
    items: [
      {
        en: `These terms apply to everything ${c.name} sells to businesses and other organisations: AI consulting, training and workshops, and building and running AI projects with you. Your quote or order form sets out what you're buying. Where it says something different from these terms, the quote wins.`,
        fr: `Les présentes conditions s'appliquent à toutes les prestations vendues par ${c.name} aux entreprises et aux organisations : conseil en intelligence artificielle, formations, ateliers, conception et pilotage de projets IA. Le devis ou le bon de commande précise la prestation. En cas de différence avec les présentes conditions, le devis prévaut.`,
      },
      {
        en: "We sell to professionals only. If you're buying as a private individual, please talk to us first.",
        fr: "Nous vendons uniquement aux professionnels. Si vous achetez à titre personnel, contactez-nous avant toute commande.",
      },
    ],
  },
  {
    h: { en: "2. Orders", fr: "2. Commande" },
    items: [
      {
        en: "An order is firm once you sign the quote, or accept it in writing by email, and pay any deposit it asks for. A quote is valid for 30 days.",
        fr: "La commande est ferme dès la signature du devis, ou son acceptation écrite par email, et le paiement de l'acompte éventuellement prévu. Un devis est valable 30 jours.",
      },
    ],
  },
  {
    h: { en: "3. Prices", fr: "3. Prix" },
    items: [
      {
        en: "Prices are in euros, excluding VAT. VAT is added at the rate in force, 20% today. Travel outside the Lot is charged at cost when the quote says so.",
        fr: "Les prix sont exprimés en euros hors taxes. La TVA s'y ajoute au taux en vigueur, soit 20 % à ce jour. Les frais de déplacement hors du Lot sont facturés au réel lorsque le devis le prévoit.",
      },
    ],
  },
  {
    h: { en: "4. Payment", fr: "4. Paiement" },
    items: [
      {
        en: "Invoices are due 30 days from the invoice date, by bank transfer, unless the quote says otherwise. Build work over several months is invoiced monthly. We don't give a discount for paying early.",
        fr: "Les factures sont payables à 30 jours à compter de leur date d'émission, par virement, sauf mention contraire du devis. Les missions de plusieurs mois sont facturées mensuellement. Aucun escompte n'est accordé pour paiement anticipé.",
      },
      {
        en: "If an invoice is paid late, late payment interest runs from the day after the due date at three times the French legal interest rate, without any reminder needed. A fixed recovery fee of €40 is also due for each late invoice (Code de commerce, articles L441-10 and D441-5). If recovery costs more than that, we can ask for the difference with proof.",
        fr: "Tout retard de paiement entraîne de plein droit, dès le lendemain de l'échéance et sans mise en demeure, des pénalités de retard au taux de trois fois le taux d'intérêt légal, ainsi qu'une indemnité forfaitaire pour frais de recouvrement de 40 € par facture (Code de commerce, articles L441-10 et D441-5). Si les frais de recouvrement engagés dépassent ce montant, une indemnité complémentaire peut être demandée sur justificatif.",
      },
      {
        en: "If an invoice is more than 30 days late, we can pause the work until it's paid.",
        fr: "En cas de retard de plus de 30 jours, nous pouvons suspendre la prestation jusqu'au paiement.",
      },
    ],
  },
  {
    h: { en: "5. Moving or cancelling a session", fr: "5. Report et annulation des séances" },
    list: true,
    items: [
      {
        en: "You can move a training session or workshop for free if you tell us at least 5 working days before. We agree a new date together.",
        fr: "Une séance de formation ou un atelier peut être reporté sans frais si vous nous prévenez au moins 5 jours ouvrés à l'avance. La nouvelle date est fixée d'un commun accord.",
      },
      {
        en: "With less than 2 working days' notice, or if nobody comes, the session counts as held and is invoiced.",
        fr: "Moins de 2 jours ouvrés avant la séance, ou en cas d'absence, la séance est due et facturée.",
      },
      {
        en: "If you cancel a whole programme after ordering, you pay for the sessions already held plus 30% of the sessions still to come. A deposit is kept against what is due.",
        fr: "En cas d'annulation d'un programme après commande, les séances déjà réalisées sont dues, ainsi que 30 % du prix des séances restantes. L'acompte versé s'impute sur ces sommes.",
      },
      {
        en: "If we have to move a session (illness, for example), we tell you as soon as we can and offer another date at no cost to you.",
        fr: "Si nous devons reporter une séance (maladie, par exemple), nous vous prévenons au plus vite et proposons une autre date, sans frais pour vous.",
      },
      {
        en: "A guarantee or refund described on a programme page or in your quote applies as written there.",
        fr: "Toute garantie ou tout remboursement décrit sur la page d'un programme ou dans votre devis s'applique dans les conditions qui y sont indiquées.",
      },
    ],
  },
  {
    h: { en: "6. How we work together", fr: "6. Collaboration" },
    items: [
      {
        en: "We work with your team on your own work, so we need you to give us the access, files and people the quote names, in time. If something you're responsible for is late, the dates move with it.",
        fr: "Nous travaillons avec votre équipe sur vos propres dossiers. Vous nous donnez à temps les accès, les documents et les interlocuteurs prévus au devis. Tout retard de votre côté décale d'autant le calendrier.",
      },
      {
        en: "Our work is an obligation of means (obligation de moyens): we do it carefully and to a professional standard. AI tools can make mistakes, so your team checks their output before relying on it.",
        fr: "Nous sommes tenus à une obligation de moyens : nous réalisons la prestation avec soin et selon les règles de l'art. Les outils d'IA peuvent se tromper, et il revient à votre équipe de vérifier leurs résultats avant de s'y fier.",
      },
    ],
  },
  {
    h: { en: "7. Who owns what", fr: "7. Propriété intellectuelle" },
    items: [
      {
        en: "Once paid in full, what we make specifically for you (your documents, your skills and prompts, your code) is yours to use and change as you like.",
        fr: "Après paiement intégral, les livrables réalisés spécifiquement pour vous (documents, instructions, prompts et code) vous appartiennent et vous pouvez les utiliser et les modifier librement.",
      },
      {
        en: "Our methods, course materials, templates and tools (the Praxis tools, for example) stay ours. You can use them inside your organisation for as long as you like, but please don't resell them or train others with them.",
        fr: "Nos méthodes, supports de formation, modèles et outils (par exemple les outils Praxis) restent notre propriété. Vous pouvez les utiliser au sein de votre organisation sans limite de durée, mais non les revendre ni les utiliser pour former des tiers.",
      },
    ],
  },
  {
    h: { en: "8. Confidentiality and data", fr: "8. Confidentialité et données" },
    items: [
      {
        en: "We keep what you share with us about your business confidential, during the work and for 3 years after it ends, and use it only to do the work. If you sign an NDA with us, it applies as well.",
        fr: "Les informations que vous nous communiquez sur votre activité restent confidentielles pendant la prestation et 3 ans après sa fin, et ne servent qu'à la réaliser. Un accord de confidentialité signé entre nous s'applique en complément.",
      },
      {
        en: "Where we handle personal data for you, we do it on your instructions and as our privacy page describes.",
        fr: "Lorsque nous traitons des données personnelles pour votre compte, nous le faisons sur vos instructions et dans les conditions décrites dans notre politique de confidentialité.",
      },
    ],
  },
  {
    h: { en: "9. Liability", fr: "9. Responsabilité" },
    items: [
      {
        en: "Our total liability for an order is limited to the amount, excluding VAT, you paid us for it in the 12 months before the claim. We're not liable for indirect losses such as lost profit or lost data. This doesn't limit liability for gross negligence or anything the law doesn't let us exclude.",
        fr: "Notre responsabilité totale au titre d'une commande est limitée au montant hors taxes payé pour celle-ci au cours des 12 mois précédant la réclamation. Nous ne répondons pas des préjudices indirects, tels que la perte de chiffre d'affaires ou de données. Cette limite ne s'applique pas en cas de faute lourde ou dolosive, ni lorsque la loi l'interdit.",
      },
      {
        en: "Neither of us is liable for a delay caused by force majeure, as French law defines it.",
        fr: "Aucune des parties n'est responsable d'un retard dû à un cas de force majeure au sens de l'article 1218 du Code civil.",
      },
    ],
  },
  {
    h: { en: "10. Law and disputes", fr: "10. Droit applicable et litiges" },
    items: [
      {
        en: "These terms are governed by French law. If we disagree, we try to sort it out between us first. If we can't, the courts with jurisdiction over Cahors decide.",
        fr: "Les présentes conditions sont soumises au droit français. En cas de désaccord, nous cherchons d'abord une solution amiable. À défaut, les tribunaux compétents du ressort de Cahors seront seuls compétents.",
      },
    ],
  },
];

export default function Terms() {
  const t = useT();

  return (
    <LegalPage
      kicker={t({ en: "Terms of sale", fr: "CGV" })}
      title={t({ en: "General terms of sale", fr: "Conditions générales de vente" })}
      tabTitle={t({ en: "Terms of sale | Tutto Applied AI", fr: "Conditions générales de vente | Tutto Applied AI" })}
      intro={t({
        en: `The terms ${c.name} sells its training and consulting work on. The French version is the one that counts.`,
        fr: `Les conditions dans lesquelles ${c.name} vend ses formations et ses missions de conseil.`,
      })}
    >
      {SECTIONS.map((s) => (
        <section key={s.h.en}>
          <h2 style={H2}>{t(s.h)}</h2>
          {s.list
            ? <ul style={UL}>{s.items.map((i) => <li key={i.en}>{t(i)}</li>)}</ul>
            : s.items.map((i) => <p key={i.en} style={P}>{t(i)}</p>)}
        </section>
      ))}

      <p style={{ ...P, marginTop: 40 }}>
        {t({
          en: `${c.name}, RCS ${c.rcsCity} ${c.rcs}. Our full company details are on the`,
          fr: `${c.name}, RCS ${c.rcsCity} ${c.rcs}. Nos coordonnées complètes figurent dans les`,
        })}{" "}
        <Link href={LEGAL_PATH} style={A}>{t({ en: "legal notice", fr: "mentions légales" })}</Link>
        {t({ en: ", and how we handle personal data is on the", fr: ", et le traitement des données personnelles dans notre" })}{" "}
        <Link href={POLICY_PATH} style={A}>{t({ en: "privacy page", fr: "politique de confidentialité" })}</Link>.
      </p>
    </LegalPage>
  );
}
