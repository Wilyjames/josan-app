// ============================================================
//  F0 (R354) · 28.10.2026 — URLAUB / KRANK / FEIERTAG DES BÜRO-PERSONALS
//  IM STUNDENLOHN (Befund #25 6473960876 ; Inhaber-Entscheid #25 6474097090,
//  16:10Z : F1 = b — Soll/Tag des Büro-Vertrags, sonst 8 h ; KEIN Zuschlag im
//  Büro-Lohn ; Schulung nur, wenn die Baustelle sie bezahlt). Rot auf 3445fd06d.
//
//  Seit EXT-15 (Entscheid 3) zahlte niemand die Abwesenheit einer Büro-Person
//  mit Stundenlohn : der Baustellen-Lohn lässt sie aus, `bueroLohnMonat`
//  zählte nur validierte Büro-Einträge. Fixtures erfunden.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { bueroLohnMonat, bueroDatevZeilen, bueroKategorienJeMa, bueroLohnMonatVoll, bueroStundenJeAbwesenheitstag, bueroAbwesenheitDazu } from "../../modules/lohn/buero.js";
import { kategorienLohn } from "../../lib/lohn.js";
import { berechneLohnMonat } from "../../modules/lohn/logic.js";
import { kategorienJeMaBauer } from "../../modules/lohn/components/LohnBereich.jsx";

const OLGA = { id: "o1", name: "Olga Office", einsatzbereich: "buero", einsatzbereichAb: "2026-01-01", eintritt: "2026-01-01", vertrag: "vollzeit", datevPersonalnr: "205" };
const SD = () => ({ mitarbeiter: [{ ...OLGA }], loehne: { o1: { std: 20 } }, zuschlaege: { feiertage: ["2026-12-25"] } });
const antrag = (typ, von, bis) => ({ id: typ + von, typ, status: "genehmigt", maId: "o1", name: "Olga Office", von, bis });
const URLAUB = [antrag("urlaub", "2026-10-12", "2026-10-16")];
const lohn = ({ sd = SD(), monat = "2026-10", eintraege = [], antraege = URLAUB, konfig = {} } = {}) =>
  bueroLohnMonat(eintraege, sd, monat, konfig, bueroKategorienJeMa({ sd, monat, eintraege, antraege, konfig }));

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

