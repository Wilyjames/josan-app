// K7 24.12.2026 : le motif est devenu facultatif dans steuerung.js. Liste FERMÉE : ces lignes rendent la source d'avant, à l'octet.
export const GRUND_1224 = Object.freeze([
  [' import { grundFrei, grundSatz } from "../../../../lib/grundFrei.js";', ""],
  ["// der Grund ist freiwillig (lib/grundFrei.js)", "export const GRUND_MIN = 3;"],
  ["`Der Grund ist zu lang: höchstens ${GRUND_MAX} Zeichen.`", "`Ein Grund ist nötig: ${GRUND_MIN} bis ${GRUND_MAX} Zeichen.`"],
  ["const grundOk = grundFrei;", 'const grundOk = (t) => { const s = String(t || "").trim(); return s.length >= GRUND_MIN && s.length <= GRUND_MAX; };'],
  ["{ ...probe.eingabe, grund: grundSatz(grund) }", "{ ...probe.eingabe, grund: String(grund).trim() }"],
]);
export const ohneGrund1224 = (x) => GRUND_1224.reduce((s, [neu, alt]) => s.split(neu).join(alt), x);
