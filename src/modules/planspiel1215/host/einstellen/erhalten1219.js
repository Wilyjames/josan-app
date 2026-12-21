// ============================================================
//  ROUGES · 19.12.2026 — l'onglet « Einstellen » garde la ligne ouverte quand la fiche se redessine
//  (clé fix:planspiel_einstellen_erhalten_1219, AUS).
//  Relevé (app-pruefen 1440, essai 1872d2782d, tournée instrumentée) : des clics « perdus » — la ligne cliquée s'ouvre, puis
//  revient à la liste ; le bouton cliqué n'est plus dans la page (isConnected false), un 2e clic sur le nouveau bouton ouvre.
//  Cause : la fiche de la ville (planspiel.gen.js, zeichnen) refait son innerHTML à chaque redessin et rappelle
//  PL_APP.einstellenMontieren (host/appDaten.jsx) : unmount de la racine React + nouvelle racine → l'état local de
//  Einstellen (ligne ouverte, valeur choisie, Grund tapé, Probe) est perdu. Ce n'est pas une lenteur : ouvrir une ligne
//  prend 56 ms (médiane), revenir 65 ms ; le redessin tombe parfois juste après le clic.
//  Règle (AN) : même élément (même id) et la racine d'avant n'est plus dans la page → on remet SON nœud à la place du
//  nouveau « .pl-o5 » et on rend dans la MÊME racine (React garde l'état). Autre élément, « Nur lesen » (ZEIT 1218), pas
//  de nouveau conteneur, ou l'ancien encore affiché → comme avant (unmount + nouvelle racine).
//  AUS (ou clé illisible) : o5Erhalten → false, o5Gemerkt → rien : le montage d'avant, à l'octet.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const FIX_PLANSPIEL_EINSTELLEN_ERHALTEN_SCHALTER = "fix:planspiel_einstellen_erhalten_1219";
const an = (f) => { try { return f(FIX_PLANSPIEL_EINSTELLEN_ERHALTEN_SCHALTER) === true; } catch { return false; } };
const idVon = (element) => (element && element.id != null ? String(element.id) : null);

/** Vrai si la racine O5 d'avant est reprise pour `element` (son nœud remis à la place de `el`) ; faux → démonter comme avant. */
export function o5Erhalten(app, el, element, { schalter = schalterAn } = {}) {
  if (!app || !app._o5 || !el || !an(schalter)) return false;
  if (app.zeit && app.zeit.jetzt === false) return false;
  const alt = app._o5El, id = idVon(element);
  if (!alt || !id || app._o5Id !== id) return false;
  if (alt === el) return true;
  if (alt.isConnected || !el.parentNode) return false;
  el.replaceWith(alt);
  return true;
}

/** Après le rendu : le conteneur et l'élément de la racine O5 (AN seulement) ; rend le conteneur où rendre. */
export function o5Gemerkt(app, el, element, { schalter = schalterAn } = {}) {
  if (!app || !an(schalter)) return el;
  const ziel = app._o5El && app._o5Id === idVon(element) && app._o5El.isConnected ? app._o5El : el;
  app._o5El = ziel; app._o5Id = idVon(element);
  return ziel;
}
