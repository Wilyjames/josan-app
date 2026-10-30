// ============================================================
//  COCKPIT-TEST K4 · Kapitel 20 — « Controlling und Wirtschaftlichkeit »
//  (Beschreibung, Projektstand 29.10.2026, Zeilen 949–981).
//
//  Eine Bank je Punkt des Katalogs docs/COCKPIT-TEST/K4-K20-KATALOG.md.
//  GRÜN = Wache. ROT = `it.fails` (heute auf Prod ad11ace5f nicht erfüllt).
//  Kein Fix auf diesem Zweig.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import { MEM, setDemo } from "../../lib/storage.js";
import {
  kostenZuordnungListe, offeneVorschlaege, wirkungFuer, KOSTENMODELL_STANDARD, kostenmodell,
  EIGEN_KATEGORIEN, RHYTHMUS, expandRecurring, eigeneKostenFehler, effektiveZuordnung,
  defizitAnalyse, PERIODEN, inPeriode, SORT_FELDER,
} from "../../modules/statistik/logic.js";
import {
  baustellenStatus, simulation, szenarioRechnen, ursachenAnalyse, betragPosten, betragSumme,
  betragWort, vollstaendigkeit, defizitUrteil, erloesStufen, entscheidungFehler, wirkungBewerten,
  befundFehler,
} from "../../modules/statistik/wirtschaft.js";
import { entscheidungRepository } from "../../modules/statistik/entscheidungen.js";
import { forecast } from "../../modules/projekte/nachtrag.js";

const BAUSTELLEN = [{ baustelle: "Bahnhof Musterstadt", anr: "A-1" }, { baustelle: "Stellwerk Beispielstadt", anr: "A-2" }];

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("K20 · Kosten zuordnen und verteilen", () => {
  it("K20.1 · Kosten aus den Fachbereichen kommen als Vorschlag zur Prüfung (nicht stillschweigend gebucht)", () => {
    const kp = [
      { id: "k1", quelle: "material", kategorie: "material", betrag: 300, baustelle: "Bahnhof Musterstadt" },
      { id: "k2", quelle: "fuhrpark", kategorie: "leasing", betrag: 900 },
    ];
    const l = kostenZuordnungListe({ kostenPositionen: kp, baustellen: BAUSTELLEN });
    expect(l.map((x) => x.status)).toEqual(["vorschlag", "vorschlag"]);
    expect(offeneVorschlaege(kp, {})).toBeGreaterThanOrEqual(1);
    expect(effektiveZuordnung(kp[0], { status: "bestaetigt" }).status).toBe("bestaetigt");
  });

  it("K20.2 · je Kostenart direkte Zuordnung oder Verteilung nach hinterlegter Regel", () => {
    expect(KOSTENMODELL_STANDARD.material).toBe("direkt");
    expect(KOSTENMODELL_STANDARD.leasing).toBe("pauschal_tage");
    expect(wirkungFuer({ kategorie: "leasing" })).toBe("pauschal_tage");
    expect(wirkungFuer({ kategorie: "leasing", baustelle: "Bahnhof Musterstadt" }), "die Baustelle am Beleg gewinnt").toBe("direkt");
    const eigen = kostenmodell({ kostenmodell: { leasing: "pauschal_umsatz" } });
    expect(wirkungFuer({ kategorie: "leasing" }, eigen), "die hinterlegte Regel gilt").toBe("pauschal_umsatz");
  });

  it("K20.3 · eigene Kategorien und wiederkehrende Kosten ergänzen das Modell", () => {
    expect(EIGEN_KATEGORIEN).toEqual(expect.arrayContaining(["fremdleistung", "verwaltung", "frei"]));
    expect(RHYTHMUS).toEqual(["einmalig", "monatlich", "quartalsweise", "jaehrlich"]);
    expect(eigeneKostenFehler({ kategorie: "frei", betrag: 10 })).toMatch(/Bezeichnung/);
    expect(eigeneKostenFehler({ kategorie: "verwaltung", betrag: -1 })).toMatch(/negativ/);
    const occ = expandRecurring([{ id: "m", rhythmus: "monatlich", datum: "2026-01-15", guelltigBis: "2026-06-30", betrag: 100 }]);
    expect(occ.map((x) => x.datum)).toEqual(["2026-01-15", "2026-02-15", "2026-03-15", "2026-04-15", "2026-05-15", "2026-06-15"]);
  });

  it("K20.4 · ein Fehler am Ursprungsbeleg wird mit dem zuständigen Fachbereich geklärt (Befund mit Eigentümer, Frist, Nachweis)", () => {
    const basis = { titel: "Tankbeleg doppelt", baustelle: "Bahnhof Musterstadt", besitzerRolle: "kraftstoff",
      frist: "2026-11-15", nachweis: "Beleg storniert", ursacheArt: "hypothese" };
    expect(befundFehler(basis)).toBeNull();
    expect(befundFehler({ ...basis, besitzerRolle: "" })).toMatch(/Eigentümer/);
    expect(befundFehler({ ...basis, frist: "" })).toMatch(/Frist/);
    const befunde = fs.readFileSync(new URL("../../modules/statistik/befunde.js", import.meta.url), "utf8");
    expect(befunde, "die Glocke geht an den Fachbereich (Eigentümer)").toMatch(/an: "dispo:" \+ b\.besitzerRolle/);
  });
});

