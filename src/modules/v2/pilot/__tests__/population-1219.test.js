// ============================================================
//  V2 · PILOT · concept 17.3 « Extension » (l. 1334) — activation par population (C2-POPULATION, lot F31 = audit K3).
//  ① clé AUS = schalterAn identique pour TOUTES les clés (celles que l'app lit + la liste V2), tous profils, Mitarbeiter
//    compris, sur un grand jeu de cartes ; clé population seule AUS = la règle « pilot » de profilSchalter, à l'identique.
//  ② population vide = personne (absente, vide, sans dates, dates fausses, hors période).
//  ③ un Mitarbeiter ne reçoit JAMAIS un écran Leitung (ni par "an", ni par "pilot", ni par population qui le nomme).
//  ④ population réelle : profils, comptes, Baustellen, équipes, début et fin (bornes incluses, date de Berlin).
//  ⑤ défauts posés, fiche, aucun import dans l'app (clé AUS = app identique à l'octet).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen, schalterAn } from "../../../../lib/schalterKarte.js";
import { PROFILE, SCHLUESSEL } from "../plan.js";
import { PROFIL_SCHALTER, ALLE_PROFIL_SCHLUESSEL, sichtbarFuer, pilotVorschlag } from "../profilSchalter.js";
import { POPULATION_SCHALTER, POPULATION_WERT, populationSchluessel, populationLesen, populationTrifft, sichtbarFuerKontext,
  bildschirmFuer, populationStand, populationVorschlag } from "../population.js";
import { v2PopulationAn, v2SichtbarFuerKontext, v2BildschirmFuer, berlinHeute } from "../populationTor.js";
import { v2SichtbarFuer } from "../profilTor.js";

