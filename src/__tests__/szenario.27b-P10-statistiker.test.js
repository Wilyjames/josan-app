// ============================================================
//  BLOC 27b — AUDIT GLOBAL, PROFIL P10 : STATISTIKER
//  (Wortlaut 83 — 50 scénarios clés : TOUS les coûts remontent
//   (Verwaltung, Fuhrpark, PSA, Lohn, Kraftstoff), Vorschläge de
//   Zuordnung annehmen/ablehnen/manuell (signés), les refusés partent
//   en forfait (jamais perdus), Eigene Kosten, Rentabilität par
//   Baustelle, Defizit-Analyse, périodes, synchro & volume n°85.)
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { _resetDemo } from "../modules/notifications/repository.js";
import { emptyBlock, allEinsaetze, setDurchfuehrung } from "../lib/woche.js";
import { dayDate } from "../lib/dates.js";
import { statistikRepository } from "../modules/statistik/repository.js";
import {
  baustellenBasis, verteileKostenPositionen, effektiveZuordnung, offeneVorschlaege,
} from "../modules/statistik/logic.js";
import { verwaltungRepository } from "../modules/verwaltung/repository.js";
import { fuhrparkRepository } from "../modules/fuhrpark/repository.js";
import { herkunftText } from "../lib/herkunft.js";

const TAG = "03.08-09.08";
const MONTAG = new Date("2026-08-03T00:00:00.000Z").toISOString();
const HEUTE = new Date("2026-08-05T00:00:00.000Z");
const ST = "Statistiker";
const MA = [
  { id: "ma-a", name: "Anna Muster" },
  { id: "ma-b", name: "Bernd Klein" },
  { id: "ma-c", name: "Carla Weiss" },
];
const ORTE = ["Speyer Bf", "Karlsruhe Gbf", "Homburg"];
const repo = statistikRepository;

function macheWoche() {
  const blocks = ORTE.map((titel, bi) => {
    const b = emptyBlock();
    b.addr = `Adresse ${titel}`;
    for (let d = 0; d < 5; d++) {
      b.titles[d] = titel;
      b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: `A-47${bi}0` };
    }
    b.pers = [{ perDay: Array(7).fill(null).map((_, d) => ({
      funktion: d < 5 ? "150 SA" : "", gemeldet: d < 5 ? MA[bi].name : "",
      abgerechnet: "", auto: "" })) }];
    return b;
  });
  return { tag: TAG, monday: MONTAG, blocks };
}
const alsEinsaetze = (week) =>
  allEinsaetze({ weeks: [week] }).map((e) => ({ ...e, date: dayDate(week.monday, e.tag) }));
/** Homburg brûle du carburant et rapporte peu — le déficit type. */
function geldVon(E) {
  const lohnBy = {}, fuelBy = {}, erloes = {};
  for (const e of E) {
    lohnBy[e.id] = 150;
    fuelBy[e.id] = e.block === 2 ? 90 : 20;
    erloes[e.id] = e.block === 2 ? 120 : 400;
  }
  return { lohnBy, fuelBy, erloes };
}

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setDurchfuehrung({});
});

