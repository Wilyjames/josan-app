// 24.12.2026 · « Du kannst die Fehler nicht einfach so laufen lassen » : je Regel (Seite Personen) die Fälle, in denen sie falsch Alarm gab. ALLES ERFUNDEN.
// Jeder Fall steht neben seinem echten Gegenstück : der falsche Alarm schweigt, der echte bleibt.
import { describe, it, expect, afterEach } from "vitest";
import { ablaufVorschau } from "../../lib/vorschauAblauf.js";
import { personenDeckungsLage } from "../../modules/datencenter/deckungLage.js";
import { personenLageMelden, nichtAntretenPruefer, istWegAm, schichtVorbei } from "../../modules/abwesenheit/trittAn1224.js";
import { unbestaetigteZeilen, faelleZuTun } from "../../modules/bestaetigung/rueck.js";
import { sKey } from "../../modules/bestaetigung/logic.js";
import { einweisungFehltZahl, einweisungFehltListe } from "../../lib/smart/qmQuellen.js";
import { eskalierteLn, lnManagementListe } from "../../modules/ln/management.js";
import { weekEinsaetze } from "../../lib/woche.js";
import { ABRECHNUNG_ART, entscheidungsQuelleAbrechnung } from "../../modules/zeitbefund/abrechnung.js";
import { ohneGeschlosseneMonate } from "../../modules/zeitbefund/ohneGeschlossen1224.js";
import { auMahnungen } from "../../modules/abwesenheit/logic.js";
import { autoTodos } from "../../modules/todo/logic.js";
import { eskalationen } from "../../modules/koordination/logic.js";

