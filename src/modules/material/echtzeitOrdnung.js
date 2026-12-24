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
export const ECHTZEIT_SCHRITT = 100;
/** Z4 · 24.12.2026 (ordre du Chef : les écrans raccourcis reviennent) — la table montre de nouveau 200 lignes, comme avant le 23.12.
 *  Elle s'arrêtait à 60, et à 10 au téléphone, parce que la page devenait trop longue ; depuis le 24.12. une longue liste défile dans
 *  sa boîte (listenBox1224.js) : couper n'a plus de raison. Au-delà de 200, le bouton « Weitere zeigen » donne le reste. */
export const echtzeitAnfang = () => 200;

export function echtzeitOrdnen(zeilen = [], heute = "") {
  const tag = (r) => (r.datum ? berlinTag(new Date(r.datum)) || String(r.datum).slice(0, 10) : "");
  const rang = (r) => (r.letzteBewegung !== ECHTZEIT_PLAN ? 0 : tag(r) >= heute ? 1 : 2);
  return (Array.isArray(zeilen) ? zeilen : []).map((r, i) => ({ r, i, g: rang(r) })).sort((a, b) => a.g - b.g
    || (a.g === 1 ? 1 : -1) * String(a.r.datum || "").localeCompare(String(b.r.datum || "")) || a.i - b.i).map((x) => x.r);
}
