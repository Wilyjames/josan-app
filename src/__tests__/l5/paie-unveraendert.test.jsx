// ============================================================
//  M9 c3ox-paie (30.11.2026) — LE CALCUL DE PAIE NE CHANGE PAS (condition de la coordination, 30.11).
//  Ce banc est VERT sur eab71a3d38 ET sur la pointe, sous TZ=UTC et sous TZ=Europe/Berlin : les heures, les montants, les
//  seuils, les statuts et les refus calculés par les fichiers touchés sont IDENTIQUES avant et après, sur des cas INVENTÉS.
//  ① verbunden.js : les lignes de paie qu'il lit (`lohnZeilenAus`, heures et euros) et ses groupes Lohn, à une heure de jour.
//  ② WirtschaftCockpit.jsx : les euros et les pourcentages du tableau de pilotage rendu.
//  ③ antraege/timeline.js : les règles du Vorschuss — les quatre interdits (`vorschussAbzugFehler`), le reste (`vorschussRest`),
//     la Kappung, la fenêtre de 24 h, « un par jour de Berlin » (`offenerVorschussAmTag`) — y compris à 00:30 à Berlin.
//  ④ M9 L5 (30.11) : antraege/logic.js — `abzugStand`, `abzugFaelligkeit`, `vorschussAbzugText`, à une heure de jour.
//  Repris de origin/m9/berlin-tag-paie (src/__tests__/c3ox-paie/paie-unveraendert.test.jsx), même profondeur : imports inchangés.
//  DONNÉES INVENTÉES (aucune personne, aucun montant réels).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { verbundenFuer } from "../../lib/smart/verbunden.js";
import { lohnZeilenAus } from "../../modules/lohn/pruefassistent.js";
import WirtschaftCockpit from "../../modules/statistik/components/WirtschaftCockpit.jsx";
import { vorschussAbzugFehler, vorschussRest, abzugKappung, wiederholterVorschuss, offenerVorschussAmTag,
  vorschussHeuteSchonText, VORSCHUSS_HEUTE_SCHON, liegengebliebene } from "../../modules/antraege/timeline.js";
import { abzugFaelligkeit } from "../../modules/antraege/logic.js"; import { abzugStand, vorschussAbzugText } from "../../modules/antraege/logic.js";   // M9 L5 (30.11) : ④

const nachTitel = (r) => Object.fromEntries(r.gruppen.map((g) => [g.titel, g]));
const STAMM = { mitarbeiter: [{ id: "ma-x1", name: "Testa Muster" }, { id: "ma-x2", name: "Probe Person" }] };

// un mois de paie INVENTÉ : deux lignes, des minutes, des euros, des Zuschläge
const RES = { monat: "2026-11", rows: [
  { maId: "ma-x1", name: "Testa Muster", netMin: 1290, brutto: 412.8, zuschlagSum: 18.25, katStunden: 0,
    rows: [{ id: "e1", date: "2026-11-16", baustelle: "Baustelle Erfunden", durchgefuehrt: true, L: { netMin: 480, von: "07:00", bis: "15:00" } },
      { id: "e2", date: "2026-11-17", baustelle: "Baustelle Erfunden", durchgefuehrt: true, L: { netMin: 810, von: "18:00", bis: "07:30" } }] },
  { maId: "ma-x2", name: "Probe Person", netMin: 455, brutto: 136.5, zuschlagSum: 0, katStunden: 0,
    rows: [{ id: "e3", date: "2026-11-18", baustelle: "Baustelle Erfunden", durchgefuehrt: true, L: { netMin: 455, von: "06:00", bis: "13:35" } }] },
] };
const VORSCHUESSE = [{ id: "v-x1", typ: "vorschuss", status: "genehmigt", mitarbeiterId: "ma-x1", name: "Testa Muster", betrag: 120 }];
const ABZUEGE = [{ maId: "ma-x2", maName: "Probe Person", betrag: 33.4 }];

