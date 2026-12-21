import "../../../__tests__/_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// ============================================================
//  31.10.2026 · B-13 Folge (r363.6) `feat/azk-auszahlung-folge` — drei
//  Punkte des Koordinators nach GRÜN R6 (#43 6540630853) :
//   ① der von Hand gesetzte AZK-Vormonat ist Geldquelle → Pflichtgrund,
//      Akteur und Verlauf, wie die Korrekturzeilen ;
//   ② der DATEV-Export steht auch, wenn die AZK-Kette NICHT geladen werden
//      konnte — mit Grund (nicht nur, solange sie lädt) ;
//   ③ Lohn › Büro und Statistik zeigen das AZK-Geld (Abbau bezahlt) aus
//      DERSELBEN Quelle wie Lohn-Monat und DATEV — dieselbe Zahl.
//  Fixture wie b13-azk-auszahlung-einstellungen (Lili Teilzeit 80 h,
//  Grundlohn 15 €, 40 h im November, Korrektur +10 → 10 h × 15 € = 150 €).
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import { azkMerkKey, azkMerkSchreiben, azkJournalFuer } from "../nachweis.js";
import { berechneLohnMonat, datevZeilen } from "../logic.js";
import { azkAuszahlungJeMa, azkAuszahlungBauer, azkKategorienJeMaBauer, azkAuszahlungSumme, azkAuszahlungStatistik } from "../azkAuszahlungMonat.js";
import { azkDatevSperre, AZK_DATEV_FEHLER, AZK_DATEV_LAEDT } from "../azkAuszahlungRegel.js";
import { azkVormonatAendert, azkVormonatGrundNoetig, azkVormonatGrundFragen, azkVormonatVerlaufGrund, AZK_VORMONAT_GRUND_STANDARD } from "../azkVormonatGrund.js";
import { useAzkAuszahlung, AZK_EINSTELLUNGEN_QK, AZK_AUSZAHLUNG_KETTE_QK } from "../useAzkAuszahlung.js";
import { kategorienJeMaBauer } from "../components/LohnBereich.jsx";
import { AZK_ABBAU_LOHNART } from "../../../lib/lohnarten.js";
import { firmenSeaue, mitFirmenKosten, mitFirmenSeaue, FIRMEN_SEAUE, AZK_SEAU } from "../../statistik/firmenkosten.js";
import { seauExportZeilen } from "../../statistik/logic.js";

const lies = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");
const EIN = { abbauBezahlt: true };
// B-13 Folge-3 (Inhaber 31.10. ~09:05Z) : Standard jetzt EIN. Grundzustand dieser Bank : alle Schalter AUS, AUSDRÜCKLICH (der Fixture-Eintrag überschreibt) ; den neuen Standard hält b13-folge3-azk.
const ALT_AUS = { abbauBezahlt: false, aufbauAusgezahlt: false };
const sdMit = (azkAuszahlung) => normSd({
  mitarbeiter: [{ id: "m1", name: "Lili", vertrag: "teilzeit_80" }, { id: "m2", name: "Bert", vertrag: "geringfuegig_36" }],
  loehne: { m1: { std: 15, zusaetze: { 100: 3 } }, m2: { std: 15, zusaetze: { 100: 3 } } },
  azkAuszahlung: { ...ALT_AUS, ...(azkAuszahlung || {}) },
});
const woche = (name, montagIso) => [0, 1, 2, 3, 4].map((tag) => {
  const d = new Date(montagIso + "T00:00:00.000Z"); d.setUTCDate(d.getUTCDate() + tag);
  return { id: `${name}-${montagIso}-${tag}`, name, monday: new Date(montagIso + "T00:00:00.000Z").toISOString(), tag, date: d,
    funktion: "100 SI", von: "08:00", bis: "16:30", net: 480, uhrzeit: "08:00-16:30", baustelle: "Speyer Bf", anr: "A-1",
    status: "Erfolgreich", wirk: statusWirkung("Erfolgreich") };
});
const NOV = "2026-11", OKT = "2026-10";
const E = [...woche("Lili", "2026-11-02"), ...woche("Lili", "2026-12-07")];
const KOR = [{ id: "k1", maId: "m1", monat: NOV, stunden: 10, grund: "Übertrag", akteur: "Lohn" }];

