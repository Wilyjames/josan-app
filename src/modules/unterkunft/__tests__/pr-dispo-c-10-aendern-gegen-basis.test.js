// ============================================================
//  PR-dispo-c-10 (MAJEUR, r28, 11.11.2026) — « ändern » : le formulaire
//  resté ouvert remettait l'ancienne valeur du champ changé par l'autre
//  Disponent (sonde U4 : A met Plätze 9, B — ouvert sur « 4 » — change
//  l'adresse : Plätze retombait à 4, « 2 Feld(er) »).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { hausAenderungGegenBasis, hausAenderungPatch } from "../anlegenMitVertrag.js";

const OFFEN = { name: "Haus Eins", adresse: "Altweg 1", plaetze: 4, kostenMonat: 900 };

describe("PR-dispo-c-10 — le patch contre la photo d'ouverture", () => {
  it("U4 · A a mis 9 places, B change l'adresse : les deux survivent, B n'écrit qu'un champ", () => {
    const frisch = { ...OFFEN, plaetze: 9 };
    const b = { ...OFFEN, adresse: "Neuweg 2" };
    expect(Object.keys(hausAenderungPatch(frisch, b))).toEqual(["adresse", "plaetze"]);   // l'ancien calcul : 2 champs, Plätze remis à 4
    expect(hausAenderungGegenBasis(OFFEN, frisch, b)).toEqual({ patch: { adresse: "Neuweg 2" }, kollision: [] });
  });
  it("le même champ changé des deux côtés, vers deux valeurs : collision nommée, rien à écrire", () => {
    const r = hausAenderungGegenBasis(OFFEN, { ...OFFEN, plaetze: 9 }, { ...OFFEN, plaetze: 6 });
    expect(r.kollision).toEqual(["plaetze"]);
  });
  it("le même champ, la même valeur des deux côtés : ni collision ni écriture", () => {
    expect(hausAenderungGegenBasis(OFFEN, { ...OFFEN, plaetze: 9 }, { ...OFFEN, plaetze: 9 })).toEqual({ patch: {}, kollision: [] });
  });
  it("personne d'autre n'a écrit : le patch d'avant, inchangé", () => {
    expect(hausAenderungGegenBasis(OFFEN, OFFEN, { ...OFFEN, kostenMonat: 950 }).patch).toEqual({ kostenMonat: 950 });
  });
  it("l'écran prend la photo à l'ouverture et calcule contre elle, collision = KOLLISION_MELDUNG", () => {
    const ECRAN = readFileSync(new URL("../components/UnterkunftHaeuser.jsx", import.meta.url), "utf8");
    expect(ECRAN).toMatch(/setAendern\(aendern && aendern\.id === u\.id \? null : \{ id: u\.id, \.\.\.f, basis: f \}\)/);
    expect(ECRAN).toMatch(/hausAenderungGegenBasis\(aendern\.basis \|\| frisch, frisch, aendern,/);
    expect(ECRAN).toMatch(/if \(kollision\.length\) \{ toast && toast\(tt\(KOLLISION_MELDUNG\), "err"\)/);
  });
});
