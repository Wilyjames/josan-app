// ============================================================
//  BANC · K3/fn-assistent, tour 3.
//  B1 : le ctxFuer d'App.jsx (l.5973 et 6167) ne porte plus de paramètre `dd`
//       inutilisé ; le contexte est le même pour tous les jours.
//  M2 : la garde « plan » (a) précède TOUTE lecture du monde et (b) vit aussi
//       DANS chaque famille (fachFrageStellen appelé seul) : les deux se
//       testent, pour qu'aucun des deux ne puisse disparaître en silence.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { frageStellen } from "../faktenraum.js";
import { fachFrageStellen, fachDarfPlan, FACH } from "../fachfragen.js";
import { FRAGEN } from "../faktenraum.js";
import { ansichtenVon, DROLE_LABEL, istProfil } from "../../roles.js";
import { setRechteZeilen } from "../../rechteSpeicher.js";
import { welt as basisWelt } from "./s8-welt.js";

const SRC = fs.readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8").split("\n");
const OHNE_PROFIL = { drole: null, person: { name: "Ma Ter" } };
const FRAGEN4 = [
  ["Was wäre wenn Adel Muster ausfällt?", "simulation"],
  ["Auffälligkeiten?", "anomalie"],
  ["Vergleiche Oktober mit September", "vergleich"],
  ["Monatsabschluss Schritt für Schritt", "prozedur"],
];