describe("K20 · Ergebnis und Marge verstehen", () => {
  it("K20.5 · Ergebnis = Erlöse − Kosten ; das Rechenbeispiel der Beschreibung (12.000 → 1.800 €, 15 %)", () => {
    const r = simulation({ erloes: 12000, kosten: 8000 + 900 + 700 + 600 });
    expect(r.vorher).toEqual({ ergebnis: 1800, marge: 15 });
    const logic = fs.readFileSync(new URL("../../modules/statistik/logic.js", import.meta.url), "utf8");
    expect(logic, "Marge = Gewinn / Erlös").toMatch(/marge: r\.erloesCt > 0 \? Math\.round\(\(gewinnCt \/ r\.erloesCt\) \* 1000\) \/ 10 : null/);
  });

  it("K20.6 · Auswertung nach Baustelle und Zeitraum", () => {
    expect(PERIODEN).toEqual(["tag", "woche", "monat", "jahr"]);
    expect(inPeriode("2026-03-15", "monat", "2026-03-01")).toBe(true);
    expect(inPeriode("2026-04-15", "monat", "2026-03-01")).toBe(false);
  });

  // ROT auf Prod — Auswertung nach Kunde fehlt (nur Spalte, keine Summe/Sortierung je Kunde). M, ca. 3 h.
  it.fails("K20.7 · Auswertung nach Kunde (Ergebnis und Marge je Kunde)", async () => {
    const logic = await import("../../modules/statistik/logic.js");
    expect(SORT_FELDER, "keine Sortierung nach Kunde").toContain("kunde");
    expect(typeof logic.rentabilitaetJeKunde, "keine Summe je Kunde").toBe("function");
  });

  it("K20.8 · Details zeigen, welche Kostenart den Fehlbetrag wesentlich verursacht", () => {
    const row = { baustelle: "Bahnhof Musterstadt", kunde: "Muster AG", erloes: 1000, kosten: 1500, gewinn: -500, defizit: true,
      lohn: 600, unterkunft: 700, kraftstoff: 100, material: 50, kfz: 0, pauschalUmlage: 50, sonstigeRest: 0 };
    const alle = [row, ...[1, 2, 3].map((i) => ({ baustelle: "B" + i, kunde: "Muster AG", erloes: 1000, kosten: 900, gewinn: 100,
      lohn: 600, unterkunft: 150, kraftstoff: 100, material: 50, kfz: 0, pauschalUmlage: 0, sonstigeRest: 0 }))];
    const a = defizitAnalyse(row, alle);
    expect(a.fehlbetrag).toBe(500);
    expect(a.massnahmen[0].hebel, "Unterkunft liegt weit über dem Median").toBe("posten_unterkunft");
  });

  // ROT auf Prod (Audit 25 #1 / G22) — Fix in fix/luecken-statistik.
  it.fails("K20.9 · die Marge eines Projekts stellt Erlöse den Kosten gegenüber (nicht « Nachträge − Verbraucht »)", () => {
    // So rechnet ProjekteBereich.jsx:753 heute : erloesGesichertCt = projekt.erloes (kein Eingabefeld → 0).
    const f = forecast({ budgetCt: 100000, istKostenCt: 80000, erloesGesichertCt: 0, nachtraege: [] });
    expect(f.margeSicherCt, "1000 € Budget, 800 € verbraucht → « −800 € Marge gesichert »").toBeGreaterThanOrEqual(0);
  });
});

