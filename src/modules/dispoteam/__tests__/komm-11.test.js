// KOMM-11 (LAUF 4) — synchro A : ordre des feuilles et repli littéral des Aushänges = catalogue.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { SCHREIB_BEREICHE } from "../../../lib/roles.js";
import { schulDatum } from "../komm/postfachAktionen.js";
import { alleDringendUngelesen, chatZeilen } from "../komm/kommAnsicht.js";
import { QUALITAET_CSS } from "../../../styles/qualitaet.js";
import { TEAM_KOLLISION_CSS } from "../../../styles/team-kollision.js";
import { BREITE_FEIN_CSS } from "../../../styles/breiteFein.js";

describe("komm-11", () => {
  it("qualitaet : TEAM_KOLLISION passe AVANT BREITE_FEIN (la remise à zéro ne doit pas écraser les largeurs fines)", () => {
    const k = QUALITAET_CSS.indexOf(TEAM_KOLLISION_CSS), b = QUALITAET_CSS.lastIndexOf(BREITE_FEIN_CSS);
    expect(k, "TEAM_KOLLISION absent").toBeGreaterThan(-1);
    expect(b, "BREITE_FEIN absent").toBeGreaterThan(-1);
    expect(k + TEAM_KOLLISION_CSS.length).toBeLessThanOrEqual(b);
  });
  it("KommRubriken : la liste littérale de repli des Aushänges = SCHREIB_BEREICHE.anschlaege.standard (même ensemble)", () => {
    const src = fs.readFileSync(path.resolve(process.cwd(), "src/modules/dispoteam/komm/KommRubriken.jsx"), "utf8");
    const m = /rechtOderStandard\("schreiben\.anschlaege",\s*d,\s*\[([^\]]*)\]\)/.exec(src);
    expect(m, "le repli des Aushänges doit être une liste littérale (lue par W4)").toBeTruthy();
    const code = m[1].split(",").map((x) => x.trim().replace(/^"|"$/g, "")).filter(Boolean);
    expect([...code].sort()).toEqual([...SCHREIB_BEREICHE.anschlaege.standard].sort());
  });
  it("inventaire 38 : la date d'une Schulung se lit « Do., 12.11.2026 », l'illisible reste tel quel", () => {
    expect(schulDatum("2026-11-12")).toBe("Do., 12.11.2026");
    expect(schulDatum("2026-11-12T00:00:00Z")).toBe("Do., 12.11.2026");
    expect(schulDatum("")).toBe("");
    expect(schulDatum("bald")).toBe("bald");
  });
  it("Q32 (B10, décision A) : Alle Mitarbeiter est rouge pour un message urgent, NON LU et PAS DE MOI — et seulement alors", () => {
    const n = (o) => ({ dringend: true, gelesen: false, mein: false, zurueckgezogen: false, ...o });
    expect(alleDringendUngelesen([n()])).toBe(true);
    expect(alleDringendUngelesen([n({ mein: true })]), "mon propre message urgent (palette 06:20)").toBe(false);
    expect(alleDringendUngelesen([n({ gelesen: true })])).toBe(false);
    expect(alleDringendUngelesen([n({ zurueckgezogen: true })])).toBe(false);
    expect(alleDringendUngelesen([n({ dringend: false })])).toBe(false);
    const zeile = (dringendU) => chatZeilen({ alle: { mitglied: true, nachrichten: [], ungelesen: 1, dringendU } }).find((z) => z.titel === "Alle Mitarbeiter");
    expect(zeile(true).urg).toBe(true);
    expect(zeile(false).urg).toBe(false);
  });
  it("FIX-TANK : aucun contrôle dans un contrôle — chaque pastille .switch est un dessin (aria-hidden), le bouton porte role=switch", () => {
    const dir = path.resolve(process.cwd(), "src/modules/dispoteam/komm");
    const fautes = [];
    for (const n of fs.readdirSync(dir).filter((x) => x.endsWith(".jsx"))) {
      const src = fs.readFileSync(path.join(dir, n), "utf8");
      for (const m of src.matchAll(/<span className="switch"[^>]*\/>/g)) {
        const l = src.slice(0, m.index).split("\n").length;
        if (/role="switch"/.test(m[0]) || !/aria-hidden="true"/.test(m[0])) fautes.push(`${n}:${l} pastille ${m[0].slice(0, 60)}`);
        const debut = src.lastIndexOf("<button", m.index), btn = src.slice(debut, src.indexOf(">", debut) + 1);
        if (!/role="switch"/.test(btn) || !/aria-checked=/.test(btn)) fautes.push(`${n}:${l} bouton sans role=switch`);
      }
    }
    expect(fautes).toEqual([]);
    const css = fs.readFileSync(path.join(dir, "kommRubriken.css"), "utf8");
    expect(css).toMatch(/\[role=switch\]\[aria-checked="true"\]>\.switch\{background:var\(--green\)\}/);
    expect(css).toMatch(/\[role=switch\]\[aria-checked="true"\]>\.switch::after\{translate:var\(--sp-4\) 0\}/);
  });
});