const WURZEL = path.resolve(__dirname, "../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
afterEach(() => schalterLeserSetzen(null));
// Paie intouchable : ces fichiers ne sont jamais lus, même par le banc.
const PAIE = /lohn|AbwesenheitenView\.jsx$|src\/lib\/woche\.js$|vertretungQuelle\.js$|lohnPruefung\.js$/i;

// Toutes les clés que l'app lit (schalterAn("…"), …_SCHALTER = "…") + la liste V2.
const APP_KEYS = (() => {
  const dateien = execSync("git ls-files src", { cwd: WURZEL, encoding: "utf8" }).split("\n")
    .filter((f) => /\.(js|jsx|mjs)$/.test(f) && !f.includes("__tests__") && !PAIE.test(f));
  const keys = new Set(SCHLUESSEL.map((s) => s.key));
  for (const f of dateien) {
    let s; try { s = lies(f); } catch { continue; }
    for (const m of s.matchAll(/schalterAn\(\s*["'`]([^"'`$]+)["'`]/g)) keys.add(m[1]);
    for (const m of s.matchAll(/_SCHALTER\s*=\s*["'`]([^"'`$]+)["'`]/g)) keys.add(m[1]);
  }
  return [...keys];
})();
const KONTEXTE = [
  ...PROFILE.map((p) => ({ profil: p, konto: `k-${p}`, baustellen: ["B1"], teams: ["T1"] })),
  { profil: "mitarbeiter", konto: "ma-1", baustellen: ["B1"], teams: ["T1"] }, { profil: null }, {}, null, undefined,
];
// Pour la boucle sur TOUTES les clés : un profil Leitung, un profil Disposition, un profil sans écran V2 Leitung, le Mitarbeiter, rien.
const KURZ = [KONTEXTE[1], KONTEXTE[3], KONTEXTE[8], KONTEXTE[15], null];
const MAITRES = [POPULATION_SCHALTER, PROFIL_SCHALTER];   // les deux clés maîtres restent AUS dans ①
const JETZT = new Date("2026-12-22T10:00:00Z");
const LEITUNG_KEYS = SCHLUESSEL.filter((s) => s.sieht.length && s.sieht.every((p) => ["chefin", "master"].includes(p))).map((s) => s.key);
const HEUTE = "2026-12-22";
const VOLL = "profile=" + PROFILE.join(",") + ",mitarbeiter;konten=ma-1,k-chefin;baustellen=B1;teams=T1;von=2026-12-21;bis=2026-12-27";

describe("concept 17.3 · ① clé AUS = schalterAn identique pour toutes les clés", () => {
  it("assez de clés lues", () => { expect(APP_KEYS.length).toBeGreaterThan(SCHLUESSEL.length + 50); });
  const WERTE = [undefined, "an", "aus", "ein", "pilot", POPULATION_WERT, "AN", "", { an: true }];
  for (const w of WERTE) {
    it(`valeur ${JSON.stringify(w)} : deux clés maîtres AUS → égal à schalterAn`, () => {
      for (const m of [undefined, "aus", "AN", "ein", POPULATION_WERT]) {
        const k = {}; if (m !== undefined) { k[POPULATION_SCHALTER] = m; k[PROFIL_SCHALTER] = m; }
        for (const key of APP_KEYS) { if (w !== undefined && !MAITRES.includes(key)) k[key] = w; k[populationSchluessel(key)] = VOLL; }
        for (const pk of ALLE_PROFIL_SCHLUESSEL) k[pk] = "an";
        schalterLeserSetzen(() => k);
        const abw = [];
        for (const key of APP_KEYS) {
          const soll = schalterAn(key);
          for (const ctx of KURZ) if (sichtbarFuerKontext(key, ctx, k, HEUTE) !== soll) abw.push([key, ctx && ctx.profil]);
          if (v2SichtbarFuerKontext(key, KURZ[0], JETZT) !== soll) abw.push([key, "tor"]);
        }
        expect(abw).toEqual([]);
        expect(v2PopulationAn()).toBe(false);
      }
    });
  }
  it("clé population AUS, clé pilote AN → la règle « pilot » à l'identique (v2SichtbarFuer)", () => {
    const k = { [PROFIL_SCHALTER]: "an" };
    for (const pk of ALLE_PROFIL_SCHLUESSEL.slice(0, 7)) k[pk] = "an";
    // les deux clés-maîtresses sont dans le plan (liste exacte, C2-ROUGES-BASE) : la prémisse « population AUS, pilote AN » les garde telles quelles
    SCHLUESSEL.filter((s) => s.key !== PROFIL_SCHALTER && s.key !== POPULATION_SCHALTER).forEach((s, i) => { k[s.key] = ["an", "pilot", POPULATION_WERT, "aus"][i % 4]; k[populationSchluessel(s.key)] = VOLL; });
    schalterLeserSetzen(() => k);
    for (const s of SCHLUESSEL) for (const ctx of KONTEXTE) {
      const p = ctx ? ctx.profil : undefined;
      expect(sichtbarFuerKontext(s.key, ctx, k, HEUTE)).toBe(sichtbarFuer(s.key, p, k));
      expect(v2SichtbarFuerKontext(s.key, ctx)).toBe(v2SichtbarFuer(s.key, p));
    }
  });
  it("carte illisible → tout faux", () => {
    schalterLeserSetzen(() => { throw new Error("x"); });
    for (const key of APP_KEYS.slice(0, 50)) expect(v2SichtbarFuerKontext(key, { profil: "chefin" })).toBe(false);
    expect(sichtbarFuerKontext("concept:v2_ecran_lage_1217", { profil: "chefin" }, null, HEUTE)).toBe(false);
  });
});

describe("concept 17.3 · ② population vide = personne", () => {
  const LAGE = "concept:v2_ecran_lage_1217";
  const MZ = "concept:v2_ecran_mz_1217";
  const LEER = [undefined, null, "", "   ", ";;", "von=2026-12-21;bis=2026-12-27", "profile=;konten=;baustellen=;teams=;von=2026-12-21;bis=2026-12-27",
    "profile=mitarbeiter;von=2026-12-21;bis=2026-12-27", "profile=chefin", "profile=chefin;von=2026-12-21", "profile=chefin;bis=2026-12-27",
    "profile=chefin;von=2026-13-01;bis=2026-12-27", "profile=chefin;von=2026-02-30;bis=2026-03-02", "profile=chefin;von=2026-12-28;bis=2026-12-21",
    "profile=chefin;von=2026-12-23;bis=2026-12-27", "profile=chefin;von=2026-12-01;bis=2026-12-21", {}, [], 42,
    { profile: [], von: "2026-12-21", bis: "2026-12-27" }];
  for (const def of LEER) {
    it(`définition ${JSON.stringify(def)} → personne`, () => {
      for (const key of [LAGE, MZ]) {
        const k = { [POPULATION_SCHALTER]: "an", [key]: POPULATION_WERT };
        if (def !== undefined) k[populationSchluessel(key)] = def;
        for (const ctx of KONTEXTE) {
          expect(sichtbarFuerKontext(key, ctx, k, HEUTE)).toBe(false);
          expect(bildschirmFuer(key, ctx, k, HEUTE)).toBe(false);
        }
      }
    });
  }
  it("les raisons sont dites, rien n'est complété", () => {
    expect(populationLesen(undefined).gruende).toEqual(["Keine Population eingetragen"]);
    expect(populationLesen("von=2026-12-21;bis=2026-12-27").gruende[0]).toMatch(/Population leer/);
    expect(populationLesen("profile=chefin").gruende).toEqual(["Beginn fehlt oder ungültig", "Ende fehlt oder ungültig"]);
    expect(populationLesen("profile=mitarbeiter,chefin;von=2026-12-21;bis=2026-12-27").unbekannteProfile).toEqual(["mitarbeiter"]);
    expect(populationTrifft(populationLesen("profile=chefin;von=2026-12-21;bis=2026-12-27"), { profil: "chefin" }, null).gruende).toEqual(["Tag nicht gelesen"]);
  });
});

describe("concept 17.3 · ③ un Mitarbeiter ne reçoit jamais un écran Leitung", () => {
  it("il y a des écrans Leitung", () => { expect(LEITUNG_KEYS.length).toBeGreaterThanOrEqual(8); });
  const MA = [{ profil: "mitarbeiter", konto: "ma-1", baustellen: ["B1"], teams: ["T1"] }, { profil: "Mitarbeiter", konto: "ma-1" },
    { profil: undefined, konto: "ma-1", baustellen: ["B1"], teams: ["T1"] }, { konto: "ma-1" }, null];
  it("ni par 'an', ni par 'pilot', ni par une population qui nomme son compte, son site, son équipe et 'mitarbeiter'", () => {
    for (const w of ["an", "pilot", POPULATION_WERT]) {
      const k = { [POPULATION_SCHALTER]: "an", [PROFIL_SCHALTER]: "an", [`${PROFIL_SCHALTER}:mitarbeiter`]: "an" };
      for (const pk of ALLE_PROFIL_SCHLUESSEL) k[pk] = "an";
      for (const key of LEITUNG_KEYS) {
        k[key] = w;
        k[populationSchluessel(key)] = "profile=mitarbeiter;konten=ma-1;baustellen=B1;teams=T1;von=2026-01-01;bis=2027-12-31";
      }
      schalterLeserSetzen(() => k);
      for (const key of LEITUNG_KEYS) for (const ctx of MA) {
        expect(bildschirmFuer(key, ctx, k, HEUTE)).toBe(false);
        expect(v2BildschirmFuer(key, ctx)).toBe(false);
        if (w !== "an") expect(sichtbarFuerKontext(key, ctx, k, HEUTE)).toBe(false);
      }
    }
  });
  it("même population ouverte à tous les comptes listés : le Mitarbeiter reste dehors, la Leitung listée entre", () => {
    const key = "concept:v2_ecran_lage_1217";
    const k = { [POPULATION_SCHALTER]: "an", [key]: POPULATION_WERT, [populationSchluessel(key)]: "konten=ma-1,k-chefin;von=2026-12-21;bis=2026-12-27" };
    expect(bildschirmFuer(key, { profil: "mitarbeiter", konto: "ma-1" }, k, HEUTE)).toBe(false);
    expect(bildschirmFuer(key, { profil: "chefin", konto: "k-chefin" }, k, HEUTE)).toBe(true);
    expect(bildschirmFuer(key, { profil: "teamleiter", konto: "k-chefin" }, k, HEUTE)).toBe(false);   // droit d'écran absent
  });
});

describe("concept 17.3 · ④ population : comptes, profils, sites, équipes, début et fin", () => {
  const MZ = "concept:v2_ecran_mz_1217";   // sieht : les 15 profils
  const mit = (def) => ({ [POPULATION_SCHALTER]: "an", [MZ]: POPULATION_WERT, [populationSchluessel(MZ)]: def });
  it("profils", () => {
    const k = mit("profile=einsatzleiter,fuhrpark;von=2026-12-21;bis=2026-12-27");
    expect(PROFILE.filter((p) => bildschirmFuer(MZ, { profil: p }, k, HEUTE))).toEqual(["einsatzleiter", "fuhrpark"]);
  });
  it("comptes", () => {
    const k = mit("konten=u-7, u-9;von=2026-12-21;bis=2026-12-27");
    expect(bildschirmFuer(MZ, { profil: "verwaltung", konto: "u-9" }, k, HEUTE)).toBe(true);
    expect(bildschirmFuer(MZ, { profil: "verwaltung", konto: "u-8" }, k, HEUTE)).toBe(false);
    expect(bildschirmFuer(MZ, { profil: "verwaltung" }, k, HEUTE)).toBe(false);
  });
  it("Baustellen et équipes (OU dans une liste, ET entre listes)", () => {
    const k = mit("baustellen=B1,B2;teams=T3;von=2026-12-21;bis=2026-12-27");
    expect(bildschirmFuer(MZ, { profil: "teamleiter", baustellen: ["B2", "B9"], teams: ["T3"] }, k, HEUTE)).toBe(true);
    expect(bildschirmFuer(MZ, { profil: "teamleiter", baustellen: ["B2"], teams: ["T4"] }, k, HEUTE)).toBe(false);
    expect(bildschirmFuer(MZ, { profil: "teamleiter", teams: ["T3"] }, k, HEUTE)).toBe(false);   // Baustelle nicht gelesen
  });
  it("début et fin inclus ; avant et après = personne", () => {
    const k = mit("profile=chefin;von=2026-12-21;bis=2026-12-27");
    expect(["2026-12-20", "2026-12-21", "2026-12-27", "2026-12-28"].map((t) => bildschirmFuer(MZ, { profil: "chefin" }, k, t))).toEqual([false, true, true, false]);
  });
  it("forme objet (jsonb) lue comme la chaîne", () => {
    const k = mit({ profile: ["chefin"], konten: ["u-1"], von: "2026-12-21", bis: "2026-12-27" });
    expect(bildschirmFuer(MZ, { profil: "chefin", konto: "u-1" }, k, HEUTE)).toBe(true);
    expect(bildschirmFuer(MZ, { profil: "chefin", konto: "u-2" }, k, HEUTE)).toBe(false);
  });
  it("moteurs, clés inconnues : jamais par population ; un profil hors 'sieht' est « Recht fehlt »", () => {
    const k = { [POPULATION_SCHALTER]: "an" };
    for (const s of SCHLUESSEL) { k[s.key] = POPULATION_WERT; k[populationSchluessel(s.key)] = VOLL; }
    k["lohn:irgendwas"] = POPULATION_WERT; k[populationSchluessel("lohn:irgendwas")] = VOLL;
    for (const s of SCHLUESSEL.filter((x) => !x.sieht.length)) for (const p of PROFILE) expect(sichtbarFuerKontext(s.key, { profil: p, konto: `k-${p}`, baustellen: ["B1"], teams: ["T1"] }, k, HEUTE)).toBe(false);
    expect(sichtbarFuerKontext("lohn:irgendwas", { profil: "lohn", konto: "k-lohn", baustellen: ["B1"], teams: ["T1"] }, k, HEUTE)).toBe(false);
    const st = populationStand(k, HEUTE);
    const lage = st.eintraege.find((e) => e.key === "concept:v2_ecran_lage_1217");
    expect(lage.laeuft).toBe(false);                                   // A26 : VOLL nomme « mitarbeiter » → population invalide
    expect(lage.population.gruende).toContain("Unbekanntes Profil: mitarbeiter");
    expect(lage.rechtFehlt).toContain("teamleiter");
    expect(lage.population.unbekannteProfile).toEqual(["mitarbeiter"]);
    expect(populationStand(null, HEUTE).gelesen).toBe(false);
  });
  it("jour de Berlin, pas celui du navigateur (minuit)", () => {
    expect(berlinHeute(new Date("2026-12-20T23:30:00Z"))).toBe("2026-12-21");
    expect(berlinHeute(new Date("2026-06-30T22:30:00Z"))).toBe("2026-07-01");
    const k = mit("profile=chefin;von=2026-12-21;bis=2026-12-27");
    schalterLeserSetzen(() => k);
    expect(v2BildschirmFuer(MZ, { profil: "chefin" }, new Date("2026-12-20T23:30:00Z"))).toBe(true);
    expect(v2BildschirmFuer(MZ, { profil: "chefin" }, new Date("2026-12-20T22:30:00Z"))).toBe(false);
    expect(v2PopulationAn()).toBe(true);
  });
});

describe("concept 17.3 · ⑤ défauts, fiche, clé AUS = app identique", () => {
  it("populationVorschlag : profils du pilote, une semaine du lundi suivant, écrans du pilote", () => {
    const pv = pilotVorschlag();
    const schl = Object.keys(pv.karte).filter((k) => pv.karte[k] === "pilot");
    const v = populationVorschlag("2026-12-18", schl);
    expect(v.von).toBe("2026-12-21");
    expect(v.bis).toBe("2026-12-27");
    expect(v.definition).toBe("profile=einsatzleiter,fuhrpark,chefin,master;von=2026-12-21;bis=2026-12-27");
    expect(Object.keys(v.karte).filter((k) => v.karte[k] === POPULATION_WERT).sort()).toEqual(schl.sort());
    expect(populationVorschlag("2026-12-20", []).von).toBe("2026-12-21");
    expect(populationVorschlag("kaputt", [])).toBe(null);
    // la carte proposée, posée : ouvre la Lage à la chefin le 22.12, à personne le 28.12, jamais au Mitarbeiter
    expect(bildschirmFuer("concept:v2_ecran_lage_1217", { profil: "chefin" }, v.karte, "2026-12-22")).toBe(true);
    expect(bildschirmFuer("concept:v2_ecran_lage_1217", { profil: "chefin" }, v.karte, "2026-12-28")).toBe(false);
    expect(bildschirmFuer("concept:v2_ecran_lage_1217", { profil: "mitarbeiter" }, v.karte, "2026-12-22")).toBe(false);
  });
  it("fiche : Profil en allemand, Empfehlung: an, Rückweg", () => {
    const f = lies("docs/schalter/concept-v2-population-1219.md");
    expect(f).toMatch(/\*\*Profil\*\* :/);
    expect(f).toMatch(/Empfehlung: an/);
    expect(f).toMatch(/\*\*Rückweg\*\*/);
    expect(f).toContain(POPULATION_SCHALTER);
  });
  it("aucun fichier de l'app n'importe population.js ni populationTor.js (clé AUS = app identique à l'octet)", () => {
    const dateien = execSync("git ls-files src", { cwd: WURZEL, encoding: "utf8" }).split("\n")
      .filter((f) => /\.(js|jsx|mjs)$/.test(f) && !f.includes("__tests__") && !PAIE.test(f) && !/v2\/pilot\/population(Tor)?\.js$/.test(f));
    const treffer = dateien.filter((f) => { try { return /from\s+["'][^"']*\/population(Tor)?(\.js)?["']/.test(lies(f)); } catch { return false; } });
    // C2-PILOT-BRANCHE (F36) : seul le modèle pur de la carte Pilot (lecture, derrière concept:v2_pilot_1218 AUS → null) le lit.
    expect(treffer).toEqual(["src/modules/v2/pilot/branche.js"]);
  });
});
