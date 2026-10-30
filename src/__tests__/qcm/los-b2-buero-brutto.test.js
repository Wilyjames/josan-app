// ============================================================
//  QCM LOS-B2 · 30.10.2026 (K1-QCM-LOS-B) — die Antworten des Inhabers
//  (docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md), Client-Seite.
//   W1D.1 a) Überschneidende Büro-Zeiten: die Porte bucht sie nicht
//            (Server: los-b2-buero-ueberlappung-pglite).
//   W1D.3 a) Baustelle am selben Tag: Rückfrage vor dem Speichern.
//   K18.25 a) Feste Zeile unter der Summe und im Kopf des Exports.
//   W1I.4 a) Beleg: das Büro-Soll zählt nur Werktage Mo–Fr (schon so).
//  ROT OHNE DEN FIX: ① ② ③ ④. ⑤ ist Beleg (grün vorher wie nachher).
//  A blanc : MEM, mode demo. ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { bueroRepository, BUERO_KEY, bueroStundenkonto } from "../../modules/lohn/buero.js";
import * as plausi from "../../modules/lohn/bueroPlausi.js";
import { mitarbeiterVerlaufDokument } from "../../modules/lohn/export.js";

const AKTEUR = "Test Lohn";
const TAG = "2026-11-26";
const SAISIE = { maId: "m04", datum: TAG, von: "08:00", bis: "12:00", notiz: "Büro", akteur: AKTEUR };
const lebend = async () => ((await sGet(BUERO_KEY, [])) || []).filter((e) => !e.geloescht);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("QCM W1D.1 · keine Überschneidung", () => {
  it("① zwei Fenster, die sich überschneiden: das zweite wird abgelehnt, auch mit eigener Clef", async () => {
    await bueroRepository.eintragen({ ...SAISIE, clientRequestId: "a" });
    await expect(bueroRepository.eintragen({ ...SAISIE, von: "11:00", bis: "15:00", clientRequestId: "b" }))
      .rejects.toThrow(/überschneidet sich/);
    await expect(bueroRepository.eintragen({ ...SAISIE, clientRequestId: "c" })).rejects.toThrow(/überschneidet sich/);
    expect((await lebend()).length).toBe(1);
  });

  it("② was sich nicht überschneidet, geht: zweites Fenster, anderer Tag, anderer MA, nur Stunden", async () => {
    await bueroRepository.eintragen({ ...SAISIE, clientRequestId: "a" });
    await bueroRepository.eintragen({ ...SAISIE, von: "12:00", bis: "16:00", clientRequestId: "b" });
    await bueroRepository.eintragen({ ...SAISIE, datum: "2026-11-27", clientRequestId: "c" });
    await bueroRepository.eintragen({ ...SAISIE, maId: "m05", clientRequestId: "d" });
    await bueroRepository.eintragen({ maId: "m04", datum: TAG, stunden: 1, notiz: "Nachtrag", akteur: AKTEUR, clientRequestId: "e" });
    expect((await lebend()).length).toBe(5);
    expect(plausi.bueroUeberlappung).toBeTypeOf("function");
  });
});

describe("QCM W1D.3 · Baustelle am selben Tag", () => {
  const sd = { mitarbeiter: [{ id: "m04", name: "Test Vier" }] };
  const monday = "2026-11-23";   // Donnerstag 26.11 = tag 3
  it("③ eingeplante Baustelle → Rückfrage „einsatz“; storniert zählt nicht", () => {
    const einsaetze = [{ name: "Test Vier", monday, tag: 3, baustelle: "TEST-BS-1", wirk: { zaehlt: true } },
      { name: "Test Vier", monday, tag: 3, baustelle: "TEST-BS-STORNO", wirk: { zaehlt: false } }];
    const f = plausi.bueroRueckfragen({ alt: [], maId: "m04", datum: TAG, von: "08:00", bis: "12:00", einsaetze, sd });
    expect(f.map((x) => x.code)).toEqual(["einsatz"]);
    expect(f[0].text).toMatch(/TEST-BS-1/);
    expect(f[0].text).not.toMatch(/STORNO/);
    expect(plausi.bueroRueckfragen({ alt: [], maId: "m04", datum: "2026-11-27", von: "08:00", bis: "12:00", einsaetze, sd })).toEqual([]);
  });
});

describe("QCM K18.25 · Brutto ist keine Lohnabrechnung", () => {
  it("④ der Satz steht im Kopf des Exports und unter der Summe am Schirm", () => {
    const dok = mitarbeiterVerlaufDokument({ name: "Test", periode: "monat", verlauf: { rows: [] }, detail: { schichten: [] }, konfig: {} });
    expect(JSON.stringify(dok.meta)).toMatch(/keine Lohnabrechnung/);
    const lb = readFileSync(new URL("../../modules/lohn/components/LohnBereich.jsx", import.meta.url), "utf8");
    expect(lb).toMatch(/data-testid="lohn-brutto-hinweis"/);
    expect(lb).toMatch(/\[tt\("Hinweis"\), tt\(LOHN_BRUTTO_HINWEIS\)\]/);
    expect(lb).toMatch(/untertitel = monthLabel\(mk\)[^\n]*LOHN_BRUTTO_HINWEIS/);
  });
});

describe("QCM W1I.4 · Beleg", () => {
  it("⑤ das Büro-Soll zählt nur Werktage (Mo–Fr)", () => {
    const sd = { mitarbeiter: [{ id: "m04", name: "Test Vier", eintritt: "2026-11-01" }] };
    const konto = bueroStundenkonto({ sd, maId: "m04", bisMonat: "2026-11", konfig: { m04: { stundenTag: 8 } } });
    expect(konto.at(-1).soll).toBe(21 * 8);   // November 2026: 21 Werktage Mo–Fr
  });
});
