// ============================================================
//  C2-AUS-OCTET (I148d, compte 2, 19.12.2026) — RÉÉCRIRE LA RÉFÉRENCE DU BANC aus-octet-global-1219, de façon reproductible.
//  À lancer par C1 sur la tête NUE de reprise/pose-1218-n-essai, APRÈS CHAQUE POSE (les écrans de la tête changent,
//  la référence suit) :
//      node scripts/c2-aus-octet/referenz-schreiben.mjs
//  1. liste c2 = registre c2 ∪ clés dont le premier commit dans src/ est de COMPTE2 (c2-schluessel.mjs, sur HEAD) ;
//     les clés dont le premier commit est signé « Claude… » sont affichées ANOMALIE AUTEUR et comptées c2 ;
//  2. le banc écrit la référence (AUS_OCTET_SCHREIBEN=1, TZ=UTC, --maxWorkers=1) ;
//  3. il l'écrit une DEUXIÈME fois ; les deux écritures doivent être identiques à l'octet (sinon code 1, rien n'est gardé
//     de la 2e passe et le fichier de la 1re reste pour l'examen).
//  Ne touche à aucun autre fichier. N'ouvre aucun fichier de paie. Ne lance ni prod ni staging, aucune requête réseau.
//  Option : --einmal (une seule passe, pour un essai rapide ; ne vaut pas preuve).
// ============================================================
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";
import { schluesselAutoren, einteilen } from "./c2-schluessel.mjs";

const BANC = "src/__tests__/c2-aus-octet-global-1219/aus-octet-global-1219.test.js";
const REF = "src/__tests__/c2-aus-octet-global-1219/aus-octet-global-1219.json";
const sha = (p) => crypto.createHash("sha256").update(fs.readFileSync(p)).digest("hex");

const { c2, anomalie } = einteilen(schluesselAutoren("HEAD"));
for (const a of anomalie) console.log(`ANOMALIE AUTEUR : ${a.schluessel} — premier commit ${a.commit} signé « ${a.wer} » → traitée comme c2`);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "aus-octet-"));
const c2Datei = path.join(tmp, "c2.json");
fs.writeFileSync(c2Datei, `${JSON.stringify({ c2 }, null, 1)}\n`);
console.log(`clés c2 par auteur git (COMPTE2) : ${c2.length}`);

function schreiben(n) {
  const r = spawnSync("npx", ["vitest", "run", BANC, "--maxWorkers=1", "-t", "le relevé couvre"], {
    stdio: ["ignore", "pipe", "pipe"], encoding: "utf8",
    env: { ...process.env, TZ: "UTC", AUS_OCTET_SCHREIBEN: "1", AUS_OCTET_C2_DATEI: c2Datei, AUS_OCTET_AN: "", AUS_OCTET_DUMP: "", AUS_OCTET_SONDE: "" },
  });
  if (r.status !== 0) { process.stderr.write(`${r.stdout}\n${r.stderr}\n`); console.error(`passe ${n} : le banc a échoué (code ${r.status})`); process.exit(1); }
  const h = sha(REF); console.log(`passe ${n} : ${REF} sha256 ${h}`); return h;
}

const h1 = schreiben(1);
if (process.argv.includes("--einmal")) process.exit(0);
const kopie = path.join(tmp, "passe1.json"); fs.copyFileSync(REF, kopie);
const h2 = schreiben(2);
if (h1 !== h2) { fs.copyFileSync(kopie, REF); console.error(`NON REPRODUCTIBLE : passe 1 ${h1} ≠ passe 2 ${h2} (fichier de la passe 1 remis)`); process.exit(1); }
console.log("OK : deux passes, octet identique. Rejouer ensuite le banc en TZ=UTC et TZ=Europe/Berlin.");
