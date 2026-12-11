import "../../../__tests__/_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// ============================================================
//  31.10.2026 · B-13 Folge-2 (r363.6) `feat/azk-auszahlung-folge-2` — die
//  Bedingungen von R6 (#43 6541059809) vor dem ersten Einschalten von
//  „Abbau bezahlt“ :
//   ① LohnabzuegeTab : die Obergrenze eines Abzugs (Brutto des Monats) trägt
//      das AZK-Geld aus DERSELBEN Quelle (useAzkAuszahlung) wie DATEV (1007) ;
//      lädt die Kette oder ist sie nicht geladen : kein Abzug ;
//   ② reines Büro-Personal hat keinen Zahlweg für AZK-Geld → der Abbau ist
//      nur BEWERTET („bewertet, nicht ausgezahlt – kein Zahlweg“), nie bezahlt ;
//   ③ R6-Notizen : (a) alte Hand-Vormonate ohne Grund → Hinweis im Panel,
//      nichts ändert sich von selbst ; (b) das Etikett im Grund-Dialog ist
//      kein graues Kästchen mehr ; (c) die Statistik zählt den laufenden
//      Monat nicht.
//  Fixture wie b13-folge-azk (Lili Teilzeit 80 h, Grundlohn 15 €, 40 h im
//  November, Korrektur +10 → 10 h × 15 € = 150 €).
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import { nachweisMonat, azkMerkKey, azkMerkSchreiben } from "../nachweis.js";
import { nachweisVorlageDaten } from "../nachweisVorlage.js";
import { berechneLohnMonat, datevZeilen } from "../logic.js";
import { azkAuszahlungBauer } from "../azkAuszahlungMonat.js";
import { azkAuszahlungFuer, AZK_KEIN_ZAHLWEG } from "../azkAuszahlungRegel.js";
import { azkVormonateOhneGrund, azkVormonateOhneGrundText } from "../azkVormonatGrund.js";
import { useAzkAuszahlung, AZK_EINSTELLUNGEN_QK, AZK_AUSZAHLUNG_KETTE_QK } from "../useAzkAuszahlung.js";
import { kategorienJeMaBauer } from "../components/LohnBereich.jsx";
import AzkAuszahlungFelder from "../components/AzkAuszahlungFelder.jsx";
import Bestaetigen from "../../../components/Bestaetigen.jsx";
import { AZK_ABBAU_LOHNART } from "../../../lib/lohnarten.js";
import { firmenSeaue, AZK_SEAU } from "../../statistik/firmenkosten.js";

const lies = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");
const zeilen = (s) => s.split("\n").length - 1;
const EIN = { abbauBezahlt: true };
// B-13 Folge-3 (Inhaber 31.10. ~09:05Z) : Standard jetzt EIN. Grundzustand dieser Bank : alle Schalter AUS, AUSDRÜCKLICH (der Fixture-Eintrag überschreibt) ; den neuen Standard hält b13-folge3-azk.
const ALT_AUS = { abbauBezahlt: false, aufbauAusgezahlt: false };
const sdMit = (azkAuszahlung, bea = "buero") => normSd({
  mitarbeiter: [{ id: "m1", name: "Lili", vertrag: "teilzeit_80" },
    { id: "b1", name: "Bea", vertrag: "teilzeit_80", ...(bea ? { einsatzbereich: bea } : {}) }],
  loehne: { m1: { std: 15, zusaetze: { 100: 3 } }, b1: { std: 15, zusaetze: { 100: 3 } } },
  azkAuszahlung: { ...ALT_AUS, ...(azkAuszahlung || {}) },
});
const woche = (name, montagIso) => [0, 1, 2, 3, 4].map((tag) => {
  const d = new Date(montagIso + "T00:00:00.000Z"); d.setUTCDate(d.getUTCDate() + tag);
  return { id: `${name}-${montagIso}-${tag}`, name, monday: new Date(montagIso + "T00:00:00.000Z").toISOString(), tag, date: d,
    funktion: "100 SI", von: "08:00", bis: "16:30", net: 480, uhrzeit: "08:00-16:30", baustelle: "Speyer Bf", anr: "A-1",
    status: "Erfolgreich", wirk: statusWirkung("Erfolgreich") };
});
const NOV = "2026-11", DEZ = "2026-12";
const E = [...woche("Lili", "2026-11-02"), ...woche("Lili", "2026-12-07")];
const KOR = [{ id: "k1", maId: "m1", monat: NOV, stunden: 10, grund: "Übertrag", akteur: "Lohn" }];
const neuQc = () => new QueryClient({ defaultOptions: { queries: { retry: false, retryOnMount: false } } });

