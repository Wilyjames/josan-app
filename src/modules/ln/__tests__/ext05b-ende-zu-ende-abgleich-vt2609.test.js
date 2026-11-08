// ============================================================
//  EXT-05b · 28.10.2026 — ABGLEICH LN ↔ RECHNUNG, ENDE ZU ENDE AUF VT2609 :
//  TEILRECHNUNGEN, GUTSCHRIFT, MEHRERE BAUSTELLEN, RUNDUNG.
//
//  Auftrag (Koordinator, PR #6, Inhaber-Entscheide vom 28.10.2026), lokal auf
//  der VT2609-Welt am 04.12. — der Lohn hat den November am 03.12.
//  geschlossen. Das Register, wie die Buchhaltung es kennt : die acht
//  Rechnungen der Welt (B03 mit seiner Teilrechnung RE-VT2609-9003-N1,
//  01.–09.12.), dazu eine Gutschrift auf B05 (−1.000 € netto, « Gutschrift zu
//  RE-VT2609-9005 ») und eine Sammelrechnung über Frankfurt (B01) und
//  Saarbrücken (B04) zu 1.000,01 €.
//
//  GEMESSEN IN DIESER WELT, VOR DEN KORREKTUREN :
//  ① die drei November-Kästen von B03 standen in « manuell / mehrere » — die
//    Teilrechnung N1 (Dezember) zählte als Kandidat, obwohl der Geld-Motor
//    ihnen keinen Cent davon gibt ;
//  ② die Gutschrift minderte nichts (B05 : 21.000 statt 20.000) ;
//  ③ keine Zeile sagte, welches Geld der Kasten trägt (die zweite Rechnung,
//    die Gutschrift, der Anteil der Sammelrechnung) ;
//  ④ die Wochen-Kästen 30.11.–06.12. bekamen « Lohnmonat 2026-11 geschlossen »
//    auch dann, wenn sie nur im Dezember arbeiten (Monat des Montags).
//  Jede Geste geht durch ihre echte Tür : `rechnungAbgleich` (mit `data`,
//  wie der Hook), `rechnungZuordnenMitPlan` (Zuordnung + Plan, wie der
//  Schirm), `buildGeld` und `rentabilitaetJeBaustelle`.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { buildGeld } from "../../../lib/geld.js";
import { isoDay } from "../../../lib/dates.js";
import { planungRepository } from "../../../data/repositories/planung.js";
import { rentabilitaetJeBaustelle } from "../../statistik/logic.js";
import { rechnungAbgleich, erloesZeile } from "../rechnung.js";
import { rechnungRepository } from "../rechnungRepository.js";
import { rechnungZuordnenMitPlan } from "../rechnungInsPlan.js";
import { verlaufListe } from "../managementRepository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { sGet, sSet } from "../../../lib/storage.js";
import { DATENSATZ, baustelleName, baustelleVon, rechnungsregisterSchreiben,
  AKTEURE, alsAkteur } from "../../../__tests__/vt2609/welt/welt.js";
import { mondeJusqua, ANKER, E2 } from "../../../__tests__/vt2609/welt/messung.js";

const STICHTAG = "2026-12-04";
const LNB = AKTEURE.lnb;
const [B01, B03, B04, B05] = ["B01", "B03", "B04", "B05"].map(baustelleName);
const NR = { b01: "RE-VT2609-9001", b03: "RE-VT2609-9003", n1: "RE-VT2609-9003-N1", b04: "RE-VT2609-9004",
  b05: "RE-VT2609-9005", gs: "RE-VT2609-9005-G1", sammel: "RE-VT2609-9100" };
const GUTSCHRIFT = { nr: NR.gs, kunde: baustelleVon("B05").kunde, anr: baustelleVon("B05").anr,
  netto: -1000, brutto: -1190, eingNetto: 0, status: `Gutschrift zu ${NR.b05}`,
  datum: "2026-12-10", von: "2026-11-26", bis: "2026-12-09" };
const SAMMEL = { nr: NR.sammel, kunde: baustelleVon("B01").kunde,
  anr: `${baustelleVon("B01").anr}, ${baustelleVon("B04").anr}`,
  netto: 1000.01, brutto: 1190.01, eingNetto: 1000.01, status: "bez.",
  datum: "2026-12-10", von: "2026-11-26", bis: "2026-12-09" };
// Σ der acht Rechnungen der Welt (189.300) + Sammelrechnung (1.000,01) − Gutschrift (1.000).
const ERLOES_GESAMT_CT = 18930001;

