// ============================================================
//  Z1 · HF2 · CONTRE-AUDIT Q1, CHANTIER ① « SOLL DESCENDU » (13.12.2026) — PARTIEL #5, #25, #55, #56, #58 et Mission 195,
//  sous la même clé zwilling:q1_konzept_1213 (AUS par défaut).
//   ① clé AUS : chaque fonction rend ce qu'elle rendait (Soll général copié sur 5-7, aucun rang 2 objet, aucun budget).
//   ② #25/#58 · rang 4 : le Soll général DESCENDU à chaque maillon (95 % → 97 % confirmées : l'exemple du concept).
//   ③ #56 · rang 2 : le contrat — le Versandtermin du LN (ln_mail_einstellungen) fixe le Soll du maillon 5.
//   ④ #55 / 195 · chaque appelant reçoit les rangs 2 et 3 (Leitstand, modèle premium, Mein Regelkreis, Regler).
//   ⑤ #5 · l'objectif de chaque profil = sa part de l'objectif général (perte permise en heures) ; conditions et Teamleiter.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import * as K from "./hotfix-kette-1213.welt.js";

const LS = "zwilling:leitstand_voll_1213";
const Q1 = "zwilling:q1_konzept_1213";
vi.setConfig({ testTimeout: 180000 });

async function lade(karte = {}) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

const E = (sid, iso, projekt, stunden = 8) => ({ e: { id: `e-${sid}`, name: `Person ${sid}` }, sid, iso, stunden, geplant: true, projekt, baustelle: projekt });
// semaine du lundi 07.12.2026 : deux projets, 4 Schichten chacun
const EINSAETZE = [
  E("a1", "2026-12-07", "Projekt A"), E("a2", "2026-12-08", "Projekt A"), E("a3", "2026-12-09", "Projekt A"), E("a4", "2026-12-10", "Projekt A"),
  E("b1", "2026-12-07", "Projekt B"), E("b2", "2026-12-08", "Projekt B"), E("b3", "2026-12-09", "Projekt B"), E("b4", "2026-12-10", "Projekt B"),
];
const PROJEKTE = [{ id: "pA", titel: "Projekt A", baustellen: [K.BAUSTELLEN.A] }, { id: "pB", titel: "Projekt B", baustellen: [K.BAUSTELLEN.B] }];
const VERSAND = [
  { projekt_key: "*", aktiv: true, plan: { rhythmus: "woechentlich", wochentag: 1 } },
  { projekt_key: "pA", aktiv: true, plan: {} },                      // A : le Zeitplan de « * » (lundi, semaine précédente)
  { projekt_key: "pB", aktiv: false, plan: { rhythmus: "taeglich" } }, // B : versand non actif → pas de Termin au contrat
];
const GESAMT = (wert) => [{ ziel: "gesamt", wert, einheit: "anteil", art: "ersetzt", stand: "2026-12-01" }];
const kette = (wirksam, gemessen = 5) => ({ luecke: 0, glieder: [1, 2, 3, 4, 5, 6, 7].map((nr, i) => ({ nr, profil: { 1: "projektmanager", 2: "einsatzleiter", 3: "einsatzleiter", 4: "einsatzleiter", 5: "lnb", 6: "lohn", 7: "projektmanager" }[nr],
  gemessen: i < gemessen, wirksam: wirksam[i] ?? null, verlust: i > 0 && wirksam[i] != null ? Math.max(0, wirksam[i - 1] - wirksam[i]) : 0 })) });