describe("① verbunden.js — les heures et les euros de la paie qu'il lit sont les mêmes", () => {
  it("lohnZeilenAus (la source des groupes Lohn) : heures, Brutto, Zuschläge, Vorschuss et Kraftstoff offen", () => {
    const z = lohnZeilenAus({ res: RES, vorschuesse: VORSCHUESSE, kraftstoff: ABZUEGE, sd: STAMM });
    expect(z.map((x) => [x.name, x.stunden, x.brutto, x.zuschlaege, x.vorschussOffen, x.kraftstoffAbzugOffen,
      x.schichten.map((s) => [s.datum, s.stunden])])).toEqual([
      ["Testa Muster", 21.5, 412.8, 18.25, 120, 0, [["2026-11-16", 8], ["2026-11-17", 13.5]]],
      ["Probe Person", 7.58, 136.5, 0, 0, 33.4, [["2026-11-18", 7.58]]],
    ]);
  });
  for (const jetzt of ["2026-11-30T10:00:00Z", "2026-11-30", "2026-11-30T12:00:00+01:00"]) {
    it(`les groupes Lohn d'une personne et du mois, à une heure de jour (${jetzt}) : mêmes entrées`, () => {
      const welt = { jetzt, lohnRes: RES, lohnabzuege: ABZUEGE, vorschuesse: VORSCHUESSE, stammdaten: STAMM };
      const p = nachTitel(verbundenFuer({ art: "person", name: "Testa Muster" }, welt));
      const m = nachTitel(verbundenFuer({ art: "monat", monat: "2026-11" }, welt));
      const flach = (g) => g.eintraege.map((e) => [e.text, e.zahl, e.namen]);
      expect([p["Lohn des Monats"].gelesen, m["Personen des Monats"].gelesen, m["Anomalien des Monats"].gelesen])
        .toEqual([true, true, true]);
      expect(flach(m["Personen des Monats"])).toEqual([["Personen mit Lohnzeilen", 2, []]]);
      // la même liste d'anomalies, qu'on la demande par la personne ou par le mois (aucune n'est « Zukunft » de jour)
      const perso = flach(p["Lohn des Monats"]).map((e) => e[0]);
      expect(perso).not.toContain("zukunft_gezaehlt");
      expect(flach(m["Anomalien des Monats"]).map((e) => e[2][0])).not.toContain("zukunft_gezaehlt");
      expect(JSON.stringify(flach(p["Lohn des Monats"]))).toBe(JSON.stringify(flach(nachTitel(verbundenFuer(
        { art: "person", name: "Testa Muster" }, { ...welt, jetzt: "2026-11-30" }))["Lohn des Monats"])));
    });
  }
});

// ------------------------------------------------------------
//  ② WIRTSCHAFT-COCKPIT — le tableau rendu (euros, marges)
// ------------------------------------------------------------
const ZEILEN = [
  { baustelle: "Baustelle Erfunden", kunde: "Kunde Erfunden", tage: 10, anzahl: 20, erloes: 9000, kosten: 7350.5,
    gewinn: 1649.5, marge: 18.33, defizit: false, erloesFehlt: false, pauschalUmlage: 0, kategorien: [] },
  { baustelle: "Baustelle Probe", kunde: "Kunde Probe", tage: 4, anzahl: 6, erloes: 1200, kosten: 2412.75,
    gewinn: -1212.75, marge: -101.06, defizit: true, erloesFehlt: false, pauschalUmlage: 0, kategorien: [] },
];
const CTX = {
  rentab: { geld: { forderungen: [], all: [], netBy: {} }, res: { zeilen: ZEILEN, ankerKey: "2026-11", summe: {}, basis: {}, pauschal: {} } },
  toast: () => {}, drole: "statistiker", schreibRechte: null, periode: "monat", anker: "2026-11-30",
  st: { alleKosten: [] },
};
const ENTSCHEIDUNG = { id: "ent-x1", baustelle: "Baustelle Probe", massnahme: "Maßnahme erfunden", problem: "Problem erfunden",
  verantwortlich: "Statistiker", status: "Umsetzung", potenzialKosten: 300, potenzialErloes: 0, frist: "2026-12-15",
  verlauf: [{ status: "Vorgeschlagen", ts: "2026-11-30T23:30:00.000Z", von: "Statistiker" }, { status: "Umsetzung", ts: "2026-12-01T09:00:00.000Z", von: "Statistiker" }] };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "Banc", rolle: "Statistiker", drole: "statistiker" });
  queryClient.clear();
});

describe("② WirtschaftCockpit.jsx — les euros et les marges du pilotage sont les mêmes", () => {
  it("le tableau rendu porte les mêmes montants, dans le même ordre", () => {
    queryClient.setQueryData(["statistik", "entscheidungen"], [ENTSCHEIDUNG]);
    queryClient.setQueryData(["statistik", "projekte"], []);
    const html = renderToStaticMarkup(
      <QueryClientProvider client={queryClient}><WirtschaftCockpit ctx={CTX} /></QueryClientProvider>);
    const i = html.indexOf('data-baustelle="Baustelle Probe"');
    expect(i, "la ligne de la Baustelle est rendue").toBeGreaterThan(-1);
    const euros = html.match(/-?[\d.]+,\d{2}\s?€/g) || [];
    expect(euros).toEqual(["300,00 €", "1.200,00 €", "2.412,75 €", "-1.212,75 €", "300,00 €", "9.000,00 €", "7.350,50 €", "1.649,50 €",
      "9.763,25 €", "436,75 €"]);   // 24.12.2026, Gegenprobe E1 : die Anschluss-Zeile unter der Tabelle (Kosten und Ergebnis der Baustellen zusammen) ; die Zahlen der Zeilen davor sind unverändert
    expect((html.match(/-?\d+,\d+ ?%/g) || [])).toEqual(["-101,1 %", "-101,1 %", "18,3 %"]);
  });
});

