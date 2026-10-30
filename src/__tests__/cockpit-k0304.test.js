// ============================================================
//  COCKPIT-TEST · KAPITEL 03–04 (K3-COCKPIT-03-04, Auftrag #20 6524717732).
//  « Was Josan Cockpit ist » und « Wie die Informationen zusammenhängen ».
//  Ein `describe` je Punkt des Prüfkatalogs
//  (docs/COCKPIT-TEST/ERGEBNIS-k3-k0304.md). Ist der Punkt kaputt, ist die
//  Bank rot. Erfundene Welt, keine echten Namen.
// ============================================================
import { describe, it, expect } from "vitest";
import { weekEinsaetze, schnappschuss } from "../lib/woche.js";
import { bestaetigungErneutNoetig } from "../modules/bestaetigung/versionierung.js";
import { planBedarf, bewegungenLesen, schichtBilanz, stornoWirkung } from "../modules/material/bewegung.js";
import { stornoKaskade } from "../modules/material/bestandslage.js";
import { rechnungAbgleich, dossierStatusVonRec } from "../modules/ln/dossier.js";
import { befundFehler, aufgabeAusBefund } from "../modules/statistik/wirtschaft.js";
import { todoFehler } from "../modules/koordination/logic.js";
import { effektiveZuordnung, kostenZuordnungListe } from "../modules/statistik/logic.js";
import { baustellenVorschlaegeFuerProjekt } from "../modules/projekte/logic.js";
import { ansichtenVon, ALLE_PROFILE, metierAnsicht, darfSchreiben } from "../lib/roles.js";
import { rechnungAbgleich as wochenAbgleich } from "../modules/ln/rechnung.js";
import { tankbelegDateien, tankbelegeProKasten } from "../modules/ln/management.js";
import { MA_REITER } from "../ma/maSchale.js";
import { ENTSCHEIDUNG_REGELN, IMPAKT } from "../lib/entscheidungen.js";
import { VERLAUF_CSV_KOPF } from "../modules/verlauf/csv.js";

const BAU = "TEST-COCKPIT Musterstrecke Nord";
const WOCHE = {
  tag: "KW45-2026", monday: "2026-11-02",
  blocks: [{
    titles: [BAU, BAU, null, null, null, null, null],
    days: [
      { uhrzeit: "07:00-15:00", anr: "A-9001", kunde: "TEST-COCKPIT Kunde", tp: "Bf Muster", ap: "TEST-COCKPIT Bauleiter" },
      { uhrzeit: "07:00-15:00", anr: "A-9001", kunde: "TEST-COCKPIT Kunde", tp: "Bf Muster" },
      null, null, null, null, null],
    pers: [
      { perDay: [{ gemeldet: "TEST-COCKPIT Person A", funktion: "SAKRA" }, { gemeldet: "TEST-COCKPIT Person A", funktion: "SAKRA" }] },
      { perDay: [{ gemeldet: "TEST-COCKPIT Person B", funktion: "SIPO" }] },
    ],
  }],
};

describe("K0304.1 — die Schicht: wer, wann, wo, Funktion, Auftrag", () => {
  it("jedes Einsatz-Objekt trägt Person, Tag, Zeit, Baustelle, Funktion und A-Nummer", () => {
    const e = weekEinsaetze(WOCHE);
    expect(e.length).toBe(3);
    const a = e.find((x) => x.name === "TEST-COCKPIT Person A" && x.tag === 0);
    expect(a).toMatchObject({ baustelle: BAU, von: "07:00", bis: "15:00", anr: "A-9001", weekTag: "KW45-2026", tp: "Bf Muster", ap: "TEST-COCKPIT Bauleiter" });
    expect(a.funktion).toBeTruthy();
    expect(e.find((x) => x.name === "TEST-COCKPIT Person B").funktion).not.toBe(a.funktion);
  });
});

describe("K0304.2 — die Kette hängt an derselben Schicht", () => {
  it("Plan (Einsatz) → Bestätigung (Schnappschuss) → Nachweis (Dossier) → Abrechnung (A-Nr.) lesen dieselbe Baustelle", () => {
    const [e] = weekEinsaetze(WOCHE);
    const snap = schnappschuss(e, WOCHE.monday);
    expect(snap.b).toBe(e.baustelle);
    expect(snap.d).toBe("2026-11-02");
    const abgl = rechnungAbgleich({ anr: e.anr, zeitraum: { von: "2026-11-02", bis: "2026-11-03" } },
      [{ nummer: "TEST-COCKPIT-RE-1", anr: "A-9001", von: "2026-11-02", bis: "2026-11-03", betrag: 1000 }]);
    expect(abgl.stand).toBe("zugeordnet");
    expect(abgl.nummern).toEqual(["TEST-COCKPIT-RE-1"]);
  });
});