describe("① clé AUS : rien ne change", () => {
  for (const wert of [undefined, "aus", "AN"]) {
    it(`clé ${wert === undefined ? "absente" : `« ${wert} »`} : Soll général copié sur 5-7, rang 2 objet ignoré, aucun budget, aucune option`, async () => {
      await lade({ [LS]: "an", ...(wert === undefined ? {} : { [Q1]: wert }) });
      const { sollJeGliederVoll, profilSollAusGesamt } = await import("../leitstand/kette.js");
      const { q1SollOptionen } = await import("../q1Konzept/rechnen.js");
      const s = sollJeGliederVoll(GESAMT(0.9), {}, { vertrag: { 5: { wert: 0.5, stand: "2026-12-10" } } });
      expect([2, 3, 4].map((n) => s[n].quelle)).toEqual(["start", "start", "start"]);
      expect([5, 6, 7].map((n) => [s[n].quelle, s[n].wert])).toEqual([["gesamt", 0.9], ["gesamt", 0.9], ["gesamt", 0.9]]);
      expect(sollJeGliederVoll([], {}, { vertrag: { 5: 0.8 } })[5]).toMatchObject({ quelle: "vertrag", wert: 0.8 });   // la forme d'hier marche toujours
      const p = profilSollAusGesamt(kette([100, 100, 95, 90, 85]), s, [{ key: "unterkunft", profil: "unterkunft", gemessen: true, stunden: 0 }]);
      for (const o of Object.values(p)) { expect(o.budget_h).toBeUndefined(); expect(o.soll_quelle).toBeUndefined(); }
      expect(p.unterkunft).toBeUndefined();
      expect(q1SollOptionen({ weeks: K.wochen(), projekte: PROJEKTE, lnVersand: VERSAND }, "2026-12-13", EINSAETZE)).toEqual({});
    });
  }
});

describe("② #25 / #58 · rang 4 : le Soll général descendu à chaque maillon", () => {
  it("95 % au bout → 100 % planifiées, 97 % confirmées, 97 % effectuées, 95 % prouvées (l'exemple du concept) ; 90 % → 94 % confirmées", async () => {
    await lade({ [Q1]: "an" });
    const { gesamtAbgeleitet } = await import("../q1Konzept/q1Konzept.js");
    const { STARTWERTE } = await import("../stundenKette.js");
    expect(gesamtAbgeleitet(0.95, STARTWERTE)).toEqual({ 2: 1, 3: 0.97, 4: 0.97, 5: 0.95, 6: 0.95, 7: 0.95 });
    expect(gesamtAbgeleitet(0.9, STARTWERTE)).toEqual({ 2: 1, 3: 0.94, 4: 0.94, 5: 0.9, 6: 0.9, 7: 0.9 });
    expect(gesamtAbgeleitet(0.99, STARTWERTE)[3]).toBe(0.994);
    for (const g of [0.5, 0.8, 0.95, 1]) { const d = gesamtAbgeleitet(g, STARTWERTE); for (const n of [3, 4, 5, 6, 7]) expect(d[n]).toBeLessThanOrEqual(d[n - 1]); expect(d[7]).toBe(g); }
    expect(gesamtAbgeleitet(null, STARTWERTE)).toBeNull();
    expect(gesamtAbgeleitet(1.5, STARTWERTE)).toBeNull();
  });
  it("sollJeGliederVoll : les maillons 2-7 viennent du Soll général (rang 4) ; Leitung (1), contrat (2), échéances (3) priment", async () => {
    await lade({ [LS]: "an", [Q1]: "an" });
    const { sollJeGliederVoll } = await import("../leitstand/kette.js");
    const s = sollJeGliederVoll(GESAMT(0.9), {});
    expect([2, 3, 4, 5, 6, 7].map((n) => [s[n].quelle, s[n].rang, s[n].wert])).toEqual([["gesamt", 4, 1], ["gesamt", 4, 0.94], ["gesamt", 4, 0.94], ["gesamt", 4, 0.9], ["gesamt", 4, 0.9], ["gesamt", 4, 0.9]]);
    const l = sollJeGliederVoll([...GESAMT(0.9), { ziel: "glied:3", wert: 0.99, einheit: "anteil", art: "ersetzt" }], {}, { fristen: { 4: { wert: 0.5, stand: "2026-12-10" } } });
    expect(l[3]).toMatchObject({ quelle: "leitung", wert: 0.99 });
    expect(l[4]).toMatchObject({ quelle: "fristen", rang: 3 });
    expect(sollJeGliederVoll([], {})[3]).toMatchObject({ quelle: "start", wert: 0.97 });   // sans Soll général : la valeur de départ
  });
});

