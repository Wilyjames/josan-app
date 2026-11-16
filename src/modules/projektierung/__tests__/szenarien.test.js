// ============================================================
//  PROJEKTIERUNG · MATRICE DE SCÉNARIOS, DE BOUT EN BOUT
//
//  Chaque scénario passe par dossierAnlegen → optionSetzen → planVon
//  (szenarienFixture.js : rechnen). Les attentes sont calculées À LA MAIN ;
//  la formule est en commentaire au-dessus de chaque valeur.
//
//  Formule de l'Annäherungsstrecke (DGUV Regel 101-024, 4.5.9, Anhang 4.1/4.3) :
//      Frist = Räumzeit + Sicherheitszuschlag (25 s ; voie voisine : Räumzeit 0)
//      AS    = ⌈ v_tab / 3,6 × Frist ⌉ à la dizaine supérieure,
//              v_tab = la vitesse du tableau immédiatement supérieure ou égale
//      Beginn links  = km klein − AS / 1000 ; Beginn rechts = km gross + AS / 1000
//
//  Un banc en `it.fails` porte « DÉFAUT n » : il décrit ce qui DEVRAIT être
//  vrai et ne l'est pas ; la suite reste verte tant que le défaut existe.
// ============================================================
import { describe, it, expect } from "vitest";
import { HINWEIS_ART, hinweisArt, korrigieren, planVon } from "../dossier.js";
import { PROFILE } from "../systeme.js";
import { schema } from "../schema.js";
import { MATRIX_V, PLANER, ZEIT, agl, codes, dossierMit, ngl, planMit, rechnen, spalte } from "./szenarienFixture.js";

const sperrend = (plan) => plan.hinweise.filter((h) => hinweisArt(h.code) === HINWEIS_ART.SPERREND).map((h) => h.code);
const RAHMEN = { x: 0, y: 0, w: 800, h: 300 };

describe("scénarios · vitesses (voie voisine, mesure 5, Frist 25 s, km 12,400–13,000)", () => {
  // v_tab / 3,6 × 25, à la dizaine supérieure :
  //   20 → v_tab 25 : 173,6 → 180        40 : 277,8 → 280       60 : 416,7 → 420
  //   80 : 555,6 → 560                  100 : 694,4 → 700      120 : 833,3 → 840
  //  140 : 972,2 → 980                  160 : 1111,1 → 1120    200 : 1388,9 → 1390
  //  280 (limite haute du tableau, Anhang 4.3) : 1944,4 → 1950
  const ERWARTET = { 20: 180, 40: 280, 60: 420, 80: 560, 100: 700, 120: 840, 140: 980, 160: 1120, 200: 1390, 280: 1950 };
  for (const v of MATRIX_V) {
    it(`${v} km/h → ${ERWARTET[v]} m, des deux côtés`, () => {
      const { plan } = rechnen({ v });
      const as = ERWARTET[v];
      expect(spalte(plan, "ngl1")).toMatchObject({ zuschlag: 25, frist: 25, annaeherungsstrecke: as, signal: "Ja", sperrung: "Nein" });
      expect(plan.blaetter).toHaveLength(1);
      const b = plan.blaetter[0];
      expect(b.links).toMatchObject({ km: 12.4, annaeherungsstreckeM: as });
      expect(b.rechts).toMatchObject({ km: 13, annaeherungsstreckeM: as });
      // 12,400 − AS/1000 et 13,000 + AS/1000
      expect(b.links.beginnKm).toBeCloseTo(12.4 - as / 1000, 9);
      expect(b.rechts.beginnKm).toBeCloseTo(13 + as / 1000, 9);
      expect(sperrend(plan)).toEqual([]);
    });
  }

  it("au-dessus de la limite haute (281 km/h) : Hinweis bloquant, aucune feuille, pas d'exception", () => {
    const { plan } = rechnen({ v: 281 });
    expect(spalte(plan, "ngl1").fehler).toBe("geschwindigkeit_ueber_grenze");
    expect(sperrend(plan)).toContain("geschwindigkeit_ueber_grenze");
    expect(plan.blaetter).toEqual([]);
  });

  it("vitesse entre deux colonnes (110 km/h) : la colonne supérieure (120) → 840 m", () => {
    // 120 / 3,6 × 25 = 833,3 → 840
    expect(spalte(rechnen({ v: 110 }).plan, "ngl1").annaeherungsstrecke).toBe(840);
  });
});

