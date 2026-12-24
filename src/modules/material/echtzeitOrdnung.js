// ============================================================
//  A4 · 23.12.2026 — L'ORDRE DE L'« ECHTZEIT-ÜBERSICHT ».
//  La table triait toutes ses lignes par date décroissante et n'en montrait que 200 : les positions du PLAN des
//  semaines à venir passaient devant, et ce qui est vraiment dehors aujourd'hui (QR) finissait loin en bas, ou
//  n'était plus montré du tout. Ici : ① le réel (Lager, dehors, unterwegs, defekt), le plus récent d'abord ;
//  ② le plan d'aujourd'hui et des jours suivants, le plus proche d'abord ; ③ le plan passé. Rien n'est retiré.
//  Pur.
// ============================================================
import { berlinTag } from "../../lib/dates.js";

export const ECHTZEIT_PLAN = "Plan (Mosaik)";
/** Au bureau, 200 lignes d’office, comme le 22.12. (la table a sa boîte depuis toujours) ; « Weitere zeigen » donne la suite, qui n’existait pas. */
export const ECHTZEIT_SCHRITT = 200;
/** Am Telefon ist jede Zeile eine Karte : 60 Karten waren schon 25 Bildschirme vor dem nächsten Abschnitt (A6, 23.12.). Dort zuerst 10,
 *  der Rest hinter demselben Knopf ; der Titel nennt weiter die ganze Zahl. */
export const echtzeitAnfang = () => (typeof window !== "undefined" && window.matchMedia && window.matchMedia("(max-width:620px)").matches ? 10 : ECHTZEIT_SCHRITT);

export function echtzeitOrdnen(zeilen = [], heute = "") {
  const tag = (r) => (r.datum ? berlinTag(new Date(r.datum)) || String(r.datum).slice(0, 10) : "");
  const rang = (r) => (r.letzteBewegung !== ECHTZEIT_PLAN ? 0 : tag(r) >= heute ? 1 : 2);
  return (Array.isArray(zeilen) ? zeilen : []).map((r, i) => ({ r, i, g: rang(r) })).sort((a, b) => a.g - b.g
    || (a.g === 1 ? 1 : -1) * String(a.r.datum || "").localeCompare(String(b.r.datum || "")) || a.i - b.i).map((x) => x.r);
}
