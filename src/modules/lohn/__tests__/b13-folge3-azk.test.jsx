import "../../../__tests__/_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// ============================================================
//  31.10.2026 · B-13 Folge-3 (r363.6) `feat/azk-auszahlung-folge-3` —
//  INHABER-ENTSCHEID ~09:05Z (vom Koordinator wörtlich übermittelt ;
//  Nachtrag zu K1E-17, docs/INHABER-ENTSCHEIDE/K1-ENTSCHEIDE-2026-10-31.md
//  auf origin/docs/inhaber-entscheide) :
//      « l'AZK est évalué seulement pour le personnel du baustelle ; les
//        interrupteurs AZK sur ON et le paiement seulement depuis le solde
//        payable ; […] »
//      « azk doit etre on je t ai di que le abbau/aufbau c est par rapport au
//        grundlohn »
//   ① der STANDARD (kein Eintrag in `sd.azkAuszahlung`) : Abbau bezahlt EIN,
//      Aufbau ausgezahlt EIN, „auch ohne Guthaben“ AUS, ab 01.11.2026 ;
//   ② im Standard eine Zahl in allen Lesern : Nachweis = Lohn-Monat =
//      DATEV 1007 = Statistik = Obergrenze im LohnabzuegeTab ;
//   ③ keine Stunde zweimal bezahlt : Aufbau ausgezahlt = mit dem Einsatzlohn
//      (keine neue Lohnart), Abbau nur aus dem bezahlbaren Guthaben ;
//   ④ AZK nur für das BAUSTELLEN-Personal : reines Büro-Personal ohne
//      Bewertung, ohne Geld, ohne Statistik ; beim gemischten nur der
//      Baustellen-Teil.
//  Fixture : Lili (Baustelle, Teilzeit 80 h), Bert (Baustelle, 36 h), Bea
//  (Büro, Teilzeit 80 h) ; Grundlohn 15 €, Zusatz « 100 SI » 3 €.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import { nachweisMonat, azkVormonatAuto } from "../nachweis.js";
import { nachweisVorlageDaten } from "../nachweisVorlage.js";
import { berechneLohnMonat, datevZeilen } from "../logic.js";
import { azkAuszahlungJeMa, azkAuszahlungBauer, azkGuthabenBezahlbarFuer } from "../azkAuszahlungMonat.js";
import { azkAuszahlungEinstellungen, AZK_ABBAU_BEZAHLT_STANDARD, AZK_AUFBAU_AUSGEZAHLT_STANDARD, AZK_ABBAU_OHNE_GUTHABEN_STANDARD } from "../azkAuszahlungRegel.js";
import { useAzkAuszahlung, AZK_EINSTELLUNGEN_QK, AZK_AUSZAHLUNG_KETTE_QK } from "../useAzkAuszahlung.js";
import { kategorienJeMaBauer } from "../components/LohnBereich.jsx";
import { AZK_ABBAU_LOHNART } from "../../../lib/lohnarten.js";
import { firmenSeaue, AZK_SEAU } from "../../statistik/firmenkosten.js";

