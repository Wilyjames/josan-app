// ============================================================
//  Repository Todo — le coin todo d'un profil PARTAGE le store des todos
//  du module koordination (state:koordination.todos). Source unique de
//  vérité : une tâche assignée par le Teamleiter/GF (koordination) arrive
//  chez le porteur (todo) ; l'organisation qu'il propose ici remonte à
//  l'Überwachung (koordination). On délègue donc tout le CRUD à
//  koordinationRepository et on ajoute la seule brique propre au coin :
//  l'ÜBERNEHMEN d'un Vorschlag auto (avec vorschlagKey d'idempotence).
// ============================================================
import { koordinationRepository, KOORD_KEY } from "../koordination/repository.js";
import { sGet } from "../../lib/storage.js";
import { neueVorschlaege } from "./logic.js";

export { KOORD_KEY };

const LEER = { todos: [], ziele: [], berichte: [] };

export const todoRepository = {
  async uebersicht() { return koordinationRepository.uebersicht(); },

  // CRUD délégué au store partagé.
  async todoSpeichern(a) { return koordinationRepository.todoSpeichern(a); },
  async todoStatus(a) { return koordinationRepository.todoStatus(a); },
  async todoOrganisation(a) { return koordinationRepository.todoOrganisation(a); },
  async todoNachricht(a) { return koordinationRepository.todoNachricht(a); },
  async todoLoeschen(id, grund) { return koordinationRepository.todoLoeschen(id, grund); },

  /** Übernimmt un Vorschlag auto (draft) dans le store — idempotent : si un
   *  todo porte déjà la même vorschlagKey (ou refTabelle+refId), no-op. */
  async vorschlagUebernehmen(draft) {
    const S = { ...LEER, ...(await sGet(KOORD_KEY, null) || {}) };
    const [neu] = neueVorschlaege([draft], S.todos || []);
    if (!neu) return null; // déjà repris
    return koordinationRepository.todoSpeichern({
      besitzerRolle: neu.besitzerRolle || null,
      titel: neu.titel,
      beschreibung: neu.beschreibung || null,
      prioritaet: neu.prioritaet || "wichtig",
      deadline: neu.deadline || null,
      quelle: "auto_vorschlag",
      vorschlagKey: neu.vorschlagKey,
      refTabelle: neu.refTabelle || null,
      refId: neu.refId || null,
    });
  },
};