// ------------------------------------------------------------------
describe("① LohnabzuegeTab : die Obergrenze trägt das AZK-Geld aus derselben Quelle wie DATEV", () => {
  // Der Hook, GENAU wie LohnabzuegeTab ihn ruft (kategorienJeMaFuer der Lohn-Monat-Karte), und die Rechnung von `verfuegbarFuer`.
  const Probe = ({ sd, kat, mitAzk = true }) => {
    const { fuer, sperre } = useAzkAuszahlung({ sd, einsaetze: E, kategorienJeMaFuer: kat || undefined, ist: {}, befund: null });
    const res = berechneLohnMonat({ einsaetze: E, sd, konfig: {}, ist: {}, monat: NOV, kategorienJeMa: kat ? kat(NOV) : undefined, ...(mitAzk ? { azkAuszahlungJeMa: fuer(NOV) } : {}) });
    const r = res.rows.find((x) => x.name === "Lili");
    return <i>{JSON.stringify({ brutto: r.bruttoGerundet != null ? r.bruttoGerundet : r.brutto, sperre, datev: datevZeilen(res, sd).filter((z) => z.lohnart === AZK_ABBAU_LOHNART).map((z) => z.betrag) })}</i>;
  };
  const mitCache = (kette) => {
    const qc = neuQc(); qc.setQueryData(AZK_EINSTELLUNGEN_QK, []);
    const q = qc.getQueryCache().build(qc, { queryKey: AZK_AUSZAHLUNG_KETTE_QK });
    if (kette === "fehler") q.setState({ status: "error", error: new Error("offline"), fetchStatus: "idle", data: undefined });
    if (kette === "da") qc.setQueryData(AZK_AUSZAHLUNG_KETTE_QK, { merk: {}, azkKorrekturen: KOR });
    return qc;
  };
  const zeige = (qc, props) => JSON.parse(renderToStaticMarkup(<QueryClientProvider client={qc}><Probe {...props} /></QueryClientProvider>).replace(/^<i>|<\/i>$/g, "").replace(/&quot;/g, "\""));
  it("mit der Kette : Brutto der Obergrenze = Brutto mit AZK-Geld ; das AZK-Geld = die DATEV-Zeile 1007", () => {
    const sd = sdMit(EIN); const kat = kategorienJeMaBauer({ sd, einsaetze: E });
    const mit = zeige(mitCache("da"), { sd, kat });
    const ohne = zeige(mitCache("da"), { sd, kat, mitAzk: false });
    expect(mit.datev).toEqual([150]);
    expect(mit.brutto - ohne.brutto, "der Plafond sah die 150 € nicht").toBe(150);
    expect(mit.sperre).toBeNull();
    expect(zeige(mitCache("da"), { sd, kat: null }).brutto, "ohne Kategorien-Karte (Standard null) : kein Absturz, dieselbe Zahl").toBe(mit.brutto);
    expect(() => azkAuszahlungBauer({ sd, einsaetze: E, kategorienJeMaFuer: null, azkKorrekturen: KOR })(NOV), "darum `|| undefined`").toThrow();
  });
  it("Kette lädt / nicht geladen → Sperre (der Abzug wartet) ; alle Schalter AUS : keine Sperre, Brutto wie bisher", () => {
    const sd = sdMit(EIN);
    expect(zeige(mitCache("fehler"), { sd }).sperre.art).toBe("fehler");
    expect(zeige(mitCache("laedt"), { sd }).sperre.art).toBe("laedt");
    const aus = sdMit(null);
    const a = zeige(mitCache("fehler"), { sd: aus }); const b = zeige(mitCache("fehler"), { sd: aus, mitAzk: false });
    expect(a.sperre).toBeNull(); expect(a).toEqual(b);
  });
  it("der Schirm : derselbe Hook, die Karte in verfuegbarFuer, die Sperre VOR der Frage ; zeilenneutral", () => {
    const T = lies("../components/LohnabzuegeTab.jsx");
    expect(zeilen(T)).toBe(653);
    expect(T).toContain('import { useAzkAuszahlung } from "../useAzkAuszahlung.js";');
    expect(T).toContain("const { fuer: azkAuszahlungFuer, sperre: azkSperre } = useAzkAuszahlung({ sd, einsaetze, kategorienJeMaFuer: kategorienJeMaFuer || undefined, ist, befund });");
    expect(T).toContain("kategorienJeMa: kategorienJeMaFuer ? kategorienJeMaFuer(m) : undefined, azkAuszahlungJeMa: azkAuszahlungFuer(m) });");
    const ab = T.indexOf("const abziehen = async (a, extra = {}) => {");
    const sperre = T.indexOf("if (azkSperre) {", ab); const frage = T.indexOf("await frage(", ab);
    expect(ab).toBeGreaterThan(0); expect(sperre).toBeGreaterThan(ab); expect(sperre).toBeLessThan(frage);
    expect(T.slice(sperre, frage)).toContain("return; }");
  });
});

