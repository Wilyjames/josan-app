// M1.ba-01 · 12.11 · défaut 3 (ordre du propriétaire, A …2d8a) : FUNKTION_VERSION n'a pas été montée dans admin-accounts, notify, backfill
// après AUS-02..05 (m2/zero-aus-02-edge-1111 @9639cf7574). Le déployeur ne pouvait pas savoir que la fonction en ligne n'était pas la source.
// Ce banc lie la version DÉCLARÉE à la SOURCE : empreinte sha256 de index.ts sans la ligne FUNKTION_VERSION, registre supabase/functions/FUNKTION_VERSIONEN.json.
// Rouge avant (AUS fusionné, versions de la prod 33) ; vert après la montée.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { empreinte, version, lire } from "../../../scripts/funktion-version-empreinte.mjs";

const REG = JSON.parse(fs.readFileSync(new URL("../../../supabase/functions/FUNKTION_VERSIONEN.json", import.meta.url), "utf8"));
const FN = Object.keys(REG.funktionen);

describe("défaut 3 · la version déclarée d'une fonction edge suit sa source", () => {
  it("garde-fou : le registre suit au moins admin-accounts, notify et backfill", () => {
    for (const f of ["admin-accounts", "notify", "backfill"]) expect(FN).toContain(f);
  });
  for (const f of FN) {
    it(`${f} : FUNKTION_VERSION est déclarée, et c'est la dernière version du registre`, () => {
      const src = lire(f); const h = REG.funktionen[f]; const letzte = h[h.length - 1];
      expect(version(src), `${f} : aucune ligne FUNKTION_VERSION = "…"`).toBeTruthy();
      expect(version(src)).toBe(letzte.version);
    });
    it(`${f} : l'empreinte de la source est celle de la dernière entrée (sinon : source changée sans nouvelle version)`, () => {
      const h = REG.funktionen[f];
      expect(empreinte(lire(f)), `${f} : la source a changé — monter FUNKTION_VERSION et ajouter une entrée au registre`).toBe(h[h.length - 1].sha256);
    });
    it(`${f} : une version ne nomme qu'UNE source (pas de nouvelle empreinte sous une version déjà vue)`, () => {
      const h = REG.funktionen[f]; const vu = new Map();
      for (const e of h) { if (vu.has(e.version)) expect(vu.get(e.version), `${f} : « ${e.version} » nomme deux sources`).toBe(e.sha256); vu.set(e.version, e.sha256); }
      expect(new Set(h.map((e) => e.sha256)).size).toBe(h.length);
    });
  }
});