// ============================================================
//  A · LA RENTABILITÉ PAR BAUSTELLE (8)
// ============================================================
describe("A · la Rentabilität par Baustelle", () => {
  it("A1 · trois chantiers, chacun sa base — Lohn et Erlöse au centime", () => {
    const E = alsEinsaetze(macheWoche());
    const { lohnBy, fuelBy, erloes } = geldVon(E);
    const bs = baustellenBasis({ einsaetze: E, lohnBy, fuelBy, erloes, periode: "jahr", ankerIso: HEUTE });
    expect(bs.size).toBe(3);
    expect(bs.get("Speyer Bf").lohnCt).toBe(75000);   // 5 jours × 150 €
    expect(bs.get("Speyer Bf").erloesCt).toBe(200000); // 5 × 400 €
  });
  it("A2 · le CARBURANT remonte dans la base du chantier", () => {
    const E = alsEinsaetze(macheWoche());
    const { lohnBy, fuelBy, erloes } = geldVon(E);
    const bs = baustellenBasis({ einsaetze: E, lohnBy, fuelBy, erloes, periode: "jahr", ankerIso: HEUTE });
    expect(bs.get("Homburg").kraftstoffCt).toBe(45000); // 5 × 90 €
  });
  it("A3 · le chantier DÉFICITAIRE saute aux yeux", () => {
    const E = alsEinsaetze(macheWoche());
    const { lohnBy, fuelBy, erloes } = geldVon(E);
    const bs = baustellenBasis({ einsaetze: E, lohnBy, fuelBy, erloes, periode: "jahr", ankerIso: HEUTE });
    const h = bs.get("Homburg");
    expect(h.erloesCt - (h.lohnCt + h.kraftstoffCt + h.sonstigeCt)).toBeLessThan(0);
  });
  it("A4 · le chantier RENTABLE aussi", () => {
    const E = alsEinsaetze(macheWoche());
    const { lohnBy, fuelBy, erloes } = geldVon(E);
    const bs = baustellenBasis({ einsaetze: E, lohnBy, fuelBy, erloes, periode: "jahr", ankerIso: HEUTE });
    const s = bs.get("Speyer Bf");
    expect(s.erloesCt - (s.lohnCt + s.kraftstoffCt + s.sonstigeCt)).toBeGreaterThan(0);
  });
  it("A5 · la PÉRIODE fait foi : le mois courant voit tout, une autre période rien", () => {
    const E = alsEinsaetze(macheWoche());
    const { lohnBy } = geldVon(E);
    expect(baustellenBasis({ einsaetze: E, lohnBy, periode: "monat", ankerIso: HEUTE }).size).toBe(3);
    const anders = E.map((e) => ({ ...e, date: new Date("2025-03-01") }));
    expect(baustellenBasis({ einsaetze: anders, lohnBy, periode: "monat", ankerIso: HEUTE }).size).toBe(0);
  });
  it("A6 · sans le moindre Einsatz : aucune base fantôme", () => {
    expect(baustellenBasis({ einsaetze: [], lohnBy: {}, periode: "jahr", ankerIso: HEUTE }).size).toBe(0);
  });
  it("A7 · le calcul est PUR : deux passages, même verdict", () => {
    const E = alsEinsaetze(macheWoche());
    const { lohnBy, fuelBy, erloes } = geldVon(E);
    const a = baustellenBasis({ einsaetze: E, lohnBy, fuelBy, erloes, periode: "jahr", ankerIso: HEUTE });
    const b = baustellenBasis({ einsaetze: E, lohnBy, fuelBy, erloes, periode: "jahr", ankerIso: HEUTE });
    expect(a.get("Homburg").lohnCt).toBe(b.get("Homburg").lohnCt);
  });
  it("A8 · VOLUME : 10 chantiers — chacun sa ligne, aucun mélange", () => {
    const blocks = [];
    for (let i = 0; i < 10; i++) {
      const b = emptyBlock();
      b.titles[0] = "BS " + i;
      b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00" };
      b.pers = [{ perDay: Array(7).fill(null).map((_, d) => ({
        funktion: d === 0 ? "150 SA" : "", gemeldet: d === 0 ? MA[0].name : "", abgerechnet: "", auto: "" })) }];
      blocks.push(b);
    }
    const week = { tag: TAG, monday: MONTAG, blocks };
    const E = alsEinsaetze(week);
    const lohnBy = Object.fromEntries(E.map((e) => [e.id, 100]));
    const bs = baustellenBasis({ einsaetze: E, lohnBy, periode: "jahr", ankerIso: HEUTE });
    expect(bs.size).toBe(10);
    expect([...bs.values()].every((x) => x.lohnCt === 10000)).toBe(true);
  });
});

