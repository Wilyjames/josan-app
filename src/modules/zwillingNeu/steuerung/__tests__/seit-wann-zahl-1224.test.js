// « Seit wann » et « Zuletzt umgestellt (n) » comptent la même liste : les réglages que la page montre en bas,
// pas les lignes du catalogue réglées une à une (elles restent dans « Verlauf » des anciennes pages).
import { describe, it, expect } from "vitest";
import { bereiche, verlaufSicht } from "../modell.js";
import { bereichAuskunft, seitWann } from "../auskunft.js";
import { daten, JETZT } from "./beispiel.js";

const KATALOG = [{ am: "2026-12-24T10:40:49Z", ziel: "9963932999", art: "autonomie", vorher: {}, nachher: { stufe: 4 } }, { am: "2026-12-24T10:40:48Z", ziel: "0cbe5a38d1", art: "autonomie", vorher: {}, nachher: { stufe: 4 } }];
const seit = (d, id) => bereichAuskunft(d, bereiche(d).find((b) => b.id === id), JETZT).find((x) => x.id === "seit").zeilen.join(" ");

describe("Zwilling-Steuerung · « Seit wann » compte comme « Zuletzt umgestellt »", () => {
  it("deux lignes du catalogue, aucune montrée en bas : la phrase ne parle pas de « 2 Umstellungen »", () => {
    const d = daten({ verlauf: KATALOG });
    expect(verlaufSicht(d.verlauf, d.pult)).toHaveLength(0);
    for (const b of bereiche(d).filter((x) => x.stufe != null && x.zustand !== "gestoppt")) expect(seit(d, b.id)).toBe("Nicht bekannt: Im Verlauf steht noch keine Umstellung.");
  });
  it("un réglage montré en bas, pour un autre Bereich : « Unter den letzten 1 … »", () => {
    const d = daten({ verlauf: [...KATALOG, { am: "2026-12-24T11:00:00Z", ziel: "stopp:geld", art: "autonomie", vorher: { gestoppt: false }, nachher: { gestoppt: true } }] });
    const n = verlaufSicht(d.verlauf, d.pult).length; expect(n).toBe(1);
    const b = bereiche(d).find((x) => x.stufe != null && x.zustand !== "gestoppt" && x.id !== "geld");
    expect(seit(d, b.id)).toBe("Nicht bekannt: Unter den letzten 1 Umstellungen ist keine für diesen Bereich.");
  });
  it("sans la liste montrée (appel direct), l'ancien compte reste", () => {
    expect(seitWann(KATALOG, ["bereich:y"], JETZT).text).toMatch(/letzten 2 Umstellungen/);
    expect(seitWann(KATALOG, ["bereich:y"], JETZT, undefined, []).text).toBe("Nicht bekannt: Im Verlauf steht noch keine Umstellung.");
  });
});
