// V2 · T-C · Pureté : aucun moteur du lot n'importe supabase, même transitivement ; aucun écran n'importe le lot (clé AUS = à l'octet).
import { describe, it, expect, vi } from "vitest";
import { readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { reinheit } from "../../kern/__tests__/reinheit.js";
import { SCHALTER } from "../index.js";
import { readdirSync } from "node:fs";   // 22.12 (C2-GARDES-RETRAIT-4, point 9) : plus de filtre local de paie

const DIR = resolve(__dirname, "..");
const motoren = readdirSync(DIR).filter((f) => f.endsWith(".js"));

describe("pureté des moteurs L5", () => {
  for (const f of motoren) {
    it(`${f} : aucune chaîne vers supabase, réseau ou stockage`, () => {
      const r = reinheit(join(DIR, f));
      expect(r.verboten).toEqual([]);
    });
  }
  it("aucun moteur n'importe lesen/ ni externeSuche", () => {
    for (const f of motoren) {
      const s = readFileSync(join(DIR, f), "utf8");
      expect(s).not.toMatch(/from\s+["']\.\/lesen\//);
      expect(s.replace(/\/\/.*$/gm, "")).not.toMatch(/externeSuche/);
    }
  });
});

describe("clé AUS = app identique", () => {
  it(`la clé s'appelle ${SCHALTER}`, () => expect(SCHALTER).toBe("concept:v2_resilienz_1216"));
  it("aucun fichier hors de v2/resilienz n'importe le lot", () => {
    const src = resolve(DIR, "../../..");
    const treffer = [];
    const lauf = (d) => {
      for (const n of readdirSync(d)) {
        const p = join(d, n);
        if (p.startsWith(DIR)) continue;
        if (statSync(p).isDirectory()) { if (n !== "node_modules" && n !== "__tests__") lauf(p); continue; }   // DOSSIER (19.12) : les bancs ne sont pas l'app (même règle que dossier/reinheit, validée COORD)
        if (!/\.(jsx?|mjs)$/.test(n)) continue;
        if (/v2\/resilienz/.test(readFileSync(p, "utf8")) && !p.endsWith("planspiel1215/host/konzeptInverseModell1221.js") && !p.endsWith("planspiel1215/host/baustelleWeg1222.js")) treffer.push(p);   // + T7 (22.12, clé planspiel:baustelle_weg_1222 AUS)   // + C2-PS-KONZEPT-KRISE P3 (21.12, clé planspiel:konzept_inverse_1221 AUS) : 8.3 Einzelpunkte dans le Planspiel
      }
    };
    lauf(src);
    // 22.12 (réunion de h94) : LISTE EXACTE — trois fichiers de la ville lisent le dernier moment utile (letzterMoment.js, pur), clés AUS (non chargés) :
    // ville-entscheidungen (planspiel:ville_entscheidungen_1222), ville-fristen (planspiel:ville_fristen_1222)
    const VILLE = ["ville-entscheidungen/auftrag.js", "ville-entscheidungen/lage.js", "ville-fristen/optionen.js"].map((n) => join(src, "modules/planspiel1215/host/plan1222", n));
    expect(treffer.sort()).toEqual(VILLE);
    for (const f of VILLE) expect([...readFileSync(f, "utf8").matchAll(/from\s*["'][^"']*v2\/resilienz\/([^"']+)["']/g)].map((m) => m[1]), f).toEqual(["letzterMoment.js"]);
  });
  it("aucun .jsx dans le lot (aucune UI)", () => {
    const alle = [];
    const lauf = (d) => { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) lauf(p); else alle.push(n); } };
    lauf(DIR);
    expect(alle.filter((n) => n.endsWith(".jsx"))).toEqual([]);
  });
});