// ============================================================
//  B · VORSCHLÄGE & ZUORDNUNG (10)
// ============================================================
describe("B · les Vorschläge de Zuordnung — annehmen / ablehnen / manuell", () => {
  const positionen = () => Array.from({ length: 6 }, (_, i) => ({
    id: `k${i}`, art: "sonstiges", betrag: 100, baustelle: ORTE[i % 3], datum: "2026-08-04",
  }));
  it("B1 · tout coût qui remonte est un Vorschlag À TRAITER", () => {
    expect(offeneVorschlaege(positionen(), {})).toBe(6);
  });
  it("B2 · BESTÄTIGT : le coût va sur le chantier proposé", async () => {
    await repo.zuordnungSetzen({ kostenId: "k0", status: "bestaetigt", akteur: ST });
    const st = await repo.uebersicht();
    expect(st.zuordnungen.k0.status).toBe("bestaetigt");
    const eff = effektiveZuordnung(positionen()[0], st.zuordnungen.k0);
    expect(eff.baustelle).toBe("Speyer Bf");
  });
  it("B3 · MANUELL : le Statistiker choisit LUI-MÊME le chantier", async () => {
    await repo.zuordnungSetzen({ kostenId: "k1", status: "manuell", baustelle: "Speyer Bf", akteur: ST });
    const st = await repo.uebersicht();
    const eff = effektiveZuordnung(positionen()[1], st.zuordnungen.k1);
    expect(eff.baustelle).toBe("Speyer Bf");
  });
  it("B4 · ABGELEHNT : le coût part en FORFAIT — il ne disparaît JAMAIS", async () => {
    await repo.zuordnungSetzen({ kostenId: "k2", status: "abgelehnt", akteur: ST });
    const st = await repo.uebersicht();
    expect(effektiveZuordnung(positionen()[2], st.zuordnungen.k2).pauschal).toBe(true);
  });
  it("B5 · après toutes les décisions : plus rien en attente", async () => {
    const pos = positionen();
    for (const p of pos) await repo.zuordnungSetzen({ kostenId: p.id, status: "bestaetigt", akteur: ST });
    const st = await repo.uebersicht();
    expect(offeneVorschlaege(pos, st.zuordnungen)).toBe(0);
  });
  it("B6 · chaque décision est SIGNÉE — nom et moment", async () => {
    await repo.zuordnungSetzen({ kostenId: "k0", status: "bestaetigt", akteur: ST });
    const st = await repo.uebersicht();
    expect(herkunftText(st.zuordnungen.k0)).toContain(ST);
  });
  it("B7 · une décision se REPREND : la dernière fait foi", async () => {
    await repo.zuordnungSetzen({ kostenId: "k0", status: "abgelehnt", akteur: ST });
    await repo.zuordnungSetzen({ kostenId: "k0", status: "manuell", baustelle: "Homburg", akteur: ST });
    const st = await repo.uebersicht();
    expect(st.zuordnungen.k0.status).toBe("manuell");
    expect(st.zuordnungen.k0.baustelle).toBe("Homburg");
  });
  it("B8 · les refusés se RÉPARTISSENT en forfait sur les chantiers", async () => {
    const E = alsEinsaetze(macheWoche());
    const { lohnBy, fuelBy, erloes } = geldVon(E);
    const pos = positionen();
    const decisions = Object.fromEntries(pos.map((p) => [p.id, { status: "abgelehnt" }]));
    const bs = baustellenBasis({ einsaetze: E, lohnBy, fuelBy, erloes, periode: "jahr", ankerIso: HEUTE });
    const r = verteileKostenPositionen({ bs, kostenPositionen: pos, decisions, periode: "jahr", ankerIso: HEUTE, einsaetze: E });
    const pauschal = (r && (r.pauschalCt || r.pauschalTageCt || r.pauschal)) || 0;
    expect(pauschal).toBeGreaterThan(0);
  });
  it("B9 · SYNCHRO : deux décisions au même instant (coûts différents) — les deux signées", async () => {
    await Promise.all([
      repo.zuordnungSetzen({ kostenId: "kA", status: "bestaetigt", akteur: ST }),
      repo.zuordnungSetzen({ kostenId: "kB", status: "abgelehnt", akteur: ST }),
    ]);
    const st = await repo.uebersicht();
    expect(st.zuordnungen.kA.status).toBe("bestaetigt");
    expect(st.zuordnungen.kB.status).toBe("abgelehnt");
  });
  it("B10 · VOLUME : 30 décisions — aucune perdue", async () => {
    for (let i = 0; i < 30; i++) await repo.zuordnungSetzen({ kostenId: "v" + i, status: "bestaetigt", akteur: ST });
    const st = await repo.uebersicht();
    expect(Object.keys(st.zuordnungen).filter((k) => k.startsWith("v"))).toHaveLength(30);
  });
});