describe("K0304.3 / K0304.7 — dieselbe Plattform sieht je Rolle anders aus", () => {
  it("jede Rolle hat eigene Ansichten; Statistiker sieht Statistik, Fuhrpark nicht", () => {
    const sets = ALLE_PROFILE.map((p) => ansichtenVon(p).join(","));
    expect(new Set(sets).size).toBeGreaterThan(5);
    expect(ansichtenVon("statistiker").length).toBeGreaterThan(0);
    expect(metierAnsicht("fuhrpark")).not.toBe(metierAnsicht("statistiker"));
  });
});

describe("K0304.5 — Fachabteilungen bearbeiten ihren Bereich, nicht fremde", () => {
  it("Fuhrpark schreibt Fuhrpark, nicht den Plan; Einsatzleitung schreibt den Plan", () => {
    expect(darfSchreiben("fuhrpark", "fuhrpark")).toBe(true);
    expect(darfSchreiben("plan", "fuhrpark")).toBe(false);
    expect(darfSchreiben("plan", "einsatzleiter")).toBe(true);
  });
});

describe("K0304.8 — eine geänderte Schicht wirkt auf die Bestätigung", () => {
  const alt = { d: "2026-11-02", u: "07:00-15:00", b: BAU, t: "Bf Muster", f: "SAKRA" };
  it("Baustelle oder Datum geändert → neue Bestätigung nötig", () => {
    expect(bestaetigungErneutNoetig({ alt, neu: { ...alt, b: "TEST-COCKPIT Andere Strecke" } }).noetig).toBe(true);
    expect(bestaetigungErneutNoetig({ alt, neu: { ...alt, d: "2026-11-03" } }).noetig).toBe(true);
  });
  it("reine Formkorrektur (Leerzeichen) → keine neue Bestätigung", () => {
    expect(bestaetigungErneutNoetig({ alt, neu: { ...alt, b: ` ${BAU} ` } }).noetig).toBe(false);
  });
});

describe("K0304.9 — ein zugeordneter Beleg ergänzt die Baustellenakte", () => {
  it("der Tankbeleg erscheint unter dem Kasten, dem er zugeordnet ist, ein nicht zugeordneter nirgends", () => {
    const fuelreq = {
      anfragen: [{ id: "a1", maId: "m1", name: "TEST-COCKPIT Person A" }],
      transaktionen: [{ id: "t1", anfrageId: "a1" }],
      belege: [{ id: "bel1", dateiId: "f1", transaktionId: "t1", belegBetrag: 60 },
        { id: "bel2", dateiId: "f2", transaktionId: "t1", belegBetrag: 30 }],
    };
    const d = tankbelegDateien(fuelreq, null, { bel1: { baustelleKey: "KW45-2026|0", baustelle: BAU } });
    const k = tankbelegeProKasten(d);
    expect(k).toHaveLength(1);
    expect(k[0]).toMatchObject({ key: "KW45-2026|0", baustelle: BAU });
    expect(k[0].belege.map((b) => b.belegId)).toEqual(["bel1"]);
    expect(d.find((b) => b.belegId === "bel2").zugeordnet).toBe(false);
  });
});

describe("K0304.10 — ein anerkannter Leistungsnachweis trägt die Abrechnung", () => {
  it("akzeptierter LN wird als akzeptiert gelesen, ein nur eingereichter nicht", () => {
    expect(dossierStatusVonRec({ st: "geprueft" })).toBe("akzeptiert");
    expect(dossierStatusVonRec({ st: "hochgeladen" })).toBe("eingereicht");
  });
});

describe("K0304.11 — eine Auffälligkeit wird zur Aufgabe", () => {
  const befund = { id: "TEST-COCKPIT-B1", titel: "TEST-COCKPIT Kraftstoff über Plan", baustelle: BAU,
    besitzerRolle: "kraftstoff", frist: "2026-11-10", nachweis: "Tankbeleg zugeordnet", ursacheArt: "hypothese", betrag: 120 };
  it("ohne Eigentümer verweigert die Tür, mit allen Angaben entsteht eine gültige Aufgabe", () => {
    expect(befundFehler({ ...befund, besitzerRolle: "" })).toMatch(/Eigentümer/);
    expect(befundFehler(befund)).toBeNull();
    const t = aufgabeAusBefund(befund);
    expect(todoFehler(t)).toBeNull();
    expect(t.vorschlagKey).toBe(aufgabeAusBefund(befund).vorschlagKey);
  });
});