describe("scénarios · nombre de voies", () => {
  it("1 voie : voie de travail non fermée, Sicherungsposten (mesure 7), Räumzeit 15 s, 80 km/h", () => {
    const { plan } = rechnen({ gleise: [agl({ massnahme: 7, v: 80, vZul: 80 })], raeumzeitS: 15 });
    // Frist = 15 + 25 = 40 s ; 80 / 3,6 × 40 = 888,9 → 890 m
    expect(spalte(plan, "agl1")).toMatchObject({ raeumzeit: 15, zuschlag: 25, frist: 40, annaeherungsstrecke: 890, signal: "Ja", arbeitsunterbrechung: "Ja", festeAbsperrung: "gestrichen" });
    expect(plan.blaetter).toHaveLength(1);
    const b = plan.blaetter[0];
    expect(b).toMatchObject({ blattArt: "postenplan", einschaltArt: "posten", warngeber: null, zentrale: null });
    // 12,400 − 0,890 = 11,510 ; 13,000 + 0,890 = 13,890
    expect(b.links.beginnKm).toBe(11.51);
    expect(b.rechts.beginnKm).toBe(13.89);
    expect(sperrend(plan)).toEqual([]);
  });

  it("2 voies : une fermée, la voisine ouverte et avertie", () => {
    const { plan } = rechnen({ v: 100 });
    expect(spalte(plan, "agl1")).toMatchObject({ sperrung: "Ja", festeAbsperrung: "gestrichen", annaeherungsstrecke: "entfällt", signal: "Nein" });
    // 100 / 3,6 × 25 = 694,4 → 700
    expect(spalte(plan, "ngl1")).toMatchObject({ sperrung: "Nein", annaeherungsstrecke: 700, signal: "Ja" });
    expect(plan.blaetter.map((b) => b.schutzgleise)).toEqual([["9998-1, von Beispielheim nach Musterstadt"]]);
    expect(plan.blaetter[0].gleisbild.map((g) => g.status)).toEqual(["gesperrt", "gewarnt"]);
  });

  it("3 voies : deux voisines parallèles, deux procédés → deux feuilles", () => {
    const { plan } = rechnen({ gleise: [agl(), ngl({ nr: 1, v: 160 }), ngl({ nr: 2, v: 80, massnahme: 4 })] });
    // 160 / 3,6 × 25 = 1111,1 → 1120 ; 80 / 3,6 × 25 = 555,6 → 560
    expect(plan.tabelle31.map((s) => s.annaeherungsstrecke)).toEqual(["entfällt", 1120, 560]);
    expect(plan.blaetter.map((b) => [b.einschaltArt, b.links.annaeherungsstreckeM, b.rechts.annaeherungsstreckeM])).toEqual([["handschalter", 1120, 1120], ["technisch", 560, 560]]);
    expect(codes(plan)).toContain("mehrere_blaetter_schutzgleis_nennen");
  });

  it("4 voies : travail fermé, deux voisines averties, une voisine fermée", () => {
    const { plan } = rechnen({ gleise: [agl(), ngl({ nr: 1, v: 160 }), ngl({ nr: 2, v: 80 }), ngl({ nr: 3, massnahme: 1, v: 0 })] });
    expect(plan.tabelle31.map((s) => [s.sperrung, s.annaeherungsstrecke])).toEqual([["Ja", "entfällt"], ["Nein", 1120], ["Nein", 560], ["Ja", "entfällt"]]);
    expect(plan.blaetter).toHaveLength(2);
    expect(plan.blaetter[0].gleisbild.map((g) => g.status)).toEqual(["gesperrt", "gewarnt", "gewarnt", "gesperrt"]);
  });

  it("gare : trois voies voisines de vitesses différentes, une feuille par voie", () => {
    const { plan } = rechnen({ bahnhof: true, gleise: [agl({ name: "Gleis 7" }), ngl({ nr: 1, name: "Gleis 6", v: 40 }), ngl({ nr: 2, name: "Gleis 8", v: 60 }), ngl({ nr: 3, name: "Gleis 9", v: 100 })] });
    // 40 → 280 ; 60 → 420 ; 100 → 700 (voir le tableau des vitesses)
    expect(plan.blaetter.map((b) => [b.schutzgleise[0], b.links.annaeherungsstreckeM, b.rechts.annaeherungsstreckeM])).toEqual([["Gleis 6", 280, 280], ["Gleis 8", 420, 420], ["Gleis 9", 700, 700]]);
    expect(plan.blaetter.every((b) => b.auftragsort === "Musterstadt Hbf")).toBe(true);
    expect(sperrend(plan)).toEqual([]);
  });

  it("aucune voie : rien à projeter, pas d'exception", () => {
    const { plan } = rechnen({ gleise: [] });
    expect(plan).toMatchObject({ projektierungNoetig: false, blaetter: [], tabelle31: [] });
  });
});

describe("scénarios · sens des km", () => {
  it("km montants : le petit km à gauche", () => {
    const b = rechnen({ v: 120 }).plan.blaetter[0];
    // 12,400 − 0,840 = 11,560 ; 13,000 + 0,840 = 13,840
    expect([b.links.km, b.links.beginnKm, b.rechts.km, b.rechts.beginnKm]).toEqual([12.4, 11.56, 13, 13.84]);
  });

  it("km descendants : le grand km à gauche, les distances inchangées", () => {
    const b = rechnen({ v: 120, absteigend: true }).plan.blaetter[0];
    expect([b.links.km, b.links.beginnKm, b.rechts.km, b.rechts.beginnKm]).toEqual([13, 13.84, 12.4, 11.56]);
    expect([b.links.annaeherungsstreckeM, b.rechts.annaeherungsstreckeM, b.ausdehnungM]).toEqual([840, 840, 600]);
  });
});