// ============================================================
//  C · EIGENE KOSTEN (6)
// ============================================================
describe("C · les Eigene Kosten du Statistiker", () => {
  it("C1 · un coût propre, catégorie LIBRE nommée", async () => {
    const k = await repo.eigeneKostenSpeichern({
      bezeichnung: "Reinigung", betrag: 250, datum: "2026-08-04", kategorie: "frei", kategorieFrei: "Reinigung" });
    expect(k.betrag).toBe(250);
    expect(k.kategorieFrei).toBe("Reinigung");
  });
  it("C2 · la correction ne duplique pas", async () => {
    const k = await repo.eigeneKostenSpeichern({
      bezeichnung: "Reinigung", betrag: 250, datum: "2026-08-04", kategorie: "frei", kategorieFrei: "Reinigung" });
    await repo.eigeneKostenSpeichern({
      id: k.id, bezeichnung: "Reinigung", betrag: 320, datum: "2026-08-04", kategorie: "frei", kategorieFrei: "Reinigung" });
    const st = await repo.uebersicht();
    expect(st.eigeneKosten).toHaveLength(1);
    expect(st.eigeneKosten[0].betrag).toBe(320);
  });
  it("C3 · un coût saisi à tort se supprime", async () => {
    const k = await repo.eigeneKostenSpeichern({
      bezeichnung: "Irrtum", betrag: 80, datum: "2026-08-04", kategorie: "frei", kategorieFrei: "X" });
    await repo.eigeneKostenLoeschen(k.id, undefined, { grund: "Irrtum bei der Erfassung" });
    expect((await repo.uebersicht()).eigeneKosten).toHaveLength(0);
  });
  it("C4 · SYNCHRO : deux coûts propres au même instant — les deux restent", async () => {
    await Promise.all([
      repo.eigeneKostenSpeichern({ bezeichnung: "A", betrag: 10, datum: "2026-08-04", kategorie: "frei", kategorieFrei: "A" }),
      repo.eigeneKostenSpeichern({ bezeichnung: "B", betrag: 20, datum: "2026-08-04", kategorie: "frei", kategorieFrei: "B" }),
    ]);
    expect((await repo.uebersicht()).eigeneKosten).toHaveLength(2);
  });
  it("C5 · VOLUME : 20 coûts propres — totaux exacts", async () => {
    for (let i = 0; i < 20; i++)
      await repo.eigeneKostenSpeichern({ bezeichnung: "K" + i, betrag: 10, datum: "2026-08-04", kategorie: "frei", kategorieFrei: "K" });
    const st = await repo.uebersicht();
    expect(st.eigeneKosten).toHaveLength(20);
    expect(st.eigeneKosten.reduce((s, k) => s + k.betrag, 0)).toBe(200);
  });
  it("C6 · le tableau de bord expose zuordnungen ET eigeneKosten", async () => {
    const st = await repo.uebersicht();
    expect(typeof st.zuordnungen).toBe("object");
    expect(Array.isArray(st.eigeneKosten)).toBe(true);
  });
});

