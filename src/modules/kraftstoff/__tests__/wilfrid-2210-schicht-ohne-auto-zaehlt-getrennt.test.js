// ============================================================
//  ORDRE DE LE PROPRIÉTAIRE, 22.10.2026 (ses mots, dits a la ligne Kraftstoff, puis
//  confies au coordinateur cloud) :
//  « et les autres demandes..ceux que le einsatzleiter n a pas cocher mit
//  auto est egalement a part ».
//
//  L estimation de la semaine se fonde STRICTEMENT sur la case « Auto » du
//  Baustellenkasten (clauses 416/419). Ce qui s en defalque doit donc etre
//  de la meme espece : un Tankgeld verse pour une Schicht ou l Einsatzplaner
//  a coche « Auto ». Une demande liee a une Schicht SANS « Auto » ne
//  grignote pas l estimation : elle compte a part, sous son propre nom,
//  comme les motifs hors planning — mais pas avec eux, car ce n est pas un
//  motif, c est une Schicht du plan sans voiture.
//
//  Avant le correctif, `wochenVerbrauch` ne regardait que la semaine de la
//  Schicht : toute demande liee tombait dans `ausgezahlt`.
// ============================================================
import { describe, it, expect } from "vitest";
import { wochenVerbrauch } from "../verbrauchSchaetzung.js";
import { matrixSchreiben, MATRIX_ART, LAGE } from "../../einsatzsteuerung/logic.js";

const MA = [
  { id: "ma-1", name: "Anna Fahrer", start: "Hauptstr. 1, 67346 Speyer" },
  { id: "ma-2", name: "Bert Ohneauto", start: "Ringstr. 2, 68159 Mannheim" },
  { id: "ma-3", name: "Cem Mitfahrer", start: "Am Ring 3, 68159 Mannheim" },
];
const BAU = "Bahnhofstr. 5, 76131 Karlsruhe";
const zelle = (gemeldet, maId, auto = "X") => ({ gemeldet, maId, auto, funktion: "SAKRA" });

// Anna conduit lundi et mardi ; Bert conduit lundi, PAS mardi ; Cem n a
// jamais « Auto » de la semaine.
function woche() {
  const leer = {};
  return {
    tag: "KW41-2026", monday: "2026-10-05",
    blocks: [{
      titles: ["Karlsruhe Hbf", "", "", "", "", "", ""], addr: BAU,
      days: [{ uhrzeit: "06:00-14:00", status: "Erfolgreich" }, { uhrzeit: "06:00-14:00", status: "Erfolgreich" }, leer, leer, leer, leer, leer],
      pers: [
        { perDay: [zelle("Anna Fahrer", "ma-1"), zelle("Anna Fahrer", "ma-1"), {}, {}, {}, {}, {}] },
        { perDay: [zelle("Bert Ohneauto", "ma-2"), zelle("Bert Ohneauto", "ma-2", ""), {}, {}, {}, {}, {}] },
        { perDay: [zelle("Cem Mitfahrer", "ma-3", ""), {}, {}, {}, {}, {}, {}] },
      ],
    }],
  };
}
const matrixMit = (von, km) =>
  matrixSchreiben({}, { art: MATRIX_ART.MA_BAU, von, nach: BAU }, { km, lage: LAGE.BERECHNET || "berechnet", quelle: "test", am: "2026-10-01" });
const FZ = [
  { id: "fz-1", kennzeichen: "SP-JS 1", mitarbeiterId: "ma-1", verbrauch: 6 },
  { id: "fz-2", kennzeichen: "SP-JS 2", mitarbeiterId: null, verbrauch: 10 },
];
const basis = {
  week: woche(), mitarbeiter: MA, fahrzeuge: FZ, preisEurL: 2,
  matrix: { ...matrixMit(MA[0].start, 50), ...matrixMit(MA[1].start, 25), ...matrixMit(MA[2].start, 25) },
};
const zeile = (w, maId) => w.zeilen.find((z) => z.maId === maId);

