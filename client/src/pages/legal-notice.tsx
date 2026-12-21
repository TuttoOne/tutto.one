/**
 * /mentions-legales: the legal notice French law asks of every company site
 * (LCEN art. 6-III, Code de commerce R123-237). Facts come from shared/company.ts.
 * Linked from the footer on every page.
 */
import { Link } from "wouter";
import { useT } from "@/lib/i18n";
import { COMPANY, HOST, TERMS_PATH } from "@shared/company";
import { POLICY_PATH } from "@shared/data-policy";
import { LegalPage, H2, P, A } from "@/components/legal/LegalPage";

export default function LegalNotice() {
  const t = useT();
  const c = COMPANY;
  const tel = c.phone.replace(/\s/g, "");
  /* French typography puts a space before a colon, English doesn't. */
  const col = t({ en: ": ", fr: " : " });

  return (
    <LegalPage
      kicker={t({ en: "Legal notice", fr: "Mentions légales" })}
      title={t({ en: "Legal notice", fr: "Mentions légales" })}
      tabTitle={t({ en: "Legal notice | Tutto Applied AI", fr: "Mentions légales | Tutto Applied AI" })}
    >
      <h2 style={H2}>{t({ en: "Publisher", fr: "Éditeur du site" })}</h2>
      <p style={P}>
        {c.name}, {t({
          en: `${c.legalForm.en} with share capital of ${c.capital.en}`,
          fr: `${c.legalForm.fr} au capital de ${c.capital.fr}`,
        })}
        <br />
        {t({ en: "Registered office", fr: "Siège social" })}{col}{c.address.join(", ")}
        <br />
        {t({
          en: `Registered with the ${c.rcsCity} Trade and Companies Register (RCS) under number ${c.rcs}`,
          fr: `RCS ${c.rcsCity} ${c.rcs}`,
        })}
        {c.siret && <><br />SIRET{col}{c.siret}</>}
        {c.ape && <><br />{t({ en: "APE code", fr: "Code APE" })}{col}{c.ape}</>}
        {c.vat && <><br />{t({ en: "EU VAT number", fr: "N° TVA intracommunautaire" })}{col}{c.vat}</>}
        <br />
        {t({ en: "Phone", fr: "Téléphone" })}{col}<a href={`tel:${tel}`} style={A}>{c.phone}</a>
        <br />
        Email{col}<a href={`mailto:${c.email}`} style={A}>{c.email}</a>
      </p>

      <h2 style={H2}>{t({ en: "Publication director", fr: "Directeur de la publication" })}</h2>
      <p style={P}>{c.director}, {t({ en: "managing director (gérant)", fr: "gérant" })}</p>

      <h2 style={H2}>{t({ en: "Hosting", fr: "Hébergement" })}</h2>
      <p style={P}>
        {t({ en: "The website and its database are hosted by", fr: "Le site et sa base de données sont hébergés par" })}{" "}
        {HOST.name}, {HOST.address}
        {HOST.phone && <>, {t({ en: "phone", fr: "téléphone" })}{col}{HOST.phone}</>}
        {" "}(<a href={HOST.web} style={A}>{HOST.web.replace("https://", "")}</a>).
      </p>

      <h2 style={H2}>{t({ en: "Intellectual property", fr: "Propriété intellectuelle" })}</h2>
      <p style={P}>
        {t({
          en: `Everything on this site (the text, pictures, logos and tools) belongs to ${c.name} unless it says otherwise. Please ask us in writing before you copy any of it.`,
          fr: `L'ensemble des contenus de ce site (textes, visuels, logos et outils) est la propriété de ${c.name}, sauf mention contraire. Toute reproduction sans autorisation écrite est interdite.`,
        })}
      </p>

      <h2 style={H2}>{t({ en: "Personal data", fr: "Données personnelles" })}</h2>
      <p style={P}>
        {t({
          en: "What we keep about you, why, for how long and how to have it deleted is on our",
          fr: "Ce que nous conservons sur vous, pourquoi, pendant combien de temps et comment le faire effacer figure dans notre",
        })}{" "}
        <Link href={POLICY_PATH} style={A}>{t({ en: "privacy page", fr: "politique de confidentialité" })}</Link>.
      </p>

      <h2 style={H2}>{t({ en: "Terms of sale", fr: "Conditions générales de vente" })}</h2>
      <p style={P}>
        {t({
          en: "The terms our training and consulting work is sold on are on the",
          fr: "Les conditions de nos formations et de nos missions de conseil figurent dans nos",
        })}{" "}
        <Link href={TERMS_PATH} style={A}>{t({ en: "terms of sale page", fr: "conditions générales de vente" })}</Link>.
      </p>
    </LegalPage>
  );
}