const STANDARD = normSd({
  mitarbeiter: [{ id: "m1", name: "Lili", vertrag: "teilzeit_80" }, { id: "m2", name: "Bert", vertrag: "geringfuegig_36" },
    { id: "b1", name: "Bea", vertrag: "teilzeit_80", einsatzbereich: "buero" }],
  loehne: { m1: { std: 15, zusaetze: { 100: 3 } }, m2: { std: 15, zusaetze: { 100: 3 } }, b1: { std: 15, zusaetze: { 100: 3 } } },
});   // KEIN `azkAuszahlung` : der Standard
const mit = (azkAuszahlung) => ({ ...STANDARD, azkAuszahlung });
const woche = (name, montagIso) => [0, 1, 2, 3, 4].map((tag) => {
  const d = new Date(montagIso + "T00:00:00.000Z"); d.setUTCDate(d.getUTCDate() + tag);
  return { id: `${name}-${montagIso}-${tag}`, name, monday: new Date(montagIso + "T00:00:00.000Z").toISOString(), tag, date: d,
    funktion: "100 SI", von: "08:00", bis: "16:30", net: 480, uhrzeit: "08:00-16:30", baustelle: "Speyer Bf", anr: "A-1",
    status: "Erfolgreich", wirk: statusWirkung("Erfolgreich") };
});
const NOV = "2026-11", DEZ = "2026-12";
const E = [...woche("Lili", "2026-11-02"), ...woche("Lili", "2026-12-07")];   // Lili : 40 h je Monat gegen 80 h Soll
const KOR = [{ id: "k1", maId: "m1", monat: NOV, stunden: 10, grund: "Übertrag", akteur: "Lohn" }];   // bezahlbares Guthaben 10 h
const r2 = (x) => Math.round(x * 100) / 100;
const kette = (sd, name, maId, einsaetze, monat, azkKorrekturen = []) => {
  const q = { name, sd, einsaetze, kategorienVon: () => [], merk: {}, maId, azkKorrekturen };
  return nachweisMonat({ monat, name, sd, einsaetze, kategorien: [], azkVormonat: azkVormonatAuto({ monat, ...q }),
    azkGuthabenBezahlbar: azkGuthabenBezahlbarFuer({ monat, ...q }), azkKorrekturen });
};

// ------------------------------------------------------------------
describe("① der Standard ist EIN (Inhaber 31.10.) — ohne Guthaben bleibt AUS, alles stellt der Lohn-Manager", () => {
  it("ohne Eintrag : Abbau bezahlt EIN, Aufbau ausgezahlt EIN, ohne Guthaben AUS, ab 01.11.2026", () => {
    expect(azkAuszahlungEinstellungen({})).toEqual({ abbauBezahlt: true, abbauOhneGuthaben: false, aufbauAusgezahlt: true, ab: "2026-11-01" });
    expect([AZK_ABBAU_BEZAHLT_STANDARD, AZK_AUFBAU_AUSGEZAHLT_STANDARD, AZK_ABBAU_OHNE_GUTHABEN_STANDARD]).toEqual([true, true, false]);
    expect(azkAuszahlungEinstellungen(mit({ abbauBezahlt: false, aufbauAusgezahlt: false })), "der Lohn-Manager schaltet aus")
      .toMatchObject({ abbauBezahlt: false, aufbauAusgezahlt: false });
  });
  it("vor dem Stichtag rechnet der Standard wie bisher (Oktober : keine Rechnung)", () => {
    const okt = nachweisMonat({ monat: "2026-10", name: "Lili", sd: STANDARD, einsaetze: woche("Lili", "2026-10-05"), kategorien: [], azkVormonat: 10, azkGuthabenBezahlbar: 10 });
    expect(okt.azk.auszahlung).toBeUndefined();
    expect(okt.lohnkosten.azkAuszahlung).toBeUndefined();
  });
});

