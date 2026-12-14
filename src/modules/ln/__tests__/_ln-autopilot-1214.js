// ============================================================
//  Z1 / AUTO-LN (14.12.2026) — les TROIS insertions que autopilot:ln_1214 fait dans LnManagementView.jsx (sur des lignes
//  existantes : l'import du hook et de la carte, l'appel du hook, la carte en tête de la vue). Les bancs qui figent la vue
//  EN TEXTE (md5, nombre de lignes) reconstruisent « le fichier d'avant » : vorAutopilot1214(s) retire EXACTEMENT ces trois
//  fragments, une fois chacun, avant toute autre reconstruction (appelé en tête de vorStart1210) : leurs empreintes restent
//  les leurs. Un texte qui n'en porte aucun passe tel quel ; un fragment présent 0 ou 2 fois alors qu'un autre est là lève.
// ============================================================
export const TEILE_AUTOPILOT_1214 = Object.freeze([
 " import { useLnAutopilot } from \"../autopilot1214/useLnAutopilot.js\"; import LnAutopilotKarte from \"../autopilot1214/LnAutopilotKarte.jsx\";   /* Z1 AUTO-LN (14.12) */",
 "   const lnAutopilot = useLnAutopilot(mgmt, lnState, { akteur, drole });   /* Z1 AUTO-LN (14.12) : le LN-Autopilot (autopilot:ln_1214 + zwilling:autopilot_1214) ; AUS : null, rien lu */",
 "<LnAutopilotKarte autopilot={lnAutopilot} />"
]);

export function vorAutopilot1214(s) {
  const n = TEILE_AUTOPILOT_1214.map((z) => s.split(z).length - 1);
  if (n.every((x) => x === 0)) return s;
  n.forEach((x, i) => { if (x !== 1) throw new Error(`AUTO-LN 1214 : fragment ${i} trouvé ${x} fois`); });
  for (const z of TEILE_AUTOPILOT_1214) s = s.replace(z, () => "");
  return s;
}
