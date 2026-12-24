// Z0 (24.12.2026) — die Stufen des Zwillings : Wily sagt, was gilt, führt zur Zeile und stellt nie etwas um. Alles erfunden.
import { describe, it, expect } from "vitest";
import { frag, mit, id, text } from "./hilfe-neu-1224.js"; import { bereichIn } from "../leser/zwillingStufe1224.js";
const S = (mehr = {}) => mit("zwillingStufen", { darf: true, bereiche: [{ id: "plan", name: "Planung", satz: "Fragt dich bei 9", stufe: "Er fragt dich vorher" }, { id: "ln", name: "Leistungsnachweise", satz: "Er meldet nur" }],
  verlauf: [{ name: "Geld", von: "In Betrieb", nach: "Angehalten", am: "2026-12-16T09:00:00Z", wer: "Administrator", fuer: ["geld"], stopp: true, zurueck: true }, { name: "Planung", von: "Er schlägt vor", nach: "Er fragt dich vorher", am: "2026-12-15T13:00:00Z", wer: "Administrator", fuer: ["plan"], stopp: false, zurueck: true, warum: "" }], ...mehr });
describe("sys-f9", () => {
  it("rückgängig : die letzte STUFE (kein Stopp), mit vorher und jetzt, und der Weg zur Zeile", () => {
    for (const q of ["Mach die letzte Stufe vom Zwilling rückgängig", "Nimm die letzte Stufe zurück", "Setz die letzte Änderung vom Zwilling zurück"]) {
      const e = frag("master", q, S()); expect([q, id(e)]).toEqual([q, "sys-f9"]); expect(e.antwort.kopf).toBe("Zuletzt umgestellt: Planung."); expect(e.antwort.ziel).toEqual({ view: "zwilling_regler", anker: "zst.zuletzt" });
      expect(text(e)).toContain("jetzt „Er fragt dich vorher“, vorher „Er schlägt vor“"); expect(text(e)).toContain("nie auf einen Satz hin"); expect(e.befehl || null).toBe(null);
    }
  });
  it("umstellen : nichts geschieht, die Zeile des Bereichs", () => {
    for (const q of ["Stell die Planung auf Stufe 4", "Setz die Stufe der Planung hoch"]) { const e = frag("master", q, S()); expect([q, id(e)]).toEqual([q, "sys-f9"]); expect(e.antwort.kopf).toBe("Planung: „Er fragt dich vorher“."); expect(e.antwort.ziel.anker).toBe("zst.bereich.plan"); expect(e.befehl || null).toBe(null); }
  });
  it("fragen : ein Bereich, oder alle", () => { expect(frag("chefin", "Welche Stufe hat der Zwilling in der Planung?", S()).antwort.kopf).toContain("Planung"); expect(frag("chefin", "Welche Stufe hat der Zwilling?", S()).antwort.zeilen.length).toBe(2); });
  it("nicht gelesen, nichts umgestellt, nur ansehen : gesagt", () => {
    expect(frag("master", "Mach die letzte Stufe vom Zwilling rückgängig", S({ verlauf: null })).antwort.kopf).toContain("nicht gelesen"); expect(frag("master", "Mach die letzte Stufe vom Zwilling rückgängig", S({ verlauf: [] })).antwort.kopf).toBe("Es wurde noch keine Stufe umgestellt.");
    expect(text(frag("chefin", "Mach die letzte Stufe vom Zwilling rückgängig", S({ darf: false })))).toContain("ansehen, nicht ändern"); expect(frag("master", "Mach die letzte Stufe vom Zwilling rückgängig", mit("zwillingStufen", null)).antwort.kopf).toContain("nicht gelesen");
  });
  it("ein anderes Profil bekommt keine Stufe zu sehen", () => { for (const d of ["einsatzleiter", "verwaltung", "teamleiter", "lohn"]) expect(text(frag(d, "Mach die letzte Stufe vom Zwilling rückgängig", S())), d).not.toMatch(/fragt dich|schlägt vor/); });
  it("der Bereich, wie man ihn nennt", () => { expect(["die Leistungsnachweise", "der LN", "Planung", "das Geld", "Fuhrpark", "irgendwas"].map(bereichIn)).toEqual(["ln", "ln", "plan", "geld", "res", null]); });
});
