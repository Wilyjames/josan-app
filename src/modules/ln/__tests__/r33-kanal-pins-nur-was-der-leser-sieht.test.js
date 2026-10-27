// R3.3 · Sakra-Kanal — gepinnte Nachrichten und der « ungelesen »-Zähler
//  lasen den ganzen Speicher. Eine an EINEN Sakra adressierte Nachricht
//  stand, einmal gepinnt, oben im Kanal ALLER ; und jeder zählte als
//  ungelesen, was er nie lesen konnte.
import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { kanalSichtFuerLeser } from "../kanal.js";

const store = { messages: [
  { id: "g", ts: "2026-10-01T08:00", text: "Alle", vonId: "drole:chefin", gepinnt: true, gelesenVon: [] },
  { id: "p", ts: "2026-10-02T08:00", text: "Nur Anna", vonId: "drole:chefin", gepinnt: true,
    an: { id: "ma-anna", name: "Anna Weber" }, gelesenVon: [] },
] };

it("Ben sieht weder die private Nachricht noch ihren Pin, und zählt sie nicht", () => {
  const ben = kanalSichtFuerLeser(store, { michId: "ma-ben", michName: "Ben Kurz" });
  expect(ben.nachrichten.map((m) => m.id)).toEqual(["g"]);
  expect(ben.gepinnt.map((m) => m.id)).toEqual(["g"]);
  expect(ben.bilanz).toEqual({ gesamt: 1, ungelesen: 1 });
});

it("Anna sieht beide", () => {
  const anna = kanalSichtFuerLeser(store, { michId: "ma-anna", michName: "Anna Weber" });
  expect(anna.gepinnt.map((m) => m.id)).toEqual(["p", "g"]);
  expect(anna.bilanz.ungelesen).toBe(2);
});

it("der Hook rechnet Pins und Zähler aus derselben Sicht", () => {
  const src = readFileSync(new URL("../hooks.js", import.meta.url), "utf8");
  const hook = src.slice(src.indexOf("export function useSakraKanal("));
  expect(hook).toMatch(/kanalSichtFuerLeser\(storeQ\.data/);
  expect(hook).not.toMatch(/gepinnteNachrichten\(storeQ\.data\)|kanalBilanz\(storeQ\.data/);
});
