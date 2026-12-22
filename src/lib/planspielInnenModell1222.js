// ============================================================
//  C2-PS-INTERIEURS-3 · 22.12.2026 — LA CLÉ des intérieurs dessinés du Planspiel (AUS par défaut). Ordre du Chef (22.12) : « Les intérieurs
//  doivent être des dessins comme dans le Planspiel : l'intérieur d'un bâtiment normal, avec les vraies données. » Fiche :
//  docs/schalter/planspiel-innen-modell-1222.md. AUS, absente ou illisible : l'intérieur d'hier, à l'octet.
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const INNEN_MODELL_SCHALTER = "planspiel:innen_modell_1222";
/** Le domaine sous lequel l'hôte rend un bâtiment dessiné (sa vue : host/innenAnsichten.js#ZUSATZ_ANSICHTEN). */
export const INNEN_MODELL_DOMAENE = "modell1222";

export function innenModellAn(an = schalterAn) {
  try { return typeof an === "function" && an(INNEN_MODELL_SCHALTER) === true; } catch { return false; }
}

/** Le même lecteur de clés, sans les bâtiments : un profil qui rassemble les objets de ses lieux n'a pas à construire chaque bâtiment.
 *  Clé AUS : la fonction reçue elle-même. */
export const ohneGebaeude = (an) => (innenModellAn(an) ? (k) => (k === INNEN_MODELL_SCHALTER ? false : an(k)) : an);
