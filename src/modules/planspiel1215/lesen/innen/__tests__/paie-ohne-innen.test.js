// PLANSPIEL-2 · 18.12.2026 — ordre COORD (19:41) : les 20 éléments « paie » du Planspiel restent SANS intérieur. Ce banc le prouve :
// aucun intérieur de lesen/innen/ ne s'ouvre sur un écran de paie, ne compte un signal de paie, ne suit un Ablauf de paie,
// et aucun n'importe la paie (directement ou par un module importé).
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import FICHE from "../../fiche.gen.json";
import { regelLeserTransitiv, regelPaie } from "../../../__tests__/planspiel-1215-garde/_regeln.js";

const DIR = "src/modules/planspiel1215/lesen/innen";
const LESER = fs.readdirSync(DIR).filter((f) => /^[a-z][a-zA-Z]*\.js$/.test(f) && f !== "kw.js");
const PAIE_RX = /lohn|loehne|monat_nicht_abschliessbar/;
const PAIE_IDS = Object.keys(FICHE.elemente).filter((k) => PAIE_RX.test(k) && !/^prof\.lohn$/.test(k));
const LOHN_SICHTEN = ["lohn", "loehne", "lohnauto", "lohnmonat"];

describe("paie : aucun intérieur", () => {
  it("les éléments de paie du Planspiel sont bien là (sinon le banc ne prouverait rien)", () => {
    expect(PAIE_IDS.length).toBeGreaterThanOrEqual(15);
    for (const v of LOHN_SICHTEN) expect(PAIE_IDS).toContain(`mod.${v}`);
  });
  it("aucun intérieur ne s'ouvre sur un écran de paie, ne compte un signal de paie, ne suit un Ablauf de paie", async () => {
    expect(LESER.length).toBeGreaterThanOrEqual(5);
    for (const f of LESER) {
      const m = await import(/* @vite-ignore */ path.resolve(DIR, f));
      for (const v of m.ANSICHTEN || []) expect(LOHN_SICHTEN, `${f} ANSICHTEN`).not.toContain(v);
      for (const c of Object.keys(m.SIGNALE || {})) expect(c, `${f} SIGNALE`).not.toMatch(/lohn|monat_nicht_abschliessbar/);
      for (const a of m.ABLAUF_IDS || []) expect(a, `${f} ABLAUF_IDS`).not.toMatch(/lohn/);
      for (const s of m.PLAN_OHNE_PAIE || []) expect(s.typ, `${f} PLAN`).not.toMatch(/lohn|vorschuss/);
    }
  });
  it("aucun intérieur n'importe la paie, ni directement ni par un module importé", () => {
    for (const f of LESER) {
      const d = `${DIR}/${f}`;
      expect(regelPaie(d, fs.readFileSync(d, "utf8")), d).toEqual([]);
      expect(regelLeserTransitiv(d), d).toEqual([]);
    }
  });
});