// ------------------------------------------------------------------
describe("① Hand-Vormonat als Geldquelle : Pflichtgrund, Akteur, Verlauf", () => {
  it("Pflicht nur, wenn der Vormonat Geldquelle ist (Abbau bezahlt EIN, ab Stichtag) und sich etwas ändert", () => {
    expect(azkVormonatGrundNoetig({ sd: sdMit(EIN), monat: NOV, eingabe: "10", handWert: null })).toBe(true);
    expect(azkVormonatGrundNoetig({ sd: sdMit(EIN), monat: NOV, eingabe: "", handWert: 10 }), "zurück auf automatisch bewegt Geld auch").toBe(true);
    expect(azkVormonatGrundNoetig({ sd: sdMit(null), monat: NOV, eingabe: "10" }), "alle Schalter AUS : wie bisher").toBe(false);
    expect(azkVormonatGrundNoetig({ sd: sdMit(EIN), monat: OKT, eingabe: "10" }), "vor dem Stichtag : keine Geldquelle").toBe(false);
    expect(azkVormonatGrundNoetig({ sd: sdMit({ abbauBezahlt: true, abbauOhneGuthaben: true }), monat: NOV, eingabe: "10" }), "„auch ohne Guthaben“ : das Guthaben zählt nicht").toBe(false);
    expect(azkVormonatAendert("10,0", 10)).toBe(false);
    expect(azkVormonatAendert("", null)).toBe(false);
    expect(azkVormonatAendert("-2,5", 10)).toBe(true);
  });
  it("der Dialog : Abbruch oder leerer Grund → nichts ; mit Grund → der Grund, getrimmt", async () => {
    const sd = sdMit(EIN);
    const fragen = (antwort) => { const f = vi.fn(async () => antwort); return f; };
    const ab = fragen({ ok: false });
    expect(await azkVormonatGrundFragen({ sd, monat: NOV, eingabe: "10", name: "Lili", frageFn: ab })).toEqual({ ok: false });
    expect(ab.mock.calls[0][0].eingabe).toEqual({ label: "Grund", pflicht: true });
    expect(ab.mock.calls[0][0].gefahr, "setzen ist kein Löschen").toBe(false);
    expect(await azkVormonatGrundFragen({ sd, monat: NOV, eingabe: "10", frageFn: fragen({ ok: true, text: "   " }) })).toEqual({ ok: false });
    expect(await azkVormonatGrundFragen({ sd, monat: NOV, eingabe: "10", frageFn: fragen({ ok: true, text: "  Übertrag Altsystem " }) }))
      .toEqual({ ok: true, grund: "Übertrag Altsystem" });
    const nie = vi.fn();
    expect(await azkVormonatGrundFragen({ sd: sdMit(null), monat: NOV, eingabe: "10", frageFn: nie }), "alle Schalter AUS : kein Dialog").toEqual({ ok: true, grund: null });
    expect(await azkVormonatGrundFragen({ sd, monat: NOV, eingabe: "10", handWert: 10, frageFn: nie }), "nichts geändert : kein Schreiben").toEqual({ ok: false, unveraendert: true });
    expect(nie).not.toHaveBeenCalled();
  });
  it("der Grund geht in den Speicher (autor, datum, grund) und ins AZK-Journal — die Geldquelle trägt ihn", () => {
    const key = azkMerkKey("m1", NOV, "baustelle");
    const r = azkMerkSchreiben({ merk: {}, key, eingabe: "10", akteur: "Pia Lohn", datum: "2026-11-30", grund: "Übertrag Altsystem" });
    expect(r.merk[key]).toEqual({ azkVormonat: 10, autor: "Pia Lohn", datum: "2026-11-30", grund: "Übertrag Altsystem" });
    const j = azkJournalFuer({ name: "Lili", sd: sdMit(EIN), einsaetze: E, merk: r.merk, maId: "m1", bisMonat: NOV, bereich: "baustelle" });
    expect(j.find((x) => x.art === "korrektur")).toMatchObject({ grund: "Übertrag Altsystem", autor: "Pia Lohn", stunden: 10, richtung: "+" });
    // ohne Pflichtgrund (alle Schalter AUS) bleibt der Standard-Text, wie bisher
    expect(azkMerkSchreiben({ merk: {}, key, eingabe: "10" }).merk[key].grund).toBe(AZK_VORMONAT_GRUND_STANDARD);
  });
  it("der Verlauf : wie bisher, mit dem Pflichtgrund dahinter", () => {
    expect(azkVormonatVerlaufGrund({ name: "Lili", monat: NOV })).toBe("AZK Vormonat Lili · 2026-11 von Hand gesetzt");
    expect(azkVormonatVerlaufGrund({ name: "Lili", monat: NOV, zurueck: true })).toBe("AZK Vormonat Lili · 2026-11 wieder automatisch (Kette)");
    expect(azkVormonatVerlaufGrund({ name: "Lili", monat: NOV, grund: " Übertrag " })).toBe("AZK Vormonat Lili · 2026-11 von Hand gesetzt — Übertrag");
  });
  it("NachweisTab : fragt vor dem Schreiben, schreibt nie ohne Grund, trägt Grund + Akteur in den Verlauf ; zeilenneutral", () => {
    const S = lies("../components/NachweisTab.jsx");
    expect(S.split("\n").length - 1).toBe(644);
    expect(S, "die Tür in setVormonat selbst, vor jedem Lesen und Schreiben").toContain('if (!merkKey) return; const g = await azkVormonatGrundFragen({ sd, monat, eingabe: v, handWert, name: ma && ma.name }); if (!g.ok) { if (!g.unveraendert) toast && toast(tt(AZK_VORMONAT_GRUND_FEHLT), "err"); return; } const grundHand = g.grund;');
    expect(S, "der Blur bleibt der eine Geste (R02)").toContain("try { await setVormonat(v); } finally { setVormTipp(null); }");
    expect(S).toContain('...(String(grundHand || "").trim() ? { grund: String(grundHand).trim() } : {}) });');
    expect(S).toContain("grund: azkVormonatVerlaufGrund({ name: ma.name, monat, zurueck: r.zurueck, grund: grundHand }),");
    expect(S).toContain('aktion: "azk_korrektur", ...(grundHand ? { akteur: wer } : {}),');
    // die Tür steht VOR dem Schreiben
    const tuer = S.indexOf("const g = await azkVormonatGrundFragen("), schreib = S.indexOf("await sSet(NACHWEIS_KEY, r.merk);");
    expect(tuer).toBeGreaterThan(0); expect(schreib).toBeGreaterThan(tuer);
  });
});

