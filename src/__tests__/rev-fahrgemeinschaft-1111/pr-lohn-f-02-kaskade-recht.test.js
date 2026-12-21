// PR-lohn-f-02 — repris du banc rouge de m2/p-lohn-f-1111 @4c42f7759b, assertions inchangées, plus le comportement (frage) ; VERT après kaskadeRefus.js.
// Banc joué (Playwright, monde de banc) : le constat s'écrit (state:durchfuehrung, akteur P-Rolle-Lohn) ; la conséquence
// Fahrgemeinschaft (`fahrerAusfall`, durchfuehrung/repository.js:99-104) est REFUSÉE : console « [durchfuehrung] Fahrgemeinschaft
// Error: Keine Berechtigung: Rolle „Lohnbuchhaltung“ darf im Bereich „Fahrgemeinschaften“ nicht schreiben » — et l'écran ne dit
// rien (`fgKaskadeRefusMelden`, fahrgemeinschaft/kaskadeRefus.js:24, ne parle que pour `monatUnlesbar`).
// Le banc juge la cohérence des deux droits : qui peut constater une absence doit voir la conséquence passer, ou être prévenu.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { darfSchreiben } from "../../lib/roles.js";

const KASKADE = fs.readFileSync(path.join(process.cwd(), "src/modules/fahrgemeinschaft/kaskadeRefus.js"), "utf8");

describe("PR-lohn-f-02 — la cascade Fahrgemeinschaft d'un constat posé par la paie", () => {
  it("témoin vert : la Lohnbuchhaltung a le droit de constater (durchfuehrung)", () => {
    expect(darfSchreiben("durchfuehrung", "lohn")).toBe(true);
  });
  it("témoin vert : l'Einsatzleitung a les deux droits", () => {
    expect(darfSchreiben("durchfuehrung", "einsatzleiter") && darfSchreiben("fahrgemeinschaft", "einsatzleiter")).toBe(true);
  });
  it("un profil qui constate sans droit Fahrgemeinschaft est PRÉVENU que le trajet n'a pas suivi", () => {
    const sansFg = ["lohn", "teamleiter", "lnb"].filter((r) => darfSchreiben("durchfuehrung", r) && !darfSchreiben("fahrgemeinschaft", r));
    expect(sansFg.length).toBeGreaterThan(0);   // le cas existe
    // la porte ne parle aujourd'hui que pour un mois illisible : un refus de droit reste muet
    expect(/if \(!e \|\| !e\.monatUnlesbar/.test(KASKADE)).toBe(false);   // ROUGE
  });
});

describe("PR-lohn-f-02 — la boîte parle pour un refus de droit, une fois", () => {
  it("refus de droit → une question « Fahrgemeinschaft nicht angepasst » ; mois clos bien lu → muet", async () => {
    const { vi } = await import("vitest");
    vi.resetModules();
    const gefragt = [];
    vi.doMock("../../lib/frage.js", () => ({ frage: (q) => { gefragt.push(q); return Promise.resolve({ ok: true }); } }));
    const { fgKaskadeRefusMelden, FG_KASKADE_TITEL } = await import("../../modules/fahrgemeinschaft/kaskadeRefus.js");
    const e = new Error("Keine Berechtigung: Rolle „Lohnbuchhaltung“ darf im Bereich „Fahrgemeinschaften“ nicht schreiben");
    fgKaskadeRefusMelden(e); fgKaskadeRefusMelden(e);
    fgKaskadeRefusMelden(new Error("Monat 2026-10 ist geschlossen — Fahrt ändern nicht mehr möglich"));
    expect(gefragt).toHaveLength(1);
    expect(gefragt[0]).toMatchObject({ titel: FG_KASKADE_TITEL, gefahr: false });
    expect(gefragt[0].text).toMatch(/dein Profil darf Fahrgemeinschaften nicht ändern/);
    vi.doUnmock("../../lib/frage.js");
  });
});
