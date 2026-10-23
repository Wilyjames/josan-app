// ============================================================
//  BUGS-947 / L12 · S167-6 (MEDIUM) — « LA MEME RETENUE PRISE SUR DEUX
//  LIGNES ».
//
//  `mitAbzuegen` fait se rencontrer deux chemins vers une coupe : le NOM
//  de la ligne de paie, et le `maId` ecrit a la porte de la coupe, traduit
//  en nom par `nachId` (la reparation du 03.09 : « un nom absent a la
//  source faisait atterrir l'euro a cote de l'homme »).
//
//  `verbraucht` existait, et la boucle du bas s'en servait deja pour ne
//  pas ouvrir une ligne fantome. Mais `abzugFuer` LUI-MEME ne le
//  consultait pas. Deux lignes de paie qui atteignent la MEME coupe —
//  l'une par le nom, l'autre par l'identifiant : un homme renomme, ou
//  deux homonymes — ajoutaient donc toutes les deux le meme montant. La
//  retenue etait prise DEUX FOIS, et le total des virements la comptait
//  deux fois.
//
//  C'est le constat d'argent le plus simple a ne pas voir : chaque ligne,
//  prise seule, est juste.
// ============================================================
import { describe, it, expect } from "vitest";
import { mitAbzuegen } from "../../../modules/lohn/logic.js";

/** La carte des coupes telle que `abzuegeJeMitarbeiter` la rend : un
 *  `Map<nom, euros>`, plus l'index non enumerable `nachId`. */
const karte = (parNom, parId) => {
  const m = new Map(Object.entries(parNom));
  Object.defineProperty(m, "nachId", { value: new Map(Object.entries(parId || {})),
    enumerable: false });
  return m;
};
const zeile = (name, maId, brutto) => ({ name, maId, brutto, count: 1, netMin: 480,
  grund: brutto, zuschlagSum: 0, ausfallMin: 0, istCount: 0, ohneSatz: 0,
  zuschlaege: {}, rows: [], katStunden: 0, katBetrag: 0, katJe: {}, vma: 0 });
const res = (rows) => ({ monat: "2026-09", rows, rundung: "none",
  summe: { brutto: rows.reduce((s, r) => s + r.brutto, 0) } });

describe("S167-6 · une coupe consommee ne se reprend pas", () => {
  it("deux homonymes, une seule coupe de 300 € : elle est prise UNE fois", () => {
    // La coupe est rangee sous le nom « Anna Mueller », et `nachId` dit que le
    // maId « m2 » renvoie a ce meme nom : les DEUX lignes l'atteignent.
    const r = mitAbzuegen(
      res([zeile("Anna Mueller", "m1", 2000), zeile("Anna Mueller", "m2", 1800)]),
      karte({ "anna mueller": 300 }, { m2: "Anna Mueller" }));
    const total = r.rows.reduce((s, x) => s + x.abzuege, 0);
    expect(total, "300 € coupes une fois, pas 600 €").toBe(300);
    expect(r.summe.abzuege).toBe(300);
  });

  it("…et le total a virer suit : un seul des deux la porte", () => {
    const r = mitAbzuegen(
      res([zeile("Anna Mueller", "m1", 2000), zeile("Anna Mueller", "m2", 1800)]),
      karte({ "anna mueller": 300 }, { m2: "Anna Mueller" }));
    const avec = r.rows.filter((x) => x.abzuege > 0);
    expect(avec).toHaveLength(1);
    expect(r.summe.auszahlung, "2000 + 1800 − 300").toBe(3500);
  });

  it("un homme renomme : la coupe sous l'ancien nom n'est pas doublee", () => {
    const r = mitAbzuegen(
      res([zeile("Anna Klein", "m1", 2000), zeile("Anna Mueller", "m1", 0)]),
      karte({ "anna mueller": 150 }, { m1: "Anna Mueller" }));
    expect(r.rows.reduce((s, x) => s + x.abzuege, 0)).toBe(150);
  });

  it("DEUX coupes distinctes restent deux coupes — la garde ne mange rien", () => {
    const r = mitAbzuegen(
      res([zeile("Anna Mueller", "m1", 2000), zeile("Bernd Klein", "m2", 1800)]),
      karte({ "anna mueller": 300, "bernd klein": 120 }, {}));
    expect(r.rows.find((x) => x.name === "Anna Mueller").abzuege).toBe(300);
    expect(r.rows.find((x) => x.name === "Bernd Klein").abzuege).toBe(120);
    expect(r.summe.abzuege).toBe(420);
  });

  it("une coupe qu'AUCUNE ligne ne porte ouvre encore sa ligne — rien ne disparait", () => {
    const r = mitAbzuegen(res([zeile("Anna Mueller", "m1", 2000)]),
      karte({ "max mustermann": 300 }, {}));
    // `namensRoh` n'est pas alimenté par cette carte de banc : la ligne
    // fantome porte alors la CLE, ce qui est le repli ecrit dans la source
    // (`namensRoh.get(k) || k`). Ce qu'on mesure ici est qu'elle EXISTE.
    const leer = r.rows.find((x) => x.ohneEinsatz);
    expect(leer, "l'argent coupe a toujours une ligne ou se poser").toBeTruthy();
    expect(leer.abzuege).toBe(300);
    expect(leer.brutto).toBe(0);
  });
});