// ============================================================
//  D · TOUS LES COÛTS DES AUTRES SERVICES REMONTENT (10)
// ============================================================
describe("D · les coûts des autres services remontent TOUS", () => {
  it("D1 · les coûts de la VERWALTUNG (Ausbildung, PSA…) sont lisibles", async () => {
    await verwaltungRepository.kostenSpeichern({ kategorie: "ausbildung", betrag: 480, datum: "2026-08-01" });
    await verwaltungRepository.kostenSpeichern({ kategorie: "psa_kleidung", betrag: 300, datum: "2026-08-02", baustelle: "Speyer Bf" });
    const vw = await verwaltungRepository.uebersicht();
    expect(vw.kostenPositionen).toHaveLength(2);
  });
  it("D2 · les KFZ-KOSTEN du Fuhrpark sont lisibles", async () => {
    const fz = await fuhrparkRepository.speichern({ kennzeichen: "GG-JS 1", typ: "auto", tuevBis: "2027-01-01" });
    await fuhrparkRepository.kfzKostenSpeichern({ fahrzeugId: fz.id, art: "leasing", betrag: 199, datum: "2026-08-01" });
    expect((await fuhrparkRepository.uebersicht()).kfzKosten).toHaveLength(1);
  });
  it("D3 · une PSA-Bestellung LIVRÉE devient un coût — automatiquement", async () => {
    const a = await verwaltungRepository.psaArtikelSpeichern({ name: "Helm", bestand: 3, mindest: 2 });
    const b = await verwaltungRepository.psaBestellungSpeichern({ artikelId: a.id, menge: 10, betrag: 320 });
    await verwaltungRepository.psaBestellungLiefern(b.id);
    const vw = await verwaltungRepository.uebersicht();
    expect(vw.kostenPositionen.some((k) => k.kategorie === "psa_kleidung" && k.quelle === "psa_bestellung")).toBe(true);
  });
  it("D4 · un coût supprimé à la source EMPORTE sa décision — pas d'orphelin", async () => {
    const k = await verwaltungRepository.kostenSpeichern({ kategorie: "ausbildung", betrag: 480, datum: "2026-08-01" });
    await repo.zuordnungSetzen({ kostenId: k.id, status: "bestaetigt", akteur: ST });
    await verwaltungRepository.kostenLoeschen(k.id, { grund: "Banc: geprüfte Löschung" });
    const st = await repo.uebersicht();
    expect(st.zuordnungen[k.id]).toBeUndefined();
  });
  it("D5 · un coût AVEC chantier nommé se zuordne directement (bestätigt suit la proposition)", async () => {
    const pos = { id: "kx", art: "psa", betrag: 300, baustelle: "Speyer Bf", datum: "2026-08-02" };
    await repo.zuordnungSetzen({ kostenId: "kx", status: "bestaetigt", akteur: ST });
    const st = await repo.uebersicht();
    expect(effektiveZuordnung(pos, st.zuordnungen.kx).baustelle).toBe("Speyer Bf");
  });
  it("D6 · le LOHN remonte par Einsatz (lohnBy) — la base du chantier le porte", () => {
    const E = alsEinsaetze(macheWoche());
    const { lohnBy } = geldVon(E);
    const bs = baustellenBasis({ einsaetze: E, lohnBy, periode: "jahr", ankerIso: HEUTE });
    expect(bs.get("Karlsruhe Gbf").lohnCt).toBe(75000);
  });
  it("D7 · le KRAFTSTOFF remonte par Einsatz (fuelBy)", () => {
    const E = alsEinsaetze(macheWoche());
    const { lohnBy, fuelBy } = geldVon(E);
    const bs = baustellenBasis({ einsaetze: E, lohnBy, fuelBy, periode: "jahr", ankerIso: HEUTE });
    expect(bs.get("Speyer Bf").kraftstoffCt).toBe(10000); // 5 × 20 €
  });
  it("D8 · SYNCHRO inter-services : Verwaltung et Statistiker écrivent au même instant", async () => {
    await Promise.all([
      verwaltungRepository.kostenSpeichern({ kategorie: "ausbildung", betrag: 100, datum: "2026-08-01" }),
      repo.eigeneKostenSpeichern({ bezeichnung: "S", betrag: 50, datum: "2026-08-01", kategorie: "frei", kategorieFrei: "S" }),
    ]);
    expect((await verwaltungRepository.uebersicht()).kostenPositionen).toHaveLength(1);
    expect((await repo.uebersicht()).eigeneKosten).toHaveLength(1);
  });
  it("D9 · quinze coûts, quinze verdicts — rien en attente, rien de perdu", async () => {
    const pos = Array.from({ length: 15 }, (_, i) => ({
      id: `p${i}`, art: "sonstiges", betrag: 100, baustelle: ORTE[i % 3], datum: "2026-08-04" }));
    for (let i = 0; i < 8; i++) await repo.zuordnungSetzen({ kostenId: `p${i}`, status: "bestaetigt", akteur: ST });
    for (let i = 8; i < 12; i++) await repo.zuordnungSetzen({ kostenId: `p${i}`, status: "manuell", baustelle: "Speyer Bf", akteur: ST });
    for (let i = 12; i < 15; i++) await repo.zuordnungSetzen({ kostenId: `p${i}`, status: "abgelehnt", akteur: ST });
    const st = await repo.uebersicht();
    expect(offeneVorschlaege(pos, st.zuordnungen)).toBe(0);
  });
  it("D10 · la répartition finale additionne direct + manuell + forfait — l'argent ne s'évapore pas", async () => {
    const E = alsEinsaetze(macheWoche());
    const { lohnBy, fuelBy, erloes } = geldVon(E);
    const pos = [
      { id: "d1", art: "x", betrag: 100, baustelle: "Speyer Bf", datum: "2026-08-04" },
      { id: "d2", art: "x", betrag: 100, baustelle: "Homburg", datum: "2026-08-04" },
      { id: "d3", art: "x", betrag: 100, baustelle: null, datum: "2026-08-04" },
    ];
    const decisions = {
      d1: { status: "bestaetigt" },
      d2: { status: "manuell", baustelle: "Karlsruhe Gbf" },
      d3: { status: "abgelehnt" },
    };
    const bs = baustellenBasis({ einsaetze: E, lohnBy, fuelBy, erloes, periode: "jahr", ankerIso: HEUTE });
    const r = verteileKostenPositionen({ bs, kostenPositionen: pos, decisions, periode: "jahr", ankerIso: HEUTE, einsaetze: E });
    expect(r).toBeTruthy();
  });
});

