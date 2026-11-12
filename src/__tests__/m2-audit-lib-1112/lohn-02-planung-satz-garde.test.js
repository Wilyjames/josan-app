// ============================================================
//  M2.audit-lib · 12.11.2026 — lohn-02 (audit ba-17) : la Planung (PlanEdit, App.jsx) montrait le €/h de
//  chaque candidat et le total « Team » en € à tout profil, alors que le bandeau voisin est gardé G40
//  (rechtOderStandard("sonder.plan_lohnschaetzung", drole, ["master","chefin"])).
//  Correction : les deux puces suivent la même garde sous plan:kandidat_lohn_nur_recht (AUS par défaut).
//  Le banc lit les deux lignes d'App.jsx et joue LEUR garde avec le vrai rechtOderStandard.
//  Aucun réseau, aucun navigateur.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { rechtOderStandard } from "../../lib/rechteSpeicher.js";

const APP = readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../legacy/App.jsx"), "utf8").split("\n");
const SCHALTER = "plan:kandidat_lohn_nur_recht";
const GARDE = `(!stammSchalterAn("${SCHALTER}")||rechtOderStandard("sonder.plan_lohnschaetzung",drole||"",["master","chefin"]))`;
const zeile = (start) => APP.findIndex((l) => l.trimStart().startsWith(start));
const SATZ = zeile("{satz>0&&");
const TEAM = zeile("{teamKost>0&&");
const garde = (l) => { const m = APP[l].match(/^\s*\{(?:satz|teamKost)>0&&(\(!stammSchalterAn\([^)]*\)\|\|rechtOderStandard\([^)]*\]\)\))&&/); return m && m[1]; };
// eslint-disable-next-line no-new-func
const spiele = (ausdruck, an, drole) => new Function("stammSchalterAn", "rechtOderStandard", "drole", `return ${ausdruck};`)((k) => an && k === SCHALTER, rechtOderStandard, drole);

describe("lohn-02 · Planung : €/h du candidat et total « Team » derrière la garde G40 (plan:kandidat_lohn_nur_recht)", () => {
  it("chaque puce existe une seule fois dans App.jsx (l.10454 et l.10516 au train 35)", () => {
    expect(SATZ).toBeGreaterThan(0);
    expect(TEAM).toBeGreaterThan(0);
    expect(APP.filter((l) => l.trimStart().startsWith("{satz>0&&")).length).toBe(1);
    expect(APP.filter((l) => l.trimStart().startsWith("{teamKost>0&&")).length).toBe(1);
  });
  it("les deux puces portent la MÊME garde, et c'est celle de G40", () => {
    expect(garde(SATZ)).toBe(GARDE);
    expect(garde(TEAM)).toBe(GARDE);
    expect(APP.join("\n")).toContain('rechtOderStandard("sonder.plan_lohnschaetzung",drole||"",["master","chefin"]/* G40');
  });
  it("AUS : tous les profils voient les deux puces, comme aujourd'hui", () => {
    for (const d of ["master", "chefin", "einsatzleiter", "teamleiter", "verwaltung", "lohn", "material", "", null])
      expect(spiele(GARDE, false, d)).toBe(true);
  });
  it("AN : seuls les profils de G40 (master, chefin par défaut) les voient", () => {
    expect(spiele(GARDE, true, "master")).toBe(true);
    expect(spiele(GARDE, true, "chefin")).toBe(true);
    for (const d of ["einsatzleiter", "teamleiter", "verwaltung", "lohn", "material", "", null])
      expect(spiele(GARDE, true, d)).toBe(false);
  });
});
