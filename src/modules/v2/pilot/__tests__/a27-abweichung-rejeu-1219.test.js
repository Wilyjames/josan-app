// ============================================================
//  A27 (CORRECTIONS-AUDIT, DOSSIER 17.4d, PILOT-COHERENCE E2) — `abweichungAnlegen` (plan.js) EXIGE le rejeu d'une
//  correction avec son cas (concept 17.4 l. 1344), comme `abweichungPruefen` (pilot1218.js) : UNE seule règle.
//  Clé AUS = octet : aucun fichier de l'app n'appelle `abweichungAnlegen` (seuls les bancs) ; l'écran Pilot
//  (concept:v2_pilot_1219, AUS) ne la monte pas.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { describe, it, expect } from "vitest";
import { MOTIVE, KORREKTUR_MOTIVE, abweichungAnlegen } from "../plan.js";
import { KORREKTUR_GRUENDE, GRUND_ZU_MOTIV, abweichungPruefen } from "../pilot1218.js";

const WURZEL = path.resolve(__dirname, "../../../../..");
const BASIS = { aktuell: "SI · X auf A", v2: "SI · X auf B", versionen: { Wochenplan: "v7" }, entscheidung: "korrigiert", begruendung: "Ruhezeit" };
const PAIE = /lohn|AbwesenheitenView\.jsx$|src\/lib\/woche\.js$|vertretungQuelle\.js$|lohnPruefung\.js$/i;   // jamais lus
const GRUEN = { fall: "fall-1218-07", ergebnis: "gruen" };

describe("A27 · une correction se rejoue avec son cas", () => {
  it("les motifs de correction = ceux de pilot1218.js, élément par élément", () => {
    expect([...KORREKTUR_MOTIVE]).toEqual(KORREKTUR_GRUENDE.map((g) => GRUND_ZU_MOTIV[g]));
    expect(KORREKTUR_MOTIVE.every((m) => MOTIVE.some((x) => x.key === m))).toBe(true);
  });
  it("correction sans rejeu, rejeu incomplet ou rouge → refusée", () => {
    for (const motiv of KORREKTUR_MOTIVE) {
      expect(abweichungAnlegen({ ...BASIS, motiv })).toEqual({ fehler: true, fehlt: ["fall"] });
      for (const fall of ["fall-1", { fall: "fall-1" }, { ergebnis: "gruen" }, { fall: "  ", ergebnis: "gruen" }, { fall: "f", ergebnis: "ok" }, ["f", "gruen"]])
        expect(abweichungAnlegen({ ...BASIS, motiv, fall }), `${motiv} ${JSON.stringify(fall)}`).toEqual({ fehler: true, fehlt: ["fall"] });
      expect(abweichungAnlegen({ ...BASIS, motiv, fall: { fall: "f", ergebnis: "rot" } })).toEqual({ fehler: true, fehlt: ["fall_rot"] });
    }
  });
  it("correction rejouée verte → acceptée, le rejeu gardé ; rien n'est écrit", () => {
    const a = abweichungAnlegen({ ...BASIS, motiv: "regel_falsch", fall: GRUEN });
    expect(a).toMatchObject({ motiv: "regel_falsch", korrektur: true, nachspielen: GRUEN, schreibt: false });
    expect(Object.isFrozen(a)).toBe(true);
    expect(Object.isFrozen(a.nachspielen)).toBe(true);
  });
  it("umfang et echter_konflikt ne corrigent rien : le rejeu n'est pas exigé", () => {
    for (const motiv of ["umfang", "echter_konflikt"]) {
      const a = abweichungAnlegen({ ...BASIS, motiv });
      expect(a.fehler).toBeUndefined();
      expect(a).toMatchObject({ korrektur: false, nachspielen: null });
    }
  });
  it("même verdict que abweichungPruefen (pilot1218.js) pour chaque motif × rejeu", () => {
    const faelle = [undefined, GRUEN, { fall: "f", ergebnis: "rot" }, { fall: "f" }];
    for (const m of MOTIVE) for (const fall of faelle) {
      const plan = abweichungAnlegen({ ...BASIS, motiv: m.key, fall });
      const b = abweichungPruefen({ vorschlagV1: BASIS.aktuell, varianteV2: BASIS.v2, versionen: BASIS.versionen,
        entscheidung: { grund: m.key, begruendung: BASIS.begruendung, wer: "Disposition" }, nachgespielt: fall });
      expect(plan.fehler !== true, `${m.key} ${JSON.stringify(fall)}`).toBe(b.vollstaendig);
    }
  });
  it("AUS = octet : aucun fichier de l'app n'appelle abweichungAnlegen", () => {
    const dateien = execSync("git ls-files src", { cwd: WURZEL, encoding: "utf8", maxBuffer: 64 << 20 }).split("\n")
      .filter((f) => /\.(js|jsx|mjs)$/.test(f) && !f.includes("__tests__") && !PAIE.test(f) && f !== "src/modules/v2/pilot/plan.js");
    const treffer = dateien.filter((f) => { try { return /abweichungAnlegen\s*\(/.test(fs.readFileSync(path.join(WURZEL, f), "utf8")); } catch { return false; } });
    expect(treffer).toEqual([]);
  });
});
