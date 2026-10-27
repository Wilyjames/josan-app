// R3.3 · Sakra-LN — « Korrigieren & neu hochladen » schrumpfte den Zeitraum
// still auf den Tag der Schicht ; « entfernen » an einem nur mitgedeckten Tag
// meldete « Upload entfernt » und änderte nichts.
import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { sakraZeitraum, sakraZielKey } from "../logic.js";

const MO = new Date(2026, 9, 19);
const abgelehnt = { key: "w|0|0", d: 0, dd: MO, rec: { st: "abgelehnt", zeitraum: { von: "2026-10-19", bis: "2026-10-23" } } };

it("der Vorschlag ist der Zeitraum des vorhandenen Nachweises, nicht nur der Tag", () => {
  expect(sakraZeitraum(abgelehnt, {})).toEqual({ von: "2026-10-19", bis: "2026-10-23" });
  expect(sakraZeitraum({ key: "w|0|1", dd: new Date(2026, 9, 20) }, {})).toEqual({ von: "2026-10-20", bis: "2026-10-20" });
  expect(sakraZeitraum(abgelehnt, { bis: "2026-10-21" })).toEqual({ von: "2026-10-19", bis: "2026-10-21" });
  expect(sakraZeitraum(abgelehnt, { von: "2026-10-24", bis: "2026-10-20" })).toEqual({ von: "2026-10-20", bis: "2026-10-24" });
});

it("ein mitgedeckter Tag wirkt auf die Clé des deckenden Nachweises", () => {
  expect(sakraZielKey({ key: "w|0|2", gedecktVon: "w|0|0" })).toBe("w|0|0");
  expect(sakraZielKey({ key: "w|0|2", gedecktVon: null })).toBe("w|0|2");
});

it("Hook und Ansicht nutzen beide Regeln", () => {
  const hook = readFileSync(new URL("../hooks.js", import.meta.url), "utf8");
  expect(hook).toMatch(/lnRepository\.einreichen\(\{\s*key: sakraZielKey\(eintrag\)/);
  expect(hook).toMatch(/lnRepository\.entfernen\(\{ key: sakraZielKey\(eintrag\), grund \}\)/);
  const ui = readFileSync(new URL("../components/SakraLnBereich.jsx", import.meta.url), "utf8");
  expect(ui).toMatch(/const zeitraumVon = \(e\) => sakraZeitraum\(e, zr\[e\.key\]\);/);
});
