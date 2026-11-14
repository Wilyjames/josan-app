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
// ============================================================
import { describe, it, expect, afterAll } from "vitest";
import { lohnEntscheidSetzen } from "../../../lib/lohnEntscheide1111.js";
import { LOHN_SCHALTER_1114 } from "../../../lib/lohnSchalter1114.js";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { nachweisMonat, kategorienAusDaten } from "../nachweis.js";
import { nachweisVorlageDaten } from "../nachweisVorlage.js";
import { allEinsaetze } from "../../../lib/woche.js";
import { dayDate } from "../../../lib/dates.js";
import { unpackWeek } from "../../../lib/woche.js";
import { verschmelzen } from "../../../lib/lohnsaetze.js";
import { konditionenAnwenden } from "../konditionen.js";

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

function rechnen() {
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

// ③ Le TOTAL d'avant : recalculé dans le banc, interrupteur sur AUS (voir describe).

describe("G1 · les lignes du Nachweis s'additionnent au total (VT2609)", () => {
  // P1 P22 (train 41) : la correction G1 est derrière lohn:nachweis_eigene_zeilen_1114 (AUS) ; ce banc la joue AN.
  // Sur AUS, les bancs du gel (nachweis.test.js, r33, n224…) tiennent la rechnung d'avant, inchangée.
  // ③ : le total d'AVANT est recalculé ici même, interrupteur sur AUS (la rechnung du gel), au lieu d'un relevé figé.
  lohnEntscheidSetzen(LOHN_SCHALTER_1114.nachweisEigeneZeilen, false);
  const vorher = rechnen();
  lohnEntscheidSetzen(LOHN_SCHALTER_1114.nachweisEigeneZeilen, true);
  const faelle = rechnen();
  afterAll(() => lohnEntscheidSetzen(LOHN_SCHALTER_1114.nachweisEigeneZeilen, null));

  it("la monde porte des Nachweise, dont des mois à absence payée", () => {
    expect(faelle.length).toBeGreaterThan(20);
    expect(faelle.filter((f) => Object.values(f.n.lohnkosten.kategorien).some((k) => k.bezahlt && k.summe > 0)).length).toBeGreaterThan(2);
  });

  it("① Grundlohn + Funktionen + Kategorien (bezahlt) + Zuschläge = Lohnkosten-Std. + Zulagen, au centime", () => {
    const falsch = [];
    for (const { monat, name, n } of faelle) {
      const L = n.lohnkosten;
      const zeilen = cent(L.grundlohn.summe)
        + Object.values(L.funktionen).reduce((s, x) => s + cent(x.summe), 0)
        + Object.values(L.kategorien).reduce((s, x) => s + (x.bezahlt ? cent(x.summe) : 0), 0)
        + Object.values(L.zuschlaege).reduce((s, x) => s + cent(x.summe), 0);
      if (zeilen !== cent(L.stdUndZulagen)) falsch.push(`${monat} ${name}: Zeilen ${zeilen / 100} ≠ ${L.stdUndZulagen}`);
    }
    expect(falsch).toEqual([]);
  });

  it("② la ligne Grundlohn ne porte pas les heures d'absence", () => {
    const falsch = [];
    for (const { monat, name, n } of faelle) {
      const L = n.lohnkosten;
      const einsatzStd = Math.round(n.zeilen.filter((z) => z.art === "einsatz").reduce((s, z) => s + z.std, 0) * 100) / 100;
      if (Math.abs(L.grundlohn.stunden - einsatzStd) > 0.005) falsch.push(`${monat} ${name}: Grundlohn ${L.grundlohn.stunden} h ≠ Einsätze ${einsatzStd} h`);
    }
    expect(falsch).toEqual([]);
  });

  it("③ le total ne bouge pas : AN = AUS au centime, pour chaque Nachweis", () => {
    const falsch = [];
    for (const v of vorher) {
      const f = faelle.find((x) => x.monat === v.monat && x.name === v.name);
      if (!f || cent(f.n.lohnkosten.stdUndZulagen) !== cent(v.n.lohnkosten.stdUndZulagen)) falsch.push(`${v.monat} ${v.name}: AUS ${v.n.lohnkosten.stdUndZulagen} ≠ AN ${f && f.n.lohnkosten.stdUndZulagen}`);
    }
    expect(vorher.length).toBe(faelle.length);
    expect(falsch).toEqual([]);
  });

  it("④ AUS : la ligne Grundlohn porte TOUTES les heures payées, comme au gel", () => {
    expect(vorher.some((v) => Object.values(v.n.lohnkosten.kategorien).some((k) => k.bezahlt && k.stunden > 0)
      && v.n.lohnkosten.grundlohn.stunden > v.n.zeilen.filter((z) => z.art === "einsatz").reduce((s, z) => s + z.std, 0) + 0.005)).toBe(true);
  });
  it("⑤ gabarit (papier) : sous AN, chaque catégorie payée imprime SON euro ; sous AUS, « im Grundlohn » comme au gel", () => {
    const pruefen = (faelleX, an) => {
      const falsch = [];
      for (const { monat, name, n } of faelleX) {
        const d = nachweisVorlageDaten(n);
        const lz = (d && d.lohnkosten && d.lohnkosten.zeilen) || [];
        for (const [id, k] of Object.entries(n.lohnkosten.kategorien)) {
          if (!(k && k.bezahlt && k.summe)) continue;
          const zeile = lz.find((z) => z && Object.prototype.hasOwnProperty.call(z, "imGrundlohn") && +z.total === +k.stunden && (an ? z.summe === k.summe : z.summe === null));
          if (!zeile || zeile.imGrundlohn === an) falsch.push(`${monat} ${name} ${id}`);
        }
      }
      return falsch;
    };
    expect(faelle.some((f) => f.n.lohnkosten.eigeneZeilen === true)).toBe(true);
    expect(vorher.some((f) => "eigeneZeilen" in f.n.lohnkosten)).toBe(false);
    expect(pruefen(faelle, true)).toEqual([]);
    expect(pruefen(vorher, false)).toEqual([]);
  });
});
