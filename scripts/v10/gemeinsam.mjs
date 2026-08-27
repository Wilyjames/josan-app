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

// ============================================================
//  n°364 · UNE SESSION SE LIT, ELLE NE SE SUPPOSE PAS.
//
//  Le profil du navigateur PRÉSENT ne veut pas dire session VIVANTE :
//  le tick du 27.08 a mesuré les deux prix de cette confusion — un
//  profil vide fait rougir à faux toutes les sondes « sitzung », et la
//  fenêtre du geste unique sortait 0 sans savoir si Wilfrid s'était
//  connecté. Le fait est lisible : la bibliothèque range la session dans
//  le stockage local, sous une clé `sb-<ref>-auth-token`, et cette clé
//  porte un `access_token`. Vide, illisible ou absent : pas de session.
//
//  `cles` est une liste de { cle, wert } relevée dans la page.
// ============================================================
export function sitzungImSpeicher(cles) {
  for (const { cle, wert } of cles || []) {
    if (!cle || !/^sb-.+-auth-token$/.test(cle) || typeof wert !== "string") continue;
    try {
      const o = JSON.parse(wert);
      const jeton = o && (o.access_token || (o.currentSession && o.currentSession.access_token));
      if (typeof jeton === "string" && jeton.length > 0) return true;
    } catch { /* contenu illisible : ce n'est pas une session */ }
  }
  return false;
}

/** Relève les clés du stockage local d'une page, pour `sitzungImSpeicher`. */
export async function speicherSchluessel(page) {
  return page.evaluate(() => {
    const out = [];
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        out.push({ cle: k, wert: localStorage.getItem(k) });
      }
    } catch { /* stockage indisponible */ }
    return out;
  });
}
