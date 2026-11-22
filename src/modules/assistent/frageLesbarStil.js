// ============================================================
//  SMART-FIN-1121 · LOT 5 — LA QUESTION POSÉE SE LIT DANS SA BULLE.
//
//  Sur le grand écran du Josan-Assistent, la refonte donne à la bulle de la
//  question un fond de nuit et une couleur claire (`.ja-frage`,
//  styles/refonte/assistenz.js) ; le texte, lui, est dans `.ja-frage-t`, à qui
//  styles.js donne explicitement `color:var(--tinte)`. Mesuré au navigateur :
//  rgb(28, 32, 39) sur #1B2537 — on ne lit pas ce qu'on vient d'écrire.
//
//  UNE CHAÎNE POSÉE DANS <head>, PAS UN .css (même geste que
//  modules/smart/zieleStil.js : la coque borne ses assets).
//
//  INTERRUPTEUR read_from["josan:frage_lesbar_1121"] === "an" (fiche
//  docs/schalter/josan-frage-lesbar-1121.md). AUS (défaut) = rien n'est posé,
//  l'écran est celui d'hier. AN = la feuille d'une règle est posée une fois :
//  le texte de la bulle hérite de la couleur de la bulle (clair en thème
//  clair comme en thème sombre, puisque c'est la bulle qui la porte).
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const FRAGE_LESBAR_SCHALTER = "josan:frage_lesbar_1121";
export const FRAGE_LESBAR_STIL_ID = "josan-frage-lesbar-1121";
export const FRAGE_LESBAR_CSS = ".shell .ja.ja-gross .ja-frage .ja-frage-t{color:inherit}";

export function frageLesbarAn() {
  try { return schalterAn(FRAGE_LESBAR_SCHALTER) === true; } catch { return false; }
}

/** Pose la feuille une fois. `false` : AUS, pas de document, ou déjà posée. */
export function frageLesbarEinsetzen(doc = typeof document !== "undefined" ? document : null) {
  if (!frageLesbarAn()) return false;
  if (!doc || !doc.head || !doc.createElement) return false;
  if (doc.getElementById && doc.getElementById(FRAGE_LESBAR_STIL_ID)) return false;
  const st = doc.createElement("style");
  st.id = FRAGE_LESBAR_STIL_ID;
  st.textContent = FRAGE_LESBAR_CSS;
  doc.head.appendChild(st);
  return true;
}
