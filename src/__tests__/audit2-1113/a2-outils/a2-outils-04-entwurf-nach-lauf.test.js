// ============================================================
//  AUDIT2-1113 · A2-outils-04 · moyenne (sous `josan.handeln` = ein).
//  Josan-Assistent, « Ja, ausführen » : la ligne « Entwurf: … » du livre des
//  ordres passait à ERLEDIGT même quand le lauf avait échoué (porte refusée,
//  ArbZG, destinataire inconnu). Rouge sur ee18 (pas de solde selon le lauf,
//  AssistentFrage soldait « true » en dur) ; vert quand la ligne suit le lauf.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import * as H from "../../../modules/assistent/handeln.js";
import { auftraegeLesen, STAND, STUFE, auftragNeu, auftragMerken } from "../../../lib/assistent/auftraege.js";

function speicher() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}
function brouillon(sp) {
  const e = auftragNeu({ titel: "Entwurf: Plan schreiben", stufe: STUFE.VORBEREITEN, person: "Büro Test", frage: "plan", zeit: "2026-11-13T08:00:00.000Z" });
  expect(auftragMerken(sp, e)).toBeTruthy();
  return e.id;
}

describe("A2-outils-04 · le brouillon prend l'état réel du lauf", () => {
  it("lauf refusé → GESCHEITERT avec son motif, jamais ERLEDIGT", () => {
    expect(typeof H.entwurfNachLauf, "aucun solde selon le lauf").toBe("function");
    const sp = speicher(); const id = brouillon(sp);
    H.entwurfNachLauf(sp, id, { ok: false, refus: { text: "Keine Berechtigung." } });
    const z = auftraegeLesen(sp).find((a) => a.id === id);
    expect(z.stand).toBe(STAND.GESCHEITERT);
    expect(z.grund).toBe("Keine Berechtigung.");
  });
  it("lauf réussi → ERLEDIGT", () => {
    const sp = speicher(); const id = brouillon(sp);
    H.entwurfNachLauf(sp, id, { ok: true });
    expect(auftraegeLesen(sp).find((a) => a.id === id).stand).toBe(STAND.ERLEDIGT);
  });
  it("l'écran ne solde plus le brouillon « true » en dur après le Ja", () => {
    const src = fs.readFileSync(new URL("../../../modules/assistent/components/AssistentFrage.jsx", import.meta.url), "utf8");
    expect(src).not.toMatch(/entwurfSchliessen\(sp, x\.entwurfId, true\)/);
  });
});
