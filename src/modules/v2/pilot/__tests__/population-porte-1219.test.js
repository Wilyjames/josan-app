// ============================================================
//  V2 · PILOT · I147 (compte 2, C2-POPULATION-PORTE) — la valeur "population" d'une clé d'écran atteint enfin les hôtes.
//  Défaut (simulation d'allumage I133) : les hôtes V2 passent par ansicht/schalter.js → profilTor.v2SichtbarFuerIch, qui
//  ne consultait jamais la population : une clé à "population" n'ouvrait l'écran pour personne.
//  ① clé maître population AUS, ou valeur ≠ "population" : v2SichtbarFuerIch = la porte d'avant, à l'identique
//    (copie littérale de l'ancienne fonction comparée sur un grand jeu de cartes et d'acteurs) ;
//  ② AN + "population" : ouvert seulement pour la population (profil, compte, jour de Berlin), personne d'autre ;
//  ③ contre-épreuves : Mitarbeiter jamais (même nommé par son compte), la population n'ouvre jamais ce que la porte
//    pilot refuse (profil hors `sieht`), le contexte ne porte ni motif d'absence ni ville, seul l'acteur connecté compte.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach, vi } from "vitest";
import { schalterLeserSetzen, schalterAn } from "../../../../lib/schalterKarte.js";
import { akteurLeserSetzen, verlaufAkteur } from "../../../../lib/akteurKarte.js";
import { PROFILE, SCHLUESSEL } from "../plan.js";
import { PROFIL_SCHALTER, profilSchluessel, sichtbarFuer } from "../profilSchalter.js";
import { POPULATION_SCHALTER, populationSchluessel } from "../population.js";
import { v2SichtbarFuer, v2PilotProfilAn, v2SichtbarFuerIch } from "../profilTor.js";
import * as schalterAnsicht from "../../ansicht/schalter.js";