// ------------------------------------------------------------------
describe("② DATEV : gesperrt, solange die AZK-Kette lädt UND wenn sie nicht geladen werden konnte", () => {
  it("die Regel", () => {
    expect(azkDatevSperre(false, [{ isError: true }, { isLoading: true }]), "ohne „Abbau bezahlen“ keine Zeile 1007, keine Sperre").toBeNull();
    expect(azkDatevSperre(true, [{ isLoading: false }, {}])).toBeNull();
    expect(azkDatevSperre(true, [{ isLoading: true }, {}])).toEqual({ art: "laedt", text: AZK_DATEV_LAEDT });
    expect(azkDatevSperre(true, [{ isError: true, error: new Error("offline") }, {}])).toEqual({ art: "fehler", text: AZK_DATEV_FEHLER, detail: "offline" });
    expect(azkDatevSperre(true, [{}, { isError: true }]).art, "auch die AZK-Einstellungen").toBe("fehler");
    expect(azkDatevSperre(true, [{ isLoading: true }, { isError: true }]).art, "der Fehler geht vor").toBe("fehler");
    expect(AZK_DATEV_FEHLER).toMatch(/gesperrt/);
  });
  const Probe = ({ sd }) => { const r = useAzkAuszahlung({ sd, einsaetze: E, kategorienJeMaFuer: () => new Map(), ist: {} }); return <i>{JSON.stringify(r.sperre)}</i>; };
  const mitCache = (kette) => {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false, retryOnMount: false } } });   // der Zustand NACH dem gescheiterten Laden (sonst zeigt der erste Wurf wieder „lädt“)
    qc.setQueryData(AZK_EINSTELLUNGEN_QK, []);
    const q = qc.getQueryCache().build(qc, { queryKey: AZK_AUSZAHLUNG_KETTE_QK });
    if (kette === "fehler") q.setState({ status: "error", error: new Error("offline"), fetchStatus: "idle", data: undefined });
    if (kette === "da") qc.setQueryData(AZK_AUSZAHLUNG_KETTE_QK, { merk: {}, azkKorrekturen: KOR });
    return qc;
  };
  const zeige = (qc, sd) => renderToStaticMarkup(<QueryClientProvider client={qc}><Probe sd={sd} /></QueryClientProvider>);
  it("der Hook (Lohn-Monat und Lohn › Büro) : Ladefehler der Kette → Sperre mit Grund", () => {
    expect(zeige(mitCache("fehler"), sdMit(EIN))).toContain("&quot;art&quot;:&quot;fehler&quot;");
    expect(zeige(mitCache("fehler"), sdMit(EIN))).toContain("offline");
    expect(zeige(mitCache("da"), sdMit(EIN))).toBe("<i>null</i>");
    expect(zeige(mitCache("fehler"), sdMit(null)), "alle Schalter AUS : keine Sperre").toBe("<i>null</i>");
  });
  it("LohnBereich : der Export fragt die Sperre zuerst ; Knopf-Titel und Chip nennen den Grund ; zeilenneutral", () => {
    const S = lies("../components/LohnBereich.jsx");
    expect(S.split("\n").length - 1).toBe(2840);   // 10.12 (rot-d) : 2807 → 2840 par 1304bed6b9 (gros-1 08.12, stamm:fix_gros1_1208 AUS = md5 de la base ; n°10 flèches du mois, n°14 fieldset, n°5/6 filets d'export — aucun calcul de paie), 1304bed6b9^ = 2807 ; la B-13-Folge n'y ajoute toujours rien.   // r363.5 (K1-TRAIN-5) : 2784 auf der Basis bf5bb4292 ; B-05 (649488cf0, 2807) kam im Zug davor. Zeilenneutral heißt : B-13-Folge fügt keine Zeile hinzu
    expect(S).toMatch(/const datev = async \(\) => \{ if \(azkSperre\) \{ toast && toast\(tt\(azkSperre\.text\)/);
    expect(S).toContain('azkSperre.art === "fehler" ? "err" : undefined); return; }');
    expect(S).toContain("const { fuer: azkAuszahlungFuer, sperre: azkSperre } = useAzkAuszahlung({ sd, einsaetze, kategorienJeMaFuer, ist, befund });");
    expect(S).toContain(": azkSperre ? tt(azkSperre.text) :");
    expect(S).toContain('{azkSperre && azkSperre.art === "fehler" && <span className="wchip red" data-testid="lohn-azk-datev-sperre"');
    const H = lies("../useAzkAuszahlung.js");
    expect(H).toContain("const sperre = azkDatevSperre(abbauBezahlt, [ketteQ, einstQ]);");
  });
});

// ------------------------------------------------------------------
describe("③ Lohn › Büro und Statistik : dieselbe Zahl wie Lohn-Monat und DATEV", () => {
  const sd = sdMit(EIN);
  const lohnMonat = (sdX = sd) => {
    const fuer = azkAuszahlungBauer({ sd: sdX, einsaetze: E, kategorienJeMaFuer: kategorienJeMaBauer({ sd: sdX, einsaetze: E }), azkKorrekturen: KOR });
    const res = berechneLohnMonat({ einsaetze: E, sd: sdX, konfig: {}, monat: NOV, azkAuszahlungJeMa: fuer(NOV) });
    return { res, datev: datevZeilen(res, sdX).filter((z) => z.lohnart === AZK_ABBAU_LOHNART) };
  };
  it("die Kategorien-Karte der Folge-Leser ist die des Lohn-Monats (kategorienJeMaBauer)", () => {
    const antraege = [{ name: "Lili", typ: "urlaub", status: "genehmigt", von: "2026-11-16", bis: "2026-11-17" }];
    const a = kategorienJeMaBauer({ antraege, verwaltung: { schulungen: [] }, sd, einsaetze: E })(NOV);
    const b = azkKategorienJeMaBauer({ antraege, schulungen: [], sd, einsaetze: E })(NOV);
    expect(a.size).toBeGreaterThan(0);
    expect(JSON.stringify([...b])).toBe(JSON.stringify([...a]));
  });
  it("Lohn-Monat 150 € = DATEV 1007 150 € = Statistik-Seau 150 € = Summe des Bauers", () => {
    const { res, datev } = lohnMonat();
    expect(res.summe.azkAuszahlung).toBe(150);
    expect(datev).toEqual([expect.objectContaining({ name: "Lili", stunden: 10, betrag: 150 })]);
    expect(azkAuszahlungStatistik({ sd, einsaetze: E, azkKorrekturen: KOR, monate: [NOV] })).toEqual({ betrag: 150, abbauStunden: 10, jeMonat: { [NOV]: 150 } });
    const fuer = azkAuszahlungBauer({ sd, einsaetze: E, kategorienJeMaFuer: azkKategorienJeMaBauer({ sd, einsaetze: E }), azkKorrekturen: KOR });
    expect(azkAuszahlungSumme(fuer, [NOV, "2026-12"]).betrag, "Dezember : das Guthaben ist verbraucht").toBe(150);
    expect(azkAuszahlungJeMa({ monat: NOV, sd, einsaetze: E, azkKorrekturen: KOR }).get("lili").abbauEuro).toBe(150);
  });
  it("Statistik : Seau „azk“ im Monat und im Jahr (begonnene Monate), nicht in der Woche ; alle Schalter AUS : kein Seau", () => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-20T10:00:00.000Z"));
    try {
      const arg = { geld: null, sd, einsaetze: E, antraege: [], schulungen: [], buero: [], bueroKonfig: {}, azk: { merk: {}, azkKorrekturen: KOR, azkEinstellungen: [] } };
      expect(firmenSeaue({ ...arg, periode: "monat", anker: "2026-11-20" })[AZK_SEAU]).toBe(150);
      expect(firmenSeaue({ ...arg, periode: "jahr", anker: "2026-11-20" })[AZK_SEAU]).toBe(150);
      expect(firmenSeaue({ ...arg, periode: "woche", anker: "2026-11-04" })).not.toHaveProperty(AZK_SEAU);
      expect(firmenSeaue({ ...arg, periode: "monat", anker: "2026-10-20" })).not.toHaveProperty(AZK_SEAU);
      expect(firmenSeaue({ ...arg, sd: sdMit(null), periode: "monat", anker: "2026-11-20" }), "alle Schalter AUS").not.toHaveProperty(AZK_SEAU);
      expect(firmenSeaue({ ...arg, azk: null, periode: "monat", anker: "2026-11-20" }), "ohne Kette (nicht gelesen) : nichts erfunden").not.toHaveProperty(AZK_SEAU);
    } finally { vi.useRealTimers(); }
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-10-31T10:00:00.000Z"));
    try {
      const arg = { geld: null, sd, einsaetze: E, antraege: [], schulungen: [], buero: [], bueroKonfig: {}, azk: { azkKorrekturen: KOR } };
      expect(firmenSeaue({ ...arg, periode: "jahr", anker: "2026-11-20" }), "November hat noch nicht begonnen").not.toHaveProperty(AZK_SEAU);
    } finally { vi.useRealTimers(); }
  });
  it("Statistik : der Seau zählt im Lohn und in den Kosten des Unternehmens, in keiner Baustelle ; Export trägt ihn als Lohn", () => {
    expect(FIRMEN_SEAUE, "die fünf Seaux bleiben").toEqual(["mindest", "kategorien", "buero", "gemeinkosten", "offen"]);
    const res = { zeilen: [{ baustelle: "Speyer Bf", lohn: 720 }], summe: { lohn: 720, kosten: 720, gewinn: 280, erloes: 1000 } };
    const mit = mitFirmenKosten(res, { [AZK_SEAU]: 150 });
    expect(mit.summe.lohn).toBe(870); expect(mit.summe.kosten).toBe(870); expect(mit.summe.gewinn).toBe(130);
    expect(mit.summe.seaue).toEqual([{ schluessel: "#ohneBaustelle:azk", art: "azk", betrag: 150 }]);
    expect(mit.zeilen).toEqual(res.zeilen);
    expect(seauExportZeilen(mit)).toEqual([expect.objectContaining({ art: "azk", lohn: 150, kosten: 150, baustelle: "AZK-Abbau bezahlt (abgeschlossene Monate, Grundlohn, ohne Baustelle)" })]);
  });
  it("Statistik : mitFirmenSeaue reicht die Kette durch ; ohne AZK-Geld bleibt das Agregat wie bisher", () => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-20T10:00:00.000Z"));
    try {
      const res = { zeilen: [], summe: { lohn: 0, kosten: 0, gewinn: 0, erloes: 0 } };
      const quellen = { antraege: [], schulungen: [], buero: [], bueroKonfig: {}, azk: { merk: {}, azkKorrekturen: KOR, azkEinstellungen: [] } };
      const geld = { all: E };
      const a = mitFirmenSeaue(res, { geld, sd, quellen, periode: "monat", anker: "2026-11-20" });
      expect(a.lohnSeaue).toEqual({ mindest: 0, kategorien: 0, buero: 0, azk: 150 });
      expect(a.res.summe.lohn).toBe(150);
      const b = mitFirmenSeaue(res, { geld, sd: sdMit(null), quellen, periode: "monat", anker: "2026-11-20" });
      expect(b.lohnSeaue).toEqual({ mindest: 0, kategorien: 0, buero: 0 });
    } finally { vi.useRealTimers(); }
  });
  it("die Leser hängen an derselben Quelle : Büro-Hook = Lohn-Monat-Hook ; Statistik liest die Kette mit denselben Schlüsseln", () => {
    const B = lies("../components/BueroTab.jsx");
    expect(B.split("\n").length - 1).toBe(1044);
    expect(B).toContain("const { fuer: azkAuszahlungFuer, kategorienJeMaFuer: bstKategorienFuer } = useAzkAuszahlungBuero({ sd, einsaetze, ist, befund });");   // paie A3 (10.11.2026) : le même hook rend aussi SA carte des catégories — le récapitulatif Büro la passe au calcul, comme le Lohn-Monat (pin aussi strict, texte mis à jour)
    expect(B).toContain("berechneLohnMonat({ einsaetze, sd, konfig, ist, monat, statusMap, befund, sonderfaelle, kategorienJeMa: bstKategorienFuer(monat), azkAuszahlungJeMa: azkAuszahlungFuer(monat) })");
    expect(B).toContain("bst: { stunden: r.netMin / 60, betrag: r.brutto, azk: r.azkAuszahlung || 0 } });");
    expect(B).toContain('{euroJePerson && bstOk && z.bst && z.bst.azk > 0 && <span className="wchip" data-testid="lohn-buero-azk-chip"');
    const H = lies("../useAzkAuszahlung.js");
    expect(H).toContain("return { ...useAzkAuszahlung({ sd, einsaetze, kategorienJeMaFuer, ist, befund }), kategorienJeMaFuer };");
    const Q = lies("../../statistik/firmenQuellen.js");
    expect(Q).toContain('sGet("state:nachweis", {})'); expect(Q).toContain("sGet(AZK_KORREKTUR_KEY, [])"); expect(Q).toContain("sGet(AZK_EINSTELLUNGEN_KEY, [])");
    const ST = lies("../../statistik/components/StatistikBereich.jsx");
    expect(ST).toContain('azk: "AZK-Abbau bezahlt (abgeschlossene Monate, Grundlohn, ohne Baustelle)"');
    expect(ST).toContain("quellen: fkQ.data, lohnDatenFehlen: roh.lohnDatenFehlen, periode, anker, ist, befund });");
    const APP = lies("../../../legacy/App.jsx");
    expect(APP.split("\n").length - 1).toBe(22520);
    expect(APP).toContain("schreibRechte={(data&&data.stammdaten&&data.stammdaten.schreibrechte)||null} befund={props.befund}/>}");
  });
});
