// ============================================================
//  M8 · nuit 21.11.2026 — n°180 · L'ENTRÉE DE KOORDINATION « LN abgelehnt: … » SE FERME
//  SEULE QUAND LE NACHWEIS EST ACCEPTÉ.
//  `read_from["ln:abgelehnt_schliesst_1121"] = "an"`, STANDARD AUS (décision du propriétaire,
//  QCM 04:52Z, question 10 → A ; clé parce qu'une entrée visible quitte une liste) :
//  absent ou toute autre valeur → comme aujourd'hui, l'entrée reste ouverte jusqu'à ce
//  qu'un humain la ferme.
//
//  Un refus pose l'entrée `ln-abgelehnt:<key>` chez l'Einsatzleitung (`lnAblehnungEskalieren`,
//  managementRepository.js : Vorschlag, zugewiesenVon « lnb »). Le Nachweis corrigé puis
//  accepté, elle restait « offen » : une tâche dont l'objet n'existe plus.
//
//  Sous la clé : après « akzeptieren » ou « als erhalten », l'entrée encore ouverte passe
//  « geprüft » par LA porte des tâches (`koordinationRepository.todoStatus`), au titre du
//  LN-Management qui l'a posée (rolle « lnb » = son `zugewiesenVon`) : l'Einsatzleitung reçoit
//  la cloche « geprüft » de la maison, les rappels de la tâche tombent, le Verlauf garde la
//  ligne. Une entrée déjà close (geprüft, storniert, verworfen) ou absente : rien.
//  EN TÂCHE DE FOND : l'acceptation n'attend jamais la fermeture, un refus de la porte
//  ne dé-juge rien (l'entrée reste ouverte, comme aujourd'hui).
//
//  Fichier à part : managementRepository.js est cité PAR NUMÉRO DE LIGNE (lauf4/kontrollen) —
//  les deux appels y sont posés en fin de ligne existante.
//  Fiche : docs/schalter/ln-abgelehnt-schliesst-1121.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const LN_ABGELEHNT_SCHLIESST_SCHALTER = "ln:abgelehnt_schliesst_1121";
export function lnAbgelehntSchliesstAn() {
  try { return schalterAn(LN_ABGELEHNT_SCHLIESST_SCHALTER) === true; } catch { return false; }
}

export const lnAbgelehntEintragId = (key) => `ln-abgelehnt:${key}`;
/** Les statuts d'où l'entrée se ferme ; les états finaux ne se touchent pas. */
export const LN_ABGELEHNT_OFFENE_STATUS = Object.freeze(["offen", "zugewiesen", "in_arbeit", "blockiert", "erledigt", "unzureichend"]);

/** Ferme l'entrée du Nachweis `key` sans être attendu. Ne jette jamais. */
export function lnAbgelehntEintragSchliessen(key, akteur) {
  if (!key || !lnAbgelehntSchliesstAn()) return;
  const id = lnAbgelehntEintragId(key);
  void Promise.resolve().then(async () => {
    const { koordinationRepository } = await import("../koordination/repository.js");
    const { todos } = await koordinationRepository.uebersicht();
    const t = (todos || []).find((x) => x && x.id === id);
    if (!t || !LN_ABGELEHNT_OFFENE_STATUS.includes(t.status || "offen")) return;
    await koordinationRepository.todoStatus({ id, status: "geprueft", wer: akteur || "LN-Management", rolle: "lnb" }); (await import("../../lib/glockeFrisch.js")).nachGesteFrisch(["koordination"]);   // Lot 1061-b (AUS : rien)
  }).catch((e) => console.warn("[ln-mgmt] Koordination schliessen", e));
}
