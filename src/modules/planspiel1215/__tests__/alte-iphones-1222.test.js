// C2-PS-INTERIEURS-3 · 22.12.2026 — Safari avant iOS 16.4 refuse un fichier entier dès qu'une expression regarde en arrière (« lookbehind »).
// Ce banc refuse ce motif dans tout le Planspiel, hors tests.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { knapp } from "../lesen/innen/modell1222/uebernehmen.js";

const WURZEL = join(process.cwd(), "src/modules/planspiel1215");
const MOTIF = new RegExp("\\(\\?<" + "[=!]");
const dateien = readdirSync(WURZEL, { recursive: true }).map(String).filter((f) => /\.(js|jsx|mjs)$/.test(f) && !/__tests__/.test(f));

describe("vieux iPhone", () => {
  it("aucun regard en arrière dans une expression du Planspiel", () => {
    expect(dateien.length).toBeGreaterThan(100);
    expect(dateien.filter((f) => MOTIF.test(readFileSync(join(WURZEL, f), "utf8")))).toEqual([]);
  });
  it("le banc reconnaît le motif", () => { expect(MOTIF.test("x.split(/(?" + "<=a)b/)")).toBe(true); expect(MOTIF.test("/(?<jahr>a)(?=b)/")).toBe(false); });
  it("la raison courte reste la même : une phrase entière, coupée au point, pas dans une abréviation", () => {
    expect(knapp("Arbeitet auf BS Nord, für die ein Haus gebucht ist, hat aber für 1 Nacht kein Bett. Ob ein Bett nötig ist, hängt vom Wohnort ab.")).toBe("für 1 Nacht kein Bett");
    expect(knapp("Es fehlt z. B. Material")).toBe("Es fehlt z. B. Material");
  });
});