describe("le propriétaire 22.10 · une Schicht sans « Auto » compte a part, jamais sur l estimation", () => {
  it("Bert : le Tankgeld de lundi (Auto) se defalque, celui de mardi (sans Auto) compte a part", () => {
    const anfragen = [
      { id: "b1", maId: "ma-2", name: "Bert Ohneauto", status: "angenommen", schichtId: "KW41-2026_0_0_1", betragFreigegeben: 6 },
      { id: "b2", maId: "ma-2", name: "Bert Ohneauto", status: "angenommen", schichtId: "KW41-2026_0_1_1", betragFreigegeben: 9 },
    ];
    const bert = zeile(wochenVerbrauch({ ...basis, anfragen }), "ma-2");
    // 50 km x 8 l/100 = 4 l ; 8 EUR d estimation, un seul trajet (lundi).
    expect(bert.schaetzung.eur).toBe(8);
    expect(bert.ausgezahlt).toBe(6);
    expect(bert.ohneAuto).toBe(9);
    // Verdict C.rel-cet 20261107T122132Z-C_rel-cet-B_krest-8qwd (B-1) : la defalque 416/419 s appelle restSchaetzung ; `rest` = Geld - Beleg (decision Inhaber, bus yjad).
    expect(bert.restSchaetzung).toBe(2);
    expect(bert.abweichungPz).toBe(-25);
    expect(bert.ueberSchwelle).toBe(false);
    // Ce n est pas un motif hors planning : les quatre motifs restent vides.
    expect(bert.ausserhalb.summe).toBe(0);
  });

  it("le Tankgeld sans Auto ne fait pas sonner l alerte du depassement", () => {
    // Sans le correctif : 6 + 9 = 15 EUR contre 8 EUR estimes, +87,5 % → alerte.
    const anfragen = [
      { id: "b1", maId: "ma-2", name: "Bert Ohneauto", status: "angenommen", schichtId: "KW41-2026_0_0_1", betragFreigegeben: 6 },
      { id: "b2", maId: "ma-2", name: "Bert Ohneauto", status: "abgeschlossen", schichtId: "KW41-2026_0_1_1", betragFreigegeben: 9 },
    ];
    const w = wochenVerbrauch({ ...basis, anfragen });
    expect(zeile(w, "ma-2").ueberSchwelle).toBe(false);
  });

  it("Cem, jamais « Auto » de la semaine : sa ligne existe, tout son argent est a part, aucune estimation", () => {
    const anfragen = [
      { id: "c1", maId: "ma-3", name: "Cem Mitfahrer", status: "angenommen", schichtId: "KW41-2026_0_0_2", betragFreigegeben: 12.5 },
    ];
    const cem = zeile(wochenVerbrauch({ ...basis, anfragen }), "ma-3");
    expect(cem).toBeTruthy();
    expect(cem.schaetzung.fahrten).toBe(0);
    expect(cem.ausgezahlt).toBe(0);
    expect(cem.ohneAuto).toBe(12.5);
    expect(cem.rest).toBeNull();
  });

  it("une demande hors planning reste sous son motif, pas sous « sans Auto »", () => {
    const anfragen = [
      { id: "b3", maId: "ma-2", name: "Bert Ohneauto", status: "angenommen", besonderheit: true, motiv: "werkstatt",
        besonderheitGrund: "Werkstatt", betragFreigegeben: 15, createdAt: "2026-10-06T09:00:00" },
    ];
    const bert = zeile(wochenVerbrauch({ ...basis, anfragen }), "ma-2");
    expect(bert.ausserhalb).toMatchObject({ werkstatt: 15, summe: 15 });
    expect(bert.ohneAuto).toBe(0);
    expect(bert.ausgezahlt).toBe(0);
  });

  it("une demande refusee ou ouverte ne coute rien, avec ou sans Auto", () => {
    const anfragen = [
      { id: "b4", maId: "ma-2", name: "Bert Ohneauto", status: "eingereicht", schichtId: "KW41-2026_0_1_1", betragVorschlag: 40 },
      { id: "b5", maId: "ma-2", name: "Bert Ohneauto", status: "abgelehnt", schichtId: "KW41-2026_0_1_1", betragVorschlag: 40 },
    ];
    const bert = zeile(wochenVerbrauch({ ...basis, anfragen }), "ma-2");
    expect(bert.ohneAuto).toBe(0);
    expect(bert.ausgezahlt).toBe(0);
  });

  it("au centime : trois demandes sans Auto ne derivent pas", () => {
    const anfragen = [0.1, 0.2, 0.3].map((b, i) => ({
      id: "d" + i, maId: "ma-3", name: "Cem Mitfahrer", status: "angenommen", schichtId: "KW41-2026_0_0_2", betragFreigegeben: b,
    }));
    expect(zeile(wochenVerbrauch({ ...basis, anfragen }), "ma-3").ohneAuto).toBe(0.6);
  });
});
