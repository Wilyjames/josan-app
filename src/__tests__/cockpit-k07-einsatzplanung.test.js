// Cockpit-Test K3 · Kapitel 07 „Einsatzplanung und Wochensteuerung“
// (Auftrag #20 6524717732, Quelle docs/COCKPIT-TEST/beschreibung.txt @ d199b2bca).
// Je Punkt K07.n des Prüfkatalogs (docs/COCKPIT-TEST/ERGEBNIS-k3-k07.md) ein it().
// Ist die Aussage der Beschreibung im Code kaputt, ist der Punkt rot.
import { describe, it, expect, afterAll } from "vitest";
import { emptyBlock, weekEinsaetze, packWeek, unpackWeek, setDurchfuehrung } from "../lib/woche.js";
import { namensSchluessel } from "../lib/format.js";
import { sKey, wKey, schnappschuss, fingerprintVon, statusFuer, wochenStatus, farbeFuer } from "../modules/bestaetigung/logic.js";
import { bestaetigungErneutNoetig, ablehnungGrundFehler } from "../modules/bestaetigung/versionierung.js";
import { abwesenheitsKonflikte, abwesenheitNotif } from "../modules/bestaetigung/absenz.js";
import { darfEingeplantWerden, SPERRE, expiredCerts, HINWEIS, REPARATUR } from "../modules/einsatzsteuerung/logic.js";
import { zuweisungStatusNotif } from "../modules/notifications/ereignisse.js";

const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "", maId: "", abMaId: "", zweitfunktion: "" })) });

/** Ein Kasten „TEST-COCKPIT Baustelle“, Mo–Mi (mehrtägig), zwei Personen. */
function mkWeek() {
  const b = emptyBlock();
  b.addr = "TEST-COCKPIT Straße 1, 67655 Kaiserslautern";
  b.rechnr = "TEST-COCKPIT-RE-07";
  for (const d of [0, 1, 2]) {
    b.titles[d] = "TEST-COCKPIT Baustelle";
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "TEST-COCKPIT Kunde", anr: "TEST-COCKPIT-AUF-1",
      tp: "TEST-COCKPIT Tor 3", ap: "TEST-COCKPIT Ansprechpartner 0151 000" };
  }
  b.pers = [mkPers(), mkPers()];
  for (const d of [0, 1, 2]) {
    b.pers[0].perDay[d] = { ...b.pers[0].perDay[d], funktion: "100 SI", gemeldet: "Test A", maId: "tA", auto: "X" };
    b.pers[1].perDay[d] = { ...b.pers[1].perDay[d], funktion: "150 SA", gemeldet: "Test B", maId: "tB" };
  }
  b.mat = [{ name: "TEST-COCKPIT Funkgerät", menge: 2 }];
  return { tag: "02.11-08.11.26", monday: new Date(2026, 10, 2).toISOString(), blocks: [b] };
}
const eVon = (w, name, tag) => weekEinsaetze(w).find((e) => e.name === name && e.tag === tag);
const best = (e, w) => ({ st: "bestaetigt", ts: "2026-10-30T10:00:00Z", quelle: "app",
  v: fingerprintVon(e, w.monday), snap: schnappschuss(e, w.monday) });

const STAMM = { mitarbeiter: [{ id: "tA", name: "Test A" }, { id: "tB", name: "Test B" }] };
const MA = STAMM.mitarbeiter[0];
const SCHICHT = { datum: "2026-11-02", funktion: "100 SI", name: "Test A" };

