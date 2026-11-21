// ============================================================
//  NUIT 1121 (M8.lnw) — LA CLOCHE SUIT LA DÉCISION (§11.1 : elle disparaît
//  quand le problème est RÉSOLU, et l'émetteur la retire par son id).
//
//  Jusqu'ici seul le retrait du dépôt par le Mitarbeiter retirait une cloche
//  LN (`ln-eingereicht:<key>`, ln/repository.js) : un Nachweis jugé laissait
//  « Leistungsnachweis eingereicht » dans « Zu erledigen » du LN-Management,
//  et un Nachweis corrigé puis accepté laissait « abgelehnt » chez le
//  Mitarbeiter, l'Eskalation (kritisch) chez le Teamleiter et l'avis chez
//  Einsatzleitung et Projektmanager.
//
//  Le Verlauf garde tout. L'entrée de Koordination (`ln-abgelehnt:<key>`,
//  managementRepository.js `lnAblehnungEskalieren`) n'est PAS touchée : c'est
//  une proposition que des humains ferment.
//
//  EN TÂCHE DE FOND, best-effort : la décision n'attend pas le retrait (hors
//  ligne, elle rend la main sans délai réseau).
//
//  Fichier à part : managementRepository.js est cité PAR NUMÉRO DE LIGNE par
//  les essais du Gate Sweep (lauf4/kontrollen) — ses deux appels y sont posés
//  en fin de ligne existante, aucune ligne n'y bouge.
// ============================================================
import { notificationsRepository } from "../notifications/repository.js";

/** Les profils que `lnAblehnungEskalieren` fait sonner (les mêmes que LN_ABLEHNUNG_EMPFAENGER). */
const ESK_PROFILE = ["einsatzleiter", "projektmanager"];

/** Les cloches qu'une ACCEPTATION résout : le dépôt à prüfen, et tout ce qu'un refus antérieur a fait sonner. */
export const lnGlockenNachAkzeptanz = (key) => [`ln-eingereicht:${key}`, `ln-abgelehnt:${key}`, `ln-eskalation:${key}`,
  ...ESK_PROFILE.map((drole) => `ln-abgelehnt-esk:${drole}:${key}`)];

/** Les cloches qu'un REFUS résout : le dépôt est jugé (le refus sonne ensuite sous d'autres ids). */
export const lnGlockenNachAblehnung = (key) => [`ln-eingereicht:${key}`];

/** Retire sans attendre. Ne jette jamais. */
export function lnGlockenAus(ids) {
  const liste = (Array.isArray(ids) ? ids : []).filter(Boolean);
  if (!liste.length) return;
  Promise.resolve().then(() => notificationsRepository.zurueckziehenAlle(liste))
    .catch((e) => console.warn("[ln-mgmt] Glocken zurückziehen", e));
}
