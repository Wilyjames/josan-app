// ============================================================
//  Z1 · lot F2B (13.12.2026) — calculs et écrans (sans serveur).
//   ① les objectifs restés sans source : chaque mesure F2B (fait, « nicht gemessen » si non lue, jamais un montant, jamais
//      un nom, jamais la santé) ; l'index des fiches est à jour avec docs/schalter
//   ② la cinquième boucle (prévision contre Ist, facteur, Soll proposé) et les effets croisés mesurés
//   ③ le simulateur commun : envoi au serveur (nombres seuls), fusion du résultat serveur, repli ; Machbarkeit et
//      « Einstellung testen » dans la même forme
//   ④ les écrans : la carte de la cinquième boucle (états vide, échec, plein), le tableau côte à côte ; AUS : l'onglet Regler
//      d'hier (pas de data-breit)
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { leererTag } from "../../../../lib/woche.js";
import { QUELLEN_F2B, QUELLE_ZIELE_F2B } from "../quellenF2b.js";
import { profilZieleVoll, OHNE_QUELLE } from "../ziele.js";
import { lernenMonat, querwirkung, prognoseKorrigiert } from "../lernen.js";
import { serverEingaben, simulierenGemeinsam, simulieren, SIM_ARTEN } from "../simulator.js";
import { ketteVoll } from "../kette.js";
import { fichenIndex } from "../../../../../scripts/zwilling-fichen-index.mjs";

const HEUTE = "2026-12-14";
const K = (aufgaben) => ({ gelesen: true, aufgaben, stumm: [] });
function woche() {
  const tage = Array.from({ length: 7 }, (_, i) => ({ ...leererTag(`sid-${i}`) }));
  tage[0].uhrzeit = "06:00-14:00"; tage[1].uhrzeit = "06:00-14:00";
  const pers = [["Person A (erfunden)", "150"], ["Person B (erfunden)", "100"]].map(([n, f], i) => ({ perDay: { 0: { gemeldet: n, funktion: f, auto: i === 0 ? "x" : "" }, 1: { gemeldet: n, funktion: f } } }));
  return { tag: "KW51-erfunden", monday: "2026-12-14", blocks: [{ titles: ["Baustelle A", "Baustelle A", "", "", "", "", ""], days: tage, pers }] };
}
const PROJEKT = {
  id: "p1", titel: "Projekt Erfunden", baustellen: ["Baustelle A"], nachtragModell: true, zeitraum: { von: "2026-12-07", bis: "2026-12-31" },
  lose: [{ id: "l1", positionen: [{ nr: "01.01.0010", einheit: "h", kurztext: "[h] Einsatz Sicherungsaufsicht", mengeLV: 100 }], abrufe: [] }],
};

