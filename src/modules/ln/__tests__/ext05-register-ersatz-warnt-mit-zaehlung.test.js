// ============================================================
//  EXT-05 · 28.10.2026 — DAS REGISTER ERSETZTE DEN GANZEN RECHNUNGSAUSGANG
//  OHNE ZU FRAGEN.
//
//  Auftrag (Koordinator, PR #6) : « Ein Register-Upload („Daten") ERSETZT den
//  ganzen Rechnungsausgang des Hauses. Prüfe, ob es davor eine deutliche
//  Warnung mit Zählung gibt (Anzahl ersetzter, neuer und wegfallender
//  Rechnungen) und ob die Zuordnungen danach erhalten bleiben. Wenn nicht:
//  Vorschau-Dialog plus Bank. »
//
//  GEMESSEN VOR DEM FIX (FinanzenView · `upReg`, App.jsx l. 17219-17230) :
//  die Datei wird gelesen, und `setRechnreg({stand, rows})` schreibt sofort.
//  Danach EIN Toast : « Register geladen: N Rechnungen (vorher M) ». Keine
//  Frage, keine Zählung ersetzt / neu / wegfallend, kein Wort über die
//  Kästen, deren Rechnung im neuen Register fehlt. Wer aus Versehen eine
//  ältere Datei hochlädt, nimmt den Baustellen ihr Erlös — still.
//
//  DIE ZUORDNUNGEN SELBST BLEIBEN : sie leben am Kasten (`block.rechnr`) und
//  im Audit-Sidecar, nicht im Register. Teil ③ belegt es — mit dem Preis :
//  eine weggefallene Rechnung lässt ihren Kasten « zugeordnet » ohne Betrag.
//  Genau das muss die Vorschau VOR dem Ersetzen nennen.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { koerperAb } from "../../../__tests__/_fenster.js";
import { emptyBlock } from "../../../lib/woche.js";
import { mitStandardStammdaten } from "../../../lib/stammdaten.js";
import { buildGeld } from "../../../lib/geld.js";
import { rechnungAbgleich } from "../rechnung.js";
import { registerVergleich, registerErsatzFrage } from "../registerErsatz.js";

const TAG = "21.09-27.09.26";
const MONTAG = new Date(2026, 8, 21);

