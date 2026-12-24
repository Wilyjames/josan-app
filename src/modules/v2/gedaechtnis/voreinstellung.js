// ============================================================
//  V2 · GEDÄCHTNIS · voreinstellung.js (compte 2, fenêtre C2-LERNEN, lot 10, 18.12.2026) — TOUT « EINGESTELLT » (§2bis).
//  Concept 15.1 (mémoire de résultat, alignement Q6), 15.2 (fiche d'une leçon), 15.3 (Josan lit le modèle).
//  Les moteurs existants (wochen.js, lektion.js, lektionPruefung.js, assistent.js) laissent certains réglages « à l'appelant »
//  (toleranz, fruehMin, revisionAm) : sans eux, aucune conclusion. Ce fichier AJOUTE seulement des valeurs par défaut réelles
//  et sourcées, et des enveloppes qui les appliquent quand l'appelant n'en donne pas. Aucun fichier existant n'est modifié :
//  clé concept:v2_gedaechtnis_1216 AUS → personne n'importe ce fichier, sortie identique.
//  Lohn/Projekte : manuell, auf Wunsch des Chefs — aucun réglage ici ne touche la paie ni les projets.
//  PUR : importe seulement ./ (pur) et ../kern/zeit.js.
// ============================================================
import { MIN_PAARE, SCHWELLE } from "./wochen.js";
import { lektionAnlegen } from "./lektion.js";
import { lastKontrolle, nachtAbfahrtLektion } from "./lektionPruefung.js";
import { STANDARD_PROFIL } from "./lesen/register.js";
import { berlinMinuten, plusTage, tagVon } from "../kern/zeit.js";

/** Chaque valeur par défaut, avec sa source (fichier:ligne du dépôt ou ligne du concept). */
export const VOREINSTELLUNG = Object.freeze({
  minPaare: Object.freeze({ wert: MIN_PAARE, quelle: "zwillingRegler/q6/wirkung.js MIN_WOCHEN = 2 (24.12.2026: kein Minimum von 4 mehr; unter zwei Wochen gibt es keinen Zusammenhang) ; concept 15.1 Punkt 3 (auf ausgerichtete Paare)" }),
  schwelle: Object.freeze({ wert: SCHWELLE, quelle: "zwillingRegler/q6/wirkung.js:10 SCHWELLE = 0.5 ; concept 15.1 Punkt 3" }),
  verlaufWochen: Object.freeze({ wert: 12, quelle: "zwillingRegler/q6/wirkung.js:26 slice(-12) ; concept 15.1 Punkt 3 « bis zu zwölf Wochen »" }),
  versatzWochen: Object.freeze({ wert: 1, quelle: "concept 15.1 Punkt 5 « délai d'une semaine », eigene Hypothese, vor der Rechnung angekündigt" }),
  fruehMin: Object.freeze({ wert: 24 * 60, quelle: "bestaetigung/rueck.js:27 BESTAETIGUNG_FRIST_H = 24 (Std.) — früh = vor Ablauf der Bestätigungsfrist" }),
  lastToleranz: Object.freeze({ wert: 0.05, quelle: "zwillingRegler/q1Konzept/q1Konzept.js:290 BILANZ_TOLERANZ = 0.05 (Toleranz des Hauses)" }),
  revisionWochen: Object.freeze({ wert: 12, quelle: "= verlaufWochen : eine Lektion wird geprüft, wenn ein ganzes Verlaufsfenster vergangen ist" }),
  revisionUhr: Object.freeze({ wert: "00:00", quelle: "Tagesbeginn Europe/Berlin (kern/zeit.js ZEITZONE)" }),
  verantwortlich: Object.freeze({ wert: STANDARD_PROFIL, quelle: "gedaechtnis/lesen/register.js:22 STANDARD_PROFIL ; ein Profil, nie eine Person" }),
});

const W = (k) => VOREINSTELLUNG[k].wert;

/** La date de révision par défaut : jour Berlin de `jetzt` + revisionWochen semaines, à revisionUhr (Berlin). null si `jetzt` illisible. */
export function revisionVon(jetzt, wochen = W("revisionWochen")) {
  if (!Number.isInteger(jetzt) || !Number.isInteger(wochen) || wochen <= 0) return null;
  return berlinMinuten(plusTage(tagVon(jetzt), 7 * wochen), W("revisionUhr"));
}

