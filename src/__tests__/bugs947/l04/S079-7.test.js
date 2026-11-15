// ============================================================
//  BUGS-947 · L04 · S079-7 — LA PIECE D UNE GRAPPE NE SE VOYAIT QUE DEPUIS
//  SON PREMIER KASTEN.  `src/lib/sakra-mappe.js` dokumenteDerSchicht (L498).
//
//  L egalite stricte `txt(dok.baustelle) === "<weekTag>|<block>"` cachait un
//  LN de grappe a toutes les Schichten des AUTRES Kaesten de la meme grappe —
//  alors que `einsaetzeDesDokuments` (correctif du 06.10) les COMPTE, et que
//  la porte voisine `checklisteDerSchicht` interroge l APPARTENANCE et non le
//  nom. L homme sur la voie, dans le second Kasten, ne voyait pas la feuille
//  qu il doit signer, et le Bauueberwacher ne pouvait pas signer sur son
//  appareil.
//
//  Le banc joue la vraie porte sur une grappe de deux Kaesten, et ③ garde
//  l ancienne voie d acces : ce test AJOUTE des pieces, il n en retire aucune.
// ============================================================
import { describe, it, expect } from "vitest";
import { dokumenteDerSchicht, einsaetzeDesDokuments } from "../../../lib/sakra-mappe.js";
import { LNW_VORLAGE_ID } from "../../../lib/lnwVordruck.js";

const LEER = {};
const tage = (fn) => Array.from({ length: 7 }, (_, d) => fn(d));
const kasten = (titel, nom, funktion) => ({
  titles: tage(() => titel),
  days: tage((d) => (d < 2 ? { uhrzeit: "07:00-19:00", kunde: "InfraGo", anr: "A-2291" } : LEER)),
  pers: [{ perDay: tage((d) => (d < 2 ? { gemeldet: nom, funktion } : LEER)) }],
});

// UNE grappe, DEUX Kaesten : le meme chantier, deux postes.
const WOCHE = { tag: "KW40", monday: new Date("2026-09-28T00:00:00"), blocks: [
  kasten("Kaiserslautern Hbf", "Arvid Brachfeld", "150 SA"),
  kasten("Kaiserslautern Hbf", "Joris Fernbach", "325 BÜP"),
] };
const DATA = { weeks: [WOCHE], stammdaten: { mitarbeiter: [] } };

// Un LN « je Baustelle, fuer den gesamten Leistungszeitraum » : une PLAGE de
// dates, donc toute la grappe — et il est rattache au PREMIER Kasten.
const LN = { id: "ln1", wurzel: "ln1", version: 1, vorlage: LNW_VORLAGE_ID("infrago"),
  zustand: "Entwurf", baustelle: "KW40|0", anr: "A-2291",
  zeitraum: { von: "2026-09-28", bis: "2026-09-29" } };

const schicht = (block, name) => ({ weekTag: "KW40", block, tag: 0, name,
  funktion: block === 0 ? "150 SA" : "325 BÜP" });

describe("BUGS-947 L04 · S079-7 · un LN de grappe se voit depuis chacun de ses Kaesten", () => {
  it("① le monde du banc rattache bien le LN aux DEUX Kaesten (sans quoi le banc ne prouve rien)", () => {
    const blocks = new Set((einsaetzeDesDokuments(DATA, LN) || []).map((e) => String(e.block)));
    expect([...blocks].sort()).toEqual(["0", "1"]);
  });

  it("② la Schicht du SECOND Kasten voit la feuille qu elle doit signer", () => {
    const r = dokumenteDerSchicht(DATA, schicht(1, "Joris Fernbach"), [LN],
      { name: "Joris Fernbach", maId: "" });
    expect(r.gemessen).toBe(true);
    expect(r.liste.map((d) => d.id), "le Bauueberwacher du second poste").toContain("ln1");
  });

  it("③ et la voie d acces d avant tient toujours : le premier Kasten la voit aussi", () => {
    const r = dokumenteDerSchicht(DATA, schicht(0, "Arvid Brachfeld"), [LN],
      { name: "Arvid Brachfeld", maId: "" });
    expect(r.liste.map((d) => d.id)).toContain("ln1");
  });

  it("④ une Schicht d un AUTRE chantier ne la voit pas pour autant", () => {
    const autre = { tag: "KW41", monday: new Date("2026-10-05T00:00:00"),
      blocks: [kasten("Speyer Bf", "Sverre Morgental", "150 SA")] };
    const data2 = { weeks: [WOCHE, autre], stammdaten: { mitarbeiter: [] } };
    const r = dokumenteDerSchicht(data2, { weekTag: "KW41", block: 0, tag: 0, name: "Sverre Morgental", funktion: "150 SA" },
      [LN], { name: "Sverre Morgental", maId: "" });
    expect(r.liste.map((d) => d.id), "l appartenance, pas l a-peu-pres").not.toContain("ln1");
  });
});