let W = null;
const ct = (x) => Math.round((+x || 0) * 100);
const data = async () => {
  const weeks = [];
  for (const tag of (await planungRepository.listWeeks()) || []) weeks.push(await planungRepository.readWeek(tag));
  return { ...W.data, weeks };
};
const register = () => sGet("state:rechnreg", null);
const geld = async (rechnreg = null) =>
  buildGeld(await data(), W.fin, { ist: W.ist, fuelwk: {}, rechnreg: rechnreg || await register() });
const rent = (g, periode = "jahr", anker = ANKER) => rentabilitaetJeBaustelle({
  einsaetze: g.all, lohnBy: g.lohnBy, fuelBy: {}, erloes: g.erloes, lohnTeile: g.lohnTeileBy,
  kostenPositionen: W.kostenPositionen, decisions: W.stat.zuordnungen, periode, ankerIso: anker,
  einstellungen: W.stat.einstellungen });
const zeile = (r, titel) => r.zeilen.find((z) => z.baustelle === titel);
/** Der Abgleich jeder Woche, wie der Hook ihn rechnet (mit `data` und `fin`). */
const abgleich = async () => {
  const d = await data();
  const reg = await register();
  const zu = (await rechnungRepository.list()) || {};
  return d.weeks.flatMap((w) => rechnungAbgleich(w, reg, zu, d, W.fin).eintraege.map((e) => ({ ...e, week: w })));
};
const von = (alle, titel) => alle.filter((e) => e.title === titel);
const sig = (e) => `${e.week.tag}|${e.bi}`;
const anteil = (e, nr) => ((e.erloes.quellen.find((q) => q.nr === nr) || {}).betrag) || 0;

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 8, 23), toFake: ["Date"] });
  W = await mondeJusqua(STICHTAG);
  await rechnungsregisterSchreiben(DATENSATZ.rechnungen);
  const reg = await register();
  await sSet("state:rechnreg", { ...reg, rows: [...reg.rows, GUTSCHRIFT, SAMMEL] });
}, 300000);
afterAll(() => vi.useRealTimers());

describe("⓪ die Welt am 04.12.", () => {
  it("der Lohn hat den November am 03.12. geschlossen, der Dezember ist offen", async () => {
    expect(await abschlussRepository.istGeschlossen("2026-11")).toBe(true);
    expect(await abschlussRepository.istGeschlossen("2026-12")).toBe(false);
  });
});