/** Garde les `wochen` dernières semaines (par lundi) de chaque série datée { [nr]: [{ montag, wert, umfang }] }. */
export function reihenBegrenzen(reihen = {}, wochen = W("verlaufWochen")) {
  if (!Number.isInteger(wochen) || wochen < 1) wochen = W("verlaufWochen");   // C2-RELECTURE : slice(-0) gardait tout
  const out = {};
  for (const [nr, reihe] of Object.entries(reihen || {})) {
    const l = Array.isArray(reihe) ? reihe : [];
    const montage = [...new Set(l.map((p) => String((p && (p.montag ?? p.datum)) || "").slice(0, 10)).filter(Boolean))].sort();
    const behalten = new Set(montage.slice(-wochen));
    out[nr] = l.filter((p) => behalten.has(String((p && (p.montag ?? p.datum)) || "").slice(0, 10)));
  }
  return out;
}

const voreingestellt = (gegeben, schluessel) => (gegeben ? [] : [schluessel]);

/** lastKontrolle avec la tolérance par défaut si l'appelant n'en donne pas. Rend aussi `voreingestellt`. */
export function lastKontrolleEingestellt({ vorher = [], nachher = [], toleranz = null } = {}) {
  const ok = Number.isFinite(toleranz) && toleranz >= 0;
  return { ...lastKontrolle({ vorher, nachher, toleranz: ok ? toleranz : W("lastToleranz") }), voreingestellt: voreingestellt(ok, "lastToleranz") };
}

/** lektionAnlegen avec responsable et date de révision par défaut (révision calculée depuis `jetzt`). */
export function lektionAnlegenEingestellt(eingabe = {}, { jetzt = null } = {}) {
  const v = [];
  const verantwortlich = eingabe.verantwortlich ?? (v.push("verantwortlich"), W("verantwortlich"));
  let revisionAm = eingabe.revisionAm;
  if (!Number.isInteger(revisionAm)) { revisionAm = revisionVon(jetzt); if (revisionAm != null) v.push("revisionAm"); }
  return { ...lektionAnlegen({ ...eingabe, verantwortlich, revisionAm }), voreingestellt: v };
}

/** nachtAbfahrtLektion avec « früh » = 24 Std. et la révision par défaut. Données non lues → toujours « nicht gelesen ». */
export function nachtAbfahrtLektionEingestellt(abfahrten = null, { fruehMin = null, verantwortlich = W("verantwortlich"), revisionAm = null, jetzt = null } = {}) {
  const v = [];
  const f = Number.isInteger(fruehMin) && fruehMin > 0 ? fruehMin : (v.push("fruehMin"), W("fruehMin"));
  let r = revisionAm;
  if (!Number.isInteger(r)) { r = revisionVon(jetzt); if (r != null) v.push("revisionAm"); }
  return { ...nachtAbfahrtLektion(abfahrten, { fruehMin: f, verantwortlich, revisionAm: r }), voreingestellt: v };
}

/**
 * Le signal que ce lot crée (§2bis) : une leçon dont la date de révision est passée. Rien n'est envoyé ici ; la forme
 * est celle d'une entrée de signale1216/signalPlan.js, à y ajouter par le compte 1 (zone interdite au compte 2).
 */
/** I155c (concept:v2_lektion_revision_1219, livrée AUS) : le mot du libellé. `an` injecté par ./lektionSchalter.js (ce fichier reste
 *  pur) ; absent, ou autre chose que `true` → « Prüfung », le texte d'hier ; `true` → « Revision » (concept 15.2, signalEintraege.js). */
export const lektionWort = (an = null) => { try { return typeof an === "function" && an() === true ? "Revision" : "Prüfung"; } catch { return "Prüfung"; } };
export const lektionSignalName = (an = null) => `Lektion zur ${lektionWort(an)} fällig`;

export const LEKTION_SIGNAL = Object.freeze({
  typ: "lektion_revision", name: "Lektion zur Prüfung fällig", an: Object.freeze([STANDARD_PROFIL, "statistiker"]),
  kanal: "digest", wann: "Am Revisionstag der Lektion, einmal am Tag gesammelt", frist: Object.freeze({ wt: 5 }),
  quelle: "concept 15.2 « date de révision et responsable métier » ; Frist 5 Werktage = letzte Stufe von PALIERS_VORHER (signalPlan.js:368)",
});

/** Les leçons dont la révision est due à `jetzt` (révision ≤ jetzt). Sans date → listée à part, jamais « fällig » inventé. */
export function lektionenFaellig(lektionen = [], jetzt, an = null) {
  const faellig = [], ohneDatum = [];
  if (!Number.isInteger(jetzt)) return { faellig, ohneDatum, text: "Zeitpunkt nicht gelesen" };
  for (const l of Array.isArray(lektionen) ? lektionen : []) {
    if (!l) continue;
    if (!Number.isInteger(l.revisionAm)) ohneDatum.push(l);
    else if (l.revisionAm <= jetzt) faellig.push(l);
  }
  return { faellig, ohneDatum, text: `${faellig.length} ${faellig.length === 1 ? "Lektion" : "Lektionen"} zur ${lektionWort(an)} fällig` };
}
