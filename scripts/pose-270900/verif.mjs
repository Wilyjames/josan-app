#!/usr/bin/env node
// B.apres · 08.11.2026 — VÉRIF PGlite DU KIT DE POSE 20261108270900 (LOCAL SEULEMENT).
// Fabrique un arbre jetable (git worktree, dossier temporaire) à partir de HEAD, y ajoute la
// migration 270900 et le banc B.sondes depuis <ref> (défaut 88eef738c7, coord/b-rouges-sondes),
// puis joue, AVEC et SANS la migration :
//   - src/__tests__/pose-270900/nicht-regression-270900.test.js  (attendu : ROUGE sans, VERT avec)
//   - src/__tests__/ma-heute-srv/uk-berlin-tag-wanduhr-pglite.test.js (B.sondes, avec seulement)
// Aucune connexion réseau, aucun SQL hors PGlite. Usage : node scripts/pose-270900/verif.mjs [ref]
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import process from "node:process";

const ref = process.argv[2] || "88eef738c7";
const MIGF = "supabase/migrations/20261108270900_w532_uk_berlin_tag_ohne_timestamp_date.sql";
const BANC_B = "src/__tests__/ma-heute-srv/uk-berlin-tag-wanduhr-pglite.test.js";
const BANC_NR = "src/__tests__/pose-270900/nicht-regression-270900.test.js";
const git = (...a) => execFileSync("git", a, { encoding: "utf8" });
const root = git("rev-parse", "--show-toplevel").trim();
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "pose-270900-"));
const wt = path.join(tmp, "arbre");
execFileSync("git", ["-C", root, "worktree", "add", "-q", "--detach", wt, "HEAD"], { stdio: "ignore" });
// le banc de non-régression tel qu'il est dans l'arbre de travail (commité ou non)
fs.mkdirSync(path.dirname(path.join(wt, BANC_NR)), { recursive: true });
fs.copyFileSync(path.join(root, BANC_NR), path.join(wt, BANC_NR));
fs.symlinkSync(path.join(root, "node_modules"), path.join(wt, "node_modules"));
const vitest = (fichiers) => spawnSync("node", ["node_modules/vitest/vitest.mjs", "run", ...fichiers], { cwd: wt, encoding: "utf8", env: { ...process.env, CI: "1" } });
const zeile = (nom, r, attendu) => {
  const ok = (r.status === 0) === attendu;
  console.log(`| ${nom} | EXIT ${r.status} | attendu ${attendu ? "VERT" : "ROUGE"} | ${ok ? "OK" : "ÉCART"} |`);
  if (!ok) console.log((r.stdout + r.stderr).split("\n").filter((l) => /FAIL|×|Error/.test(l)).slice(0, 8).join("\n"));
  return ok;
};
let gut = true;
try {
  console.log(`arbre ${git("rev-parse", "--short=10", "HEAD").trim()} + ${MIGF} @ ${ref}\n`);
  console.log("| cas | code | attente | verdict |\n|---|---|---|---|");
  gut = zeile("sans 270900 · non-régression", vitest([BANC_NR]), false) && gut;
  fs.writeFileSync(path.join(wt, MIGF), git("show", `${ref}:${MIGF}`));
  fs.mkdirSync(path.dirname(path.join(wt, BANC_B)), { recursive: true });
  if (!fs.existsSync(path.join(wt, BANC_B))) fs.writeFileSync(path.join(wt, BANC_B), git("show", `${ref}:${BANC_B}`));
  gut = zeile("avec 270900 · non-régression", vitest([BANC_NR]), true) && gut;
  gut = zeile("avec 270900 · banc B.sondes (bornes, DST)", vitest([BANC_B]), true) && gut;
  const r = spawnSync("node", ["node_modules/vitest/vitest.mjs", "run", BANC_B], { cwd: wt, encoding: "utf8", env: { ...process.env, CI: "1", UKB_MUTANT: "FUSEAU_SESSION" } });
  gut = zeile("avec 270900 · mutant FUSEAU_SESSION", r, false) && gut;
} finally {
  git("-C", root, "worktree", "remove", "--force", wt);
  fs.rmSync(tmp, { recursive: true, force: true });
}
console.log(`\nVERDICT ${gut ? "VERT" : "ROUGE"}`);
process.exit(gut ? 0 : 1);
