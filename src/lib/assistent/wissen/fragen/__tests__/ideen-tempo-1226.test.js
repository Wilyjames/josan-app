// Z2 26.12.2026 — die schnelle Suche der Ideen gibt genau dasselbe wie die alte (hier als Vergleich abgeschrieben), Reihenfolge und Gewicht eingeschlossen.
import { expect, it } from "vitest";
import { ideen, teile } from "../erkennen.js"; import { BEGRIFFE } from "../begriffe.js"; import { fastGleich } from "../../../grammatik.js"; import { ALLE_FRAGEN } from "../index.js"; import { FRAGEN_GESAGT, ORDRES_GESAGT } from "../../../../ki/saetze1224.gen.js"; import { vorratFuer, istBekannt, beispieleFuer } from "../../../../ki/beispiele1224.js";
const FERTIG = Object.entries(BEGRIFFE).map(([id, roh]) => [id, roh.split(/\s+/).filter(Boolean).map((w) => ({ genau: w.startsWith("="), kern: teile(w.replace(/^=/, "").replace(/_/g, " ")) })).filter((x) => x.kern.length)]);
const trifft = (wort, stamm, genau, streng) => wort === stamm || (!genau && ((stamm.length >= 3 && wort.startsWith(stamm)) || (!streng && stamm.length >= 7 && fastGleich(wort, stamm)) || (!streng && stamm.length >= 6 && wort.indexOf(stamm) >= 3)));
const folge = (worte, { genau, kern }, streng) => { for (let i = 0; i + kern.length <= worte.length; i++) if (kern.every((k, j) => (j === kern.length - 1 ? trifft(worte[i + j], k, genau, streng) : worte[i + j] === k))) return kern.join("").length; return 0; };
const alt = (worte, streng) => { const m = new Map(); for (const [id, formen] of FERTIG) { let best = 0; for (const f of formen) best = Math.max(best, folge(worte, f, streng)); if (best) m.set(id, best); } return [...m]; };
it("gleich, Satz für Satz, streng und nicht streng, auch beim zweiten Mal", () => {
  const alle = [...ALLE_FRAGEN.map((e) => e.satz), ...FRAGEN_GESAGT.map((x) => x[1]), ...ORDRES_GESAGT.map((x) => x[1])], schritt = Math.max(1, Math.floor(alle.length / 700)), saetze = [...alle.filter((_, i) => i % schritt === 0), "", "Wo", "Leistngsnachweis feelt gestrn", "Korrekturmassnahme"];
  expect(saetze.length).toBeGreaterThan(500);
  for (const s of saetze) for (const streng of [false, true]) { const w = teile(s), a = alt(w, streng); expect([...ideen(w, { streng })], s).toEqual(a); expect([...ideen(w, { streng })], s).toEqual(a); }
}, 120000);
it("der Vorrat rechnet Ideen erst beim Vergleichen, und dann gleich", () => {
  const k = { drole: "qm", person: {} }, x = vorratFuer(k).liste[3], offen = () => !!Object.getOwnPropertyDescriptor(x, "ideen").get;
  expect(istBekannt(x.satz, k)).toBe(true); expect(offen()).toBe(true); expect(beispieleFuer("Welche Rechnungen sind offen?", k).length).toBeGreaterThan(5); expect(offen()).toBe(false); expect([...x.ideen]).toEqual(alt(teile(x.satz), false).map(([id]) => id));
});
