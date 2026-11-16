// ============================================================
//  r35 M2 (27.10.2026, Écran-Tester) — DER KASTEN SAGT DEN LAGERSTAND
//  SCHON BEIM PLANEN. Gemessen : der Plan schlug « FA Normal × 2 » vor,
//  obwohl das Lager 0 hatte ; der Kasten zeigte nur « FEHLT 2 », gesehen hat
//  es allein die Materialverwaltung. Jetzt : Warnung « Lager: 0 — nicht
//  verfügbar » (bzw. « Lager: 1 — fehlt 1 ») am Vorschlag UND an der
//  Kasten-Zeile — ohne zu blockieren (Übernehmen / Planen bleibt möglich).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { lagerHinweis, lagerHinweisText, artikelStand } from "../logic.js";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

describe("r35 M2 · Lager im Plan", () => {
  it("Lager 0, Bedarf 2 : « Lager: 0 — nicht verfügbar »", () => {
    expect(lagerHinweisText(lagerHinweis(0, 2))).toBe("Lager: 0 — nicht verfügbar");
    expect(lagerHinweisText(lagerHinweis(-1, 2))).toBe("Lager: 0 — nicht verfügbar");
  });

  it("Lager 1, Bedarf 2 : « Lager: 1 — fehlt 1 » ; genug oder unbekannt : nichts", () => {
    expect(lagerHinweisText(lagerHinweis(1, 2))).toBe("Lager: 1 — fehlt 1");
    expect(lagerHinweis(2, 2)).toBeNull();
    expect(lagerHinweis(5, 0)).toBeNull();
    expect(lagerHinweis(undefined, 2)).toBeNull();
    expect(lagerHinweis(0, "")).toBeNull();
  });

  it("der Stand kommt vom Modul : Bestand 2, beide draußen → Lager 0 → Warnung", () => {
    const art = { id: "std-fa-normal", name: "FA Normal", bestand: 2 };
    const bew = [{ id: "b1", artikelId: "std-fa-normal", typ: "ausgabe", menge: 2, baustelle: "Nord", ts: "2026-10-26T07:00:00Z" }];
    const st = artikelStand(art, bew);
    expect(st.imLager).toBe(0);
    expect(lagerHinweisText(lagerHinweis(st.imLager, 2))).toBe("Lager: 0 — nicht verfügbar");
  });

  it("der Schirm : der Vorschlag und die Kasten-Zeile zeigen die Warnung, keine Sperre", () => {
    // Vorschlag (« Bedarf aus der Historie ») : der Hinweis steht neben « n× Name », « übernehmen » bleibt.
    expect(APP).toMatch(/<b>\{`\$\{v\.menge\}×`\}<\/b> \{v\.name\}<\/span>\{\(\(\)=>\{const a=[^\n]*<LagerWarnung lager=\{artikelStand\(a,mat\.bewegungen\)\.imLager\} menge=\{v\.menge\} anker="mat\.vorschlag\.lager"\/>/);
    // Kasten-Zeile : statt « fehlt n » der Lagerstand, gelb (Warnung), nicht rot.
    expect(APP).toContain("{art&&st&&<LagerWarnung lager={st.imLager} menge={mg}/>}");
    expect(APP).not.toContain('{art&&mg>0&&st&&mg>st.imLager&&<span className="wchip red">{tt("fehlt")}');
    const W = readFileSync(new URL("../components/LagerWarnung.jsx", import.meta.url), "utf8");
    expect(W).toContain('className="wchip amber" data-anker={anker}');
    expect(W).toContain("lagerHinweisText(h, tt)");
  });

  it("die Pastille rendert den Text (und nichts, wenn das Lager reicht)", async () => {
    const { createElement } = await import("react");
    const { renderToStaticMarkup } = await import("react-dom/server");
    const LagerWarnung = (await import("../components/LagerWarnung.jsx")).default;
    expect(renderToStaticMarkup(createElement(LagerWarnung, { lager: 0, menge: 2 }))).toContain("Lager: 0 — nicht verfügbar");
    expect(renderToStaticMarkup(createElement(LagerWarnung, { lager: 3, menge: 2 }))).toBe("");
  });
});