const WURZEL = path.resolve(__dirname, "../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
afterEach(() => { schalterLeserSetzen(null); akteurLeserSetzen(null); vi.useRealTimers(); });
const karte = (k) => schalterLeserSetzen(() => k);
const ich = (a) => akteurLeserSetzen(() => a);
const LAGE = "concept:v2_ecran_lage_1217";
const MZ = "concept:v2_ecran_mz_1217";           // sieht = PLAN (sans chefin ? lu dans plan.js)
const EINTRAG = (k) => SCHLUESSEL.find((s) => s.key === k);
const POP_DEF = "profile=chefin,master;von=2026-12-21;bis=2026-12-27";
const tag = (t) => { vi.useFakeTimers(); vi.setSystemTime(new Date(t)); };

// L'ANCIENNE porte, copiée littéralement de la tête f5b5566928 (profilTor.js l. 19-28) : la référence de l'octet.
function alteIch(key, a0) {
  try {
    if (schalterAn(key) === true) return true;
    if (!v2PilotProfilAn()) return false;
    let a = a0;
    if (a === undefined) { try { a = verlaufAkteur(); } catch { a = null; } }
    if (typeof a === "string" || a == null) a = a ? { drole: a } : null;
    const l = a ? (Array.isArray(a.droles) && a.droles.length ? a.droles : a.drole ? [a.drole] : []) : [];
    return l.some((d) => v2SichtbarFuer(key, String(d == null ? "" : d).trim()));
  } catch { return false; }
}

// I149 : les deux clés MAÎTRES (population, pilote par profil) sont au plan (liste exacte = fiches, C2-ROUGES-BASE 89098e31c3) mais
// ne sont pas des écrans : les poser à « population » / « pilot » dans les boucles écraserait leur « an » (porte jamais ouverte,
// offen = 0, et le cas Mitarbeiter passait à vide). Elles restent au plan et gardent leur rôle de clé maître (assertions ci-dessous).
const MAITRES = [POPULATION_SCHALTER, PROFIL_SCHALTER];
const SCREENS = SCHLUESSEL.map((s) => s.key).filter((k) => !MAITRES.includes(k));
const AKTEURE = [undefined, null, "", "chefin", "mitarbeiter", { drole: "master" }, { droles: ["einsatzleiter", "chefin"] },
  { drole: "mitarbeiter", maId: "m1", email: "ma@x" }, { droles: [] }, { drole: "fuhrpark", email: "f@x" }, { drole: "lohn" }];
function karten() {
  const out = [{}, null];
  for (const w of ["an", "pilot", "population", "aus", "", undefined]) for (const pilot of [false, true]) for (const popMaster of [undefined, "aus", "AN"]) {
    const k = {};
    for (const s of SCREENS) if (w !== undefined) k[s] = w;
    if (pilot) { k[PROFIL_SCHALTER] = "an"; for (const p of PROFILE) k[profilSchluessel(p)] = "an"; }
    if (popMaster !== undefined) k[POPULATION_SCHALTER] = popMaster;
    for (const s of SCREENS) k[populationSchluessel(s)] = POP_DEF;
    out.push(k);
  }
  return out;
}

describe("I147 · ① population AUS ou valeur ≠ \"population\" : la porte d'avant, à l'identique", () => {
  it("toutes les cartes sans clé maître \"an\", toutes les clés V2, tous les acteurs : = alteIch", () => {
    tag("2026-12-22T10:00:00Z");
    let n = 0;
    for (const k of karten()) {
      karte(k);
      for (const a of AKTEURE) {
        ich(a);
        for (const s of SCREENS) { expect(v2SichtbarFuerIch(s)).toBe(alteIch(s)); expect(v2SichtbarFuerIch(s, a)).toBe(alteIch(s, a)); n += 2; }
      }
    }
    expect(n).toBeGreaterThan(10000);
  });
  it("clé maître \"an\" mais valeur ≠ \"population\" (\"an\", \"pilot\", absente) : = alteIch", () => {
    tag("2026-12-22T10:00:00Z");
    for (const w of ["an", "pilot", undefined, "x"]) for (const pilot of [false, true]) {
      const k = { [POPULATION_SCHALTER]: "an" };
      for (const s of SCREENS) { if (w !== undefined) k[s] = w; k[populationSchluessel(s)] = POP_DEF; }
      if (pilot) { k[PROFIL_SCHALTER] = "an"; for (const p of PROFILE) k[profilSchluessel(p)] = "an"; }
      karte(k);
      for (const a of AKTEURE) for (const s of SCREENS) expect(v2SichtbarFuerIch(s, a)).toBe(alteIch(s, a));
    }
  });
  it("ansicht/schalter.js ré-exporte la même porte (les hôtes V2 la reçoivent)", () => {
    expect(schalterAnsicht.v2SichtbarFuerIch).toBe(v2SichtbarFuerIch);
  });
});

describe("I147 · ② AN + \"population\" : ouvert seulement pour la population", () => {
  const k = { [POPULATION_SCHALTER]: "an", [LAGE]: "population", [populationSchluessel(LAGE)]: POP_DEF };
  it("le défaut I133 : avant, personne ; maintenant la chefin du 22.12 (Berlin)", () => {
    tag("2026-12-22T10:00:00Z"); karte(k);
    expect(alteIch(LAGE, { drole: "chefin" })).toBe(false);
    expect(v2SichtbarFuerIch(LAGE, { drole: "chefin" })).toBe(true);
    ich({ drole: "master", email: "m@x" });
    expect(v2SichtbarFuerIch(LAGE)).toBe(true);
    expect(schalterAnsicht.v2SichtbarFuerIch(LAGE)).toBe(true);
  });
  it("sans la clé pilote : la population suffit (elle ne dépend pas de concept:v2_pilot_profil_1219)", () => {
    tag("2026-12-22T10:00:00Z"); karte(k);
    expect(v2PilotProfilAn()).toBe(false);
    expect(v2SichtbarFuerIch(LAGE, { droles: ["einsatzleiter", "chefin"] })).toBe(true);
  });
  it("profil hors population, hors période, jour de Berlin aux bornes", () => {
    karte(k);
    tag("2026-12-22T10:00:00Z");
    expect(v2SichtbarFuerIch(LAGE, { drole: "einsatzleiter" })).toBe(false);
    tag("2026-12-20T22:30:00Z");                    // 23:30 à Berlin le 20.12 : pas encore
    expect(v2SichtbarFuerIch(LAGE, { drole: "chefin" })).toBe(false);
    tag("2026-12-20T23:30:00Z");                    // 00:30 à Berlin le 21.12 : début inclus
    expect(v2SichtbarFuerIch(LAGE, { drole: "chefin" })).toBe(true);
    tag("2026-12-27T22:30:00Z");                    // 23:30 à Berlin le 27.12 : fin incluse
    expect(v2SichtbarFuerIch(LAGE, { drole: "chefin" })).toBe(true);
    tag("2026-12-27T23:30:00Z");                    // 00:30 à Berlin le 28.12 : fini
    expect(v2SichtbarFuerIch(LAGE, { drole: "chefin" })).toBe(false);
  });
  it("population par compte : seul le compte connecté (son e-mail) compte", () => {
    tag("2026-12-22T10:00:00Z");
    karte({ [POPULATION_SCHALTER]: "an", [LAGE]: "population", [populationSchluessel(LAGE)]: "konten=chef@x;von=2026-12-21;bis=2026-12-27" });
    expect(v2SichtbarFuerIch(LAGE, { drole: "chefin", email: "chef@x" })).toBe(true);
    expect(v2SichtbarFuerIch(LAGE, { drole: "chefin", email: "autre@x" })).toBe(false);
    expect(v2SichtbarFuerIch(LAGE, { drole: "chefin" })).toBe(false);          // compte non lu → ne correspond pas
  });
  it("population vide = personne ; définition illisible = personne", () => {
    tag("2026-12-22T10:00:00Z");
    for (const def of [undefined, "", "von=2026-12-21;bis=2026-12-27", "profile=chefin", "profile=chefin,mitarbeiter;von=2026-12-21;bis=2026-12-27"]) {
      karte({ [POPULATION_SCHALTER]: "an", [LAGE]: "population", ...(def === undefined ? {} : { [populationSchluessel(LAGE)]: def }) });
      for (const p of PROFILE) expect(v2SichtbarFuerIch(LAGE, { drole: p })).toBe(false);
    }
  });
});

describe("I147 · ③ contre-épreuves (règles d'accès)", () => {
  it("un Mitarbeiter ne voit que lui-même : aucun écran par population, même nommé par son compte", () => {
    tag("2026-12-22T10:00:00Z");
    const k = { [POPULATION_SCHALTER]: "an" };
    for (const s of SCREENS) { k[s] = "population"; k[populationSchluessel(s)] = "konten=ma@x,m1;von=2026-12-21;bis=2026-12-27"; }
    karte(k);
    for (const a of ["mitarbeiter", { drole: "mitarbeiter", maId: "m1", email: "ma@x" }, { droles: ["mitarbeiter"], email: "ma@x" }])
      for (const s of SCREENS) expect(v2SichtbarFuerIch(s, a)).toBe(false);
  });
  it("clés maîtres : au plan, hors des écrans, sans écran (MOTOR) — les boucles ne les écrasent jamais", () => {   // I149
    // au plan dès que leur fiche y est (pilot_profil : 89098e31c3 ; population : liste pilote c2-int-pilot-liste-1219-tete) ; alors MOTOR
    const drin = MAITRES.filter((m) => EINTRAG(m));
    expect(drin).toContain(PROFIL_SCHALTER);
    for (const m of drin) expect(EINTRAG(m).sieht, m).toEqual([]);
    for (const m of MAITRES) expect(SCREENS, m).not.toContain(m);
    expect(SCREENS.length).toBe(SCHLUESSEL.length - drin.length);
  });
  it("la population restreint, elle n'élargit pas : jamais ouvert à un profil que la porte pilot refuse", () => {
    tag("2026-12-22T10:00:00Z");
    const alle = `profile=${PROFILE.join(",")};von=2026-12-21;bis=2026-12-27`;
    const kPop = { [POPULATION_SCHALTER]: "an" };
    const kPilot = { [PROFIL_SCHALTER]: "an" };
    for (const p of PROFILE) kPilot[profilSchluessel(p)] = "an";
    for (const s of SCREENS) { kPop[s] = "population"; kPop[populationSchluessel(s)] = alle; kPilot[s] = "pilot"; }
    let offen = 0;
    for (const s of SCREENS) for (const p of PROFILE) {
      karte(kPop); const pop = v2SichtbarFuerIch(s, { drole: p });
      if (pop) { offen++; expect(sichtbarFuer(s, p, kPilot)).toBe(true); expect(EINTRAG(s).sieht).toContain(p); }
    }
    expect(offen).toBeGreaterThan(0);
    // MZ : un profil hors `sieht`, listé par la population, reste dehors
    const dehors = PROFILE.filter((p) => !EINTRAG(MZ).sieht.includes(p));
    karte(kPop);
    for (const p of dehors) expect(v2SichtbarFuerIch(MZ, { drole: p })).toBe(false);
    // moteurs, paie, projets : jamais par population
    for (const s of SCREENS.filter((x) => !EINTRAG(x).sieht.length)) for (const p of PROFILE) expect(v2SichtbarFuerIch(s, { drole: p })).toBe(false);
  });
  it("le contexte passé à la population ne porte ni motif d'absence ni ville (profil, compte, Baustellen, équipes seulement)", () => {
    const src = lies("src/modules/v2/pilot/profilTor.js");
    const bloc = src.slice(src.indexOf("function populationKontext"), src.indexOf("export function v2SichtbarFuerIch"));
    expect(bloc.length).toBeGreaterThan(20);
    expect(bloc).not.toMatch(/grund|motiv|abwesen|krank|urlaub|stadt|ort\b|city|ville|adresse/i);
    tag("2026-12-22T10:00:00Z");
    karte({ [POPULATION_SCHALTER]: "an", [LAGE]: "population", [populationSchluessel(LAGE)]: "profile=chefin;von=2026-12-21;bis=2026-12-27" });
    // un acteur qui porte motif et ville : sans effet
    expect(v2SichtbarFuerIch(LAGE, { drole: "chefin", grund: "krank", stadt: "Berlin" })).toBe(true);
    expect(v2SichtbarFuerIch(LAGE, { drole: "einsatzleiter", grund: "krank", stadt: "Berlin" })).toBe(false);
  });
  it("fiche : Profil en allemand, Rückweg, Empfehlung: an, Lohn/Projekte manuell, la porte des hôtes décrite", () => {
    const f = lies("docs/schalter/concept-v2-population-1219.md");
    expect(f).toMatch(/\*\*Profil\*\* :/);
    expect(f).toMatch(/\*\*Rückweg\*\*/);
    expect(f).toMatch(/Empfehlung: an/);
    expect(f).toMatch(/Lohn\/Projekte : manuell, auf Wunsch des Chefs/);
    expect(f).toMatch(/v2SichtbarFuerIch/);
    expect(f).toMatch(/I147/);
  });
});
