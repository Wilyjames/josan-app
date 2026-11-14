// ============================================================
//  11.11.2026 · M2 ZÉRO LOHN-LIB ③ — « 07:00–07:00 » IM BÜRO : 0 h, UND DER REFUS SAGT WARUM.
//
//  `netMinutes("07:00","07:00")` = 0 (Audit 25.07, ArbZG — hier NICHT neu entschieden : ob das 24 h
//  wären, entscheidet der Inhaber). Die Porte des Büros lehnte die Zeile mit « Keine Stunden — von/bis
//  oder Stundenzahl angeben » ab — obwohl von/bis da waren : das Büro sah nicht, dass Beginn = Ende
//  die Ursache ist. Jetzt nennt der Refus sie (Wortlaut des Prüfassistenten), die Stunden bleiben 0.
//  Für die Schichten des Plans meldet der Prüfassistent es schon (`schicht_beginn_gleich_ende`,
//  audit-lohn-24h-schicht-null-euro.test.js).
//
//  MONDE INVENTÉ : « Probe Büro », Satz erfunden.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setActiveLang } from "../../../i18n.js";
import { netMinutes } from "../../../lib/lohn.js";
import { bueroRepository, BUERO_KEY } from "../buero.js";
import { bueroKeineStundenText, bueroNetto, bueroRueckfragen } from "../bueroPlausi.js";

const MA = "ma-m2z-1";
const MONAT = "2026-08";

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  setActiveLang("de");
});

describe("③ Beginn = Ende : die Stunden bleiben 0", () => {
  it("netMinutes und bueroNetto rechnen unverändert 0", () => {
    expect(netMinutes("07:00", "07:00")).toBe(0);
    expect(netMinutes("07:00", "07:00", new Date(2026, 7, 12))).toBe(0);
    expect(bueroNetto({ von: "07:00", bis: "07:00" })).toBe(0);
  });
});

describe("③ der Text des Refus", () => {
  it("nennt Beginn = Ende mit den Uhrzeiten", () => {
    expect(bueroKeineStundenText({ von: "07:00", bis: "07:00" })).toBe("Beginn = Ende (07:00–07:00) zählt 0 h — Uhrzeit prüfen.");
  });
  it("ohne Uhrzeiten, oder mit getippter Stundenzahl : der Text von bisher", () => {
    const alt = "Keine Stunden — von/bis oder Stundenzahl angeben.";
    expect(bueroKeineStundenText({ von: "", bis: "" })).toBe(alt);
    expect(bueroKeineStundenText({ von: "07:00", bis: "07:00", stunden: "0" })).toBe(alt);
    expect(bueroKeineStundenText({})).toBe(alt);
  });
  it("die Rückfrage schweigt weiter (die Porte spricht selbst, P052-3)", () => {
    expect(bueroRueckfragen({ alt: [], maId: MA, datum: `${MONAT}-12`, von: "07:00", bis: "07:00" })).toEqual([]);
  });
});

describe("③ die Porte : eintragen und bearbeiten", () => {
  it("eintragen 07:00–07:00 wird abgelehnt und nennt die Ursache ; nichts geschrieben", async () => {
    await expect(bueroRepository.eintragen({ maId: MA, datum: `${MONAT}-12`, von: "07:00", bis: "07:00", akteur: "Lohnbüro" }))
      .rejects.toThrow(/Beginn = Ende \(07:00–07:00\) zählt 0 h/);
    expect(await sGet(BUERO_KEY, [])).toEqual([]);
  });
  it("eintragen ohne alles : der alte Refus", async () => {
    await expect(bueroRepository.eintragen({ maId: MA, datum: `${MONAT}-12`, akteur: "Lohnbüro" }))
      .rejects.toThrow(/Keine Stunden — von\/bis oder Stundenzahl angeben/);
  });
  it("die Korrektur auf 08:00–08:00 wird abgelehnt und nennt die Ursache ; die Zeile bleibt", async () => {
    const e = await bueroRepository.eintragen({ maId: MA, datum: `${MONAT}-12`, von: "08:00", bis: "16:30", akteur: "Lohnbüro" });
    await expect(bueroRepository.bearbeiten({ id: e.id, von: "08:00", bis: "08:00", grund: "Tippfehler", akteur: "Lohnbüro", rolle: "lohn" }))
      .rejects.toThrow(/Beginn = Ende \(08:00–08:00\) zählt 0 h/);
    const z = (await sGet(BUERO_KEY, []))[0];
    expect([z.von, z.bis, z.stunden]).toEqual(["08:00", "16:30", 8]);
  });
});
