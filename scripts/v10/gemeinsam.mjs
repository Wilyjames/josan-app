// ============================================================
//  V10 · PIÈCES COMMUNES des outils (Œil, SCHIRM) : le navigateur du
//  poste, le serveur local de build, l'attente HTTP. Zéro dépendance
//  neuve, zéro conflit avec la campagne (jamais son profil, jamais son
//  serveur partagé).
// ============================================================
import { existsSync } from "node:fs";
import { join } from "node:path";
import { spawn } from "node:child_process";

export function chromePfad() {
  const p = [
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  ].find((x) => existsSync(x));
  if (!p) throw new Error("Aucun navigateur trouve (Chrome/Edge).");
  return p;
}

export async function attendreHttp(url, essais = 40) {
  for (let i = 0; i < essais; i++) {
    try { const r = await fetch(url); if (r.status < 500) return true; } catch { }
    await new Promise((res) => setTimeout(res, 250));
  }
  return false;
}

/** Démarre vite preview sur le build existant ; rend null si un serveur
 *  écoute déjà (il est alors réutilisé et ne sera pas arrêté ici). */
export async function serveurLocal(repo, base) {
  if (await attendreHttp(base, 2)) return null;
  if (!existsSync(join(repo, "dist", "index.html"))) {
    throw new Error("dist/ absent. Lancer d'abord: npm run build");
  }
  const vite = join(repo, "node_modules", "vite", "bin", "vite.js");
  const s = spawn(process.execPath, [vite, "preview", "--port", "4173", "--strictPort"], {
    cwd: repo, stdio: "ignore",
  });
  if (!(await attendreHttp(base))) { s.kill(); throw new Error("Le serveur local n'a pas repondu."); }
  return s;
}
