// ============================================================
//  PARCOURS 042 (Verwaltung · Leistungsnachweise et heures) — 11.11.2026.
//  Une semaine inventée (aucun nom réel) après BESTAETIGUNG_PFLICHT_AB :
//  lundi 09.11.2026, une Schicht 07:00–15:00 sur « P042-BAUSTELLE ».
// ============================================================
import { emptyBlock, weekEinsaetze } from "../../lib/woche.js";
import { weekTagFor } from "../../lib/dates.js";

export const NAME = "Parcours Vierzig Person";            // inventé
export const NAME_ALT = "Parcours Vierzig Person";        // la clé « à l'ancienne » garde la casse du nom (cellule, avant n°323)
export const MONTAG = new Date(2026, 10, 9);              // lundi 09.11.2026

export function woche() {
  const b = emptyBlock();
  b.titles[0] = "P042-BAUSTELLE";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "P042-KUNDE", status: "" };
  const row = { perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) };
  row.perDay[0] = { funktion: "100 SI", gemeldet: NAME, abgerechnet: "", auto: "", maId: "" };
  b.pers.push(row);
  return { tag: weekTagFor(MONTAG.toISOString()), monday: MONTAG.toISOString(), blocks: [b] };
}

export const montag = (w) => weekEinsaetze(w).find((x) => x.tag === 0);
export const schichtKey = (e) => `b${e.block}:t${e.tag}:p${e.pi}`;

/** Une réponse par procuration (WhatsApp) telle que l'Einsatzplanung l'écrit, sans empreinte. */
export const vertretung = (st = "bestaetigt") => ({ st, ts: "2026-11-09T06:00:00.000Z", quelle: "whatsapp",
  stellvertretend: true, erfasst_von: "Disponent Bank" });
