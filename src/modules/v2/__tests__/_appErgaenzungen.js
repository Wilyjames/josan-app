// ============================================================
//  V2 · LISTE NOMMÉE DES COMPLÉMENTS PERMIS DE src/legacy/App.jsx (C2-ROUGES-POSES-PURES, lot I68, 19.12.2026).
//  App.jsx est épinglé : 0 ligne ajoutée. Les gardes V2 (warum-1218 ⑥, ecrans-echt-1218 ⑤) le comparent à l'octet à
//  leur base. R7-FIX (fix:wochenplan_gleichzeitig_1218, aa71efdabb · c1a4d12f35 · 7c9d345f77, fusionné dans la pose n
//  par 40f7e9512e) complète 3 lignes existantes (22520 lignes, aucune ajoutée). Même méthode que _leitstandErgaenzungen.js :
//  chaque entrée = le lot, la ligne, le texte EXACT ajouté (`neu`) et ce qu'il remplace (`alt`) ; `appOhneErgaenzungen`
//  retire exactement ces textes, sur LEUR ligne seulement. Un complément absent de la liste reste, et la comparaison à
//  l'octet tombe (contre-épreuve : app-ergaenzungen-1219). Pose sans R7-FIX (pose m) : rien n'est retiré.
// ============================================================
export const APP = "src/legacy/App.jsx";

export const APP_ERGAENZUNGEN = Object.freeze([
  { lot: "R7-FIX", zeile: 96, neu: 'import { planHinweiseFuerMeldung, titelKonflikt } from "../lib/wochenplanGleichzeitig.js"; ', alt: "" },
  { lot: "R7-FIX", zeile: 9892, neu: " gleichzeitig={titelKonflikt(planKonflikte,week&&week.tag,bi)}", alt: "" },
  { lot: "R7-FIX", zeile: 22457, neu: '(typeof planHinweiseFuerMeldung==="function"?planHinweiseFuerMeldung(hinweise):hinweise)', alt: "hinweise" },
  { lot: "R7-FIX", zeile: 22457, neu: "   // R7-FIX (fix:wochenplan_gleichzeitig_1218) : les faits de la fusion ({code,pfad}) ne sont pas un demi-enregistrement", alt: "" },
].map(Object.freeze));

/** App.jsx sans les compléments permis (ligne par ligne ; un texte ailleurs que sur sa ligne n'est PAS retiré). */
export function appOhneErgaenzungen(s, liste = APP_ERGAENZUNGEN) {
  const z = String(s).split("\n");
  for (const e of liste) {
    const i = e.zeile - 1;
    if (i < 0 || i >= z.length) continue;
    if (z[i].split(e.neu).length - 1 === 1) z[i] = z[i].replace(e.neu, e.alt);
  }
  return z.join("\n");
}
