// ============================================================
//  V2 · lot G3 de l'AUDIT-16 — les consommateurs V1 lus en parallèle (clé concept:v2_parallel_1218, AUS ; concept 16.7).
//  Disposition : V1 (wochePruefen, déjà dans lauf) contre V2 sur la même semaine. Deckung, Ziele, fiches : V1 seulement si
//  un hôte le dépose ; sinon « nicht gelesen ». Jamais stundenKette ni bedarfsprognose dans le graphe (paie).
//  À jouer en UTC ET en Europe/Berlin. Données inventées (_echtWelt.js).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { echtStand, PERSONEN } from "./_echtWelt.js";
import { _laufLeeren, lauf } from "../echt.js";
import { v2Lage } from "../lage.js";
import { v2WerkzeugeSetzen, _werkzeugeLeeren } from "../werkzeugTor.js";
import { alsProfil } from "./_rechte.js";
import { V2_PARALLEL, parallelAn, PARALLEL, v1ParallelSetzen, _parallelLeeren, offenePosten, dispositionParallel, v2Parallel, NICHT_GELESEN } from "../parallel.js";

const HEUTE = "2026-12-15";
const AN = { [V2_PARALLEL]: "an" };
const karte = (k) => schalterLeserSetzen(() => k);
const V1 = { gelesen: true, posten: 3, luecken: 1, fehlen: 2, zeilen: [] };
alsProfil("chefin");
beforeEach(() => { _laufLeeren(); _parallelLeeren(); karte({}); _werkzeugeLeeren(); });
afterEach(() => { schalterLeserSetzen(null); _werkzeugeLeeren(); _parallelLeeren(); });
const ohne = (o, k) => { const { [k]: _weg, ...rest } = o; return rest; };   // eslint-disable-line no-unused-vars

describe("G3 · clé et registre", () => {
  it("concept:v2_parallel_1218, AUS par défaut ; fiche présente", () => {
    expect(V2_PARALLEL).toBe("concept:v2_parallel_1218");
    expect(parallelAn()).toBe(false);
    expect(fs.existsSync(path.resolve(process.cwd(), "docs/schalter/concept-v2-parallel-1218.md"))).toBe(true);
  });
  it("quatre consommateurs : Disposition, Deckung, Ziele, fiches ; Projekte hors lot (manuel), la paie jamais", () => {
    expect(PARALLEL.map((p) => p.id)).toEqual(["disposition", "deckung", "ziele", "fichen"]);
    expect(() => v1ParallelSetzen("projekte", { wert: 1 })).toThrow(/unbekannt/);
    expect(() => v1ParallelSetzen("lohn", { wert: 1 })).toThrow(/unbekannt/);
  });
});

describe("G3 · AUS et branchement dans v2Lage", () => {
  it("AUS : pas de champ `parallel`, et la Lage AN est celle d'AUS plus ce champ", () => {
    const s = echtStand();
    const aus = v2Lage(s, { heute: HEUTE });
    expect(aus).not.toHaveProperty("parallel");
    karte(AN); _laufLeeren();
    const an = v2Lage(s, { heute: HEUTE });
    expect(an.parallel.verbraucher.map((v) => v.id)).toEqual(["disposition", "deckung", "ziele", "fichen"]);
    expect(JSON.stringify(ohne(an, "parallel"))).toBe(JSON.stringify(aus));
  });
});