describe("K07 · Was zu einer Schicht gehört", () => {
  it("K07.1 · Baustelle, Adresse, Kunde, Auftragsbezug, Uhrzeit, Treffpunkt, Ansprechpartner, Team/Funktion, Fahrzeug, Material überleben Speichern und Laden", () => {
    const w = mkWeek();
    const r = unpackWeek(JSON.parse(JSON.stringify(packWeek(w))));
    const b = r.blocks[0], D = b.days[0], P = b.pers[0].perDay[0];
    expect(b.titles[0]).toBe("TEST-COCKPIT Baustelle");
    expect(b.addr).toContain("TEST-COCKPIT Straße 1");
    expect(b.rechnr).toBe("TEST-COCKPIT-RE-07");
    expect(D).toMatchObject({ uhrzeit: "07:00-15:00", kunde: "TEST-COCKPIT Kunde", anr: "TEST-COCKPIT-AUF-1",
      tp: "TEST-COCKPIT Tor 3", ap: "TEST-COCKPIT Ansprechpartner 0151 000" });
    expect(P).toMatchObject({ funktion: "100 SI", gemeldet: "Test A" });
    expect(String(P.auto).toUpperCase()).toBe("X");
    expect(b.pers[1].perDay[0].funktion).toBe("150 SA");
    expect(b.mat.length).toBe(1);
  });
  it("K07.2 · ein mehrtägiger Kasten ergibt je Tag und Person einen eigenen Einsatz (Wochenübersicht)", () => {
    const w = mkWeek();
    const es = weekEinsaetze(w);
    expect(es.filter((e) => e.name === "Test A").map((e) => e.tag)).toEqual([0, 1, 2]);
    expect(es.length).toBe(6);
    expect(new Set(es.map((e) => e.id)).size).toBe(6);
    expect(eVon(w, "Test A", 1).baustelle).toBe("TEST-COCKPIT Baustelle");
  });
});

describe("K07 · Geeignete Personen auswählen", () => {
  it("K07.4 · genehmigte Abwesenheit sperrt die Besetzung, mit Grund und Zeitraum", () => {
    const k = { stammdaten: STAMM, antraege: [{ typ: "urlaub", status: "genehmigt", mitarbeiterId: "tA", name: "Test A", von: "2026-11-02", bis: "2026-11-03" }] };
    const r = darfEingeplantWerden(MA, SCHICHT, k);
    expect(r.erlaubt).toBe(false);
    expect(r.gruende[0]).toMatchObject({ code: SPERRE.ABWESEND, text: "Urlaub genehmigt", von: "2026-11-02", bis: "2026-11-03" });
    // ein nur eingereichter Antrag sperrt noch nicht
    const k2 = { stammdaten: STAMM, antraege: [{ ...k.antraege[0], status: "eingereicht" }] };
    expect(darfEingeplantWerden(MA, SCHICHT, k2).erlaubt).toBe(true);
  });
  it("K07.5 · Verfügbarkeit „nein“ sperrt; ohne Eintrag bleibt die Person planbar", () => {
    expect(darfEingeplantWerden(MA, SCHICHT, { stammdaten: STAMM, verfuegbarkeit: { tA: { "2026-11-02": "nein" } } }).gruende
      .map((g) => g.code)).toEqual([SPERRE.NICHT_VERFUEGBAR]);
    expect(darfEingeplantWerden(MA, SCHICHT, { stammdaten: STAMM, verfuegbarkeit: {} }).erlaubt).toBe(true);
  });
  const TYPEN = [
    { id: "t-pflicht", name: "TEST-COCKPIT Pflichtunterlage", pflicht: true },
    { id: "t-si", name: "TEST-COCKPIT SI-Nachweis", voraussetzungFuerFunktionen: ["100 SI"] },
  ];
  const abgelaufen = (typId) => ({ id: "d-" + typId, mitarbeiterId: "tA", typId, ablaufAm: "2026-10-01", createdAt: "2026-01-01T00:00:00Z" });
  it("K07.6 · ein Funktionsnachweis sperrt nur die Funktion, für die er hinterlegt ist", () => {
    const k = { stammdaten: STAMM, dokumentTypen: TYPEN, maDokumente: [abgelaufen("t-si")] };
    const si = darfEingeplantWerden(MA, SCHICHT, k);
    expect(si.erlaubt).toBe(false);
    expect(si.gruende[0]).toMatchObject({ code: SPERRE.DOKUMENT, text: "TEST-COCKPIT SI-Nachweis", ablaufAm: "2026-10-01" });
    expect(darfEingeplantWerden(MA, { ...SCHICHT, funktion: "150 SA" }, k).erlaubt).toBe(true);
  });
  it("K07.7 · eine allgemeine Pflichtunterlage sperrt jede Funktion", () => {
    const k = { stammdaten: STAMM, dokumentTypen: TYPEN, maDokumente: [abgelaufen("t-pflicht")] };
    for (const funktion of ["100 SI", "150 SA"]) {
      const r = darfEingeplantWerden(MA, { ...SCHICHT, funktion }, k);
      expect(r.erlaubt).toBe(false);
      expect(r.gruende[0]).toMatchObject({ code: SPERRE.DOKUMENT, funktionen: [] });
    }
  });
  it("K07.8 · ob ein FEHLENDES Dokument sperrt, hängt von der hinterlegten Regel ab", () => {
    const basis = { stammdaten: STAMM, dokumentTypen: TYPEN, maDokumente: [] };
    expect(darfEingeplantWerden(MA, SCHICHT, basis).erlaubt).toBe(true); // Standard „nur_abgelaufen“
    const streng = darfEingeplantWerden(MA, SCHICHT, { ...basis, stammdaten: { ...STAMM, dokumentRegel: "auch_fehlend" } });
    expect(streng.erlaubt).toBe(false);
    expect(streng.gruende.every((g) => g.code === SPERRE.DOKUMENT && g.fehlt)).toBe(true);
  });
  it("K07.9 · weitere Einsatzkonflikte: Schulung sperrt, eine Doppelbuchung wird gezeigt, nicht gesperrt", () => {
    const r = darfEingeplantWerden(MA, SCHICHT, { stammdaten: STAMM, schulungen: [{ mitarbeiterId: "tA", von: "2026-11-02", bis: "2026-11-02", thema: "TEST-COCKPIT" }] });
    expect(r.gruende.map((g) => g.code)).toContain(SPERRE.SCHULUNG);
    expect(HINWEIS.DOPPELT).toBeTruthy();
    expect(Object.values(SPERRE)).not.toContain(HINWEIS.DOPPELT);
    expect(REPARATUR[HINWEIS.DOPPELT]).toBe("Prüfen, ob beide Einsätze gewollt sind");
  });
});

