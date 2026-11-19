// ============================================================
//  19.11.2026 · NOMS-3g partie D — LES 13 PROTÉGÉS RESTENT DANS L'ARBRE.
//
//  Décision M3 (bus m5f8) : on ne sort pas les fichiers BEWEIS ni KONSTATE
//  (règle permanente ; KONSTATE est append-only). Ils restent sur une liste
//  d'autorisation, comme les pages légales. Ce banc fixe cette liste :
//    ① exactement ces 13 chemins, tous des BEWEIS-* / KONSTATE, aucun en
//      double, aucun dans les listes de NOMS-3g (sortis ou gardés) ;
//    ② tous présents dans l'arbre ;
//    ③ leurs octets relevés le 19.11 ne changent pas : le md5 des TAILLE
//      premiers octets reste celui relevé (un ajout en fin de fichier passe,
//      une réécriture de ce qui existe échoue).
//  Le banc ne lit le contenu que pour le hacher ; il n'affiche rien.
//  Ajouter un chemin ici = décision du propriétaire, pas d'un lot.
// ============================================================
import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve, basename } from "node:path";

const RACINE = resolve(__dirname, "../../..");

// [chemin, taille relevée (octets), md5 de ces octets] — base e27d61b295
const PROTEGES = [
  ["docs/AUTOPILOT/V10/REGISTER/KONSTATE.jsonl", 3671161, "049aa244296f97d868e3597352a6ef05"],
  ["docs/AUTOPILOT/VT2609/LAUF-4/BEWEIS-2026-11-26.jsonl", 9563987, "452ed081bea5a95e1a63587b04a8140d"],
  ["docs/AUTOPILOT/VT2609/LAUF-4/BEWEIS-2026-11-27.jsonl", 1647828, "3f0a73264226b2c55a078e36bdd66a25"],
  ["docs/AUTOPILOT/VT2609/LAUF-4/BEWEIS-2026-11-28.jsonl", 2636535, "b641e22fecbcc741cae5791299d94129"],
  ["docs/AUTOPILOT/VT2609/LAUF-4/BEWEIS-2026-11-29.jsonl", 2199774, "aed0a3fa8f1b2fb50e153fb116d42baa"],
  ["docs/AUTOPILOT/VT2609/LAUF-4/BEWEIS-2026-11-30.jsonl", 2220300, "dda4bb7dd2b160a076047df2f236e3e6"],
  ["docs/AUTOPILOT/VT2609/LAUF-4/BEWEIS-BANC-2026-11-26.jsonl", 2299814, "3066892f3e4c6ad5cf8f0201f76a5967"],
  ["docs/AUTOPILOT/VT2609/PROBE/U-SCHIRME/BEWEIS-U-assistent-befehl.jsonl", 6605, "e6d3ae21c3f9926a8ed2f3d7f243bd91"],
  ["docs/AUTOPILOT/VT2609/PROBE/U-SCHIRME/BEWEIS-U-datencenter-zu-klaeren.jsonl", 2512, "c509d6eb9e6bfff84bfe1b09b6387f5b"],
  ["docs/AUTOPILOT/VT2609/PROBE/U-SCHIRME/BEWEIS-U-dokument-ansicht.jsonl", 35359, "1825e43b81e17611d90f5303d745b577"],
  ["docs/AUTOPILOT/VT2609/PROBE/U-SCHIRME/BEWEIS-U-machbarkeit.jsonl", 15922, "fa3c8f9b41d0abb56f8bc1fe760dfbe2"],
  ["docs/AUTOPILOT/VT2609/PROBE/U-SCHIRME/BEWEIS-U-unterkunft-entscheidung.jsonl", 19930, "41be73d4f192829fb22821b5ee08c518"],
  ["docs/AUTOPILOT/VT2609/PROBE/U-SCHIRME/BEWEIS-U-zeiterfassung.jsonl", 36257, "d0f20f92fd8a17411cf297860abc1e01"],
];

const md5Debut = (abs, n) => createHash("md5").update(readFileSync(abs).subarray(0, n)).digest("hex");

describe("NOMS-3g D — les 13 protégés, liste d'autorisation", () => {
  it("① exactement 13 chemins, tous BEWEIS-* ou KONSTATE, hors des listes 3g", () => {
    const chemins = PROTEGES.map(([p]) => p);
    expect(chemins.length).toBe(13);
    expect(new Set(chemins).size).toBe(13);
    expect(chemins.filter((p) => !/^(BEWEIS-.*|KONSTATE)\.jsonl$/.test(basename(p)))).toEqual([]);
    const banc3g = readFileSync(join(__dirname, "noms-3g-generes-hors-depot.test.js"), "utf8");
    expect(chemins.filter((p) => banc3g.includes(`"${p}"`))).toEqual([]);
  });

  it("② les 13 sont dans l'arbre", () => {
    expect(PROTEGES.filter(([p]) => !existsSync(join(RACINE, p))).map(([p]) => p)).toEqual([]);
  });

  it("③ ce qui existait au relevé n'est pas réécrit (ajout en fin permis)", () => {
    const ecarts = [];
    for (const [p, taille, md5] of PROTEGES) {
      const abs = join(RACINE, p);
      if (!existsSync(abs)) continue;
      if (readFileSync(abs).length < taille) { ecarts.push(`${p} : raccourci`); continue; }
      if (md5Debut(abs, taille) !== md5) ecarts.push(`${p} : réécrit`);
    }
    expect(ecarts).toEqual([]);
  });
});
