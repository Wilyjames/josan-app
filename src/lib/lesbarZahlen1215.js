// ============================================================
//  HOTFIX 15.12 (clé `hotfix:lesbar_1215`, même clé que le lot 3 de HF-TEXTE, pas encore en prod) — compléments K8/9/12 de
//  REPRISE (couloir k8912). Fiche : docs/schalter/hotfix-lesbar-1215.md. AFFICHAGE SEUL : aucun calcul ne change, les nombres
//  viennent des modèles d'aujourd'hui (leitstandRechnen, ketteBerechnen, ketteZiele, kraftstoffJeKw, la lecture de la
//  Selbstständigkeit et le compteur netz_automatik_heute()).
//   8 (R52) le cadre d'un pourcentage de la chaîne : la fenêtre (dates), la base (Std. beauftragt) et le dernier maillon
//      pris en compte — « Zeitraum 07.12.–15.12.2026 · Basis 224 Std. beauftragt · gemessen bis „Bestätigt“ (Schritt 3 von 7) » ;
//   9 (R54) un coût de carburant dont des montants manquent : « unbekannt », jamais un total ; le sous-total connu, les vrais
//      zéros et le nombre de montants manquants, séparés ;
//  12 (R56) « 765 Katalogeinträge, heute 0 ausgeführt » : les lignes du catalogue (aperçu du serveur) et les exécutions du
//      jour d'après la trace seulement (le même compteur que la carte Autopilot) ; sans trace lue : « nicht gelesen », jamais 0.
//  AUS (absente, « aus », autre valeur, carte illisible) : les appelants ne viennent pas ici — l'app d'aujourd'hui, à l'octet.
//  Pur : aucun React, aucun DOM, aucune horloge, jamais d'exception.
// ============================================================
import { lesbarAn, teilweiseText } from "./hotfixLesbar1215.js";
import { euro } from "./format.js";
import { feu as feuWie } from "../modules/zwillingRegler/conceptReste/ampel.js";