describe("B1 · ctxFuer sans paramètre inutile (App.jsx 5973 et 6167)", () => {
  for (const n of [5973, 6167]) {
    it("ligne " + n + " : ctxFuer sans paramètre inutile, par le module partagé", () => {
      expect(SRC[n - 1]).toContain("ctxFuer:assistentCtxFuer({data,");
      expect(SRC[n - 1]).not.toContain("ctxFuer:(dd)=>");
    });
  }
  it("le nombre de lignes d'App.jsx est inchangé", () => {
    expect(fs.readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8").split("\n").length - 1).toBe(22520);
  });
});

describe("M2 · la garde « plan » avant toute lecture", () => {
  const lesen = () => new Proxy({}, { get(_, k) { if (typeof k === "symbol") return undefined; throw new Error("monde lu : " + String(k)); } });
  for (const [q, art] of FRAGEN4) {
    it(`« ${art} » sans profil : refus nommé, et le monde n'est PAS lu`, () => {
      const e = frageStellen(q, OHNE_PROFIL, lesen());
      expect(e.erkannt).toBe(true);
      expect(e.frage).toBe(art);
      expect(e.refus).toMatchObject({ code: "kein_recht" });
      expect(e.antwort).toBeNull();
    });
    it(`« ${art} » : la famille refuse aussi seule (fachFrageStellen), profil absent`, () => {
      const e = fachFrageStellen(q, OHNE_PROFIL, basisWelt(), { personen: [] });
      expect(e.refus, art).toMatchObject({ code: "kein_recht" });
      expect(e.antwort, art).toBeNull();
    });
    it(`« ${art} » : kontext null refuse aussi`, () => {
      const e = fachFrageStellen(q, null, basisWelt(), { personen: [] });
      expect(e.refus, art).toMatchObject({ code: "kein_recht" });
    });
  }
  it("le témoin : un profil qui a le plan est servi", () => {
    const e = frageStellen("Auffälligkeiten?", { drole: "einsatzleiter", person: { name: "E M" } }, basisWelt());
    expect(e.refus).toBeNull();
    expect(e.antwort).not.toBeNull();
  });
});

// MA2 (relecture K3-t3) : la garde « plan » de frageStellen (faktenraum.js:1236)
// et le droit de chaque famille non procédurale sont LE MÊME prédicat. Le
// mutant qui retire la première est donc ÉQUIVALENT : le refus tombe au même
// endroit, avant toute lecture du monde. Ce banc tient l'équivalence : si une
// famille change de droit, il rougit, et la garde redevient à banquer.
describe("MA2 · la garde « plan » et le droit de famille : un seul prédicat", () => {
  it("les familles non procédurales jugent par fachDarfPlan", () => {
    for (const art of [FACH.VERGLEICH, FACH.SIMULATION, FACH.ANOMALIE]) expect(FRAGEN[art].darf, art).toBe(fachDarfPlan);
  });
  it("pour chaque profil (et sans profil), même verdict que « plan » dans les vues", () => {
    const profile = [...Object.keys(DROLE_LABEL), "", null, "mitarbeiter", "inconnu"];
    expect(profile.length).toBeGreaterThan(10);
    for (const d of profile) expect(!fachDarfPlan({ drole: d }), String(d)).toBe(ansichtenVon(String(d || "")).includes("plan"));
  });
});

// Relecture K3-t4 : le second cas MA2 était dégénéré (la vue « plan » est dans
// le socle des 15 profils : il ne séparait que « profil » de « sans profil »).
// Ici la matrice (role_permissions) RETIRE « plan » à des profils réels :
// l'équivalence doit tenir aussi pour eux, et un profil HORS socle est refusé
// avant toute lecture du monde.
describe("MA2 · un profil réel SANS la vue « plan » (matrice role_permissions)", () => {
  const MATRIX = [
    { rolle: "geschaeftsfuehrung", permission: "ansicht.plan" },
    { rolle: "administrator", permission: "ansicht.plan" },
  ];
  // Une AUTRE vue du socle commun (sans matrice) : l'Einsatzleiter la garde sous la matrice.
  const socle = () => Object.keys(DROLE_LABEL).filter((d) => istProfil(d)).map((d) => ansichtenVon(d))
    .reduce((a, v) => a.filter((x) => v.includes(x)));
  const mitMatrix = (fn) => { setRechteZeilen(MATRIX); try { return fn(); } finally { setRechteZeilen([]); } };
  it("non dégénéré : des profils réels avec ET sans la vue « plan »", () => mitMatrix(() => {
    const profile = Object.keys(DROLE_LABEL).filter((d) => istProfil(d));
    const mit = profile.filter((d) => ansichtenVon(d).includes("plan"));
    const ohne = profile.filter((d) => !ansichtenVon(d).includes("plan"));
    expect(mit).toContain("chefin");
    expect(ohne).toContain("einsatzleiter");
    expect(ohne.length).toBeGreaterThan(3);
  }));
  it("pour chaque profil, fachDarfPlan suit la vue « plan » de la matrice (pas une autre vue du socle)", () => {
    const andereVue = socle().filter((v) => v !== "plan")[0];
    mitMatrix(() => {
    expect(ansichtenVon("einsatzleiter"), "l'Einsatzleiter garde une autre vue du socle").toContain(andereVue);
    for (const d of Object.keys(DROLE_LABEL)) expect(!fachDarfPlan({ drole: d }), d).toBe(ansichtenVon(d).includes("plan"));
    const andere = socle().filter((v) => v !== "plan");
    expect(andere.length, "le socle a d'autres vues que plan").toBeGreaterThan(0);
    expect(fachDarfPlan({ drole: "einsatzleiter" })).toMatchObject({ code: "kein_recht" });
    });
  });
  for (const [q, art] of FRAGEN4) {
    it(`« ${art} » par un Einsatzleiter privé de « plan » : refus nommé, le monde n'est PAS lu`, () => mitMatrix(() => {
      const lesen = new Proxy({}, { get(_, k) { if (typeof k === "symbol") return undefined; throw new Error("monde lu : " + String(k)); } });
      const e = frageStellen(q, { drole: "einsatzleiter", person: { name: "Erika Muster" } }, lesen);
      expect(e.refus).toMatchObject({ code: "kein_recht" });
      expect(e.antwort).toBeNull();
    }));
  }
});
