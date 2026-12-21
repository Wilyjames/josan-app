// ============================================================
//  V2 · css:v2_ohne_marke_1219 (19.12.2026, ordre n°49 du COORD2, K-OHNE-MARKE) — sans la marque « neu · V2 » ni le cadre pointillé.
//  La marque et le cadre or pointillé repéraient les ajouts V2 pendant la transition ; pour les utilisateurs, c'est du bruit.
//  UN SEUL point de décision : `ohneMarkeAn()`. NeuMarke (Teile.jsx) ne rend rien quand la clé est AN ; V2Stil (Teile.jsx) ajoute
//  OHNE_CSS (après feinDazu) : la carte « neu » redevient une carte normale. STYLE SEULEMENT : la marque est en position absolue
//  (hors du flux) et la bordure reste de 1px → aucun décalage de mise en page ; margin-top (feinschliff) n'est pas touché.
//  AUS : "" et NeuMarke inchangée → V2Stil et chaque écran rendent exactement le même texte qu'avant (octet).
//  PUR : aucune I/O ; import : le lecteur de clés seulement.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const V2_OHNE_MARKE = "css:v2_ohne_marke_1219";
export const ohneMarkeAn = () => { try { return schalterAn(V2_OHNE_MARKE) === true; } catch { return false; } };

// Une règle complète par entrée, toutes DANS une carte V2 (`.v2e…`) : le banc vérifie la portée règle par règle.
// Même spécificité que la règle de feinschliff1219 (« .v2e .v2e-karte.v2e-neu »), posée après elle : le cadre pointillé, l'ombre
// supprimée et le contour de stil.js (« .v2e-neu ») cèdent la place au bord plein et à l'ombre de « .v2e-karte » (stil.js l.15).
export const NEU_OMBRE = "0 .0625rem .125rem color-mix(in srgb,var(--tinte) 6%,transparent),0 .625rem 1.75rem color-mix(in srgb,var(--tinte) 7%,transparent)";
export const OHNE_REGELN = Object.freeze([
  `.v2e .v2e-karte.v2e-neu,.v2e-karte.v2e-neu{outline:0;border:1px solid var(--linie-weich);box-shadow:${NEU_OMBRE}}`,
]);
export const OHNE_CSS = OHNE_REGELN.join("");

/** Le CSS à ajouter à V2Stil : vide si la clé n'est pas « an ». */
export const ohneDazu = () => (ohneMarkeAn() ? OHNE_CSS : "");
