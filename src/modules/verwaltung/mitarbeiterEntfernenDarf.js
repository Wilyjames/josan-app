// AV-16 — UNE SEULE RÉPONSE À « QUI PEUT RETIRER UN MITARBEITER ? ».
//
// La cascade `mitarbeiterEntfernt` (repository.js, carte torWache) se juge sur
// le domaine « verwaltung » : elle n'est ni dans `je` ni dans `ohneWache`.
// Le bouton « × » des Stammdaten (App.jsx) suivait `stammGruppeDarf("mitarbeiter")`,
// qui s'ouvre aussi au Teamleiter (mitarbeiter.write) : bouton ouvert, porte
// fermée, toast d'erreur.
//
// Choix (M2.fix-verw-2) : la PORTE reste comme elle est. Le départ d'un homme
// est un acte de Verwaltung (Austritt, Personalakte, Urlaubskonto), pas de
// Teamleiter ; ouvrir la cascade au Teamleiter élargirait son écriture sur
// state:verwaltung (et AV-01 va dans le sens inverse : fermer le DELETE). C'est
// donc le BOUTON qui doit suivre la porte (A.u-app1). Ce prédicat est la porte,
// mot pour mot, pour que l'écran la lise au lieu de la recopier.
import { darfSchreiben, schreibRechteAktuell } from "../../lib/roles.js";

export function darfMitarbeiterEntfernen(drole, overrides = schreibRechteAktuell()) {
  const d = String(drole == null ? "" : drole).trim();
  return !!d && darfSchreiben("verwaltung", d, overrides);
}
