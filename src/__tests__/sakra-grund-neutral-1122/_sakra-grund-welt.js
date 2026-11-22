// ============================================================
//  M8, 22.11.2026 (M3 temps) — LE MONDE des bancs « motif neutre » : celui de n°81 (../sakra-conf2-1122/_sakra-conf2-welt.js),
//  où le constat du mardi de Bernd Baum (collègue du Sakra, compte « ma2 ») devient « nicht durchgeführt — nicht_erschienen » :
//  ainsi DEUX collègues portent un motif (Dora « krank », Bernd « nicht_erschienen ») et l'un d'eux a un compte, pour
//  le témoin « le MA voit son propre motif ». Les parts attendues du Sakra :
//    TEIL_AUS2 / TEIL_AN2 — clé n°81 AUS / AN, clé du motif neutre AUS (la sortie d'aujourd'hui, ou celle de n°81) ;
//    neutral(teil)        — la même part, clé « sakra:grund_neutral_1122 » AN : chaque Schicht de COLLÈGUE dont
//                           grundId est une chaîne non vide reçoit « abwesend ». Ses propres entrées : intactes.
//  DONNÉES INVENTÉES.
// ============================================================
import { TAG, CONF2, DURCH, FELDER } from "../sakra-conf2-1122/_sakra-conf2-welt.js";

export const SCHALTER_NEUTRAL = "sakra:grund_neutral_1122";
export const NEUTRAL = "abwesend";

const T0 = "2026-11-21T08:00:00.000Z";
export const DURCH2 = {
  ...DURCH,
  [`${TAG}_bernd baum`]: { ts: T0, schichten: {
    "b0:t1:p1": { ...DURCH[`${TAG}_bernd baum`].schichten["b0:t1:p1"], st: "nicht_durchgefuehrt", grundId: "nicht_erschienen" },
    "b0:t2:p4": DURCH[`${TAG}_bernd baum`].schichten["b0:t2:p4"] } },
};

const nur = (v) => (v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).filter(([k]) => FELDER.includes(k))) : {});
const eigen = (k) => k.endsWith("_anna arndt");

/** La part durchfuehrung du Sakra sur DURCH2 (même règle que TEIL_AUS de n°81 : de SA Schicht, mardi Block 0). */
export const DURCH_AUS2 = {
  [`${TAG}_anna arndt`]: DURCH2[`${TAG}_anna arndt`],
  [`${TAG}_bernd baum`]: { schichten: { "b0:t1:p1": DURCH2[`${TAG}_bernd baum`].schichten["b0:t1:p1"] } },
  [`${TAG}_dora dorn`]: { schichten: DURCH2[`${TAG}_dora dorn`].schichten },
};
const proj = (karte) => Object.fromEntries(Object.entries(karte).map(([k, e]) =>
  [k, eigen(k) ? e : { schichten: Object.fromEntries(Object.entries(e.schichten).map(([s, v]) => [s, nur(v)])) }]));
export const DURCH_AN2 = proj(DURCH_AUS2);

/** Clé du motif neutre AN : grundId non vide d'une Schicht de collègue → « abwesend ». */
export function neutral(karte) {
  return Object.fromEntries(Object.entries(karte).map(([k, e]) => [k, eigen(k) ? e : { schichten: Object.fromEntries(Object.entries(e.schichten)
    .map(([s, v]) => [s, v && typeof v === "object" && !Array.isArray(v) && typeof v.grundId === "string" && v.grundId !== "" ? { ...v, grundId: NEUTRAL } : v])) }]));
}

/** Les vrais motifs des collègues : ils ne doivent JAMAIS atteindre le Sakra sous AN. */
export const MOTIF = /krank|nicht_erschienen/;
export const kollegen = (karte) => JSON.stringify(Object.entries(karte || {}).filter(([k]) => !eigen(k)));
export { TAG, CONF2 };
