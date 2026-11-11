// AUDIT-1111 Flotte — Fahrgemeinschaft G-04 (voir docs/AUDIT-1111/flotte.md). Cas inventés. Rouge sur la prod 32i.
import { it, expect } from "vitest";
import { fgAnalyse } from "../../modules/fahrgemeinschaft/logic.js";
const D = { "A|Z": 50, "A|B": 20, "B|Z": 50 };
const dist = (a, b) => (a === b ? 0 : D[a + "|" + b] ?? D[b + "|" + a] ?? null);
const eingabe = (regeln) => ({
  datum: "2026-11-16", baustelle: "Bau X", baustellenAdr: "Z",
  eintraege: [{ name: "Anton", von: "07:00" }, { name: "Bruno", von: "07:00" }],
  mitarbeiter: [{ id: "ma-a", name: "Anton", start: "A" }, { id: "ma-b", name: "Bruno", start: "B" }],
  fuehrerscheine: { "ma-a": { nummer: "X1", privatAuto: true } },
  regeln, dist,
});
it("Umweg-Grenze 30 km (seule réglable à l'écran) : un détour de 20 km doit passer", () => {
  const r = fgAnalyse(eingabe({ umwegMaxKm: 30 }));
  console.log("vorschlaege", r.vorschlaege.length, "alleine", r.alleine.map((p) => p.name + ":" + p.grund));
  expect(r.vorschlaege.length).toBe(1);
});
it("contrôle : avec umwegMaxMin (non réglable à l'écran) relevé, le même détour passe", () => {
  const r = fgAnalyse(eingabe({ umwegMaxKm: 30, umwegMaxMin: 40 }));
  console.log("CTRL", JSON.stringify({ n: r.vorschlaege.length, alleine: r.alleine.map((p) => p.grund) }));
  expect(r.vorschlaege.length).toBe(1);
});
it("trace", () => { const r = fgAnalyse(eingabe({ umwegMaxKm: 30 })); console.log("TRACE", JSON.stringify(r.alleine.map((p) => p.name + ":" + p.grund))); });
