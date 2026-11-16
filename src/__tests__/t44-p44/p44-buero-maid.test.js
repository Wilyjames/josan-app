// ============================================================
//  T44 · 41 P44 — LA FICHE DU COMPTE DE BUREAU DANS LE JOURNAL.
//
//  App.jsx:1351 ajoute `maId` à l'acteur du journal d'un compte de BUREAU, à
//  la même source que la session MA (`account.mitarbeiter_id`). Ce qui est
//  ÉCRIT change, donc la clé `verlauf:buero_maid`, livrée AUS.
//
//  CE QUE L'AUS DOIT GARANTIR N'EST PAS « UNE CHAÎNE VIDE » : c'est AUCUN
//  CHAMP. Un `maId: ""` dans le journal serait déjà une forme neuve, et les
//  lecteurs du journal n'ont pas à la connaître.
// ============================================================
import { afterEach, beforeEach, describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import process from "node:process";

const karte = { wert: {} };
vi.mock("../../data/backendFlag.js", async () => {
  const echt = await vi.importActual("../../data/backendFlag.js");
  return { ...echt, schalterAn: (d) => karte.wert[d] === "an" };
});
const { bueroMaIdFeld, P44_BUERO_MAID_SCHALTER } = await import("../../lib/verlauf.js");

beforeEach(() => { karte.wert = {}; });
afterEach(() => { karte.wert = {}; });

describe("T44 P44 · la place du champ dans la ligne d'App.jsx", () => {
  //  Le dépôt de lignes de M4 posait le champ EN FIN de ligne. Le banc
  //  r33-signatur-je-person (couloir anschlaege) épingle justement cette fin :
  //  `droles:droleList,email:account?.email||""});`. Poser le champ au bout
  //  l'aurait fait virer au rouge. Le champ est donc placé AVANT `droles:` —
  //  aucune collision de clé, donc l'objet est le même, et le banc de l'autre
  //  couloir n'est pas touché. On épingle le geste pour qu'il ne se défasse pas.
  const APP = readFileSync(resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");

  it("le champ est posé AVANT droles, et la fin de ligne reste intacte", () => {
    expect(APP).toMatch(/drole:session\.drole\|\|"",\.\.\.bueroMaIdFeld\(account\?\.mitarbeiter_id\),droles:droleList,/);
    expect(APP).toMatch(/droles:droleList,email:account\?\.email\|\|""\}\);/);
  });

  it("une seule pose, et seulement pour le compte de BUREAU", () => {
    expect(APP.split("bueroMaIdFeld(account?.mitarbeiter_id)").length - 1).toBe(1);
    //  la session MA garde sa propre voie, inchangée
    expect(APP).toMatch(/maId:account\?\.mitarbeiter_id\|\|\(maByName/);
  });
});

describe("T44 P44 · verlauf:buero_maid", () => {
  it("le nom de la clé est celui de la fiche", () => {
    expect(P44_BUERO_MAID_SCHALTER).toBe("verlauf:buero_maid");
  });

  it("ÉTEINT (défaut) : AUCUN champ — pas même une chaîne vide", () => {
    const f = bueroMaIdFeld("ma-7");
    expect(f).toEqual({});
    expect(Object.hasOwn(f, "maId")).toBe(false);
    //  et l'acteur assemblé garde la forme d'aujourd'hui
    expect({ name: "B", rolle: "dispo", ...f }).toEqual({ name: "B", rolle: "dispo" });
  });

  it("clé à une autre valeur que « an » : toujours éteint", () => {
    karte.wert = { "verlauf:buero_maid": "ein" };
    expect(bueroMaIdFeld("ma-7")).toEqual({});
    karte.wert = { "verlauf:buero_maid": true };
    expect(bueroMaIdFeld("ma-7")).toEqual({});
  });

  it("ALLUMÉ : le champ est là, avec la fiche du compte", () => {
    karte.wert = { "verlauf:buero_maid": "an" };
    expect(bueroMaIdFeld("ma-7")).toEqual({ maId: "ma-7" });
  });

  it("ALLUMÉ mais sans fiche : aucun champ inventé, pas de chaîne vide", () => {
    karte.wert = { "verlauf:buero_maid": "an" };
    expect(bueroMaIdFeld("")).toEqual({});
    expect(bueroMaIdFeld(null)).toEqual({});
    expect(bueroMaIdFeld(undefined)).toEqual({});
  });

  it("la carte jette : on reste ÉTEINT, le journal ne tombe pas pour une clé", () => {
    karte.wert = new Proxy({}, { get() { throw new Error("carte injoignable"); } });
    expect(() => bueroMaIdFeld("ma-7")).not.toThrow();
    expect(bueroMaIdFeld("ma-7")).toEqual({});
  });
});
