// ============================================================
//  BANK · K3-LN-NAVI — DIE EINGANGSTAFEL AM SCHIRM.
//  (Inhaber-Auftrag #43 6534206218, Punkt 2.)
//
//  Was der Schirm WIRKLICH zeigt, mit `react-dom/server` : ein Wort je
//  Zustand mit seinem Satz DANEBEN (nicht in einem `title`), die Quelle je
//  Zeile, die Einordnung Baustelle → KW, und die Lücken. Eine nicht gelesene
//  Quelle zeigt „nicht gemessen“, keine Null und keine leere Liste.
//
//  ERFUNDENE DATEN : „P-Baustelle …“, „P-Sakra …“, „P-Mitarbeiter …“.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import LnEingangTafel from "../components/LnEingangTafel.jsx";
import { emptyBlock } from "../../../lib/woche.js";
import { lnKey } from "../logic.js";
import { postfachRechnen } from "../postfachLage.js";
import { attentenAusPlan, deckung, NICHT_GEMESSEN } from "../postfach.js";
import { erwartungenBilden } from "../postfachRadar.js";

const TAG_A = "28.09-04.10.26";
const TAG_B = "05.10-11.10.26";
const mkPers = () => ({ perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
function block(titel, anr, kunde) {
  const b = emptyBlock();
  for (const d of [1, 3]) {
    b.titles[d] = titel;
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde, anr };
  }
  b.pers = [mkPers()];
  return b;
}
const woche = (tag, monday) => ({ tag, monday,
  blocks: [block("P-Baustelle Nord", "A-N1", "P-Kunde Nord"), block("P-Baustelle Sued", "A-S1", "P-Kunde Sued")] });
const WOCHEN = [woche(TAG_A, new Date(2026, 8, 28).toISOString()), woche(TAG_B, new Date(2026, 9, 5).toISOString())];

const upLn = (o) => ({ fileId: `f-${o.st}-${o.wer}`, fname: "LN-Muster.pdf",
  ts: "2026-10-28T10:00:00.000Z", quelle: "sakra", baustelle: "", anr: "", ...o });
const LN_STATE = {
  [lnKey(TAG_A, 0, 1)]: upLn({ st: "hochgeladen", wer: "P-Sakra C", von: "2026-09-29", bis: "2026-09-29", tage: [1], fname: "nord-kw40.pdf" }),
  [lnKey(TAG_A, 0, 3)]: upLn({ st: "geprueft", wer: "P-Sakra C", von: "2026-10-01", bis: "2026-10-01", tage: [3], fname: "nord-geprueft.pdf" }),
  [lnKey(TAG_A, 1, 1)]: upLn({ st: "hochgeladen", quelle: "mitarbeiter", wer: "P-Mitarbeiter A", von: "2026-09-29", bis: "2026-09-29", tage: [1], fname: "sued-ma.pdf" }),
  [lnKey(TAG_A, 1, 3)]: upLn({ st: "abgelehnt", quelle: "mitarbeiter", wer: "P-Mitarbeiter A", motiv: "unleserlich", von: "2026-10-01", bis: "2026-10-01", tage: [3], fname: "sued-abgelehnt.pdf" }),
  [lnKey(TAG_B, 0, 1)]: upLn({ st: "hochgeladen", quelle: "ln_manager", wer: "P-Buero B", von: "2026-10-06", bis: "2026-10-06", tage: [1], fname: "buero-kw41.pdf" }),
};
const welt = () => postfachRechnen({ dokumente: [], lnState: LN_STATE, weeks: WOCHEN });
const zeige = (props) => renderToStaticMarkup(createElement(LnEingangTafel, props));

// ------------------------------------------------------------
//  EINE GEWÄHLTE WOCHE, AM SCHIRM.
//
//  Ein Klick auf ◀ ▶ oder „Heute“ setzt `nav.kw`, und die gemeinsame
//  Komponente merkt den Stand unter `app:modulnav:<modul>`. Ein statischer
//  Render liest ihn von dort — hier steht also derselbe Zustand wie nach dem
//  Klick, ohne ein zweites Mal nachzubauen, was die Komponente schon tut.
// ------------------------------------------------------------
const setzeSpeicher = (s) =>
  Object.defineProperty(globalThis, "localStorage", { value: s, configurable: true, writable: true });

function zeigeMitKw(props, kw) {
  const merk = { "app:modulnav:ln-eingang": JSON.stringify({ v: 1, filter: {}, gruppe: "zustand", kw }) };
  const vorher = globalThis.localStorage;
  setzeSpeicher({ getItem: (k) => (k in merk ? merk[k] : null), setItem: () => {} });
  try { return zeige(props); } finally { setzeSpeicher(vorher); }
}

/** Wie viele Nachweis-Zeilen der Schirm WIRKLICH trägt. */
const zeilen = (html) => html.split('data-testid="ln-eingang-zeile"').length - 1;

describe("K3-LN-NAVI · die Eingangstafel zeigt, was die Lesung sagt", () => {
  it("die vier Quellen stehen am Schirm, jede mit ihrer Zahl", () => {
    const w = welt();
    const html = zeige({ lesung: w.lesung, kaesten: w.kaesten });
    expect(html).toContain('data-testid="ln-eingang-quellen"');
    for (const q of ["sakra", "mitarbeiter", "buero", "digital"]) {
      expect(html).toContain(`data-quelle="${q}"`);
    }
    expect(html).toContain("Sakra");
    expect(html).toContain("Mitarbeiter");
    expect(html).toContain("Büro");
    expect(html).toContain("Digital");
  });

  it("jede Zustandsliste trägt ihren SATZ sichtbar — nicht in einem `title`", () => {
    const w = welt();
    const html = zeige({ lesung: w.lesung, kaesten: w.kaesten });
    expect(html).toContain('data-zustand="eingegangen"');
    expect(html).toContain('data-zustand="akzeptiert"');
    expect(html).toContain('data-zustand="abgelehnt"');
    expect(html).toContain("Da und noch ungeprüft");
    expect(html).toContain("ein eingegangenes Dokument ist nicht akzeptiert");
    // Der Satz steht im Fluss, nicht in einem Attribut, das kein Finger trifft.
    expect(html).not.toMatch(/title="[^"]*ungeprüft/);
  });

  it("die Zeilen nennen Baustelle, Quelle, Zeitraum, KW, Person und Dateiname", () => {
    const w = welt();
    const html = zeige({ lesung: w.lesung, kaesten: w.kaesten });
    expect(html).toContain('data-testid="ln-eingang-zeile"');
    expect(html).toContain("P-Baustelle Nord");
    expect(html).toContain("P-Mitarbeiter A");
    expect(html).toContain("sued-ma.pdf");
    expect(html).toContain("P-Kunde Sued");
    expect(html).toContain("KW 40");
    expect(html).toContain('data-testid="ln-eingang-quelle"');
  });

  it("eingeordnet: Baustelle, darin die Perioden; dieselbe Baustelle über zwei Wochen ist EINE Gruppe", () => {
    const w = welt();
    const html = zeige({ lesung: w.lesung, kaesten: w.kaesten });
    expect(html).toContain('data-testid="ln-eingang-baustelle"');
    expect(html).toContain('data-periode="2026-W40"');
    expect(html).toContain('data-periode="2026-W41"');
    expect(html).toContain("A-N1");
  });

  it("die Kopfzeile ist die GEMEINSAME von K1-NAVI, mit Suche, Chips, Gruppen und KW", () => {
    const w = welt();
    const html = zeige({ lesung: w.lesung, kaesten: w.kaesten });
    // Die Kopfzeile der gemeinsamen Komponente, an ihrer eigenen Marke erkannt.
    expect(html).toContain('data-modnav="kopf"');
    expect(html).toContain('data-modul="ln-eingang"');
    // EIN Suchfeld, und es nennt, wonach es sucht (Person und Datei inbegriffen).
    expect(html).toContain('type="search"');
    expect(html).toContain("Person");
    expect(html).toContain("Datei");
    // Die vier Gruppierungen und die Chips der beiden eigenen Prüfer.
    for (const g of ["Zustand", "Baustelle", "KW", "Keine"]) expect(html).toContain(g);
    expect(html).toContain("Quelle");
    // Der Zähler „n von m Nachweise“ der gemeinsamen Komponente.
    expect(html).toContain("Nachweise");
  });

  it("ein fester Vorfilter des Aufrufers schränkt ein und steht NICHT als Chip", () => {
    const w = welt();
    const bk = w.lesung.dossiers.find((d) => d.baustelle === "P-Baustelle Sued").baustelleKey;
    const html = zeige({ lesung: w.lesung, kaesten: w.kaesten, vorFilter: { baustelleKey: bk } });
    expect(html).toContain("sued-ma.pdf");
    expect(html).not.toContain("nord-kw40.pdf");
    // Das Baustellen-Postfach hat seine Baustelle schon gewählt : kein Chip dafür.
    expect(html).not.toContain('data-filter="baustelle"');
  });

  it("der KW-Schalter sagt geradeheraus, ob er gerade eingrenzt", () => {
    const w = welt();
    const html = zeige({ lesung: w.lesung, kaesten: w.kaesten });
    // Beim Öffnen: ALLE Wochen. Der Schalter der gemeinsamen Komponente
    // zeigt die laufende Woche an, auch wenn keine gewählt ist — diese
    // Zeile verhindert den Fehlschluss in beide Richtungen.
    expect(html).toContain('data-testid="ln-eingang-kw-stand"');
    expect(html).toContain("Alle Wochen");
    expect(html).toContain("grenzt auf Wunsch");
    // Ein ungeprüfter Nachweis aus einer früheren Woche steht also da.
    expect(html).toContain("nord-kw40.pdf");
    expect(html).toContain("buero-kw41.pdf");
  });

  // ------------------------------------------------------------
  //  K4-PRÜFER-12 · #43 6535724555 — DER KW-FILTER LEERTE DEN SCHIRM.
  //
  //  Der Schirm bildete den Schlüssel über `kwSchluessel` der gemeinsamen
  //  Komponente (`2026-W40`), das Modul gab ihn als `2026-W40` — jeder
  //  Klick auf eine Woche zeigte null Zeilen. Keine Bank sah es, weil keine
  //  die beiden Formate gegeneinander hielt. Diese hier hält sie: sie
  //  verlangt, dass eine gewählte Woche EINGRENZT, und nicht leert.
  // ------------------------------------------------------------
  it("ein Klick auf eine Woche zeigt genau die Nachweise DIESER Woche — nicht null", () => {
    const w = welt();
    const props = { lesung: w.lesung, kaesten: w.kaesten };
    const alle = zeige(props);
    const kw40 = zeigeMitKw(props, { jahr: 2026, kw: 40 });
    const kw41 = zeigeMitKw(props, { jahr: 2026, kw: 41 });

    // „Alle Wochen“ zeigt alle — der Rückweg greift.
    expect(zeilen(alle)).toBe(5);
    // Eine gewählte Woche ÄNDERT die Trefferzahl, ohne sie auf null zu setzen.
    expect(zeilen(kw40)).toBe(4);
    expect(zeilen(kw41)).toBe(1);
    expect(zeilen(kw40) + zeilen(kw41)).toBe(zeilen(alle));
    // Und es sind GENAU die Nachweise dieser Woche, nicht die der anderen.
    expect(kw40).toContain("nord-kw40.pdf");
    expect(kw40).not.toContain("buero-kw41.pdf");
    expect(kw41).toContain("buero-kw41.pdf");
    expect(kw41).not.toContain("nord-kw40.pdf");
    // Der Stand nennt die Woche in der Hausschrift, nie als rohen Schlüssel.
    expect(kw40).toContain("KW 40 / 2026");
    expect(kw40).not.toContain("Nur 2026-");
  });

  it("bei 390 px liegt die Navigation in einer Zeile mit Filter-Knopf", () => {
    const w = welt();
    const html = zeige({ lesung: w.lesung, kaesten: w.kaesten, schmal: true });
    expect(html).toContain("fsearch-fbtn");
    expect(html).toContain("⚙");
    // Die Listen stehen trotzdem da — die Form ändert sich, nicht der Inhalt.
    expect(html).toContain('data-testid="ln-eingang-zustand"');
  });

  it("die Lücken „ohne LN“ stehen je Baustelle und Woche", () => {
    const w = welt();
    const schichten = [
      { sid: "s1", baustelleKey: "bk-nord", datum: "2026-09-29", durchgefuehrt: true },
      { sid: "s2", baustelleKey: "bk-nord", datum: "2026-10-06", durchgefuehrt: true },
    ];
    const deck = deckung(attentenAusPlan(erwartungenBilden(schichten, []).zeilen), [], {});
    const html = zeige({ lesung: w.lesung, kaesten: [{ key: "bk-nord", titel: "P-Baustelle Nord" }], deckungsStand: deck });
    expect(html).toContain('data-testid="ln-eingang-luecken"');
    expect(html).toContain("Ohne LN");
    expect(html).toContain('data-testid="ln-eingang-luecke-woche"');
    expect(html).toContain("ohne Nachweis");
  });

  it("eine ungemessene Deckung sagt „nicht gemessen“ — sie zeigt keine null Lücken", () => {
    const w = welt();
    const html = zeige({ lesung: w.lesung, kaesten: w.kaesten, deckungsStand: null });
    expect(html).toContain('data-testid="ln-eingang-luecken-ungemessen"');
    expect(html).toContain(NICHT_GEMESSEN);
    expect(html).not.toContain('data-testid="ln-eingang-luecken"');
  });

  it("keine Lesung zeigt nichts — nicht eine leere Liste", () => {
    const html = zeige({ lesung: null });
    expect(html).toContain('data-testid="ln-eingang-ungemessen"');
    expect(html).toContain(NICHT_GEMESSEN);
    expect(html).not.toContain('data-testid="ln-eingang-zeile"');
  });

  it("eine TEILWEISE Lesung sagt ihre Grenze an und zeigt trotzdem ihre Listen", () => {
    const l = postfachRechnen({ dokumente: [], lnState: null, weeks: WOCHEN }).lesung;
    const html = zeige({ lesung: l, kaesten: [] });
    expect(l.teilweise).toBe(true);
    expect(html).toContain('data-testid="ln-eingang-teilweise"');
    expect(html).toContain('data-testid="ln-eingang-quellen"');
  });
});