describe("① Teilrechnungen — B03 Karlsruhe : RE-VT2609-9003 (26.11.–09.12.) und N1 (01.–09.12.)", () => {
  it("November-Kästen : Vorschlag 1:1 RE-9003 — N1 bringt ihnen keinen Cent und macht sie nicht « mehrere »", async () => {
    const b03 = von(await abgleich(), B03);
    expect(b03.map((e) => [sig(e), e.klasse, e.manuellGrund || null, (e.vorschlag && e.vorschlag.nr) || null])).toEqual([
      ["23.11-29.11.26|8", "vorschlag", null, NR.b03], ["23.11-29.11.26|11", "vorschlag", null, NR.b03],
      ["23.11-29.11.26|18", "vorschlag", null, NR.b03],
      ["30.11-06.12.26|6", "manuell", "mehrere", null], ["30.11-06.12.26|9", "manuell", "mehrere", null],
      ["30.11-06.12.26|16", "manuell", "mehrere", null]]);
    // N1 bleibt sichtbar (Kandidat), aber nur das Geld von 9003 liegt auf November-Kästen
    b03.slice(0, 3).forEach((e) => {
      expect(e.kandidaten.map((r) => r.nr)).toContain(NR.n1);
      expect(e.erloes.quellen.map((q) => q.nr)).toEqual([NR.b03]);
    });
  });

  it("Dezember-Kästen : zwei Rechnungen über dieselben Tage — manuell, und die Karte zeigt beide Anteile", async () => {
    const dez = von(await abgleich(), B03).filter((e) => e.week.tag === "30.11-06.12.26");
    dez.forEach((e) => {
      expect(e.erloes.quellen.map((q) => q.nr)).toEqual([NR.b03, NR.n1]);
      expect(e.erloes.quellen.every((q) => q.betrag > 0)).toBe(true);
    });
  });

  it("zuordnen durch die Tür des Schirms : November per Vorschlag, Dezember manuell RE-9003 — danach alle « zugeordnet »", async () => {
    await alsAkteur(LNB, async () => {
      for (const e of von(await abgleich(), B03)) {
        await rechnungZuordnenMitPlan({ e, nr: NR.b03, betrag: e.vorschlag ? e.vorschlag.betrag : 28000,
          akteur: LNB.name, manuell: !e.vorschlag });
      }
    });
    const b03 = von(await abgleich(), B03);
    expect(b03.map((e) => [e.klasse, e.rechnr, e.reGesetzt])).toEqual(Array(6).fill(["zugeordnet", NR.b03, true]));
    // November : nichts zu sagen neben der Rechnung ; Dezember : die Teilrechnung N1 wird genannt
    b03.slice(0, 3).forEach((e) => expect(erloesZeile(e.erloes, e.rechnr)).toBe(""));
    b03.slice(3).forEach((e) => {
      expect(e.erloes.weitere).toEqual([NR.n1]);
      expect(erloesZeile(e.erloes, e.rechnr)).toMatch(new RegExp(`${NR.n1} [\\d.]+,\\d\\d € \\(weitere Rechnung\\)`));
    });
  });

  it("der Vermerk « nach Abschluss zugeordnet » folgt den Tagen des Kastens, nicht dem Montag der Woche", async () => {
    const zu = await rechnungRepository.list();
    const monate = (k) => zu[k].nach_abschluss || null;
    expect(["23.11-29.11.26|8", "23.11-29.11.26|11", "23.11-29.11.26|18"].map(monate))
      .toEqual([["2026-11"], ["2026-11"], ["2026-11"]]);
    // bi 6 (30.11., 01.12., 03.12.) und bi 9 (30.11., 03.12.) arbeiten am 30.11. ; bi 16 nur am 01.–02.12.
    expect(["30.11-06.12.26|6", "30.11-06.12.26|9", "30.11-06.12.26|16"].map(monate))
      .toEqual([["2026-11"], ["2026-11"], null]);
    const vermerke = (await verlaufListe("ln"))
      .filter((v) => /^rechnung_(manuell_)?zugeordnet$/.test(v.aktion) && v.details && v.details.nr === NR.b03)
      .map((v) => [v.ref, (v.details.vermerk) || null]).sort();
    expect(vermerke).toEqual([
      ["23.11-29.11.26|11", "nach Abschluss zugeordnet"], ["23.11-29.11.26|18", "nach Abschluss zugeordnet"],
      ["23.11-29.11.26|8", "nach Abschluss zugeordnet"], ["30.11-06.12.26|16", null],
      ["30.11-06.12.26|6", "nach Abschluss zugeordnet"], ["30.11-06.12.26|9", "nach Abschluss zugeordnet"]]);
  });

  it("Σ der Zeilen = 28.000 + 2.600 = 30.600,00 € = der Erlös von B03 in der Rentabilität, auf den Cent", async () => {
    const b03 = von(await abgleich(), B03);
    expect(b03.reduce((s, e) => s + ct(e.erloes.betrag), 0)).toBe(3060000);
    expect(b03.reduce((s, e) => s + ct(anteil(e, NR.n1)), 0)).toBe(260000);
    expect(E2(zeile(rent(await geld()), B03).erloes)).toBe(30600);
  });
});

describe("② die Gutschrift — B05 Darmstadt : RE-VT2609-9005 21.000 €, Gutschrift −1.000 €", () => {
  it("Rentabilität : 20.000 — vorher 21.000 ; November + Dezember = 20.000, auf den Cent", async () => {
    const g = await geld();
    expect(E2(zeile(rent(g), B05).erloes)).toBe(20000);
    const nov = zeile(rent(g, "monat", new Date(2026, 10, 15)), B05);
    const dez = zeile(rent(g, "monat", new Date(2026, 11, 15)), B05);
    expect(nov.erloes).toBeGreaterThan(0);
    expect(dez.erloes).toBeGreaterThan(0);
    expect(ct(nov.erloes) + ct(dez.erloes)).toBe(2000000);
    expect(g.gutschriften.find((x) => x.nr === NR.gs))
      .toEqual({ nr: NR.gs, betrag: 1000, bezug: [NR.b05], schonAbgezogen: 0, minderung: 1000, ohneWirkung: 0 });
  });

  it("jede B05-Karte nennt die Gutschrift ; die Gutschrift ist nie ein Vorschlag ; Σ der Zeilen = 20.000,00 €", async () => {
    const b05 = von(await abgleich(), B05);
    expect(b05.map((e) => [sig(e), e.klasse, e.vorschlag && e.vorschlag.nr])).toEqual([
      ["23.11-29.11.26|0", "vorschlag", NR.b05], ["23.11-29.11.26|1", "vorschlag", NR.b05],
      ["30.11-06.12.26|1", "vorschlag", NR.b05], ["30.11-06.12.26|13", "vorschlag", NR.b05]]);
    b05.forEach((e) => {
      expect(e.erloes.gutschriften).toEqual([{ nr: NR.gs, bezug: [NR.b05], minderung: 1000, schonAbgezogen: 0 }]);
      expect(erloesZeile(e.erloes, e.vorschlag.nr)).toContain(`Gutschrift ${NR.gs} mindert ${NR.b05} um 1.000,00 €`);
    });
    expect(b05.reduce((s, e) => s + ct(e.erloes.betrag), 0)).toBe(2000000);
  });

  it("keine doppelte Minderung : zahlte der Kunde 20.000 auf 21.000 netto, bleibt der Erlös 20.000, nicht 19.000", async () => {
    const reg = await register();
    const rows = reg.rows.map((r) => (r.nr === NR.b05 ? { ...r, netto: 21000, eingNetto: 20000 } : r));
    const g = await geld({ ...reg, rows });
    expect(E2(zeile(rent(g), B05).erloes)).toBe(20000);
    expect(g.gutschriften.find((x) => x.nr === NR.gs)).toMatchObject({ schonAbgezogen: 1000, minderung: 0 });
  });
});

