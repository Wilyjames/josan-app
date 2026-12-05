// ============================================================
//  M10-B2 (04.12) · CIRCUIT RECHNUNGEN — « GELDEINGANG JE BAUSTELLE » NE PERD
//  PLUS DE CENTIME.
//
//  `geldeingangJeBaustelle` (erloesSchicht.js, écran G1) arrondissait l'Erlös
//  de CHAQUE Einsatz au centime, puis sommait : une facture encaissée de
//  100,00 € répartie sur trois Schichten (33,333… chacune) donnait 99,99 € à
//  la ligne du chantier et au total, alors que la même ligne affiche la
//  facture à 100,00 €. On somme d'abord, on arrondit une fois par ligne.
//  DONNÉES INVENTÉES.
// ============================================================
import { it, expect } from "vitest";
import { geldeingangJeBaustelle } from "../erloesSchicht.js";
import { emptyBlock } from "../../../lib/woche.js";
import { mitStandardStammdaten } from "../../../lib/stammdaten.js";

function welt(betrag) {
  const b = emptyBlock();
  b.pers = [{ perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  for (const d of [0, 1, 2]) {
    b.titles[d] = "BAU-001"; b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "InfraGo", anr: "A-100" };
    b.pers[0].perDay[d] = { funktion: "100 SI", gemeldet: "Anna Weber", abgerechnet: "", auto: "" };
  }
  b.rechnr = "26001";
  const week = { tag: "10.08-16.08.26", monday: new Date(2026, 7, 10).toISOString(), blocks: [b] };
  const data = { stammdaten: mitStandardStammdaten({ ma: [{ id: "ma-1", name: "Anna Weber", funktion: "100 SI" }] }), weeks: [week] };
  const rechnreg = { rows: [{ nr: "26001", anr: "A-100", von: null, bis: null, netto: betrag, brutto: betrag * 1.19, eingNetto: betrag, offen: 0, status: "bez.", baustelle: "BAU-001" }] };
  return geldeingangJeBaustelle({ data, rechnreg, zuordnung: {}, week, an: false });
}

it("100,00 € encaissés sur trois Schichten : la ligne et le total disent 100,00 €", () => {
  const r = welt(100);
  expect(r.zeilen.map((z) => [z.baustelle, z.geldeingang])).toEqual([["BAU-001", 100]]);
  expect(r.gesamt).toBe(100);
});

it("témoin · un montant divisible (1 100 €) reste exact", () => {
  expect(welt(1100).gesamt).toBe(1100);
});
