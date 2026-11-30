// ============================================================
//  L1 · 30.11.2026 (audit des circuits, C04-AEND) — « PROBLEM » LEVÉ SANS ANNULATION.
//
//  La Schicht passe « Problem » → la Teamleitung reçoit `schicht_problem`
//  (kritisch, à quittancer ; App.jsx `setDay`, `schichtProblemNotif`). La sortie
//  de « Problem » vers un statut qui n'est pas une annulation (« Erfolgreich »,
//  retour à « geplant ») ne retirait RIEN : l'escalade « Ursache klären und
//  Folgen prüfen » restait dans « Zu erledigen » pour un problème déjà levé
//  (prod 30.11 : 2 cloches `schicht_problem`, toutes deux ouvertes). Le storno,
//  lui, la retirait déjà (`VERALTET_BEI_STORNO`, n°187). Même doctrine — une
//  consigne périmée se retire — et même ciblage exact (semaine + bloc + jour)
//  que `notifIdsFuerSchicht` (ereignisse.js, non exporté ; fichier épinglé à
//  la ligne par les bancs SIM5, d'où ce module à part).
//  Appelant : `lib/planspur.js#schichtStatusSpur`, par où passe chaque
//  changement de statut de Schicht.
// ============================================================
import { clean } from "../../lib/format.js";
import { istStornoStatus } from "./ereignisse.js";

const statusOderGeplant = (st) => clean(st) || "geplant";

/** VRAI quand la Schicht QUITTE « Problem » pour un statut qui n'est pas une
 *  annulation (l'annulation a sa propre purge, `veralteteSchichtNotifs`). */
export function problemAufgehoben(alt, neu) {
  const a = statusOderGeplant(alt), n = statusOderGeplant(neu);
  return a === "Problem" && n !== "Problem" && !istStornoStatus(n);
}

/** Ids des escalades « Problem » d'UNE Schicht : semaine, bloc et jour
 *  concordent tous les trois, sinon rien (on ne retire que ce qu'on sait périmé). */
export function erledigteProblemNotifs(liste, ziel) {
  const z = ziel || {};
  if (z.weekTag == null || z.block == null || z.tag == null) return [];
  return (liste || [])
    .filter((n) => n && n.typ === "schicht_problem" && n.ziel
      && String(n.ziel.weekTag) === String(z.weekTag)
      && Number(n.ziel.block) === Number(z.block)
      && Number(n.ziel.tag) === Number(z.tag))
    .map((n) => n.id)
    .filter(Boolean);
}
