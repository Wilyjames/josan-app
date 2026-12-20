// I154m (compte 2, 19.12.2026) — besoin C1 : docs/plan-1217/compte2/besoins/I154m/audit-cles/01-paie-regex-i-malohnsicht.patch.
// L'outil audit-cles.mjs (C1) filtre la paie AVANT lecture, mais sa regex n'a ni `/i` ni maLohnSicht.js : il ouvre
// src/components/LohnAusgleichHinweis.jsx, src/modules/statistik/components/LohnkostenAblage.jsx et src/modules/zeitbefund/maLohnSicht.js.
// Preuve SANS lancer l'outil sur le dépôt : une copie de l'outil tourne (--check, rien n'est écrit) dans un FAUX ARBRE temporaire
// (fichiers de paie factices), sous un espion qui compte chaque chemin de paie atteignant node:fs.
//   sans le patch → l'espion compte des lectures de paie (rouge) ; avec le patch → 0.
import { describe, it, expect } from "vitest";
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";

const RACINE = join(__dirname, "..", "..");
const OUTIL = "docs/plan-1217/outils/audit-cles.mjs";
const PATCH = readFileSync(join(RACINE, "docs/plan-1217/compte2/besoins/I154m/audit-cles/01-paie-regex-i-malohnsicht.patch"), "utf8");
const minus = PATCH.split("\n").filter((l) => l.startsWith("-") && !l.startsWith("---")).map((l) => l.slice(1));
const plus = PATCH.split("\n").filter((l) => l.startsWith("+") && !l.startsWith("+++")).map((l) => l.slice(1));
const ALT = minus.join("\n") + "\n", NEU = plus.join("\n") + "\n";

// L'outil tel qu'il est sur la tête : sans le patch, ou déjà patché (le banc reste juste après l'application par C1).
const QUELLE = readFileSync(join(RACINE, OUTIL), "utf8");
const ohnePatch = QUELLE.includes(NEU) ? QUELLE.replace(NEU, ALT) : QUELLE;
const mitPatch = QUELLE.includes(NEU) ? QUELLE : QUELLE.replace(ALT, NEU);

// La liste des chemins de paie (règles du compte 2), pour l'espion seulement.
const SPION = `import fs from "node:fs";
import { syncBuiltinESMExports } from "node:module";
const P = /(^|\\/)lohn[^/]*$|(^|\\/)src\\/lib\\/lohn[^/]*$|(^|\\/)src\\/modules\\/lohn(\\/|$)|(^|\\/)AbwesenheitenView\\.jsx$|(^|\\/)src\\/lib\\/woche\\.js$|(^|\\/)vertretungQuelle\\.js$|(^|\\/)lohnPruefung\\.js$|(^|\\/)maLohnSicht\\.js$|(^|\\/)docs\\/schalter\\/lohn-[^/]*$/i;
const lu = [];
for (const k of ["readFileSync", "openSync", "createReadStream"]) { const f = fs[k]; fs[k] = function (p, ...r) { if (typeof p === "string" && P.test(p.split("\\\\").join("/"))) lu.push(p); return f.call(this, p, ...r); }; }
syncBuiltinESMExports();
process.on("exit", () => process.stderr.write("\\nPAIE-LUE " + lu.length + " " + lu.map((p) => p.split("/").slice(-1)[0]).sort().join(",") + "\\n"));
`;

const FAUX = {
  "src/ok.js": 'export const X_SCHALTER = "demo:an";\nschalterAn("demo:an");\n',
  "src/components/LohnAusgleichHinweis.jsx": 'export const Y = "paie:factice";\n',
  "src/modules/statistik/components/LohnkostenAblage.jsx": 'export const Z = "paie:factice";\n',
  "src/modules/zeitbefund/maLohnSicht.js": 'export const W = "paie:factice";\n',
  "src/modules/lohn/repository.js": 'export const V = "paie:factice";\n',
  "src/lib/lohnsaetze.js": 'export const U = "paie:factice";\n',
  "supabase/migrations/20260101000000_x.sql": "select 1;\n",
  "docs/schalter/demo-an.md": "# `demo:an`\n\nRückweg : AUS.\n",
  "docs/schalter/lohn-factice.md": "# `lohn:factice`\n",
  "docs/schalter/ETAT-CIBLE.json": '{"eintraege":[]}\n',
  "docs/plan-1217/PROD-CLES-0519.tsv": "# vide\n",
};

function lauf(outilText) {
  const bac = mkdtempSync(join(tmpdir(), "i154m-"));
  try {
    for (const [rel, t] of Object.entries({ ...FAUX, [OUTIL]: outilText })) { mkdirSync(dirname(join(bac, rel)), { recursive: true }); writeFileSync(join(bac, rel), t); }
    writeFileSync(join(bac, "spion.mjs"), SPION);
    const r = spawnSync(process.execPath, ["--import", join(bac, "spion.mjs"), join(bac, OUTIL), "--check"], { cwd: bac, encoding: "utf8" });
    const m = /PAIE-LUE (\d+) ?(.*)$/m.exec(r.stderr);
    return { status: r.status, stderr: r.stderr, n: m ? Number(m[1]) : null, welche: m ? m[2] : "" };
  } finally { rmSync(bac, { recursive: true, force: true }); }
}

describe("I154m — audit-cles : la paie ne s'ouvre plus (faux arbre + espion)", () => {
  it("le patch se lit : une ligne PAIE retirée, la même ajoutée avec /i et maLohnSicht, rien d'autre retiré", () => {
    expect(minus).toHaveLength(1);
    expect(plus.at(-1)).toBe(minus[0].replace(/\/;$/, "|(^|\\/)maLohnSicht\\.js$/i;"));
    expect(ohnePatch).not.toBe(mitPatch);
  });
  it("ROUGE sans le patch : l'outil ouvre les 3 fichiers de paie factices que sa regex laisse passer", () => {
    const r = lauf(ohnePatch);
    expect(r.stderr).toMatch(/AUDIT-CLES-C\.md n'est pas à jour/);   // l'outil a bien tourné jusqu'au bout
    expect(r.n).toBe(3);
    expect(r.welche).toBe("LohnAusgleichHinweis.jsx,LohnkostenAblage.jsx,maLohnSicht.js");
  });
  it("VERT avec le patch : 0 lecture de paie, l'outil tourne jusqu'au bout", () => {
    const r = lauf(mitPatch);
    expect(r.stderr).toMatch(/AUDIT-CLES-C\.md n'est pas à jour/);
    expect(r.n, r.welche).toBe(0);
  });
});
