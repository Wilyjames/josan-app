// QM-LEITWERK, lot 2 (ordre du Chef de 18:59) : la ligne « Stunden ohne Leistungsnachweis » de « Diese Woche in Zahlen » (qmTeile2.js#qmWoche). Pur ; pas lu = null, jamais 0.
// Règle de la Audit-Mappe (mappeQuellen.js) : un jour est couvert par un LN accepté, par la croix du plan ou par un LN digital signé. Seuls comptent les jours finis ; les heures sont celles du plan, pause déduite.
import { weekEinsaetze } from "../../lib/woche.js";
import { dayDate, isoDay } from "../../lib/dates.js";
import { sidFuer } from "../../lib/schichtId.js";
import { abgeleiteteLnIndex, abgeleiteterLn } from "../../lib/dokument/abgeleitet.js";
import { lnTagGedeckt } from "../ln/dossier.js";
import { montagVon } from "./qmTeile2.js";

const plus = (iso, n) => new Date(Date.parse(`${iso}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
/** Les heures d'une semaine sans Nachweis, ou null si la semaine n'est pas lue. */
function stundenDer(w, lnState, digital, bis) {
  if (!w || !w.blocks) return null; let min = 0, n = 0, ohneZeit = 0;
  for (const e of weekEinsaetze(w)) {
    const d = dayDate(w.monday, e.tag), iso = d ? isoDay(d) : null; if (!iso || iso >= bis || /^(Storniert|Ausfall)/i.test(String(e.status || ""))) continue;
    const jour = (((w.blocks[e.block] || {}).days || [])[e.tag]) || {};
    if (lnTagGedeckt(lnState, w.tag, e.block, e.tag, { planX: !!e.ln }) || (abgeleiteterLn(digital, sidFuer(jour.sid, w.tag, e.block, e.tag)) || {}).lnStatus === "unterschrieben") continue;
    n += 1; if (e.net > 0) min += e.net; else ohneZeit += 1;
  }
  return { std: Math.round(min / 6) / 10, n, ohneZeit };
}
/** @returns {{ name, wert, einheit, vorwoche, leer? }} la forme de qmWoche ; `wert: null` avec `leer` = pourquoi */
export function qmStundenOhneLn({ weeks = null, lnState = null, dokumente = null, heute }) {
  const name = "Stunden ohne Leistungsnachweis", einheit = "Std. seit Montag, bis gestern", mo = montagVon(heute), woche = (t) => (Array.isArray(weeks) ? weeks : []).find((w) => w && w.monday && isoDay(dayDate(w.monday, 0)) === t);
  // `dokumente` null : un LN digital signé peut exister, on n'affirme rien
  if (!Array.isArray(weeks) || !lnState || typeof lnState !== "object" || !Array.isArray(dokumente)) return { name, wert: null, einheit, vorwoche: null, leer: "nicht gelesen" };
  const digital = abgeleiteteLnIndex(dokumente), jetzt = stundenDer(woche(mo), lnState, digital, heute), vor = stundenDer(woche(plus(mo, -7)), lnState, digital, heute);
  if (!jetzt) return { name, wert: null, einheit, vorwoche: null, leer: "Der Plan dieser Woche ist nicht gelesen." };
  if (jetzt.n && jetzt.ohneZeit === jetzt.n) return { name, wert: null, einheit, vorwoche: null, leer: "Bei diesen Schichten steht keine Uhrzeit." };
  return { name, wert: jetzt.std, einheit: einheit + (jetzt.ohneZeit ? `, ${jetzt.ohneZeit} ${jetzt.ohneZeit === 1 ? "Schicht" : "Schichten"} ohne Uhrzeit nicht mitgezählt` : ""), vorwoche: vor ? vor.std : null };
}
