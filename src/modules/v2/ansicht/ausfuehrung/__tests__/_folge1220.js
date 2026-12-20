// Aide du banc dossier-folge-1220 : dossiers inventés (banc seulement) et l'écran rendu ; la référence « avant » = le rendu CALCULÉ À L'EXÉCUTION clé absente.
import { createElement } from "react";
import { zeichnen, abbauen, ruhe } from "../../../../einsatzsteuerung/__tests__/mod-1111-mini.js";
const basis = { objekt: "Baustelle B-7", phase: "entschieden", gewaehlt: "var-a", mandat: { ziel: "Schicht B besetzt" },
  optionen: [{ id: "var-a", name: "Erinnern" }], entschieden_am: "2026-12-18T20:05:00Z", diagnose: { quellen: { wochenplan: "gelesen" }, fehlendeLesung: [] } };
export const D_AUS = { ...basis, id: "ent-0000000000000001", effekt: "wartet_ja", verlauf: [{ nach: "gespeichert" }],
  auftrag: { id: "a1", geste: "erinnerung.senden", status: "ausgefuehrt", ausgefuehrt_am: "2026-12-18T21:30:00Z", rueckgaengig_am: null } };
export const D_RUECK = { ...basis, id: "ent-0000000000000002", effekt: "wartet_ja", verlauf: [],
  auftrag: { id: "a2", geste: "erinnerung.senden", status: "rueckgaengig", ausgefuehrt_am: "2026-12-18T21:30:00Z", rueckgaengig_am: "2026-12-19T08:00:00Z" } };
export const D_FEHLER = { ...basis, id: "ent-0000000000000003", effekt: "wartet_ja", auftrag: { id: "a3", geste: "x", status: "fehler", ausgefuehrt_am: null } };
export const D_WARTET = { ...basis, id: "ent-0000000000000004", effekt: "wartet_ja", auftrag: { id: "a4", geste: "x", status: "wartet_ja", ausgefuehrt_am: null } };
export const D_OFFEN = { ...basis, id: "ent-0000000000000005", phase: "gespeichert", gewaehlt: null };
export const ALLE = [D_AUS, D_RUECK, D_FEHLER, D_WARTET, D_OFFEN];
export const MESSUNG = { entscheidung_id: D_AUS.id, ergebnis: "weniger Ausfälle", population: "Schicht B", referenzzeit: "KW 51", quelle: "Wochenplan" };
export const GESTE = { id: "erinnerung.senden", text: "Erinnerung senden", rueckgaengig: async () => ({}) };

/** Rend le texte de l'écran ; `aufrufe` listet tout appel de service (lecture ou écriture). `messungen` : lecture des mesures (fonction ou valeur). */
export async function szene(Ecran, karte, { messungen = [MESSUNG] } = {}) {
  const aufrufe = [];
  const dienste = {
    rpc: async (name, args) => { aufrufe.push(name); if (name === "zwilling_entscheidungen_lesen") return ALLE; if (name === "zwilling_entscheidung_messungen_lesen") return typeof messungen === "function" ? messungen() : messungen; return []; },
    gesteVon: () => GESTE,
    ja: async () => { aufrufe.push("ja"); return {}; }, nein: async () => { aufrufe.push("nein"); return {}; }, rueckgaengig: async () => { aufrufe.push("rueckgaengig"); return {}; },
    auftragLesen: async () => { aufrufe.push("auftragLesen"); return null; },
  };
  const el = createElement(Ecran, { dienste, karte, adresse: "" });
  let r = zeichnen(el); await ruhe(); await ruhe(); r = zeichnen(el);
  const text = r.allesText(); abbauen();
  return { text, aufrufe };
}
