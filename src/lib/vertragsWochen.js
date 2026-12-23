// ============================================================
//  27.10.2026 — STUNDENKONTO NACH VERTRAG (décision du propriétaire).
//
//  Wortlaut : « tout se fait selon le contrat du mitarbeiter… ce réglage est
//  à laisser au Lohnmanager ». Le Soll du Stundenkonto (MaStunden) n'est plus
//  « N semaines × 40 h » pour tout le monde : chaque semaine servie vaut les
//  heures HEBDOMADAIRES du contrat de CE Mitarbeiter, valables CE lundi-là.
//
//  D'où vient le chiffre, dans cet ordre — on ne devine rien :
//   ① `sd.vertragsWochenstunden[maId]` : ce que la Lohnbuchhaltung a réglé
//      pour lui, avec « gültig ab » (liste `{ ab: "AAAA-MM-JJ", stunden }`) ;
//      la dernière entrée dont `ab` ≤ lundi de la semaine fait foi.
//   ② sinon sa Vertragsart (champ existant `ma.vertrag`, volume réglable
//      `sd.vertragStunden`, cf. lib/vertrag.js) : des heures MENSUELLES,
//      ramenées à la semaine par × 12 / 52 (arrondi au dixième) ;
//   ③ sinon rien n'est connu : l'ancien défaut (`sd.zielStunden`, 40 h)
//      reste, ET l'écran le dit (« Vertragsstunden fehlen »).
//
//  Le calcul de la paie (AZK, Nachweis, règles D1/D2) n'est PAS touché :
//  ce module ne sert que le Soll affiché du Stundenkonto.
//
//  C2-ANSCHLUSS-MITTEL · 23.12.2026 — déplacé tel quel de modules/lohn/ : des heures de contrat, ni taux ni montant ; le Wochenplan
//  (lib/planung) et le Planspiel les lisent aussi, et le Planspiel n'importe rien de modules/lohn/ (ohne-paie-1222). L'ancien chemin réexporte.
// ============================================================
import { vertragMitVolumen, maVertragAm } from "./vertrag.js"; import { schalterAn } from "../data/backendFlag.js";
/** M1.ba-03 · L18 (audit M2 lohn.md), interrupteur AUS : le Soll de la semaine se lit au contrat de CETTE
 *  semaine (`vertragVerlauf`, lib/vertrag.js L-M9), comme l'en-tête le promet. Fiche docs/schalter/lohn-ba03-l17.md. */
export const WOCHENSTUNDEN_VERTRAG_AM_SCHALTER = "lohn:wochenstunden_vertrag_am"; const vertragAmAn = () => { try { return schalterAn(WOCHENSTUNDEN_VERTRAG_AM_SCHALTER) === true; } catch { return false; } };
import { isoDay, montagVonWeekTag } from "./dates.js";

export const STUNDENKONTO_STANDARD = 40;
const TAG_RE = /^\d{4}-\d{2}-\d{2}$/;
const zehntel = (x) => Math.round(x * 10) / 10;

/** Les entrées réglées d'un Mitarbeiter, triées par `ab` croissant. */
export function wochenstundenEintraege(sd, maId) {
  const roh = sd && sd.vertragsWochenstunden && maId ? sd.vertragsWochenstunden[maId] : null;
  return (Array.isArray(roh) ? roh : [])
    .filter((e) => e && TAG_RE.test(String(e.ab || "")) && Number(e.stunden) > 0)
    .map((e) => ({ ab: e.ab, stunden: Number(e.stunden) }))
    .sort((a, b) => a.ab.localeCompare(b.ab));
}

/** Les heures hebdomadaires du contrat de `ma` au jour `tag` (AAAA-MM-JJ).
 *  Rend `{ stunden, quelle: "eigen"|"vertragsart"|"standard", ab, fehlt }`. */
