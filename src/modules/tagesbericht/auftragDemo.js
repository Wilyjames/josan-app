// ============================================================
//  TAGESBERICHT · G1 — AUFTRAG EN DÉMO. Aucune requête : la lecture rend une liste vide (aucun Auftrag
//  inventé dans la démo de la maison), chaque écriture un refus lisible, aux formes du serveur.
//  Rien n'est gardé, rien n'est écrit dans le magasin des todos.
// ============================================================
import { heuteIso } from "../../lib/dates.js";

const NICHT_IN_DEMO = { fehler: "Aufträge sind in der Demo nicht verfügbar", code: "42501" };

export function demoAuftrag() {
  return {
    lesen({ p_datum = null } = {}) {
      return { datum: p_datum || heuteIso(), quittung_stunden: 4, auftraege: [], abteilungen: [] };
    },
    anlegen() { return { ...NICHT_IN_DEMO }; },
    abteilungSetzen() { return { ...NICHT_IN_DEMO }; },
    uebernehmen() { return { ...NICHT_IN_DEMO }; },
    auskunft() { return { quittungen: [] }; },
  };
}
