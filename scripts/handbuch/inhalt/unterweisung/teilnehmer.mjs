// ============================================================
//  La Fern-Unterweisung du 10.09.2026 et ceux qui l'ont suivie.
//
//  Proprietaire, 11.09.2026 : « ils ont eu une Fern-Unterweisung, ici les
//  Mitarbeiter ne peuvent pas signer, il y a juste une Bestätigung comme
//  quoi ils ont suivi la Fern-Unterweisung. » La derniere page des hefts
//  concernes ne porte donc pas douze lignes vides, mais les noms de ceux
//  qui etaient la, et une attestation datee signee par l'Unterweiser.
//
//  UN SEUL ENDROIT. Deux documents s'en servent (Mitarbeiter et Sakra, un
//  Sakra etant un Mitarbeiter de cette meme liste) : dupliquer les
//  quarante-quatre noms aurait garanti qu'un jour les deux listes different
//  sans que personne ne le voie.
//
//  L'orthographe est celle qu'il a dictee, accents et apostrophes compris.
//  Format : Vorname, Nachname.
//
//  16.11.2026 · NOMS-3e (M4 rr69/mtyf/ixs4) : la liste n'est PLUS dans le
//  depot. Elle vit dans privat/noms/fern-teilnehmer.json (non suivi, voir
//  scripts/privat/namen.mjs). Sans ce fichier, la liste est FICTIVE
//  (« Mitarbeiter 01 » … « Mitarbeiter 44 », meme nombre) : les bancs
//  tournent, et scripts/handbuch/unterweisung.mjs refuse d'imprimer un
//  vrai heft sur une liste fictive (sauf HANDBUCH_FIKTIV=1).
// ============================================================

import { privatDa, privatLesen, fiktiveNamen } from "../../../privat/namen.mjs";

export const FERN_DATUM = "10.09.2026";

export const FERN_ANZAHL = 44;

export const FERN_TEILNEHMER_FIKTIV = !privatDa("fern-teilnehmer");

export const FERN_TEILNEHMER = Object.freeze(privatLesen("fern-teilnehmer", { fiktiv: fiktiveNamen(FERN_ANZAHL) }));

if (FERN_TEILNEHMER.length !== FERN_ANZAHL) {
  throw new Error(`privat/noms/fern-teilnehmer.json : ${FERN_TEILNEHMER.length} noms, ${FERN_ANZAHL} attendus.`);
}
