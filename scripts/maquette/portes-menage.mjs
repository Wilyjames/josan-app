// 08.11.2026 · FIX-TEAM (FIX-TANK, relayé par A) — le ménage de scripts/portes.mjs, appelé à la sortie, quelle qu'elle soit.
// Avant : `vite.kill("SIGTERM")` tuait npx seul, le vite qu'il lance restait sur 5179 ; une sortie anticipée
// (process.exit(2), exception) laissait /tmp/portes-*/arbre (worktree) et ref/dist.
//  · le serveur est lancé `detached` (chef de son groupe) : on tue le GROUPE (npx + vite + esbuild) ;
//  · le worktree jetable est retiré de git (sinon effacé puis `worktree prune`) ;
//  · le dossier temporaire est effacé, sauf la sortie quand elle est dedans (les images du verdict restent lisibles).
// Idempotent, synchrone (utilisable dans process.on("exit")), ne lève jamais.
import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";

export function groupeTuer(enfant) {
  if (!enfant || !enfant.pid) return false;
  try { process.kill(-enfant.pid, "SIGKILL"); return true; }
  catch { try { enfant.kill("SIGKILL"); } catch { /* déjà parti */ } return false; }
}

export function menage({ vite = null, worktree = null, ici = null, tmp = null, sortie = null } = {}) {
  groupeTuer(vite);
  if (worktree && fs.existsSync(worktree)) {
    try { execFileSync("git", ["-C", ici, "worktree", "remove", "--force", worktree], { stdio: "ignore" }); }
    catch { fs.rmSync(worktree, { recursive: true, force: true }); if (ici) spawnSync("git", ["-C", ici, "worktree", "prune"]); }
  }
  if (!tmp || !fs.existsSync(tmp)) return;
  const s = sortie ? path.resolve(sortie) : null, t = path.resolve(tmp);
  const sortieDedans = s && (s === t || s.startsWith(t + path.sep));
  if (!sortieDedans) { fs.rmSync(t, { recursive: true, force: true }); return; }
  if (s === t) return;
  const garder = path.relative(t, s).split(path.sep)[0];
  for (const f of fs.readdirSync(t)) if (f !== garder) fs.rmSync(path.join(t, f), { recursive: true, force: true });
}