describe("scénarios · chaque mesure de la voie voisine (110 km/h → 840 m)", () => {
  //            mesure, sous-cases, feuille due, type, déclenchement, 3.1 signal / sperrung / FA, AS
  const NGL = [
    [1, {}, false, null, null, "Nein", "Ja", "Nein", "entfällt"],
    [2, {}, false, null, null, "Nein", "Nein", "Ja", "entfällt"],
    [3, {}, true, "warnsystem", "technisch", "Ja", "Nein", "Ja", 840],
    [4, {}, true, "warnsystem", "technisch", "Ja", "Nein", "Nein", 840],
    [5, {}, true, "warnsystem", "handschalter", "Ja", "Nein", "Nein", 840],
    [5, { ueberwachungsposten: true }, true, "warnsystem", "handschalter", "Ja", "Nein", "Nein", 840],
    [6, {}, false, null, null, "Nein", "Nein", "Nein", 840],
    [8, {}, false, null, null, "Nein", "Nein", "Nein", "entfällt"],
    [8, { sicherungspostenOhneWarnsystem: true }, true, "postenplan", "posten", "Ja", "Nein", "Nein", 840],
    [4, { asa: true }, false, null, null, "Ja", "Nein", "Nein", 840],
  ];
  for (const [massnahme, unter, noetig, blattArt, einschaltArt, signal, sperrung, fa, as] of NGL) {
    it(`mesure ${massnahme} ${JSON.stringify(unter)}`, () => {
      const { plan } = rechnen({ massnahme, unter });
      expect(plan.projektierungNoetig).toBe(noetig);
      expect(plan.blaetter.map((b) => [b.blattArt, b.einschaltArt])).toEqual(noetig ? [[blattArt, einschaltArt]] : []);
      expect(spalte(plan, "ngl1")).toMatchObject({ signal, sperrung, festeAbsperrung: fa, annaeherungsstrecke: as });
      expect(sperrend(plan)).toEqual([]);
    });
  }

  it("mesure 7 (persönliches Warngerät) et 2.13 (besondere Maßnahme) : Hinweis bloquant", () => {
    expect(sperrend(rechnen({ massnahme: 7 }).plan)).toEqual(["persoenliches_warngeraet_nicht_zugelassen"]);
    expect(sperrend(rechnen({ massnahme: 4, unter: { besondere: true } }).plan)).toEqual(["besondere_massnahme_2_13"]);
  });

  it("déclenchement : Handschalter → « HFE », technique → « TD »", () => {
    expect(rechnen({ massnahme: 5 }).plan.blaetter[0].einschaltung).toBe("HFE");
    expect(rechnen({ massnahme: 4 }).plan.blaetter[0].einschaltung).toBe("TD");
  });
});