const JETZT = new Date("2026-10-13T08:00:00+02:00");   // Dienstag, 08:00 in Berlin
const TYPEN = [{ id: "t-sa", name: "Sakra-Schein", voraussetzungFuerFunktionen: ["150 SA"] }];
/** Montag bis Freitag, 22:00 bis 06:00. `mehr(d)` ändert den Tag, `wer` die Person. */
const woche = ({ mehr = () => ({}), wer = "A. Muster", maId = "m-a", uhr = "22:00-06:00", z = null } = {}) => ({ tag: "12.10-18.10.26", monday: "2026-10-12T00:00:00+02:00", blocks: [{ addr: "", rechnr: "", titles: Array(7).fill("Musterstadt"), mat: [],
  days: Array(7).fill(0).map((_, d) => ({ uhrzeit: d < 5 ? uhr : "", kunde: d < 5 ? "Musterkunde" : "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", ...(z && d < 5 ? { z } : {}), ...mehr(d) })),
  pers: [{ perDay: Array(7).fill(0).map((_, i) => (i < 5 ? { funktion: "150 SA", gemeldet: wer, abgerechnet: "", auto: "", maId } : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }] }] });
const person = (mehr = {}) => [{ id: "m-a", name: "A. Muster", funktionen: ["150 SA"], ...mehr }];
const frei = (von, bis, mehr = {}) => ({ id: "a-1", typ: "krank", status: "genehmigt", maId: "m-a", name: "A. Muster", von, bis, ...mehr });
const pflichtTage = (mitarbeiter, w = woche()) => {
  const l = personenDeckungsLage({ verwaltung: { maDokumente: [], dokumentTypen: TYPEN, maFunktionen: {} }, mitarbeiter, weeks: [w], jetzt: JETZT });
  return l.faelle.flatMap((f) => f.schichten.map((s) => s.tag)).sort();
};
const vorschauTage = (mitarbeiter, w = woche()) => ablaufVorschau({ weeks: [w], sd: { mitarbeiter }, maDokumente: [], dokumentTypen: TYPEN, qualis: [{ id: "q-a", maId: "m-a", name: "Sakra-Schein", ablauf: "2026-10-12" }], jetzt: JETZT })
  .dossiers.flatMap((d) => d.schichten.map((s) => s.tag)).sort();
const TAGE = ["2026-10-13", "2026-10-14", "2026-10-15", "2026-10-16"];

afterEach(() => personenLageMelden({}));

for (const [regel, tage] of [["Pflicht vor dem Einsatz", pflichtTage], ["Nachweis läuft ab", vorschauTage]]) {
  describe(regel, () => {
    it("echt : die Person tritt an, der Nachweis fehlt", () => expect(tage(person())).toEqual(TAGE));
    it("ausgetreten : nur die Tage bis zum Austritt", () => expect(tage(person({ austritt: "2026-10-14" }))).toEqual(TAGE.slice(0, 2)));
    it("deaktiviert : kein Alarm", () => expect(tage(person({ aktiv: false }))).toEqual([]));
    it("genehmigt abwesend : kein Alarm an diesen Tagen", () => { personenLageMelden({ antraege: [frei("2026-10-14", "2026-10-15")] }); expect(tage(person())).toEqual([TAGE[0], TAGE[3]]); });
    it("Antrag noch offen oder von jemand anderem : der Alarm bleibt", () => {
      personenLageMelden({ antraege: [frei("2026-10-14", "2026-10-15", { status: "eingereicht" }), frei("2026-10-14", "2026-10-15", { maId: "m-b", name: "A. Muster" })] });
      expect(tage(person())).toEqual(TAGE);
    });
    it("die Schicht von heute ist schon zu Ende : « vor dem Einsatz » ist vorbei", () => expect(tage(person(), woche({ uhr: "05:00-07:30" }))).toEqual(TAGE.slice(1)));
  });
}

describe("Schicht nicht bestätigt", () => {
  const offen = (w, lage) => unbestaetigteZeilen(w, new Map(), { jetzt: JETZT, nichtAntreten: nichtAntretenPruefer({ monday: w.monday, jetzt: JETZT, lage, beendet: false }) });
  it("echt : fünf Schichten warten, auch die von gestern (der Lohn wartet auf sie)", () => expect(offen(woche(), { mitarbeiter: person() })[0].wartend).toBe(5));
  it("die ganze Woche abwesend : die Person schuldet keine Antwort", () => expect(offen(woche(), { antraege: [frei("2026-10-12", "2026-10-18")], mitarbeiter: person() })).toEqual([]));
  it("zwei Tage abwesend : nur die drei anderen warten", () => expect(offen(woche(), { antraege: [frei("2026-10-14", "2026-10-15")], mitarbeiter: person() })[0].wartend).toBe(3));
  it("ausgetreten : nur die Tage davor", () => expect(offen(woche(), { mitarbeiter: person({ austritt: "2026-10-12" }) })[0].wartend).toBe(1));
  it("eine Absage bleibt sichtbar, auch bei Abwesenheit : sie braucht Ersatz", () => {
    const w = woche(), e = weekEinsaetze(w)[2], z = unbestaetigteZeilen(w, new Map([[e.id, { st: "abgelehnt" }]]), { jetzt: JETZT, nichtAntreten: nichtAntretenPruefer({ monday: w.monday, jetzt: JETZT, lage: { antraege: [frei("2026-10-12", "2026-10-18")] }, beendet: false }) });
    expect(z[0].abgelehnt.length).toBe(1); expect(z[0].wartend).toBe(0);
  });
});

describe("Planungs-Fall : was noch etwas verlangt", () => {
  const fall = (day, mehr = {}) => { const e = weekEinsaetze(woche()).find((x) => x.tag === day); return { id: "f" + day, tag: "12.10-18.10.26", name: "A. Muster", schichtKey: sKey(e), day, status: "offen", quelle: "abwesenheit", ...mehr }; };
  const n = (faelle, w = woche(), zeilen = []) => faelleZuTun(w, faelle, zeilen, JETZT).length;
  it("echt : heute und morgen zählen", () => expect(n([fall(1), fall(2)])).toBe(2));
  it("der Tag ist vorbei", () => expect(n([fall(0)])).toBe(0));
  it("die Person ist ersetzt oder die Schicht storniert", () => { expect(n([fall(2)], woche({ wer: "B. Beispiel", maId: "m-b" }))).toBe(0); expect(n([fall(2)], woche({ mehr: (d) => (d === 2 ? { status: "Storniert" } : {}) }))).toBe(0); });
  it("dieselbe abgelehnte Schicht zählt einmal, nicht als Person und als Fall", () => expect(n([fall(2)], woche(), [{ abgelehnt: [weekEinsaetze(woche()).find((x) => x.tag === 2)] }])).toBe(0));
  it("ohne lesbaren Tag : er zählt wie bisher", () => expect(n([{ id: "x", status: "offen", beschreibung: "von Hand" }])).toBe(1));
});

describe("Einweisung fehlt vor der Schicht", () => {
  const z = { einweisung: { pflicht: true, status: "offen" } };
  const zahl = (w) => { const l = einweisungFehltListe(w, JETZT.toISOString()); expect(einweisungFehltZahl(w, JETZT.toISOString())).toBe(l.length); return l.length; };
  it("echt : vier Tage ab heute", () => expect(zahl(woche({ z }))).toBe(4));
  it("storniert, ausgefallen", () => expect(zahl(woche({ z, mehr: (d) => (d === 2 ? { status: "Storniert" } : d === 3 ? { status: "Ausfallschicht bezahlt" } : {}) }))).toBe(2));
  it("die Schicht von heute ist zu Ende", () => expect(zahl(woche({ z, uhr: "05:00-07:30" }))).toBe(3));
});

describe("Leistungsnachweis zweimal abgelehnt", () => {
  const T = "12.10-18.10.26", ab = { st: "abgelehnt", anzahlAblehnungen: 2, ts: "2026-10-13T08:00:00Z", fileId: "x" };
  it("echt : er wartet auf einen neuen", () => expect(eskalierteLn({ [`${T}|0|1`]: ab }).length).toBe(1));
  it("die ganze Karte wurde danach angenommen", () => expect(eskalierteLn({ [`${T}|0|1`]: ab, [`${T}|0|box`]: { bestaetigt: true, ts: "2026-10-14T08:00:00Z", tage: [0, 1, 2] } })).toEqual([]));
  it("die Karte wurde ohne diesen Tag angenommen, oder davor : er bleibt", () => {
    expect(eskalierteLn({ [`${T}|0|1`]: ab, [`${T}|0|box`]: { bestaetigt: true, ts: "2026-10-14T08:00:00Z", tage: [0, 2], abgelehnteTage: [1] } }).length).toBe(1);
    expect(eskalierteLn({ [`${T}|0|1`]: ab, [`${T}|0|box`]: { bestaetigt: true, ts: "2026-10-12T08:00:00Z", tage: [0, 1, 2] } }).length).toBe(1);
  });
  it("ein neuerer Nachweis eines anderen Tages deckt ihn", () => expect(eskalierteLn({ [`${T}|0|1`]: ab, [`${T}|0|2`]: { st: "akzeptiert", ts: "2026-10-15T08:00:00Z", fileId: "y", zeitraum: { von: "2026-10-12", bis: "2026-10-14" } } })).toEqual([]));
});

describe("LN fehlt : das Menü zählt wie das LN-Management", () => {
  const fehlt = (w, ln) => lnManagementListe(w, ln, null, null, new Date("2026-10-15T12:00:00+02:00")).filter((e) => e.nachweisPflichtig && e.lnStand === "fehlt").length;
  it("echt : drei beendete Schichten ohne Nachweis", () => expect(fehlt(woche(), {})).toBe(3));
  it("ein Nachweis über den Zeitraum deckt alle drei", () => expect(fehlt(woche(), { "12.10-18.10.26|0|0": { st: "hochgeladen", fileId: "y", ts: "2026-10-15T08:00:00Z", zeitraum: { von: "2026-10-12", bis: "2026-10-14" } } })).toBe(0));
});

describe("die Bausteine", () => {
  it("Austrittstag ist ein Arbeitstag ; deaktiviert gilt nicht rückwirkend", () => {
    expect(istWegAm({ austritt: "2026-10-14" }, "2026-10-14", "2026-10-13")).toBe(false); expect(istWegAm({ austritt: "2026-10-14" }, "2026-10-15", "2026-10-13")).toBe(true);
    expect(istWegAm({ aktiv: false }, "2026-10-12", "2026-10-13")).toBe(false); expect(istWegAm(null, "2026-10-12", "2026-10-13")).toBe(false);
  });
  it("die Nachtschicht von gestern endet heute um 06:00 ; ohne Uhrzeit erst morgen", () => {
    const mo = "2026-10-12T00:00:00+02:00", nacht = { tag: 0, von: "22:00", bis: "06:00" };
    expect(schichtVorbei(nacht, mo, new Date("2026-10-13T05:59:00+02:00"))).toBe(false); expect(schichtVorbei(nacht, mo, new Date("2026-10-13T06:00:00+02:00"))).toBe(true);
    expect(schichtVorbei({ tag: 0 }, mo, new Date("2026-10-12T23:00:00+02:00"))).toBe(false); expect(schichtVorbei({ tag: 0 }, mo, new Date("2026-10-13T01:00:00+02:00"))).toBe(true);
  });
  it("zwei gleiche Namen ohne Nummer : im Zweifel bleibt der Alarm", () => {
    const w = woche({ maId: "" }), p = nichtAntretenPruefer({ monday: w.monday, jetzt: JETZT, lage: { mitarbeiter: [{ id: "1", name: "A. Muster", aktiv: false }, { id: "2", name: "A. Muster" }] } });
    expect(p({ ...weekEinsaetze(w)[3], maId: "" })).toBeNull();
  });
});

describe("Stunden vom Lohn-Manager abgerechnet, noch nicht angesehen", () => {
  const blick = { von: "erfunden", ts: "2026-10-12T10:00:00Z" };
  const befund = (gesehenVon, ist = null) => ({ id: "zb-1", tag: "2026-10-12", sid: "s-1", person: { name: "A. Muster", maId: "m-a" }, plan: { von: "07:00", bis: "15:00", netto: 420, baustelle: "Nord" }, ist,
    korrekturen: [{ id: "abr-1", art: ABRECHNUNG_ART, ts: "2026-10-12T09:00:00Z", rolle: "lohn", kategorie: "sonstiges", text: "Eine Stunde länger", minuten: 480, vorschlagMinuten: 420, von: "07:00", bis: "16:00", gesehenVon }] });
  const zahl = (rolle, g) => entscheidungsQuelleAbrechnung([befund(g)], { rolle }).length;
  it("echt : wer noch nicht hingesehen hat, sieht die Zeile", () => expect([zahl("chefin", {}), zahl("teamleiter", { chefin: blick }), zahl("master", { chefin: blick })]).toEqual([1, 1, 1]));
  it("wer schon hingesehen hat, bekommt sie nicht mehr", () => expect(zahl("chefin", { chefin: blick })).toBe(0));
  it("ohne Profil bleibt es wie bisher", () => expect(entscheidungsQuelleAbrechnung([befund({ chefin: blick })])).toHaveLength(1));
});

describe("Ist-Stunden weichen vom Plan ab", () => {
  const L = [{ id: "a", tag: "2026-09-30" }, { id: "b", tag: "2026-10-01" }];
  it("echt : der offene Monat bleibt, der abgeschlossene schweigt", () => expect(ohneGeschlosseneMonate(L, { "2026-09": { status: "geschlossen" }, "2026-10": { status: "offen" } }).map((x) => x.id)).toEqual(["b"]));
  it("wieder geöffnet : die Abweichung ist wieder da", () => expect(ohneGeschlosseneMonate(L, { "2026-09": { status: "offen" } })).toBe(L));
  it("Abschlüsse nicht gelesen : nichts verschwindet", () => { expect(ohneGeschlosseneMonate(L, undefined)).toBe(L); expect(ohneGeschlosseneMonate(null, {})).toBeNull(); });
});

describe("Offene Bestätigungen", () => {
  it("die Zahl zählt Bestätigungen, nicht Schichten", () => {
    const satz = (n) => eskalationen({ bestaetigungOffen: n }).map((x) => x.text);
    expect([satz(0), satz(1), satz(3)]).toEqual([[], ["1 Bestätigung offen"], ["3 Bestätigungen offen"]]);
  });
});

describe("AU fehlt", () => {
  const a = { id: "k1", typ: "krank", status: "genehmigt", maId: "m-a", name: "A. Muster", von: "2026-10-05", bis: "2026-10-06" }, b = { ...a, id: "k2", von: "2026-10-04", bis: "2026-10-08", fileId: "f1" };
  const zahl = (...l) => auMahnungen(l, person(), JETZT).meldungen.length;
  it("echt : keine AU, eine Mahnung", () => expect(zahl(a)).toBe(1));
  it("die AU liegt an einer anderen Krankmeldung, die alle Tage deckt : keine Mahnung", () => expect(zahl(a, b)).toBe(0));
  it("sie deckt nicht alle Tage, ist abgelehnt oder gehört jemand anderem : die Mahnung bleibt", () => expect([zahl(a, { ...b, bis: "2026-10-05" }), zahl(a, { ...b, status: "abgelehnt" }), zahl(a, { ...b, maId: "m-b" })]).toEqual([1, 1, 1]));
});

describe("Aufgabe « Dokument abgelaufen »", () => {
  const eine = (sperrt) => autoTodos({ dokAblauf: [{ refId: "d-1", maName: "A. Muster", typ: "Schein", ablauf: "2026-10-01", abgelaufen: true, sperrt }] }, JETZT)[0];
  it("echt : die Sperre ist an und schließt die Person", () => expect([eine(true).beschreibung.includes("nicht planbar"), eine(true).prioritaet]).toEqual([true, "kritisch"]));
  it("ohne Sperre ist niemand gesperrt : kein « nicht planbar », nicht kritisch", () => expect([eine(false).beschreibung, eine(false).prioritaet]).toEqual(["Schein ist abgelaufen. Verlängerung anfordern.", "wichtig"]));
});
