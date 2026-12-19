// I154l (B, compte 2, 19.12.2026) — la part de PAIE du LAUF 4, figée pour code-anker et kontrollen.
// (a) les deux instantanés versionnés = la sortie du script (--check), et le script ne touche aucun chemin de paie (espion) ;
// (b) chaque ancre figée vit dans un fichier de paie, et chaque geste figé est celui d'une porte de paie (rien de plus) ;
// (c) contre-épreuve : un octet changé rougit --check ; une ancre hors paie ou un geste hors paie injectés rougissent (b).
import { describe, it, expect } from "vitest";
import { readFileSync, writeFileSync, copyFileSync, mkdtempSync, rmSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { istPaie } from "../../scripts/lib/paie-pfad.mjs";

const RACINE = join(__dirname, "..", "..");
const DIR = join(RACINE, "scripts", "c2-gate-sweep");
const SCRIPT = join(DIR, "lauf4-paie-gesperrt.mjs");
const SPION = join(DIR, "paie-spion.mjs");
const ANKER = join(DIR, "code-anker.paie-gesperrt.json");
const GESTEN = join(DIR, "kontrollen.paie-gesperrt.json");
const PAIE_PORTEN = new Set(JSON.parse(readFileSync(join(RACINE, "src", "diagnose", "gate-sweep.json"), "utf8")).tore.filter((t) => istPaie(t.datei || "")).map((t) => t.porte));
const porteVon = (id) => String(id).split("|")[3]?.replace(/#.*$/, "") || "";
const check = () => spawnSync(process.execPath, ["--import", SPION, SCRIPT, "--check"], { cwd: RACINE, encoding: "utf8" });

/** (b) Les entrées qui n'ont rien à faire dans les instantanés. */
const fremd = (anker, gesten) => [
  ...Object.entries({ ...anker.anker, ...anker.fuellen }).filter(([, ort]) => !istPaie(String(ort).replace(/:\d+$/, ""))).map(([n]) => `ancre ${n}`),
  ...Object.entries(gesten.gesten).filter(([id, g]) => !PAIE_PORTEN.has(porteVon(id)) || g.id !== id).map(([id]) => `geste ${id}`),
];

describe("I154l (B) — part de paie du LAUF 4 figée", () => {
  it("(a) --check : les deux instantanés sont à jour, 0 chemin de paie touché", () => {
    const r = check();
    expect(r.status, r.stderr.slice(-600)).toBe(0);
    expect(r.stderr.trim().split("\n").at(-1)).toBe("PAIE-SPION 0 imports 0");
  });
  it("(b) ancres dans la paie seulement, gestes des portes de paie seulement, listes non vides", () => {
    const a = JSON.parse(readFileSync(ANKER, "utf8")), g = JSON.parse(readFileSync(GESTEN, "utf8"));
    expect(Object.keys(a.anker).length).toBeGreaterThan(0);
    expect(Object.keys(g.gesten).length).toBeGreaterThan(0);
    expect(fremd(a, g)).toEqual([]);
  });
  it("(c) contre-épreuves", () => {
    const a = JSON.parse(readFileSync(ANKER, "utf8")), g = JSON.parse(readFileSync(GESTEN, "utf8"));
    expect(fremd({ ...a, anker: { ...a.anker, "plan-tag": "src/modules/plan/Plan.jsx:1" } }, g)).toEqual(["ancre plan-tag"]);
    const id = "2026-11-27|gf|passage|funktionenRepository.funktionenBestaetigen#kontrolle";
    expect(fremd(a, { gesten: { ...g.gesten, [id]: { id } } })).toEqual([`geste ${id}`]);
    // un octet changé dans l'instantané : --check rougit (copie sauvée puis remise, dans tous les cas)
    const bac = mkdtempSync(join(tmpdir(), "i154l-"));
    copyFileSync(ANKER, join(bac, "a.json"));
    try {
      writeFileSync(ANKER, readFileSync(ANKER, "utf8").replace("\"anker\": {", "\"anker\":  {"));
      expect(check().status).toBe(1);
    } finally { copyFileSync(join(bac, "a.json"), ANKER); rmSync(bac, { recursive: true, force: true }); }
    expect(check().status).toBe(0);
  });
});
