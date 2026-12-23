// JOSAN · source des questions KOORDINATION (S1-FRAGEN) : la même lecture que Aufgaben, Überwachung et Ziele. Lecture seule ; une lecture tombée rend null.
import { verlaufAkteur } from "../../../../lib/verlauf.js";

export const QUELLEN = {
  async kooListe(ctx) {
    const { koordinationRepository } = await import("../../../koordination/repository.js"), a = verlaufAkteur() || {};
    const d = await koordinationRepository.uebersicht({ drole: ctx.drole || "", akteur: a.name || "" });
    return d && !d.leseFehler && Array.isArray(d.todos) && Array.isArray(d.ziele) ? { todos: d.todos, ziele: d.ziele } : null;
  },
};
