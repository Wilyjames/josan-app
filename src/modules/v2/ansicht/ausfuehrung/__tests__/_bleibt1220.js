// Aide du banc ausfuehrung-bleibt-1220 : deux dossiers inventés (banc seulement) et la scène rendue par l'écran.
import { createElement } from "react";
import { zeichnen, abbauen, ruhe } from "../../../../einsatzsteuerung/__tests__/mod-1111-mini.js";
const basis = { objekt: "Baustelle B-7", phase: "entschieden", gewaehlt: "var-a", effekt: "wartet_ja", mandat: { ziel: "Schicht B besetzt" },
  optionen: [{ id: "var-a", name: "Erinnern" }], entschieden_am: "2026-12-18T20:05:00Z", diagnose: { quellen: { wochenplan: "gelesen" }, fehlendeLesung: [] } };
export const D_AUSGEFUEHRT = { ...basis, id: "ent-0000000000000001", verlauf: [{ nach: "gespeichert" }, { nach: "entschieden" }, { nach: "ausgefuehrt" }],
  auftrag: { id: "a1", geste: "erinnerung.senden", status: "ausgefuehrt", ausgefuehrt_am: "2026-12-18T21:30:00Z", rueckgaengig_am: null } };
export const D_RUECK = { ...basis, id: "ent-0000000000000002", verlauf: [{ nach: "gespeichert" }],
  auftrag: { id: "a2", geste: "erinnerung.senden", status: "rueckgaengig", ausgefuehrt_am: "2026-12-18T21:30:00Z", rueckgaengig_am: "2026-12-19T08:00:00Z" } };
export const D_OHNE_VERLAUF = { ...basis, id: "ent-0000000000000003", auftrag: { id: "a3", geste: "x", status: "rueckgaengig", ausgefuehrt_am: null, rueckgaengig_am: null } };
export const GESTE = { id: "erinnerung.senden", text: "Erinnerung senden", rueckgaengig: async () => ({}) };
/** La scène : écran avec D_AUSGEFUEHRT + D_RUECK ; « Rückgängig … » cliqué (la confirmation s'ouvre) ; le texte tout entier. */
export async function szene(V2Ausfuehrung, karte) {
  const dienste = { rpc: async () => [D_AUSGEFUEHRT, D_RUECK], gesteVon: () => GESTE, ja: async () => ({}), nein: async () => ({}), rueckgaengig: async () => ({}), auftragLesen: async () => null };
  const el = createElement(V2Ausfuehrung, { dienste, karte, adresse: "" });
  let r = zeichnen(el); await ruhe(); await ruhe(); r = zeichnen(el);
  const vor = r.allesText();
  await r.finde((k) => k.tag === "button" && r.text(k) === "Rückgängig …")[0].props.onClick(); await ruhe(); r = zeichnen(el);
  const nach = r.allesText(); abbauen();
  return { vor, nach };
}