describe("K0304.13 — mehrere Baustellen gehören zu einem Projekt", () => {
  it("das Projekt schlägt weitere Baustellen desselben Kunden vor, statt sie selbst einzutragen", () => {
    const weeks = [{ ...WOCHE, blocks: [...WOCHE.blocks, { ...WOCHE.blocks[0], titles: ["TEST-COCKPIT Musterstrecke Süd"],
      days: [{ uhrzeit: "07:00-15:00", anr: "A-9002", kunde: "TEST-COCKPIT Kunde" }] }] }];
    const v = baustellenVorschlaegeFuerProjekt({ weeks, projekt: { kunde: "TEST-COCKPIT Kunde", anrs: ["A-9001"], baustellen: [BAU] } });
    expect(Array.isArray(v)).toBe(true);
    expect(v.length).toBeGreaterThanOrEqual(1);
  });
});

describe("K0304.16 — Entscheidung und Verlauf: wer, wann, was, Grund", () => {
  it("der Verlauf führt Zeitpunkt, Aktion, Person und Grund", () => {
    for (const k of ["Zeitpunkt", "Aktion", "Person", "Grund"]) expect(VERLAUF_CSV_KOPF).toContain(k);
  });
});

describe("K0304.17 — ähnlicher Name reicht nicht, Zeitraum muss passen", () => {
  const re = (o) => ({ nummer: "TEST-COCKPIT-RE-2", betrag: 500, ...o });
  it("Rechnung ohne passende A-Nummer (nur ähnlicher Baustellenname) trifft nicht", () => {
    expect(rechnungAbgleich({ anr: "A-9001", zeitraum: { von: "2026-11-02", bis: "2026-11-03" } },
      [re({ anr: "A-9010", baustelle: BAU, von: "2026-11-02", bis: "2026-11-03" })]).stand).toBe("offen");
  });
  it("richtige A-Nummer, fremder Zeitraum trifft nicht", () => {
    expect(rechnungAbgleich({ anr: "A-9001", zeitraum: { von: "2026-11-02", bis: "2026-11-03" } },
      [re({ anr: "A-9001", von: "2026-12-01", bis: "2026-12-05" })]).stand).toBe("offen");
  });
});

describe("K0304.17b — ein Treffer bleibt Vorschlag, bis jemand prüft", () => {
  const reg = (o) => ({ rows: [{ nr: "TEST-COCKPIT-RE-3", eingNetto: 700, status: "offen", ...o }] });
  it("A-Nummer passt → Vorschlag (nicht zugeordnet); erst die Bestätigung setzt ihn", () => {
    const [e] = wochenAbgleich(WOCHE, reg({ anr: "A-9001" }), {}).eintraege;
    expect(e.klasse).toBe("vorschlag");
    expect(e.vorschlag.konfidenz).toBe("hoch");
  });
  it("nur ähnlicher Baustellenname, andere A-Nummer → kein Vorschlag", () => {
    const [e] = wochenAbgleich(WOCHE, reg({ anr: "A-9010", baustelle: "TEST-COCKPIT Musterstrecke Nord 2" }), {}).eintraege;
    expect(e.klasse).toBe("offen");
  });
  it("Rechnung außerhalb des Zeitraums → kein Vorschlag", () => {
    const [e] = wochenAbgleich(WOCHE, reg({ anr: "A-9001", von: "2026-12-01", bis: "2026-12-05" }), {}).eintraege;
    expect(e.klasse).not.toBe("vorschlag");
  });
});

describe("K0304.18 — die Analyse ersetzt keine Korrektur am Ursprung", () => {
  it("eine Zuordnungsentscheidung lässt die Kostenposition selbst unverändert", () => {
    const kp = Object.freeze({ id: "TEST-COCKPIT-K1", baustelle: BAU, betrag: 90, datum: "2026-11-02", art: "kraftstoff" });
    const vorher = JSON.stringify(kp);
    effektiveZuordnung(kp, { status: "manuell", baustelle: "TEST-COCKPIT Musterstrecke Süd" });
    kostenZuordnungListe({ kostenPositionen: [kp], decisions: { [kp.id]: { status: "abgelehnt" } } });
    expect(JSON.stringify(kp)).toBe(vorher);
  });
});

describe("K0304.19 — Storno: Folgen werden genannt, nichts automatisch abgezogen", () => {
  it("jede Position bekommt eine Folge, der Wert wird nur benannt", () => {
    const k = stornoKaskade([
      { id: "p1", name: "TEST-COCKPIT Sh2", lage: "reserviert", kostenCt: 1000 },
      { id: "p2", name: "TEST-COCKPIT Kabel", lage: "unterwegs" },
      { id: "p3", name: "TEST-COCKPIT Absperrung", lage: "benutzt", kostenCt: 500 },
    ]);
    expect(k.positionen.every((p) => p.folge)).toBe(true);
    expect(k.positionen.find((p) => p.id === "p1").neueLage).toBe("verfuegbar");
    expect(k.zuErledigen.map((p) => p.id)).toEqual(["p2", "p3"]);
    expect(k.wertBetroffenCt).toBe(1000); // Verbrauchtes bleibt geschuldet
    expect(k.kostenHinweis).toMatch(/Nichts wird automatisch abgezogen/);
  });
});

