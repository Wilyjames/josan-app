// ============================================================
//  18.12.2026 · ROUGES chunk — LA CHAÎNE CLOUD GARDE LES ASSETS DU BUILD D'AVANT.
//  Prod, 19:57:02Z (event_log system.client_fehler, einsatzleiter, Grenze) : « error loading dynamically imported
//  module: …/assets/PlanungsPanel-D-7LHyHO.js » — un onglet ouvert avant la pose demande un chunk disparu.
//  CAUSE : les scripts npm `deploy*` jouent guard → scripts/deploy-alte-assets.mjs <cible> → wrangler deploy ;
//  scripts/pose/pose-cloud.sh (la chaîne posée depuis le cloud) sautait l'étape du milieu : chaque pose cloud
//  publiait dist/ seul, et les /assets/ du build précédent disparaissaient à la seconde.
//  Banc STATIQUE (rien n'est publié, aucun réseau) : dans pose-cloud.sh, chaque `wrangler deploy` est précédé,
//  pour SA cible, du garde-fou puis de deploy-alte-assets — le même ordre que package.json.
// ============================================================
import fs from "node:fs";
import { describe, it, expect } from "vitest";

const SH = fs.readFileSync("scripts/pose/pose-cloud.sh", "utf8");
const zeilen = SH.split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
const idx = (re, ab = 0) => { for (let i = ab; i < zeilen.length; i++) if (re.test(zeilen[i])) return i; return -1; };

function kette(ziel) {
  const deploy = ziel === "staging" ? /"\$\{WRANGLER\[@\]\}" deploy --config wrangler\.staging\.jsonc/ : /"\$\{WRANGLER\[@\]\}" deploy\s*$/;
  const d = idx(deploy);
  const g = idx(new RegExp(`^node scripts/deploy-guard\\.mjs ${ziel}$`));
  const a = idx(new RegExp(`^node scripts/deploy-alte-assets\\.mjs ${ziel}$`));
  return { d, g, a };
}

describe("pose-cloud.sh : guard → deploy-alte-assets → wrangler deploy, pour chaque cible", () => {
  for (const ziel of ["staging", "produktion"]) {
    it(`${ziel} : les anciens assets sont repris AVANT la publication, APRÈS le garde-fou`, () => {
      const { d, g, a } = kette(ziel);
      expect(d, "wrangler deploy présent").toBeGreaterThan(-1);
      expect(g, "garde-fou présent").toBeGreaterThan(-1);
      expect(a, `node scripts/deploy-alte-assets.mjs ${ziel} présent`).toBeGreaterThan(-1);
      expect(g).toBeLessThan(a);
      expect(a).toBeLessThan(d);
    });
  }
  it("même ordre que package.json (deploy, deploy:staging)", () => {
    const pkg = JSON.parse(fs.readFileSync("package.json", "utf8")).scripts;
    expect(pkg.deploy).toMatch(/deploy-guard\.mjs produktion && node scripts\/deploy-alte-assets\.mjs produktion && npx wrangler deploy/);
    expect(pkg["deploy:staging"]).toMatch(/deploy-guard\.mjs staging && node scripts\/deploy-alte-assets\.mjs staging && npx wrangler deploy --config wrangler\.staging\.jsonc/);
  });
  it("le mode pruefen ne reprend rien (il ne publie rien)", () => {
    const p = SH.slice(SH.indexOf('if [ "$MODE" = "pruefen" ]'), SH.indexOf('if [ "$MODE" = "staging" ]'));
    expect(p).not.toMatch(/deploy-alte-assets/);
  });
});