describe("scénarios · chaque mesure de la voie de travail", () => {
  it("mesure 1 (fermée) et mesure 2 « höchstens 20 km/h » : aucune feuille", () => {
    expect(rechnen({ gleise: [agl({ massnahme: 1 })] }).plan.projektierungNoetig).toBe(false);
    const { plan } = rechnen({ gleise: [agl({ massnahme: 2, unter: { hoechstens20: true }, v: 20, vZul: 100 })] });
    expect(plan.projektierungNoetig).toBe(false);
    expect(spalte(plan, "agl1")).toMatchObject({ sperrung: "Ja", annaeherungsstrecke: "entfällt" });
  });

  it("mesure 3 (ATWS + Überwachungsposten), Räumzeit 10 s, 100 km/h", () => {
    const { plan } = rechnen({ gleise: [agl({ massnahme: 3, v: 100, vZul: 100 })], raeumzeitS: 10 });
    // Frist = 10 + 25 = 35 s ; 100 / 3,6 × 35 = 972,2 → 980 m
    expect(spalte(plan, "agl1")).toMatchObject({ raeumzeit: 10, frist: 35, annaeherungsstrecke: 980, signal: "Ja" });
    expect(plan.blaetter[0]).toMatchObject({ blattArt: "warnsystem", einschaltArt: "technisch", einschaltung: "TD" });
    expect(sperrend(plan)).toEqual([]);
  });

  // RRil 132.0118 A08 Abschnitt 1 (13) : les 150 m sont ajoutés d'office dans l'Arbeitsgleis non fermé.
  it("mesure 4 (Handschalter + Überwachungsposten) : « HFE », + 150 m d'office et les deux postes à acquitter", () => {
    const { plan } = rechnen({ gleise: [agl({ massnahme: 4, v: 100, vZul: 100 })], raeumzeitS: 10 });
    expect(plan.blaetter[0]).toMatchObject({ einschaltArt: "handschalter", einschaltung: "HFE" });
    // 980 + 150 = 1130 m
    expect(spalte(plan, "agl1").annaeherungsstrecke).toBe(1130);
    expect(plan.rechnungen[0]).toMatchObject({ verlaengerungM: 150, verlaengerungGrund: "handschalter_agl" });
    expect(codes(plan)).toEqual(expect.arrayContaining(["handschalter_agl_aussenposten_verlaengerte_as", "handschalter_agl_sicherungsposten_berechnete_as"]));
    expect(codes(plan)).not.toContain("handschalter_agl_150m_pruefen");
    expect(codes(plan)).not.toContain("handschalter_150m_erzwungen");
  });

  it("mesure 4, les 150 m retirés par réglage : 980 m et un Hinweis le dit", () => {
    const { plan } = rechnen({ gleise: [agl({ massnahme: 4, v: 100, vZul: 100 })], raeumzeitS: 10, optionen: { handschalterVerlaengerung: false } });
    expect(spalte(plan, "agl1").annaeherungsstrecke).toBe(980);
    expect(codes(plan)).toContain("handschalter_150m_abgewaehlt");
  });

  it("voie voisine en mesure 5 avec Überwachungsposten (même clé de procédé que l'AGL 4) : jamais 150 m d'office ; forcé, un Hinweis", () => {
    const gleise = () => [agl(), ngl({ nr: 1, massnahme: 5, unter: { ueberwachungsposten: true }, v: 100 })];
    const ohne = rechnen({ gleise: gleise() }).plan;
    expect(ohne.rechnungen[1]).toMatchObject({ verfahren: "handschalter_ueberwachung", verlaengerungM: 0 });
    expect(codes(ohne)).not.toContain("handschalter_agl_aussenposten_verlaengerte_as");
    const mit = rechnen({ gleise: gleise(), optionen: { handschalterVerlaengerung: true } }).plan;
    expect(mit.rechnungen[1].as.meter).toBe(ohne.rechnungen[1].as.meter + 150);
    expect(codes(mit)).toContain("handschalter_150m_erzwungen");
  });

  it("comptage « annaeherung » choisi au dossier : 60 km/h → 420 m → 14 Warngeber à 30 m, 16 à 27 m", () => {
    const gleise = () => [agl(), ngl({ nr: 1, v: 60 })];
    expect(rechnen({ gleise: gleise(), optionen: { warngeberZaehlung: "annaeherung" } }).plan.blaetter[0].warngeber).toMatchObject({ gesamt: 14, abstandM: 30 });
    expect(rechnen({ gleise: gleise(), optionen: { warngeberZaehlung: "annaeherung", abstandWarngeberM: 27 } }).plan.blaetter[0].warngeber).toMatchObject({ gesamt: 16, abstandM: 27 });
  });

  it("Sicherheitszuschlag sous 20 s sur une feuille de système : Hinweis à acquitter, pas un refus", () => {
    const { plan } = rechnen({ gleise: [agl(), ngl({ nr: 1, massnahme: 4, v: 100 })], optionen: { sicherheitszuschlagS: 15 } });
    expect(codes(plan)).toContain("sicherheitszuschlag_unter_atws_minimum");
    expect(sperrend(plan)).toEqual([]);
    expect(codes(rechnen({ gleise: [agl(), ngl({ nr: 1, massnahme: 4, v: 100 })] }).plan)).not.toContain("sicherheitszuschlag_unter_atws_minimum");
  });

  it("mesure 4 avec la prolongation du Handschalter allumée : + 150 m", () => {
    const { plan } = rechnen({ gleise: [agl({ massnahme: 4, v: 100, vZul: 100 })], raeumzeitS: 10, optionen: { handschalterVerlaengerung: true } });
    // 980 + 150 = 1130 m ; 12,400 − 1,130 = 11,270
    expect(spalte(plan, "agl1").annaeherungsstrecke).toBe(1130);
    expect(plan.blaetter[0].links.beginnKm).toBe(11.27);
    expect(codes(plan)).not.toContain("handschalter_agl_150m_pruefen");
  });

  it("mesure 5 (Benachrichtigung) : la distance se calcule, aucune feuille", () => {
    const { plan } = rechnen({ gleise: [agl({ massnahme: 5, v: 60 })], raeumzeitS: 10 });
    // Frist 35 s ; 60 / 3,6 × 35 = 583,3 → 590 m
    expect(spalte(plan, "agl1")).toMatchObject({ annaeherungsstrecke: 590, signal: "Nein", arbeitsunterbrechung: "Ja" });
    expect(plan.blaetter).toEqual([]);
  });

  it("mesure 2 « Warnung mittels ATWS/Sipo » : le déclenchement se choisit, sinon Hinweis bloquant", () => {
    const voie = [agl({ massnahme: 2, unter: { warnungAtwsSipo: true }, v: 40, vZul: 40 })];
    expect(sperrend(rechnen({ gleise: voie, raeumzeitS: 10 }).plan)).toEqual(["einschaltung_waehlen"]);
    for (const [wahl, wort] of [["handschalter", "HFE"], ["technisch", "TD"]]) {
      const { plan } = rechnen({ gleise: voie, raeumzeitS: 10, einschaltung: wahl });
      // Frist 35 s ; 40 / 3,6 × 35 = 388,9 → 390 m
      expect(spalte(plan, "agl1")).toMatchObject({ sperrung: "Ja", annaeherungsstrecke: 390, signal: "Ja" });
      expect(plan.blaetter[0]).toMatchObject({ einschaltArt: wahl, einschaltung: wort });
      expect(sperrend(plan)).toEqual([]);
    }
  });

  // DÉFAUT 2 — regeln.js (VERFAHREN.sperrung_fahrten_warnung : blatt "warnsystem" quel que soit le choix)
  // + systeme.js systemPruefen. Choix « posten » (Sipo) : on attend un plan de postes sans Zentrale ni
  // Warngeber et sans blocage ; on obtient une feuille « warnsystem » (Zentrale, 2 Warngeber, Einschaltung
  // vide) et le Hinweis bloquant system_nicht_fuer_einschaltung : le dossier ne peut jamais être remis.
  it("DÉFAUT 2 · mesure 2 avec le choix « posten » : un plan de postes, rien de bloquant", () => {
    const { plan } = rechnen({ gleise: [agl({ massnahme: 2, unter: { warnungAtwsSipo: true }, v: 40, vZul: 40 })], raeumzeitS: 10, einschaltung: "posten" });
    expect(sperrend(plan)).toEqual([]);
    expect(plan.blaetter[0]).toMatchObject({ blattArt: "postenplan", warngeber: null, zentrale: null });
  });

  it("mesure 6 et mesure 2 sans sous-case : Hinweis bloquant, pas d'exception", () => {
    expect(sperrend(rechnen({ gleise: [agl({ massnahme: 6, v: 60 })], raeumzeitS: 10 }).plan)).toEqual(["persoenliches_warngeraet_nicht_zugelassen"]);
    expect(sperrend(rechnen({ gleise: [agl({ massnahme: 2, v: 60 })], raeumzeitS: 10 }).plan)).toEqual(["agl_massnahme_ohne_regel"]);
  });
});