// ------------------------------------------------------------------
describe("② im Standard eine Zahl : Nachweis = Lohn-Monat = DATEV 1007 = Statistik = Obergrenze LohnabzuegeTab", () => {
  it("Lili, November : 10 h bezahlbar × 15 € = 150 € — überall dieselben 150 €, im Dezember nichts mehr", () => {
    const nov = kette(STANDARD, "Lili", "m1", E, NOV, KOR), dez = kette(STANDARD, "Lili", "m1", E, DEZ, KOR);
    expect(nov.azk.auszahlung).toMatchObject({ abbauStunden: 10, abbauEuro: 150, betrag: 150 });
    expect(nov.lohnkosten.gesamt, "720 € Einsatzlohn + 150 €").toBe(870);
    expect(dez.azk.auszahlung.abbauStunden, "das Guthaben ist verbraucht").toBe(0);
    const kat = kategorienJeMaBauer({ sd: STANDARD, einsaetze: E });
    const fuer = azkAuszahlungBauer({ sd: STANDARD, einsaetze: E, kategorienJeMaFuer: kat, azkKorrekturen: KOR });
    expect(fuer(NOV).get("lili")).toEqual({ abbauStunden: 10, abbauEuro: 150, betrag: 150 });
    const res = berechneLohnMonat({ einsaetze: E, sd: STANDARD, konfig: {}, monat: NOV, kategorienJeMa: kat(NOV), azkAuszahlungJeMa: fuer(NOV) });
    const L = res.rows.find((r) => r.name === "Lili");
    expect(L.brutto, "Lohn-Monat = Nachweis").toBe(nov.lohnkosten.gesamt);
    expect(res.summe.azkAuszahlung).toBe(150);
    const z = datevZeilen(res, STANDARD).filter((x) => x.name === "Lili");
    expect(z.filter((x) => x.lohnart === AZK_ABBAU_LOHNART)).toEqual([expect.objectContaining({ stunden: 10, betrag: 150 })]);
    expect(r2(z.reduce((s, x) => s + x.betrag, 0)), "Summe der Lohnarten = Brutto").toBe(870);
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-20T10:00:00.000Z"));
    try {
      const arg = { geld: null, sd: STANDARD, einsaetze: E, antraege: [], schulungen: [], buero: [], bueroKonfig: {}, azk: { merk: {}, azkKorrekturen: KOR, azkEinstellungen: [] } };
      expect(firmenSeaue({ ...arg, periode: "monat", anker: "2026-11-10" })[AZK_SEAU], "Statistik = DATEV").toBe(150);
      expect(firmenSeaue({ ...arg, periode: "jahr", anker: "2026-12-10" })[AZK_SEAU], "Jahr : nur November (Dezember läuft und ist 0)").toBe(150);
    } finally { vi.useRealTimers(); }
  });
  it("LohnabzuegeTab : derselbe Hook wie Lohn-Monat — die Obergrenze sieht im Standard die 150 €", () => {
    const Probe = ({ sd, kat, mitAzk = true }) => {
      const { fuer, sperre } = useAzkAuszahlung({ sd, einsaetze: E, kategorienJeMaFuer: kat || undefined, ist: {}, befund: null });
      const res = berechneLohnMonat({ einsaetze: E, sd, konfig: {}, ist: {}, monat: NOV, kategorienJeMa: kat ? kat(NOV) : undefined, ...(mitAzk ? { azkAuszahlungJeMa: fuer(NOV) } : {}) });
      const r = res.rows.find((x) => x.name === "Lili");
      return <i>{JSON.stringify({ brutto: r.bruttoGerundet != null ? r.bruttoGerundet : r.brutto, sperre, datev: datevZeilen(res, sd).filter((x) => x.lohnart === AZK_ABBAU_LOHNART).map((x) => x.betrag) })}</i>;
    };
    const zeige = (props) => {
      const qc = new QueryClient({ defaultOptions: { queries: { retry: false, retryOnMount: false } } });
      qc.setQueryData(AZK_EINSTELLUNGEN_QK, []); qc.setQueryData(AZK_AUSZAHLUNG_KETTE_QK, { merk: {}, azkKorrekturen: KOR });
      return JSON.parse(renderToStaticMarkup(<QueryClientProvider client={qc}><Probe {...props} /></QueryClientProvider>).replace(/^<i>|<\/i>$/g, "").replace(/&quot;/g, "\""));
    };
    const kat = kategorienJeMaBauer({ sd: STANDARD, einsaetze: E });
    const a = zeige({ sd: STANDARD, kat }), b = zeige({ sd: STANDARD, kat, mitAzk: false });
    expect(a.datev, "DATEV 1007 im Standard").toEqual([150]);
    expect(a.brutto - b.brutto, "die Obergrenze trägt dieselben 150 €").toBe(150);
    expect(a.sperre).toBeNull();
  });
});