export function vertragsWochenstunden(sd, ma, tag, standard = STUNDENKONTO_STANDARD) {
  const eigen = wochenstundenEintraege(sd, ma && ma.id).filter((e) => !tag || e.ab <= tag);
  if (eigen.length) {
    const e = eigen[eigen.length - 1];
    return { stunden: e.stunden, quelle: "eigen", ab: e.ab, fehlt: false };
  }
  const v = vertragMitVolumen(tag && vertragAmAn() ? maVertragAm(ma, tag) : ma, sd);   // L18 (AN) : le contrat du lundi
  if (v && Number(v.stunden) > 0)
    return { stunden: zehntel((Number(v.stunden) * 12) / 52), quelle: "vertragsart", ab: null, fehlt: false, vertrag: v.label, monat: Number(v.stunden) };
  const s = Number(standard) > 0 ? Number(standard) : STUNDENKONTO_STANDARD;
  return { stunden: s, quelle: "standard", ab: null, fehlt: true };
}

/** Le Soll du Stundenkonto sur les semaines SERVIES (une fois chacune,
 *  S025-7) : `einsaetze` porte `weekTag`. Rend `{ sollMin, wochen, von, bis,
 *  fehlt, quelle }` — `von`/`bis` = plus petites / plus grandes heures. */
export function stundenkontoSoll(sd, ma, einsaetze, standard = STUNDENKONTO_STANDARD) {
  const tags = [...new Set((einsaetze || []).map((e) => e && e.weekTag).filter(Boolean))];
  const je = tags.map((t) => vertragsWochenstunden(sd, ma, isoDay(montagVonWeekTag(t)) || null, standard));
  const h = je.map((x) => x.stunden);
  const leer = vertragsWochenstunden(sd, ma, null, standard);
  return {
    sollMin: Math.round(h.reduce((s, x) => s + x, 0) * 60),
    wochen: tags.length,
    von: h.length ? Math.min(...h) : leer.stunden,
    bis: h.length ? Math.max(...h) : leer.stunden,
    fehlt: je.length ? je.some((x) => x.fehlt) : leer.fehlt,
    quelle: (je[je.length - 1] || leer).quelle,
  };
}

/** Règle (ou retire, `stunden` vide) les heures hebdomadaires de `maId`
 *  à partir de `ab`. Rend de NOUVEAUX Stammdaten ; une même date remplace. */
export function wochenstundenSetzen(sd, maId, ab, stunden) {
  if (!maId || !TAG_RE.test(String(ab || ""))) return sd;
  const alt = wochenstundenEintraege(sd, maId).filter((e) => e.ab !== ab);
  const n = stunden === "" || stunden == null ? NaN : Number(String(stunden).replace(",", ".")); if (stunden !== "" && stunden != null && !(Number.isFinite(n) && n > 0 && n <= 168)) return sd;   // Z5 (c-lohn1, 11.11) : une saisie hors bornes ne retire pas le réglage existant
  const neu = Number.isFinite(n) && n > 0 && n <= 168 ? [...alt, { ab, stunden: zehntel(n) }].sort((a, b) => a.ab.localeCompare(b.ab)) : alt;
  const alle = { ...((sd && sd.vertragsWochenstunden) || {}) };
  if (neu.length) alle[maId] = neu; else delete alle[maId];
  return { ...sd, vertragsWochenstunden: alle };
}

/** Le lundi (AAAA-MM-JJ) d'une clé de semaine ISO « 2026-W35 » (celle de
 *  lohn/logic.js#periodenKey), ou `null`. */
export function montagVonIsoWoche(key) {
  const m = /^(\d{4})-W(\d{1,2})$/.exec(String(key || "").trim());
  if (!m) return null;
  const jahr = Number(m[1]), kw = Number(m[2]);
  const jan4 = new Date(jahr, 0, 4);
  const montag1 = new Date(jahr, 0, 4 - ((jan4.getDay() + 6) % 7));
  const d = new Date(montag1.getFullYear(), montag1.getMonth(), montag1.getDate() + (kw - 1) * 7);
  return isNaN(d) ? null : isoDay(d);
}

/** Le Ziel d'UNE semaine du Mitarbeiter-Verlauf (Lohn), par la MÊME règle
 *  que le Stundenkonto : `{ min, stunden, quelle, fehlt }`. */
export function wochenZiel(sd, ma, wochenKey, standard = STUNDENKONTO_STANDARD) {
  const v = vertragsWochenstunden(sd, ma, montagVonIsoWoche(wochenKey), standard);
  return { min: Math.round(v.stunden * 60), stunden: v.stunden, quelle: v.quelle, fehlt: v.fehlt };
}
