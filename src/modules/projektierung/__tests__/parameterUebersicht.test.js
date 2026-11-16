// 16.11.2026 · PROJEKTIERUNG · TOUS LES PARAMÈTRES D'UN DOSSIER (plan inventé)
import { describe, it, expect } from "vitest";
import { siplaModell } from "../siplaModell.js";
import { dossierAnlegen, modellMitKorrekturen, optionSetzen, planVon } from "../dossier.js";
import { PARAMETER } from "../regelwerk.js";
import { PARAMETER_WEITERE } from "../weitereProjektierungen.js";
import { PARAMETER_AKUSTIK } from "../akustikDaten.js";
import { HERKUNFT, parameterUebersicht, wertText, grenzenText } from "../parameterUebersicht.js";
import { schulfall } from "./siplaFixture.js";

const PLANER = { id: "p1", name: "Erika Beispiel" };
const neu = () => dossierAnlegen({ id: "d-1", modell: siplaModell(schulfall()), datei: null, akteur: PLANER, zeit: "2026-11-16T10:00:00Z" }).dossier;
const sicht = (d, haus = {}) => parameterUebersicht(d, planVon(d, { haus }), modellMitKorrekturen(d.modell, d.korrekturen), { haus });

describe("parameterUebersicht", () => {
  it("nennt jeden Parameter der Regelwerke, mit Wert, Herkunft und Quelle", () => {
    const u = sicht(neu());
    const ids = new Set(u.zeilen.map((z) => z.id));
    for (const k of Object.keys(PARAMETER)) expect(ids.has(k)).toBe(true);
    for (const k of Object.keys(PARAMETER_WEITERE)) expect(ids.has(k)).toBe(true);
    for (const k of Object.keys(PARAMETER_AKUSTIK)) expect(ids.has(`akustik.${k}`)).toBe(true);
    for (const z of u.zeilen) { expect(typeof z.name).toBe("string"); expect(z.wertText).not.toMatch(/undefined|NaN/); }
    expect(u.gruppen.map((g) => g.id)).toContain("gleis");
    expect(u.gruppen.map((g) => g.id)).toContain("a08");
  });
  it("ohne Wert: « nicht festgelegt », nie eine erfundene Zahl", () => {
    const u = sicht(neu());
    const lf = u.zeilen.find((z) => z.id === "lfBremswegM");
    expect(lf.wert).toBe(null);
    expect(lf.wertText).toBe("nicht festgelegt");
    expect(u.zahl.offen).toBeGreaterThan(0);
  });
  it("Herkunft: Standard, Haus, Dossier", () => {
    let d = neu();
    expect(sicht(d).zeilen.find((z) => z.id === "sicherheitszuschlagS").herkunft).toBe(HERKUNFT.STANDARD);
    expect(sicht(d, { sicherheitszuschlagS: 30 }).zeilen.find((z) => z.id === "sicherheitszuschlagS").herkunft).toBe(HERKUNFT.HAUS);
    d = optionSetzen(d, { feld: "abstandWarngeberM", wert: 27, akteur: PLANER, zeit: "2026-11-16T10:01:00Z" }).dossier;
    const z = sicht(d).zeilen.find((x) => x.id === "abstandWarngeberM");
    expect(z.herkunft).toBe(HERKUNFT.DOSSIER);
    expect(z.wertText).toBe("27 m");
    expect(z.grenzen).toBe("1 – 30 m");
    expect(z.ziel).toBe("regeln");
  });
  it("je Gleis: Geschwindigkeit aus dem Plan gelesen", () => {
    const u = sicht(neu());
    const v = u.zeilen.filter((z) => z.gruppe === "gleis" && z.id.endsWith(".vArbeitKmh"));
    expect(v.length).toBeGreaterThan(0);
    expect(v.every((z) => z.herkunft === HERKUNFT.PLAN)).toBe(true);
  });
  it("Texte", () => {
    expect(wertText(null)).toBe("nicht festgelegt");
    expect(wertText(true)).toBe("ja");
    expect(wertText(0.75, "m")).toBe("0,75 m");
    expect(grenzenText({ min: 3 , einheit: "dB" })).toBe("mindestens 3 dB");
    expect(grenzenText(undefined)).toBe("");
  });
});
