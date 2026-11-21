// ============================================================
//  R3.4 · ÉCRAN-BEFUND G1 (28.10.2026) — LES LIGNES DU NACHWEIS S'ADDITIONNENT
//  AU TOTAL.
//
//  Mesuré par l'Écran-Tester sur Staging (lohn › Lohn › Nachweis, Andrei,
//  octobre, écran ET PDF) : la ligne « Grundlohn 30,9 h » contenait déjà 8 h
//  d'Urlaub, et « Urlaub 355,20 € » s'imprimait EN PLUS. Somme des lignes
//  1 740,36 € ≠ « Lohnkosten » 1 385,16 €. Le total était juste ; les lignes
//  comptaient deux fois l'absence payée.
//
//  Ce banc, sur la monde VT2609 (LAUF 4, 120 MA, Stammdaten et Einsätze de la
//  fenêtre 23.11–13.12.26), à laquelle il AJOUTE des absences approuvées pour
//  quelques personnes (Urlaub, Krank, Schulung : DONNÉES INVENTÉES, la monde
//  n'en porte aucune approuvée), exige pour chaque Mitarbeiter et chaque mois :
//   ① Grundlohn + lignes de Funktion + lignes de catégorie PAYÉES + majorations
//     = « Lohnkosten-Std. + Zulagen », au centime ;
//   ② la ligne Grundlohn ne porte que les heures des Einsätze — une heure
//     d'Urlaub/Krank/UP n'apparaît que sur sa ligne ;
//   ③ le TOTAL ne bouge pas : il vaut, au centime, ce qu'il valait avant la
//     correction (relevé figé ci-dessous, calculé sur le code d'avant).
//  ROUGE SANS LA CORRECTION (① et ②), VERT AVEC.
//
//  R4 (nuit 21.11.2026, M8.planung, réécriture du n°33 fix/r34-lohn-g1@057e346d68 sur 726322de76) — MESURE : la
//  correction de G1 est DÉJÀ dans la prod, sous la clé existante `lohn:nachweis_eigene_zeilen_1114` (P1 P22,
//  nachweis.js l.412, l.510–513, l.635 ; fiche docs/schalter/lohn-nachweis-eigene-zeilen-1114.md), AUS. Ce banc la
//  juge donc sous CETTE clé : AUS = la prod (les lignes comptent deux fois l'absence payée, figé) ; AN = ① ② verts ;
//  ③ réécrit : le total AN vaut, au centime, le total AUS de la même prod (le relevé figé de l'ancienne tête est
//  périmé : 82 commits de la prod ont fait évoluer nachweis.js depuis). Aucune clé neuve, aucun changement d'app.
//  Les messages d'échec ne portent ni nom ni montant (#index seulement).
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { nachweisMonat, kategorienAusDaten } from "../nachweis.js";
import { allEinsaetze } from "../../../lib/woche.js";
import { dayDate } from "../../../lib/dates.js";
import { unpackWeek } from "../../../lib/woche.js";
import { verschmelzen } from "../../../lib/lohnsaetze.js";
import { konditionenAnwenden } from "../konditionen.js";
import { lohnEntscheidSetzen } from "../../../lib/lohnEntscheide1111.js";

const CLE = "lohn:nachweis_eigene_zeilen_1114";

const SCHNAPPSCHUSS = path.resolve(process.cwd(), "docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-12-16.json");
const MONATE = ["2026-11", "2026-12"];
const cent = (x) => Math.round((+x || 0) * 100);

function welt() {
  const mem = JSON.parse(fs.readFileSync(SCHNAPPSCHUSS, "utf8")).zustand.mem;
  const g = (k) => (typeof mem[k] === "string" ? JSON.parse(mem[k]) : mem[k]);
  // Comme l'app au démarrage : le blob + `state:lohnsaetze` (taux, Zuschläge),
  // et les Konditionen datées appliquées au moteur.
  const sd = verschmelzen(g("app:stammdaten"), g("state:lohnsaetze"));
  konditionenAnwenden(g("state:lohnkonditionen") || []);
  const weeks = (g("plan:index") || []).map((tag) => unpackWeek({ ...g("plan:week:" + tag), tag }));
  const einsaetze = allEinsaetze({ weeks }).map((e) => ({ ...e, date: dayDate(e.monday, e.tag) })).filter((e) => e.date);
  const namen = [...new Set(einsaetze.map((e) => e.name))].filter((n) => sd.mitarbeiter.some((m) => m.name === n)).sort();
  // DONNÉES INVENTÉES : trois absences approuvées sur des Werktage des deux mois.
  const antraege = [
    { id: "g1-u", name: namen[0], typ: "urlaub", von: "2026-11-25", bis: "2026-11-25", status: "genehmigt" },
    { id: "g1-k", name: namen[1], typ: "krank", von: "2026-12-02", bis: "2026-12-03", status: "genehmigt" },
    { id: "g1-u2", name: namen[2], typ: "urlaub", von: "2026-12-09", bis: "2026-12-10", status: "genehmigt" },
  ];
  const ma3 = sd.mitarbeiter.find((m) => m.name === namen[3]);
  const schulungen = ma3 ? [{ mitarbeiterId: ma3.id, von: "2026-12-01", bis: "2026-12-01", stundenProTag: 8 }] : [];
  return { sd, einsaetze, namen, antraege, schulungen };
}

