// ============================================================
//  LES MÊMES MOTS ET L'AUSKUNFT À PART, dans la Lage, la cloche et la Sammelmeldung (C2-STUFE4, 23.12.2026, ordre COORD2).
//  Clé signale:ein_name_1223 (carte read_from, seul « an » allume). AUS : chaque écran reste celui d'hier.
//  Les noms : signalName.js. « Réglé » : signalErledigt.js. Ici, seulement la clé et ce que la Lage et la cloche en font.
// ============================================================
import { readFromKarte } from "../../lib/schalterKarte.js";
import { signalVon, neuVon } from "./signalPlan.js";
import { bekannterName, istAuskunft, EINFACH } from "./signalName.js";
import { ZWEI_STAENDE, meldungName } from "./signalAblauf.js";
import { erledigt } from "./signalErledigt.js";

export const EIN_NAME_SCHALTER = "signale:ein_name_1223";
export function einNameAn(karte = undefined) {
  try { const k = karte === undefined ? readFromKarte() : karte; return !!k && k[EIN_NAME_SCHALTER] === "an"; } catch { return false; }
}
/** Le nom du signal d'une règle de la Lage, ou null (la paie n'a pas de signal ici : elle garde ses mots). */
export function regelName(regel) {
  const r = String(regel || ""), s = neuVon(`regel:${r}`) || signalVon(r);
  return s ? EINFACH[s.typ] || s.name : /lohn/.test(r) ? null : bekannterName(r);
}
/** « läuft ab », « fehlt », « abgelaufen » : la Lage a déjà une phrase par état, le nom de la sorte la contredirait. */
const zweiStaende = (regel) => { const s = neuVon(`regel:${regel}`) || signalVon(regel); return !!s && Object.prototype.hasOwnProperty.call(ZWEI_STAENDE, s.typ); };
/** La phrase de la Lage : d'abord le nom du signal, puis ce que la règle ajoute (son état, ou l'indication après « — »). */
export function lageText(regel, text, zustand = false) {
  const name = regelName(regel), t = String(text || "");
  if (!name || zweiStaende(regel) || t === name || t.startsWith(`${name} —`)) return t;
  const rest = zustand ? t : t.split(" — ").slice(1).join(" — ");
  return rest ? `${name} — ${rest}` : name;
}
/** « Zu erledigen » dans la cloche : ce qui n'est pas réglé. Une Auskunft et une « info » n'y sont jamais ; « kritisch » y reste jusqu'à l'accusé. */
export function glockeOffen(n, prioritaet) {
  if (!n) return false;
  if (prioritaet === "kritisch") return !n.bestaetigt_am;
  return prioritaet === "wichtig" && !istAuskunft(n.typ) && !erledigt(n);
}
/** Le nom du signal sous le titre d'une cloche, quand le titre ne le dit pas déjà ; null : clé AUS, paie, ou sorte sans nom. */
export function signalZeile(n) {
  if (!n || !einNameAn()) return null;
  const name = /lohn|vorschuss|gehalt/.test(String(n.typ || "")) ? null : bekannterName(n.typ) && meldungName(n);
  return name && !String(n.titel || "").toLowerCase().includes(name.toLowerCase()) ? name : null;
}
