// ============================================================
//  M1.allumage (13.11.2026) — CONTRÔLE VISUEL de la Lage chefin (règle du propriétaire 16:54Z ; nav37b …apy1).
//  ÉTAT EXACT DE LA PROD (nav37 …8pr0) : --prod-stand = les 17 clés E9 SAUF josan.vorwarnen et josan.arbzg_tor = "aus".
//  Arbre = prod ac4659d5b8 + bancs. Pilote vorwarnung-rendu.mjs --ein --prod-stand --nur-lage (reste : les 17 clés E9
//  (dont smart.morgen_abend, déjà EIN en prod, et josan.vorwarnen, état visé après allumage).
//  Matrice 390 et 1440 px × clair et sombre. Cartes : heute-zuerst, ketten, fristketten, relais, radar.
//  Jugé ABSOLU : présente, visible, aucun bouton natif, rien de collé, polster ≥ 16 px, pas de texte répété, focus visible,
//  thème appliqué, aucun débordement horizontal, 0 sortie. Captures : $BANK_TMP/sicht-hz-bilder/ein-<B>-<hell|dunkel>-<carte>.png
//  et …-seite.png (pleine page). On REGARDE aussi les captures.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const TMP = process.env.BANK_TMP || os.tmpdir();
const DIST = path.join(TMP, "sicht-hzp-dist");
const BILDER = path.join(TMP, "sicht-hzp-bilder");
const SKRIPT = path.join("src", "__tests__", "rendu-vorwarnung", "vorwarnung-rendu.mjs");
const MATRIX = [[390, false], [390, true], [1440, false], [1440, true]];
const KARTEN = ["heute-zuerst", "ketten", "fristketten", "relais", "radar"];
const lauf = (args) => {
  const a = execFileSync(process.execPath, [SKRIPT, "--dist", DIST, "--bilder", BILDER, "--ein", "--prod-stand", "--nur-lage", ...args],
    { env: { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(VITEST|VITE_TEST|TEST$|NODE_ENV$|MODE$)/.test(k))), TZ: "Europe/Berlin" },
      encoding: "utf8", timeout: 1700000, maxBuffer: 1 << 26 });
  return JSON.parse(a.split("\n").find((z) => z.startsWith("ERGEBNIS ")).slice("ERGEBNIS ".length));
};
const R = {};
beforeAll(() => {
  let erst = true;
  for (const [b, d] of MATRIX) { R[`${b}-${d}`] = lauf(["--breite", String(b), ...(d ? ["--dunkel"] : []), ...(erst ? ["--neu-bauen"] : [])]); erst = false; }
  try { fs.writeFileSync(path.join(TMP, "sicht-hzp-ergebnis.json"), JSON.stringify(R, null, 1)); } catch { /* rapport seul */ }
}, 7200000);

for (const [b, d] of MATRIX) {
  describe(`Lage chefin · ${b} px · ${d ? "sombre" : "clair"}`, () => {
    it("ouverte, thème appliqué, aucun débordement, 0 sortie", () => {
      const r = R[`${b}-${d}`];
      expect(r.fehler).toBeUndefined();
      expect(r.lage).toBe(true);
      expect(r.thema).toBe(d ? "dark" : "light");
      expect(r.fremd).toEqual([]);
      expect(r.breite.scroll, "débordement horizontal").toBeLessThanOrEqual(r.breite.sicht);
    });
    for (const k of KARTEN) {
      it(`carte ${k} : présente, polster ≥ 16 px, rien de collé, aucun bouton natif, focus visible`, () => {
        const m = R[`${b}-${d}`].karten[k];
        expect(m && m.da, `${k} présente`).toBe(true);
        expect(m.sichtbar, `${k} visible`).toBe(true);
        expect(m.nativ, `${k} : boutons natifs`).toEqual([]);
        expect(m.kleber, `${k} : textes collés au bord`).toEqual([]);
        expect(m.wiederholt, `${k} : texte répété`).toEqual([]);
        expect(m.fokus.filter((f) => !f.sichtbar), `${k} : focus invisible`).toEqual([]);
        expect(m.nah, `${k} : à moins de 16 px du bord`).toEqual([]);
        expect(m.polsterL).toBeGreaterThanOrEqual(16);
        expect(m.polsterR).toBeGreaterThanOrEqual(16);
      });
    }
  });
}