describe("① les objectifs restés sans source", () => {
  it("chaque objectif a sa source ; l'AU reste seule sans mesure (santé)", () => {
    expect(Object.keys(QUELLE_ZIELE_F2B).sort()).toEqual(["fahrgemeinschaft:fahrt_person", "fuhrpark:schaden", "master:diagnose", "master:schalter_fiche",
      "material:miete", "projektmanager:ausser_lv", "statistiker:wirtschaft", "unterkunft:anpassung", "unterkunft:leer"]);
    expect(Object.keys(OHNE_QUELLE)).toEqual(["lohn:au_3t"]);
    for (const f of Object.values(QUELLEN_F2B)) expect(f(undefined, { heute: HEUTE })).toBeNull();   // non lue : jamais « erreicht »
  });
  it("Diagnose : une erreur répétée sur deux jours", () => {
    const m = QUELLEN_F2B.diagnose([{ tag: "2026-12-10", ziel: "rpc:x", sqlstate: "42501", n: 2 }, { tag: "2026-12-12", ziel: "rpc:x", sqlstate: "42501", n: 1 }, { tag: "2026-12-12", ziel: "rpc:y", sqlstate: "22023", n: 9 }]);
    expect(m.faelle).toHaveLength(1);
    expect(m.faelle[0]).toMatchObject({ id: "diagnose:rpc:x|42501", seit: "2026-12-10" });
  });
  it("Schalter : allumé sans fiche, fiche sans retour ; l'index suit docs/schalter", () => {
    const m = QUELLEN_F2B.schalter_fiche({ readFrom: { "a:mit_1213": "an", "b:ohne_1213": "an", "c:rueck_1213": "an", "d:aus_1213": "aus" }, index: { keys: { "a:mit_1213": true, "c:rueck_1213": false } } });
    expect(m.faelle.map((f) => f.id)).toEqual(["schalter:b:ohne_1213", "schalter:c:rueck_1213"]);
    expect(m.faelle[1].text).toMatch(/ohne Rückweg/);
    const idx = JSON.parse(fs.readFileSync("src/modules/zwillingRegler/leitstand/fichenIndex.json", "utf8"));
    expect(idx).toEqual(fichenIndex());
    expect(idx.keys["zwilling:fristen_wirken_1213"]).toBe(true);
  });
  it("außerhalb des LV : heures du plan d'une fonction sans position, sauf Nachtrag ouvert", () => {
    const v = ketteVoll([woche()], { projekte: [PROJEKT], vorschau: true });
    const m = QUELLEN_F2B.ausser_lv({ projekte: [PROJEKT], nachtraege: [] }, { einsaetze: v.einsaetze });
    expect(m.faelle).toHaveLength(1);
    const h100 = v.einsaetze.filter((x) => String(x.e.funktion).startsWith("100")).reduce((t, x) => t + x.stunden, 0);
    expect(h100).toBeGreaterThan(0);
    expect(m.faelle[0]).toMatchObject({ id: "ausserlv:p1:100", stunden: Math.round(h100 * 10) / 10 });
    expect(QUELLEN_F2B.ausser_lv({ projekte: [PROJEKT], nachtraege: [{ projektId: "p1", status: "eingereicht" }] }, { einsaetze: v.einsaetze }).faelle).toHaveLength(0);
    expect(QUELLEN_F2B.ausser_lv({ projekte: [{ id: "p2" }], nachtraege: [] }, { einsaetze: v.einsaetze })).toBeNull();   // aucun projet du modèle
  });
  it("Schaden : les Pannen non traitées ; aucun montant, aucune santé", () => {
    const r1 = profilZieleVoll("fuhrpark", K([]), { heute: HEUTE, quellen: { schaden: { ereignisse: [
      { id: "e1", typ: "panne", panneStatus: "gemeldet", schadenArt: "unfall", meldungAm: "2026-12-01" }, { id: "e2", typ: "panne", panneStatus: "erledigt" }, { id: "e3", typ: "tuev" }] } } });
    const z = r1.ziele.find((x) => x.id === "schaden");
    expect(z).toMatchObject({ stand: "abweichung", spaet: 1 });
    expect(z.vorbehalt).toMatch(/Gesundheitsdaten/);
  });
  it("Unterkunft leer : une maison qui coûte sans personne — sans montant", () => {
    const m = QUELLEN_F2B.uk_leer({ unterkuenfte: [{ id: "u1", name: "Haus Erfunden", kostenMonat: 900, betten: 4, belegungen: [] }], zuordnungen: [], vertraege: [] }, { heute: HEUTE });
    expect(m.faelle).toEqual([{ id: "uk-leer:u1", text: "Haus Erfunden: bezahlt, aber leer" }]);
    expect(JSON.stringify(m)).not.toMatch(/900/);
  });
  it("Unterkunft angepasst : lu sur la colonne 🏠 du plan (forme)", () => {
    const m = QUELLEN_F2B.uk_anpassung({ weeks: [woche()], unterkuenfte: [] }, { heute: HEUTE });
    expect(Array.isArray(m.faelle)).toBe(true);
    for (const f of m.faelle) expect(JSON.stringify(f)).not.toMatch(/Person [AB]/);
  });
  it("Wirtschaft : une Baustelle active sans projet", () => {
    const w = woche(); w.blocks[0].titles = ["Baustelle Z", "Baustelle Z", "", "", "", "", ""];
    const v = ketteVoll([w], { projekte: [PROJEKT], vorschau: true });
    expect(QUELLEN_F2B.wirtschaft({ projekte: [PROJEKT] }, { einsaetze: v.einsaetze, heute: HEUTE }).faelle.map((f) => f.id)).toEqual(["wirtschaft:baustelle z"]);
    const v2 = ketteVoll([woche()], { projekte: [PROJEKT], vorschau: true });
    expect(QUELLEN_F2B.wirtschaft({ projekte: [PROJEKT] }, { einsaetze: v2.einsaetze, heute: HEUTE }).faelle).toHaveLength(0);
  });
  it("Miete : retour en retard", () => {
    const m = QUELLEN_F2B.miete({ miete: [{ id: "m1", baustelle: "Baustelle A", rueckgabeGeplant: "2026-12-10", status: "im_einsatz" }, { id: "m2", rueckgabeGeplant: "2026-12-30" }] }, { heute: HEUTE });
    expect(m.faelle.map((f) => f.id)).toEqual(["miete:m1"]);
  });
  it("Fahrt je Person : sans FG confirmée et sans « mit Auto » ; aucun nom", () => {
    const v = ketteVoll([woche()], { projekte: [], vorschau: true });
    const fg = [{ status: "Bestätigt", datum: "2026-12-15", baustelle: "Baustelle A", fahrer: { name: "Person B (erfunden)" }, mitfahrer: [] }];
    const m = QUELLEN_F2B.fahrt_person({ fahrgemeinschaften: fg }, { einsaetze: v.einsaetze, heute: HEUTE });
    // Person A : lundi « mit Auto » (rien), mardi sans voiture ni FG (1) ; Person B : lundi sans (1), mardi FG confirmée (rien)
    expect(m.faelle.map((f) => f.tag).sort()).toEqual(["2026-12-14", "2026-12-15"]);
    expect(JSON.stringify(m)).not.toMatch(/Person [AB]/);
  });
});