// ------------------------------------------------------------
//  ③ ANTRÄGE — les règles du Vorschuss, mot pour mot, à 00:30 à Berlin aussi
// ------------------------------------------------------------
const V = (extra = {}) => ({ id: "v-x1", typ: "vorschuss", status: "genehmigt", mitarbeiterId: "ma-x1", betrag: 250,
  abzugFaellig: "2026-12", grund: "erfunden", createdAt: "2026-11-30T23:30:00Z", ...extra });

describe("③ timeline.js — aucune règle du Vorschuss ne bouge (seuil, montant, statut, période)", () => {
  it("les quatre interdits rendent les mêmes refus, au centime", () => {
    expect(vorschussAbzugFehler({ antrag: V(), monat: "2026-12" })).toBe(null);
    expect(vorschussAbzugFehler({ antrag: V({ status: "beantragt" }), monat: "2026-12" }))
      .toBe("nicht genehmigt (Eingereicht) — ohne Genehmigung wird nichts abgezogen");
    expect(vorschussAbzugFehler({ antrag: V(), monat: "2026-11" }))
      .toBe("fällig erst im Lohn 2026-12 — ein früherer Abzug nimmt Geld, das noch nicht fällig ist");
    expect(vorschussAbzugFehler({ antrag: V(), monat: "2026-12", schonAbgezogen: [{ antragId: "v-x1", monat: "2026-12", betrag: 100 }] }))
      .toBe("bereits im Lohn 2026-12 abgezogen (100,00 €)");
    expect(vorschussAbzugFehler({ antrag: V(), monat: "2027-01", schonAbgezogen: [{ antragId: "v-x1", monat: "2026-12", betrag: 250 }] }))
      .toBe("nichts mehr offen — 250,00 € von 250,00 € sind bereits abgezogen");
    expect(vorschussAbzugFehler({ antrag: V(), monat: "2026-12", betragJetzt: 200 }))
      .toBe("Betrag weicht ab (200,00 € statt 250,00 €) — ein Grund ist Pflicht");
    expect(vorschussAbzugFehler({ antrag: V(), monat: "2026-12", betragJetzt: 300, aenderungsGrund: "erfunden" }))
      .toBe("mehr abziehen als offen (300,00 € statt 250,00 €) geht nicht");
    expect(vorschussAbzugFehler({ antrag: V({ status: "abgezogen", abzugMonat: "2026-12", abzugBetrag: 250 }), monat: "2026-12" }))
      .toBe("bereits im Lohn 2026-12 abgezogen (250,00 €)");
  });
  it("le reste, la Kappung et l'échéance du 15 : mêmes montants", () => {
    expect(vorschussRest(V(), [{ antragId: "v-x1", betrag: 99.99 }])).toEqual({ soll: 250, bereits: 99.99, rest: 150.01,
      vollstaendig: false, text: "99,99 € von 250,00 € abgezogen" });
    expect(abzugKappung({ rest: 150.01, verfuegbar: 100 })).toEqual({ betrag: 100, uebertrag: 50.01, gekappt: true,
      grund: "Nur 100,00 € möglich — 50,01 € auf den nächsten Monat verschoben" });
    expect(abzugKappung({ rest: 80, verfuegbar: 0 }).grund).toBe("Lohn dieses Monats reicht nicht — 80,00 € auf den nächsten Monat verschoben");
    expect(abzugKappung({ rest: 80, verfuegbar: null })).toEqual({ betrag: 80, uebertrag: 0, gekappt: false, grund: null });
    expect(abzugFaelligkeit("2026-11-15T22:30:00Z")).toBe("2026-11-15");   // 15.11 23:30 à Berlin : encore le 15
    expect(abzugFaelligkeit("2026-11-15T23:30:00Z")).toBe("2026-12-15");   // 16.11 00:30 à Berlin : après le 15
  });
  it("la fenêtre de 24 h et « un par jour de Berlin » : mêmes réponses, à 00:30 à Berlin", () => {
    const alt = { id: "v-alt", typ: "vorschuss", status: "beantragt", mitarbeiterId: "ma-x1", betrag: 50, grund: "erfunden",
      createdAt: "2026-11-30T23:10:00Z" };   // 01.12 00:10 à Berlin
    const neu = { id: "v-neu", typ: "vorschuss", mitarbeiterId: "ma-x1", betrag: 50, grund: "erfunden" };
    expect(wiederholterVorschuss([alt], neu, "2026-11-30T23:30:00Z")).toBe(alt);
    expect(wiederholterVorschuss([alt], neu, "2026-12-02T23:30:00Z")).toBe(null);
    expect(offenerVorschussAmTag([alt], neu, "2026-11-30T23:30:00Z")).toBe(alt);   // même jour de Berlin (01.12)
    expect(offenerVorschussAmTag([alt], neu, "2026-11-30T22:30:00Z")).toBe(null);  // 30.11 23:30 à Berlin : la veille
    expect(offenerVorschussAmTag([{ ...alt, status: "genehmigt" }], neu, "2026-11-30T23:30:00Z")).toBe(null);
    expect(vorschussHeuteSchonText(alt)).toBe(`${VORSCHUSS_HEUTE_SCHON} (50,00 € um 00:10 Uhr)`);
  });
  it("liegengebliebene ne touche ni au montant, ni au statut, ni au destinataire de la relance", () => {
    const a = V({ status: "genehmigt", createdAt: "2026-11-20T10:00:00Z" });
    const [r] = liegengebliebene([a], { heute: "2026-11-30T10:00:00Z" });
    expect([r.betrag, r.status, r.wartetAuf, r.abzugFaellig, r.tage]).toEqual([250, "genehmigt", "Lohn", "2026-12", 10]);
  });
});

