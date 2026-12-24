// ============================================================
//  30.10.2026 · QCM ABW.1 (Inhaber) — « Liste des absences : colonne
//  « reste de congés » : a) Oui, seulement pour ceux qui ont déjà le droit de
//  lire les comptes de congés ».
//
//  LE DROIT : la vue « urlaubverw » (Personal › Urlaub) — celle qui montre déjà
//  ces comptes. Aucun droit neuf, aucun droit élargi : sans elle, ni la
//  colonne ni la lecture des comptes (le réseau se tait comme l'écran).
//  LE CHIFFRE : le MÊME que la Verwaltung (`urlaubRestAnzeige` sur les jours
//  RÉELLEMENT pris, `belegteTageAusFakten`, n°235) — aucun second calcul.
// ============================================================
import { ansichtenVon } from "../../lib/roles.js";
import { urlaubsAnspruchStandard } from "../../lib/vertrag.js"; import { urlaubAnspruchStandardFest } from "../verwaltung/urlaubSaisieFest.js"; import { urlaubRegelAn } from "../../lib/urlaubRegel.js";   /* P1 P54 (d1), delta M5 (2xnd · 6) puis CORRECTION M5 (1gag) : ce lecteur lisait `urlaubsAnspruchStandard` et passait donc à côté de « nicht erfasst » — la colonne « reste de congés » dérivait un 24/12 du contrat là où la Verwaltung disait « nicht erfasst ». C'est un défaut D'AVANT ce lot, nommé au DIAG, et il ne se corrige PAS sous une clé éteinte : `verwaltung:urlaub_saisie_fest` vaut « ein » en PROD, donc passer à `…Fest` changerait la colonne dès le déploiement. Il est donc derrière `lohn:urlaub_regel` */
import { urlaubRestAnzeige, urlaubAnspruchAnzeige, belegteTageAusFakten, urlaubGenommenEffektiv, uebertragWirksam } from "../verwaltung/logic.js"; import { urlaubMaKonto } from "../verwaltung/urlaubMaAnzeige.js";
import { feiertageFuerKonto } from "./wirkung.js";

export const RESTURLAUB_ANSICHT = "urlaubverw";

/** Ce profil lit-il les comptes d'Urlaub ? (la vue réglable de la matrice) */
export const darfResturlaubLesen = (drole) => !!drole && ansichtenVon(drole).includes(RESTURLAUB_ANSICHT);

/** Le reste par NOM de Mitarbeiter : `Map(name → { wert, unbekannt, anspruch, jahr })`. */
export function resturlaubJeName({ mitarbeiter = [], urlaubKonto = {}, antraege = [], buero = [],
  schulungen = [], sd = null, now = new Date(), einsaetze = null, ist = null } = {}) {
  const out = new Map();
  for (const m of mitarbeiter || []) {
    if (!m || !m.name) continue;
    const k = (urlaubKonto || {})[m.id] || {};
    const belegt = belegteTageAusFakten({ ma: m, konto: k, antraege, buero, schulungen, feiertage: feiertageFuerKonto(sd, k), einsaetze, ist });
    if (out.has(m.name)) { out.set(m.name, { wert: null, unbekannt: true }); continue; }   // A3-PERSONAL 23.12 : deux personnes du même nom — la liste ne sait pas laquelle ; « — », pas le solde de l'autre
    const standard = urlaubRegelAn() ? urlaubAnspruchStandardFest(m, k.jahr) : urlaubsAnspruchStandard(m, k.jahr);   /* P1 P54 (d1) : l'ANNÉE DU COMPTE, pour que le droit se lise à SA date (point 1 ; sans effet sous AUS). CORRECTION M5 (1gag) : ÉTEINT, la ligne d'hier mot pour mot — le défaut du contrat ; ALLUMÉ, la porte `…Fest` des huit autres lecteurs */
    const { konto, std } = urlaubMaKonto(k, now, { standard, belegt, ma: urlaubRegelAn() ? m : null });   // 24.12 : wie die Verwaltung — im Januar das Jahr und der Anspruch, die sie zeigt
    out.set(m.name, { ...urlaubRestAnzeige(konto, now, std, belegt), anspruch: urlaubAnspruchAnzeige(konto, std).wert, genommen: urlaubGenommenEffektiv(konto, belegt).effektiv, uebertrag: uebertragWirksam(konto, now, belegt), jahr: Number(konto.jahr) || now.getFullYear() });
  }
  return out;
}

/** Le mot de la case. Un congé d'une AUTRE année que le compte ne se prend pas sur ce reste : la case dit l'année du
 *  compte (« 28 (2026) » à côté d'un congé de janvier 2027), sinon on lirait le reste de 2027. */
export function resturlaubWort(r, zeile = {}) {
  if (!r || r.unbekannt) return "—";
  const wort = String(r.wert).replace(".", ",");
  const jahre = [zeile.von, zeile.bis].map((d) => Number(String(d || "").slice(0, 4))).filter((j) => j > 1900);
  return r.jahr && jahre.some((j) => j !== r.jahr) ? `${wort} (${r.jahr})` : wort;
}