// ------------------------------------------------------------------
describe("③ keine Stunde zweimal bezahlt — Aufbau ausgezahlt heißt : mit dem Einsatzlohn, keine neue Lohnart", () => {
  const BERT80 = [...woche("Bert", "2026-11-02"), ...woche("Bert", "2026-11-09")];
  it("Bert, 80 h gegen 36 h Soll (Standard) : 44 h aus dem Konto, Brutto wie AUS, keine AZK-Lohnart", () => {
    const std = nachweisMonat({ monat: NOV, name: "Bert", sd: STANDARD, einsaetze: BERT80, kategorien: [], azkVormonat: 10 });
    const aus = nachweisMonat({ monat: NOV, name: "Bert", sd: mit({ abbauBezahlt: false, aufbauAusgezahlt: false }), einsaetze: BERT80, kategorien: [], azkVormonat: 10 });
    expect(std.azk.ausgezahlt).toBe(44);
    expect(std.azk.neu, "Vormonat 10, nichts dazu — die Stunde geht nicht ins Konto").toBe(10);
    expect(aus.azk.neu).toBe(54);
    expect(std.azk.aufbauEuro, "bewertet zum Grundlohn").toBe(44 * 15);
    expect(std.lohnkosten.gesamt, "kein zweites Geld").toBe(aus.lohnkosten.gesamt);
    expect(std.lohnkosten.gesamt).toBe(80 * 18);
    const fuer = azkAuszahlungBauer({ sd: STANDARD, einsaetze: BERT80, kategorienJeMaFuer: () => new Map() });
    const res = berechneLohnMonat({ einsaetze: BERT80, sd: STANDARD, konfig: {}, monat: NOV, azkAuszahlungJeMa: fuer(NOV) });
    const ohne = berechneLohnMonat({ einsaetze: BERT80, sd: STANDARD, konfig: {}, monat: NOV });
    expect(res.summe.brutto).toBe(ohne.summe.brutto);
    expect(datevZeilen(res, STANDARD)).toEqual(datevZeilen(ohne, STANDARD));
  });
  it("Lili : November 120 h (40 h Aufbau, ausgezahlt), Dezember 40 h (40 h Abbau) — 160 h gearbeitet, 160 h bezahlt, 0 € AZK", () => {
    const NOV120 = [...woche("Lili", "2026-11-02"), ...woche("Lili", "2026-11-09"), ...woche("Lili", "2026-11-16")];
    const EE = [...NOV120, ...woche("Lili", "2026-12-07")];
    const nov = kette(STANDARD, "Lili", "m1", EE, NOV), dez = kette(STANDARD, "Lili", "m1", EE, DEZ);
    expect(nov.azk.ausgezahlt).toBe(40);
    expect(dez.azk.vormonat, "der ausgezahlte Aufbau liegt nicht im Konto").toBe(0);
    expect(dez.azk.auszahlung.abbauStunden, "kein bezahlbares Guthaben").toBe(0);
    expect(nov.lohnkosten.grundlohn.stunden + dez.lohnkosten.grundlohn.stunden).toBe(160);
    expect(nov.lohnkosten.gesamt + dez.lohnkosten.gesamt).toBe(160 * 18);
    expect(azkAuszahlungJeMa({ monat: DEZ, sd: STANDARD, einsaetze: EE }).size).toBe(0);
  });
});

