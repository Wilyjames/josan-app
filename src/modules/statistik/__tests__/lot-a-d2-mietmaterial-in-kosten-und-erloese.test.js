// ============================================================
//  LOT A · 11.11.2026 · AUDIT STATISTIK D2 — DAS MIETMATERIAL KOMMT IN
//  KOSTEN & ERLÖSE AN.
//
//  BEFUND (das Rot) : 3 Stück × 45 €/Tag × 10 Tage = 1 350 € in Material →
//  Miete, 0 € in der Rentabilität der Baustelle (`kostenAusMaterial` las den
//  Teil `miete` nicht).
//
//  TEIL A — der Sammler, rein : eine abgeleitete Position je (Mietvorgang,
//  Monat), Kategorie « material », an der Baustelle, ohne Kaution, ohne
//  stornierte ; die Monate ergeben « Kosten gesamt » am Cent ;
//  die Position sagt « aus Mietmaterial » ; trifft sie denselben Betrag einer
//  Hand-Erfassung, meldet der vorhandene Verdacht « doppelt? » — nichts wird
//  abgeglichen, nichts entfernt.
//  TEIL B — von Ende zu Ende auf der Demo-Welt (erfunden), durch die ECHTEN
//  Türen : ① Schirm Rentabilität (statistikDatenLaden → firmenErgebnis),
//  ② GF-Cockpit (kostenPostenAus), ③ CSV (rentabilitaetCsv), ④ Wirtschaftsbuch
//  (LESER.statistik → wirtschaftsbuch) : dieselben 1 350 € mehr, am Cent.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { MEM, setDemo, sSet, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { demoData } from "../../../lib/demoData.js";
import { packWeek } from "../../../lib/woche.js";
import { normFin } from "../../../lib/geld.js";
import { kostenAusMietmaterial, kostenAusMaterial, abgeleiteteKosten, MIETE_KOSTEN_HINWEIS } from "../sammler.js";
import { mietKosten, kostenImMonat, mieteGeldSicht } from "../../material/miete.js";
import { kostenPositionLabel, kostenQuelleLabel, rentabilitaetCsv } from "../logic.js";
import { doppelVerdacht } from "../wirtschaft.js";
import { firmenErgebnis, kostenPostenAus } from "../firmenkosten.js";
import { statistikDatenLaden } from "../hooks.js";
import { firmenQuellenLesen } from "../firmenQuellen.js";
import { lohnQuellenLesen } from "../lohnPforte.js";
import { planungRepository } from "../../../data/repositories/planung.js";
import { queryClient } from "../../../data/queryClient.js";
import { LESER_FUER_TEST } from "../../dokumentation/repository.js";
import { wirtschaftsbuch } from "../../dokumentation/buecher/statistik.js";

const ct = (x) => Math.round((+x || 0) * 100);
const summeCt = (l) => l.reduce((a, p) => a + ct(p.betrag), 0);
const HEUTE = "2026-10-26";
const M = (extra = {}) => ({ id: "mi-1", bezeichnung: "Minibagger 1,7 t", menge: 3, vermieter: { name: "Muster-Verleih" }, baustelle: "BS Musterstadt",
  beginn: "2026-10-06", rueckgabeGeplant: "2026-10-15", rueckgabeIst: "2026-10-15", preisArt: "tag", preis: 45, nebenkosten: [], status: "zurueckgegeben", archiv: null, ...extra });

