// ============================================================
//  css:v2_reiter_ohne_emoji_1222 (C2-CSS-RESSOURCEN P6, compte 2, 22.12.2026) — les onglets intérieurs (.seg2) des modules
//  Kraftstoff, Unterkunft et Material sans emoji devant le mot (« 📥 Postfach » → « Postfach »), comme les choix V2 (mot seul).
//  Chaque site écrit `{reiterEmoji("📥 ")}{tt("Postfach")}` au lieu de `📥 {tt("Postfach")}` : AUS, reiterEmoji() rend la même chaîne, donc les
//  mêmes nœuds de texte (octet) ; AN, une chaîne vide. Clé relue au plus une fois par seconde.
//  PUR : aucune I/O ; import : le lecteur de clés seulement.
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const REITER_OHNE_EMOJI = "css:v2_reiter_ohne_emoji_1222";
let anW = false, bis = 0;
export const ohneEmojiAn = () => { const n = Date.now(); if (!(n < bis)) { bis = n + 1000; try { anW = schalterAn(REITER_OHNE_EMOJI) === true; } catch { anW = false; } } return anW; };
export function _ohneEmojiZuruecksetzen() { bis = 0; }

/** L'emoji d'un onglet (avec son espace) : tel quel AUS, "" AN. */
export const reiterEmoji = (e) => (ohneEmojiAn() ? "" : e);
