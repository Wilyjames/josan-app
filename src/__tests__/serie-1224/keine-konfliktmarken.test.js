// SÉRIE (24.12.2026, COORD4) — aucune marque de conflit de git dans src, scripts, supabase et docs/schalter. Un fichier généré
// (css-kritisch-1221.gen.json) en portait une après une réunion : plus de JSON lisible, et rien ne le disait.
// Cherchées en début de ligne : l'ouverture, la base (diff3) et la fermeture, sept signes puis une espace ou la fin. La ligne du milieu
// (sept « = ») n'est pas cherchée seule : des titres en portent ; sans ouverture ni fermeture elle n'est pas un conflit.
import { describe, it, expect } from "vitest";
import { spawnSync } from "node:child_process";
import fs from "node:fs"; import os from "node:os"; import path from "node:path";

const ORTE = ["src", "scripts", "supabase", "docs/schalter"];
const MARKE = `^(${["<", "[|]", ">"].map((z) => `${z}{7}`).join("|")})( |\r?$)`;

/** « fichier:ligne » de chaque marque, fichiers suivis et neufs. Une recherche en panne lève : elle ne vaut pas « rien trouvé ». */
function marken(cwd, orte, dazu = []) {
  const r = spawnSync("git", ["grep", "-nIE", ...dazu, "--untracked", "-e", MARKE, "--", ...orte], { cwd, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0 && r.status !== 1) throw new Error(`git grep n'a pas répondu (${r.status}) ${r.stderr}`);
  return r.stdout.split("\n").filter(Boolean).map((z) => z.split(":").slice(0, 2).join(":"));
}

describe("aucune marque de conflit", () => {
  it("src, scripts, supabase, docs/schalter", () => {
    for (const o of ORTE) expect(fs.existsSync(o), o).toBe(true);
    expect(marken(process.cwd(), ORTE), "conflit pas réglé : ouvrir le fichier, choisir, régénérer s'il est généré").toEqual([]);
  });
  it("contre-épreuve : les trois marques sont vues, un titre et un texte non", () => {
    const d = fs.mkdtempSync(path.join(os.tmpdir(), "marken-"));
    try {
      const m = (z) => z.repeat(7);
      spawnSync("git", ["init", "-q"], { cwd: d });
      fs.writeFileSync(path.join(d, "a.json"), `{\n${m("<")} HEAD\n1\n${m("|")} abc\n0\n${m("=")}\n2\n${m(">")} d8a8\n}\n`);
      fs.writeFileSync(path.join(d, "b.md"), `Titre\n${m("=")}\n  ${m("<")} en retrait\n${m("<")}< huit\n`);
      expect(marken(d, ["."])).toEqual(["a.json:2", "a.json:4", "a.json:8"]);
    } finally { fs.rmSync(d, { recursive: true, force: true }); }
  });
});
