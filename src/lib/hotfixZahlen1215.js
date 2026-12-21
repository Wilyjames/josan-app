// ============================================================
//  Z · ZAHLEN 1215 (15.12.2026) — clé client `hotfix:zahlen_1215`. Fiche : docs/schalter/hotfix-zahlen-1215.md.
//  Les chiffres d'argent qui s'écrivaient encore à la main (le montant collé à « € » à la main, n286 ⑬) passent par le formateur commun
//  `euro()` de lib/format.js : deux décimales, le point des milliers, « — » quand il n'y a pas de montant lisible.
//  Aujourd'hui : la feuille « Vor dem Senden prüfen » (kraftstoff/components/LexofficeVorschauBlatt.jsx), les deux
//  « vorher: … » du Bruttobetrag et du MwSt-Betrag.
//  Et un faux zéro : la tuile « Stunden » du Kalender (Digitaler Zwilling, tagesbericht/digzwLage.js) écrivait « 0 h » quand
//  aucun jour saisi n'avait d'heure — sous la clé, « nicht gemessen » ; s'il en manque une partie, « mindestens x Std. ».
//  AFFICHAGE SEUL : aucun montant ne change, rien n'est envoyé, aucune donnée de paie n'est lue.
//  AUS (absente, « aus », autre valeur, carte illisible) : le texte d'aujourd'hui, à l'octet (le montant tel qu'il
//  est, suivi de « € ») — banc src/__tests__/zahlen-1215/hotfix-zahlen-1215.test.jsx.
//  Pur : aucun React, aucun DOM ; ne lève jamais.
// ============================================================
import { schalterAn } from "./schalterKarte.js";
import { euro, euroSatz } from "./format.js";

export const HF_ZAHLEN_SCHALTER = "hotfix:zahlen_1215";

/** La clé est-elle allumée ? Sans carte, ou carte illisible : éteinte. */
export function zahlenAn() {
  try { return schalterAn(HF_ZAHLEN_SCHALTER) === true; } catch { return false; }
}

/** Un montant saisi (« 21,50 », « 1.234,5 », « 21.5 », 21.5) en nombre, ou null s'il n'y en a pas de lisible. */
export function betragZahl(x) {
  if (typeof x === "number") return Number.isFinite(x) ? x : null;
  const s = String(x == null ? "" : x).trim().replace(/\s|€/g, "");
  if (!s) return null;
  const t = s.includes(",") ? s.replace(/\./g, "").replace(",", ".") : s;
  if (!/^-?\d+(\.\d+)?$/.test(t)) return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

const NF1 = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
/** La tuile « Stunden » du Kalender. `g` : les Kennzahlen (stunden, tageMitZeit, ohneZeit) ; `alt` : le formateur d'hier.
 *  AN : aucun jour avec une heure → null (« nicht gemessen ») ; des jours sans heure → « mindestens x Std. » ; sinon « x Std. ».
 *  AUS : `alt(g.stunden)`, le texte d'hier. */
export function teamStunden(g, alt) {
  const gestern = () => alt(g ? g.stunden : null);
  try {
    if (!zahlenAn() || !g) return gestern();
    const mit = Number(g.tageMitZeit) || 0, ohne = Number(g.ohneZeit) || 0;
    if (ohne > 0 && mit === 0) return null;
    const s = `${NF1.format(Number(g.stunden) || 0)} Std.`;
    return ohne > 0 ? `mindestens ${s}` : s;
  } catch { return gestern(); }
}

/** Le montant « vorher » d'un champ d'argent. AN : `euro()` (ou « — ») ; AUS : le texte d'aujourd'hui. */
export function euroVorher(x) {
  try {
    if (!zahlenAn()) return euroSatz(betragZahl(x), x);
    const n = betragZahl(x);
    return n == null ? "—" : euro(n);
  } catch { return euroSatz(NaN, x); }
}

/** R53 (Z-TEAM-03) — combien de jours ouverts sont ceux d'AUJOURD'HUI (`heute`, « AAAA-MM-JJ »), donc pas encore dus.
 *  `offeneTage` : les jours Soll sans Bericht (une entrée par personne et par jour). Illisible : null. */
export function heuteOffenZahl(offeneTage, heute) {
  try {
    const h = typeof heute === "string" && /^\d{4}-\d{2}-\d{2}/.test(heute) ? heute.slice(0, 10) : null;
    if (!h || !Array.isArray(offeneTage)) return null;
    return offeneTage.filter((d) => String(d).slice(0, 10) === h).length;
  } catch { return null; }
}

/** Le statut du Kalender (Digitaler Zwilling). AN, et le compte du jour lu (`g.heuteOffen`) : les jours déjà dus séparés de
 *  la journée en cours — « 117 Tage überfällig · 16 heute noch offen ». AUS, ou compte du jour absent : `alt`, le texte d'hier. */
export function offenText(g, offen, alt) {
  try {
    if (!zahlenAn() || !g || !Number.isInteger(g.heuteOffen) || !Number.isFinite(Number(offen))) return alt;
    const h = Math.min(g.heuteOffen, Number(offen)), ue = Number(offen) - h;
    const teile = [ue > 0 ? `${ue.toLocaleString("de-DE")} ${ue === 1 ? "Tag" : "Tage"} überfällig` : "", h > 0 ? `${h.toLocaleString("de-DE")} heute noch offen` : ""].filter(Boolean);
    return teile.length ? teile.join(" · ") : alt;
  } catch { return alt; }
}
