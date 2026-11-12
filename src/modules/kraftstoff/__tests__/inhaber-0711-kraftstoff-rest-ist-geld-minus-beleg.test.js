// ============================================================
//  DECISION INHABER (lot kraftstoff-rest, 07.11.2026) — LE RESTE.
//  « le reste c est l argent qu il a recu - l argent qu il a reellement
//  depense pour la transaction dont il a fait l Anfrage » (le propriétaire).
//  Avant : Rest = Schaetzung - Ausgezahlt (Schicht). Desormais :
//  Rest = somme (ausgezahlt - Tankbeleg) des Anfragen PAYEES de la semaine ;
//  une payee sans Beleg se dit « Tankbeleg fehlt » et n entre pas dans la somme.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { restDerAnfragen, wochenVerbrauch } from "../verbrauchSchaetzung.js";
import { matrixSchreiben, MATRIX_ART, LAGE } from "../../einsatzsteuerung/logic.js";

const bezahlt = (id, betrag, beleg) => ({ id, status: "ausgezahlt", transaktion: { betrag }, beleg });
const mitBeleg = (b) => ({ status: "eingereicht", belegBetrag: b });

describe("restDerAnfragen — le juge pur", () => {
  it("① payee avec Beleg : ausgezahlt - Beleg", () => {
    expect(restDerAnfragen([bezahlt("a", 40, mitBeleg(35.5))])).toEqual({ rest: 4.5, mitBeleg: 1, ohneBeleg: [] });
  });
  it("② payee sans Beleg : hors somme, « Tankbeleg fehlt »", () => {
    const r = restDerAnfragen([bezahlt("a", 40, { status: "fehlt" }), bezahlt("b", 25, undefined)]);
    expect(r.rest).toBeNull();
    expect(r.ohneBeleg).toEqual([{ id: "a", ausgezahlt: 40 }, { id: "b", ausgezahlt: 25 }]);
  });
  it("③ non payee (aucune transaction) : nulle part", () => {
    const r = restDerAnfragen([{ id: "n", status: "angenommen", betragFreigegeben: 30, beleg: mitBeleg(10) }]);
    expect(r).toEqual({ rest: null, mitBeleg: 0, ohneBeleg: [] });
  });
  it("④ plusieurs Anfragen : la somme au cent, la sans-Beleg a part", () => {
    const r = restDerAnfragen([
      bezahlt("a", 40, mitBeleg(35.5)), bezahlt("b", 20.1, mitBeleg(20.3)),
      bezahlt("c", 15, { status: "fehlt" }), { id: "d", status: "angenommen", betragFreigegeben: 99 },
    ]);
    expect(r.rest).toBe(4.3);
    expect(r.mitBeleg).toBe(2);
    expect(r.ohneBeleg).toEqual([{ id: "c", ausgezahlt: 15 }]);
  });
  it("⑤ semaine vide : pas de reste invente", () => {
    expect(restDerAnfragen([])).toEqual({ rest: null, mitBeleg: 0, ohneBeleg: [] });
    expect(restDerAnfragen(undefined)).toEqual({ rest: null, mitBeleg: 0, ohneBeleg: [] });
  });
  it("⑥ Beleg superieur a ausgezahlt : reste negatif, garde tel quel", () => {
    expect(restDerAnfragen([bezahlt("a", 30, mitBeleg(42.75))]).rest).toBe(-12.75);
  });
  it("le montant sans transaction.betrag se lit sur betragFreigegeben ; 0,00 EUR verse sans Beleg n est pas « fehlt »", () => {
    const r = restDerAnfragen([
      { id: "a", transaktion: {}, betragFreigegeben: 20, beleg: mitBeleg(18) },
      bezahlt("z", 0, { status: "fehlt" }),
    ]);
    expect(r).toEqual({ rest: 2, mitBeleg: 1, ohneBeleg: [] });
  });
});

// La ligne de la semaine porte ce juge, et plus « Schaetzung - Ausgezahlt ».
const MA = [{ id: "ma-1", name: "Anna Fahrer", start: "Hauptstr. 1, 67346 Speyer" }];
const BAU = "Bahnhofstr. 5, 76131 Karlsruhe";
const woche = () => ({
  tag: "KW41-2026", monday: "2026-10-05",
  blocks: [{ titles: ["Karlsruhe Hbf", "", "", "", "", "", ""], addr: BAU,
    days: [{ uhrzeit: "06:00-14:00", status: "Erfolgreich" }, {}, {}, {}, {}, {}, {}],
    pers: [{ perDay: [{ gemeldet: "Anna Fahrer", maId: "ma-1", auto: "X", funktion: "SAKRA" }, {}, {}, {}, {}, {}, {}] }] }],
});
const matrix = matrixSchreiben({}, { art: MATRIX_ART.MA_BAU, von: MA[0].start, nach: BAU },
  { km: 50, lage: LAGE.BERECHNET || "berechnet", quelle: "test", am: "2026-10-01" });
const basis = { week: woche(), mitarbeiter: MA, matrix, fahrzeuge: [{ id: "fz", mitarbeiterId: "ma-1", verbrauch: 6 }], preisEurL: 2 };

describe("wochenVerbrauch — Rest = Geld - Beleg", () => {
  it("le reste de la ligne ne depend plus de l estimation", () => {
    const anfragen = [
      { id: "a1", maId: "ma-1", name: "Anna Fahrer", status: "ausgezahlt", schichtId: "KW41-2026_0_0_0",
        betragFreigegeben: 30, transaktion: { betrag: 30 }, beleg: mitBeleg(26) },
      { id: "a2", maId: "ma-1", name: "Anna Fahrer", status: "ausgezahlt", besonderheit: true, motiv: "werkstatt",
        besonderheitGrund: "Werkstatt", betragFreigegeben: 10, transaktion: { betrag: 10 }, beleg: { status: "fehlt" },
        createdAt: "2026-10-06T09:00:00" },
    ];
    const anna = wochenVerbrauch({ ...basis, anfragen }).zeilen.find((z) => z.maId === "ma-1");
    expect(anna.schaetzung.eur).toBe(12);   // l estimation est toujours la
    expect(anna.rest).toBe(4);              // 30 - 26, pas 12 - 30
    expect(anna.restOhneBeleg).toEqual([{ id: "a2", ausgezahlt: 10 }]);
    // Verdict C.rel-cet 20261107T122132Z-C_rel-cet-B_krest-8qwd : la defalque 416/419 coexiste, negatif visible.
    expect(anna.restSchaetzung).toBe(-18);   // 12 - 30 (Schicht seule ; Werkstatt hors plan)
  });
  it("l ecran dit « Tankbeleg fehlt » a cote du reste", () => {
    const src = readFileSync(new URL("../components/VerbrauchWoche.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/restOhneBeleg[\s\S]{0,200}tt\("Tankbeleg fehlt"\)/);
    expect(src, "la defalque garde son libelle distinct").toMatch(/tt\("Schätzung − Ausgezahlt"\)[\s\S]{0,120}tt\("Rest"\)/);
    expect(src).toMatch(/<td><RestSchaetzung z=\{z\} \/><\/td>/);
  });
});
