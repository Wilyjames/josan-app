// 23.12.2026 — « KW 1 » existe chaque année : la semaine se retrouve avec son année ISO ;
// le plan imprimé écrit ses dates en TT.MM.JJJJ (03.01.2027, pas 3.1.2027).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { wocheIndex } from "../../modules/v2/ansicht/libellen/PlanAbdeckung.jsx";
import { wocheLaeuft, wochenRaster } from "../../modules/maDesign2/stunden/monate.js";
import { berlinDatum } from "../../lib/dates.js";

const W = ["2025-12-29", "2026-01-05", "2026-12-21", "2026-12-28", "2027-01-04"].map((monday) => ({ monday }));

describe("KW mit Jahr", () => {
  it("Libelle Deckung : KW 1/2027 öffnet den 04.01.2027, nicht den 29.12.2025", () => {
    expect(wocheIndex(W, 1, 2027)).toBe(4);
    expect(wocheIndex(W, 1, 2026)).toBe(0);
    expect(wocheIndex(W, 53, 2026)).toBe(3);
  });
  it("fehlt die Woche dieses Jahres, wird keine andere geöffnet", () => expect(wocheIndex(W.slice(0, 4), 1, 2027)).toBe(-1));
  it("ohne Jahr wie gestern : die erste mit dieser KW", () => { expect(wocheIndex(W, 1)).toBe(0); expect(wocheIndex(W, 1, null)).toBe(0); });
  it("der Aufruf gibt das Jahr mit", () => expect(readFileSync("src/modules/v2/ansicht/libellen/PlanAbdeckung.jsx", "utf8")).toContain("wocheIndex(weeks, Number(d.woche.kw), d.woche.isoJahr)"));

  it("Stunden des Mitarbeiters : am 04.01.2027 ist nur KW 1/2027 « diese Woche »", () => {
    const f = wochenRaster(new Date(2027, 0, 4, 8));
    expect(W.map((w) => wocheLaeuft(f, w.monday))).toEqual([false, false, false, false, true]);
    expect(wocheLaeuft(f, new Date(2027, 0, 4).toISOString())).toBe(true);   // la forme de l'app
    expect(wocheLaeuft(f, "")).toBe(false);
  });
});

describe("Plan als PDF", () => {
  const app = readFileSync("src/legacy/App.jsx", "utf8");
  const druck = app.slice(app.indexOf("function printEinsatzplan("), app.indexOf("const w=window.open", app.indexOf("function printEinsatzplan(")));
  it("Zeitraum und « Erstellt am » in TT.MM.JJJJ", () => {
    const zeile = /const dstr=(.*);/.exec(druck)[1];
    const dstr = new Function("mon", "week", "berlinDatum", "activeLocale", `return ${zeile}`);
    expect(dstr(new Date(2026, 11, 28), { tag: "x" }, berlinDatum, () => "de-DE")).toBe("28.12.2026 – 03.01.2027");
    expect(dstr(new Date(2026, 9, 19), { tag: "x" }, berlinDatum, () => "de-DE")).toBe("19.10.2026 – 25.10.2026");   // passage à l'heure d'hiver
    expect(druck).toContain('Erstellt am "+berlinDatum(now)+"');
    expect(berlinDatum("1.1.2027")).toBe("01.01.2027");
  });
});

describe("Frist der LN-Dateien", () => {
  it("am 31. sechs Monate zurück : der letzte Tag des Monats, nicht der 1. danach", () => {
    const z = readFileSync("src/lib/vernetzung/wirkung/verwDateien.js", "utf8").split("\n").find((x) => x.startsWith("const monateZurueck"));
    const f = new Function(`${z} return monateZurueck;`)();
    expect(f("2026-12-31", 6)).toBe("2026-06-30");
    expect(f("2027-01-15", 6)).toBe("2026-07-15");
    expect(f("2027-08-31", 6)).toBe("2027-02-28");
  });
});