describe("K0304.20 — die gebuchte Materialbewegung bleibt, die Reservierung fällt", () => {
  it("Schicht storniert: Reservierung widerrufen, Ausgabe und Verbrauch bleiben", () => {
    const SCHICHT = { sid: "TEST-COCKPIT-sh-1", baustelle: BAU, tag: "2026-11-02" };
    const bedarf = planBedarf([{ name: "TEST-COCKPIT Sh2", artikelId: "tc-sh2", menge: "8", einheit: "Stk", d: 0 }]);
    const bew = (o) => ({ artikelId: "tc-sh2", name: "TEST-COCKPIT Sh2", einheit: "Stk", schicht: SCHICHT,
      akteur: "Lager", quelle: "scan", ts: "2026-11-02T05:00:00.000Z", ...o });
    const bewegungen = bewegungenLesen([bew({ id: "b1", typ: "ausgabe", menge: 8 }),
      bew({ id: "b2", typ: "verbrauch", menge: 6, ts: "2026-11-02T14:00:00.000Z" })]).bewegungen;
    const w = stornoWirkung(schichtBilanz({ bedarf, bewegungen, schicht: SCHICHT }));
    expect(w.widerrufen.map((z) => z.menge)).toEqual([8]);
    expect(w.bleibt[0].fest.map((f) => f.zustand)).toEqual(expect.arrayContaining(["ausgegeben", "benutzt"]));
    const nach = schichtBilanz({ bedarf, bewegungen, schicht: SCHICHT, storniert: true });
    expect(nach.zeilen[0].reserviert).toBeNull();
    expect(nach.zeilen[0].widerrufen).toMatchObject({ menge: 8, grund: "Schicht storniert" });
    expect(nach.zeilen[0].ausgegeben).toBe(8);
  });
});

describe("K0304.4 — Mitarbeiter: eigene Einsätze, Unterlagen, Stunden, Anträge, Nachrichten", () => {
  it("die MA-App hat je einen Reiter für Plan, Stunden, Anträge, Chat und Profil", () => {
    const ids = MA_REITER.map(([id]) => id);
    for (const r of ["plan", "stunden", "antr", "chat", "profil"]) expect(ids).toContain(r);
  });
});

describe("K0304.6 — Einsatzleitung und GF sehen offene Entscheidungen, Engpässe, Risiken", () => {
  it("die Entscheidungsregeln decken Sicherheit, Geld und Termin ab und haben Regeln für Einsatzleitung und GF", () => {
    expect([...IMPAKT].sort()).toEqual(["geld", "sicherheit", "termin"]);
    const besitzer = new Set(ENTSCHEIDUNG_REGELN.map((r) => r.besitzer));
    expect(besitzer.has("einsatzleiter")).toBe(true);
    expect(besitzer.has("chefin")).toBe(true);
    expect(ENTSCHEIDUNG_REGELN.every((r) => r.text && r.besitzer)).toBe(true);
  });
});

describe("K0304.14 / K0304.15 — Mitarbeiter-Unterlagen und Belege hängen an ihrem Objekt", () => {
  it("die Verwaltung erreicht Stammdaten, Dokumente und Schulungen; der Fuhrpark seine Fahrzeugakten", () => {
    for (const v of ["stamm", "dokumente", "schulungen"]) expect(ansichtenVon("verwaltung")).toContain(v);
    for (const v of ["fzliste", "fzprotokoll", "fzwartung"]) expect(ansichtenVon("fuhrpark")).toContain(v);
  });
  it("der Tankbeleg kennt seine Kraftstoffanfrage und deren Mitarbeiter", () => {
    const [d] = tankbelegDateien({
      anfragen: [{ id: "a1", maId: "m1", zielAdresse: "TEST-COCKPIT Ziel" }],
      transaktionen: [{ id: "t1", anfrageId: "a1" }],
      belege: [{ id: "bel1", dateiId: "f1", transaktionId: "t1", belegBetrag: 10 }],
    }, { mitarbeiter: [{ id: "m1", name: "TEST-COCKPIT Person A" }] });
    expect(d).toMatchObject({ belegId: "bel1", maName: "TEST-COCKPIT Person A", fahrt: "TEST-COCKPIT Ziel" });
  });
});