describe("scénarios · Feste Absperrung", () => {
  it("600 m, éléments de 2 m, 10 m de dépassement de chaque côté", () => {
    const { plan } = rechnen({ massnahme: 2, fa: { elementM: 2, ueberstandM: 10 } });
    // Longueur 13,000 − 12,400 = 600 m ; totale 600 + 2 × 10 = 620 m ;
    // éléments 620 / 2 = 310 ; poteaux (entraxe = élément) 310 + 1 = 311 ;
    // de 12,400 − 0,010 = 12,390 à 13,000 + 0,010 = 13,010
    expect(plan.festeAbsperrungen).toHaveLength(1);
    expect(plan.festeAbsperrungen[0]).toMatchObject({ gleis: "ngl1", laengeM: 600, ueberstandM: 10, gesamtM: 620, elemente: 310, pfosten: 311, kmVon: 12.39, kmBis: 13.01, hoeheMinM: 0.75 });
    expect(plan.projektierungNoetig).toBe(false);
  });

  it("sans longueur d'élément : la longueur sort, pas les quantités", () => {
    const { plan } = rechnen({ massnahme: 2 });
    expect(plan.festeAbsperrungen[0]).toMatchObject({ laengeM: 600, gesamtM: 600, elemente: null, pfosten: null });
    expect(codes(plan)).toContain("fa_element_fehlt");
  });

  it("combinée à l'ATWS (mesure 3) : la feuille ET la Feste Absperrung", () => {
    const { plan } = rechnen({ massnahme: 3, v: 100, fa: { elementM: 3 } });
    // 600 / 3 = 200 éléments, 201 poteaux ; AS 100 km/h → 700 m
    expect(plan.festeAbsperrungen[0]).toMatchObject({ elemente: 200, pfosten: 201 });
    expect(plan.blaetter[0]).toMatchObject({ blattArt: "warnsystem", einschaltArt: "technisch" });
    expect(spalte(plan, "ngl1")).toMatchObject({ festeAbsperrung: "Ja", signal: "Ja", annaeherungsstrecke: 700 });
  });

  it("121 à 160 km/h et au-delà de 160 km/h : chacun son Hinweis", () => {
    expect(codes(rechnen({ massnahme: 2, v: 140 }).plan)).toContain("feste_absperrung_121_160");
    expect(codes(rechnen({ massnahme: 2, v: 200 }).plan)).toContain("feste_absperrung_ueber_160");
    expect(codes(rechnen({ massnahme: 2, v: 120 }).plan)).not.toContain("feste_absperrung_121_160");
  });
});