describe("② la cinquième boucle et les effets croisés", () => {
  const P = [], I = [];
  for (const [m, p, i] of [["2026-11-16", 100, 110], ["2026-11-23", 100, 90], ["2026-11-30", 100, 120], ["2026-12-07", 100, 100]]) {
    P.push({ montag: m, glied: 1, stunden: p }, { montag: m, glied: 2, stunden: p });
    I.push({ montag: m, glied: 1, stunden: i }, { montag: m, glied: 2, stunden: i * 0.9 }, { montag: m, glied: 7, stunden: i * 0.7 });
  }
  it("biais, erreur, facteur borné, Soll proposé ; rien sans semaine close", () => {
    const l = lernenMonat({ prognose: P, ist: I, montag_heute: "2026-12-14" });
    expect(l.wochen).toHaveLength(4);
    const g1 = l.glieder.find((g) => g.nr === 1);
    expect(g1.bias).toBeCloseTo(0.05, 3);
    expect(g1.fehler).toBeCloseTo(0.1, 3);
    expect(g1.faktor).toBeCloseTo(1.05, 3);
    expect(l.glieder.find((g) => g.nr === 3).faktor).toBeNull();
    expect(l.sollVorschlag).toBeCloseTo(0.7, 3);
    expect(prognoseKorrigiert(200, g1)).toBe(210);
    expect(lernenMonat({ prognose: P, ist: I, montag_heute: "2026-11-16" }).wochen).toHaveLength(0);
    expect(lernenMonat(null).gelesen).toBe(false);
  });
  it("effets croisés : taux mesurés vers l'aval seulement ; sans historique : rien", () => {
    const q = querwirkung({ 2: [0.9, 0.9], 3: [0.81, 0.72], 5: [0.45, 0.45] }, 2);
    expect(q[3]).toBeCloseTo(0.85, 3);
    expect(q[5]).toBeCloseTo(0.5, 3);
    expect(q[4]).toBeUndefined();
    expect(querwirkung({}, 3)).toEqual({});
  });
});

