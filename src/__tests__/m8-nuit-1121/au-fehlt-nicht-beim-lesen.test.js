// ============================================================
//  M8 · NUIT 21.11.2026 — la sentinelle de l'AU n'écrit pas pendant une lecture
//  (constat M3 w3y5 / 1w33). Clé NEUVE, ÉTEINTE :
//  read_from["abwesenheit:waechter_nicht_beim_lesen_1121"] — seul "an" allume.
//  AUS : la sentinelle d'hier (aktiv = true partout, pour tous).
//  AN  : seulement chez qui écrit `abwesenheit`, sur l'écran « abwesenheiten ».
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import {
  abwesenheitWaechterAktiv, auFehltNichtBeimLesenAn, AU_FEHLT_LESEN_SCHALTER,
} from "../../lib/waechterGate.js";

const K = "abwesenheit:waechter_nicht_beim_lesen_1121";
const karte = (v) => schalterLeserSetzen(v === undefined ? () => ({}) : () => ({ [K]: v }));
const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
const WAECHTER = readFileSync(
  new URL("../../modules/abwesenheit/components/AbwesenheitWaechter.jsx", import.meta.url), "utf8");

afterEach(() => schalterLeserSetzen(null));

describe("au_fehlt — la porte de la sentinelle", () => {
  it("la clé est neuve et la carte n'allume que sur \"an\" (absent, \"\", aus, ein, true, AN = éteint)", () => {
    expect(AU_FEHLT_LESEN_SCHALTER).toBe(K);
    for (const v of [undefined, "", "aus", "ein", true, "AN"]) {
      karte(v); expect(auFehltNichtBeimLesenAn(), String(v)).toBe(false);
      expect(abwesenheitWaechterAktiv("master", null, "verwaltung"), `AUS ${String(v)}`).toBe(true);
    }
    karte("an"); expect(auFehltNichtBeimLesenAn()).toBe(true);
    schalterLeserSetzen(() => { throw new Error("carte illisible"); });
    expect(auFehltNichtBeimLesenAn()).toBe(false);
  });

  it("AUS : hier, partout — chaque profil, chaque écran, même sans profil", () => {
    karte(undefined);
    for (const r of ["master", "chefin", "verwaltung", "lohn", "teamleiter", "material", "qm", "", null])
      for (const v of ["verwaltung", "abwesenheiten", "cockpit", null])
        expect(abwesenheitWaechterAktiv(r, null, v), `${r}/${v}`).toBe(true);
  });

  it("AN : l'admin qui LIT la Verwaltung n'écrit plus de cloches (le cas du staging)", () => {
    karte("an");
    expect(abwesenheitWaechterAktiv("master", null, "verwaltung")).toBe(false);
    for (const v of ["cockpit", "lohn", "datencenter", "antr", null])
      expect(abwesenheitWaechterAktiv("master", null, v), v).toBe(false);
  });

  it("AN : le compte ET le moment prévus — qui écrit `abwesenheit`, sur l'écran des absences", () => {
    karte("an");
    for (const r of ["master", "chefin", "einsatzleiter", "verwaltung", "lohn"])
      expect(abwesenheitWaechterAktiv(r, null, "abwesenheiten"), r).toBe(true);
    // voit l'écran mais n'y écrit pas (ordre du propriétaire 24.10.2026) : muet
    expect(abwesenheitWaechterAktiv("teamleiter", null, "abwesenheiten")).toBe(false);
    expect(abwesenheitWaechterAktiv("", null, "abwesenheiten")).toBe(false);
    // la table des droits l'emporte sur le standard
    expect(abwesenheitWaechterAktiv("verwaltung", { abwesenheit: ["lohn"] }, "abwesenheiten")).toBe(false);
  });

  it("le câblage : App.jsx passe la porte à la sentinelle, qui se tait sans elle", () => {
    expect(APP).toContain("<AbwesenheitWaechter aktiv={abwesenheitWaechterAktiv(drole,(data.stammdaten&&data.stammdaten.schreibrechte)||null,view)} antraege={props.antraege}");
    expect(APP).toMatch(/import \{[^}\n]*\babwesenheitWaechterAktiv\b[^}\n]*\} from "\.\.\/lib\/waechterGate\.js"/);
    expect(WAECHTER).toContain("if (!aktiv || !antraege.length || !(mitarbeiter || []).length) return;");
  });
});
