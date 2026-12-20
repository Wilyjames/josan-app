// ============================================================
//  c3 · concept 16 l.1271 — Ziele et fiches d'alerte au registre des consommateurs de la Lage (concept:v2_lage_verbraucher_1220).
//  · clé AUS (absente, « aus », « AN », « true », …) : v2Lage = l'objet d'hier, sans champ `verbraucher` ; VERBRAUCHER = 4 entrées ;
//    la preuve est CALCULÉE ICI : le résultat AN moins le champ ajouté est profondément égal au résultat AUS ;
//  · clé AN : les 4 anciens tels quels + Ziele et Warnkarten ; état « gelesen » seulement avec parallel AN et comptes lus ;
//  · rien d'écrit, aucun nom, aucun montant, la Steuerung « nicht gelesen ». Données INVENTÉES (_echtWelt.js).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { echtStand } from "./_echtWelt.js";
import { _laufLeeren } from "../echt.js";
import { v2Lage, VERBRAUCHER } from "../lage.js";
import { _werkzeugeLeeren } from "../werkzeugTor.js";
import { _parallelLeeren, V2_PARALLEL } from "../parallel.js";
import { alsProfil } from "./_rechte.js";
import { V2_LAGE_VERBRAUCHER, lageVerbraucherAn, NEUE_VERBRAUCHER, verbraucherListe, NICHT_GELESEN } from "../lageVerbraucher.js";

const HEUTE = "2026-12-15";
const karte = (k) => schalterLeserSetzen(() => k);
const AUS_WERTE = [undefined, "aus", "AN", "true", "", "ein", "1"];
alsProfil("chefin");
beforeEach(() => { _laufLeeren(); _parallelLeeren(); _werkzeugeLeeren(); karte({}); });
afterEach(() => { schalterLeserSetzen(null); _werkzeugeLeeren(); _parallelLeeren(); });
const ohne = (o, k) => { const { [k]: _weg, ...rest } = o; return rest; };   // eslint-disable-line no-unused-vars
const lage = (k) => { karte(k); _laufLeeren(); return v2Lage(echtStand(), { heute: HEUTE }); };

describe("la clé", () => {
  it("concept:v2_lage_verbraucher_1220 : seulement « an » ; fiche présente", () => {
    expect(V2_LAGE_VERBRAUCHER).toBe("concept:v2_lage_verbraucher_1220");
    for (const w of AUS_WERTE) { karte({ [V2_LAGE_VERBRAUCHER]: w }); expect(lageVerbraucherAn()).toBe(false); }
    karte({ [V2_LAGE_VERBRAUCHER]: "an" }); expect(lageVerbraucherAn()).toBe(true);
    expect(fs.existsSync(path.resolve(process.cwd(), "docs/schalter/concept-v2-lage-verbraucher-1220.md"))).toBe(true);
  });
});

describe("clé AUS : identique à l'octet", () => {
  it("VERBRAUCHER garde ses quatre entrées ; v2Lage n'a pas de champ verbraucher, quelle que soit la valeur de la clé", () => {
    expect(VERBRAUCHER.map((v) => v.id)).toEqual(["bildschirme", "mein_zwilling", "josan", "selbst"]);
    for (const w of AUS_WERTE) expect("verbraucher" in lage({ [V2_LAGE_VERBRAUCHER]: w })).toBe(false);
  });
  it("le résultat AN moins le champ ajouté est profondément égal au résultat AUS (référence calculée ici)", () => {
    const aus = JSON.stringify(lage({}));
    const an = lage({ [V2_LAGE_VERBRAUCHER]: "an" });
    expect(Object.keys(an).filter((k) => !(k in JSON.parse(aus)))).toEqual(["verbraucher"]);
    expect(JSON.stringify(ohne(an, "verbraucher"))).toBe(aus);
  });
  it("même avec parallel AN : AN moins le champ = AUS", () => {
    const aus = JSON.stringify(lage({ [V2_PARALLEL]: "an" }));
    const an = lage({ [V2_PARALLEL]: "an", [V2_LAGE_VERBRAUCHER]: "an" });
    expect(JSON.stringify(ohne(an, "verbraucher"))).toBe(aus);
  });
});

describe("clé AN : le registre", () => {
  it("les quatre d'hier tels quels (mêmes objets), puis Ziele et Warnkarten", () => {
    const l = lage({ [V2_LAGE_VERBRAUCHER]: "an", [V2_PARALLEL]: "an" });
    expect(l.verbraucher.map((v) => v.id)).toEqual(["bildschirme", "mein_zwilling", "josan", "selbst", "ziele", "fichen"]);
    VERBRAUCHER.forEach((v, i) => expect(l.verbraucher[i]).toBe(v));
    expect(l.verbraucher.slice(4).map((v) => [v.id, v.stand])).toEqual([["ziele", "gelesen"], ["fichen", "gelesen"]]);
    expect(l.verbraucher.find((v) => v.id === "ziele").steuerung).toBe(NICHT_GELESEN);
    expect(l.verbraucher.find((v) => v.id === "fichen").grenze).toMatch(/Schichten/);
  });
  it("sans la clé parallel : « nicht gelesen », jamais 0 ni « gelesen »", () => {
    const l = lage({ [V2_LAGE_VERBRAUCHER]: "an" });
    expect(l.verbraucher.slice(4).map((v) => v.stand)).toEqual([NICHT_GELESEN, NICHT_GELESEN]);
    expect("parallel" in l).toBe(false);
  });
  it("comptes non lus : « nicht gelesen »", () => {
    for (const s of [null, {}, { schichten: null, bereit: 1 }, { schichten: 3, bereit: "x", nichtMoeglich: 1, zuBestaetigen: 1 }]) {
      const l = verbraucherListe(VERBRAUCHER, s, true);
      expect(l.slice(0, 4)).toEqual([...VERBRAUCHER]);
      expect(l.slice(4).map((v) => v.stand).includes("gelesen") && s == null).toBe(false);
    }
    expect(verbraucherListe(VERBRAUCHER, { schichten: 3, bereit: 1, nichtMoeglich: 1, zuBestaetigen: 1 }, false).slice(4).map((v) => v.stand)).toEqual([NICHT_GELESEN, NICHT_GELESEN]);
    expect(verbraucherListe(null, null, true).map((v) => v.id)).toEqual(["ziele", "fichen"]);
  });
  it("le résultat ne porte ni nom de personne ni montant ; deux nouveaux consommateurs seulement, figés", () => {
    const l = lage({ [V2_LAGE_VERBRAUCHER]: "an", [V2_PARALLEL]: "an" });
    expect(NEUE_VERBRAUCHER.map((v) => v.id)).toEqual(["ziele", "fichen"]);
    expect(Object.isFrozen(l.verbraucher)).toBe(true);
    expect(JSON.stringify(l.verbraucher)).not.toMatch(/€|EUR|Euro|Abwesen|Projekt/);
  });
});

describe("source : pur, aucune écriture", () => {
  it("lageVerbraucher.js : aucun import hors schalterKarte, aucune horloge, aucun réseau, aucun px, aucun lookbehind", () => {
    const q = fs.readFileSync(path.resolve(process.cwd(), "src/modules/v2/anschluss/lageVerbraucher.js"), "utf8");
    expect([...q.matchAll(/^import .* from "([^"]+)"/gm)].map((m) => m[1])).toEqual(["../../../lib/schalterKarte.js"]);
    expect(q).not.toMatch(/Date\.now|new Date|fetch\(|\.rpc\(|supabase|\(\?<[=!]|\d\s?px\b/);
  });
});
