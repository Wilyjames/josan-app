// 07.11.2026 · sonder.aufgabe_geben — le helper client (roles.js L1754, jeton l6yy de A).
// Le standard est la liste du code d'aujourd'hui ; le client Dispo (en pause) n'est pas encore branché.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";
import { darfAufgabeGebenRecht } from "../lib/roles.js";
import { AUFGABE_GEBER, darfAufgabeGeben } from "../modules/dispoteam/logic.js";
import { rechteKatalog } from "../lib/rechteKatalog.js";

const DROLES = ["master", "chefin", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker",
  "projektmanager", "lohn", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb", "qm", "", null, " chefin "];

describe("sonder.aufgabe_geben · helper darfAufgabeGebenRecht", () => {
  it("① sans droits chargés : exactement la règle d'aujourd'hui (AUFGABE_GEBER / darfAufgabeGeben)", () => {
    for (const d of DROLES) expect([d, darfAufgabeGebenRecht(d)]).toEqual([d, darfAufgabeGeben(d)]);
  });
  it("② le standard du helper = celui du catalogue = AUFGABE_GEBER", () => {
    const c = rechteKatalog().find((e) => e.recht === "sonder.aufgabe_geben");
    expect([...c.standard].sort()).toEqual([...AUFGABE_GEBER].sort());
    const src = readFileSync(join(process.cwd(), "src/lib/roles.js"), "utf8").split("\n");
    expect(src).toHaveLength(1902);   // 1901 lignes + fin de fichier
    expect(src[1753]).toContain('export const darfAufgabeGebenRecht = (drole) => rechtOderStandard("sonder.aufgabe_geben", String(drole == null ? "" : drole).trim(), ["chefin", "teamleiter", "master"]);');
  });
});
