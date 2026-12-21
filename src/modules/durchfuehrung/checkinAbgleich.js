// ============================================================
//  M3 · LOT L2 · VAGUE 2 (30.11.2026, C06) — LES DEUX CANAUX DE PRÉSENCE CÔTE À CÔTE, SANS FUSION.
//
//  LE CONSTAT : le MA se signale « unterwegs / vor Ort / Feierabend » depuis son téléphone
//  (ma_checkin_status, RPC ma_status_lesen) ; le Sakra coche anwesend / abwesend (state:anwesen, qui
//  nourrit le Zeitbefund). Les deux ne se voyaient jamais au même endroit : le check-in vivait dans les
//  Anträge de l'Einsatzleitung, la Präsenz dans la Präsenz-Kontrolle. « Vor Ort » au téléphone et
//  « abwesend » chez le Sakra pouvaient coexister sans que personne ne le lise.
//
//  CE QUE FAIT CE MODULE (pur) : retrouver la ligne de check-in d'une personne d'une carte (même référence
//  que le téléphone : antraege/logic.js#checkinRef, « weekTag:block:tag:maId »), dire la contradiction
//  « MA vor Ort / Sakra abwesend », et la classer en « Abweichung gemeldet ». Il n'écrit RIEN : ni la
//  Präsenz du Sakra, ni l'Ist, ni le check-in. La Präsenz du Sakra reste la seule qui va au Zeitbefund.
//
//  INTERRUPTEUR : read_from["praesenz:checkin_abgleich_1130"] = "an". AUS (absent) : la Präsenz-Kontrolle
//  est celle d'aujourd'hui, et le check-in n'est pas lu. Fiche : docs/schalter/praesenz-checkin-abgleich-1130.md
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { kontrollStatus } from "./kontrolle.js";
import { aktuellerStatus } from "../antraege/checkinStatus.js";

export const CHECKIN_ABGLEICH_SCHALTER = "praesenz:checkin_abgleich_1130";
export function checkinAbgleichAn(o = {}) {
  if (typeof o.an === "boolean") return o.an;
  try { return schalterAn(CHECKIN_ABGLEICH_SCHALTER) === true; } catch { return false; }
}

/** Les lignes de ma_status_lesen, par référence. */
export function checkinKarte(zeilen) {
  const m = new Map();
  for (const z of Array.isArray(zeilen) ? zeilen : []) if (z && z.ref) m.set(String(z.ref), z);
  return m;
}

/** Le maId du poste (block, tag, pi) d'une semaine : `weekEinsaetze` le porte, `praesenzVergleich` non. */
export function maIdKarte(einsaetze) {
  const m = new Map();
  for (const e of Array.isArray(einsaetze) ? einsaetze : []) if (e && e.maId) m.set(`${e.block}|${e.tag}|${e.pi}`, String(e.maId));
  return m;
}

/** La ligne de check-in de la personne `p` de la carte `g`, ou null. */
export function checkinFuer({ weekTag, g, p, maIds, karte }) {
  if (!weekTag || !g || !p || !maIds || !karte) return null;
  const maId = maIds.get(`${g.bi}|${g.tag}|${p.pi}`);
  return maId ? karte.get(`${weekTag}:${g.bi}:${g.tag}:${maId}`) || null : null;
}

/** « MA vor Ort / Sakra abwesend » : le téléphone dit qu'il est arrivé, le Sakra l'a coché absent. */
export function checkinWiderspruch(p, zeile) {
  return !!(p && zeile && zeile.vorOrtAm && p.anwesend === "abwesend");
}

/** Ce que l'écran montre de la ligne : le dernier geste du téléphone (clef CHECKIN_STATUS), ou null. */
export const checkinStand = (zeile) => aktuellerStatus(zeile);

/** Le statut de contrôle d'une carte, la contradiction comptée comme « Abweichung gemeldet ». Les décisions
 *  (bestätigt, abgeschlossen) et la Klärung en cours gardent leur rang : on ne rouvre rien. */
export function kontrollStatusMitCheckin(g, opts = {}, { widersprueche = 0 } = {}) {
  const st = kontrollStatus(g, opts);
  if (widersprueche > 0 && (st === "noch nicht gemeldet" || st === "vom SAKRA gemeldet")) return "Abweichung gemeldet";
  return st;
}
