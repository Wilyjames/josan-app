// V2 · L0 (R-A) — unités, sources, fenêtres, états de lecture ; pureté du dossier l0. TZ=UTC et Europe/Berlin.
import { describe, it, expect } from "vitest";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { readdirSync } from "node:fs";
import { messwert, messText, summe, anteil, quelle, quellenFuerVerdikt, fenster, gleicheBasis, abweichungen, L0_SCHLUESSEL } from "../messung.js";
import { verdikt } from "../../kern/verdikt.js";
import { segment } from "../../kern/zeit.js";
import { reinheit } from "../../kern/__tests__/reinheit.js";

const L0 = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const V2 = resolve(L0, "..");

describe("L0 · Einheiten und Messwerte", () => {
  it("ein fehlender Wert ist „nicht gemessen“, nie 0 ; eine gemessene Null bleibt 0", () => {
    expect(messText(messwert({ wert: null, einheit: "€" }))).toBe("nicht gemessen");
    expect(messwert({ wert: "", einheit: "Std." }).art).toBe("nicht_gemessen");
    expect(messText(messwert({ wert: 0, einheit: "€" }))).toBe("0 €");
    expect(messText(messwert({ wert: 7.5, einheit: "Std.", art: "geschaetzt" }))).toBe("≈ 7,5 Std.");
    expect(() => messwert({ wert: 1 })).toThrow();
  });
  it("R54 : sieben Belege ohne Betrag → Gesamt offen ; dann eine echte Null und ein bekannter Preis", () => {
    const sieben = Array.from({ length: 7 }, () => messwert({ wert: null, einheit: "€" }));
    expect(summe(sieben)).toMatchObject({ zustand: "nicht_gemessen", summe: null, fehlen: 7, text: "nicht gemessen · 7 Werte fehlen" });
    const r = summe([...sieben, messwert({ wert: 0, einheit: "€" }), messwert({ wert: 42.5, einheit: "€" })]);
    expect(r).toMatchObject({ zustand: "teilweise", summe: 42.5, bekannt: 2, fehlen: 7, nullen: 1 });
    expect(r.text).toBe("Gesamt offen · 7 Werte fehlen · bekannt: 42,5 €");
  });
  it("verschiedene Einheiten werden nie addiert", () => {
    expect(summe([messwert({ wert: 8, einheit: "Std." }), messwert({ wert: 1, einheit: "Pauschale" })]).zustand).toBe("nicht_vergleichbar");
  });
  it("Anteil : Nenner 0 → „ohne Bezug“ nur wenn kein Bedarf festgestellt ist, sonst „nicht gemessen“ ; R51 75,4 %", () => {
    const h = (w) => messwert({ wert: w, einheit: "Std." });
    expect(anteil(h(211.5), h(280.5)).text).toBe("75,4 %");
    expect(anteil(h(0), h(0), { bedarfFestgestellt: true }).zustand).toBe("ohne_bezug");
    expect(anteil(h(0), h(0)).zustand).toBe("nicht_gemessen");
    expect(anteil(h(null), h(280.5)).text).toBe("nicht gemessen");
  });
  it("R55 : 100 Std. Prognose gegen 96, 90, 82 → −4, −10, −18, getrennt, nie summiert", () => {
    const h = (w) => messwert({ wert: w, einheit: "Std." });
    const a = abweichungen(h(100), [{ name: "Plan", wert: h(96) }, { name: "Durchgeführt", wert: h(90) }, { name: "LN akzeptiert", wert: h(82) }, { name: "Plan nächste Woche", wert: h(null) }]);
    expect(a.map((x) => x.text)).toEqual(["Plan: −4 Std.", "Durchgeführt: −10 Std.", "LN akzeptiert: −18 Std.", "Plan nächste Woche: nicht gemessen"]);
    expect(Object.keys(a)).not.toContain("summe");
  });
});

describe("L0 · Quellen und Fenster", () => {
  it("jeder Zustand außer „gelesen“ ist für den Verdikt „nicht gelesen“ — und verbietet „bereit“", () => {
    const q = quellenFuerVerdikt([quelle("wochenplan", "gelesen"), quelle("unterkunft", "teilweise"), quelle("material", "veraltet"), quelle("fuhrpark", "irgendwas")]);
    expect(q).toEqual({ wochenplan: "gelesen", unterkunft: "nicht gelesen", material: "nicht gelesen", fuhrpark: "nicht gelesen" });
    expect(verdikt({ engagementId: "A", segment: segment(0, 60), domaene: "l0", zustand: "bereit", quellen: q }).zustand).toBe("zu_bestaetigen");
  });
  it("Fenster explizit, Ende exklusiv ; „gleiche Basis“ nur bei gleichen Grenzen (R52)", () => {
    const lage = fenster("2026-12-14", "2026-12-15", { name: "Lage" });
    expect(lage.text).toBe("14.12.2026 bis 15.12.2026 (ohne 15.12.2026)");
    expect(lage.zeitzone).toBe("Europe/Berlin");
    expect(gleicheBasis(lage, fenster("2026-12-07", "2026-12-16"))).toBe(false);
    expect(() => fenster("2026-12-15", "2026-12-15")).toThrow();
  });
  it("der Schlüssel heißt concept:v2_l0_1216", () => { expect(L0_SCHLUESSEL).toBe("concept:v2_l0_1216"); });
});

describe("L0 · Reinheit und AUS", () => {
  it("jede Datei von l0 : kein supabase, kein Paket, kein Netz, bleibt in v2", () => {
    for (const f of readdirSync(L0).filter((x) => x.endsWith(".js"))) expect(reinheit(resolve(L0, f), { erlaubtUnter: V2 }).verboten, f).toEqual([]);
  });
});