describe("F0 · Büro im Stundenlohn : die bezahlte Abwesenheit kommt in Lohn › Büro", () => {
  it("Olga, 5 Tage Urlaub, 20 €/h, kein Tagessoll (8 h) → 800 € in Lohn › Büro, DATEV 40 h / 800 €", () => {
    const r = lohn();
    expect(r.o1).toMatchObject({ betrag: 800, abwesenheit: { stunden: 40, betrag: 800 } });
    expect(bueroDatevZeilen(r, SD(), "2026-10")).toEqual([expect.objectContaining({ personalnr: "205", stunden: 40, betrag: 800, lohnart: 1010 })]);
  });

  it("nichts doppelt : der Baustellen-Lohn zahlt Olga nicht (EXT-15 Entscheid 3 bleibt)", () => {
    const map = kategorienJeMaBauer({ antraege: URLAUB, sd: SD(), einsaetze: [] })("2026-10");
    expect(map.size).toBe(0);
    const b = berechneLohnMonat({ einsaetze: [], sd: SD(), konfig: {}, monat: "2026-10", kategorienJeMa: map });
    expect((b.rows || []).some((x) => x.maId === "o1")).toBe(false);
  });

  it("Fixgehalt unverändert : 3000 € mit oder ohne Urlaub, keine Abwesenheit obendrauf", () => {
    const k = { o1: { modus: "fix", fixgehalt: 3000 } };
    expect(lohn({ konfig: k }).o1).toEqual(lohn({ konfig: k, antraege: [] }).o1);
    expect(lohn({ konfig: k }).o1).toMatchObject({ betrag: 3000, fix: true });
    expect(lohn({ konfig: k }).o1.abwesenheit).toBeUndefined();
  });

  it("Krank (Vollzeit) wird bezahlt — dieselbe Absenz-Regel wie die Baustelle", () => {
    const r = lohn({ antraege: [antrag("krank", "2026-10-05", "2026-10-06")] });
    expect(r.o1).toMatchObject({ betrag: 320, abwesenheit: { stunden: 16 } });
  });

  it("Feiertag : bezahlt, sobald der Monat einen validierten Büro-Tag hat (Regel n°272) ; der Arbeitstag zählt einmal", () => {
    const eintraege = [{ id: "e1", maId: "o1", datum: "2026-12-01", stunden: 8, geprueft: true }];
    const r = lohn({ monat: "2026-12", eintraege, antraege: [] });
    expect(r.o1).toMatchObject({ stunden: 8, abwesenheit: { stunden: 8 }, betrag: 320 });
  });

  it("ein gearbeiteter Büro-Tag im Urlaub zählt einmal (Büro verdrängt den Urlaub)", () => {
    const eintraege = [{ id: "e1", maId: "o1", datum: "2026-10-12", stunden: 8, geprueft: true }];
    const r = lohn({ eintraege });
    expect(r.o1).toMatchObject({ stunden: 8, abwesenheit: { stunden: 32 }, betrag: 800 });
  });

  it("F1 (b) : mit Tagessoll des Büro-Vertrags zählt der Abwesenheitstag sein Soll/Tag (6 h → 600 €) ; Woche/5 ebenso", () => {
    expect(lohn({ konfig: { o1: { modus: "stunden", stundenTag: 6 } } }).o1).toMatchObject({ betrag: 600, abwesenheit: { stunden: 30 } });
    expect(bueroStundenJeAbwesenheitstag({ stundenWoche: 30 })).toBe(6);
    expect(bueroStundenJeAbwesenheitstag({ stundenTag: 6 }, "8h")).toBe(8);   // (a)
  });

  it("gelöscht / nicht abrechnen : keine Abwesenheit bezahlt", () => {
    const sd = SD(); sd.mitarbeiter[0].nichtAbrechnen = true;
    expect(lohn({ sd }).o1).toBeUndefined();
  });

  it("die Photo beim Schließen rechnet wie der Schirm (Abwesenheiten aus dem Magasin gelesen)", async () => {
    MEM["state:antraege"] = URLAUB;
    expect(await bueroLohnMonatVoll([], SD(), "2026-10", {})).toEqual(lohn());
  });

  // Inhaber 16:10Z, wörtlich : « mit Soll/Tag 8 h → 800 € ; mit Soll/Tag 6 h → 600 € ; ohne Soll → 800 € »
  it("Inhaber-Bänke : Soll/Tag 8 h → 800 €, 6 h → 600 €, ohne Soll → 800 € ; Woche 30 h → 6 h/Tag → 600 €", () => {
    expect(lohn({ konfig: { o1: { modus: "stunden", stundenTag: 8 } } }).o1.betrag).toBe(800);
    expect(lohn({ konfig: { o1: { modus: "stunden", stundenTag: 6 } } }).o1.betrag).toBe(600);
    expect(lohn({ konfig: { o1: { modus: "stunden" } } }).o1.betrag).toBe(800);
    expect(lohn().o1.betrag).toBe(800);
    expect(lohn({ konfig: { o1: { modus: "stunden", stundenWoche: 30 } } }).o1.betrag).toBe(600);
  });

  it("ein Krank-Tag und ein Feiertag zählen genauso (Soll/Tag 6 h → je 120 €)", () => {
    const k = { o1: { modus: "stunden", stundenTag: 6 } };
    expect(lohn({ konfig: k, antraege: [antrag("krank", "2026-10-05", "2026-10-05")] }).o1).toMatchObject({ betrag: 120, abwesenheit: { stunden: 6 } });
    const eintraege = [{ id: "e1", maId: "o1", datum: "2026-12-01", stunden: 6, geprueft: true }];
    expect(lohn({ konfig: k, monat: "2026-12", eintraege, antraege: [] }).o1).toMatchObject({ stunden: 6, abwesenheit: { stunden: 6 }, betrag: 240 });
  });

  it("kein Zuschlag : Nacht-, Sonntags- und Feiertagsstunden einer Büro-Person zählen nur den Grundlohn", () => {
    const sd = SD(); sd.zuschlaege = { ...sd.zuschlaege, nacht: 25, sonntag: 50, feiertag: 100, samstag: 25 };
    const eintraege = [
      { id: "n", maId: "o1", datum: "2026-12-06", von: "22:00", bis: "06:00", stunden: 8, geprueft: true },   // Sonntag, Nacht
      { id: "f", maId: "o1", datum: "2026-12-25", von: "08:00", bis: "16:00", stunden: 8, geprueft: true },   // Feiertag gearbeitet
    ];
    const r = lohn({ sd, monat: "2026-12", eintraege, antraege: [antrag("urlaub", "2026-12-14", "2026-12-14")] });
    // 16 h gearbeitet + 1 Urlaubstag 8 h (der gearbeitete Feiertag zählt einmal) — alles × 20 €
    expect(r.o1).toMatchObject({ stunden: 16, abwesenheit: { stunden: 8 }, betrag: 480 });
  });

  it("Schulung : zählt, weil der Baustellen-Lohn sie bezahlt (UP, Grundlohn)", () => {
    expect(kategorienLohn(SD(), OLGA, [{ datum: "2026-10-20", kuerzel: "UP", stunden: 8 }]).betrag).toBe(160);
    const sd = SD(); const k = { o1: { modus: "stunden", stundenTag: 6 } };
    const kat = bueroKategorienJeMa({ sd, monat: "2026-10", antraege: [], schulungen: [{ mitarbeiterId: "o1", von: "2026-10-20", bis: "2026-10-21" }], konfig: k });
    expect(bueroLohnMonat([], sd, "2026-10", k, kat).o1).toMatchObject({ betrag: 240, abwesenheit: { stunden: 12 } });
  });

  it("der Schirm (bueroAbwesenheitDazu ∘ bueroLohnMonat) rechnet wie die Photo (bueroLohnMonat mit Tagen)", () => {
    const kat = bueroKategorienJeMa({ sd: SD(), monat: "2026-10", antraege: URLAUB });
    expect(bueroAbwesenheitDazu(bueroLohnMonat([], SD(), "2026-10", {}), SD(), "2026-10", kat)).toEqual(bueroLohnMonat([], SD(), "2026-10", {}, kat));
  });

  it("die Statistik / Aufrufer ohne Tage : unverändert (kein Abwesenheitsbetrag)", () => {
    expect(bueroLohnMonat([], SD(), "2026-10", {})).toEqual({});
  });
});