describe("A · der Sammler : eine Position je (Mietvorgang, Monat)", () => {
  it("das Rot von gestern : kostenAusMaterial kennt die Miete nicht — 0 € für 1 350 € Miete", () => {
    expect(kostenAusMaterial({ inventar: [], bewegungen: [], miete: [M()] })).toEqual([]);
    expect(mietKosten(M(), HEUTE).gesamt).toBe(1350);
  });

  it("3 Stück × 45 €/Tag × 10 Tage = 1 350 € : EINE Position, Kategorie material, an der Baustelle, mit klarem Namen", () => {
    const pos = kostenAusMietmaterial({ miete: [M()] }, { heute: HEUTE });
    expect(pos).toEqual([{ id: "material:miete:mi-1:2026-10", kategorie: "material",
      bezeichnung: "Mietmaterial: Minibagger 1,7 t (10/2026) — aus Mietmaterial", betrag: 1350, datum: "2026-10-06", baustelle: "BS Musterstadt",
      quelle: "material_miete", quelleId: "mi-1:2026-10", hinweis: "aus Mietmaterial", erstelltRolle: "material", eigen: false, abgeleitet: true }]);
    expect(kostenPositionLabel(pos[0])).toContain("Mietmaterial: Minibagger 1,7 t");
    expect(kostenPositionLabel(pos[0])).toContain(MIETE_KOSTEN_HINWEIS);
    expect(kostenQuelleLabel(pos[0])).toBe("Material");
    // und sie kommt über die EINE Tür aller Flächen
    const alle = abgeleiteteKosten({ material: { miete: [M()] }, heute: HEUTE });
    expect(alle.filter((p) => p.quelle === "material_miete")).toEqual(pos);
  });

  it("über zwei Monate : je Monat eine Position mit dem Betrag von kostenImMonat ; zusammen « Kosten gesamt » am Cent", () => {
    const m = M({ beginn: "2026-10-25", rueckgabeGeplant: "2026-11-05", rueckgabeIst: "2026-11-05", menge: 2, preis: 33.33,
      nebenkosten: [{ id: "n1", art: "lieferung", betrag: 80 }, { id: "n2", art: "kaution", betrag: 500 }] });
    const pos = kostenAusMietmaterial({ miete: [m] }, { heute: "2026-11-10" });
    expect(pos.map((p) => [p.id, p.datum, ct(p.betrag)])).toEqual([
      ["material:miete:mi-1:2026-10", "2026-10-25", ct(kostenImMonat(m, "2026-10", "2026-11-10"))],
      ["material:miete:mi-1:2026-11", "2026-11-01", ct(kostenImMonat(m, "2026-11", "2026-11-10"))]]);
    expect(ct(pos[0].betrag)).toBe(7 * 2 * 3333 + 8000);   // 25.–31.10. : 7 Tage × 2 Stück, die Lieferung im Monat des Beginns
    expect(ct(pos[1].betrag)).toBe(5 * 2 * 3333);
    expect(summeCt(pos)).toBe(ct(mietKosten(m, "2026-11-10").gesamt));
    expect(summeCt(pos), "die Kaution (500 €) ist hinterlegt, nicht ausgegeben").toBe(12 * 2 * 3333 + 8000);
  });

  it("jede Preisart : Woche (angefangen, im Monat ihres ersten Tags) und Pauschale (nie × Menge) — Summe der Monate = Kosten gesamt", () => {
    const proben = [
      M({ preisArt: "woche", preis: 200, menge: 2, beginn: "2026-10-20", rueckgabeIst: "2026-11-12" }),
      M({ preisArt: "pauschal", preis: 990.5, menge: 4, beginn: "2026-09-28", rueckgabeIst: "2026-11-03" }),
      M({ preisArt: "tag", preis: 19.99, menge: 1, beginn: "2026-08-31", rueckgabeIst: "2026-11-01", nebenkosten: [{ id: "a", art: "reinigung", betrag: 12.5 }] }),
    ];
    for (const m of proben) {
      const pos = kostenAusMietmaterial({ miete: [m] }, { heute: "2026-11-20" });
      expect(summeCt(pos), m.preisArt).toBe(ct(mietKosten(m, "2026-11-20").gesamt));
      expect(new Set(pos.map((p) => p.id)).size, "eine id je Monat").toBe(pos.length);
      for (const p of pos) expect(p.datum.slice(0, 7), "das Datum liegt im Monat der Position").toBe(p.id.slice(-7));
    }
    const pauschal = kostenAusMietmaterial({ miete: [proben[1]] }, { heute: "2026-11-20" });
    expect(pauschal.map((p) => [p.id.slice(-7), p.betrag]), "die Pauschale fällt einmal, im Monat des Beginns").toEqual([["2026-09", 990.5]]);
  });

  it("eine OFFENE Miete zählt bis heute, und wächst mit den Tagen — id und Datum bleiben", () => {
    const m = M({ rueckgabeIst: null, status: "im_einsatz", menge: 1 });
    const a = kostenAusMietmaterial({ miete: [m] }, { heute: "2026-10-10" });
    const b = kostenAusMietmaterial({ miete: [m] }, { heute: "2026-10-12" });
    expect([a[0].betrag, b[0].betrag]).toEqual([5 * 45, 7 * 45]);
    expect([a[0].id, a[0].datum]).toEqual([b[0].id, b[0].datum]);
    expect(kostenAusMietmaterial({ miete: [M({ rueckgabeIst: null, beginn: "2026-12-01", rueckgabeGeplant: "2026-12-10" })] }, { heute: HEUTE }), "vor dem Beginn : nichts").toEqual([]);
  });

  it("storniert : keine Position ; archiviert : sie hat gekostet, bis zur Rückgabe oder bis zum Ablegen (24.12.2026)", () => {
    const pos = (x) => kostenAusMietmaterial({ miete: [M(x)] }, { heute: HEUTE }).map((p) => p.betrag);
    const archiv = (art, am = "2026-10-20T08:00:00.000Z") => ({ archiv: { art, grund: "Probe", von: "Mona Lager", am } });
    expect(pos(archiv("storniert"))).toEqual([]);
    expect(pos(archiv("archiviert"))).toEqual(pos({ archiv: null }));
    expect(pos({ ...archiv("archiviert", "2026-10-07T08:00:00.000Z"), rueckgabeIst: null, status: "im_einsatz" })).toEqual([270]);   // nie zurückgemeldet : zwei Tage, nicht bis heute
  });

  it("nichts Erfundenes : ohne Mietvorgänge, ohne Beginn, mit Preis 0 — keine Position ; ohne Baustelle bleibt sie ohne Baustelle", () => {
    expect(kostenAusMietmaterial({}, { heute: HEUTE })).toEqual([]);
    expect(kostenAusMietmaterial({ miete: "kaputt" }, { heute: HEUTE })).toEqual([]);
    expect(kostenAusMietmaterial({ miete: [null, M({ beginn: "" }), M({ preis: 0 }), M({ id: "" })] }, { heute: HEUTE })).toEqual([]);
    expect(kostenAusMietmaterial({ miete: [M({ baustelle: "" })] }, { heute: HEUTE })[0].baustelle).toBe(null);
  });

  it("Doppelzählung : zwei Mietvorgänge sind nie « sicher doppelt » ; dieselbe Rechnung von Hand erfasst wird als « doppelt? » GEZEIGT, nicht entfernt", () => {
    const miete = [M(), M({ id: "mi-2", bezeichnung: "Stromaggregat", preis: 10 })];
    const pos = kostenAusMietmaterial({ miete }, { heute: HEUTE });
    expect(doppelVerdacht(pos)).toEqual([]);
    const hand = { id: "hand-1", kategorie: "fremdleistung", bezeichnung: "Rechnung Muster-Verleih", betrag: 1350, datum: "2026-10-20", baustelle: "BS Musterstadt", quelle: "verwaltung", eigen: false };
    const verdacht = doppelVerdacht([...pos, hand]);
    expect(verdacht.map((v) => v.typ)).toEqual(["gleicher_betrag"]);
    expect(verdacht[0].positionen.sort()).toEqual(["hand-1", "material:miete:mi-1:2026-10"]);
    expect(verdacht[0].text).toContain("doppelt?");
    expect([...pos, hand].length, "nichts wird abgeglichen oder gestrichen").toBe(3);
  });

  it("Rechte : der Statistiker bleibt AUSSERHALB der Geld-Profile des Schirms Mietmaterial — er liest den Betrag nur als Kostenposition", () => {
    expect(mieteGeldSicht("statistiker")).toBe(false);
    for (const p of ["master", "chefin", "lohn", "material", "einsatzleiter"]) expect(mieteGeldSicht(p), p).toBe(true);
  });
});