describe("scénarios · chaque profil de systeme.js", () => {
  for (const id of Object.keys(PROFILE)) {
    it(`${id} : Handschalter et ATWS, la feuille porte le profil et sa liste de matériel`, () => {
      for (const massnahme of [5, 4]) {
        const { plan, abgelehnt } = rechnen({ system: id, massnahme });
        expect(abgelehnt).toEqual([]);
        const b = plan.blaetter[0];
        expect(b.system.id).toBe(id);
        // wandernd, 60 m, pas de Warngeber sur machine → punktuelle Warnung : 1 + 1
        expect(b.warngeber).toMatchObject({ gesamt: 2, jeRichtung: 1 });
        expect(b.stueckliste).toBeTruthy();
        expect(b.stueckliste.warngeber.gesamt).toBe(2);
        expect(codes(plan)).not.toContain("system_profil_unbekannt");
        // Un système qui n'est pas une installation de pleine voie le dit.
        if (PROFILE[id].typ !== "atws") expect(codes(plan)).toContain("system_nicht_als_feldanlage");
      }
    });
  }

  it("profil inconnu : Hinweis bloquant, la feuille reste calculée", () => {
    const { plan } = rechnen({ system: "gibt_es_nicht" });
    expect(sperrend(plan)).toEqual(["system_profil_unbekannt"]);
    expect(plan.blaetter[0].links.annaeherungsstreckeM).toBe(840);
  });
});

describe("scénarios · avec et sans La", () => {
  it("sans La (2.8 = 2.9) : pas de question", () => {
    expect(codes(rechnen({ v: 60, vZul: 60 }).plan)).not.toContain("la_annaeherung_pruefen");
  });

  it("La 60 km/h sur une ligne à 160 km/h, réglage « durchgehend » : 420 m et la question", () => {
    const { plan } = rechnen({ v: 60, vZul: 160 });
    expect(spalte(plan, "ngl1").annaeherungsstrecke).toBe(420);
    expect(codes(plan)).toContain("la_annaeherung_pruefen");
  });

  it("même La, réglage « arbeitsstelle » : Anhang 4.2 → 920 m", () => {
    const { plan } = rechnen({ v: 60, vZul: 160, optionen: { laVerfahren: "arbeitsstelle" } });
    // Anhang 4.2, ligne 70 km/h (la vitesse supérieure à 60), Frist 25 s, colonne 160 km/h : 920 m ;
    // sans réduction 160 km/h donnerait 1120 m : la plus petite des deux majorations vaut.
    expect(spalte(plan, "ngl1").annaeherungsstrecke).toBe(920);
    expect(codes(plan)).not.toContain("la_annaeherung_pruefen");
  });
});

describe("scénarios · longueur de l'Arbeitsstelle", () => {
  it("très courte (10 m) : deux Warngeber au moins, distances intactes", () => {
    const { plan } = rechnen({ km: [12.4, 12.41], laengeM: 10, art: "fest", v: 120 });
    const b = plan.blaetter[0];
    // fest, 10 m : max(2, ⌊10 ÷ 30⌋ = 0) = 2 → 1 + 1 ; 12,410 + 0,840 = 13,250
    expect(b.warngeber).toMatchObject({ gesamt: 2, jeRichtung: 1 });
    expect([b.ausdehnungM, b.links.beginnKm, b.rechts.beginnKm]).toEqual([10, 11.56, 13.25]);
  });

  it("très longue (5 km) : 166 Warngeber, et le calcul le dit", () => {
    const { plan } = rechnen({ km: [10, 15], laengeM: 5000, art: "fest", v: 120 });
    const b = plan.blaetter[0];
    // fest, 5000 m : ⌊5000 ÷ 30⌋ = 166 → 83 + 83 ; 10,000 − 0,840 = 9,160 ; 15,000 + 0,840 = 15,840
    expect(b.warngeber).toMatchObject({ gesamt: 166, jeRichtung: 83, grund: "laenge" });
    expect([b.ausdehnungM, b.links.beginnKm, b.rechts.beginnKm]).toEqual([5000, 9.16, 15.84]);
    // Le Hinweis informatif dit le nombre posé et ce que donnerait ⌈840 ÷ 30⌉ = 28.
    expect(plan.hinweise).toContainEqual({ code: "warngeber_wie_blaetter", gesamt: 166, nachAnnaeherung: 28, grund: "laenge", abstandM: 30 });
    // Règle « Annäherungsstrecke ÷ Abstand » réglée au dossier : ⌈840 ÷ 30⌉ = 28 → 14 par direction, même pour 5 km ;
    // pour comparer : Hausregel ⌊5000 ÷ 30⌋ = 166 ; Aufstellregel ⌈5000 ÷ 30⌉ + 1 = 167 + 1 = 168.
    const nachAs = rechnen({ km: [10, 15], laengeM: 5000, art: "fest", v: 120, optionen: { warngeberZaehlung: "annaeherung" } }).plan;
    expect(nachAs.blaetter[0].warngeber).toMatchObject({ gesamt: 28, jeRichtung: 14 });
    expect(nachAs.hinweise).toContainEqual({ code: "warngeber_andere_zaehlungen", gesamt: 28, hausregel: 166, aufstellregel: 168 });
  });

  it("chantier ponctuel (von = bis) : la feuille se calcule, les deux Beginn s'écartent du point", () => {
    const b = rechnen({ km: [12.4, 12.4], laengeM: 10, art: "fest", v: 100 }).plan.blaetter[0];
    // 12,400 ∓ 0,700
    expect([b.ausdehnungM, b.links.beginnKm, b.rechts.beginnKm]).toEqual([0, 11.7, 13.1]);
  });

  // DÉFAUT 1 — regeln.js blaetter() (condition de chaîne, UEBERLAPPUNG_KETTE_KM = 0,05) : deux voies
  // PARALLÈLES d'un chantier de 50 m au plus (ou ponctuel) sont prises pour deux voies « bout à bout »
  // et fondues en UNE feuille ; chaque côté ne garde que la distance d'UNE des deux voies. Ici la voie
  // à 160 km/h (1120 m) n'est annoncée qu'à 420 m du côté gauche : sous-protection.
  it("DÉFAUT 1 · deux voies parallèles, chantier de 10 m : chaque voie garde sa distance des deux côtés", () => {
    const km = [12.4, 12.41];
    const { plan } = rechnen({ km, laengeM: 10, gleise: [agl({ km }), ngl({ nr: 1, km, v: 60 }), ngl({ nr: 2, km, v: 160 })] });
    // 60 → 420 m ; 160 → 1120 m. Attendu : une feuille par voie (comme à 600 m), ou une feuille dont
    // CHAQUE côté porte la plus grande des deux distances.
    const kleinste = Math.min(...plan.blaetter.filter((b) => b.schutzgleise.includes("9998-2, von Beispielheim nach Musterstadt")).flatMap((b) => [b.links.annaeherungsstreckeM, b.rechts.annaeherungsstreckeM]));
    expect(kleinste).toBe(1120);
  });

  it("témoin du DÉFAUT 1 : les mêmes deux voies sur 600 m sortent bien en deux feuilles symétriques", () => {
    const { plan } = rechnen({ gleise: [agl(), ngl({ nr: 1, v: 60 }), ngl({ nr: 2, v: 160 })] });
    expect(plan.blaetter.map((b) => [b.links.annaeherungsstreckeM, b.rechts.annaeherungsstreckeM])).toEqual([[420, 420], [1120, 1120]]);
  });
});

