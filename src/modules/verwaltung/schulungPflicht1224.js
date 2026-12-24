// N6 · 24.12.2026 (Z3) — DIE PFLICHT-THEMEN DER UNTERWEISUNG. Kein eigener Katalog : an der Schulung steht « Pflicht für » (alle oder eine Funktion).
//  Ein Thema ist Pflicht, sobald eine seiner Schulungen es sagt. Eine Gruppenschulung (ohne Person) gilt für alle.
import { funktionsCode } from "../../lib/funktionen.js";
export const PFLICHT_ALLE = "alle";
export const themaKey = (t) => String(t == null ? "" : t).trim().toLowerCase().replace(/\s+/g, " ");
export const pflichtWort = (s) => { const p = String((s && s.pflichtFuer) || "").trim(); return p === PFLICHT_ALLE ? "alle im Plan" : p; };
/** [{ key, thema, fuer:[« alle » | Funktion] }] */
export function pflichtThemen(schulungen) {
  const je = new Map();
  for (const s of Array.isArray(schulungen) ? schulungen : []) {
    const key = themaKey(s && s.thema), fuer = String((s && s.pflichtFuer) || "").trim();
    if (!key || !fuer || s.deletedAt) continue;
    if (!je.has(key)) je.set(key, { key, thema: String(s.thema).trim(), fuer: [] });
    if (!je.get(key).fuer.includes(fuer)) je.get(key).fuer.push(fuer);
  }
  return [...je.values()];
}
export const giltFuer = (p, funktion) => p.fuer.some((f) => f === PFLICHT_ALLE || (!!funktion && funktionsCode(f) === funktionsCode(funktion)));
