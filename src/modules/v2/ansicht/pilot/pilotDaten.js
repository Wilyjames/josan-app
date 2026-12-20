// ============================================================
//  V2 · ÉCRANS · pilot/pilotDaten.js (A31, audit DOSSIER 17.3b/17.3g/17.4e-f) — PUR : ce que l'écran « Pilot » reçoit
//  quand concept:v2_vergleich_1219 est AN. L'état (appStand, déjà chargé par l'app) et le jour sont PASSÉS ; aucune
//  lecture réseau, aucune horloge, aucune écriture, aucune paie.
// ============================================================
import { vergleichEcht } from "../../vergleich/echt.js";
import { echteVerdikte } from "../../anschluss/echt.js";
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { p3AusRecette } from "../../pilot/p3Messung.js";
import { geprueft as recetteGeprueft } from "../../recette/katalog.js";

/** Lot 24 (§17.3, 20.12) : clé livrée AUS. AN → les compteurs de suspension viennent des verdicts réels du dernier lauf de
 *  recette (p3Messung.js) ; AUS → `befunde` reste absent, sortie identique à l'octet. Rien n'est inventé : un cas sans verdict
 *  laisse son groupe « nicht gemessen » (jamais 0). */
export const V2_PILOT_BEFUNDE = "concept:v2_pilot_befunde_1220";
export const befundeAn = () => { try { return schalterAn(V2_PILOT_BEFUNDE) === true; } catch { return false; } };

/** A31 : clé AN, le droit de l'écran vient de role_permissions (hatRecht, union des profils du compte), jamais d'un nom
 *  de rôle écrit dans le code : `sonder.vollzugriff` (standard master + chefin), le droit de la Zwilling-Steuerung
 *  (zwillingRegler/verhalten/vorhersageRepository.js). */
export const PILOT_RECHT = "sonder.vollzugriff";

/**
 * A31 — les données réelles du pilote (pur, injectable) : la comparaison V1/V2 de la semaine montrée, les verdicts V2
 * (pour la carte « Pilot je Profil »), le registre comme liste des différences, et le seul point de passage qu'elle
 * mesure (« Kritische Fälle erklärt » = aucune différence importante sans décision). Rien d'autre n'est inventé.
 */
export function pilotDaten(stand, heute, { vergleichen = vergleichEcht, verdikte = echteVerdikte, an = befundeAn, lesen = recetteGeprueft } = {}) {
  const vergleich = vergleichen(stand || null, { heute: heute || "" });
  const gemessen = !!vergleich && vergleich.stand === "gemessen";
  const v2 = gemessen ? verdikte(stand, { heute: heute || "" }) : null;
  const echt = an() === true ? p3AusRecette(lesen) : null;
  return {
    vergleich, v2,
    abweichungen: gemessen ? vergleich.register : undefined,
    uebergang: { kritische_erklaert: gemessen && typeof vergleich.kriterium.erfuellt === "boolean" ? vergleich.kriterium.erfuellt : null },
    befunde: echt ? echt.befunde : undefined,
    ...(echt ? { befundeQuellen: echt.quellen } : {}),
  };
}