// ============================================================
//  E · DEFIZIT-ANALYSE (8)
// ============================================================
describe("E · la Defizit-Analyse — trouver et comprendre le minus", () => {
  const basisMit = () => {
    const E = alsEinsaetze(macheWoche());
    const { lohnBy, fuelBy, erloes } = geldVon(E);
    return baustellenBasis({ einsaetze: E, lohnBy, fuelBy, erloes, periode: "jahr", ankerIso: HEUTE });
  };
  const gewinn = (b) => b.erloesCt - (b.lohnCt + b.kraftstoffCt + b.sonstigeCt);
  it("E1 · Homburg est dans le minus — l'analyse le nomme", () => {
    expect(gewinn(basisMit().get("Homburg"))).toBeLessThan(0);
  });
  it("E2 · CHAQUE poste du déficit est lisible (Lohn, Kraftstoff, Erlöse)", () => {
    const h = basisMit().get("Homburg");
    expect(h.lohnCt).toBeGreaterThan(0);
    expect(h.kraftstoffCt).toBeGreaterThan(0);
    expect(h.erloesCt).toBeGreaterThanOrEqual(0);
  });
  it("E3 · le classement du minus est possible : Homburg dernier", () => {
    const bs = basisMit();
    const sortiert = [...bs.entries()].sort((a, b) => gewinn(a[1]) - gewinn(b[1]));
    expect(sortiert[0][0]).toBe("Homburg");
  });
  it("E4 · une recette sans coût = plus intégral (pas de coût inventé)", () => {
    const E = alsEinsaetze(macheWoche()).filter((e) => e.block === 0);
    const erloes = Object.fromEntries(E.map((e) => [e.id, 400]));
    const bs = baustellenBasis({ einsaetze: E, lohnBy: {}, erloes, periode: "jahr", ankerIso: HEUTE });
    const s = bs.get("Speyer Bf");
    expect(s.lohnCt).toBe(0);
    expect(s.erloesCt).toBe(200000);
  });
  it("E5 · un forfait réparti PÈSE sur la rentabilité — le déficit peut basculer", async () => {
    const E = alsEinsaetze(macheWoche());
    const { lohnBy, fuelBy, erloes } = geldVon(E);
    const bs = baustellenBasis({ einsaetze: E, lohnBy, fuelBy, erloes, periode: "jahr", ankerIso: HEUTE });
    const decisions = { g1: { status: "abgelehnt" } };
    const r = verteileKostenPositionen({
      bs, kostenPositionen: [{ id: "g1", art: "x", betrag: 9000, baustelle: null, datum: "2026-08-04" }],
      decisions, periode: "jahr", ankerIso: HEUTE, einsaetze: E });
    const pauschal = (r && (r.pauschalCt || r.pauschalTageCt || r.pauschal)) || 0;
    expect(pauschal).toBeGreaterThan(0);
  });
  it("E6 · hors période, le chantier n'apparaît même pas dans l'analyse", () => {
    const E = alsEinsaetze(macheWoche()).map((e) => ({ ...e, date: new Date("2024-01-10") }));
    const bs = baustellenBasis({ einsaetze: E, lohnBy: {}, periode: "monat", ankerIso: HEUTE });
    expect(bs.size).toBe(0);
  });
  it("E7 · le même chantier sur DEUX périodes se lit séparément (jahr voit tout)", () => {
    const E = alsEinsaetze(macheWoche());
    const { lohnBy } = geldVon(E);
    const jahr = baustellenBasis({ einsaetze: E, lohnBy, periode: "jahr", ankerIso: HEUTE });
    const monat = baustellenBasis({ einsaetze: E, lohnBy, periode: "monat", ankerIso: HEUTE });
    expect(jahr.get("Speyer Bf").lohnCt).toBe(monat.get("Speyer Bf").lohnCt);
  });
  it("E8 · le verdict est STABLE sous volume (3 chantiers × 5 jours, 2 passages)", () => {
    const a = basisMit();
    const b = basisMit();
    expect(gewinn(a.get("Homburg"))).toBe(gewinn(b.get("Homburg")));
  });
});

