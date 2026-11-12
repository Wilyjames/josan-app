// ============================================================
//  CLAUSES 416 ET 419 . LOT A A D, LA LOGIQUE PURE.
//  « le repere general c est l estimation de la consommation pour le woche
//  qui s update en temps reels..et chaque montant envoyé se defalque sur
//  l estimation du woche pour avoir un suivie reel » (le propriétaire, CEO, 07.10.2026)
// ============================================================
import { describe, it, expect } from "vitest";
import {
  planFahrten, fahrtSchaetzen, wochenVerbrauch, verbrauchDesMitarbeiters, flottenDurchschnitt,
  motivDerAnfrage, motivFehler, FAHRT_MOTIVE, schichtDesTages, verbrauchAlarme,
  verbrauchPruefPunkte, VERBRAUCH_QUELLE, SCHAETZ_WORT, VERBRAUCH_PRUEF_TYP, wochenTage,
} from "../verbrauchSchaetzung.js";
import { matrixSchreiben, MATRIX_ART, LAGE } from "../../einsatzsteuerung/logic.js";

const MA = [
  { id: "ma-1", name: "Anna Fahrer", start: "Hauptstr. 1, 67346 Speyer" },
  { id: "ma-2", name: "Bert Ohneauto", start: "Ringstr. 2, 68159 Mannheim" },
];
const BAU = "Bahnhofstr. 5, 76131 Karlsruhe";
const tagX = (gemeldet, maId, auto = "X") => ({ gemeldet, maId, auto, funktion: "SAKRA" });

// Une semaine : Anna conduit lundi et mardi, Bert conduit lundi.
function woche() {
  const leer = {};
  return {
    tag: "KW41-2026", monday: "2026-10-05",
    blocks: [{
      titles: ["Karlsruhe Hbf", "", "", "", "", "", ""], addr: BAU,
      days: [{ uhrzeit: "06:00-14:00", status: "Erfolgreich" }, { uhrzeit: "06:00-14:00", status: "Erfolgreich" }, leer, leer, leer, leer, leer],
      pers: [
        { perDay: [tagX("Anna Fahrer", "ma-1"), tagX("Anna Fahrer", "ma-1"), {}, {}, {}, {}, {}] },
        { perDay: [tagX("Bert Ohneauto", "ma-2"), tagX("Bert Ohneauto", "ma-2", ""), {}, {}, {}, {}, {}] },
      ],
    }],
  };
}
function matrixMit(von, km) {
  return matrixSchreiben({}, { art: MATRIX_ART.MA_BAU, von, nach: BAU }, { km, lage: LAGE.BERECHNET || "berechnet", quelle: "test", am: "2026-10-01" });
}
const FZ = [
  { id: "fz-1", kennzeichen: "SP-JS 1", mitarbeiterId: "ma-1", verbrauch: 6 },
  { id: "fz-2", kennzeichen: "SP-JS 2", mitarbeiterId: null, verbrauch: 10 },
];

describe("lot A . trajets du plan fois consommation", () => {
  it("seuls ceux qui conduisent ont un trajet, un par Schicht", () => {
    const f = planFahrten({ week: woche(), mitarbeiter: MA });
    expect(f.map((x) => `${x.name}:${x.tag}`).sort()).toEqual(["Anna Fahrer:0", "Anna Fahrer:1", "Bert Ohneauto:0"]);
    expect(f[0].nach).toBe(BAU);
    expect(f.find((x) => x.name === "Anna Fahrer").von).toBe(MA[0].start);
  });

  it("le depart suit le lit du soir quand une Unterkunft le loge", () => {
    const uk = [{ id: "u1", adresse: "Hotelweg 3, 76133 Karlsruhe", belegungen: [{ maId: "ma-1", von: "2026-10-05", bis: "2026-10-05" }] }];
    const f = planFahrten({ week: woche(), mitarbeiter: MA, unterkuenfte: uk });
    const lundi = f.find((x) => x.maId === "ma-1" && x.tag === 0);
    const mardi = f.find((x) => x.maId === "ma-1" && x.tag === 1);
    expect(lundi.von).toBe("Hotelweg 3, 76133 Karlsruhe");
    expect(lundi.vonQuelle).toBe("unterkunft");
    expect(mardi.vonQuelle).toBe("wohnort");
  });

  it("le vehicule attribue d abord, sinon la moyenne de la flotte, et la source le dit", () => {
    expect(verbrauchDesMitarbeiters(FZ, "ma-1")).toMatchObject({ l100: 6, quelle: VERBRAUCH_QUELLE.FAHRZEUG, fahrzeug: "SP-JS 1" });
    expect(verbrauchDesMitarbeiters(FZ, "ma-2")).toMatchObject({ l100: 8, quelle: VERBRAUCH_QUELLE.FLOTTE });
    expect(verbrauchDesMitarbeiters([], "ma-2")).toMatchObject({ l100: null, quelle: VERBRAUCH_QUELLE.KEINE });
    expect(flottenDurchschnitt(FZ)).toBe(8);
    expect(SCHAETZ_WORT.flotte).toBe("Flottendurchschnitt");
  });

  it("aller et retour : 50 km simple, 6 l/100, 1,80 EUR/l", () => {
    const r = fahrtSchaetzen({ von: MA[0].start, nach: BAU }, { matrix: matrixMit(MA[0].start, 50), verbrauch: { l100: 6 }, preisEurL: 1.8 });
    expect(r).toMatchObject({ km: 100, liter: 6, eur: 10.8, grund: "" });
  });

  it("matrice muette : « nicht berechnet », jamais 0", () => {
    const r = fahrtSchaetzen({ von: MA[0].start, nach: BAU }, { matrix: {}, verbrauch: { l100: 6 }, preisEurL: 1.8 });
    expect(r.km).toBeNull();
    expect(r.eur).toBeNull();
    expect(r.grund).toBe("nicht berechnet");
  });

  it("adresse absente : « Adresse fehlt »", () => {
    const r = fahrtSchaetzen({ von: "", nach: BAU }, { matrix: {}, verbrauch: { l100: 6 }, preisEurL: 1.8 });
    expect(r.grund).toBe("Adresse fehlt");
  });

  it("prix absent : les litres restent, l euro dit pourquoi il manque", () => {
    const r = fahrtSchaetzen({ von: MA[0].start, nach: BAU }, { matrix: matrixMit(MA[0].start, 50), verbrauch: { l100: 6 }, preisEurL: null });
    expect(r).toMatchObject({ km: 100, liter: 6, eur: null, grund: "Kraftstoffpreis fehlt" });
  });
});

