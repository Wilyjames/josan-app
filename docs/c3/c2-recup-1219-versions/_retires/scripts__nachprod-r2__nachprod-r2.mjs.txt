#!/usr/bin/env node
// ============================================================
//  VÉRIFICATION APRÈS PROD · R2 (V2, 19.12.2026, ordre COORD 09:02Z) — lecture seule, AUCUN identifiant, AUCUN réseau vers
//  Supabase : le code posé en prod (sha donné) est assemblé et joué sur la boot-bank (PGlite, données inventées) et sur le
//  monde réel inventé des bancs V2. Rien n'est écrit dans le dépôt : un arbre jetable (git worktree) du sha de prod reçoit
//  les deux bancs de cette branche, puis est retiré.
//    node scripts/nachprod-r2/nachprod-r2.mjs --prod <sha-de-prod> [--behalten]
//  Étapes (sortie 0 seulement si tout est vert) :
//   A · scripts/nachprod-r2/nachprod-r2.chromium.test.mjs, TZ=UTC puis TZ=Europe/Berlin : écrans R2 (Lage, Lage voll,
//       Wochenplan, Dossier, MZ ×2) × Büro/Master/Disponent/Mitarbeiter × 390/1280 × états null/voll : 0 mot de démo,
//       0 texte technique (feuille de style, Kennung v2·, rechnung-…), noms visibles au bureau, « nicht gelesen » sur l'état null,
//       0 erreur de page.
//   B · scripts/visuel-v2-1219/visuel.mjs --neu-bauen (assemblage NEUF du sha) : l'app entière sur la boot-bank, carte
//       prod d'après le hotfix7 (sans les clés V2) + R0 + R1 + les 8 hôtes R2 + R2 + R2X (= les 20 clés), chefin et master,
//       390 et 1280 : 0 relevé (Kopie, erfunden, Baustelle A/B/C, CSS visible, Kennung v2·, fuite, débordement, erreur de page).
// ============================================================
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const arg = (n) => { const i = process.argv.indexOf("--" + n); return i < 0 ? null : process.argv[i + 1]; };
const SHA = arg("prod");
if (!SHA || !/^[0-9a-f]{7,40}$/.test(SHA)) { console.error("usage : node scripts/nachprod-r2/nachprod-r2.mjs --prod <sha>"); process.exit(2); }
const HIER = process.cwd();
const git = (...a) => execFileSync("git", a, { cwd: HIER, encoding: "utf8" }).trim();
const voll = git("rev-parse", SHA);
const BAUM = fs.mkdtempSync(path.join(os.tmpdir(), "nachprod-r2-"));
const log = (s) => console.log(s);
const ergebnis = [];
let gruen = true;

git("worktree", "add", "--detach", BAUM, voll);
try {
  // les deux bancs de cette branche, copiés dans l'arbre de prod (rien n'est commité)
  for (const d of ["scripts/nachprod-r2", "scripts/visuel-v2-1219"]) {
    fs.mkdirSync(path.join(BAUM, d), { recursive: true });
    for (const f of fs.readdirSync(path.join(HIER, d))) fs.copyFileSync(path.join(HIER, d, f), path.join(BAUM, d, f));
  }
  const nm = path.join(HIER, "node_modules");
  fs.symlinkSync(fs.realpathSync(nm), path.join(BAUM, "node_modules"));
  log(`prod ${voll.slice(0, 10)} · arbre ${BAUM}`);

  // A — le banc Chromium, deux fuseaux, un fichier, un worker
  for (const tz of ["UTC", "Europe/Berlin"]) {
    const r = spawnSync("npx", ["vitest", "run", "scripts/nachprod-r2/nachprod-r2.chromium.test.mjs", "--maxWorkers=1"], { cwd: BAUM, encoding: "utf8", env: { ...process.env, TZ: tz }, timeout: 1_800_000 });
    const zeile = ((r.stdout || "") + (r.stderr || "")).split("\n").find((l) => /Tests\s+\d/.test(l)) || "(pas de ligne « Tests »)";
    const ok = r.status === 0 && /Tests\s+\d+ passed \(\d+\)\s*$/.test(zeile.trim());
    if (!ok) { gruen = false; fs.writeFileSync(path.join(HIER, `nachprod-r2-A-${tz.replace("/", "_")}.log`), (r.stdout || "") + (r.stderr || "")); }
    ergebnis.push(`A ${tz.padEnd(13)} ${ok ? "VERT" : "ROUGE"} · ${zeile.trim()}`);
  }

  // B — l'app entière sur la boot-bank, assemblage neuf du sha de prod
  const json = path.join(BAUM, "nachprod-r2-B.json");
  const r = spawnSync("node", ["scripts/visuel-v2-1219/visuel.mjs", "--paket", "PROD1219+R0+R1+R2H+R2+R2X", "--profile", "chefin,master", "--breiten", "390,1280", "--themen", "hell",
    "--neu-bauen", "--dist", path.join(BAUM, ".nachprod-dist"), "--json", json], { cwd: BAUM, encoding: "utf8", timeout: 3_000_000,
    env: { ...process.env, BANK_TMP: BAUM, VISUEL_IST_OHNE_V2: "1", VISUEL_KOPIE: "1", VISUEL_KONTEXT: "80" } });
  let b = null; try { b = JSON.parse(fs.readFileSync(json, "utf8")); } catch { b = null; }
  const befunde = b ? b.befunde : null;
  const okB = r.status === 0 && Array.isArray(befunde) && befunde.length === 0 && b.zeilen.length === 4;
  if (!okB) { gruen = false; fs.writeFileSync(path.join(HIER, "nachprod-r2-B.log"), (r.stdout || "") + (r.stderr || "") + "\n" + JSON.stringify(befunde, null, 1)); }
  ergebnis.push(`B app/boot-bank ${okB ? "VERT" : "ROUGE"} · ${b ? `${b.zeilen.length} passages, ${befunde.length} relevé(s)` : "pas de résultat"}`);
  if (befunde) for (const x of befunde.slice(0, 20)) ergebnis.push(`   · ${x.profil} ${x.schirm} ${x.art} : ${String(x.detail).slice(0, 160)}`);
} finally {
  if (!process.argv.includes("--behalten")) { try { git("worktree", "remove", "--force", BAUM); } catch { /* */ } }
}
log(ergebnis.join("\n"));
log(gruen ? `NACHPROD R2 ${voll.slice(0, 10)} : VERT` : `NACHPROD R2 ${voll.slice(0, 10)} : ROUGE (journaux nachprod-r2-*.log ici)`);
process.exit(gruen ? 0 : 1);
