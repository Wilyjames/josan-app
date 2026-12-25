// 25.12.2026 (COORD, 06:28) — EIN EURO, EINE ZAHL. Dieselbe erfundene Firma (_welt.js), jeder Schirm, der einen Betrag nennt : Statistik, Woche/Monat/Quartal/Jahr, Lohn-Monat, Kosten & Erlöse (Finanzen), Cockpit, Kosten je Abteilung,
// Dokumentation, Bild der Stadt, Wily (« Umsatz und Gewinn », « Woraus », « Kosten im Monat ») und das Profil ohne Lohnsätze. Lohn, Kraftstoff, Unterkunft, VMA, Umsatz, Marge, je Monat und je Baustelle, auf den Cent.
import { beforeAll, afterAll, describe, expect, it, vi } from "vitest";
import { MEM, setDemo, sGet } from "../../lib/storage.js"; import { normSd } from "../../lib/lohn.js"; import { buildGeld, normFin } from "../../lib/geld.js"; import { isoDay } from "../../lib/dates.js"; import { packWeek } from "../../lib/woche.js";
import { firmaAnlegen, HEUTE, MONATE } from "./_welt.js";
import { statistikDatenLaden } from "../../modules/statistik/hooks.js"; import { firmenErgebnisse, kostenPostenAus } from "../../modules/statistik/firmenkosten.js"; import { firmenQuellenLesen } from "../../modules/statistik/firmenQuellen.js"; import { lohnQuellenLesen } from "../../modules/statistik/lohnPforte.js";
import { zeitraeumeLesen } from "../../modules/statistik/zeitraumLesen1224.js"; import { zahlLesen } from "../../modules/statistik/zahlLesen1224.js"; import { baustellenKostenLesen, KOSTEN_TUEREN } from "../../modules/statistik/baustellenKosten1222.js";
import { kraftstoffJeEinsatz, ohneEinsatzSumme } from "../../modules/statistik/finanzenKraftstoff.js"; import { mitVollemLohn } from "../../modules/statistik/vollerLohn1225.js"; import { arbeitgeberSatz } from "../../modules/statistik/arbeitgeberAnteil1224.js";
import { zahlTeile, SUMME } from "../../modules/statistik/zahlTeile1224.js"; import { kostenJeAbteilung, kostenPeriode } from "../../modules/koordination/kostenAbteilung.js"; import { abteilungTeile } from "../../modules/koordination/abteilungTeile1225.js"; import { leitstandAus } from "../../modules/kraftstoff/fuelreqRein.js";
import { wirtschaftBild } from "../../modules/planspiel1215/host/wirtschaftModell1222.js"; import { monatKosten } from "../../lib/assistent/wissen/fragen/leser/wirtschaft.js";
import { LESER_FUER_TEST } from "../../modules/dokumentation/repository.js"; import { rechnregMitZahlungLesen } from "../../modules/ln/useRechnregEineQuelle1213.js"; import * as PAKET from "../../../supabase/functions/lohnkosten-rechnen/rechner.gen.js";

// Beide Lesarten des Erlöses (wirtschaft:marge_rechnung) : das eingegangene Geld, oder die gestellten Rechnungen.
const marge = vi.hoisted(() => ({ an: false })); vi.mock("../../lib/margeRechnungSchalter.js", () => ({ margeRechnungAn: () => marge.an }));

