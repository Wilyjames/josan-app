// P031-F6 — double tap sur « Schichten anlegen » : le 1er tap ferme la feuille, le 2e tombait sur
// un onglet de la barre du bas. Attendu : les clics des 400 ms suivants sont avalés.
import { describe, it, expect, vi } from "vitest";
import { block, ausfuehren } from "./_app.js";

const code = block("const spurenAusfuehren=(bogen)=>{if(nurLesen||!bogen)return;", "ohne Uhrzeit angelegt, bitte Uhrzeit und Team eintragen.");

describe("LOT C · P031-F6 — le second tap ne traverse pas la feuille qui se ferme", () => {
  it("après « Schichten anlegen », un clic est avalé pendant 400 ms, puis plus", () => {
    vi.useFakeTimers();
    const hoerer = new Set(); const zu = [];
    const document = { addEventListener: (t, f, c) => { if (t === "click" && c === true) hoerer.add(f); }, removeEventListener: (t, f, c) => { if (t === "click" && c === true) hoerer.delete(f); } };
    const fn = ausfuehren(`${code}\nreturn spurenAusfuehren;`, { nurLesen: false, document, setTimeout, setSpurBogen: (x) => zu.push(x),
      mut: (f) => f({ blocks: [] }), spurenAnlegen: () => ({ woche: { blocks: [] }, zeile: "z1", neu: ["F"] }),
      week: { tag: "KW46-26", blocks: [{ titles: ["Teststelle"] }] }, toast: () => {}, tt: (x) => x, clean: (s) => String(s || "").trim(),
      logEreignis: async () => {}, SPUREN: { F: { kurz: "Früh" } } });
    fn({ bi: 0, da: [], wahl: ["F"] });
    expect(zu).toEqual([null]);
    expect(hoerer.size).toBe(1);
    const ev = { gestoppt: 0, verhindert: 0, stopPropagation() { this.gestoppt++; }, preventDefault() { this.verhindert++; } };
    [...hoerer][0](ev);
    expect(ev).toMatchObject({ gestoppt: 1, verhindert: 1 });
    vi.advanceTimersByTime(401);
    expect(hoerer.size).toBe(0);
    vi.useRealTimers();
  });
});
