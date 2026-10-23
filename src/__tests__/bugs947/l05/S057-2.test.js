//  S057-2 (MEDIUM) — une Schicht ANNULEE designait quand meme son
//  destinataire.
//
//  Le statut de la Schicht n'etait lu ni par `dokumentEmpfaenger`, ni par
//  `sakrasDesTeams`, ni par l'appelant des ecrans de la phase C. Deux degats
//  d'un seul coup : le Sakra d'une Schicht annulee recevait le document, et il
//  EMPECHAIT le repli sur l'equipe — une Schicht sans Sakra fait repondre
//  toute son equipe, sauf que celle-la en avait un, sur une Schicht qui n'a
//  pas eu lieu.
import { describe, it, expect } from "vitest";
import { dokumentEmpfaenger, EMPFANG_GRUND } from "../../../lib/dokument/teilen.js";

const SD = { mitarbeiter: [
  { id: "m1", name: "Alain Nguemnang", tel: "+49 1" },
  { id: "m2", name: "Malik Sow", tel: "+49 2" },
  { id: "m3", name: "Gerda Muster", tel: "+49 3" },
] };
const e = (name, funktion, over = {}) => ({
  name, funktion, weekTag: "28.09-04.10.26", block: 0, tag: 3, status: "", ...over,
});

describe("S057-2 — une Schicht annulee ne designe personne", () => {
  it("le Sakra d'une Schicht annulee n'est pas destinataire", () => {
    const r = dokumentEmpfaenger([
      e("Alain Nguemnang", "150 SA", { status: "Storniert" }),
      e("Malik Sow", "200 ARB", { status: "Storniert" }),
    ], SD);
    expect(r).toEqual([]);
  });

  it("une Schicht annulee n'empeche plus le repli sur l'equipe d'une autre", () => {
    //  Jour 3 : annulee, avec un Sakra. Jour 4 : tenue, SANS Sakra — toute
    //  son equipe repond. Le Sakra du jour annule ne doit pas sortir.
    const r = dokumentEmpfaenger([
      e("Alain Nguemnang", "150 SA", { status: "Storniert" }),
      e("Malik Sow", "200 ARB", { tag: 4 }),
      e("Gerda Muster", "200 ARB", { tag: 4 }),
    ], SD);
    expect(r.map((x) => x.name)).toEqual(["Gerda Muster", "Malik Sow"]);
    expect(r.every((x) => x.grund === EMPFANG_GRUND.TEAM)).toBe(true);
  });

  it("une Schicht tenue designe toujours son Sakra", () => {
    const r = dokumentEmpfaenger([
      e("Alain Nguemnang", "150 SA"),
      e("Malik Sow", "200 ARB"),
    ], SD);
    expect(r.map((x) => x.name)).toEqual(["Alain Nguemnang"]);
    expect(r[0].grund).toBe(EMPFANG_GRUND.SAKRA);
  });

  it("un statut quelconque n'est pas une annulation", () => {
    const r = dokumentEmpfaenger([e("Alain Nguemnang", "150 SA", { status: "Erfolgreich" })], SD);
    expect(r.map((x) => x.name)).toEqual(["Alain Nguemnang"]);
  });
});