/** Zwei Kästen : « Mannheim Hbf » trägt RE-1, « Worms Bf » trägt RE-2. */
function daten() {
  const kasten = (titel, anr, rechnr) => {
    const b = emptyBlock();
    b.titles[0] = titel;
    b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "InfraGo", anr };
    b.pers = [{ perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
    b.pers[0].perDay[0] = { funktion: "100 SI", gemeldet: "Anna Weber", abgerechnet: "", auto: "" };
    b.rechnr = rechnr;
    return b;
  };
  return {
    stammdaten: mitStandardStammdaten({ ma: [{ id: "ma-1", name: "Anna Weber", funktion: "100 SI" }] }),
    weeks: [{ tag: TAG, monday: MONTAG.toISOString(),
      blocks: [kasten("Mannheim Hbf", "A-1", "RE-1"), kasten("Worms Bf", "A-2", "RE-2")] }],
  };
}

const zeile = (nr, eingNetto, extra = {}) =>
  ({ nr, anr: "", netto: eingNetto, brutto: eingNetto, eingNetto, status: "bez.", ...extra });

// Bisher im Haus : RE-1, RE-2 (beide zugeordnet), RE-3 (frei), RE-4 (frei).
const ALT = [zeile("RE-1", 1000), zeile("RE-2", 500.1), zeile("RE-3", 200), zeile("RE-4", 50)];
// Die neue Datei : RE-1 jetzt mit 1200 (Zahlung eingegangen), RE-3 gleich,
// RE-5 und RE-6 neu — RE-2 (zugeordnet !) und RE-4 fehlen.
const NEU = [zeile("RE-1", 1200), zeile("RE-3", 200), zeile("RE-5", 80), zeile("RE-6", 0.2)];

describe("① die Zählung : ersetzt, neu, wegfallend — und wen es trifft", () => {
  const v = registerVergleich(ALT, NEU, daten());

  it("zählt jede Nummer genau einmal, auf beiden Seiten", () => {
    expect(v.alt).toBe(4);
    expect(v.neu).toBe(4);
    expect(v.ersetzt).toBe(2);       // RE-1, RE-3
    expect(v.geaendert).toBe(1);     // RE-1 : 1000 → 1200
    expect(v.hinzu).toBe(2);         // RE-5, RE-6
    expect(v.wegfallend).toBe(2);    // RE-2, RE-4
    expect(v.wegfallendNr).toEqual(["RE-2", "RE-4"]);
  });

  it("nennt die zugeordnete Rechnung, die wegfällt, mit ihrem Kasten und ihrem Betrag", () => {
    expect(v.zugeordnetWeg).toEqual([{ nr: "RE-2", betrag: 500.1, baustellen: ["Worms Bf"] }]);
  });

  it("rechnet die Summen auf den Cent (kein 0,1 + 0,2)", () => {
    expect(v.eingAlt).toBe(1750.1);
    expect(v.eingNeu).toBe(1480.2);
  });

  it("eine im neuen Register stornierte, zugeordnete Rechnung wird genannt", () => {
    const s = registerVergleich(ALT, [...NEU.slice(1), zeile("RE-1", 1200, { status: "storniert" })], daten());
    expect(s.zugeordnetStorniert).toEqual([{ nr: "RE-1", betrag: 1000, baustellen: ["Mannheim Hbf"] }]);
    // stornierte Zeilen bringen kein Geld : die neue Summe kennt RE-1 nicht mehr
    expect(s.eingNeu).toBe(280.2);
  });

  it("Nummern werden wie überall gereinigt verglichen (Leerzeichen, Zahl gegen Text)", () => {
    const w = registerVergleich([zeile(" 26001 ", 10)], [zeile(26001, 10)], null);
    expect(w.ersetzt).toBe(1);
    expect(w.wegfallend + w.hinzu).toBe(0);
  });
});

describe("② die Frage vor dem Ersetzen", () => {
  it("der erste Import ersetzt nichts — keine Frage", () => {
    expect(registerErsatzFrage(registerVergleich([], NEU, daten()))).toBeNull();
    expect(registerErsatzFrage(registerVergleich(null, NEU, daten()))).toBeNull();
  });

  it("sonst eine deutliche Warnung mit allen Zahlen", () => {
    const f = registerErsatzFrage(registerVergleich(ALT, NEU, daten()));
    expect(f.titel).toBe("Rechnungsausgang ersetzen?");
    expect(f.gefahr).toBe(true);
    expect(f.okLabel).toBe("Register ersetzen");
    expect(f.details).toContain("Bisher 4 Rechnungen · neue Datei 4 Rechnungen");
    expect(f.details).toContain("2 bleiben (1 davon mit geändertem Betrag oder Status)");
    expect(f.details).toContain("2 kommen neu hinzu");
    expect(f.details).toContain("2 fallen weg: RE-2, RE-4");
    expect(f.details).toMatch(/1 zugeordnete Rechnung fällt weg — der Kasten behält die Nummer, verliert aber den Betrag: RE-2 \(Worms Bf · 500,10 €\)/);
    expect(f.details).toContain("Eingegangen netto: 1.750,10 € → 1.480,20 €");
    expect(f.details).toContain("Die Zuordnungen an den Kästen bleiben erhalten.");
  });

  it("verliert eine Baustelle Geld, muss das Ersetzen getippt werden", () => {
    expect(registerErsatzFrage(registerVergleich(ALT, NEU, daten())).wort).toBe("ERSETZEN");
    // dieselbe Datei noch einmal : nichts fällt weg, ein Klick genügt
    const gleich = registerErsatzFrage(registerVergleich(ALT, ALT, daten()));
    expect(gleich.wort).toBeUndefined();
    expect(gleich.gefahr).toBe(false);
    expect(gleich.details).toContain("4 bleiben (0 davon mit geändertem Betrag oder Status)");
  });
});

describe("③ die Zuordnungen bleiben erhalten — und das Geld folgt dem neuen Register", () => {
  const abgleich = (rows) => rechnungAbgleich(daten().weeks[0], { stand: "x", rows }).eintraege;
  const erloesJeKasten = (rows) => {
    const g = buildGeld(daten(), null, { rechnreg: { stand: "x", rows } });
    const out = {};
    g.valid.forEach((e) => { out[e.block] = Math.round(((out[e.block] || 0) + (g.erloes[e.id] || 0)) * 100) / 100; });
    return out;
  };

  it("vorher : beide Kästen zugeordnet, Erlös 1000 und 500,10", () => {
    expect(abgleich(ALT).map((e) => [e.klasse, e.betrag])).toEqual([["zugeordnet", 1000], ["zugeordnet", 500.1]]);
    expect(erloesJeKasten(ALT)).toEqual({ 0: 1000, 1: 500.1 });
  });

  it("nachher : RE-1 trägt den neuen Betrag, RE-2 bleibt am Kasten, aber ohne Geld", () => {
    const e = abgleich(NEU);
    expect(e[0]).toMatchObject({ klasse: "zugeordnet", rechnr: "RE-1", betrag: 1200, imRegister: true });
    expect(e[1]).toMatchObject({ klasse: "zugeordnet", rechnr: "RE-2", betrag: null, imRegister: false });
    expect(erloesJeKasten(NEU)).toEqual({ 0: 1200, 1: 0 });
  });
});

describe("④ die Tür : FinanzenView fragt, BEVOR sie ersetzt", () => {
  const app = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
  const start = app.indexOf("const upReg=(e)=>{");
  const koerper = koerperAb(app, start);

  it("upReg existiert noch an seiner Stelle", () => {
    expect(start).toBeGreaterThan(-1);
  });

  it("die Vorschau wird aus altem und neuem Register gebaut und abgewartet", () => {
    expect(koerper).toMatch(/registerErsatzFrage\(registerVergleich\(rechnreg&&rechnreg\.rows,rows,data\)\)/);
    expect(koerper).toMatch(/await frage\(ersatz\)/);
  });

  it("geschrieben wird erst nach der Antwort — ein Nein schreibt nichts", () => {
    const frageAt = koerper.indexOf("await frage(ersatz)");
    const schreibAt = koerper.indexOf("setRechnreg({stand:");
    expect(frageAt).toBeGreaterThan(-1);
    expect(schreibAt).toBeGreaterThan(frageAt);
    expect(koerper.slice(frageAt, schreibAt)).toMatch(/return toast\(/);
  });

  it("die Fassung importiert beide Funktionen aus ihrem Modul", () => {
    expect(app).toMatch(/import \{ registerVergleich, registerErsatzFrage \} from "\.\.\/modules\/ln\/registerErsatz\.js";/);
  });
});

// 04.11.2026 · AUD-D17-301 (Business-Audit, lot C) — `euro()` écrit désormais le format
// allemand avec point de milliers (« 1.234,56 € », lib/format.js) : les montants attendus de
// quatre chiffres et plus de ce banc sont réécrits sous cette forme ; la garde (virgule
// décimale, deux décimales, même arrondi) reste entière.
