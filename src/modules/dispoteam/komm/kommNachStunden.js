// ============================================================
//  AUTO-KOMM (14.12.2026) — concept §5 et §6 : « toute liste se range par heures en jeu ».
//  KommTeam, côté Baustellen : les fils de chantier de la semaine, rangés par les heures planifiées de leur équipe
//  (weekEinsaetze, `net` en minutes, des blocs que le fil porte : `faden.blocks`, homonymes compris).
//  Tri : nachEffektSortieren (conceptReste/effekt.js, celui du Kompass, d'UnbestaetigtBoard et du LN-Postfach) —
//  heures décroissantes ; heures inconnues en dernier (« ohne Stundenwert », sans heure inventée) ; ordre d'avant gardé
//  à heures égales. Clé autopilot:kommunikation_1214 + zwilling:autopilot_1214 ; AUS : null, l'ordre d'hier à l'octet.
//  Pur ; aucune lecture réseau.
// ============================================================
import { schalterAn } from "../../../data/backendFlag.js";
import { weekEinsaetze } from "../../../lib/woche.js";
import { nachEffektSortieren } from "../../zwillingRegler/conceptReste/effekt.js";

export const KOMM_AUTOPILOT_SCHALTER = "autopilot:kommunikation_1214";
export const AUTOPILOT_SCHALTER = "zwilling:autopilot_1214";

export function kommAutopilotAn(o = {}) {
  if (o && typeof o.an === "boolean") return o.an;
  try { return schalterAn(KOMM_AUTOPILOT_SCHALTER) === true && schalterAn(AUTOPILOT_SCHALTER) === true; } catch { return false; }
}

const R1 = (x) => Math.round(x * 10) / 10;

/** Heures planifiées d'un fil de chantier (null : aucune Schicht chiffrée dans la semaine lue). */
export function fadenStunden(week, faden) {
  if (!week || !faden || !Array.isArray(faden.blocks) || !faden.blocks.length) return null;
  const bl = new Set(faden.blocks);
  let min = 0, n = 0;
  let liste = [];
  try { liste = weekEinsaetze(week) || []; } catch { return null; }
  for (const e of liste) {
    if (!e || !bl.has(e.block)) continue;
    const v = e.net === null || e.net === "" || e.net === undefined ? NaN : +e.net;
    if (Number.isFinite(v)) { min += v; n += 1; }
  }
  return n ? R1(min / 60) : null;
}

/** La fonction d'heures d'une ligne « bs » de chatZeilen, ou null (clé AUS : chatZeilen garde l'ordre d'hier). */
export function bsStundenFn(week, baustellen, an = undefined) {
  if (!kommAutopilotAn(an === undefined ? {} : { an }) || !Array.isArray(baustellen)) return null;
  const je = new Map();
  for (const b of baustellen) if (b && b.faden && b.faden.id) je.set(b.faden.id, fadenStunden(week, b.faden));
  return (z) => (z && je.has(z.konvId) ? je.get(z.konvId) : null);
}

/** Range les lignes « bs » par heures en jeu ; sans fonction, la liste telle quelle. */
export function bsNachStunden(zeilen, stundenFn) {
  if (typeof stundenFn !== "function" || !Array.isArray(zeilen)) return zeilen;
  return nachEffektSortieren(zeilen, stundenFn);
}
