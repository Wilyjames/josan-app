// P48 · 14.11.2026 (train 42, M2.a2-droits) — lohn.urlaubkuerzung_entscheiden dans le catalogue du client.
// Texte et standard = 20261113433310 (B5) ; la Geschäftsführung (chefin) s'y ajoute SEULEMENT sous
// read_from["lohn:urlaub_kuerzung_entscheidung"] = "an", comme 20261113433790 (GF-05) côté serveur.
// Rouge sans P48 : le code ne connaît pas le droit (standardRollen → null).
import { describe, it, expect, afterEach } from "vitest";
import { standardRollen, standardMatrix, rechteKatalog } from "../../lib/rechteKatalog.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";

const R = "lohn.urlaubkuerzung_entscheiden";
afterEach(() => schalterLeserSetzen(null));

describe("P48 · Urlaubskürzung : le droit et son standard", () => {
  it("le catalogue connaît le droit, au texte de 433310 (art sonder, groupe Lohn, master inentziehbar)", () => {
    const e = rechteKatalog().find((x) => x.recht === R);
    expect(e, "P48 : le droit manque au catalogue du client").toBeTruthy();
    expect(e).toMatchObject({ art: "sonder", gruppe: "Lohn", label: "Kürzung des Urlaubsanspruchs entscheiden", unentziehbar: ["master"] });
  });
  it("interrupteur AUS (aucune carte) : standard [master, lohn] = 433310 ; la GF ne l'a pas", () => {
    expect(standardRollen(R)).toEqual(["master", "lohn"]);
    expect(standardMatrix().chefin.has(R)).toBe(false);
  });
  it("une autre valeur que « an » (« ein », « aus ») : toujours sans la GF", () => {
    for (const v of ["ein", "aus", "AN", true]) {
      schalterLeserSetzen(() => ({ "lohn:urlaub_kuerzung_entscheidung": v }));
      expect(standardRollen(R), String(v)).toEqual(["master", "lohn"]);
    }
  });
  it("interrupteur AN : standard [master, lohn, chefin] = 433790 ; « Standard wiederherstellen » le rend à la GF", () => {
    schalterLeserSetzen(() => ({ "lohn:urlaub_kuerzung_entscheidung": "an" }));
    expect(standardRollen(R)).toEqual(["master", "lohn", "chefin"]);
    expect(standardMatrix().chefin.has(R)).toBe(true);
  });
  it("aucun autre droit ne bouge avec cet interrupteur", () => {
    const ohne = rechteKatalog().filter((e) => e.recht !== R).map((e) => [e.recht, e.standard]);
    schalterLeserSetzen(() => ({ "lohn:urlaub_kuerzung_entscheidung": "an" }));
    const mit = rechteKatalog().filter((e) => e.recht !== R).map((e) => [e.recht, e.standard]);
    expect(mit).toEqual(ohne);
  });
  it("un lecteur qui jette : AUS (repli sûr)", () => {
    schalterLeserSetzen(() => { throw new Error("carte illisible"); });
    expect(standardRollen(R)).toEqual(["master", "lohn"]);
  });
});
