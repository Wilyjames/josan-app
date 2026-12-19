// V2 · T-C · Pureté : aucun moteur du lot n'importe supabase, même transitivement ; aucun écran n'importe le lot (clé AUS = à l'octet).
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readdirSync, readFileSync, statSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { join, resolve } from "node:path";
import { reinheit } from "../../kern/__tests__/reinheit.js";
import { SCHALTER } from "../index.js";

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
        if (/v2\/resilienz/.test(readFileSync(p, "utf8"))) treffer.push(p);
      }
    };
    lauf(src);
    expect(treffer).toEqual([]);
  });
  it("aucun .jsx dans le lot (aucune UI)", () => {
    const alle = [];
    const lauf = (d) => { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) lauf(p); else alle.push(n); } };
    lauf(DIR);
    expect(alle.filter((n) => n.endsWith(".jsx"))).toEqual([]);
  });
});