describe("③ mehrere Baustellen — die Sammelrechnung RE-VT2609-9100 über Frankfurt und Saarbrücken", () => {
  it("sie verdrängt die eigene Rechnung nicht : jeder Kasten bleibt Vorschlag 1:1 und zeigt seinen Anteil daneben", async () => {
    const alle = await abgleich();
    for (const [titel, eigen] of [[B01, NR.b01], [B04, NR.b04]]) {
      const ks = von(alle, titel);
      expect(ks.length).toBeGreaterThan(0);
      ks.forEach((e) => {
        expect([e.klasse, e.vorschlag.nr]).toEqual(["vorschlag", eigen]);
        expect(e.erloes.weitere).toEqual([NR.sammel]);
        expect(anteil(e, NR.sammel)).toBeGreaterThan(0);
        expect(erloesZeile(e.erloes, e.vorschlag.nr)).toContain("(weitere Rechnung)");
      });
    }
  });

  it("ihre Anteile über alle Kästen beider Baustellen und beider Wochen : 1.000,01 €, auf den Cent", async () => {
    const alle = await abgleich();
    expect(alle.reduce((s, e) => s + ct(anteil(e, NR.sammel)), 0)).toBe(100001);
  });
});

describe("④ Rundung — der ganze Abgleich", () => {
  it("jede Rechnung : Σ ihrer Anteile über alle Kästen = ihr Erlös, auf den Cent", async () => {
    const alle = await abgleich();
    const soll = Object.fromEntries(DATENSATZ.rechnungen.map((r) => [r.nr, ct(r.betrag)]));
    soll[NR.b05] -= 100000;       // die Gutschrift
    soll[NR.sammel] = 100001;
    for (const [nr, c] of Object.entries(soll)) {
      expect(alle.reduce((s, e) => s + ct(anteil(e, nr)), 0), nr).toBe(c);
    }
  });

  it("jede Karte : ihr Erlös = die Summe ihrer Anteile ; alle Karten = 189.300,01 € = der Geld-Motor", async () => {
    const alle = await abgleich();
    alle.forEach((e) => expect(ct(e.erloes.betrag), sig(e)).toBe(e.erloes.quellen.reduce((s, q) => s + ct(q.betrag), 0)));
    expect(alle.reduce((s, e) => s + ct(e.erloes.betrag), 0)).toBe(ERLOES_GESAMT_CT);
    const g = await geld();
    expect(Math.round(Object.values(g.erloes).reduce((s, x) => s + x, 0) * 100)).toBe(ERLOES_GESAMT_CT);
    expect(g.unmatched).toEqual([]);
    // der Monat jedes Euros : November + Dezember tragen alles
    const jeMonat = {};
    g.all.forEach((e) => { const m = isoDay(e.date).slice(0, 7); jeMonat[m] = (jeMonat[m] || 0) + (g.erloes[e.id] || 0); });
    expect(Object.keys(jeMonat).filter((m) => ct(jeMonat[m]) !== 0).sort()).toEqual(["2026-11", "2026-12"]);
  });
});

describe("⑤ der schnelle Weg des Abgleichs", () => {
  it("`nurErloes` gibt denselben Erlös und dieselben Quellen wie der volle Geld-Motor", async () => {
    const d = await data();
    const reg = await register();
    const voll = buildGeld(d, W.fin, { ist: W.ist, fuelwk: {}, rechnreg: reg });
    const nur = buildGeld(d, W.fin, { rechnreg: reg, nurErloes: true });
    expect(nur.erloes).toEqual(voll.erloes);
    expect(nur.erloesQuellen).toEqual(voll.erloesQuellen);
    expect(nur.gutschriften).toEqual(voll.gutschriften);
    expect(nur.lohnBy).toBeUndefined();
  });
});

// 04.11.2026 · AUD-D17-301 (Business-Audit, lot C) — `euro()` écrit désormais le format
// allemand avec point de milliers (« 1.234,56 € », lib/format.js) : les montants attendus de
// quatre chiffres et plus de ce banc sont réécrits sous cette forme ; la garde (virgule
// décimale, deux décimales, même arrondi) reste entière.