describe("②b chaîne cumulative (avec la décision Z1 sur le goulot) : un maillon ne doit jamais plus que celui d'avant", () => {
  it("clé AN : chaque Soll plafonné par le précédent (gedeckelt) ; clé AUS : rien", async () => {
    await lade({ [LS]: "an", [Q1]: "an" });
    const { sollJeGliederVoll } = await import("../leitstand/kette.js");
    const s = sollJeGliederVoll(GESAMT(0.9), {}, { vertrag: { 5: { wert: 0, stand: "2026-12-13" } } });
    expect(s[5]).toMatchObject({ quelle: "vertrag", wert: 0 });
    expect(s[6]).toMatchObject({ quelle: "gesamt", wert: 0, gedeckelt: 5 });
    expect(s[7]).toMatchObject({ wert: 0, gedeckelt: 6 });
    expect(s[4].gedeckelt).toBeUndefined();
    for (const n of [3, 4, 5, 6, 7]) expect(s[n].wert).toBeLessThanOrEqual(s[n - 1].wert);
    await lade({ [LS]: "an" });
    const { sollJeGliederVoll: aus } = await import("../leitstand/kette.js");
    const a = aus([{ ziel: "glied:3", wert: 0.5, einheit: "anteil", art: "ersetzt" }], {});
    expect(a[4]).toMatchObject({ quelle: "start", wert: 0.97 });   // hier : pas de plafond
    expect(a[4].gedeckelt).toBeUndefined();
  });
});

describe("③ #56 · rang 2 : le Versandtermin du LN", () => {
  it("le jour du Termin : hebdo lundi (semaine précédente), mercredi, quotidien (veille), manuel / pause → aucun", async () => {
    await lade({ [Q1]: "an" });
    const { versandTermin } = await import("../q1Konzept/q1Konzept.js");
    expect(versandTermin("2026-12-09", {})).toBe("2026-12-14");
    expect(versandTermin("2026-12-13", { wochentag: 3 })).toBe("2026-12-16");
    expect(versandTermin("2026-12-09", { rhythmus: "taeglich", periode: "vortag" })).toBe("2026-12-10");
    expect(versandTermin("2026-12-09", { rhythmus: "taeglich" })).toBe("2026-12-14");
    expect(versandTermin("2026-12-09", { rhythmus: "manuell" })).toBeNull();
    expect(versandTermin("2026-12-09", { pausiert: true })).toBeNull();
  });
  it("vertragSoll : la part des heures dont le Termin est passé ; un projet non actif garde la Frist ; rien sans aucun Termin", async () => {
    await lade({ [Q1]: "an" });
    const { vertragSoll, planLeser } = await import("../q1Konzept/q1Konzept.js");
    const planVon = planLeser(VERSAND, PROJEKTE);
    expect(planVon(EINSAETZE[0])).toMatchObject({ rhythmus: "woechentlich", wochentag: 1 });
    expect(planVon(EINSAETZE[4])).toBeNull();
    // le 14.12 : Termin de A passé (32 h) ; B suit ln_3t (vendredi 11 + 3 jours ouvrés = 16.12) → pas encore
    expect(vertragSoll(EINSAETZE, "2026-12-14", planVon)).toEqual({ 5: { wert: 0.5, stand: "2026-12-14", faellig_h: 32, geplant_h: 64, vertrag_h: 32 } });
    expect(vertragSoll(EINSAETZE, "2026-12-16", planVon)[5].wert).toBe(1);
    expect(vertragSoll(EINSAETZE, "2026-12-13", planVon)[5].wert).toBe(0);
    expect(vertragSoll(EINSAETZE, "2026-12-14", () => null)).toEqual({});
    expect(planLeser([], PROJEKTE)).toBeNull();
    expect(planLeser([{ projekt_key: "*", aktiv: true, plan: {} }], PROJEKTE)).toBeNull();   // « * » seul : aucun projet actif
  });
  it("sollJeGliederVoll : le contrat (rang 2) passe devant les échéances (rang 3) et le Soll général (rang 4)", async () => {
    await lade({ [LS]: "an", [Q1]: "an" });
    const { sollJeGliederVoll } = await import("../leitstand/kette.js");
    const s = sollJeGliederVoll(GESAMT(0.9), {}, { vertrag: { 5: { wert: 0.5, stand: "2026-12-14" } }, fristen: { 5: { wert: 0.25, stand: "2026-12-14" } } });
    expect(s[5]).toMatchObject({ quelle: "vertrag", rang: 2, wert: 0.5, stand: "2026-12-14" });
    expect(s[4]).toMatchObject({ quelle: "gesamt", rang: 4 });
  });
});