// ============================================================
describe("B · ein Monat, vier Flächen : die Miete kommt überall mit demselben Betrag an", () => {
  const OKT = { art: "monat", von: "2026-10-01", bis: "2026-10-31" };
  const deZahl = (s) => ct(String(s).replace(/[^\d,-]/g, "").replace(",", "."));
  let ohne, mit, weltOhne, weltMit, buchMit, BS;

  beforeAll(async () => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-10-26T10:00:00.000Z"));
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true); setVerlaufAkteur({ name: "Statistik Probe", rolle: "Statistiker" });
    const D = demoData();
    await sSet("app:stammdaten", D.stammdaten);
    await sSet("plan:index", D.weeks.map((w) => w.tag));
    for (const w of D.weeks) await sSet("plan:week:" + w.tag, packWeek(w));
    const weeks = []; for (const t of await planungRepository.listWeeks()) weeks.push(await planungRepository.readWeek(t, { basis: false }));
    const data = { weeks, stammdaten: D.stammdaten };
    const lq = await lohnQuellenLesen(sGet, data);
    const schirm = async () => firmenErgebnis({ data, fin: normFin(await sGet("state:finanzen", null)), fuelwk: {}, rechnreg: { rows: [] }, ist: {},
      st: await statistikDatenLaden(), quellen: await firmenQuellenLesen(), periode: "monat", anker: "2026-10-01", befund: lq.befund, lohnZaehlt: lq.lohnZaehlt });
    const material0 = (await sGet("state:material", null)) || {};
    await sSet("state:material", { ...material0, miete: [] });
    ohne = await schirm();
    weltOhne = await LESER_FUER_TEST.statistik(OKT, { jetzt: new Date() });
    BS = ohne.res.zeilen.find((z) => z.lohn > 0).baustelle;
    await sSet("state:material", { ...material0, miete: [
      M({ baustelle: BS }),                                                                              // 1 350 € im Oktober
      M({ id: "mi-kaution", baustelle: BS, preisArt: "pauschal", preis: 0, nebenkosten: [{ id: "k", art: "kaution", betrag: 900 }] }),   // nur Kaution : 0 €
      M({ id: "mi-storno", baustelle: BS, preis: 500, archiv: { art: "storniert", grund: "falsch erfasst", von: "Mona Lager", am: "2026-10-16T08:00:00.000Z" } }),
      M({ id: "mi-nov", baustelle: BS, beginn: "2026-11-02", rueckgabeGeplant: "2026-11-09", rueckgabeIst: null, status: "unterwegs" }),   // beginnt erst im November
    ] });
    await queryClient.invalidateQueries({ queryKey: ["material"] });   // wie jede Miet-Geste es tut (mieteNeuLesen) : der Schirm liest das Lager neu
    mit = await schirm();
    weltMit = await LESER_FUER_TEST.statistik(OKT, { jetzt: new Date() });
    buchMit = wirtschaftsbuch(weltMit, { spanne: OKT, jetzt: new Date() }).buch;
  });
  afterAll(() => { vi.useRealTimers(); setDemo(false); });

  it("① der Schirm Rentabilität : +1 350,00 € Kosten, auf der Zeile der Baustelle ; Erlös unverändert ; Kaution, Storno und November zählen nicht", () => {
    expect(ct(mit.res.summe.kosten) - ct(ohne.res.summe.kosten)).toBe(135000);
    expect(ct(mit.res.summe.erloes)).toBe(ct(ohne.res.summe.erloes));
    expect(ct(mit.res.summe.gewinn) - ct(ohne.res.summe.gewinn)).toBe(-135000);
    const zeile = (r) => r.res.zeilen.find((z) => z.baustelle === BS);
    expect(ct(zeile(mit).kosten) - ct(zeile(ohne).kosten)).toBe(135000);
    for (const z of mit.res.zeilen) if (z.baustelle !== BS) expect(ct(z.kosten), z.baustelle).toBe(ct(ohne.res.zeilen.find((x) => x.baustelle === z.baustelle).kosten));
  });

  it("② das GF-Cockpit : seine Posten ergeben dieselbe Summe, die Miete steht unter Material", () => {
    const p0 = kostenPostenAus(ohne.res.summe), p1 = kostenPostenAus(mit.res.summe);
    expect(p1.reduce((a, x) => a + ct(x.betrag), 0)).toBe(ct(mit.res.summe.kosten));
    const mat = (p) => ct((p.find((x) => x.key === "material") || {}).betrag);
    expect(mat(p1) - mat(p0)).toBe(135000);
  });

  it("③ das CSV : « Summe » = der Schirm, die Spalte Kosten ergibt sich aus ihren Zeilen", () => {
    const zeilen = rentabilitaetCsv(mit.res).trimEnd().split("\r\n").map((l) => l.split(";"));
    const iK = zeilen[0].indexOf("Kosten");
    const summe = zeilen[zeilen.length - 1];
    expect(summe[0]).toBe("Summe");
    expect(deZahl(summe[iK])).toBe(ct(mit.res.summe.kosten));
    const zOhne = rentabilitaetCsv(ohne.res).trimEnd().split("\r\n").map((l) => l.split(";"));
    expect(deZahl(summe[iK]) - deZahl(zOhne[zOhne.length - 1][iK])).toBe(135000);
    const bs = (zz) => zz.find((z) => z[0] === BS);
    expect(deZahl(bs(zeilen)[iK]) - deZahl(bs(zOhne)[iK])).toBe(135000);
  });

  it("④ das Wirtschaftsbuch : dieselben +1 350,00 €, und sein Kosten-Total ist das des Schirms", () => {
    expect(ct(weltMit.rent.summe.kosten) - ct(weltOhne.rent.summe.kosten)).toBe(135000);
    const zeile = (w) => w.rent.zeilen.find((z) => z.baustelle === BS);
    expect(ct(zeile(weltMit).kosten) - ct(zeile(weltOhne).kosten)).toBe(135000);
    const k = Object.fromEntries(buchMit.kennzahlen.map((x) => [x.label, x.wert]));
    expect(deZahl(k["Kosten"])).toBe(ct(weltMit.rent.summe.kosten));
    expect(ct(weltMit.rent.summe.kosten), "Buch = Schirm, am Cent").toBe(ct(mit.res.summe.kosten));
    expect(ct(zeile(weltMit).kosten)).toBe(ct(mit.res.zeilen.find((z) => z.baustelle === BS).kosten));
  });

  it("die Position ist in der Liste des Statistikers lesbar : Name, Baustelle, « aus Mietmaterial » — und nur die eine", async () => {
    const st = await statistikDatenLaden();
    const miete = st.alleKosten.filter((p) => p.quelle === "material_miete");
    expect(miete.map((p) => [p.id, p.betrag, p.baustelle])).toEqual([["material:miete:mi-1:2026-10", 1350, BS]]);
    expect(kostenPositionLabel(miete[0])).toBe("Mietmaterial: Minibagger 1,7 t (10/2026) — aus Mietmaterial [Mietmaterial]");
    expect(st.herkunftsBilanz.find((h) => h.rolle === "material").summe).toBeGreaterThanOrEqual(1350);
  });
});
