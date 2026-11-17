// ============================================================
//  14.11.2026 · P3 P87 (A11Y-TUTO, train 41) — L'INTERRUPTEUR DE LA FEUILLE
//  R3.1.1 (src/styles/responsive-gesamt.js).
//
//  Rouge neuf du 41 (nav37, banc hotfix-kraft-css-1111/ma-eingang-css,
//  « bureau 1920×1080 : expected 16 to be less than 16 ») : la feuille entrait
//  dans le gabarit de styles.js SANS interrupteur, et l'en-tête de jour du
//  Leitstand Kraftstoff atteignait la taille des noms de cartes.
//
//  Décision M4 (15:20Z) : la feuille passe sous la clé de P87, AUS = le rendu
//  d'aujourd'hui. Comme styles.js est un gabarit lu UNE fois à l'import (et
//  sans effet de bord, cf. main.jsx), la clé ne peut pas être lue là : chaque
//  règle de la feuille est donc PORTÉE par `html[data-r311]`, et la feuille
//  reste inerte tant que personne ne pose cet attribut. AUS, c'est-à-dire
//  aujourd'hui : rien n'est posé, rien ne change.
//
//  Ici, le seul poseur. Il lit la clé (standard AUS) et pose l'attribut.
//  Son appel au démarrage est la DERNIÈRE pièce : elle demande une ligne dans
//  un fichier qui n'est pas de mon couloir (main.jsx, comme lib/maResponsiv.js,
//  ou App.jsx par le fichier de lignes). Tant que M4 n'a pas tranché, la
//  feuille dort et le rouge est fermé ; l'allumage du 43 décidera.
// ============================================================
import { schalterAn } from "../data/backendFlag.js";

export const R311_SCHALTER = "ui:responsive_gesamt";
export const R311_ATTR = "data-r311";

/** « true » si la clé est allumée. Standard AUS, et une lecture qui jette = AUS. */
export function responsiveGesamtAn() {
  try { return schalterAn(R311_SCHALTER) === true; } catch { return false; }
}

/** Pose l'attribut si la clé est allumée. Rend « true » si la feuille devient vivante. */
export function responsiveGesamtEinsetzen(doc = typeof document !== "undefined" ? document : null) {
  if (!responsiveGesamtAn()) return false;
  if (!doc || !doc.documentElement) return false;
  if (feinAn() && !doc.documentElement.hasAttribute(FEIN_ATTR)) doc.documentElement.setAttribute(FEIN_ATTR, "");   // 17.11 · voir responsiveGesamtFein.css
  if (doc.documentElement.hasAttribute(R311_ATTR)) return false;
  doc.documentElement.setAttribute(R311_ATTR, "");
  return true;
}

// 17.11.2026 · M6.DIAG — le facteur grand écran de R3.1.1 ramené à 1 jusqu'à 2399 px (responsiveGesamtFein.css).
// Clé read_from["ui:responsive_gesamt_fein"] = "an", STANDARD AUS ; posé par le même poseur, au même regard.
export const FEIN_SCHALTER = "ui:responsive_gesamt_fein";
export const FEIN_ATTR = "data-r311-fein";
export function feinAn() {
  try { return schalterAn(FEIN_SCHALTER) === true; } catch { return false; }
}
