// ============================================================
//  V2 · REPLI · schalter.js (C2-CONSTATS-REPLI, I164, compte 2, 19.12.2026) — règle C1 : clé
//  concept:v2_echte_daten_1217 AN → sans source, un texte V2 dit « nicht gelesen » (ou « nicht gemessen ») ; jamais un
//  faux « réel », jamais un zéro ni une affirmation favorable inventés. Clé fix:v2_constats_repli_1219, livrée AUS
//  (absente, illisible, toute valeur ≠ « an ») : rien ne change, à l'octet. Les deux clés sont nécessaires.
//  Fiche : docs/schalter/fix-v2-constats-repli-1219.md. Lecteur pur de la carte (lib/schalterKarte.js) ; lu par les
//  portes et les écrans seulement, jamais par un moteur (les relectures pures sont dans ./texte.js).
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { v2EchteDatenAn } from "../anschluss/schalter.js";

export const V2_CONSTATS_REPLI = "fix:v2_constats_repli_1219";
export const constatsRepliSchalterAn = () => { try { return schalterAn(V2_CONSTATS_REPLI) === true; } catch { return false; } };
/** Les deux clés AN. */
export const repliAn = () => constatsRepliSchalterAn() && v2EchteDatenAn();