describe("scénarios · Räumzeit et Frist", () => {
  it("Räumzeit de la voie voisine réglée à 30 s : Frist 55 s, hors tableau, la loi continue", () => {
    const { plan } = rechnen({ v: 100, optionen: { raeumzeitNglS: 30 } });
    // Frist = 30 + 25 = 55 s ; 100 / 3,6 × 55 = 1527,8 → 1530 m
    expect(spalte(plan, "ngl1")).toMatchObject({ raeumzeit: 30, frist: 55, annaeherungsstrecke: 1530 });
    expect(codes(plan)).toContain("as_ausserhalb_tabelle");
  });

  it("Sicherheitszuschlag réglé à 15 s : Frist 15 s", () => {
    const { plan } = rechnen({ v: 160, optionen: { sicherheitszuschlagS: 15 } });
    // 160 / 3,6 × 15 = 666,7 → 670 m
    expect(spalte(plan, "ngl1")).toMatchObject({ zuschlag: 15, frist: 15, annaeherungsstrecke: 670 });
  });

  it("un réglage hors des bornes officielles n'entre pas au dossier", () => {
    const { abgelehnt, plan } = rechnen({ v: 160, optionen: { sicherheitszuschlagS: 5 } });
    expect(abgelehnt).toEqual([{ feld: "sicherheitszuschlagS", wert: 5, fehler: "wert_ausserhalb_regel" }]);
    expect(spalte(plan, "ngl1").frist).toBe(25);
  });
});

