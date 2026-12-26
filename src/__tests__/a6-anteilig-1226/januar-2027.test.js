// A6 · 26.12.2026 (COORD) — lohn:vertrag_anteilig_1223 VOR DEM EINSCHALTEN : Dezember und davor unverändert, ein Vertragswechsel mitten im Januar 2027 überall dieselbe Zahl
// (Lohn-Monat, Nachweis, PDF, AZK, DATEV, Verlauf, Statistik, Server, Wily), ein Feiertag dabei, und zurück. Erfundene Firma. Mit KARTE=<Datei « Schlüssel\tWert »> läuft es mit der Schalterkarte der Produktion.
import { readFileSync } from "node:fs"; import { beforeAll, afterAll, describe, expect, it, vi } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js"; import { _readFromFuerBank } from "../../data/backendFlag.js"; import { queryClient } from "../../data/queryClient.js"; import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { emptyBlock, packWeek, unpackWeek } from "../../lib/woche.js"; import { normSd, geldLinie } from "../../lib/lohn.js"; import { vertragWechsel } from "../../lib/vertrag.js"; import { namensSchluessel } from "../../lib/format.js";
import { lohnkostenJeBaustelle, datevZeilen, maVerlauf } from "../../modules/lohn/logic.js"; import { geldMonateVon, lohnMonatRechner, lohnMonatZeileRechner } from "../../modules/lohn/lohnMonatRezept.js"; import { lohnMonatEinheitlich } from "../../modules/lohn/einheit.js";
import { kategorienJeMaBauer, lohnEinsaetzeAus, lohnMonatArgumente } from "../../modules/lohn/lohnMonatQuelle.js"; import { azkAuszahlungBauer } from "../../modules/lohn/azkAuszahlungMonat.js"; import { kategorienVerlauf } from "../../modules/lohn/nachweis.js"; import { nachweisBaustelleFuer } from "../../modules/lohn/monatsende.js"; import { nachweisVorlageDaten } from "../../modules/lohn/nachweisVorlage.js";
import { lohnKetteLesen } from "../../modules/lohn/kette1223/lesen.js"; import { lohnBuchLesen } from "../../modules/dokumentation/repository.js"; import { FRAGEN_QUELLEN } from "../../modules/assistent/wissen/fragen-quellen/index.js"; import { LOHN_SERVER_QUELLEN } from "../../modules/statistik/lohnServer1224.js"; import * as PAKET from "../../../supabase/functions/lohnkosten-rechnen/rechner.gen.js";