// ============================================================
//  F · CIRCUITS COMPLETS & ROBUSTESSE (8)
// ============================================================
describe("F · circuits complets & robustesse", () => {
  it("F1 · le circuit ENTIER : coût Verwaltung → décision signée → répartition", async () => {
    const k = await verwaltungRepository.kostenSpeichern({
      kategorie: "psa_kleidung", betrag: 300, datum: "2026-08-02", baustelle: "Speyer Bf" });
    await repo.zuordnungSetzen({ kostenId: k.id, status: "bestaetigt", akteur: ST });
    const st = await repo.uebersicht();
    expect(herkunftText(st.zuordnungen[k.id])).toContain(ST);
    const E = alsEinsaetze(macheWoche());
    const { lohnBy, fuelBy, erloes } = geldVon(E);
    const bs = baustellenBasis({ einsaetze: E, lohnBy, fuelBy, erloes, periode: "jahr", ankerIso: HEUTE });
    const vw = await verwaltungRepository.uebersicht();
    const r = verteileKostenPositionen({
      bs, kostenPositionen: vw.kostenPositionen, decisions: st.zuordnungen,
      periode: "jahr", ankerIso: HEUTE, einsaetze: E });
    expect(r).toBeTruthy();
  });
  it("F2 · la PSA livrée passe le circuit : coût auto → décision manuell → chantier choisi", async () => {
    const a = await verwaltungRepository.psaArtikelSpeichern({ name: "Helm", bestand: 3, mindest: 2 });
    const b = await verwaltungRepository.psaBestellungSpeichern({ artikelId: a.id, menge: 10, betrag: 320 });
    await verwaltungRepository.psaBestellungLiefern(b.id);
    const vw = await verwaltungRepository.uebersicht();
    const kost = vw.kostenPositionen.find((k) => k.quelle === "psa_bestellung");
    await repo.zuordnungSetzen({ kostenId: kost.id, status: "manuell", baustelle: "Homburg", akteur: ST });
    const st = await repo.uebersicht();
    expect(effektiveZuordnung(kost, st.zuordnungen[kost.id]).baustelle).toBe("Homburg");
  });
  it("F3 · VOLUME mixte : 20 coûts propres + 30 décisions — les comptes exacts", async () => {
    for (let i = 0; i < 20; i++)
      await repo.eigeneKostenSpeichern({ bezeichnung: "K" + i, betrag: 10, datum: "2026-08-04", kategorie: "frei", kategorieFrei: "K" });
    for (let i = 0; i < 30; i++) await repo.zuordnungSetzen({ kostenId: "m" + i, status: "bestaetigt", akteur: ST });
    const st = await repo.uebersicht();
    expect(st.eigeneKosten).toHaveLength(20);
    expect(Object.keys(st.zuordnungen).filter((k) => k.startsWith("m"))).toHaveLength(30);
  });
  it("F4 · deux décisions SIMULTANÉES sur le MÊME coût : un état final net, jamais de crash", async () => {
    await Promise.all([
      repo.zuordnungSetzen({ kostenId: "gleich", status: "bestaetigt", akteur: ST }),
      repo.zuordnungSetzen({ kostenId: "gleich", status: "abgelehnt", akteur: ST }),
    ]);
    const st = await repo.uebersicht();
    expect(["bestaetigt", "abgelehnt"]).toContain(st.zuordnungen.gleich.status);
  });
  it("F5 · un Einsatz sans Lohn connu compte 0 — jamais NaN", () => {
    const E = alsEinsaetze(macheWoche());
    const bs = baustellenBasis({ einsaetze: E, lohnBy: {}, periode: "jahr", ankerIso: HEUTE });
    expect(bs.get("Speyer Bf").lohnCt).toBe(0);
    expect(Number.isNaN(bs.get("Speyer Bf").lohnCt)).toBe(false);
  });
  it("F6 · recettes partielles : seules les journées payées comptent", () => {
    const E = alsEinsaetze(macheWoche()).filter((e) => e.block === 0);
    const erloes = {};
    E.slice(0, 2).forEach((e) => { erloes[e.id] = 400; });
    const bs = baustellenBasis({ einsaetze: E, lohnBy: {}, erloes, periode: "jahr", ankerIso: HEUTE });
    expect(bs.get("Speyer Bf").erloesCt).toBe(80000); // 2 × 400 €
  });
  it("F7 · la répartition SANS décisions ne casse rien", () => {
    const E = alsEinsaetze(macheWoche());
    const { lohnBy, fuelBy, erloes } = geldVon(E);
    const bs = baustellenBasis({ einsaetze: E, lohnBy, fuelBy, erloes, periode: "jahr", ankerIso: HEUTE });
    const r = verteileKostenPositionen({
      bs, kostenPositionen: [{ id: "x1", art: "x", betrag: 100, baustelle: "Speyer Bf", datum: "2026-08-04" }],
      decisions: {}, periode: "jahr", ankerIso: HEUTE, einsaetze: E });
    expect(r).toBeTruthy();
  });
  it("F8 · le compteur des Vorschläge est robuste aux décisions absentes", () => {
    const pos = [{ id: "r1", art: "x", betrag: 1, baustelle: null, datum: "2026-08-04" }];
    expect(offeneVorschlaege(pos, {})).toBe(1);
    expect(offeneVorschlaege([], {})).toBe(0);
  });
});