// ------------------------------------------------------------------
describe("② reines Büro-Personal — Folge-3 (Inhaber 31.10. ~09:05Z « l'AZK est évalué seulement pour le personnel du baustelle ») : keine AZK-Bewertung, kein Geld (vorher Folge-2 : nur bewertet)", () => {
  const OHNE = { abbauBezahlt: true, abbauOhneGuthaben: true };   // ohne Guthaben-Frage : der ganze Abbau wäre Geld
  const EB = woche("Bea", "2026-11-02");   // 40 h von 80 h Soll → 40 h Abbau
  const bea = (sd) => nachweisMonat({ monat: NOV, name: "Bea", sd, einsaetze: EB, kategorien: [], ist: {} });
  it("die Regel : zahlweg false → 0 €, der ganze Abbau unbezahlt, mit dem Grund in Worten ; Standard (true) unverändert", () => {
    const azk = { abbau: 20, aufbau: 0, vormonat: 30, korrektur: 0 };
    const sd = sdMit(OHNE);
    expect(azkAuszahlungFuer(sd, NOV, azk, 15)).toMatchObject({ abbauStunden: 20, abbauEuro: 300, betrag: 300, abbauUnbezahlt: 0, grund: null });
    expect(azkAuszahlungFuer(sd, NOV, azk, 15)).not.toHaveProperty("keinZahlweg");
    expect(azkAuszahlungFuer(sd, NOV, azk, 15, null, { zahlweg: false })).toMatchObject({ abbauStunden: 0, abbauEuro: 0, betrag: 0, abbauUnbezahlt: 20, grund: AZK_KEIN_ZAHLWEG, keinZahlweg: true });
    expect(AZK_KEIN_ZAHLWEG).toBe("bewertet, nicht ausgezahlt – kein Zahlweg");
    expect(azkAuszahlungFuer(sdMit({ aufbauAusgezahlt: true }), NOV, { abbau: 0, aufbau: 5 }, 15, null, { zahlweg: false }).aufbauNichtImKonto, "der Aufbau erzeugt kein Geld : bleibt").toBe(5);
  });
  it("Nachweis : Bea (Büro) — Folge-3 : nicht bewertet, nicht in Lohnkosten-Gesamt ; dieselbe Person auf der Baustelle : bezahlt", () => {
    const nb = bea(sdMit(OHNE));
    expect(nb.azk.abbau, "das Stunden-Konto bleibt").toBeGreaterThan(0);
    expect(nb.azk.abbauEuro, "Folge-3 : keine Bewertung mehr").toBeUndefined();
    expect(nb.azk.aufbauEuro).toBeUndefined(); expect(nb.azk.grundlohn).toBeUndefined();
    expect(nb.azk.auszahlung, "Folge-3 : keine AZK-Zeile").toBeUndefined();
    expect(nb.lohnkosten.azkAuszahlung).toBeUndefined();
    expect(nb.lohnkosten.gesamt, "kein Geld im Gesamt").toBe(bea(sdMit(null)).lohnkosten.gesamt);
    const nbau = bea(sdMit(OHNE, null));
    expect(nbau.lohnkosten.azkAuszahlung.betrag, "mit Zahlweg (Lohn-Monat) : bezahlt").toBe(nbau.azk.abbauEuro);
    expect(nbau.lohnkosten.gesamt).toBe(nb.lohnkosten.gesamt + nbau.azk.abbauEuro);
  });
  it("Papier (Vorlage) : „AZK Ab“ ohne Summe und Folge-3 ohne Bewertung ; alle Schalter AUS : Bea wie bisher", () => {
    const ab = (n) => nachweisVorlageDaten(n).lohnkosten.zeilen.find((z) => z.label === "AZK Ab");
    const nb = bea(sdMit(OHNE));
    expect(ab(nb)).toMatchObject({ summe: null, bewertung: null, menge: null });
    const bau = bea(sdMit(OHNE, null));
    expect(ab(bau).summe, "mit Zahlweg (Baustelle) : Summe").toBe(bau.azk.abbauEuro);
    const aus = bea(sdMit(null));
    expect(aus.azk.auszahlung).toBeUndefined();
    expect(aus.lohnkosten.azkAuszahlung).toBeUndefined();
    expect(ab(aus).summe).toBeNull();
  });
  it("der Schirm nennt den Grund (die Zeile „h Abbau nicht bezahlt“) ; nachweis.js zeilenneutral", () => {
    const N = lies("../components/NachweisTab.jsx");
    expect(zeilen(N)).toBe(644);
    expect(N).toContain('{n.azk.auszahlung && n.azk.auszahlung.abbauUnbezahlt > 0 && <tr data-testid="nachweis-azk-abbau-grund"><td colSpan={2} className="fns">{fh(n.azk.auszahlung.abbauUnbezahlt)} {tt("h Abbau nicht bezahlt")}: {tt(n.azk.auszahlung.grund)}</td></tr>}');
    expect(N).toContain("n.lohnkosten.azkAuszahlung && n.lohnkosten.azkAuszahlung.abbauStunden > 0 &&");
    const W = lies("../nachweis.js");
    expect(W).toContain("const azkBaustelle = !istBueroName(sd, name) && !ohneEigenenSoll && !(+sollStunden > 0); if (grundsatz > 0 && azkBaustelle) {");   // Folge-3
    expect(W).toContain("const azkAus = azkBaustelle ? azkAuszahlungFuer(sd, monat, azk, grundsatz, azkGuthabenBezahlbar) : null;");
  });
});

