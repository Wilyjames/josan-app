// ============================================================
//  24.12.2026 · MA-1 (ordre COORD4) — EINE ALTE KOPIE SAGT, DASS SIE ALT IST.
//  Fällt eine Lesung und liegt noch eine Kopie auf dem Gerät, zeigt der Schirm die Kopie. « Alles erledigt » daraus ist
//  richtig von damals, nicht von jetzt. Hier steht der eine Satz dazu : « Stand von heute 07:10 ».
//  Die Uhrzeit ist die des letzten gelungenen Lesens oder Schreibens (storage.js#kopieVom). Reine Lesung.
// ============================================================
import { leseFehlerFuer } from "./leseFehler.js";
import { kopieVom } from "./storage.js";
import { berlinTag, berlinTagPlus } from "./dates.js";

/** « heute 07:10 », « gestern 18:02 », « Di., 22.12. 07:10 » (Berlin). */
export function standWann(ms, jetzt = new Date()) {
  const d = new Date(ms), z = { timeZone: "Europe/Berlin" }, uhr = d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", ...z }), tag = berlinTag(d), heute = berlinTag(jetzt);
  return `${tag === heute ? "heute" : tag === berlinTagPlus(heute, -1) ? "gestern" : d.toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit", ...z })} ${uhr}`;
}
/** Der Satz, wenn eine dieser Quellen gerade aus der Kopie kommt (die älteste zählt), sonst "". */
export function kopieStandText(keys, jetzt = new Date()) {
  const alt = keys.filter((k) => { const f = leseFehlerFuer(k); return !!f && f.kopie === true; });
  if (!alt.length) return "";
  const am = alt.map((k) => kopieVom(k));
  return am.some((x) => x == null) ? "Älterer Stand, gerade nicht neu gelesen" : `Stand von ${standWann(Math.min(...am), jetzt)}`;
}
