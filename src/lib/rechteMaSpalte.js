// ============================================================
//  A6 (train 41, DROITS-LIB) — K1-MA-SCHUTZ : LA COLONNE « MITARBEITER » DE L'ÉCRAN DES DROITS.
//  Repris de fix/ma-schutz-mitarbeiter @fbbecbd607 (30.10.2026), réécrit sous interrupteur.
//  Inhaber, QCM S1.b : « verrouiller la colonne Salarié, sauf pour les droits prévus pour les salariés
//  (ex. Sakra) ». « Prévu » = le standard du catalogue nomme le profil mitarbeiter (ligne du catalogue de
//  l'écran, sinon celui du code). Aucun droit n'est écrit ici : le serveur juge pareil sous la même clé
//  (A5, 20261113433010, rechte_setzen) ; l'écran ne fait que montrer la règle. Retirer reste possible.
//  INTERRUPTEUR read_from["ma:schutz_kontoart"] = "an" (le même que A5). AUS = l'écran d'aujourd'hui, rien verrouillé.
//  src/lib reste pur : la carte entre par le lecteur de schalterKarte.js (posé par backendFlag.js).
// ============================================================
import { standardRollen } from "./rechteKatalog.js";
import { schalterAn } from "./schalterKarte.js";

export const MA_PROFIL = "mitarbeiter";
export const MA_SCHUTZ_SCHALTER = "ma:schutz_kontoart";

/** L'interrupteur est-il allumé ? (AUS par défaut, et si la carte n'est pas lisible) */
export const maSchutzAn = () => schalterAn(MA_SCHUTZ_SCHALTER);

/** Le droit est-il prévu pour les salariés ? `eintrag` : la ligne du catalogue (facultative). */
export function fuerMitarbeiterVorgesehen(recht, eintrag = null) {
  const standard = (eintrag && Array.isArray(eintrag.standard) ? eintrag.standard : null) || standardRollen(recht) || [];
  return standard.includes(MA_PROFIL);
}

/** Donner ce droit à ce profil est-il verrouillé ? Seulement sous AN, colonne Mitarbeiter, droit non prévu. */
export const maSpalteGesperrt = (drole, recht, eintrag = null) =>
  drole === MA_PROFIL && maSchutzAn() && !fuerMitarbeiterVorgesehen(recht, eintrag);
