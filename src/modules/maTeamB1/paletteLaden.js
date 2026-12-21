// ============================================================
//  08.11.2026 · LAUF 4 · B1-r5 — le seed B1 n'entre JAMAIS dans le bundle de production (C.rel-cets 4k9e, Majeur 2).
//  paletteTeam.js (qui porte SEED_MA_TEAM_B1) n'est atteignable que par un import DYNAMIQUE sous `import.meta.env.DEV`
//  (même forme que App.jsx:1458 pour paletteVersen) : en production la condition est fausse, l'import et le morceau disparaissent au build.
//  Aucun module de prod n'importe paletteTeam.js ni seedPalette.maTeamB1.js en statique.
// ============================================================
import { useEffect, useState } from "react"; import { paletteGefragt } from "./paletteGefragt.js";   // nuit 21.11 (M6 n°71) : hors monde palette, aucun import à attendre

/** Le module paletteTeam.js, ou null (production, et DEV hors monde palette : ses fonctions y rendent null de toute façon). */
export const paletteLaden = () => (import.meta.env.DEV && paletteGefragt() ? import("./paletteTeam.js") : Promise.resolve(null));

/** Le seed de team.png si le monde palette est actif (DEV seulement), sinon null. Rendu à l'arrivée du module (un rendu plus tard). */
export function usePaletteTeam() {
  const [pal, setPal] = useState(null);
  useEffect(() => {
    if (!import.meta.env.DEV) return undefined;
    let tot = false;
    paletteLaden().then((m) => { if (!tot && m) setPal(m.paletteTeam()); }).catch(() => {});
    return () => { tot = true; };
  }, []);
  return pal;
}
