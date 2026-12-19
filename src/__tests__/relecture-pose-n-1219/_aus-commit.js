// ============================================================
//  C2-RELECTURE-POSE-N (F49, 19.12.2026) — lit un fichier d'un candidat À SON COMMIT (git show), sans fusionner la branche.
//  Les modules sont recopiés, avec leurs chemins relatifs et leurs imports relatifs (suivis), dans tmp/relecture-pose-n/<sha>/
//  (dossier ignoré par git, sous la racine : « react » se résout) puis importés de là : aucun fichier suivi n'est touché, et le
//  banc relit exactement le code du candidat.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const WURZEL = path.resolve(__dirname, "../../..");
export const ausCommit = (sha, datei) => execFileSync("git", ["show", `${sha}:${datei}`], { cwd: WURZEL, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });

const RELATIV = /(?:from\s+|import\s*\(\s*|import\s+)["'](\.{1,2}\/[^"']+)["']/g;

/** Recopie `dateien` (chemins du dépôt) depuis `sha`, avec leurs imports relatifs ; rend le chemin absolu de chacun. */
export function auspacken(sha, dateien) {
  const ziel = path.join(WURZEL, "tmp", "relecture-pose-n", sha.slice(0, 10));
  const out = {};
  const offen = [...dateien];
  const gesehen = new Set();
  while (offen.length) {
    const d = path.posix.normalize(offen.shift());
    if (gesehen.has(d)) continue;
    gesehen.add(d);
    const inhalt = ausCommit(sha, d);
    const p = path.join(ziel, d);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, inhalt);
    out[d] = p;
    if (/\.(m?js|jsx)$/.test(d)) for (const m of inhalt.matchAll(RELATIV)) offen.push(path.posix.join(path.posix.dirname(d), m[1]));
  }
  return out;
}
