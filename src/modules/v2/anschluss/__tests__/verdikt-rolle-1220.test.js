// 17.1 L3 (l. 1304) · lot c3/v2-verdikt-rolle-1220 — clé concept:v2_verdikt_rolle_1220 (AUS : la Lage d'hier, à l'octet et même objet).
// Référence « avant » CALCULÉE ici, dans le même processus : l'expression de la prod (lageSicht(v2Lage(…), L)) et la clé absente.
// Profils : tous les rôles de la table standard (_rechte.js STANDARD_TABELLE), plus « mitarbeiter » et « chefin ».
import { describe, it, expect, afterEach, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { echtStand } from "./_echtWelt.js";
import { alsProfil, rechteLeeren, standardZeilen, STANDARD_TABELLE } from "./_rechte.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { v2Lage } from "../lage.js";
import { lageSicht, leserAus } from "../sicht.js";
import { v2LageFuerLeser } from "../lageTor.js";
import { _laufLeeren } from "../echt.js";
import { DETAIL as DETAIL_QUELLE } from "../../propagation/sichtbarkeit.js";
import { V2_VERDIKT_ROLLE, v2VerdiktRolleAn, DETAIL, darfDetail, verdiktRolle, lageRolle } from "../verdiktRolle1220.js";

afterEach(() => { schalterLeserSetzen(null); _laufLeeren(); });
afterAll(() => rechteLeeren());
const HEUTE = "2026-12-16";
const STAND = echtStand();
const PROFILE = [...new Set([...STANDARD_TABELLE.flatMap(([, r]) => r), "mitarbeiter", "chefin"])].sort();
const NAMEN = STAND.sd.mitarbeiter.flatMap((m) => [m.name, m.kuerzel]).filter((x) => x && String(x).length > 2);
const prodReferenz = (L) => lageSicht(v2Lage(STAND, { heute: HEUTE }), L);
const VERBOTEN = /€|EUR|Krank|krank|Urlaub|Arzt|Attest|Diagnos/;

describe("① clé AUS = octet et identité, pour chaque profil", () => {
  it("la clé : absente ou ≠ « an » → AUS", () => {
    schalterLeserSetzen(() => ({}));
    expect(v2VerdiktRolleAn()).toBe(false);
    schalterLeserSetzen(() => ({ [V2_VERDIKT_ROLLE]: "aus" }));
    expect(v2VerdiktRolleAn()).toBe(false);
    schalterLeserSetzen(() => ({ [V2_VERDIKT_ROLLE]: "an" }));
    expect(v2VerdiktRolleAn()).toBe(true);
  });
  it(`${PROFILE.length} profils : clé absente et « aus » → la Lage de la prod recalculée, à l'octet`, () => {
    let n = 0;
    for (const p of PROFILE) {
      alsProfil(p);
      const L = leserAus({ profil: p });
      const ref = JSON.stringify(prodReferenz(L));
      for (const karte of [{}, { [V2_VERDIKT_ROLLE]: "aus" }]) {
        schalterLeserSetzen(() => karte);
        expect(JSON.stringify(v2LageFuerLeser(STAND, { heute: HEUTE, leser: L })), p).toBe(ref);
      }
      n += JSON.parse(ref).verdikte.length;
    }
    expect(n).toBeGreaterThan(0);
  });
  it("AUS (et refus) : lageRolle rend le MÊME objet (toBe)", () => {
    alsProfil("statistiker");
    const L = leserAus({ profil: "statistiker" });
    const x = prodReferenz(L);
    expect(lageRolle(x, L, { an: () => false })).toBe(x);
    schalterLeserSetzen(() => ({}));
    expect(lageRolle(x, L)).toBe(x);
    const nein = prodReferenz(leserAus({ profil: "mitarbeiter" }));
    expect(lageRolle(nein, L, { an: () => true })).toBe(nein);
  });
});

describe("② clé AN : le même dossier, au niveau de détail du rôle — jamais plus qu'hier", () => {
  it("DETAIL est la recopie exacte de propagation/sichtbarkeit.js", () => {
    expect(JSON.parse(JSON.stringify(DETAIL))).toEqual(JSON.parse(JSON.stringify(DETAIL_QUELLE)));
  });
  it(`${PROFILE.length} profils : mêmes ids, même ordre, même état ; détail entier seulement pour les rôles de DETAIL`, () => {
    let reduziert = 0, voll = 0;
    for (const p of PROFILE) {
      alsProfil(p);
      const L = leserAus({ profil: p });
      const aus = prodReferenz(L);
      schalterLeserSetzen(() => ({ [V2_VERDIKT_ROLLE]: "an" }));
      const an = v2LageFuerLeser(STAND, { heute: HEUTE, leser: L });
      schalterLeserSetzen(null);
      if (aus.verweigert) { expect(JSON.stringify(an), p).toBe(JSON.stringify(aus)); continue; }
      expect(an.verdikte.map((v) => [v.id, v.zustand, v.zeile, v.engagementId]), p).toEqual(aus.verdikte.map((v) => [v.id, v.zustand, v.zeile, v.engagementId]));
      an.verdikte.forEach((v, i) => {
        const a = aus.verdikte[i];
        for (const k of Object.keys(v)) expect(Object.keys(a), `${p} ${k}`).toContain(k);   // aucun champ neuf
        if (darfDetail(a, L)) { expect(JSON.stringify(v), p).toBe(JSON.stringify(a)); voll += 1; return; }
        expect(v.fehlend, p).toEqual([]);
        expect(v.gruende.length, p).toBeLessThanOrEqual(1);
        if (v.gruende.length) expect(a.gruende[0].startsWith(v.gruende[0]), p).toBe(true);
        for (const k of ["domaenen", "v1", "planTeams"]) expect(v[k], `${p} ${k}`).toBeUndefined();
        for (const k of ["id", "kurz", "zustand", "baustelle", "engagementId", "tag", "team", "zeile"]) expect(v[k], `${p} ${k}`).toEqual(a[k]);
        expect(JSON.stringify(v.gruende), p).not.toMatch(VERBOTEN);
        if (JSON.stringify(a) !== JSON.stringify(v)) reduziert += 1;
      });
    }
    expect(voll).toBeGreaterThan(0);
    expect(reduziert).toBeGreaterThan(0);   // la réduction porte sur des verdicts réels du banc
  });
  it("Mitarbeiter : refus d'hier (aucun verdict), même clé AN", () => {
    alsProfil("mitarbeiter");
    const L = leserAus({ profil: "mitarbeiter" });
    schalterLeserSetzen(() => ({ [V2_VERDIKT_ROLLE]: "an" }));
    const an = v2LageFuerLeser(STAND, { heute: HEUTE, leser: L });
    expect(an.verweigert).toBe(true);
    expect(an.verdikte).toEqual([]);
    expect(JSON.stringify(an)).toBe(JSON.stringify(prodReferenz(L)));
  });
  it("contre-épreuve : un verdict construit (motifs, manques, détail par domaine) — Einsatzleitung tout, Statistik le premier motif", () => {
    const v = Object.freeze({ id: "v2-x", kurz: "x", zustand: "nicht_moeglich", baustelle: "B", engagementId: "E", segment: null, tag: "t", team: "Team", zeile: "z",
      gruende: ["SIPO fehlt: 8 Std. betroffen", "Fahrzeug: zweiter Grund"], fehlend: ["1 × SIPO"], quellen: {}, domaenen: { fahrzeug: "x" }, v1: "v1", planTeams: [{ posten: [] }], gefiltert: true });
    const el = { profil: "einsatzleiter", gelesen: true, darf: { plan: true } };
    const st = { profil: "statistiker", gelesen: true, darf: { plan: true } };
    expect(verdiktRolle(v, el)).toBe(v);
    const r = verdiktRolle(v, st);
    expect(r).toEqual({ id: "v2-x", kurz: "x", zustand: "nicht_moeglich", baustelle: "B", engagementId: "E", segment: null, tag: "t", team: "Team", zeile: "z", gruende: ["SIPO fehlt"], fehlend: [], quellen: {}, gefiltert: true });
    expect(Object.isFrozen(r)).toBe(true);
    expect(verdiktRolle({ ...v, domaene: "fahrzeug" }, { profil: "fuhrpark", gelesen: true, darf: {} }).gruende.length).toBe(2);   // le parc : détail du véhicule
    expect(lageRolle({ verdikte: [v], buero: { gelesen: true, verdikte: [{ ...v, domaene: "buero" }] } }, st, { an: () => true }).buero.verdikte[0].fehlend).toEqual([]);
  });
  it("droit plan retiré → refus d'hier, aucune réduction n'ouvre quoi que ce soit", () => {
    alsProfil("einsatzleiter", standardZeilen().filter((z) => !(z.rolle === "einsatzleiter" && z.permission === "ansicht.plan")));
    const L = leserAus({ profil: "einsatzleiter" });
    schalterLeserSetzen(() => ({ [V2_VERDIKT_ROLLE]: "an" }));
    expect(v2LageFuerLeser(STAND, { heute: HEUTE, leser: L })).toMatchObject({ verweigert: true, verdikte: [] });
  });
  it("aucun nom de personne ajouté : les motifs réduits sont des préfixes des motifs filtrés d'hier", () => {
    alsProfil("statistiker");
    const L = leserAus({ profil: "statistiker" });
    schalterLeserSetzen(() => ({ [V2_VERDIKT_ROLLE]: "an" }));
    const t = JSON.stringify(v2LageFuerLeser(STAND, { heute: HEUTE, leser: L }).verdikte.map((v) => v.gruende));
    const hier = JSON.stringify(prodReferenz(L).verdikte.map((v) => v.gruende));
    for (const n of NAMEN) if (!hier.includes(n)) expect(t, n).not.toContain(n);
  });
});

describe("③ pureté", () => {
  it("verdiktRolle1220.js : un seul import (feuille schalterKarte), ni réseau, ni base, ni horloge", () => {
    const t = readFileSync(resolve(__dirname, "../verdiktRolle1220.js"), "utf8");
    expect(t.match(/from\s+"[^"]+"/g)).toEqual(['from "../../../lib/schalterKarte.js"']);
    expect(t).not.toMatch(/fetch\(|supabase|\.rpc\(|insert\(|upsert\(|Date\.now|new Date|localStorage/);
  });
});
