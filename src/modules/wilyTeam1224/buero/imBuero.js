// « Frag Wily » in Team, Büro · QUI LE VOIT, ET QUAND LA LIGNE SE MONTRE (clé team:wily_dispo_1225). Les pièces dessinées : WilyTeile.jsx.
import { wilyZeile } from "../imTeam.js";
import { wilyDispoAn } from "./schalter.js";

export const WILY_CHAT = "wily";
/** Ce compte a-t-il Wily dans Team ? `ansichten` : les écrans de son profil. */
export const wilyHier = (ansichten) => wilyDispoAn() && Array.isArray(ansichten) && ansichten.includes("assistent");
/** Une recherche en cours : la ligne reste si elle y répond. (Un filtre, « Ungelesen » …, montre seulement ce qu'il nomme : KommTeam.jsx.) */
export function wilyPasst(suche) {
  const q = String(suche || "").trim().toLowerCase(); if (!q) return true;
  const z = wilyZeile(); return [z.titel, ...z.team].some((w) => w.toLowerCase().includes(q));
}