export { lesbarAn };

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const iso = (s) => (ISO.test(String(s || "")) ? String(s) : null);
const tagMonat = (d) => `${d.slice(8, 10)}.${d.slice(5, 7)}.`;
const plus = (d, n) => { const x = new Date(`${d}T12:00:00Z`); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const NF1 = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
const zahl = (x) => Number.isFinite(Number(x)) && x !== null && x !== "";
const std = (x) => `${NF1.format(Math.round(Number(x) * 10) / 10)} Std.`;

/** Les sept maillons de la chaîne de l'heure (stundenKette.js GLIEDER). */
export const GLIEDER_ANZAHL = 7;

/** « 07.12.–15.12.2026 » ; un seul jour : « 14.12.2026 » ; à cheval sur deux ans : « 28.12.2026–03.01.2027 » ; illisible ou vide : "". */
export function fensterText(von, bis) {
  const a = iso(von), b = iso(bis);
  if (!a || !b || b < a) return "";
  if (a === b) return `${tagMonat(a)}${a.slice(0, 4)}`;
  return a.slice(0, 4) === b.slice(0, 4) ? `${tagMonat(a)}–${tagMonat(b)}${b.slice(0, 4)}` : `${tagMonat(a)}${a.slice(0, 4)}–${tagMonat(b)}${b.slice(0, 4)}`;
}

/** Le dernier maillon MESURÉ d'une chaîne (celui où s'arrête le pourcentage) : { nr, label } ou null. */
export function letztesGlied(glieder) {
  const gem = (Array.isArray(glieder) ? glieder : []).filter((g) => g && g.gemessen === true && Number.isInteger(g.nr));
  const g = gem.length ? gem[gem.length - 1] : null;
  return g ? { nr: g.nr, label: String(g.label || "") } : null;
}

/**
 * 8 (R52) — le cadre d'un pourcentage : « Zeitraum 07.12.–15.12.2026 · Basis 224 Std. beauftragt · gemessen bis „Bestätigt“
 * (Schritt 3 von 7) ». `von` / `bis` : jours ISO (bis null : la semaine entière de `von`, comme la Vorschau) ; `basis` : les
 * heures du maillon 1 ; `letzte` : letztesGlied(...). Une partie illisible est omise, jamais inventée ; rien : "".
 */
export function rahmenText({ von = null, bis = null, basis = null, letzte = null } = {}) {
  const a = iso(von);
  const f = a ? fensterText(a, bis == null ? plus(a, 6) : bis) : "";
  return [
    f ? `Zeitraum ${f}` : "",
    zahl(basis) ? `Basis ${std(basis)}${bis == null ? " beauftragt" : " aus beendeten Schichten"}` : "",
    letzte && letzte.label && Number.isInteger(letzte.nr) ? `gemessen bis „${letzte.label}“ (Schritt ${letzte.nr} von ${GLIEDER_ANZAHL})` : "",
  ].filter(Boolean).join(" · ");
}

/** Le cadre de la Lage (Leitstand) : la fenêtre du curseur (leitstandRechnen → r.fenster), la base du héros, le dernier maillon. */
export function lageRahmen(r, basis) {
  if (!r || !r.kette) return "";
  return rahmenText({ von: r.fenster ? r.fenster.montag : null, bis: r.fenster ? r.fenster.bis : null, basis, letzte: letztesGlied(r.kette.glieder) });
}

/**
 * 9 (R54) — la tuile Kraftstoff d'une KW dont des montants manquent (kraftstoffJeKw, Vorausblick) : le total est « unbekannt ».
 * `w` : { fahrten, offen (sans montant), eur (somme des montants connus), nullen (trajets à 0,00 € calculés), km, liter }.
 * → { wert: "unbekannt", fuss, ton: "warn" } ; rien ne manque (ou forme illisible) : null (la tuile d'hier).
 */
export function kraftstoffUnbekannt(w) {
  if (!w || !(Number(w.offen) > 0) || !(Number(w.fahrten) > 0) || w.preisFehlt) return null;
  const n = Math.round(Number(w.fahrten)), offen = Math.min(n, Math.round(Number(w.offen))), mit = n - offen;
  const nullen = Number.isInteger(w.nullen) && w.nullen > 0 ? Math.min(w.nullen, mit) : 0;
  const teile = [
    teilweiseText(mit, n, ["Fahrt", "Fahrten"]),
    mit > 0 && zahl(w.eur) ? `Teilsumme ${euro(w.eur)}${nullen ? ` (${nullen} ${nullen === 1 ? "Fahrt" : "Fahrten"} mit ${euro(0)})` : ""}` : "",
    `${offen} ${offen === 1 ? "Fahrt ohne Betrag" : "Fahrten ohne Beträge"}`,   // registre Z (Z-KRA-02) : « 7 Fahrten ohne »
    zahl(w.km) ? `${Math.round(Number(w.km)).toLocaleString("de-DE")}\u00a0km` : "",   // l'espace insécable de la tuile d'hier (vorausO2.js)
    zahl(w.liter) ? `${Math.round(Number(w.liter)).toLocaleString("de-DE")}\u00a0l` : "",
  ].filter(Boolean);
  return { wert: "unbekannt", fuss: teile.join(" · "), ton: "warn" };
}

/** 9 — les trajets dont le montant CALCULÉ est exactement 0,00 € (un vrai zéro, pas un montant manquant). */
export const nullFahrten = (fahrten) => (Array.isArray(fahrten) ? fahrten.filter((f) => f && f.eur === 0).length : null);

/**
 * 12 (R56) — le nombre d'exécutions du jour d'après la trace : `automatisch_heute` de netz_automatik_heute() (actions du
 * moteur `ausgefuehrt` et propositions passées seules aujourd'hui, jour de Berlin — le compteur de la carte Autopilot).
 * Trace non lue, refusée, ou forme inconnue : null (jamais 0).
 */
export function heuteAusgefuehrt(a) {
  if (!a || typeof a !== "object" || a.fehler || a.autopilot !== true) return null;
  const n = a.automatisch_heute;
  return Number.isInteger(n) && n >= 0 ? n : null;
}

/**
 * 12 (R56) — « 765 Katalogeinträge, heute 0 ausgeführt (laut Protokoll) ». `v` : une ligne de l'aperçu du serveur
 * (zwilling_selbst_vorschau : aktionen = les lignes « aktion » du catalogue ; sinon allein + bleiben) ; `a` : la lecture de
 * netz_automatik_heute() — undefined : pas encore lue ; illisible : « heute: nicht gelesen ».
 */
export function katalogSatz(v, a) {
  if (!v || typeof v !== "object") return "";
  const k = Number.isInteger(v.aktionen) && v.aktionen >= 0 ? v.aktionen
    : Number.isInteger(v.allein) && Number.isInteger(v.bleiben) ? v.allein + v.bleiben : null;
  if (k == null) return "";
  const kat = `${k} ${k === 1 ? "Katalogeintrag" : "Katalogeinträge"}`;
  if (a === undefined) return kat;
  const n = heuteAusgefuehrt(a);
  return n == null ? `${kat}, heute: nicht gelesen` : `${kat}, heute ${n} ausgeführt (laut Protokoll)`;
}

/**
 * 8 (R52, registre Z · E8) — « Jeder Schritt im Vergleich zum Ziel » compte comme la Kette der Stunde. La pastille d'un
 * maillon (ketteAmpel : wirksam / Beauftragt) comptait aussi les heures encore « offen » (pas encore saisies : 280 + 176 =
 * 456 pour Durchgeführt) quand la Kette, sur la même Lage, ne montre que le prouvé (g.ist : 280, 72, 0). Sous la clé : la
 * part, le feu et la base suivent g.ist ; les heures offen sont dites à part (« 176 Std. noch nicht erfasst ») ; un Ziel de
 * 0 % dit d'où il vient (le libellé du Soll : « aus bekannten Fristen », « Startwert des Konzepts »). Sans heure offen et
 * sans Ziel 0 % : `a` tel quel. AUS (clé éteinte) : `a` tel quel, toujours.
 * @param nr     le numéro du maillon ; `a` : { anteil, soll, feu } (ketteAmpel) ; `kette` : la chaîne du Leitstand ;
 * @param soll   { [nr]: { wert, label } } (sollJeGliederVoll)
 * @returns      { ...a, ist?, offen?, sollWort? }
 */
export function schrittWieKette(nr, a, kette, soll) {
  if (!lesbarAn() || !a) return a;
  const gl = kette && Array.isArray(kette.glieder) ? kette.glieder : [];
  const g = gl.find((x) => x && x.nr === nr);
  const basis = gl[0] && gl[0].gemessen ? gl[0].wirksam : null;
  const s = soll && soll[nr];
  const out = { ...a };
  if (g && g.gemessen && g.offen > 0 && Number.isFinite(g.ist) && basis > 0) {
    out.anteil = Math.round((g.ist / basis) * 10000) / 10000;
    out.feu = feuWie(out.anteil, a.soll);
    out.ist = g.ist; out.offen = g.offen;
  }
  if (a.soll === 0 && s && typeof s.label === "string" && s.label) out.sollWort = s.label.startsWith("Aus ") ? `a${s.label.slice(1)}` : s.label;
  return out.ist == null && !out.sollWort ? a : out;
}
/** « 176 Std. noch nicht erfasst » ; rien d'offen : "". */
export const offenText = (a) => (a && a.offen > 0 ? `${std(a.offen)} noch nicht erfasst` : "");
/** E8 — la pastille porte sous la clé sa base, sa KW et ses heures offen : elle passe en texte courant (sur plusieurs lignes
 *  à 390), au lieu d'une rangée flex où chaque mot devenait un élément serré (« Geplan / t »). Rendue seulement sous la clé. */
export const PILLE_CSS = `
html .zkr4-feuer>.zkr4-feu:has(>small[data-lesbar="basis"]){display:block;position:relative;padding:var(--tbd-s2) calc(var(--tbd-s3) + 1rem) var(--tbd-s2) var(--tbd-s3);border-radius:var(--tbd-r-l);line-height:1.45;overflow-wrap:normal}
html .zkr4-feuer>.zkr4-feu:has(>small[data-lesbar="basis"])::before{display:inline-block;margin-right:var(--tbd-s1);vertical-align:.1em}
html .zkr4-feuer>.zkr4-feu>small[data-lesbar="basis"]{font-size:inherit}
`;
