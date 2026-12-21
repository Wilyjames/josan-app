// ============================================================
//  HOTFIX-FLOTTE 11.11 (ordre de Proprietaire, point 5) — LE TREFFPUNKT N'EST ÉCRIT
//  QUE PAR UNTERKUNFT + KRAFTSTOFF (+ master / chefin), DERRIÈRE UN
//  INTERRUPTEUR AUS : read_from["plan:treffpunkt_nur_uk_kraft"] = "an".
//  Fiche : docs/schalter/plan-treffpunkt-nur-uk-kraft.md.
//  AUS (Standard) = comme hier : aucune garde de plus, pour aucun profil.
//  AN = seuls master, chefin, unterkunft, kraftstoff ; l'Einsatzleitung perd la
//  frappe du champ ; la porte setDay refuse "tp" pour elle.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { ALLE_PROFILE } from "../../lib/roles.js";
import {
  treffpunktDarf, treffpunktSchalterAn, TREFFPUNKT_SCHALTER, TREFFPUNKT_SCHREIBER,
} from "../../lib/treffpunktRecht.js";

const PROFILE = [...ALLE_PROFILE, "", null, undefined, "kein_profil", "mitarbeiter"];

describe("Treffpunkt — interrupteur AUS (Standard)", () => {
  it("le nom de l'interrupteur est fixe", () => {
    expect(TREFFPUNKT_SCHALTER).toBe("plan:treffpunkt_nur_uk_kraft");
  });
  it("sans carte read_from, l'interrupteur est éteint", () => {
    expect(treffpunktSchalterAn()).toBe(false);
  });
  it("AUS : tout profil garde le droit d'hier (aucune garde de plus)", () => {
    for (const p of PROFILE) {
      expect(treffpunktDarf(p)).toBe(true);
      expect(treffpunktDarf(p, false)).toBe(true);
      expect(treffpunktDarf(p, "ein")).toBe(true);   // seule la valeur "an" allume
      expect(treffpunktDarf(p, undefined)).toBe(true);
    }
  });
});

describe("Treffpunkt — interrupteur AN", () => {
  it("seuls master, chefin, unterkunft, kraftstoff écrivent", () => {
    expect([...TREFFPUNKT_SCHREIBER].sort()).toEqual(["chefin", "kraftstoff", "master", "unterkunft"]);
    for (const p of PROFILE) {
      expect(treffpunktDarf(p, true)).toBe(TREFFPUNKT_SCHREIBER.includes(p));
    }
  });
  it("l'Einsatzleitung perd la frappe (le retrait que Proprietaire bascule)", () => {
    expect(treffpunktDarf("einsatzleiter", false)).toBe(true);
    expect(treffpunktDarf("einsatzleiter", true)).toBe(false);
  });
});

describe("Treffpunkt — câblage App.jsx (lignes remplacées, 22520)", () => {
  const app = fs.readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8");
  const L = app.split("\n");
  // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré (App.jsx garde 22520 lignes", () => { expect((app.match(/\n/g) || […).
  it("la porte setDay refuse tp sans le droit", () => {
    expect(L[9304]).toContain('if(monatSperrt(d))return;if(f==="tp"&&!treffpunktDarf(drole))return;');
  });
  it("le champ Treffpunkt est en lecture seule sans le droit", () => {
    expect(L[10716]).toContain('ankerName="kasten-treffpunkt" readOnly={!treffpunktDarf(drole)}');
  });
  it("l'import vient de lib/treffpunktRecht.js", () => {
    expect(app).toContain('import { treffpunktDarf } from "../lib/treffpunktRecht.js";');
  });
});