describe("G3 · Disposition (la seule valeur V1 déjà dans le calcul commun)", () => {
  it("V1 lu (wochePruefen injecté) : V1 et V2 sur la même semaine, gleicheBasis vrai, la limite dite", () => {
    v2WerkzeugeSetzen({ wochePruefen: () => V1 });
    karte(AN);
    const s = echtStand();
    const d = v2Lage(s, { heute: HEUTE }).parallel.verbraucher[0];
    const l = lauf(s, { heute: HEUTE });
    expect(d.v1).toMatchObject({ gelesen: true, wert: 3, basis: { von: l.von, bis: l.bis } });
    expect(d.v2).toMatchObject({ gelesen: true, wert: offenePosten(l).summe, basis: { von: l.von, bis: l.bis } });
    expect(d.gleicheBasis).toBe(true);
    expect(d.unterschiede).toEqual([]);
    expect(d.warum).toMatch(/Machbarkeit nicht/);
  });
  it("V1 non lu (aucun wochePruefen) : « nicht gelesen », jamais 0 ; pas de comparaison de base", () => {
    karte(AN);
    const d = v2Lage(echtStand(), { heute: HEUTE }).parallel.verbraucher[0];
    expect(d.v1).toMatchObject({ gelesen: false, wert: null, text: NICHT_GELESEN });
    expect(d.gleicheBasis).toBeNull();
    expect(d.unterschiede).toBeNull();
  });
  it("les postes ouverts : comptés par fonction sur la semaine montrée seulement ; un second rôle ne compte pas", () => {
    const l = { von: "2026-12-14", bis: "2026-12-20", woche: new Set(["w1"]), a: { eingabe: {
      bedarfe: [{ engagementId: "w1", posten: [{ funktion: "SIPO", anzahl: 2 }, { funktion: "SAKRA", anzahl: 1 }] }, { engagementId: "aussen", posten: [{ funktion: "SIPO", anzahl: 5 }] }],
      zuteilungen: [{ engagementId: "w1", rolle: "SIPO" }, { engagementId: "w1", rolle: "SAKRA", zweitfunktion: true }],
    } } };
    expect(offenePosten(l)).toEqual({ summe: 2, jeFunktion: { SAKRA: 1, SIPO: 1 } });
    expect(dispositionParallel({ ...l, v1: { gelesen: true, posten: 4 } }).v1.wert).toBe(4);
    expect(dispositionParallel({ ...l, v1: { gelesen: false, posten: 4 } }).v1).toMatchObject({ gelesen: false, wert: null });   // un V1 non lu ne compte pas, même avec un nombre
  });
});

describe("G3 · Deckung, Ziele, fiches : V1 seulement si un hôte le dépose", () => {
  it("par défaut : V1 « nicht gelesen », V2 mesuré, et la Lage le dit", () => {
    karte(AN);
    const p = v2Lage(echtStand(), { heute: HEUTE }).parallel;
    for (const v of p.verbraucher.slice(1)) {
      expect(v.v1.gelesen, v.id).toBe(false);
      expect(v.v1.text).toBe(NICHT_GELESEN);
      expect(v.v2.gelesen, v.id).toBe(true);
    }
    expect(p.hinweis).toMatch(/Kein Host/);
  });
  it("un hôte dépose la valeur V1 qu'il a calculée : elle est rendue telle quelle, avec sa base ; une autre fenêtre est signalée", () => {
    karte(AN);
    const s = echtStand();
    const l = lauf(s, { heute: HEUTE });
    v1ParallelSetzen("deckung", { wert: 53, basis: { von: l.von, bis: l.bis }, text: "53 Personentage fehlen rechnerisch" });
    v1ParallelSetzen("ziele", { wert: 80.8, basis: { von: "2026-12-07", bis: "2026-12-15" }, text: "80,8 % ohne Verlust" });
    const p = v2Lage(s, { heute: HEUTE }).parallel;
    const d = p.verbraucher.find((v) => v.id === "deckung"), z = p.verbraucher.find((v) => v.id === "ziele");
    expect(d.v1).toMatchObject({ gelesen: true, wert: 53, text: "53 Personentage fehlen rechnerisch" });
    expect(d.gleicheBasis).toBe(true);
    expect(z.gleicheBasis).toBe(false);
    expect(z.unterschiede).toEqual(["Zeitraum"]);
    expect(p.hinweis).toBeNull();
  });
  it("une valeur V1 non numérique n'est pas lue (« nicht gelesen », pas de 0)", () => {
    v1ParallelSetzen("fichen", { wert: "viele" });
    const f = v2Parallel({ von: "a", bis: "b" }, { schichten: 1, bereit: 1, zuBestaetigen: 0, nichtMoeglich: 0 }).verbraucher[3];
    expect(f.v1.gelesen).toBe(false);
  });
});

describe("G3 · garde-fous", () => {
  it("aucun nom ni identifiant de personne, aucun montant dans `parallel`", () => {
    v2WerkzeugeSetzen({ wochePruefen: () => V1 });
    karte(AN);
    const j = JSON.stringify(v2Lage(echtStand(), { heute: HEUTE }).parallel);
    for (const [name, id] of PERSONEN) { expect(j).not.toContain(name); expect(j).not.toContain(`"${id}"`); }
    expect(j).not.toMatch(/€|EUR|betrag|kosten/i);
  });
  it("parallel.js n'importe que la carte des clés : ni stundenKette, ni bedarfsprognose, ni woche.js, ni paie", () => {
    const src = fs.readFileSync(path.resolve(process.cwd(), "src/modules/v2/anschluss/parallel.js"), "utf8");
    const imports = [...src.matchAll(/^\s*import\s+(?:[^;"']*?from\s*)?["']([^"']+)["']/gm)].map((m) => m[1]);
    expect(imports).toEqual(["../../../lib/schalterKarte.js"]);
    expect(src).not.toMatch(/\bimport\s*\(/);
  });
});
