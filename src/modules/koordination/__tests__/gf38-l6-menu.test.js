// gf38 L6 (13.11.2026) — le menu GF sous read_from["gf:profil_v2"].
// Propriétaire : « Oui sort tout du menu sauf Disposition et Kommunikation ».
// AUS (défaut) : NAVG lui-même (même objet) → le menu d'aujourd'hui au caractère près.
// "an" + chefin : 4 écrans GF en tête, puis PLANUNG / KOMMUNIKATION / UNTERKUNFT & FAHRTEN
// copiés de NAVG tels quels ; aucun droit retiré.
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { gfNav, gfNavAlle, GF_NAV_BLEIBEN, GF_NAV_ANSICHTEN, GF_KONTROLLE_VIEW } from "../gfKontrolle.js";
import { DISPO_ALLOW, startAnsicht, setRollenSchalter, ansichtenVon } from "../../../lib/roles.js";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
// Les groupes de NAVG, dans l'ordre, lus dans la source (NAVG n'est pas exporté).
const block = APP.slice(APP.indexOf("const NAVG=["), APP.indexOf("\n];", APP.indexOf("const NAVG=[")));
const GRUPPEN = [...block.matchAll(/^ \["([^"]+)",\[/gm)].map((m) => m[1]);
// Un NAVG de banc : la même liste de groupes, des entrées marquées par leur groupe.
const NAVG = GRUPPEN.map((g) => [g, [[g.toLowerCase() + "-1", g + " 1", null], [g.toLowerCase() + "-2", g + " 2", null]]]);
const AN = () => true, AUS = () => false;
const PROFILE = Object.keys(DISPO_ALLOW);

afterEach(() => setRollenSchalter(null));

describe("gf38 L6 · menu GF", () => {
  it("les groupes gardés existent dans NAVG (Disposition = PLANUNG + UNTERKUNFT & FAHRTEN ; Kommunikation)", () => {
    for (const g of GF_NAV_BLEIBEN) expect(GRUPPEN, g).toContain(g);
    const planung = block.slice(block.indexOf(' ["PLANUNG"'), block.indexOf("\n", block.indexOf(' ["PLANUNG"')));
    for (const v of ['"material"', '"matverfolgung"', '"fuel"']) expect(planung, v).toContain(v);   // Material et Kraftstoff vivent dans PLANUNG
  });

  it("AUS : NAVG lui-même, pour chaque profil — le menu d'aujourd'hui au caractère près", () => {
    for (const p of PROFILE) {
      expect(gfNav(p, NAVG, {}, AUS)).toBe(NAVG);
      expect(gfNavAlle(p, NAVG, {}, AUS)).toBe(NAVG);
    }
    expect(gfNav("chefin", NAVG)).toBe(NAVG);   // le vrai interrupteur, absent dans le banc → AUS
  });

  it("\"an\" : seul chefin change ; les autres profils gardent NAVG", () => {
    for (const p of PROFILE.filter((x) => x !== "chefin")) expect(gfNav(p, NAVG, {}, AN), p).toBe(NAVG);
  });

  it("\"an\" + chefin : 4 écrans GF en tête, puis Disposition et Kommunikation INCHANGÉES (mêmes entrées, ordre de NAVG)", () => {
    const m = gfNav("chefin", NAVG, {}, AN);
    expect(m[0][0]).toBe("GESCHÄFTSFÜHRUNG");
    expect(m[0][1].map((e) => [e[0], e[1]])).toEqual([
      ["gfaufgaben", "Aufgabenblick"], ["gfcockpit", "Lagebild"], ["gfkontrolle", "Abteilungen im Blick"], ["gfsteuerung", "Steuerung & Leitlinien"]]);
    const rest = m.slice(1);
    expect(rest.map((g) => g[0])).toEqual(GRUPPEN.filter((g) => GF_NAV_BLEIBEN.includes(g)));
    for (const g of rest) expect(g).toBe(NAVG.find((x) => x[0] === g[0]));   // le même groupe, pas une copie retouchée
    expect(m.map((g) => g[0])).not.toContain("FUHRPARK");
  });

  it("\"an\" : une vue sortie du menu garde son nom (gfNavAlle)", () => {
    const alle = gfNavAlle("chefin", NAVG, {}, AN).flatMap((g) => g[1]);
    for (const g of NAVG) for (const e of g[1]) expect(alle.find((x) => x[0] === e[0])?.[1]).toBe(e[1]);
  });

  it("aucun droit retiré : l'allow chefin garde tout, + les 3 vues neuves ; les « Details ansehen » restent ouverts", () => {
    for (const v of GF_NAV_ANSICHTEN) expect(DISPO_ALLOW.chefin, v).toContain(v);
    for (const v of Object.values(GF_KONTROLLE_VIEW)) expect(DISPO_ALLOW.chefin, v).toContain(v);
    for (const p of PROFILE.filter((x) => x !== "chefin" && x !== "master"))
      for (const v of ["gfaufgaben", "gfkontrolle", "gfsteuerung"]) expect(DISPO_ALLOW[p], p + " " + v).not.toContain(v);
  });

  it("App.jsx : les lignes du menu passent par gfNav / gfNavAlle, NAVG n'est pas touché", () => {
    expect(APP).toContain("const NAV=gfNav(drole,NAVG,I).map(");
    expect(APP).toContain("const label=gfNavAlle(drole,NAVG,I).flatMap(");
    expect(APP).toContain("const nom=gfNavAlle(drole,NAVG,I).flatMap(");
    expect(APP).toContain("fadenBauen({navg:gfNavAlle(drole,NAVG,I),");
    expect(APP).toContain('{["gfcockpit","berichte","entscheidungen",...GF_NAV_ANSICHTEN].includes(view)&&');
    expect(block).toContain('["GESCHÄFTSFÜHRUNG",[["gfcockpit","Zahlen-Cockpit",I.chart],["berichte","Berichte",I.doc]]]');
  });

  it("atterrissage : AUS = la règle d'aujourd'hui ; \"an\" → chefin sur l'Aufgabenblick, les autres inchangés", () => {
    const vorher = Object.fromEntries(PROFILE.map((p) => [p, startAnsicht(p)]));
    setRollenSchalter(() => ({ "gf:profil_v2": "aus" }));
    for (const p of PROFILE) expect(startAnsicht(p), p).toBe(vorher[p]);
    setRollenSchalter(() => ({ "gf:profil_v2": "an" }));
    for (const p of PROFILE) expect(startAnsicht(p), p).toBe(p === "chefin" && ansichtenVon(p).includes("gfaufgaben") ? "gfaufgaben" : vorher[p]);
    expect(startAnsicht("chefin")).toBe("gfaufgaben");
  });
});