describe("lot A et ④ . la semaine, le defalque et le reste", () => {
  const matrix = { ...matrixMit(MA[0].start, 50), ...matrixMit(MA[1].start, 25) };
  const basis = { week: woche(), mitarbeiter: MA, matrix, fahrzeuge: FZ, preisEurL: 2 };

  it("estimation par jour et par semaine", () => {
    const w = wochenVerbrauch(basis);
    expect(w.tage).toEqual(wochenTage(woche()));
    const anna = w.zeilen.find((z) => z.maId === "ma-1");
    // 2 x 100 km x 6 l/100 = 12 l ; x 2 EUR = 24 EUR
    expect(anna.schaetzung).toMatchObject({ km: 200, liter: 12, eur: 24, vollstaendig: true });
    expect(anna.tage[0]).toMatchObject({ km: 100, liter: 6, eur: 12 });
    expect(anna.tage[2]).toMatchObject({ km: 0, eur: 0, fahrten: 0 });
    const bert = w.zeilen.find((z) => z.maId === "ma-2");
    expect(bert.verbrauch.quelle).toBe(VERBRAUCH_QUELLE.FLOTTE);
    // 50 km x 8 l/100 = 4 l ; 8 EUR
    expect(bert.schaetzung.eur).toBe(8);
  });

  it("une demande liee a une Schicht de la semaine se defalque ; hors planning compte a part", () => {
    const anfragen = [
      { id: "a1", maId: "ma-1", name: "Anna Fahrer", status: "angenommen", schichtId: "KW41-2026_0_0_0", betragFreigegeben: 20 },
      { id: "a2", maId: "ma-1", name: "Anna Fahrer", status: "abgeschlossen", besonderheit: true, motiv: "werkstatt", besonderheitGrund: "Werkstatt", betragFreigegeben: 15, createdAt: "2026-10-06T09:00:00" },
      { id: "a3", maId: "ma-1", name: "Anna Fahrer", status: "eingereicht", schichtId: "KW41-2026_0_1_0", betragVorschlag: 99 },
      { id: "a4", maId: "ma-1", name: "Anna Fahrer", status: "angenommen", schichtId: "KW40-2026_0_1_0", betragFreigegeben: 50 },
    ];
    const anna = wochenVerbrauch({ ...basis, anfragen }).zeilen.find((z) => z.maId === "ma-1");
    expect(anna.ausgezahlt).toBe(20);
    // Verdict C.rel-cet 20261107T122132Z-C_rel-cet-B_krest-8qwd (B-1) : la defalque 416/419 s appelle restSchaetzung ; `rest` = Geld - Beleg (decision Inhaber, bus yjad).
    expect(anna.restSchaetzung).toBe(4);
    expect(anna.ausserhalb).toMatchObject({ werkstatt: 15, summe: 15 });
    expect(anna.ueberSchwelle).toBe(false);
  });

  it("au dela du seuil (defaut 20 %) : alerte, rien n est bloque", () => {
    const anfragen = [{ id: "a1", maId: "ma-1", name: "Anna Fahrer", status: "angenommen", schichtId: "KW41-2026_0_0_0", betragFreigegeben: 30 }];
    const w = wochenVerbrauch({ ...basis, anfragen });
    const anna = w.zeilen.find((z) => z.maId === "ma-1");
    // Verdict C.rel-cet 20261107T122132Z-C_rel-cet-B_krest-8qwd (B-1) : la defalque 416/419 s appelle restSchaetzung ; `rest` = Geld - Beleg (decision Inhaber, bus yjad).
    expect(anna.restSchaetzung).toBe(-6);
    expect(anna.abweichungPz).toBe(25);
    expect(anna.ueberSchwelle).toBe(true);
    expect(w.zeilen[0].maId).toBe("ma-1");
    expect(verbrauchAlarme([w])).toHaveLength(1);
    // seuil releve a 30 % : plus d alerte, le reste negatif se voit toujours
    const w30 = wochenVerbrauch({ ...basis, anfragen, schwelleProzent: 30 });
    expect(w30.zeilen.find((z) => z.maId === "ma-1")).toMatchObject({ ueberSchwelle: false, restSchaetzung: -6 }); // verdict C.rel-cet 20261107T122132Z-C_rel-cet-B_krest-8qwd
  });

  it("estimation incomplete : ni reste ni alerte, le motif reste", () => {
    const anfragen = [{ id: "a1", maId: "ma-1", name: "Anna Fahrer", status: "angenommen", schichtId: "KW41-2026_0_0_0", betragFreigegeben: 300 }];
    const w = wochenVerbrauch({ ...basis, matrix: {}, anfragen });
    const anna = w.zeilen.find((z) => z.maId === "ma-1");
    expect(anna.schaetzung.vollstaendig).toBe(false);
    expect(anna.schaetzung.grund).toBe("nicht berechnet");
    expect(anna.rest).toBeNull();
    expect(anna.ueberSchwelle).toBe(false);
  });

  it("le Pruefassistent recoit une ligne « mittel » pour le mois du lundi", () => {
    const anfragen = [{ id: "a1", maId: "ma-1", name: "Anna Fahrer", status: "angenommen", schichtId: "KW41-2026_0_0_0", betragFreigegeben: 30 }];
    const w = wochenVerbrauch({ ...basis, anfragen });
    const p = verbrauchPruefPunkte([w], "2026-10");
    expect(p).toHaveLength(1);
    expect(p[0]).toMatchObject({ typ: VERBRAUCH_PRUEF_TYP, schwere: "mittel", name: "Anna Fahrer" });
    expect(verbrauchPruefPunkte([w], "2026-09")).toHaveLength(0);
  });
});

