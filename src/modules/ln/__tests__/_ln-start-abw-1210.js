// ============================================================
//  M3 (10.12.2026) HOTFIX — les TROIS lignes que kraftstoff:start_abweichung_grund_1210 ajoute à LnManagementView.jsx
//  (le chip/la ligne « Start ≠ Wohnadresse » des Tankbelege). Retirées EXACTEMENT (chacune avec son saut de ligne de tête),
//  une fois chacune, avant toute autre reconstruction (appelé en tête de vorLn1208) : les empreintes d'hier restent les leurs.
//  Un texte sans aucune d'elles passe tel quel.
// ============================================================
export const LIGNES_START_1210 = Object.freeze([
 "\n                {b.startAbweichung && <span className=\"wchip amber\" data-anker=\"ln.tankbeleg.start-abweichung\" title={`${tt(\"Start\")}: ${b.startAbweichung.startAdresse}${b.startAbweichung.wohnadresse ? \" · \" + tt(\"Wohnadresse\") + \": \" + b.startAbweichung.wohnadresse : \"\"}`}>📍 {tt(\"Start ≠ Wohnadresse\")}: {tt(b.startAbweichung.text)}</span>}",
 "\n      {b.startAbweichung && <div className=\"ln-card-g\" data-anker=\"ln.tankbeleg.start-abweichung-detail\">📍 {tt(\"Start ≠ Wohnadresse\")}: <b>{tt(b.startAbweichung.text)}</b> — {b.startAbweichung.startAdresse}{b.startAbweichung.wohnadresse ? ` (${tt(\"Wohnadresse\")}: ${b.startAbweichung.wohnadresse})` : \"\"}</div>}",
 "\n                  {b.startAbweichung && <span className=\"wchip amber\" data-anker=\"ln.tankbeleg.start-abweichung\" title={`${tt(\"Start\")}: ${b.startAbweichung.startAdresse}${b.startAbweichung.wohnadresse ? \" · \" + tt(\"Wohnadresse\") + \": \" + b.startAbweichung.wohnadresse : \"\"}`}>📍 {tt(\"Start ≠ Wohnadresse\")}: {tt(b.startAbweichung.text)}</span>}"
]);

export function vorStart1210(s) { s = vorAutopilot1214(s);   // Z1 AUTO-LN (14.12) : les trois fragments du LN-Autopilot d'abord
  const n = LIGNES_START_1210.map((z) => s.split(z).length - 1);
  if (n.every((x) => x === 0)) return s;
  n.forEach((x, i) => { if (x !== 1) throw new Error(`M3 START 1210 : ligne ${i} trouvée ${x} fois`); });
  for (const z of LIGNES_START_1210) s = s.replace(z, () => "");
  return s;
}
import { vorAutopilot1214 } from "./_ln-autopilot-1214.js";   // Z1 AUTO-LN (14.12) — import en bas (aucune ligne décalée)
