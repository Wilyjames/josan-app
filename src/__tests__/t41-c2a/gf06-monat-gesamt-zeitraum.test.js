// ============================================================
//  GF-06 (train 41) — dans « Monat & Statistik », la vue « Gesamt » dit le
//  TRIMESTRE des semaines chargées (« Q4/2026 »). Décision M4 (…6nak, 14.11) :
//  un seul porteur (C1a) et une seule clé, read_from["gf:cockpit_periode"],
//  lue par koordination/gfPeriode.js. Ce banc ne lit que le TEXTE de
//  MonatView.jsx (gfPeriode.js arrive avec C1a, pas sur cette branche) ;
//  le lecteur lui-même est prouvé chez C1a. AUS : rien ne change.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { quartalLabel } from "../../lib/dates.js";

const M = readFileSync(new URL("../../modules/statistik/MonatView.jsx", import.meta.url), "utf8");
const SCH = readFileSync(new URL("../../modules/statistik/monatSchalter.js", import.meta.url), "utf8");

describe("GF-06 · le trimestre de la vue Gesamt", () => {
  it("une seule clé : gf:cockpit_periode, lue par gfPeriode.js — plus de statistik:quartal_sprung", () => {
    expect(M).toContain('import { gfCockpitPeriodeAn } from "../koordination/gfPeriode.js";');
    expect(M).not.toMatch(/quartalSprungAn/);
    expect(SCH).not.toMatch(/quartal_sprung|quartalSprungAn|QUARTAL_SPRUNG/);
    expect(M).toContain('import { monatIstAn } from "./monatSchalter.js";');
    expect((M.match(/gfCockpitPeriodeAn\(\)/g) || []).length).toBe(1);
  });
  it("le libellé n'est rendu que sous EIN, à côté de « Gesamt — alle geladenen Wochen »", () => {
    expect(M).toContain('{tt("Gesamt — alle geladenen Wochen")}</span></div>{gfCockpitPeriodeAn()&&quartalLabel(data)&&<span className="fns" data-anker="monat.gesamt-zeitraum">{quartalLabel(data)}</span>}');
    expect(M).toContain('import { dayDate, isoDay, monthKey, monthLabel, quartalLabel } from "../../lib/dates.js";');
  });
  it("quartalLabel : vide sans semaines (rien n'est affiché)", () => {
    expect(quartalLabel({ weeks: [] })).toBe("");
    expect(quartalLabel(null)).toBe("");
  });
});