describe("K07 · Bestätigungen gezielt verfolgen", () => {
  it("K07.10 · offen, bestätigt und abgelehnt sind drei verschiedene Zustände", () => {
    const w = mkWeek(), e = eVon(w, "Test A", 0);
    expect(statusFuer(e, w.monday, undefined, null).st).toBe("offen");
    expect(statusFuer(e, w.monday, undefined, best(e, w)).st).toBe("bestaetigt");
    expect(statusFuer(e, w.monday, undefined, { st: "abgelehnt", ts: "2026-10-30T10:00:00Z", grund: "TEST-COCKPIT" }).st).toBe("abgelehnt");
    // ein Ablehnen ohne Grund nimmt die Anwendung nicht an
    expect(ablehnungGrundFehler({ status: "abgelehnt", grund: "" })).toBeTruthy();
  });
  it("K07.11 · Farben: Grün = bestätigt, Rot = abgelehnt", () => {
    expect(farbeFuer("bestaetigt")).toBe("gruen");
    expect(farbeFuer("abgelehnt")).toBe("rot");
  });
  // FRAGE K07.12 (an den Koordinator): Die Beschreibung sagt „Orange für offen“.
  // Die App malt „offen“ ROT („nicht bestätigt“) und Orange für „pendeln“ und
  // „geändert / neu zu bestätigen“ (logic.js:255), nach dem Wortlaut 18.07
  // („rouge non confirmé / vert confirmé“). Wir raten nicht: der Stand der App
  // ist hier festgehalten, der Punkt bleibt FRAGE.
  it("K07.12 · Farbe von „offen“ (FRAGE: Beschreibung Orange, App Rot)", () => {
    expect(farbeFuer("offen")).toBe("rot");
    expect(farbeFuer("pendeln")).toBe("orange");
    expect(farbeFuer("geaendert")).toBe("orange");
  });
  it("K07.13 · nach einer relevanten Änderung (Baustelle, Treffpunkt, Datum, Funktion) gilt die Bestätigung nicht mehr", () => {
    const w = mkWeek(), e = eVon(w, "Test A", 0), b = best(e, w);
    w.blocks[0].days[0].tp = "TEST-COCKPIT Tor 9";
    const r = statusFuer(eVon(w, "Test A", 0), w.monday, undefined, b);
    expect(r.st).toBe("geaendert");
    expect(farbeFuer(r.st)).toBe("orange");
    expect(r.aenderungen.map((a) => a.feld)).toEqual(["Treffpunkt"]);
    expect(bestaetigungErneutNoetig({ alt: { d: "2026-11-02", b: "X" }, neu: { d: "2026-11-02", b: "Y" } }).noetig).toBe(true);
    // Inhaber 22.10: eine geänderte Uhrzeit wird angezeigt, nicht neu unterschrieben
    const w2 = mkWeek(), e2 = eVon(w2, "Test A", 0), b2 = best(e2, w2);
    w2.blocks[0].days[0].uhrzeit = "09:00-17:00";
    expect(statusFuer(eVon(w2, "Test A", 0), w2.monday, undefined, b2)).toMatchObject({ st: "bestaetigt", uhrzeitAlt: "07:00-15:00" });
  });
  it("K07.14 · jede Zusage gehört zu ihrem Planstand: eine neue Schicht nach der Wochenbestätigung ist offen", () => {
    const w = mkWeek();
    const eA0 = eVon(w, "Test A", 0);
    const conf = { [wKey(w.tag, "Test A")]: "2026-10-30T10:00:00Z" };
    const conf2 = { [wKey(w.tag, "Test A")]: { schichten: { [sKey(eA0)]: best(eA0, w) } } };
    const map = wochenStatus(w, conf, conf2);
    expect(map.get(eA0.id).st).toBe("bestaetigt");
    const neu = map.get(eVon(w, "Test A", 1).id);
    expect(neu.st).toBe("offen");
    expect(neu.neuNachBestaetigung).toBe(true);
    expect(best(eA0, w).v).toBe(fingerprintVon(eA0, w.monday));
  });
});