function rechnen(an) {
  lohnEntscheidSetzen(CLE, an);
  const { sd, einsaetze, namen, antraege, schulungen } = welt();
  const aus = [];
  for (const monat of MONATE) for (const name of namen) {
    const ma = sd.mitarbeiter.find((m) => m.name === name);
    const kategorien = kategorienAusDaten({ monat, ma, antraege, schulungen,
      feiertage: (sd.zuschlaege && sd.zuschlaege.feiertage) || [], einsaetze, sd });
    const n = nachweisMonat({ monat, name, sd, einsaetze, kategorien, ist: {} });
    if (!n || !n.lohnkosten) continue;
    aus.push({ monat, name, n, katStd: kategorien.reduce((s, k) => s + (+k.stunden || 0), 0) });
  }
  return aus;
}


describe("G1 · les lignes du Nachweis s'additionnent au total (VT2609)", () => {
  const aus = rechnen(false);
  const faelle = rechnen(true);
  lohnEntscheidSetzen(CLE, false);
  const zeilenFalsch = (liste) => liste.filter(({ n }) => { const L = n.lohnkosten;
    return cent(L.grundlohn.summe) + Object.values(L.funktionen).reduce((s, x) => s + cent(x.summe), 0)
      + Object.values(L.kategorien).reduce((s, x) => s + (x.bezahlt ? cent(x.summe) : 0), 0)
      + Object.values(L.zuschlaege).reduce((s, x) => s + cent(x.summe), 0) !== cent(L.stdUndZulagen); }).length;

  it("TÉMOIN AUS (la prod, clé absente) : les lignes ne s'additionnent pas au total pour les mois à absence payée — figé", () => {
    expect(aus.length).toBe(faelle.length);
    expect(zeilenFalsch(aus)).toBeGreaterThan(0);
  });

  it("la monde porte des Nachweise, dont des mois à absence payée", () => {
    expect(faelle.length).toBeGreaterThan(20);
    expect(faelle.filter((f) => Object.values(f.n.lohnkosten.kategorien).some((k) => k.bezahlt && k.summe > 0)).length).toBeGreaterThan(2);
  });

  it("① Grundlohn + Funktionen + Kategorien (bezahlt) + Zuschläge = Lohnkosten-Std. + Zulagen, au centime", () => {
    const falsch = [];
    for (const [i, { monat, n }] of faelle.entries()) {
      const L = n.lohnkosten;
      const zeilen = cent(L.grundlohn.summe)
        + Object.values(L.funktionen).reduce((s, x) => s + cent(x.summe), 0)
        + Object.values(L.kategorien).reduce((s, x) => s + (x.bezahlt ? cent(x.summe) : 0), 0)
        + Object.values(L.zuschlaege).reduce((s, x) => s + cent(x.summe), 0);
      if (zeilen !== cent(L.stdUndZulagen)) falsch.push(`${monat} #${i}`);
    }
    expect(falsch).toEqual([]);
  });

  it("② la ligne Grundlohn ne porte pas les heures d'absence", () => {
    const falsch = [];
    for (const [i, { monat, n }] of faelle.entries()) {
      const L = n.lohnkosten;
      const einsatzStd = Math.round(n.zeilen.filter((z) => z.art === "einsatz").reduce((s, z) => s + z.std, 0) * 100) / 100;
      if (Math.abs(L.grundlohn.stunden - einsatzStd) > 0.005) falsch.push(`${monat} #${i}`);
    }
    expect(falsch).toEqual([]);
  });

  it("③ le total ne bouge pas : clé AN = clé AUS (la prod), au centime, pour chaque Mitarbeiter et chaque mois", () => {
    const falsch = [];
    faelle.forEach((f, i) => { const a = aus[i];
      if (!a || a.monat !== f.monat || a.name !== f.name || cent(a.n.lohnkosten.stdUndZulagen) !== cent(f.n.lohnkosten.stdUndZulagen)) falsch.push(`${f.monat} #${i}`); });
    expect(falsch).toEqual([]);
  });
});
