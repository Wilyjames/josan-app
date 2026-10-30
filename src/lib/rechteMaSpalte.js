// ============================================================
//  K1-MA-SCHUTZ (30.10.2026) — LA COLONNE « MITARBEITER » DE L'ÉCRAN DES DROITS.
//  Inhaber, QCM S1.b : « verrouiller la colonne Salarié, sauf pour les droits
//  prévus pour les salariés (ex. Sakra) ». « Prévu » = le standard du catalogue
//  nomme le profil mitarbeiter (serveur : rechte_katalog.standard ; ici la ligne
//  du catalogue de l'écran, sinon celui du code). Aucun droit n'est écrit ici.
//  Le serveur juge pareil (rechte_setzen, 20261031110600) : l'écran ne fait que
//  montrer la même règle. Retirer reste possible (une ligne ancienne s'enlève).
// ============================================================
import { standardRollen } from "./rechteKatalog.js";

export const MA_PROFIL = "mitarbeiter";

/** Le droit est-il prévu pour les salariés ? `eintrag` : la ligne du catalogue (facultative). */
export function fuerMitarbeiterVorgesehen(recht, eintrag = null) {
  const standard = (eintrag && Array.isArray(eintrag.standard) ? eintrag.standard : null) || standardRollen(recht) || [];
  return standard.includes(MA_PROFIL);
}

/** Donner ce droit à ce profil est-il verrouillé (colonne Mitarbeiter, droit non prévu) ? */
export const maSpalteGesperrt = (drole, recht, eintrag = null) =>
  drole === MA_PROFIL && !fuerMitarbeiterVorgesehen(recht, eintrag);