describe("lot B . la Schicht du jour proposee", () => {
  it("rend la Schicht d aujourd hui, la confirmee d abord", () => {
    const s = [
      { schichtId: "x", datum: new Date(2026, 9, 7), bestaetigt: false },
      { schichtId: "y", datum: new Date(2026, 9, 7), bestaetigt: true },
      { schichtId: "z", datum: new Date(2026, 9, 8), bestaetigt: true },
    ];
    expect(schichtDesTages(s, "2026-10-07").schichtId).toBe("y");
    expect(schichtDesTages(s, "2026-10-09")).toBeNull();
    expect(schichtDesTages(s, "")).toBeNull();
  });
});

describe("lot C . la liste fermee des motifs", () => {
  it("quatre motifs, Sonstiges exige un mot", () => {
    expect(FAHRT_MOTIVE.map((m) => m.wort)).toEqual(["Materialabholung", "Werkstatt", "Fahrt für das Büro", "Sonstiges"]);
    expect(motivFehler({ besonderheit: true, motiv: "sonstiges", besonderheitGrund: " " })).toMatch(/Sonstiges/);
    expect(motivFehler({ besonderheit: true, motiv: "sonstiges", besonderheitGrund: "Arzt" })).toBeNull();
    expect(motivFehler({ besonderheit: true, motiv: "werkstatt", besonderheitGrund: "" })).toBeNull();
    expect(motivFehler({ besonderheit: true, motiv: "urlaub", besonderheitGrund: "x" })).toMatch(/Liste/);
    expect(motivFehler({ besonderheit: false })).toBeNull();
  });
  it("une demande ancienne se lit sans motif ecrit", () => {
    expect(motivDerAnfrage({ besonderheit: true, besonderheitGrund: "Material vom Lager" })).toBe("materialabholung");
    expect(motivDerAnfrage({ besonderheit: true, besonderheitGrund: "Privatfahrt" })).toBe("sonstiges");
    expect(motivDerAnfrage({ besonderheit: true, motiv: "buero" })).toBe("buero");
    expect(motivDerAnfrage({ besonderheit: false, schichtId: "x" })).toBeNull();
  });
});
