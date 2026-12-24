// ROUGE VOULU : même semaine, deux écrans, deux nombres sous le même mot — la Lage dit « 0/7 bestätigt » (des SCHICHTEN), le Wochenplan « ✓ 0/5 bestätigt » (des PERSONNES) — à verdir par la correction dans src/lib/smart/startTag.js (l.122, le mot du compteur nomme son unité)
//
// PARCOURS 051 (11.11.2026) · profil Lohnbuchhaltung. Mesuré (build local, monde de banc,
// KW 46) : Lage › « Bestätigungen nachfassen · 5 Leute · KW 46 · 0/7 bestätigt » ; Wochenplan
// › pastille « ✓ 0/5 bestätigt · 0:00 h » (App.jsx:11148, wochenBilanz = hommes entièrement
// verts / hommes planifiés). Le dénominateur de la Lage (dispoBestaetigung.gesamt) compte les
// Schichten. Les deux nombres sont justes, mais rien ne dit lequel compte quoi : la
// Lohnbuchhaltung lit deux vérités pour la même semaine. App.jsx étant sous invariant, la
// correction sûre est le mot de la Lage : « Schichten bestätigt ».
import { describe, it, expect } from "vitest";
import { dispoBestaetigung, dispoErledigen } from "../../lib/smart/startTag.js";
import { wochenBilanz } from "../../modules/bestaetigung/logic.js";

const woche = () => {
  const days = Array.from({ length: 7 }, (_, d) => (d < 3 ? { uhrzeit: "07:00-15:00", kunde: "K", anr: "A-1", status: "" } : { uhrzeit: "", kunde: "", anr: "", status: "" }));
  const titles = Array.from({ length: 7 }, (_, d) => (d < 3 ? "BS-P051" : ""));
  const zelle = (n) => ({ gemeldet: n, abgerechnet: "", funktion: "100 SI" });
  const leer = { gemeldet: "", abgerechnet: "", funktion: "" };
  return { tag: "09.11-15.11.26", monday: "2026-11-09T00:00:00.000Z", blocks: [{ titles, days, pers: [
    { perDay: Array.from({ length: 7 }, (_, d) => (d < 3 ? zelle("P051 Eins") : leer)) },   // 3 Schichten
    { perDay: Array.from({ length: 7 }, (_, d) => (d === 0 ? zelle("P051 Zwei") : leer)) }, // 1 Schicht
  ] }] };
};

describe("PARCOURS 051 · « bestätigt » — un compteur nomme ce qu'il compte", () => {
  it("les deux écrans comptent bien deux unités différentes (le constat)", () => {
    const w = woche();
    const wp = wochenBilanz(w, new Map());
    const b = dispoBestaetigung({ zeilen: [{ wartend: 3 }, { wartend: 1 }], offeneRueck: [] }, w);
    expect(wp.gesamt).toBe(2);   // Wochenplan : 2 personnes
    expect(b.gesamt).toBe(4);    // Lage : 4 Schichten
  });
  it("le compteur de la Lage dit « Schichten », sinon il contredit le Wochenplan", () => {
    const w = woche();
    const b = dispoBestaetigung({ zeilen: [{ wartend: 3 }, { wartend: 1 }], offeneRueck: [] }, w);
    const zeile = dispoErledigen({ bestaetigung: b }).find((z) => z.id === "bestaetigung");
    expect(zeile.meter).toEqual(expect.objectContaining({ wert: 0, von: 4 }));
    expect(zeile.meter.wort).toMatch(/Schicht/);
  });
  it("eine Schicht ohne Ja, die niemand nachfassen muss (abwesend), zählt nicht als bestätigt : dieselbe Zahl wie Kette und Wochenplan (JUMEAU-1, 24.12.)", () => {
    const w = { ...woche(), abwesendGedeckt: { "0|0|0": true, "0|1|0": true } };
    const b = dispoBestaetigung({ zeilen: [{ wartend: 1 }], offeneRueck: [] }, w);
    expect([b.gesamt, b.schichten, b.bestaetigt]).toEqual([4, 1, 2]);
  });
  it("dieselbe Zahl, wenn die Woche die Marke der Kette nicht trägt : die Abwesenheit kommt aus den Anträgen (JUMEAU-1, 24.12., 21:40)", () => {
    const w = woche(), krank = new Set(["0|0|0", "0|1|0"]), abwesend = (e) => krank.has(`${e.block}|${e.tag}|${e.pi}`);
    expect(dispoBestaetigung({ zeilen: [{ wartend: 1 }], offeneRueck: [], abwesend }, w).bestaetigt).toBe(2);
    expect(dispoBestaetigung({ zeilen: [{ wartend: 1 }], offeneRueck: [], abwesend: null }, w).bestaetigt).toBe(3);
  });
});
