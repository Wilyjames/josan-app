// ============================================================
//  24.12.2026 · LA PLATEFORME « SMART + WILY » (josan:wily_plattform_1224, josan:wily_startseite_1224, AUS) — LISTE FERMÉE de ce que ce lot a
//  complété dans src/legacy/App.jsx (l.225, 700, 722, 5969) : paires exactes [aujourd'hui, avant], chacune UNE fois, toutes ou aucune. Les gardes qui
//  figent App.jsx à l'octet le lisent SANS ces compléments (vorParcours, src/__tests__/c2-parcours-1222/_komplemente.js) ; tout autre écart reste rouge.
// ============================================================
export const PLATTFORM_APP = Object.freeze([
  ["import { WilyTor, wilyStartVorab } from \"../modules/wilyPlattform1224/index.js\";   /* 24.12 : la plateforme « Smart + Wily » autour de la vue « assistent » (clé josan:wily_plattform_1224 ; AUS : AssistentFrage lui-même, l'écran d'hier) */ ", ""],
  ["wilyStartVorab(AssistentFrage);   /* 24.12 : « Start » de Wily, première page (josan:wily_startseite_1224) : son code part avant l'écran ; AUS : rien */ ", ""],
  ["<WilyTor Feld={AssistentFrage} gross ki=", "<AssistentFrage gross ki="],
  // l.722 : la barre de l'équipe ne sert qu'en Kommunikation, mais son gabarit d'attente (une page entière) poussait CHAQUE écran hors de la vue pendant une seconde
  ["DispoTeamLeiste.jsx\"),{still:true});", "DispoTeamLeiste.jsx\"));"],
].map((p) => Object.freeze(p)));
/** App.jsx sans ce lot ; un fichier d'avant passe tel quel ; un complément réécrit, manquant ou répété : l'aide lève. */
export function ohnePlattformApp(text) {
  const t = String(text), n = PLATTFORM_APP.map(([neu]) => t.split(neu).length - 1);
  if (n.every((x) => x === 0)) return t;
  if (n.some((x) => x !== 1)) throw new Error(`NON PROUVÉ : src/legacy/App.jsx : compléments de la plateforme trouvés ${n.join(", ")} fois`);
  return PLATTFORM_APP.reduce((s, [neu, alt]) => s.replace(neu, () => alt), t);
}
