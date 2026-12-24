// A4 (24.12.2026) : la liste du personnel n'est pas lue → jamais « nicht mehr vorhanden », « ohne Akte », ni un identifiant nu. Lue : les phrases d'avant.
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { leseFehlerMelden, leseFehlerFrei } from "../lib/leseFehler.js";
import { stammUngelesen } from "../lib/quellenGelesen1223.js";
import { namenUngelesen } from "../modules/verwaltung/nameUngelesen1223.js";
import { personDerZelle } from "../modules/einsatzsteuerung/logic.js";
import NichtGesendetMarke from "../modules/einsatzsteuerung/components/NichtGesendetMarke.jsx";

const STAMM = "app:stammdaten", faellt = () => leseFehlerMelden(STAMM, new Error("503"));
afterEach(() => leseFehlerFrei(STAMM));

describe("Personal nicht gelesen", () => {
  it("la question : panne, ou liste vide ; une liste lue répond « lu »", () => {
    for (const f of [stammUngelesen, namenUngelesen]) {
      expect(f()).toBe(false); expect(f([{ id: "m1" }])).toBe(false); expect(f([])).toBe(true);
      faellt(); expect(f()).toBe(true); expect(f([{ id: "m1" }])).toBe(true); leseFehlerFrei(STAMM);
    }
  });
  it("Wochenplan : « nicht mehr vorhanden » demande une liste", () => {
    const zelle = { abgerechnet: "Enno Sandmark", abMaId: "m9", gemeldet: "Enno Sandmark", maId: "m9" };
    expect(personDerZelle({ mitarbeiter: [] }, zelle).grund).toBe("Name nicht gelesen");
    expect(personDerZelle({ mitarbeiter: [{ id: "m1", name: "Ida Fantasius" }] }, zelle).grund).toBe("Mitarbeiter nicht mehr vorhanden");
    expect(personDerZelle({ mitarbeiter: [] }, { gemeldet: "Enno Sandmark" }).grund).toBe("Name nicht gelesen");
  });
  it("Wochenplan : « ohne Akte » attend la liste", () => {
    const m = () => r(h(NichtGesendetMarke, { grund: "ohneAkte" }));
    expect(m()).toContain("ohne Akte"); faellt(); expect(m()).toBe("");
  });
  it("Verwaltung, Fuhrpark, Anträge : chaque « nicht mehr vorhanden » d'une personne pose la question", () => {
    for (const d of ["verwaltung/components/VerwaltungBereich", "fuhrpark/components/FuhrparkBereich"]) {
      const q = fs.readFileSync(new URL(`../modules/${d}.jsx`, import.meta.url), "utf8").replace(/\{\/\*[\s\S]*?\*\/\}/g, "");
      for (const m of q.matchAll(/mitarbeiterId\}? ?(?:\+ " · " \+|·) ?\{?tt\("nicht mehr vorhanden"\)/g)) expect(q.slice(Math.max(0, m.index - 120), m.index), `${d}:${m.index}`).toMatch(/(namen|stamm)Ungelesen\(mitarbeiter\)/);
    }
  });
});