const KEY = "lohn:vertrag_anteilig_1223", HEUTE = "2027-02-28", ct = (x) => Math.round((+x || 0) * 100);
const KARTE = process.env.KARTE ? Object.fromEntries(readFileSync(process.env.KARTE, "utf8").trim().split("\n").map((z) => z.split("\t")).filter(([k]) => !/^rechte[.:]/.test(k))) : { "lohn:nachweis_feiertag_vertrag_am": "an", "lohn:minijob_baustelle_mindest": "an", "lohn:vertrag_ab_datum_1223": "an", "lohn:pruef_vertrag_volumen": "an", "lohn:nachweis_verlauf_feiertage_berechnet": "an" };
const schalte = (an) => { const k = { ...KARTE }; delete k[KEY]; _readFromFuerBank(an ? { ...k, [KEY]: "an" } : k); };
const p = (id, name, vertrag, wechsel = []) => wechsel.reduce((m, [neu, ab]) => ({ ...m, ...vertragWechsel(m, neu, ab) }), { id, name, vertrag, eintritt: "2024-01-01" });
const LEUTE = [
  p("m1", "Ada Muster", "vollzeit_168", [["geringfuegig_40", "2027-01-18"]]), p("m2", "Bodo Muster", "geringfuegig_40", [["vollzeit_168", "2027-01-18"]]),
  p("m3", "Cleo Muster", "vollzeit_168", [["teilzeit_80", "2027-01-06"]]), p("m4", "Dana Muster", "vollzeit_168"),
  p("m5", "Emil Muster", "vollzeit_168", [["geringfuegig_40", "2026-12-14"]]), p("m6", "Fina Muster", "vollzeit_168", [["teilzeit_80", "2027-02-01"]]),
  p("m7", "Gero Muster", "vollzeit_168", [["geringfuegig_40", "2027-01-11"], ["teilzeit_80", "2027-01-21"]]), p("m8", "Hedi Muster", "teilzeit_80", [["vollzeit_168", "2026-10-15"]]),
];
const WECHSEL_JAN = ["m1", "m2", "m3", "m7"], MONATE = ["2026-10", "2026-11", "2026-12", "2027-01", "2027-02"], FREI = ["2026-12-25", "2027-01-01", "2027-01-06"];
const ANTRAEGE = [{ id: "u1", typ: "urlaub", status: "genehmigt", name: "Cleo Muster", maId: "m3", von: "2027-01-25", bis: "2027-01-27" }, { id: "k1", typ: "krank", status: "genehmigt", name: "Ada Muster", maId: "m1", von: "2027-01-12", bis: "2027-01-13" }];
const plus = (t, n) => { const d = new Date(`${t}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const weg = (id, t) => FREI.includes(t) || ANTRAEGE.some((a) => a.maId === id && a.von <= t && t <= a.bis);
const wochen = []; for (let mo = "2026-09-28"; mo <= "2027-02-22"; mo = plus(mo, 7)) wochen.push({ tag: `W${mo}`, monday: new Date(`${mo}T00:00:00`).toISOString(), blocks: LEUTE.map((m, i) => { const b = emptyBlock(), tage = [0, 1, 2, 3, 4].filter((d) => !weg(m.id, plus(mo, d))); b.titles[0] = `Bau ${i % 3}`; tage.forEach((d) => { b.days[d] = { ...b.days[d], uhrzeit: i === 3 ? "20:00-05:00" : "07:00-15:30", anr: "47", kunde: "Kunde" }; }); b.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => ({ funktion: tage.includes(d) ? "100 SI" : "", gemeldet: tage.includes(d) ? m.name : "", abgerechnet: "", auto: "" })) }]; return b; }) });
let loehne, sdRoh, einsaetze, werte; const KONFIG = { nurBestaetigt: false };
const welt = (leute) => { sdRoh = { mitarbeiter: leute }; werte = Object.fromEntries(LOHN_SERVER_QUELLEN.map((k) => [k, null])); Object.assign(werte, { "app:stammdaten": { ...sdRoh, loehne }, "state:lohnsaetze": { loehne }, "state:lohnkonfig": KONFIG, "state:antraege": ANTRAEGE });
  for (const k of Object.keys(MEM)) delete MEM[k]; for (const [k, v] of Object.entries(werte)) if (v != null) MEM[k] = structuredClone(v); MEM["plan:index"] = wochen.map((w) => w.tag); for (const w of wochen) MEM[`plan:week:${w.tag}`] = packWeek(w); queryClient.clear(); };

/** Jede Fläche rechnet selbst. → { <Monat>: { <maId>: { fläche: Zahl } } , server, statistik } */
let lauf = 0;
async function alles(an, leute = LEUTE, monate = MONATE) {
  vi.setSystemTime(new Date(+new Date(`${HEUTE}T11:00:00Z`) + (lauf += 1) * 6 * 60000));   // das Lohnbuch merkt sich fünf Minuten lang sein letztes Ergebnis
  schalte(an); welt(leute); const sd = normSd({ ...sdRoh, loehne }); einsaetze = lohnEinsaetzeAus({ weeks: wochen.map((w) => unpackWeek(packWeek(w))), stammdaten: sd });
  const lager = { ist: {}, anwesen: {}, durchfuehrung: {}, antraege: ANTRAEGE, conf2: {}, zeitbefunde: null, verwaltung: {}, azkEinstellungen: [], merk: {}, azkKorrekturen: [], abschluesse: {} };
  const kat = kategorienJeMaBauer({ antraege: ANTRAEGE, verwaltung: {}, sd, einsaetze }), azkF = azkAuszahlungBauer({ sd, einsaetze, kategorienJeMaFuer: kat, ist: {}, azkEinstellungen: [], azkKorrekturen: [], merk: {} }), rechne = lohnMonatRechner({ einsaetze, sd, konfig: KONFIG, statusMap: null, lager });
  const buch = await lohnBuchLesen(monate[0], monate[monate.length - 1]), aus = {};
  for (const m of monate) {
    const res = rechne(m), karte = lohnMonatEinheitlich(lohnMonatArgumente({ einsaetze, sd, konfig: KONFIG, ist: {}, monat: m, kategorienJeMaFuer: kat, azkAuszahlungFuer: azkF })).karte, dz = datevZeilen(res, sd), D = await lohnKetteLesen({ monat: m, profil: "lohn", heute: HEUTE });
    const f = { zeit: { heute: HEUTE, genannt: "monat", monat: m }, text: "" }, wilyGeld = await FRAGEN_QUELLEN.lohnGeld({ drole: "lohn" }, f), wilyAzk = await FRAGEN_QUELLEN.lohnAzk({ drole: "lohn" }, f), srv = (await PAKET.rechnen({ monat: m, werte: structuredClone(werte), wochen: wochen.map(packWeek), karte: an ? { ...KARTE, [KEY]: "an" } : Object.fromEntries(Object.entries(KARTE).filter(([k]) => k !== KEY)), heute: HEUTE })).perioden[m];
    aus[m] = { leute: {}, server: srv, brutto: res.summe.brutto, vma: res.summe.vma, azkGeld: dz.filter((x) => [1007, 1008, 1009, 1012].includes(x.lohnart)).reduce((s, x) => s + x.betrag, 0), lohnarten: [...new Set(dz.map((x) => x.lohnart))].sort(), anomalien: D.anomalien };
    for (const ma of sd.mitarbeiter) {
      const A = res.rows.find((r) => r.name === ma.name), N = nachweisBaustelleFuer({ ma, monat: m, sd, einsaetze, ist: {}, quellen: { antraege: ANTRAEGE, verwaltung: {}, buero: [], merk: {}, azkEinstellungen: [], azkKorrekturen: [] } }), P = nachweisVorlageDaten(N), kate = kategorienVerlauf({ ma, antraege: ANTRAEGE, schulungen: [], feiertage: sd.zuschlaege.feiertage, einsaetze, sd });
      const VV = maVerlauf({ einsaetze, sd, konfig: KONFIG, ist: {}, name: ma.name, periode: "monat", abzuegeJeKey: () => 0, abzugMonate: [], kategorien: kate, monatsZeile: lohnMonatZeileRechner({ ma, einsaetze, sd, konfig: KONFIG, ist: {}, antraege: ANTRAEGE, verwaltung: {}, azkEinstellungen: [], merk: {}, azkKorrekturen: [] }), geldMonate: geldMonateVon({ einsaetze, kategorien: kate, name: ma.name, bis: "2027-02" }) }), V = VV.rows.find((x) => x.key === m);
      const je = (l) => (l || []).find((z) => z.name === ma.name) || {}, dA = je(D.azk);
      aus[m].leute[ma.id] = {
        geld: { lohnMonat: ct(A.brutto), sicht: ct(karte[namensSchluessel(ma.name)].brutto), nachweis: ct(geldLinie(N.lohnkosten.stdUndZulagen + (N.lohnkosten.mindest || 0) + (N.azk.auszahlung.betrag || 0))), datev: ct(dz.filter((x) => x.name === ma.name && ![1005, 2000, 2001].includes(x.lohnart)).reduce((s, x) => s + x.betrag, 0)), verlauf: ct(V.brutto), kette: ct(je(D.res.rows).brutto), doku: ct(je(buch.monate[m].rows).brutto), wily: ct(je(wilyGeld.jetzt.zeilen).brutto) },
        soll: { nachweis: N.azk.soll, entscheid: dA.soll ?? N.azk.soll, wily: (je(wilyAzk.zeilen).soll) ?? N.azk.soll }, konto: { nachweis: N.azk.neu ?? N.azk.saldo ?? null, entscheid: dA.neu ?? null }, blatt: N, stand: N.kopf.standArbeitsvertrag, pdf: JSON.stringify(P), kat: A.katStunden || 0, zeile: JSON.stringify({ ...A, rows: undefined }), datev: JSON.stringify(dz.filter((x) => x.name === ma.name)) };
    }
    aus[m].statistik = Object.fromEntries(Object.entries(lohnkostenJeBaustelle(res) || {}));
  }
  return aus;
}
let AUS, AN; beforeAll(async () => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(`${HEUTE}T11:00:00Z`)); setDemo(true); setVerlaufAkteur({ name: "x", rolle: "Lohn" }); loehne = Object.fromEntries(LEUTE.map((m, i) => [m.id, { std: 16.37 + i * 0.83 }])); AUS = await alles(false); AN = await alles(true); }, 600000);
afterAll(() => { vi.useRealTimers(); setDemo(false); _readFromFuerBank({}); });

describe("was sich nicht bewegt", () => {
  it("Oktober bis Dezember 2026 : jede Zahl, jedes Blatt, jede DATEV-Zeile, jede Summe des Servers wie vorher, auch wer im Dezember oder Oktober mitten im Monat wechselte", () => { for (const m of MONATE.slice(0, 3)) expect(AN[m], m).toEqual(AUS[m]); });
  it("Januar 2027 : wer nicht mitten im Monat wechselt, behält alles", () => { for (const id of ["m4", "m5", "m6", "m8"]) expect(AN["2027-01"].leute[id], id).toEqual(AUS["2027-01"].leute[id]); });
});
describe("Januar 2027, ein Wechsel mitten im Monat", () => {
  it("jede Fläche nennt denselben Betrag und dasselbe Soll, mit und ohne Schalter", () => { for (const [w, wort] of [[AUS, "aus"], [AN, "an"]]) for (const m of MONATE) for (const [id, l] of Object.entries(w[m].leute)) { expect(new Set(Object.values(l.geld)).size, `${wort} ${m} ${id} ${JSON.stringify(l.geld)}`).toBe(1); expect(new Set(Object.values(l.soll)).size, `${wort} ${m} ${id} ${JSON.stringify(l.soll)}`).toBe(1); } });
  it("das Soll nach Arbeitstagen, von Hand gerechnet (21 Arbeitstage)", () => {
    const s = (id) => AN["2027-01"].leute[id].soll.nachweis, r = (x) => Math.round(x * 100) / 100, V = AUS["2026-11"].leute.m4.soll.nachweis, M = AUS["2027-02"].leute.m1.soll.nachweis, T = AUS["2027-02"].leute.m3.soll.nachweis;
    expect([s("m1"), s("m2"), s("m3"), s("m7")]).toEqual([r((V * 11 + M * 10) / 21), r((M * 11 + V * 10) / 21), r((V * 3 + T * 18) / 21), r((V * 6 + M * 8 + T * 7) / 21)]);
    for (const id of WECHSEL_JAN) expect(AN["2027-01"].leute[id].pdf, id).toContain("ab "); });
  it("das Vorgehen des Feiertags bleibt : dieselben bezahlten Stunden", () => { for (const x of LEUTE) expect(AN["2027-01"].leute[x.id].kat, x.id).toBe(AUS["2027-01"].leute[x.id].kat); expect(AN["2027-01"].leute.m3.kat).toBeGreaterThan(0); });
  it("der Server und die Statistik zählen die Arbeit, wenn sie geschieht : das Geld des Stundenkontos bleibt draußen, darum ändert der Schalter dort nichts", () => {
    for (const m of MONATE) { expect(AN[m].server, m).toEqual(AUS[m].server); expect(AN[m].statistik, m).toEqual(AUS[m].statistik);
      for (const w of [AUS, AN]) { const srv = Object.entries(w[m].server).filter(([k]) => k !== "_ts" && !k.startsWith("#ohneBeitrag:")); expect(Math.abs(srv.reduce((a, [, c]) => a + c, 0) - ct(w[m].brutto - w[m].azkGeld) - ct(w[m].vma)), `${m} ${w[m].lohnarten}`).toBeLessThanOrEqual(LEUTE.length); } } });
});
it("der Prüfassistent misst am Vertrag des Monats, nicht am heutigen ; sonst ändert der Schalter keine Warnung", () => {
  const w = (x, m, art) => x[m].anomalien.filter((a) => (a.typ === "vertrag_ueberschritten") === art).map((a) => `${a.name}: ${a.text}`).sort(), eine = (x, m, name) => w(x, m, true).find((z) => z.startsWith(name)) || "";
  for (const m of MONATE) { expect(w(AN, m, false), m).toEqual(w(AUS, m, false)); if (m !== "2027-01") expect(w(AN, m, true), m).toEqual(w(AUS, m, true)); }
  expect([eine(AN, "2026-12", "Ada"), eine(AN, "2026-12", "Bodo"), eine(AN, "2027-01", "Fina"), eine(AUS, "2027-01", "Ada"), eine(AN, "2027-01", "Ada")]).toEqual(["Ada Muster: 176 h bei 168 h Vertrag", "Bodo Muster: 176 h bei 40 h Vertrag", "", "Ada Muster: 136 h bei 40 h Vertrag", "Ada Muster: 136 h bei 107,05 h Vertrag"]);
});
it("das gedruckte Blatt : jeder Vertrag auf seiner Zeile, keine liegt über « Jahr » ; mit einem Vertrag wie bisher", async () => {
  const { zeichneSeite } = await import("../../modules/lohn/nachweisPdf.js"), { jsPDF } = await import("jspdf"), autoTable = (await import("jspdf-autotable")).default;
  const kopf = (id) => { const doc = new jsPDF({ unit: "pt", format: "a4" }), l = [], text = doc.text.bind(doc); doc.text = (s, x, y, o) => { if (y < 58) l.push({ s: String(s), y, von: o && o.align === "right" ? x - doc.getTextWidth(String(s)) : x, bis: o && o.align === "right" ? x : x + doc.getTextWidth(String(s)) }); return text(s, x, y, o); }; zeichneSeite(doc, autoTable, nachweisVorlageDaten(AN["2027-01"].leute[id].blatt)); return l; };
  for (const [id, n] of [["m1", 2], ["m3", 2], ["m7", 3]]) { const l = kopf(id), jahr = l.find((z) => z.s.startsWith("Jahr")), v = l.filter((z) => /\d h (ab|bis) /.test(z.s)); expect(v.length, id).toBe(n); for (const z of v) expect(z.von, z.s).toBeGreaterThan(jahr.bis); }
  expect(kopf("m4").find((z) => z.s === "Vollzeit 168 h").y).toBe(44);
});
it("zurück : Schalter aus, alles wie vorher ; Wechsel zurückgenommen, alles wie ohne Wechsel", async () => {
  expect(await alles(false)).toEqual(AUS);
  const ohne = LEUTE.map((m) => (m.id === "m1" ? p("m1", m.name, "vollzeit_168") : m)), zurueck = LEUTE.map((m) => (m.id === "m1" ? { ...m, ...vertragWechsel(m, "vollzeit_168", "2027-01-18") } : m)), a = await alles(true, ohne, ["2027-01", "2027-02"]), b = await alles(true, zurueck, ["2027-01", "2027-02"]);
  for (const m of ["2027-01", "2027-02"]) expect(b[m].leute.m1, m).toEqual(a[m].leute.m1);
}, 600000);
