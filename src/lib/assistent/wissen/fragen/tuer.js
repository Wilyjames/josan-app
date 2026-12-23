// JOSAN · LA PORTE DES QUESTIONS (S1-FRAGEN, 23.12.2026). Les lecteurs et leur vocabulaire vivent dans un morceau à part, chargé seulement clé AN :
// clé AUS, l'app ne télécharge rien de plus qu'hier. `fragenTuer()` = le morceau chargé, ou null (le Faktenraum répond alors comme hier).
import { fragenAn } from "./schalter.js";

let M = null, unterwegs = null;
export const fragenTuer = () => (M && fragenAn() ? M : null);
export function fragenTuerLaden() {
  if (M) return Promise.resolve(M);
  return (unterwegs ||= import("./index.js").then((m) => { M = m; return m; }).catch((e) => { unterwegs = null; throw e; }));
}
/** Les questions qui ont leur lecteur, pour l'écran du catalogue (sans charger les lecteurs) : toutes. Le banc `alle` tient la liste. */
export const FRAGEN_OHNE_LESER = Object.freeze([]);
export const frageHatLeser = (id) => /-f\d+$/.test(String(id || "")) && !FRAGEN_OHNE_LESER.includes(id);