const ct = (x) => Math.round((+x || 0) * 100), MIT = ["erloes", "eingegangen", "zuKassieren", "lohn", "kraftstoff", "material", "unterkunft", "kfz", "sonstige", "pauschalUmlage", "kosten", "gewinn"], ZEITEN = [...MONATE.map((m) => ["monat", `${m}-15`]), ["quartal", "2026-11-15"], ["jahr", "2026-07-01"]];
const nur = (s) => Object.fromEntries(MIT.map((f) => [f, ct(s[f])]));
let W, st, geld, E, sd, lq, quellen, reg, ablage; const zeile = (i, b) => E[i].res.zeilen.find((z) => z.baustelle === b);
const rechne = (g, data, x = {}) => firmenErgebnisse({ data, ist: {}, st, quellen, geld: g, befund: lq.befund, perioden: ZEITEN.map(([periode, anker]) => ({ periode, anker: new Date(`${anker}T12:00:00`) })), ...x });
const bauen = (data) => buildGeld(data, normFin(MEM["state:finanzen"]), { fuelwk: MEM["state:fuelwk"], rechnreg: reg, ist: {}, befund: lq.befund, lohnZaehlt: lq.lohnZaehlt });
describe.each([["eingegangen", false], ["auf Rechnungen", true]])("Erlös %s", (_wort, an) => {
beforeAll(async () => {
  marge.an = an; vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(`${HEUTE}T10:00:00.000Z`)); W = await firmaAnlegen(); sd = normSd(W.werte["app:stammdaten"]);
  const data = { weeks: W.wochen, stammdaten: sd }; st = await statistikDatenLaden(); lq = await lohnQuellenLesen(sGet, data); quellen = await firmenQuellenLesen(); reg = await rechnregMitZahlungLesen(MEM["state:rechnreg"]); geld = bauen(data); E = rechne(geld, data);
  ablage = {}; for (const m of MONATE) Object.assign(ablage, (await PAKET.rechnen({ monat: m, werte: W.werte, wochen: W.wochen.map(packWeek), karte: {}, heute: HEUTE })).perioden);
}, 120000);
afterAll(() => { vi.useRealTimers(); setDemo(false); });

describe("die Statistik mit sich selbst", () => {
  it("der Erlös des Jahres : 10.000 € eingegangen, 21.000 € gestellt ; die fremde Rechnung zählt nirgends", () => expect(E[5].res.summe.erloes).toBe(an ? 21000 : 10000));
  it("Quartal und Jahr sind die Summe ihrer Monate (höchstens ein Cent Rundung je Zeile und Monat)", () => {
    for (const f of MIT) { const m = (a) => a.reduce((s, i) => s + ct(E[i].res.summe[f]), 0); expect(Math.abs(ct(E[4].res.summe[f]) - m([1, 2, 3])), `Quartal ${f}`).toBeLessThanOrEqual(3); expect(Math.abs(ct(E[5].res.summe[f]) - m([0, 1, 2, 3])), `Jahr ${f}`).toBeLessThanOrEqual(4); }
  });
  it("jede Zahl öffnet genau ihre Teile : nichts « Nicht einzeln belegt », das Verpflegungsgeld mit Namen", () => {
    E.forEach((e, i) => { const q = { res: e.res, geld, weeks: W.wochen, alleKosten: st.alleKosten, periode: ZEITEN[i][0], anker: ZEITEN[i][1], jePerson: true };
      for (const k of [SUMME, ...e.res.zeilen.map((z) => z.baustelle)]) for (const s of MIT) { if ((k !== SUMME && s === "kfz") || (!an && /^(eingegangen|zuKassieren)$/.test(s))) continue; const t = zahlTeile({ ...q, k, s }); expect(t, `${k} ${s}`).toBeTruthy(); expect(t.teile.filter((x) => x.wort === "Nicht einzeln belegt"), `${ZEITEN[i]} ${k} ${s}`).toEqual([]); }
      expect(zahlTeile({ ...q, k: "Bau A", s: "lohn" }).teile.some((x) => x.wort === "Verpflegungsgeld" && x.betrag > 0)).toBe(true); });
  });
  it("Kraftstoff, Unterkunft und Kfz sagen, was außerhalb ihrer Spalte steht : zusammen ist es, was Wily für den Monat nennt", () => {
    MONATE.forEach((m, i) => { const w = monatKosten({ q: { wirtschaftKosten: { positionen: st.alleKosten, einstellungen: st.einstellungen } }, f: {} }, m, []), q = { res: E[i].res, geld, alleKosten: st.alleKosten, periode: "monat", anker: `${m}-15` };
      for (const s of ["kraftstoff", "unterkunft", "material"]) { const t = zahlTeile({ ...q, k: SUMME, s }), geschaetzt = E[i].res.zeilen.flatMap((z) => z.herkunft || []).filter((h) => h.spalte === s && h.quelle === "schaetzung").reduce((a, h) => a + ct(h.betrag), 0); expect(ct(t.wert) - geschaetzt + t.dazu.reduce((a, d) => a + ct(d.betrag), 0), `${m} ${s}`).toBe(ct(w.get(s))); } });
  });
});

describe("die anderen Schirme gegen die Statistik", () => {
  it("Profil ohne Lohnsätze : die Summe des Servers", () => {
    const data = { weeks: W.wochen, stammdaten: normSd(W.sd) }, X = rechne(bauen(data), data, { lohnAgregate: ablage }); MONATE.forEach((m, i) => { expect(X[i].ausAgregat).toBe(true); expect(nur(X[i].res.summe), m).toEqual(nur(E[i].res.summe)); X[i].res.zeilen.forEach((z) => expect(nur(z), `${m} ${z.baustelle}`).toEqual(nur(zeile(i, z.baustelle)))); });
  });
  it("Lohn-Monat : Brutto und Verpflegungsgeld plus Arbeitgeberanteil geben den Lohn der Statistik", async () => {
    const L = await LESER_FUER_TEST.lohn({ von: "2026-09-01", bis: "2026-12-31" }); MONATE.forEach((m, i) => { const vma = Object.values(geld.all).filter((e) => isoDay(e.date).slice(0, 7) === m).reduce((a, e) => a + (+((geld.lohnTeileBy[e.id] || {}).vma) || 0), 0); expect(ct(L.monate[m].summe.vma), `VMA ${m}`).toBe(ct(vma));
      const srv = Object.entries(ablage[m]).filter(([k]) => k !== "_ts" && !k.startsWith("#ohneBeitrag:")), frei = Object.entries(ablage[m]).filter(([k]) => k.startsWith("#ohneBeitrag:")).reduce((a, [, c]) => a + c, 0), ganz = srv.reduce((a, [, c]) => a + c, 0), satz = arbeitgeberSatz(sd, new Date(`${m}-15T12:00:00`)).prozent;
      expect(Math.abs(ct(L.monate[m].summe.brutto) + ct(L.monate[m].summe.vma) - ganz), `Brutto ${m}`).toBeLessThanOrEqual(srv.length); expect(Math.abs(ct(E[i].res.summe.lohn) - Math.round(ganz + ((ganz - frei) * satz) / 100)), `mit Arbeitgeberanteil ${m}`).toBeLessThanOrEqual(srv.length); });
  });
  it("Kosten & Erlöse, Tabellen : Lohn, Kraftstoff und Erlös je Baustelle und Monat wie die Statistik", () => {
    const G = mitVollemLohn(geld, sd), fuE = kraftstoffJeEinsatz(G, st);
    MONATE.forEach((m, i) => { const pe = G.valid.filter((e) => isoDay(e.date).slice(0, 7) === m), su = (l, f) => l.reduce((a, e) => a + (+f(e) || 0), 0);
      for (const z of E[i].res.zeilen) { const l = pe.filter((e) => e.baustelle === z.baustelle); expect(Math.abs(ct(su(l, (e) => G.lohnBy[e.id])) - ct(z.lohn)), `Lohn ${m} ${z.baustelle}`).toBeLessThanOrEqual(2); expect(ct(su(l, (e) => G.erloes[e.id])), `Erlös ${m} ${z.baustelle}`).toBe(ct(an ? z.eingegangen : z.erloes)); }
      expect(ct(su(pe, fuE) + ohneEinsatzSumme(fuE, { mode: "monat", selM: m })), `Kraftstoff ${m}`).toBe(ct(E[i].res.summe.kraftstoff)); });
    expect(arbeitgeberSatz(sd, new Date("2026-10-15")).prozent).toBeGreaterThan(0);
  });
  it("Cockpit : die Posten ergeben die Kosten", () => E.forEach((e) => expect(kostenPostenAus(e.res.summe).reduce((a, p) => a + ct(p.betrag), 0)).toBe(ct(e.res.summe.kosten))));
  it("Kosten je Abteilung : Kraftstoff, Unterkunft, Schulung, Fuhrpark und Material wie die Positionen der Statistik, und jede Zahl öffnet sich", async () => {
    const f = leitstandAus({ anfragen: [], transaktionen: [], belege: [], bewegungen: [], rueckzahlungen: [], ...MEM["state:fuelreq"] }), haus = MEM["state:unterkunft"].unterkuenfte, vw = MEM["state:verwaltung"], mat = MEM["state:material"];
    const quellen2 = { kraftstoff: { anfragen: f.anfragen, voll: f }, unterkunft: { unterkuenfte: haus, vertraege: [], zahlungen: [], voll: true }, schulung: { kostenPositionen: vw.kostenPositionen, voll: vw }, fuhrpark: { kfzKosten: MEM["state:fuhrpark"].kfzKosten, voll: MEM["state:fuhrpark"] }, material: { miete: mat.miete, heute: HEUTE, voll: mat } };
    const von = { kraftstoff: (k) => k.kategorie === "kraftstoff", unterkunft: (k) => k.kategorie === "unterkunft", schulung: (k) => k.kategorie === "ausbildung", material: (k) => k.kategorie === "material", fuhrpark: (k) => /^fuhrpark/.test(String(k.quelle || "")) };
    for (const m of MONATE) { const periode = kostenPeriode("monat", `${m}-15`), t = kostenJeAbteilung({ periode, lesbar: () => true, quellen: quellen2, material: true, geldSichtbar: true });
      for (const z of t.zeilen) { expect(ct(z.betrag), `${m} ${z.rolle}`).toBe(st.alleKosten.filter((k) => von[z.rolle](k) && String(k.datum).slice(0, 7) === m).reduce((a, k) => a + ct(k.betrag), 0)); const auf = abteilungTeile({ k: z.rolle, s: "kosten" }, () => true, { t, quellen: quellen2, periode }); expect(auf.teile.filter((x) => x.wort === "Nicht einzeln belegt"), `${m} ${z.rolle}`).toEqual([]); } }
  });
  it("Profil ohne Lohnsätze bei Wily : Quartal und Jahr aus den Monaten des Servers, wie der Schirm mit Sätzen", async () => {
    const { ZEIT_TUEREN } = await import("../../modules/statistik/zeitraumLesen1224.js"), ohne = Object.fromEntries(Object.entries(ablage).filter(([k]) => /^\d{4}-\d{2}$/.test(k))), T = { ...ZEIT_TUEREN, kv: async (k, leer) => (k === "app:stammdaten" ? W.sd : k === "state:lohnsaetze" ? {} : ZEIT_TUEREN.kv(k, leer)), saetze: async () => ({}), arbeit: async () => ({}), arbeitMonate: async () => ohne };
    const zeiten = ZEITEN.map(([art, anker]) => ({ key: art + anker, art, anker })), z = await zeitraeumeLesen({ zeiten, tueren: T }); zeiten.forEach((x, i) => { expect(z[x.key].ohneLohn, x.key).toBe(false); expect(Math.abs(ct(z[x.key].kosten) - ct(E[i].res.summe.kosten)), x.key).toBeLessThanOrEqual(4); });
  });
  it("Kosten-Inventar, Kunden, Unterkunft und Kraftstoff-Buchhaltung : dieselbe Summe, oder der Schirm sagt den Unterschied", async () => {
    const [{ kostenInventar, rentabilitaetJeKunde }, { inventarDazu }, { unterkunftNaechte }, { kraftstoffNachBeleg }] = await Promise.all([import("../../modules/statistik/logic.js"), import("../../modules/statistik/zahlenLage.js"), import("../../modules/unterkunft/buchhaltung.js"), import("../../modules/kraftstoff/buchStatistik1225.js")]);
    const f = leitstandAus({ anfragen: [], transaktionen: [], belege: [], bewegungen: [], rueckzahlungen: [], ...MEM["state:fuelreq"] }), im = (q, m) => st.alleKosten.filter((k) => q(k) && String(k.datum).slice(0, 7) === m).reduce((a, k) => a + ct(k.betrag), 0);
    ZEITEN.forEach(([periode, anker], i) => { const s = E[i].res.summe, inv = kostenInventar({ kostenPositionen: st.alleKosten, einstellungen: st.einstellungen, periode, ankerIso: new Date(`${anker}T12:00:00`) }).reduce((a, z) => a + z.summe, 0), rest = ct(s.kosten) - ct(s.lohn) - ct(inv);
      expect([0, 6420], anker).toContain(rest); expect(inventarDazu(s, inv, String), anker).toBe(rest ? "Der Lohn und der geschätzte Kraftstoff stehen in der Rentabilität (64.2 geschätzt)." : "Der Lohn steht in der Rentabilität.");
      expect(rentabilitaetJeKunde(E[i].res.zeilen).gruppen.reduce((a, g) => a + ct(g.kosten), 0)).toBe(E[i].res.zeilen.reduce((a, z) => a + ct(z.kosten), 0)); });
    for (const m of MONATE) { const [j, mo] = m.split("-").map(Number), zeit = { von: `${m}-01`, bis: `${m}-${new Date(Date.UTC(j, mo, 0)).getUTCDate()}` }, u = unterkunftNaechte({ ...zeit, unterkuenfte: MEM["state:unterkunft"].unterkuenfte });
      expect(ct([...u.naechte, ...u.leerstand].reduce((a, n) => a + n.kosten, 0)), m).toBe(im((k) => k.kategorie === "unterkunft", m)); expect(ct(kraftstoffNachBeleg(f, zeit)), m).toBe(im((k) => k.kategorie === "kraftstoff", m)); }
  });
  it("Erlöse je Baustelle (Leistungsnachweise) : die Wochen eines Monats ergeben das eingegangene Geld der Statistik", async () => {
    const { geldeingangJeBaustelle } = await import("../../modules/ln/erloesSchicht.js"), data = { weeks: W.wochen, stammdaten: sd }, l = W.wochen.flatMap((week) => geldeingangJeBaustelle({ data, fin: normFin(MEM["state:finanzen"]), rechnreg: reg, week }).zeilen);
    const soll = geld.valid.reduce((a, e) => a + (+geld.erloes[e.id] || 0), 0); expect(ct(soll)).toBeGreaterThan(0); expect(Math.abs(l.reduce((a, z) => a + ct(z.geldeingang), 0) - ct(soll))).toBeLessThanOrEqual(l.length);
  });
  it("Wirtschaft : « fakturiert » und « eingegangen » wie die Rentabilität, und die Prognose zählt keine offene Rechnung zweimal", async () => {
    const { erloesStufenJeBaustelle, erloesOffenJeBaustelle, pilotUebersicht } = await import("../../modules/statistik/wirtschaft.js"), { eingangsZeile } = await import("../../lib/geld.js"), { readFileSync } = await import("node:fs");
    let offenGesehen = 0; ZEITEN.forEach(([periode, anker], i) => { const zeilen = E[i].res.zeilen, by = erloesOffenJeBaustelle(geld.forderungen, zeilen), tag = new Date(`${anker}T12:00:00`), rows = pilotUebersicht({ zeilen, erloesOffenBy: by }).rows;
      for (const r of rows) { const wo = `${anker} ${r.baustelle}`, s = erloesStufenJeBaustelle({ zeile: eingangsZeile(r), forderungen: geld.forderungen, periode, anker: tag }); expect(ct(s.eingegangen.wert), wo).toBe(ct(an ? r.eingegangen : r.erloes)); if (an) expect(ct(s.fakturiert.wert), wo).toBe(ct(r.erloes));
        const ein = ct(s.eingegangen.wert), offen = ct(r.erloesOffen); if (offen) { offenGesehen += 1; expect(ct(r.prognose.erloesEnde), wo).toBe(ein + offen); } expect(ct(r.offenDazu), wo).toBe(an ? ein + offen - ct(r.erloes) : offen); } });
    expect(offenGesehen).toBeGreaterThan(0); const jsx = readFileSync(new URL("../../modules/statistik/components/WirtschaftCockpit.jsx", import.meta.url), "utf8"); expect(jsx).toContain("erloesStufenJeBaustelle({ zeile: eingangsZeile(row),"); expect(jsx, "ohne den Import bricht die geöffnete Zeile").toMatch(/import \{[^}]*\beingangsZeile\b[^}]*\} from "[^"]*lib\/geld\.js"/);
  });
  it("Dokumentation", async () => {
    for (const [i, sp] of [[1, { art: "monat", von: "2026-10-01", bis: "2026-10-31" }], [3, { art: "monat", von: "2026-12-01", bis: "2026-12-31" }], [4, { art: "quartal", von: "2026-10-01", bis: "2026-12-31" }], [5, { art: "jahr", von: "2026-01-01", bis: "2026-12-31" }]]) { const { rent } = await LESER_FUER_TEST.statistik(sp, {}); expect(nur(rent.summe), sp.von).toEqual(nur(E[i].res.summe)); }
  });
  it("Wily : Umsatz, Kosten, Gewinn, Marge, und « Woraus »", async () => {
    const zeiten = ZEITEN.map(([art, anker]) => ({ key: art + anker, art, anker })), z = await zeitraeumeLesen({ zeiten, jePerson: true }), l = await zahlLesen({ drole: "chefin" });
    zeiten.forEach((x, i) => { const s = E[i].res.summe, w = z[x.key]; expect([ct(w.erloes), ct(w.kosten), ct(w.gewinn), w.marge]).toEqual([ct(s.erloes), ct(s.kosten), ct(s.gewinn), s.marge]); expect(nur(l.fuer(x.art, new Date(`${x.anker}T12:00:00`)).res.summe)).toEqual(nur(s)); });
  });
  it("Bild der Stadt : Kosten und Ergebnis des Jahres wie die Statistik, mit dem, was keine Baustelle trägt", async () => {
    const B = await baustellenKostenLesen({ weeks: W.wochen, rechnreg: MEM["state:rechnreg"], heute: HEUTE, tueren: { ...KOSTEN_TUEREN, arbeit: async () => ablage } }), g = wirtschaftBild({ projekte: [], jahre: B.jahre, forderungen: B.forderungen, registerGelesen: true, weeks: W.wochen, heute: HEUTE }).gesamt, s = E[5].res.summe;
    B.jahre[0].zeilen.forEach((z) => expect(Math.abs(ct(z.kosten) - ct(zeile(5, z.baustelle).kosten)), z.baustelle).toBeLessThanOrEqual(2));
    expect(Math.abs(ct(g.kosten) - ct(s.kosten))).toBeLessThanOrEqual(4); expect(Math.abs(ct(g.ergebnis) - ct(s.gewinn))).toBeLessThanOrEqual(4); expect(ct(g.ohneBaustelle)).toBeGreaterThan(0);
  });
});
});
