// 24.12.2026, points 10 et 11 (vus à l'écran) : un même nombre, un même mot, une même fenêtre sur toute la Lage.
import { describe, it, expect } from "vitest";
import { aufgabenTitel, gleicherBestand } from "../modules/smart/lageBestand1224.js";
import { sollKaskade } from "../modules/zwillingRegler/q5t7/tempo.js";
import { rahmenText } from "../lib/lesbarZahlen1215.js";
import { lageFuer, HORIZONTE } from "../lib/smart/lage.js";

describe("point 11 : « 25 Zeilen · 357 Fälle » en haut, le même nombre plus bas", () => {
  it("le nombre du haut vaut pour toute la page ; pas lu en entier, ou vide : chaque bloc garde le sien", () => {
    const eigen = { zeilen: 24, faelle: 356 };
    expect(gleicherBestand({ offen: 25, faelle: 357, rot: 10 }, eigen)).toEqual({ zeilen: 25, faelle: 357 });
    expect(gleicherBestand(null, eigen)).toBe(eigen);
    expect(gleicherBestand({ offen: 3, rot: 0 }, eigen)).toBe(eigen);
    expect(gleicherBestand({ offen: 25, faelle: 357 }, null)).toBeNull();
  });
  it("les horizons et le Kompass comptent des cas : leur somme est la même", () => {
    const l = lageFuer("einsatzleiter", { weeks: [], stammdaten: {}, lnState: {}, lnFehlend: 16 }, { jetzt: "2026-12-24T10:00:00.000Z" });
    const kompass = l.dimensionen.find((d) => d.id === "kompass").zahl;
    expect(HORIZONTE.reduce((n, h) => n + l.horizontZahlen[h], 0)).toBe(kompass || 0);
  });
});

describe("point 10 : « beauftragt » n'avait pas trois valeurs, mais trois sens", () => {
  const S = (baustelle, iso, stunden) => ({ baustelle, iso, stunden, geplant: true, e: {} });
  it("par chantier : la semaine entière, pas les seules Schichten finies", () => {
    const fertig = [S("Ort Eins", "2026-12-21", 10)], woche = [...fertig, S("Ort Eins", "2026-12-26", 10), S("Ort Zwei", "2026-12-27", 8)];
    const k = sollKaskade({ gesamt: { wert: 0.9 }, einsaetze: fertig, tagGanz: woche, heute: "2026-12-24" });
    expect(k.projekte.map((p) => [p.baustelle, p.beauftragt_h])).toEqual([["Ort Eins", 20], ["Ort Zwei", 8]]);
    expect(sollKaskade({ gesamt: { wert: 0.9 }, einsaetze: fertig, heute: "2026-12-24" }).projekte.map((p) => p.beauftragt_h)).toEqual([10]);
  });
  it("la base dit ce qu'elle compte : jusqu'à aujourd'hui, les Schichten finies ; la semaine entière, ce qui est beauftragt", () => {
    expect(rahmenText({ von: "2026-12-21", bis: "2026-12-24", basis: 503.5 })).toBe("Zeitraum 21.12.–24.12.2026 · Basis 503,5 Std. aus beendeten Schichten");
    expect(rahmenText({ von: "2026-12-21", basis: 1155.6 })).toBe("Zeitraum 21.12.–27.12.2026 · Basis 1.155,6 Std. beauftragt");
  });
  it("gehört keine Zeile der Person, heißt die Liste nicht « Deine Aufgaben » (oben : « zuständig sind andere »)", () => {
    expect(aufgabenTitel(true)).toBe("Das siehst du mit"); expect(aufgabenTitel(false)).toBe("Deine Aufgaben");
  });
});