describe("scénarios · valeurs manquantes → Hinweis bloquant, jamais d'exception", () => {
  it("vitesse absente sur une voie avertie", () => {
    const { plan } = rechnen({ v: null });
    expect(spalte(plan, "ngl1").fehler).toBe("geschwindigkeit_fehlt");
    expect(sperrend(plan)).toEqual(["geschwindigkeit_fehlt"]);
    expect(plan.blaetter).toEqual([]);
  });

  it("vitesse 0 sur une voie avertie", () => {
    expect(sperrend(rechnen({ v: 0 }).plan)).toEqual(["geschwindigkeit_fehlt"]);
  });

  it("km absent sur une voie avertie", () => {
    const { plan } = rechnen({ gleise: [agl(), ngl({ km: null })] });
    expect(sperrend(plan)).toEqual(["km_fehlt"]);
    expect(plan.blaetter).toEqual([]);
    // La colonne 3.1 ne dépend pas des km : elle reste calculée (110 → 840 m).
    expect(spalte(plan, "ngl1").annaeherungsstrecke).toBe(840);
  });

  it("km absent sur une Feste Absperrung", () => {
    const { plan } = rechnen({ gleise: [agl(), ngl({ km: null, massnahme: 2 })] });
    expect(new Set(sperrend(plan))).toEqual(new Set(["km_fehlt"]));
    expect(plan.festeAbsperrungen[0].fehler).toBe("km_fehlt");
  });

  it("aucune mesure cochée ; Räumzeit absente d'une voie de travail avertie", () => {
    expect(sperrend(rechnen({ massnahme: null }).plan)).toEqual(["keine_massnahme_angekreuzt"]);
    expect(sperrend(rechnen({ gleise: [agl({ massnahme: 7, v: 80, vZul: 80 })] }).plan)).toEqual(["raeumzeit_fehlt"]);
  });

  it("longueur de l'Arbeitsstelle absente : le compte reste sur l'Annäherungsstrecke (28)", () => {
    const { plan } = rechnen({ laengeM: null, art: "fest", optionen: { warngeberZaehlung: "annaeherung" } });
    // Règle du propriétaire (réglée au dossier) : la longueur n'entre pas dans le compte, ⌈840 ÷ 30⌉ = 28 ; seuls les
    // deux comptages de comparaison (qui en ont besoin) restent sans chiffre.
    expect(codes(plan)).not.toContain("warngeber_laenge_fehlt");
    expect(plan.hinweise).toContainEqual({ code: "warngeber_andere_zaehlungen", gesamt: 28, hausregel: null, aufstellregel: null });
    expect(plan.blaetter[0].warngeber).toMatchObject({ gesamt: 28, jeRichtung: 14 });
    // Défaut « punktuell » : longueur inconnue, pas de Warngeber sur machine → punktuelle Warnung : 1 + 1, rien de bloquant.
    const ohne = rechnen({ laengeM: null, art: "fest" }).plan;
    expect(ohne.blaetter[0].warngeber).toMatchObject({ gesamt: 2, jeRichtung: 1, grund: "punktuelle_warnung", nachAnnaeherung: 28 });
    expect(codes(ohne)).not.toContain("warngeber_laenge_fehlt");
  });

  it("la valeur saisie par le planificateur lève le blocage (korrigieren → planVon)", () => {
    const { dossier } = dossierMit({ v: null });
    const r = korrigieren(dossier, { gleis: "ngl1", feld: "vArbeitKmh", wert: 80, akteur: PLANER, zeit: ZEIT });
    const plan = planVon(r.dossier, { haus: {} });
    // 80 / 3,6 × 25 = 555,6 → 560
    expect(spalte(plan, "ngl1").annaeherungsstrecke).toBe(560);
    expect(sperrend(plan)).toEqual([]);
  });

  it("pas de plan (numéro absent) : refus propre", () => {
    const modell = planMit();
    modell.kopf.nummer = null;
    expect(rechnen({ modell }).fehler).toBe("kein_sicherungsplan");
  });
});

describe("scénarios · le schéma de la feuille", () => {
  it("jusqu'à cinq voies : la voie protégée est tracée et marquée", () => {
    const { plan } = rechnen({ bahnhof: true, gleise: [agl({ name: "Gleis 1" }), ...[1, 2, 3, 4].map((n) => ngl({ nr: n, name: `Gleis ${n + 1}`, massnahme: n === 4 ? 5 : 1, v: n === 4 ? 80 : 0 }))] });
    const s = schema(plan.blaetter[0], RAHMEN);
    expect(s.gleise).toHaveLength(5);
    expect(s.gleise.filter((g) => g.aufDiesemBlatt).map((g) => g.name)).toEqual(["Gleis 5"]);
  });

  // DÉFAUT 3 — schema.js schema() : `(blatt.gleisbild || []).slice(0, 5)`. Une gare de sept voies dont
  // seule la septième est avertie : le schéma ne trace que les cinq premières ; la voie que la feuille
  // protège n'y figure pas, et aucun Hinweis ne le dit.
  it("DÉFAUT 3 · sept voies : la voie protégée par la feuille figure au schéma (ou un Hinweis dit qu'il est tronqué)", () => {
    const { plan } = rechnen({ bahnhof: true, gleise: [agl({ name: "Gleis 1" }), ...[1, 2, 3, 4, 5, 6].map((n) => ngl({ nr: n, name: `Gleis ${n + 1}`, massnahme: n === 6 ? 5 : 1, v: n === 6 ? 80 : 0 }))] });
    const s = schema(plan.blaetter[0], RAHMEN);
    const gezeichnet = s.gleise.some((g) => g.aufDiesemBlatt);
    const gesagt = codes(plan).some((c) => /schema|gleisbild/.test(c));
    expect(gezeichnet || gesagt).toBe(true);
  });

  // DÉFAUT 4 — schema.js STATUS_TEXT.gewarnt = "Warnung (Handschalter)" pour TOUTE voie avertie.
  // Voie voisine en mesure 4 (ATWS, déclenchement technique) : le schéma écrit « Handschalter ».
  it("DÉFAUT 4 · une voie avertie par ATWS (technique) n'est pas étiquetée « Handschalter »", () => {
    const { plan } = rechnen({ massnahme: 4 });
    const s = schema(plan.blaetter[0], RAHMEN);
    expect(s.gleise.find((g) => g.status === "gewarnt").text).not.toMatch(/Handschalter/);
  });
});