describe("K20 · Datenqualität gehört zum Ergebnis", () => {
  it("K20.10 · ein grüner Auftrag mit fehlenden Kosten ist nur vorläufig positiv", () => {
    const s = baustellenStatus({ marge: 25, datenQualitaet: 40 });
    expect(s.stufe).toBe("gruen");
    expect(s.provisorisch).toBe(true);
    expect(s.gruende.join(" ")).toMatch(/unvollständig/);
    expect(baustellenStatus({ marge: null }).stufe).toBe("unvollstaendig");
  });

  it("K20.11 · fehlende LN-Abdeckung oder unzugeordnete Erlöse machen Einnahmen unsicher", () => {
    const e = erloesStufen({ rechnungen: [{ nr: "R-1", netto: 1000, eingNetto: 1000 }],
      erbracht: [{ lnId: "LN-7", betrag: 400 }] });
    expect(e.fakturiert.wert).toBe(1000);
    expect(e.erbrachtOffen.wert, "erbracht ohne Rechnung ist kein Erlös").toBe(0);
    expect(e.erbrachtOffen.schaetzung).toBe(400);
    expect(e.erbrachtOffen.fest).toBe(false);
    const v = vollstaendigkeit({ luecken: [{ art: "nicht_zugeordnet" }] });
    expect(v.darfDefizitHeissen).toBe(false);
    expect(defizitUrteil({ ergebnis: -200, vollstaendig: v }).urteil).toBe("defizit_vermutet");
  });

  it("K20.12 · ein nicht gemessener Wert ist keine Null", () => {
    const unbekannt = betragPosten({ wert: null, art: "kraftstoff" });
    expect(unbekannt.zustand).toBe("unbekannt");
    expect(betragWort(unbekannt)).toBe("Betrag unbekannt");
    expect(betragWort(betragPosten({ wert: 0 }))).toBe("0 € real");
    const s = betragSumme([betragPosten({ wert: 100 }), unbekannt]);
    expect(s.fest).toBe(false);
    expect(s.vorbehalt).toMatch(/Betrag unbekannt/);
    expect(defizitUrteil({ ergebnis: null }).urteil).toBe("unbekannt");
  });
});

describe("K20 · Von der Analyse zur Entscheidung", () => {
  it("K20.13 · Ursachenanalyse, Vorschläge und Simulationen vergleichen Handlungsoptionen", () => {
    const u = ursachenAnalyse({ zeilen: [{ kostenart: "Unterkunft", soll: 500, ist: 900 }, { kostenart: "Lohn", soll: 1000, ist: 1100 }] });
    expect(u[0]).toMatchObject({ bereich: "Unterkunft", rang: "hauptursache" });
    const s = szenarioRechnen({ erloes: 12000, kosten: 10200,
      szenarien: [{ art: "frei", label: "Hotel statt Fahrten", kostenDelta: -300 }] });
    expect(s.vorher.ergebnis).toBe(1800);
    expect(s.schritte.length + s.abgelehnt.length).toBe(1);
  });

  it("K20.14 · eine Maßnahme braucht einen Verantwortlichen (Pflicht)", () => {
    const e = { problem: "Unterkunft zu teuer", massnahme: "Pension wechseln", verantwortlich: "unterkunft", baustelle: "Bahnhof Musterstadt" };
    expect(entscheidungFehler(e)).toBeNull();
    expect(entscheidungFehler({ ...e, verantwortlich: "" })).toMatch(/Verantwortlicher/);
  });

  // FRAGE F20-1 : Frist und erwartete Wirkung sind an der Entscheidung NICHT Pflicht.
  it("K20.15 · (FRAGE) Frist und erwartete Wirkung — heute optional an der Entscheidung", () => {
    const e = { problem: "Unterkunft zu teuer", massnahme: "Pension wechseln", verantwortlich: "unterkunft", baustelle: "Bahnhof Musterstadt" };
    expect(entscheidungFehler({ ...e, frist: "" }), "Frist nicht Pflicht").toBeNull();
    expect(entscheidungFehler({ ...e, potenzialKosten: 0, potenzialErloes: 0 }), "Wirkung nicht Pflicht").toBeNull();
  });

  it("K20.16 · die spätere Entwicklung zeigt, ob die Entscheidung geholfen hat (Wirkung gemessen, nicht geklickt)", async () => {
    expect(wirkungBewerten({ geplant: 1000, erreicht: 700 }).urteil).toBe("Wirkung bestätigt");
    expect(wirkungBewerten({ geplant: 1000, erreicht: 300 }).urteil).toBe("Ohne Wirkung");
    expect(wirkungBewerten({ geplant: 1000, erreicht: null }).urteil).toBe("offen");
    const e = await entscheidungRepository.vorschlagen({ problem: "Unterkunft zu teuer", massnahme: "Pension wechseln",
      verantwortlich: "unterkunft", baustelle: "Bahnhof Musterstadt", potenzialKosten: 500 }, "Anna Muster");
    await expect(entscheidungRepository.statusSetzen(e.id, "Wirkung bestätigt", "Anna Muster", "x")).rejects.toThrow(/GEMESSEN/);
    await expect(entscheidungRepository.wirkungErfassen(e.id, 400, "Anna Muster", "")).rejects.toThrow(/umgesetzt/);
  });

  it("K20.17 · eine Simulation ändert keine realen Einsatz- oder Kostendaten", () => {
    const vorher = JSON.stringify(MEM);
    const s = szenarioRechnen({ erloes: 1000, kosten: 900, szenarien: [{ art: "frei", label: "x", kostenDelta: -100 }] });
    expect(s.schreibt).toBe(false);
    expect(s.hinweis).toMatch(/nichts gebucht/);
    expect(JSON.stringify(MEM)).toBe(vorher);
  });
});
