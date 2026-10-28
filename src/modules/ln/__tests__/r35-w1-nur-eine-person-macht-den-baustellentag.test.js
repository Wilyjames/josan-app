// ============================================================
//  R35 · W1-Rest (Retest Staging S2, KW45) — la Bilanz disait « 32 Baustellen-
//  Tage · 1 Schicht · 32 OHNE LN ». Rohform plan:week:02.11-08.11.26 (packée) :
//  des blocs {a, rn, t[7], d[7], p, m} ; d[tag] à 17 cases ([0] uhrzeit,
//  [1] kunde, [15] {geplant:true}, [16] {am, von}) ; p = lignes de personnes à
//  7 tuples [funktion, "", "", ""] SANS nom. Bloc 0 : un jour 08:00–16:30, 4
//  lignes dont 2 « funktion seule ». Bloc 2 : p:[] mais heure / kunde / geplant.
//  RÈGLE (Écran, acceptée par la coordination) : un Baustellen-Tag compte pour
//  « Baustellen-Tage » et « ohne LN/RE » seulement si une PERSONNE y est posée
//  (ou si un LN / une RE existe déjà). La Bilanz lit computeWeek (App.jsx,
//  {basis:"geplant"}) ; les chiffres zaehlend (Lohn, Zahlen-Cockpit) ne bougent pas.
// ============================================================
import { describe, it, expect } from "vitest";
import { unpackWeek, computeWeek } from "../../../lib/woche.js";
import { lnManagementListe } from "../management.js";

const leer = () => Array(14).fill("");
const tag = (uhrzeit, kunde, { ln = "", re = "" } = {}) => {
  const a = leer(); a[0] = uhrzeit; a[1] = kunde; a[3] = ln; a[5] = re;
  return [...a, "", { geplant: true }, { am: "2026-10-27T10:00:00.000Z", von: "Dispo" }];
};
const nurFunktion = () => Array(7).fill(null).map(() => ["100", "", "", ""]);
const leereZeile = () => Array(7).fill(null).map(() => ["", "", "", ""]);
const block = (titel, d0, p) => ({ a: "", rn: "", t: [titel, "", "", "", "", "", ""], d: [d0, ...Array(6).fill(null).map(leer)], p, m: [] });

function rohKw45() {
  const blocks = [];
  blocks.push(block("ECRAN-TEST", tag("08:00-16:30", "DB InfraGO"), [nurFunktion(), nurFunktion(), leereZeile(), leereZeile()]));
  const mitPerson = nurFunktion(); mitPerson[0] = ["100", "Jonas Weber", "", ""];
  blocks.push(block("ECRAN-TEST Nord", tag("06:00-14:00", "DB InfraGO"), [mitPerson]));
  for (let i = 0; i < 30; i++) blocks.push(block(`Musterstadt ${i}`, tag("07:00-15:00", "DB InfraGO"), []));
  blocks.push(block("Mit LN, ohne Person", tag("07:00-15:00", "DB InfraGO", { ln: "X" }), []));
  return { tag: "02.11-08.11.26", monday: new Date(2026, 10, 2).toISOString(), blocks };
}

describe("R35 · W1-Rest — seule une personne (ou un LN/RE déjà là) fait un Baustellen-Tag", () => {
  const W = unpackWeek(rohKw45());

  it("la Bilanz (geplant) : 2 Baustellen-Tage, 1 ohne LN — plus 32", () => {
    const S = computeWeek(W, (e) => e.ab || e.gm, { basis: "geplant" });
    expect(S.bstTage).toBe(2);
    expect(S.oLN, "le jour qui a son LN n'est pas « ohne LN »").toBe(1);
    expect(S.oRE).toBe(2);
    expect(S.schichten).toBe(1);
  });

  it("la file « ohne LN/RE » ne liste que ces deux jours", () => {
    const l = lnManagementListe(W);
    expect(l.map((e) => W.blocks[e.bi].titles[0]).sort()).toEqual(["ECRAN-TEST Nord", "Mit LN, ohne Person"]);
  });

  it("les chiffres zaehlend (Lohn, Zahlen-Cockpit) ne bougent pas : 1 Schicht, 8 h, 1 Mitarbeiter", () => {
    const S = computeWeek(W);
    expect([S.schichten, S.maCount]).toEqual([1, 1]);
    expect(S.net).toBeGreaterThan(0);
  });
});
