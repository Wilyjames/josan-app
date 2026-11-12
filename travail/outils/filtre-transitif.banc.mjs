// ============================================================
//  M2.chef-serveur-2 · 12.11.2026 — BANC du filtre transitif (règle des SOUS-PROCESSUS, trou t34-a …wrzp).
//  Lancer : node travail/outils/filtre-transitif.banc.mjs [chemin/du/filtre.mjs]   (sortie 0 = vert)
//  Arbre factice dans un dossier temporaire ; aucun navigateur, aucun réseau, rien n'est exécuté
//  des fichiers factices : le filtre ne fait que LIRE.
// ============================================================
import fs from "node:fs"; import os from "node:os"; import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const FILTRE = path.resolve(process.argv[2] || path.join(path.dirname(fileURLToPath(import.meta.url)), "filtre-transitif.mjs"));
const T = fs.mkdtempSync(path.join(os.tmpdir(), "filtre-banc-"));
const ecris = (p, s) => { fs.mkdirSync(path.dirname(path.join(T, p)), { recursive: true }); fs.writeFileSync(path.join(T, p), s); };
const CP = 'import { spawn, spawnSync, execFileSync } from "node:child_process";\nimport path from "node:path";\n';
const NAV = 'import { chromium } from "playwright";\nawait chromium.launch();\n';

ecris("package.json", '{"devDependencies":{"playwright":"1"}}');
ecris("scripts/nav.mjs", NAV);
ecris("scripts/sauber.mjs", "console.log(1);\n");
ecris("scripts/lance.sh", "#!/bin/bash\nnode scripts/nav.mjs\n");
ecris("t/helfer/_lauf.js", CP + 'const HIER = path.dirname(new URL(import.meta.url).pathname);\nexport const lauf = () => spawnSync(process.execPath, [path.join(HIER, "sonde.mjs")]);\n');
ecris("t/helfer/sonde.mjs", NAV);
const FAELLE = {
  "01-const.test.js": [true, CP + 'const SKRIPT = "scripts/nav.mjs";\nspawn(process.execPath, ["--import", "x", SKRIPT]);\n'],
  "02-helfer.test.js": [true, 'import { lauf } from "./helfer/_lauf.js";\nlauf();\n'],
  "03-each.test.js": [true, CP + 'const ROOT = process.cwd();\nconst ZU = ["scripts/sauber.mjs", "scripts/nav.mjs"];\nconst NUR_LESEN = { "scripts/sauber.mjs": 1 };\nit.each(ZU)("%s", (datei) => { spawnSync(process.execPath, [path.join(ROOT, datei)]); });\n'],
  "04-nur-gelesen.test.js": [false, CP + 'import fs from "node:fs";\nconst LESER = { "scripts/nav.mjs": "lu seulement" };\nconst t = fs.readFileSync("scripts/nav.mjs", "utf8");\nexecFileSync("git", ["status"]);\n'],
  "05-regex-text.test.js": [false, 'import fs from "node:fs";\nconst src = fs.readFileSync("scripts/nav.mjs", "utf8");\nexpect(src).toMatch(/import \\{ spawnSync \\} from "node:child_process";/);\n'],
  "06-package-json.test.js": [false, CP + 'const ROOT = process.cwd();\nconst p = JSON.parse(require("fs").readFileSync(path.join(ROOT, "package.json")));\nspawnSync("git", ["log"]);\n'],
  "07-import.test.js": [true, 'import "../scripts/nav.mjs";\n'],
  "08-sh.test.js": [true, CP + 'spawnSync("bash", ["scripts/lance.sh"]);\n'],
  "09-wrapper.test.js": [true, CP + 'const lancer = (d) => spawnSync(process.execPath, [d]);\nlancer("scripts/nav.mjs");\n'],
  "10-sauber-spawn.test.js": [false, CP + 'spawnSync(process.execPath, ["scripts/sauber.mjs"]);\n'],
};
for (const [n, [, src]] of Object.entries(FAELLE)) ecris("t/" + n, src);

const r = spawnSync(process.execPath, [FILTRE], { cwd: T, input: Object.keys(FAELLE).map((n) => "t/" + n).join("\n"), encoding: "utf8" });
const getroffen = new Set((r.stdout || "").split("\n").filter((l) => l.startsWith("NAV:")).map((l) => l.split(/\s+/)[1]));
let ok = 0, ko = 0;
console.log("filtre-transitif · banc (" + path.relative(process.cwd(), FILTRE) + ")");
if (r.status !== 0) { console.log("  KO  le filtre sort en " + r.status + "\n" + r.stderr); ko++; }
for (const [n, [soll]] of Object.entries(FAELLE)) {
  const ist = getroffen.has("t/" + n);
  if (ist === soll) { ok++; console.log(`  ok  ${n} : ${soll ? "attrapé" : "laissé (pas un lancement)"}`); }
  else { ko++; console.log(`  KO  ${n} : attendu ${soll ? "ATTRAPÉ" : "LAISSÉ"}, obtenu ${ist ? "attrapé" : "laissé"}`); }
}
fs.rmSync(T, { recursive: true, force: true });
console.log(`${ok} ok, ${ko} KO`);
process.exit(ko ? 1 : 0);