describe("③ le simulateur commun", () => {
  // HF3 (arbitrage Z1, 13.12) : le serveur F2B ne calcule plus que « plan » ; ausfall_personal, ablauf_ausfall et
  // fahrgemeinschaft sont les sortes de Q6 (simulierenQ6) : rien ne part au serveur F2B pour elles.
  const ergebnis = simulieren("plan_baustelle", { baustelle: "Baustelle A" }, { week: woche() });
  it("ce qui part au serveur : des nombres, aucun nom ; les sortes de Q6 : rien", () => {
    const e = serverEingaben("plan_baustelle", { baustelle: "Baustelle A" }, ergebnis);
    expect(e.baustelle).toBe("Baustelle A");
    expect(e.zeilen.length).toBeGreaterThan(0);
    expect(JSON.stringify(e)).not.toMatch(/Person/);
    for (const a of ["ausfall_personal", "ablauf_ausfall", "fahrgemeinschaft"]) expect(serverEingaben(a, { funktion: "150", anzahl: 1 }, ergebnis), a).toBeNull();
  });
  it("le serveur ajoute les profils ; muet : le calcul d'ici, marqué ; les sortes de Q6 n'appellent pas le serveur F2B", async () => {
    const vorschau = vi.fn(async (art) => ({ art, zeilen: [], profile: { je_profil: { einsatzleiter: 3 }, zeilen: 3 } }));
    const a = await simulierenGemeinsam("plan_baustelle", { baustelle: "Baustelle A" }, { week: woche() }, vorschau);
    expect(vorschau).toHaveBeenCalledWith("plan", expect.any(Object));
    expect(a).toMatchObject({ server: true, profile: { zeilen: 3 } });
    const b = await simulierenGemeinsam("plan_baustelle", { baustelle: "Baustelle A" }, { week: woche() }, async () => ({ fehler: true, code: "55000" }));
    expect(b.serverFehler).toBe("55000");
    expect(b.zeilen.length).toBeGreaterThan(0);
    vorschau.mockClear();
    const p = await simulierenGemeinsam("ausfall_personal", { funktion: "150", anzahl: 1 }, { week: woche() }, vorschau);
    expect(vorschau).not.toHaveBeenCalled();
    expect(p).toEqual(simulieren("ausfall_personal", { funktion: "150", anzahl: 1 }, { week: woche() }));
    const c = await simulierenGemeinsam("ablauf_ausfall", { funktionId: "qm" }, {}, vorschau);
    expect(c).toMatchObject({ fehler: "nicht_gelesen" });
    expect(vorschau).not.toHaveBeenCalled();
  });
  // HF3 (arbitrage Z1) : « Einstellung testen » = le moteur de Q6 (zwilling_hebel_rejeu) seul ; plus de rejeu local ici.
  it("Machbarkeit et Einstellung testen : même entrée, repli honnête", async () => {
    expect(SIM_ARTEN.map((x) => x.key)).toEqual(expect.arrayContaining(["machbarkeit"]));
    expect(SIM_ARTEN.map((x) => x.key)).not.toContain("einstellung");
    expect(simulieren("machbarkeit", {}, { week: woche() })).toMatchObject({ fehler: "plan_fehlt" });
    const m = simulieren("machbarkeit", {}, { week: woche(), weeks: [woche()], machbarkeit: { sd: { mitarbeiter: [] } } });
    expect(m.fehler).toBeUndefined();
    expect(m.zeilen.map((z) => z.key)).toEqual(["posten", "luecken"]);
    expect(simulieren("einstellung", { entwurf: { art: "frist" } }, {})).toMatchObject({ fehler: "unbekannt" });
    expect(await simulierenGemeinsam("einstellung", { element: "ln_3t", wert: 2 }, {}, null)).toMatchObject({ fehler: "aus" });   // clé Q6 éteinte
  });
});

describe("④ les écrans", () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
  it("la carte de la cinquième boucle : vide, échec, pleine", async () => {
    const { LernenKarte, VergleichTabelle } = await import("../ReglerF2b.jsx");
    expect(r(h(LernenKarte, { lernen: null }))).toContain("Wird gelesen");
    expect(r(h(LernenKarte, { lernen: { fehler: true, code: "55000" } }))).toContain("ausgeschaltet");
    const l = lernenMonat({ prognose: [{ montag: "2026-12-07", glied: 2, stunden: 100 }, { montag: "2026-11-30", glied: 2, stunden: 100 }],
      ist: [{ montag: "2026-12-07", glied: 2, stunden: 90 }, { montag: "2026-11-30", glied: 2, stunden: 95 }, { montag: "2026-12-07", glied: 1, stunden: 100 }, { montag: "2026-12-07", glied: 7, stunden: 60 }, { montag: "2026-11-30", glied: 1, stunden: 100 }, { montag: "2026-11-30", glied: 7, stunden: 70 }], montag_heute: "2026-12-14" });
    const voll = r(h(LernenKarte, { lernen: l, darf: true, onSoll: () => {} }));
    expect(voll).toContain("Neues Gesamt-Soll");
    expect(voll).toContain('data-geste="lernen-soll"');
    expect(voll).not.toMatch(/data-geste="lernen-soll"[^>]*disabled/);
    expect(r(h(LernenKarte, { lernen: l, darf: false, onSoll: () => {} }))).toMatch(/data-geste="lernen-soll"[^>]*disabled=""/);
    const t = r(h(VergleichTabelle, { erg: [{ key: "x", label: "Geplant", heute: 10, a: 8, b: 9, besser: "b" }] }));
    expect(t).toContain('data-ton="gut"');
    expect(t).toContain('data-ton="schlecht"');
  });
});
