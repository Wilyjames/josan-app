// ============================================================
//  M2.t-serveur · T22 (12.11.2026) — le PLAN de fin des doubles écritures (docs/schalter/T22-PLAN.json)
//  reste vrai par rapport au code :
//    ① il couvre chaque domaine basculable (liste blanche de konfig, VERDRAHTETE_DOMAENEN, verlauf) ;
//    ② chaque étape « a_basculer » a ses bancs d'égalité KV = tables (fichiers présents), sa pose, son retour,
//       et une preuve staging en LECTURE SEULE ;
//    ③ un domaine à branche tables obsolète (TABLES_WEICHE_VERALTET) n'est jamais « a_basculer » ;
//    ④ une étape « a_basculer » ne s'appuie que sur une coupure qui EXISTE dans le client (kvAus du domaine,
//       ou schreib_zeile serveur) ; lohn et verwaltung, sans kvAus, ne peuvent pas l'être.
//  Pas de serveur, pas de réseau.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { VERDRAHTETE_DOMAENEN, TABLES_WEICHE_VERALTET } from "../../data/backendFlag.js";

const ROOT = process.cwd();
const PLAN = path.join(ROOT, "docs/schalter/T22-PLAN.json");
const plan = () => JSON.parse(fs.readFileSync(PLAN, "utf8"));
const konfigDomaenen = () => {
  const s = fs.readFileSync(path.join(ROOT, "supabase/functions/konfig/index.ts"), "utf8");
  const m = s.match(/const DOMAENEN = \[([\s\S]*?)\];/);
  return [...(m ? m[1] : "").replace(/\/\/[^\n]*/g, "").matchAll(/"([a-z_]+)"/g)].map((x) => x[1]);
};
const srcText = (() => {
  const out = [];
  const lauf = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name);
    if (e.isDirectory()) { if (e.name !== "__tests__") lauf(p); } else if (/\.(jsx?|mjs)$/.test(e.name) && !/\.test\./.test(e.name)) out.push(fs.readFileSync(p, "utf8")); } };
  lauf(path.join(ROOT, "src"));
  return out.join("\n");
})();

describe("T22 · plan de fin des doubles écritures", () => {
  it("le plan existe", () => { expect(fs.existsSync(PLAN)).toBe(true); });
  it("① il couvre chaque domaine basculable", () => {
    expect(fs.existsSync(PLAN)).toBe(true);
    const im = new Set(plan().domaines.map((d) => d.domaine));
    const soll = [...new Set([...konfigDomaenen(), ...VERDRAHTETE_DOMAENEN, "verlauf"])].sort();
    expect(soll.filter((d) => !im.has(d))).toEqual([]);
  });
  it("② chaque étape a_basculer : bancs d'égalité présents, pose, retour, preuve staging en lecture seule", () => {
    expect(fs.existsSync(PLAN)).toBe(true);
    const ordres = [];
    for (const d of plan().domaines.filter((x) => x.statut === "a_basculer")) {
      ordres.push(d.ordre);
      expect(d.preuve.length, d.domaine).toBeGreaterThan(0);
      for (const p of d.preuve) expect(fs.existsSync(path.join(ROOT, p)), `${d.domaine} : ${p}`).toBe(true);
      expect(d.pose && d.retour, d.domaine).toBeTruthy();
      expect(/\b(insert|update|delete|alter|drop|truncate)\b/i.test(d.preuve_staging || "x update"), `${d.domaine} preuve en lecture seule`).toBe(false);
    }
    expect(ordres).toEqual([...ordres].sort((a, b) => a - b));
    expect(ordres.length).toBeGreaterThan(0);
  });
  it("③ aucune branche tables obsolète n'est à basculer", () => {
    expect(fs.existsSync(PLAN)).toBe(true);
    for (const d of plan().domaines) if (d.domaine in TABLES_WEICHE_VERALTET) expect(d.statut, d.domaine).toBe("reste_kv");
  });
  it("④ a_basculer seulement si la coupure existe dans le client ou le serveur", () => {
    expect(fs.existsSync(PLAN)).toBe(true);
    for (const d of plan().domaines.filter((x) => x.statut === "a_basculer")) {
      const kvAus = new RegExp(`kvAus\\(\\s*["']${d.domaine}["']`).test(srcText);
      const zeile = /schreib_zeile\.plan_week/.test(d.pose || "") && /plan_week/.test(srcText);
      expect(kvAus || zeile, d.domaine).toBe(true);
    }
    for (const n of ["lohn", "verwaltung"]) {
      expect(new RegExp(`kvAus\\(\\s*["']${n}["']`).test(srcText), `${n} n'a pas de kvAus`).toBe(false);
      expect(plan().domaines.find((x) => x.domaine === n).statut).not.toBe("a_basculer");
    }
  });
  it("⑤ chaque domaine bloqué dit ce qui bloque (fichier:ligne qui existe) et qui doit le lever", () => {
    expect(fs.existsSync(PLAN)).toBe(true);
    const bloques = plan().domaines.filter((x) => x.statut === "bloque");
    expect(bloques.map((x) => x.domaine).sort()).toEqual(["lohn", "verlauf", "verwaltung"]);
    for (const d of bloques) {
      expect(d.qui_leve, `${d.domaine} : qui lève`).toBeTruthy();
      const refs = [...String(d.bloquant || "").matchAll(/((?:src|supabase)\/[\w./-]+\.(?:js|ts|sql)):(\d+)/g)];
      expect(refs.length, `${d.domaine} : fichier:ligne`).toBeGreaterThan(0);
      for (const [, f, l] of refs) {
        expect(fs.existsSync(path.join(ROOT, f)), f).toBe(true);
        expect(fs.readFileSync(path.join(ROOT, f), "utf8").split("\n").length, `${f}:${l}`).toBeGreaterThanOrEqual(Number(l));
      }
    }
  });
});
