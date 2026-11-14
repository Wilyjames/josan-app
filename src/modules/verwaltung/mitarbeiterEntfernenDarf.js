// AV-16 (VW-02) — UNE SEULE RÉPONSE À « QUI PEUT RETIRER UN MITARBEITER ? ».
//
// La cascade `mitarbeiterEntfernt` (repository.js, carte torWache) se juge sur
// le domaine « verwaltung » : elle n'est ni dans `je` ni dans `ohneWache`.
// Le bouton « × » des Stammdaten (App.jsx) suit `stammGruppeDarf("mitarbeiter")`,
// qui s'ouvre aussi au Teamleiter (mitarbeiter.write) : bouton ouvert, porte
// fermée, toast d'erreur.
//
// Choix (M2.fix-verw-2) : la PORTE reste comme elle est. Le départ d'un homme
// est un acte de Verwaltung (Austritt, Personalakte, Urlaubskonto), pas de
// Teamleiter ; ouvrir la cascade au Teamleiter élargirait son écriture sur
// state:verwaltung (et AV-01 va dans le sens inverse : fermer le DELETE). C'est
// donc le BOUTON qui doit suivre la porte. Ce prédicat est la porte, mot pour
// mot, pour que l'écran la lise au lieu de la recopier.
//
// Interrupteur AUS par défaut : `entfernenKnopfSichtbar` rend alors la valeur
// que l'écran calculait déjà, sans la regarder. Fiche :
// docs/schalter/verwaltung-entfernen-tor-folgt-recht.md
import { darfSchreiben, schreibRechteAktuell } from "../../lib/roles.js";
import { schalterAn } from "../../data/backendFlag.js";

export const ENTFERNEN_TOR_SCHALTER = "verwaltung:entfernen_tor_folgt_recht";

export function entfernenTorAn() {
  try { return schalterAn(ENTFERNEN_TOR_SCHALTER); } catch { return false; }
}

/** La porte de la cascade, mot pour mot. */
export function darfMitarbeiterEntfernen(drole, overrides = schreibRechteAktuell()) {
  const d = String(drole == null ? "" : drole).trim();
  return !!d && darfSchreiben("verwaltung", d, overrides);
}

/** Ce que l'écran doit afficher. AUS : `altWert`, sa valeur d'aujourd'hui. */
export function entfernenKnopfSichtbar(drole, altWert, overrides = schreibRechteAktuell()) {
  if (!entfernenTorAn()) return altWert;
  return darfMitarbeiterEntfernen(drole, overrides);
}