// ------------------------------------------------------------------
describe("③ R6-Notizen", () => {
  const MERK = {
    [azkMerkKey("m1", "2026-09", "baustelle")]: { azkVormonat: 12 },
    [azkMerkKey("b1", "2026-08", "baustelle")]: { azkVormonat: 5, grund: "AZK Vormonat von Hand gesetzt", autor: "Lohnbüro" },   // so schreibt azkMerkSchreiben bei AUS
    [azkMerkKey("m1", NOV, "baustelle")]: { azkVormonat: 4, grund: "Übertrag Altsystem", autor: "Pia" },
    [azkMerkKey("b1", "2026-10", "buero")]: { azkVormonat: 3, grund: "  " },
    [azkMerkKey("m2", "2026-08", "baustelle")]: { azkVormonat: null },
    "kaputt": "x",
  };
  it("(a) die alten Hand-Vormonate ohne Grund : gezählt, benannt, sortiert", () => {
    const l = azkVormonateOhneGrund(MERK, sdMit(EIN));
    expect(l.map((x) => [x.name, x.monat, x.bereich])).toEqual([["Bea", "2026-08", "baustelle"], ["Lili", "2026-09", "baustelle"], ["Bea", "2026-10", "buero"]]);
    const geschrieben = azkMerkSchreiben({ merk: {}, key: azkMerkKey("m1", NOV, "baustelle"), eingabe: "7", akteur: "Pia", datum: "2026-10-30" }).merk;
    expect(azkVormonateOhneGrund(geschrieben), "der Weg bei AUS (NachweisTab ohne Grund)").toHaveLength(1);
    expect(azkVormonateOhneGrund(azkMerkSchreiben({ merk: {}, key: "m1|2026-11", eingabe: "7", grund: "Übertrag" }).merk)).toHaveLength(0);
    expect(azkVormonateOhneGrund(null)).toEqual([]);
    expect(azkVormonateOhneGrundText(2)).toBe("2 Hand-Vormonate ohne Grund – bitte prüfen");
    expect(azkVormonateOhneGrundText(1)).toBe("1 Hand-Vormonat ohne Grund – bitte prüfen");
  });
  it("(a) das Panel zeigt den Hinweis nur mit „Abbau bezahlen“ EIN — und ändert nichts", () => {
    const setStammdaten = vi.fn(); const journal = vi.fn();
    const html = (sd, merk) => renderToStaticMarkup(<AzkAuszahlungFelder sd={sd} setStammdaten={setStammdaten} journal={journal} merk={merk} />);
    const an = html(sdMit(EIN), MERK);
    expect(an).toContain('data-testid="lohn-azk-vormonat-ohne-grund"');
    expect(an).toContain("3 Hand-Vormonate ohne Grund – bitte prüfen");
    expect(an).toContain("Bea · 2026-08 · Lili · 2026-09 · Bea · 2026-10 (Büro)");
    expect(html(sdMit(null), MERK), "alle Schalter AUS : kein Hinweis").toBe(html(sdMit(null), null));
    expect(html(sdMit(EIN), null)).not.toContain("lohn-azk-vormonat-ohne-grund");
    expect(html(sdMit(EIN), { [azkMerkKey("m1", NOV, "baustelle")]: { azkVormonat: 4, grund: "ok" } })).not.toContain("lohn-azk-vormonat-ohne-grund");
    expect(setStammdaten).not.toHaveBeenCalled(); expect(journal).not.toHaveBeenCalled();
    // Im Lohn-Panel (KonditionenTab) ohne `merk` : gelesen aus DERSELBEN Abfrage wie die AZK-Kette von Lohn-Monat.
    const imPanel = (sd, qc) => renderToStaticMarkup(<QueryClientProvider client={qc}><AzkAuszahlungFelder sd={sd} setStammdaten={setStammdaten} journal={journal} /></QueryClientProvider>);
    const qc = neuQc(); qc.setQueryData(AZK_AUSZAHLUNG_KETTE_QK, { merk: MERK, azkKorrekturen: [] });
    expect(imPanel(sdMit(EIN), qc)).toContain("3 Hand-Vormonate ohne Grund – bitte prüfen");
    const leer = neuQc();
    expect(imPanel(sdMit(null), leer)).toBe(html(sdMit(null), null));
    expect(leer.getQueryCache().find({ queryKey: AZK_AUSZAHLUNG_KETTE_QK }), "alle Schalter AUS : keine Abfrage").toBeUndefined();
    const L = lies("../components/LohnBereich.jsx");
    expect(zeilen(L)).toBe(2840);   // rot-j 10.12 : +33 lignes délibérées de gros-1 (08.12, 1304bed6b9, read_from["stamm:fix_gros1_1208"], AUS = rendu de la base ; audit Lohn 1208 0666081097/c57f6c1e13 net 0) — même verrou que ZF-04 (f149eb0500) ; r363.6 (K1-TRAIN-8, Montage-Delta) : 2784 auf der Basis c76a514ae ; B-05 (649488cf0, 2807) liegt seit r363.5 im Zug, wie b13-folge-azk.test.jsx:132
    expect(L).toContain("<AzkAuszahlungFelder sd={sd} setStammdaten={setStammdaten} journal={journal} />");
  });
  it("(b) das Etikett im Grund-Dialog ist ein Etikett, kein graues Kästchen", () => {
    const h = renderToStaticMarkup(<Bestaetigen titel="AZK Vormonat von Hand setzen" text="x" eingabe={{ label: "Grund", pflicht: true }} onOk={() => {}} onAbbrechen={() => {}} gefahr={false} />);
    expect(h).toMatch(/<div class="frage-blk"><div class="hint frage-lbl">Grund/);
    const S = lies("../../../styles.js");
    const regel = S.indexOf(".frage-blk>.hint.frage-lbl{background:transparent;padding:0;margin-top:0;border-radius:0;font-weight:600}");
    expect(regel).toBeGreaterThan(0);
    expect(regel, "nach den .hint-Regeln (auch dunkel) — sonst gewinnt das Kästchen").toBeGreaterThan(S.lastIndexOf("[data-theme=dark] .hint{"));
  });
  it("(c) Statistik : der laufende Monat zählt nicht — erst wenn er abgeschlossen ist", () => {
    const KOR2 = [...KOR, { id: "k2", maId: "m1", monat: DEZ, stunden: 40, grund: "Übertrag", akteur: "Lohn" }];   // Saldo nach November −30 → +40 → 10 h bezahlbar = 150 €
    const arg = { geld: null, sd: sdMit(EIN), einsaetze: E, antraege: [], schulungen: [], buero: [], bueroKonfig: {}, azk: { merk: {}, azkKorrekturen: KOR2, azkEinstellungen: [] } };
    const am = (tag, f) => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(tag + "T10:00:00.000Z")); try { return f(); } finally { vi.useRealTimers(); } };
    am("2026-12-20", () => {
      expect(firmenSeaue({ ...arg, periode: "jahr", anker: "2026-12-10" })[AZK_SEAU], "nur November").toBe(150);
      expect(firmenSeaue({ ...arg, periode: "monat", anker: "2026-12-10" }), "Dezember läuft").not.toHaveProperty(AZK_SEAU);
      expect(firmenSeaue({ ...arg, periode: "monat", anker: "2026-11-10" })[AZK_SEAU]).toBe(150);
    });
    am("2027-01-05", () => {
      expect(firmenSeaue({ ...arg, periode: "jahr", anker: "2026-12-10" })[AZK_SEAU], "Dezember abgeschlossen").toBe(300);
    });
    expect(lies("../../statistik/logic.js")).toContain('azk: "AZK-Abbau bezahlt (abgeschlossene Monate, Grundlohn, ohne Baustelle)"');
  });
});
