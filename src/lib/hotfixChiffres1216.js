// ============================================================
//  FIX-CHIFFRES 16.12.2026 (audit 1 : B5, B4, G1, G2, G3, G5, G12, G13) — clé `hotfix:chiffres_1216` (AUS par défaut).
//  Fiche : docs/schalter/hotfix-chiffres-1216.md. Ordre de la Chefin : « tous les chiffres justes, aucun faux 0 ».
//  Chaque fonction est PURE (ni React, ni DOM, ni horloge implicite, jamais d'exception) ; les appelants ne viennent ici
//  que clé AN. AUS (absente, autre valeur, carte illisible) : l'écran d'aujourd'hui, à l'octet.
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const CHIFFRES_1216_SCHALTER = "hotfix:chiffres_1216";
export function chiffres1216An() {
  try { return schalterAn(CHIFFRES_1216_SCHALTER) === true; } catch { return false; }
}

const nf = (n) => Number(n).toLocaleString("de-DE", { maximumFractionDigits: 2 });
const R1 = (x) => Math.round(x * 10) / 10;

// ------------------------------------------------------------ B5 · Sonderfälle : compter et sommer sur la liste COMPLÈTE
export const AUSNAHMEN_ANZEIGE = 6;
/** La liste affichée (les 6 premières règles) portant la liste complète en `alle` (non énumérable). */
export function ausnahmenAnzeige(alle, max = AUSNAHMEN_ANZEIGE) {
  const liste = Array.isArray(alle) ? alle : [];
  const out = liste.slice(0, Math.max(0, max));
  try { Object.defineProperty(out, "alle", { value: liste, enumerable: false }); } catch { /* rien */ }
  return out;
}
/** « und 16 weitere » sous la liste coupée ; "" si tout est montré. */
export function ausnahmenWeitere(aus) {
  const alle = aus && Array.isArray(aus.alle) ? aus.alle : null;
  const n = alle ? alle.length - aus.length : 0;
  return n > 0 ? `und ${nf(n)} ${n === 1 ? "weitere Regel" : "weitere Regeln"} (nach Stunden geordnet)` : "";
}

// ------------------------------------------------------------ B4 · Bedingungen : une Schicht bloquée par deux conditions compte une fois
/**
 * Les heures bloquées de TOUTES les conditions, chaque Schicht comptée une fois.
 * `bed` : [{ status, stunden, schichten?: [{ id, stunden }] }] — sans liste de Schichten, la condition garde ses heures
 * (rien ne permet de dédoublonner : marqué `ohne`).
 * → { stunden, ohne: nombre de conditions sans liste }
 */
export function bedingungenStundenEinmal(bed) {
  const gesehen = new Map(); let rest = 0, ohne = 0;
  for (const b of Array.isArray(bed) ? bed : []) {
    if (!b || !(Number(b.stunden) > 0)) continue;
    if (Array.isArray(b.schichten) && b.schichten.length) { for (const s of b.schichten) if (s && s.id != null && !gesehen.has(String(s.id))) gesehen.set(String(s.id), Number(s.stunden) || 0); }
    else { rest += Number(b.stunden); ohne += 1; }
  }
  return { stunden: R1([...gesehen.values()].reduce((a, h) => a + h, 0) + rest), ohne };
}

// ------------------------------------------------------------ G1 · G2 · Kalender : jours dus
/** Statuts d'un jour de rapport qui ne sont pas dus (absence posée). */
export const NICHT_SOLL_STATUS = Object.freeze(["urlaub", "krank", "frei", "feiertag"]);
export const nichtSollStatus = (st) => NICHT_SOLL_STATUS.includes(String(st || "").trim().toLowerCase());

// ------------------------------------------------------------ G3 · G5 · G13 · « nicht gemessen » au lieu de 0
/** G3 — LA fonction du total d'heures de l'équipe (Kalender ET Team-Cockpit) : « — » sans aucune heure, « mindestens N Std. » si des jours n'ont pas d'heure, sinon « N Std. ». */
export function stundenSumme({ summe = 0, mit = 0, ohne = 0 } = {}) {
  if (!(Number(mit) > 0)) return { wert: null, text: "—", fuss: "nicht gemessen" };
  const w = Math.round(Number(summe) * 100) / 100, t = `${nf(w)} Std.`;   // 2 décimales, comme le Cockpit (279,25 Std.)
  return Number(ohne) > 0 ? { wert: w, text: `mindestens ${t}`, fuss: `${nf(ohne)} ${Number(ohne) === 1 ? "Tag" : "Tage"} ohne Stunden` } : { wert: w, text: t, fuss: "" };
}

// ------------------------------------------------------------ G12 · Bilanz : « wartet auf den ersten LN »
export function bilanzWartet({ verbraucht, zeitAnteil }) {
  return verbraucht === 0 && Number(zeitAnteil) > 0;
}
export const BILANZ_WARTET = "wartet auf den ersten LN · nicht gemessen";
