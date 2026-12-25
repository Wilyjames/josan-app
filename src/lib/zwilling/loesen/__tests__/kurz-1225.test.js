// Z3 25.12.2026 — an einer Zeile steht ein kurzes Wort. Am Telefon (390) drückte „… den Nachweis anfordern“ den Text der Zeile auf einen Buchstaben je Zeile.
import { it, expect } from "vitest";
import { alleLoesungen, knopfVon } from "../register.js";
const IDS = ["x:1", "ln:2026-12-21:0-3", "ln-woche:2026-12-21:0:Beispiel", "schicht:2026-12-21:0-3", "anfrage:1", "mitarbeiter:m1", "kosten:1", "rechnung:1", "tagesbericht:m1", "projekt:1", "ohne-projekt:Beispiel", "schulung:1", "unfall:1", "abweichung:1", "NK-20261221-01"];
const DING = { name: "Beispiel", leute: ["m1"], namen: ["Erika Beispielfrau"], tag: "2026-12-28" };
it("jede Lösung an einer Zeile hat ein Wort mit höchstens 22 Zeichen", () => {
  const lang = alleLoesungen().filter((l) => l.einzeln || l.nurEinzeln).map((l) => { for (const id of IDS) { const d = { id, ...DING }; if (l.passt && !l.passt(d)) continue; try { return [l.id, knopfVon({ loesung: l, dinge: [d] }).kurz]; } catch { /* ein anderes Ding */ } } return null; }).filter(Boolean).filter(([, k]) => !k || k.length > 22);
  expect(lang).toEqual([]);
});