describe("K07 · Von der Planung zur Durchführung", () => {
  it("K07.15 · Rückmeldungen der Mannschaft (Absage, unsicher) gehen an die Einsatzleitung, wichtig", () => {
    const n = zuweisungStatusNotif({ name: "Test A", maId: "tA", status: "abgelehnt", baustelle: "TEST-COCKPIT Baustelle", tag: "02.11-08.11.26", grund: "TEST-COCKPIT" });
    expect(n).toMatchObject({ an: "dispo:einsatzleiter", prioritaet: "wichtig" });
    expect(n.text).toContain("abgesagt");
    expect(zuweisungStatusNotif({ name: "Test A", status: "pendeln", baustelle: "x" }).prioritaet).toBe("wichtig");
  });
  it("K07.16 · ein kurzfristiger Ausfall (Abwesenheit) trotz Zusage geht an die Einsatzleitung und die Zusage wird wieder offen geprüft", () => {
    const w = mkWeek(), e = eVon(w, "Test A", 0);
    const conf2 = { [wKey(w.tag, "Test A")]: { schichten: { [sKey(e)]: best(e, w) } } };
    const map = wochenStatus(w, {}, conf2);
    const k = abwesenheitsKonflikte(w, map, (name, id, iso) => (name === "Test A" && iso === "2026-11-02" ? "Krank" : null), () => "tA");
    expect(k.length).toBe(1);
    expect(abwesenheitNotif(k[0])).toMatchObject({ an: "dispo:einsatzleiter", prioritaet: "wichtig" });
  });
  it("K07.17 · Warnungen sind Entscheidungsgrundlage: ein abgelaufener Schein warnt, sperrt aber nicht von selbst", () => {
    const qualis = [{ maId: "tA", name: "TEST-COCKPIT Schein", ablauf: "2026-10-01" }];
    expect(expiredCerts(qualis, "Test A", new Date(2026, 10, 2), "tA")).toEqual(["TEST-COCKPIT Schein"]);
    expect(darfEingeplantWerden(MA, SCHICHT, { stammdaten: STAMM, qualis }).erlaubt).toBe(true);
  });
  it("K07.18 · Plan und Durchführung sind getrennt: „nicht durchgeführt“ zählt nicht, der Plan bleibt stehen", () => {
    const w = mkWeek();
    setDurchfuehrung({ [`${w.tag}_${namensSchluessel("Test A")}`]: { schichten: { "b0:t0:p0": { st: "nicht_durchgefuehrt" } } } });
    const e = eVon(w, "Test A", 0);
    expect(e).toBeTruthy();
    expect(e.wirk.zaehlt).toBe(false);
    expect(w.blocks[0].pers[0].perDay[0].gemeldet).toBe("Test A");
    expect(eVon(w, "Test A", 1).wirk.zaehlt).not.toBe(false);
  });
  afterAll(() => setDurchfuehrung({}));
});
