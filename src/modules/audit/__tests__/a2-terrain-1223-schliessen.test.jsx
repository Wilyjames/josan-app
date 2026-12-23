// A2-TERRAIN · 23.12.2026 — lot 7 : « Dossier schließen » ne demande plus une Ausnahme que la porte refuse toujours. Données inventées.
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { GestenPanel } from "../components/NkRegister.jsx";
const n = (x = {}) => ({ id: "nk-1", titel: "Probe (erfunden)", erklaerungen: [], massnahmen: [], ...x });
const bild = (nk) => renderToStaticMarkup(h(GestenPanel, { geste: "schliessen", n: nk, busy: false, mitarbeiter: [], onAbbrechen: () => {}, onPorte: () => {} }));
const wirkt = { wirksamkeit: { wirksam: true, am: "2026-12-20T10:00:00.000Z" }, massnahmen: [{ id: "m", gemeldetAm: "2026-12-19T10:00:00.000Z" }] };
const senden = (t) => /<button[^>]*data-anker="nk.panel.senden"[^>]*>/.exec(t)[0];
describe("Dossier schließen", () => {
  it("ohne bestätigte Wirksamkeit : es steht da, kein Feld, kein Senden", () => {
    for (const x of [{}, { wirksamkeit: { wirksam: false, am: "2026-12-20T10:00:00.000Z" } }]) {
      const t = bild(n(x)); expect(t).toContain("Erst muss geprüft und bestätigt sein"); expect(t).not.toContain("<textarea"); expect(senden(t)).toContain("disabled");
    }
  });
  it("Wirksamkeit bestätigt, ein Schritt fehlt : die begründete Ausnahme wie bisher", () => {
    const t = bild(n(wirkt)); expect(t).toContain("Begründung der Ausnahme"); expect(t).not.toContain("Erst muss geprüft"); expect(senden(t)).toContain("disabled");
  });
});