// ------------------------------------------------------------------
describe("④ AZK nur für das Baustellen-Personal (Inhaber : « seulement pour le personnel du baustelle »)", () => {
  const EB = woche("Bea", "2026-11-02");   // Bea (Büro) : 40 h von 80 h Soll → 40 h Abbau
  const KB = [{ id: "kb", maId: "b1", monat: NOV, stunden: 10, grund: "Übertrag", akteur: "Lohn" }];
  it("reines Büro-Personal : keine Bewertung, keine AZK-Zeile, kein Geld — das Stunden-Konto bleibt", () => {
    const n = nachweisMonat({ monat: NOV, name: "Bea", sd: STANDARD, einsaetze: EB, kategorien: [], azkVormonat: 10, azkGuthabenBezahlbar: 10, azkKorrekturen: KB });
    expect(n.azk.abbau, "Stunden-Konto").toBe(40);
    expect(n.azk.abbauEuro).toBeUndefined(); expect(n.azk.aufbauEuro).toBeUndefined(); expect(n.azk.grundlohn).toBeUndefined();
    expect(n.azk.auszahlung).toBeUndefined();
    expect(n.lohnkosten.azkAuszahlung).toBeUndefined();
    const ab = nachweisVorlageDaten(n).lohnkosten.zeilen.find((z) => z.label === "AZK Ab");
    expect(ab).toMatchObject({ summe: null, bewertung: null, menge: null });
    expect(azkAuszahlungJeMa({ monat: NOV, sd: STANDARD, einsaetze: EB, azkKorrekturen: KB }).has("bea"), "nicht in der Karte").toBe(false);
  });
  it("reines Büro-Personal : nicht in der Statistik", () => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-20T10:00:00.000Z"));
    try {
      const arg = { geld: null, sd: STANDARD, einsaetze: EB, antraege: [], schulungen: [], buero: [], bueroKonfig: {}, azk: { merk: {}, azkKorrekturen: KB, azkEinstellungen: [] } };
      expect(firmenSeaue({ ...arg, periode: "monat", anker: "2026-11-10" })).not.toHaveProperty(AZK_SEAU);
    } finally { vi.useRealTimers(); }
  });
  it("gemischt : der Büro-Teil (eigener Soll) wird weder bewertet noch bezahlt, der Baustellen-Teil schon", () => {
    const BUERO = [0, 1, 2, 3, 4].map((i) => ({ datum: `2026-11-1${i}`, kuerzel: "Büro", stunden: 8, buero: true }));
    const KBU = [{ id: "kbu", maId: "m1", monat: NOV, stunden: 10, grund: "Übertrag", akteur: "Lohn", bereich: "buero" }];
    const teil = nachweisMonat({ monat: NOV, name: "Lili", sd: STANDARD, einsaetze: [], kategorien: BUERO, sollStunden: 80, azkVormonat: 10, azkGuthabenBezahlbar: 10, azkKorrekturen: KBU });
    expect(teil.azk.abbau, "der Büro-Teil hat sein Stunden-Konto").toBeGreaterThan(0);
    expect(teil.azk.abbauEuro).toBeUndefined();
    expect(teil.azk.auszahlung).toBeUndefined();
    expect(teil.lohnkosten.azkAuszahlung).toBeUndefined();
    const ohneSoll = nachweisMonat({ monat: NOV, name: "Lili", sd: STANDARD, einsaetze: [], kategorien: BUERO, ohneEigenenSoll: true, azkVormonat: 10, azkGuthabenBezahlbar: 10 });
    expect(ohneSoll.azk.auszahlung).toBeUndefined();
    // die Karte (Lohn-Monat, DATEV, Statistik) : nur der Baustellen-Teil — der Büro-Teil wird nicht gerechnet, auch mit Büro-Soll
    const kat = () => new Map([["lili", BUERO]]);
    const karte = azkAuszahlungJeMa({ monat: NOV, sd: STANDARD, einsaetze: woche("Lili", "2026-11-02"), kategorienJeMaFuer: kat, azkKorrekturen: [...KOR, ...KBU], bueroSollVon: () => 80 });
    expect(karte.get("lili"), "nur die 10 h des Baustellen-Guthabens").toEqual({ abbauStunden: 10, abbauEuro: 150, betrag: 150 });
  });
});
