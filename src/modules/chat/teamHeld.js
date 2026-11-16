// ma-v22-k6 — les parties PURES du héros / de la recherche de Team MA.
import { checkinTagFehler, schichtFindetStatt } from "../antraege/logic.js";

/** Le Schicht d'AUJOURD'HUI (le jour de Berlin), ou null. Pur. */
export function heutigeSchicht(schichten, heute = new Date()) {
  return (schichten || []).find((s) => s && s.datum && schichtFindetStatt(s) && checkinTagFehler(s.datum, heute) === "") || null;
}

/** « BS-014 Nordring » → « BS-014 » ; sans numéro, le libellé tel quel. Pur. */
export function bsKurz(baustelle) {
  const m = String(baustelle || "").match(/BS[-\s]?\d+/i);
  return m ? m[0].toUpperCase().replace(/\s/, "-") : String(baustelle || "—");
}

/** Recherche : minuscules, sans diacritiques ; vide = tout passe. Pur. */
export function trifft(suche, ...felder) {
  const norm = (x) => String(x == null ? "" : x).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const q = norm(suche).trim();
  return !q || felder.some((f) => norm(f).includes(q));
}
