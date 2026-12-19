// ============================================================
//  V2 · ÉCRANS · pilot/pilotDaten.js (A31, audit DOSSIER 17.3b/17.3g/17.4e-f) — PUR : ce que l'écran « Pilot » reçoit
//  quand concept:v2_vergleich_1219 est AN. L'état (appStand, déjà chargé par l'app) et le jour sont PASSÉS ; aucune
//  lecture réseau, aucune horloge, aucune écriture, aucune paie.
// ============================================================
import { vergleichEcht } from "../../vergleich/echt.js";
import { echteVerdikte } from "../../anschluss/echt.js";

/** A31 : clé AN, le droit de l'écran vient de role_permissions (hatRecht, union des profils du compte), jamais d'un nom
 *  de rôle écrit dans le code : `sonder.vollzugriff` (standard master + chefin), le droit de la Zwilling-Steuerung
 *  (zwillingRegler/verhalten/vorhersageRepository.js). */
export const PILOT_RECHT = "sonder.vollzugriff";

/**
 * A31 — les données réelles du pilote (pur, injectable) : la comparaison V1/V2 de la semaine montrée, les verdicts V2
 * (pour la carte « Pilot je Profil »), le registre comme liste des différences, et le seul point de passage qu'elle
 * mesure (« Kritische Fälle erklärt » = aucune différence importante sans décision). Rien d'autre n'est inventé.
 */
export function pilotDaten(stand, heute, { vergleichen = vergleichEcht, verdikte = echteVerdikte } = {}) {
  const vergleich = vergleichen(stand || null, { heute: heute || "" });
  const gemessen = !!vergleich && vergleich.stand === "gemessen";
  const v2 = gemessen ? verdikte(stand, { heute: heute || "" }) : null;
  return {
    vergleich, v2,
    abweichungen: gemessen ? vergleich.register : undefined,
    uebergang: { kritische_erklaert: gemessen && typeof vergleich.kriterium.erfuellt === "boolean" ? vergleich.kriterium.erfuellt : null },
    befunde: undefined,
  };
}
