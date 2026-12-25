// Z3 25.12.2026 — an einer Zeile steht ein kurzes Wort. Am Telefon (390) drückte „… den Nachweis anfordern“ den Text der Zeile auf einen Buchstaben je Zeile.
import { it, expect } from "vitest";
import { alleLoesungen, knopfVon } from "../register.js";
const DING = { id: "x:1", name: "Beispiel", leute: ["m1"], namen: ["Erika Beispielfrau"], tag: "2026-12-28" };
it("jede Lösung an einer Zeile hat ein Wort mit höchstens 22 Zeichen", () => {
  const lang = alleLoesungen().filter((l) => l.einzeln || l.nurEinzeln).map((l) => [l.id, knopfVon({ loesung: l, dinge: [DING] }).kurz]).filter(([, k]) => !k || k.length > 22);
  expect(lang).toEqual([]);
});
