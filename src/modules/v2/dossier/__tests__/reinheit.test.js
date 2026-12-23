// V2 · T-A · Pureté : aucun moteur du dossier n'importe supabase, même transitivement ; aucun écran n'importe le lot.
import { describe, it, expect, vi } from "vitest";
import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { reinheit } from "../../kern/__tests__/reinheit.js";
import { readdirSync } from "node:fs";   // 22.12 (C2-GARDES-RETRAIT-4, point 9) : plus de filtre local de paie

const DIR = new URL("../", import.meta.url).pathname;
const MOTOREN = ["index.js", "beziehung.js", "graph.js", "identitaet.js", "segmente.js", "vorfall.js", "entscheidung.js", "einsatzDossier.js"];

describe("Pureté des moteurs (CONTRAT §1)", () => {
  for (const f of MOTOREN) {
    it(`${f} : aucun supabase, réseau ni stockage, même transitif`, () => {
      const r = reinheit(join(DIR, f));
      expect(r.verboten).toEqual([]);
      expect(r.dateien.some((x) => /lesen\//.test(x))).toBe(false);
    });
  }
  it("aucun .jsx dans le lot (pas d'UI)", () => {
    const alle = (d) => readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? alle(join(d, n)) : [join(d, n)]));
    expect(alle(DIR).filter((x) => x.endsWith(".jsx"))).toEqual([]);
  });
  it("aucun fichier hors de la V2 n'importe v2/dossier (clé AUS = app identique ; les moteurs V2 entre eux, oui)", () => {
    const SRC = new URL("../../../../", import.meta.url).pathname;
    const alle = (d) => readdirSync(d).flatMap((n) => {
      const p = join(d, n);
      // bancs exclus (hors bundle ; validé par COORD 19.12) : les bancs du compte 2 (zwei-tabs-c1 F48, relecture, c2-patchs-sql) appellent speicher.js en vrai
      if (/\/plan1222\/ville-chiffres\/(distinkt|warum)\.js$/.test(p)) return [];   // K9 V2 6.7, 5.3 : segmente.js et beziehung.js, purs, derrière planspiel:ville_chiffres_1222 AUS
      if (n === "node_modules" || p.includes("/src/modules/v2/") || p.includes("/__tests__/")) return [];
      return statSync(p).isDirectory() ? alle(p) : /\.(jsx?|mjs)$/.test(n) ? [p] : [];
    });
    const treffer = alle(SRC).filter((p) => /v2\/dossier/.test(readFileSync(p, "utf8")));
    // 22.12 (réunion de h94) : LISTE EXACTE des lecteurs du Planspiel, chacun derrière sa clé AUS (non chargé), avec les seuls noms importés
    const LESER = {
      "modules/planspiel1215/host/plan1222/ville-chiffres/distinkt.js": ["expositionZusammenfassung"],   // K9, planspiel:ville_chiffres_1222
      "modules/planspiel1215/host/plan1222/ville-chiffres/warum.js": ["beziehung"],
      "modules/planspiel1215/host/plan1222/ville-passation/lesen.js": ["dossierLesen"],   // K5, planspiel:ville_passation_1222 : une lecture
      "modules/planspiel1215/lesen/innen/modell1222/domaenen/_belegeW2.js": ["belegStand"],   // INNEN-W2, planspiel:innen_modell_1222
    };
    const namen = (p) => [...readFileSync(p, "utf8").matchAll(/import\s*\{([^}]*)\}\s*from\s*["'][^"']*v2\/dossier\/[^"']*["']/g)].flatMap((m) => m[1].split(",").map((x) => x.trim()));
    expect(Object.fromEntries(treffer.map((p) => [p.slice(SRC.length), namen(p)]))).toEqual(LESER);
  });
});
