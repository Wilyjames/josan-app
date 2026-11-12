// P031-F6 — double tap sur « Schichten anlegen » : le 1er tap fermait la feuille aussitôt, le 2e tombait sur
// un onglet de la barre du bas. Attendu : la feuille reste 350 ms et reçoit le 2e tap, qui ne crée rien.
// (Sans écouteur global de clic : le banc v10.ladewache ⑦ les compte, un nouveau venu exige une revérification.)
import { describe, it, expect, vi } from "vitest";
import { block, ausfuehren } from "./_app.js";

const code = block("const spurenAusfuehren=(bogen)=>{if(nurLesen||!bogen", "ohne Uhrzeit angelegt, bitte Uhrzeit und Team eintragen.");

describe("LOT C · P031-F6 — le second tap ne traverse pas la feuille qui se ferme", () => {
  it("la feuille se ferme après 350 ms ; le 2e tap sur le même bouton ne crée pas une seconde fois", () => {
    vi.useFakeTimers();
    const zu = []; let angelegt = 0; const toasts = [];
    const fn = ausfuehren(`${code}\nreturn spurenAusfuehren;`, { nurLesen: false, setTimeout, setSpurBogen: (x) => zu.push(x),
      mut: (f) => f({ blocks: [] }), spurenAnlegen: () => { angelegt++; return { woche: { blocks: [] }, zeile: "z1", neu: ["F"] }; },
      week: { tag: "KW46-26", blocks: [{ titles: ["Teststelle"] }] }, toast: (t) => toasts.push(t), tt: (x) => x, clean: (s) => String(s || "").trim(),
      logEreignis: async () => {}, SPUREN: { F: { kurz: "Früh" } } });
    const bogen = { bi: 0, da: [], wahl: ["F"] };
    fn(bogen);
    expect(angelegt).toBe(1);
    expect(zu).toEqual([]);            // la feuille est encore là : elle reçoit le 2e tap
    fn(bogen);                          // le 2e tap du double tap
    expect(angelegt).toBe(1);
    expect(toasts).toHaveLength(1);
    vi.advanceTimersByTime(351);
    expect(zu).toEqual([null]);
    vi.useRealTimers();
  });
});