// ------------------------------------------------------------
//  ④ M9 L5 (30.11) — antraege/logic.js : `abzugStand`, `abzugFaelligkeit`, `vorschussAbzugText`, à une heure de JOUR
//  (hors de la fenêtre 00:00–02:00 que le lot L5 corrige) : mêmes montants, même reste, même statut, même échéance.
// ------------------------------------------------------------
describe("④ logic.js (L5) — l'état de la coupe d'un Vorschuss ne bouge pas, de jour", () => {
  const G = (extra = {}) => ({ id: "v-x2", typ: "vorschuss", status: "genehmigt", mitarbeiterId: "ma-x1", betrag: 300,
    entschiedenAm: "2026-11-10T09:00:00Z", createdAt: "2026-11-09T09:00:00Z", ...extra });
  const flach = (s) => s && [s.stufe, s.soll, s.bereits, s.rest, s.teilweise, s.faellig];
  it("abzugStand : soll, bereits, rest, stufe et échéance identiques (Date, instant, jour seul)", () => {
    expect(flach(abzugStand(G(), "2026-11-14"))).toEqual(["offen", 300, 0, 300, false, "2026-11-15"]);
    expect(flach(abzugStand(G(), "2026-11-16"))).toEqual(["ueberfaellig", 300, 0, 300, false, "2026-11-15"]);
    expect(flach(abzugStand(G(), new Date("2026-11-16T12:00:00Z")))).toEqual(["ueberfaellig", 300, 0, 300, false, "2026-11-15"]);
    expect(flach(abzugStand(G(), "2026-11-15T12:00:00Z"))).toEqual(["offen", 300, 0, 300, false, "2026-11-15"]);
    expect(flach(abzugStand(G({ entschiedenAm: "2026-11-20T09:00:00Z" }), "2026-11-30"))).toEqual(["offen", 300, 0, 300, false, "2026-12-15"]);
    expect(flach(abzugStand(G({ abzuege: [{ monat: "2026-11", betrag: 226.81 }] }), "2026-11-20")))
      .toEqual(["ueberfaellig", 300, 226.81, 73.19, true, "2026-11-15"]);
    expect(flach(abzugStand(G({ status: "abgezogen", abzugBetrag: 300, abzugFaellig: "2026-11-15" }), "2026-11-20")))
      .toEqual(["abgezogen", 300, 300, 0, false, "2026-11-15"]);
    expect(abzugStand(G({ status: "beantragt" }), "2026-11-20")).toBe(null);
    expect(abzugStand({ ...G(), typ: "tausch" }, "2026-11-20")).toBe(null);
    expect(flach(abzugStand(G({ abzugFaellig: "2026-12-15" }), "2026-12-16"))).toEqual(["ueberfaellig", 300, 0, 300, false, "2026-12-15"]);
  });
  it("abzugFaelligkeit et vorschussAbzugText : mêmes échéances et même phrase", () => {
    expect(abzugFaelligkeit("2026-11-15T10:00:00Z")).toBe("2026-11-15");
    expect(abzugFaelligkeit("2026-11-16T10:00:00Z")).toBe("2026-12-15");
    expect(abzugFaelligkeit("2026-12-20T10:00:00Z")).toBe("2027-01-15");
    expect(abzugFaelligkeit("2026-11-10")).toBe("2026-11-15");
    expect(abzugFaelligkeit("2026-11")).toBe(null);
    expect(vorschussAbzugText(G({ abzuege: [{ monat: "2026-11", betrag: 226.81 }] }), "2026-11-20"))
      .toBe("226,81 € abgezogen (11.2026) · 73,19 € offen — fällig 15.11.2026");
  });
});