describe("④ #55 / Mission 195 · chaque appelant reçoit les rangs 2 et 3", () => {
  it("q1SollOptionen sur les semaines lues (sans Schichten fournies) : fristen 3/4/5 et vertrag 5", async () => {
    await lade({ [LS]: "an", [Q1]: "an" });
    const { q1SollOptionen } = await import("../q1Konzept/rechnen.js");
    const o = q1SollOptionen({ weeks: K.wochen(), projekte: PROJEKTE, lnVersand: VERSAND, stand: K.JETZT }, "2026-12-13");
    expect(Object.keys(o.fristen).sort()).toEqual(["3", "4", "5"]);
    expect(o.vertrag[5].vertrag_h).toBeGreaterThan(0);
    expect(o.vertrag[5].vertrag_h).toBeLessThan(o.vertrag[5].geplant_h);   // seul le projet A a un Termin
    expect(q1SollOptionen({ weeks: K.wochen(), projekte: PROJEKTE }, "2026-12-13").vertrag).toEqual({});   // pas de lecture : pas de rang 2
  });
  it("le modèle premium du Leitstand : maillon 5 du contrat, maillons 3-4 des échéances", async () => {
    await lade({ [LS]: "an", [Q1]: "an" });
    const { leitstandRechnen } = await import("../leitstandPremium/modell.js");
    const daten = { weeks: K.wochen(), lnState: {}, istState: {}, projekte: PROJEKTE, soll: { soll: GESAMT(0.9), darf_regeln: true }, historie: { zeilen: [] }, fristen: [], quellen: {}, stand: K.JETZT, lnVersand: VERSAND };
    const m = leitstandRechnen(daten, [], "2026-12-13");
    expect(m.soll[5].quelle).toBe("vertrag");
    expect(m.soll[3].quelle).toBe("fristen");
    expect(m.soll[2]).toMatchObject({ quelle: "gesamt", wert: 1 });
  });
  it("les trois écrans du Regler et Mein Regelkreis passent les options (lecture du code : un seul calcul, q1SollOptionen)", async () => {
    const fs = await import("node:fs");
    const path = await import("node:path");
    const dir = path.resolve(__dirname, "..");
    for (const f of ["leitstand/ReglerVoll.jsx", "reglerPremium/GliederPremium.jsx", "leitstand/ProfilZieleVoll.jsx"]) {
      const s = fs.readFileSync(path.join(dir, f), "utf8");
      expect(s, f).toMatch(/sollJeGliederVoll\([^;]*q1SollOptionen\(/);
    }
  });
});

describe("⑤ #5 · l'objectif de chaque profil est sa part de l'objectif général", () => {
  it("perte permise en heures, descendue du Soll de la chaîne : Einsatzleitung 30 h, LN-Management 20 h sur 1000 h", async () => {
    await lade({ [LS]: "an", [Q1]: "an" });
    const { verlustBudget } = await import("../q1Konzept/q1Konzept.js");
    const { sollJeGliederVoll, profilSollAusGesamt } = await import("../leitstand/kette.js");
    const s = sollJeGliederVoll(GESAMT(0.95), {});
    expect(verlustBudget(s, 1000)).toEqual({ 2: 0, 3: 30, 4: 0, 5: 20, 6: 0, 7: 0 });
    expect(verlustBudget(s, null)).toEqual({});
    const p = profilSollAusGesamt(kette([1000, 1000, 960, 950, 900]), s, [
      { key: "unterkunft", profil: "unterkunft", gemessen: true, stunden: 0 }, { key: "system", profil: "master", gemessen: false, stunden: null },
    ]);
    expect(p.einsatzleiter).toMatchObject({ budget_h: 30, soll_quelle: "gesamt", verlust_h: 50 });
    expect(p.lnb).toMatchObject({ budget_h: 20, verlust_h: 50 });
    expect(p.unterkunft).toMatchObject({ budget_h: 0, blockiert_soll_h: 0, blockiert_h: 0, soll_quelle: "gesamt", gewicht: 0 });
    expect(p.master).toBeUndefined();                                   // non mesurée : aucun objectif inventé
  });
  it("le Teamleiter : ses faits qui portent une Schicht remontent en heures bloquées (jamais un forfait)", async () => {
    await lade({ [LS]: "an", [Q1]: "an" });
    const { organisationBedingung } = await import("../q1Konzept/rechnen.js");
    const { profilSollAusGesamt, sollJeGliederVoll } = await import("../leitstand/kette.js");
    const faelle = [
      { id: "k1", regel: "kette_schritt_wartet", sid: "a1" }, { id: "t1", regel: "aufgabe_blockiert" },   // sans Schicht : compté, 0 h
      { id: "x", regel: "ln_fehlt", sid: "a2" },
    ];
    const o = organisationBedingung(faelle, EINSAETZE);
    expect(o).toMatchObject({ profil: "teamleiter", faelle: 2, stunden: 8 });
    const p = profilSollAusGesamt(kette([100, 100, 100, 100, 100]), sollJeGliederVoll([], {}), [o]);
    expect(p.teamleiter).toMatchObject({ blockiert_h: 8, budget_h: 0, gewicht: 1 });
  });
  it("Mein Regelkreis montre la perte permise ; clé AUS : rien", async () => {
    await lade({ [LS]: "an", [Q1]: "an" });
    const { ProfilZieleVollAnsicht } = await import("../leitstand/ProfilZieleVoll.jsx");
    const { profilZieleVoll } = await import("../leitstand/ziele.js");
    const rr = profilZieleVoll("einsatzleiter", { gelesen: true, aufgaben: [] }, { heute: "2026-12-10", einsaetze: [], gewicht: { soll_h: 970, ist_h: 950, verlust_h: 50, gewicht: 0.5, glieder: [2, 3, 4], budget_h: 30 } });
    const html = r(h(ProfilZieleVollAnsicht, { drole: "einsatzleiter", r: rr, porten: {} }));
    expect(html).toContain('data-anker="zwilling.regelkreis.budget"');
    expect(html).toContain("Erlaubter Verlust aus dem Gesamtziel");
    const ohne = { ...rr, gewicht: { ...rr.gewicht } }; delete ohne.gewicht.budget_h;
    expect(r(h(ProfilZieleVollAnsicht, { drole: "einsatzleiter", r: ohne, porten: {} }))).not.toContain("zwilling.regelkreis.budget");
  });
});

describe("⑥ #61 · chaque Soll dit son origine, sa date et ce qui est atteignable", () => {
  it("clé AN : « seit TT.MM.JJJJ » pour un Soll réglé ou dérivé d'un réglage ; Startwert / Verlauf dits sans date ; AUS : rien", async () => {
    await lade({ [Q1]: "an" });
    const { sollDatumText } = await import("../q1Konzept/q1Konzept.js");
    const { sollJeGliederVoll } = await import("../leitstand/kette.js");
    const soll = sollJeGliederVoll([{ ziel: "glied:3", wert: 0.9, einheit: "anteil", art: "ersetzt", stand: "2026-12-01T09:00:00Z" }], {}, {});
    expect(sollDatumText(soll[3])).toBe("seit 01.12.2026");
    expect(sollDatumText(soll[2])).toBe("Startwert, ohne Datum");
    expect(sollDatumText({ quelle: "historie", wert: 0.9 })).toBe("heute aus dem Verlauf berechnet");
    const { gliederZiele } = await import("../reglerPremium/modellVoll.js");
    expect(typeof gliederZiele).toBe("function");
    await lade({});
    const Q = await import("../q1Konzept/q1Konzept.js");
    expect(Q.sollDatumText(soll[3])).toBe("");
  });

  it("les deux onglets « Glieder » montrent la date à côté de l'origine (clé AN seulement)", async () => {
    const fs = await import("node:fs");
    const path = await import("node:path");
    expect(fs.readFileSync(path.resolve(__dirname, "../leitstand/ReglerVoll.jsx"), "utf8")).toMatch(/t === "Soll" && sollDatumText\(s\)/);
    expect(fs.readFileSync(path.resolve(__dirname, "../reglerPremium/GliederPremium.jsx"), "utf8")).toMatch(/g\.quelle && sollDatumText\(g\)/);
  });
});
