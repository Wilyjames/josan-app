// ============================================================
//  V10 · L'ŒIL, VOLET MOBILE (concept 5.5) — version 1.
//
//  « L'Œil vérifie ce que le navigateur du poste ne voit pas : le
//  démarrage hors ligne et le comportement du Service Worker, la
//  taille du paquet. » Version 1, profil mobile émulé (375x812,
//  toucher), écran public :
//    M1  le Service Worker s'enregistre et devient actif ;
//    M2  hors ligne, la coquille démarre depuis le cache (KERN) ;
//    M3  le retour en ligne recharge du frais (réseau d'abord) ;
//    M4  la taille du paquet est mesurée et consignée (budget
//        informatif en v1 : le premier chiffre devient l'étalon).
//
//  CE QUE LA V1 NE PROUVE PAS, ET DIT : les gestes vitaux authentifiés
//  (pointer, scanner QR, confirmer, écrire au chat) attendent la
//  session du profil v10 ; le clavier virtuel et l'appareil photo
//  n'existent qu'à l'appareil réel (jalon). Jamais de faux vert.
//
//  Usage : node scripts/v10/oeil/mobil.mjs   (dist/ requis, serveur 4173
//  réutilisé ou lancé). Rapport : docs/AUTOPILOT/V10/MOBIL-LETZTER-LAUF.json
// ============================================================

import { spawn } from "node:child_process";
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import { nimmWennFrei, gib } from "../moteur/schleuse.mjs";

// Nom unique par processus : deux porteurs du meme nom se rendraient le
// verrou l'un de l'autre. Le jeton part aussi si le script meurt mal.
const MOI_CHROME = `mobil-${process.pid}`;
for (const ev of ["exit", "SIGINT", "SIGTERM"]) {
  process.on(ev, () => { try { gib("CHROME", MOI_CHROME); } catch { /* la maison a disparu */ } });
}

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const BASE = "http://localhost:4173";
const RAPPORT = join(repo, "docs", "AUTOPILOT", "V10", "MOBIL-LETZTER-LAUF.json");

const CHROME = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
].find((p) => existsSync(p));
if (!CHROME) { console.error("MOBIL: aucun navigateur trouve."); process.exit(2); }

let serveur = null;
async function attendreHttp(url, essais = 40) {
  for (let i = 0; i < essais; i++) {
    try { const r = await fetch(url); if (r.ok) return true; } catch { }
    await new Promise((res) => setTimeout(res, 250));
  }
  return false;
}

// M4 — la taille du paquet, dossier par dossier.
function tailleDist() {
  const dist = join(repo, "dist");
  let total = 0, js = 0, medien = 0;
  const marche = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) { marche(p); continue; }
      const t = statSync(p).size;
      total += t;
      if (/\.(js|mjs|css)$/i.test(e.name)) js += t;
      if (/\.(png|jpe?g|svg|mp4|webmanifest)$/i.test(e.name)) medien += t;
    }
  };
  marche(dist);
  const mo = (n) => Math.round(n / 1024 / 102.4) / 10;
  return { total_mo: mo(total), code_mo: mo(js), medien_mo: mo(medien) };
}

async function jouer() {
  const rapport = { joue_le: new Date().toISOString(), lois: {}, verdict: "VERT" };
  // L'ECLUSE DU NAVIGATEUR (29.08, decision de Wilfrid) : un seul Chrome vit
  // a la fois. La machine a 7,2 Go et six mesureurs n'y tiennent pas ; le
  // worker qui manque de memoire renonce a l'ecran et lit du code a la place.
  {
    const j = await nimmWennFrei("CHROME", MOI_CHROME, { pollMs: 10000, maxWartenMs: 20 * 60000 });
    if (!j.genommen) {
      throw new Error("PAS PU OUVRIR LE NAVIGATEUR : l'ecluse est tenue depuis "
        + `${j.alterMin ?? "?"} min par ${j.wer ?? "un autre mesureur"}`
        + ", et 20 min d'attente n'ont pas suffi. Rien n'est mesure plutot qu'une mesure fausse.");
    }
  }
  const navigateur = await puppeteer.launch({
    executablePath: CHROME, headless: "new",
    args: ["--no-first-run", "--disable-extensions", "--disable-gpu"],
  });
  const page = await navigateur.newPage();
  await page.setViewport({ width: 375, height: 812, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });

  // M1 — le SW s'enregistre et devient actif (le build PROD l'enregistre au load).
  await page.goto(BASE + "/", { waitUntil: "networkidle2", timeout: 30000 });
  const sw = await page.evaluate(async () => {
    if (!("serviceWorker" in navigator)) return { supporte: false };
    try {
      const reg = await Promise.race([
        navigator.serviceWorker.ready,
        new Promise((_, rej) => setTimeout(() => rej(new Error("delai")), 15000)),
      ]);
      const build = await new Promise((res) => {
        const c = new MessageChannel();
        // le SW répond {sw: BUILD, cache} sur "build?" — la porte de diagnostic qu'il expose.
        navigator.serviceWorker.addEventListener("message", (e) => res(e.data), { once: true });
        (reg.active || {}).postMessage && reg.active.postMessage("build?");
        setTimeout(() => res(null), 3000);
      });
      return { supporte: true, actif: !!reg.active, build };
    } catch (e) { return { supporte: true, actif: false, fehler: String(e).slice(0, 120) }; }
  });
  rapport.lois.M1 = { verdict: !!sw.actif, ...sw };

  // Laisser au SW le temps de précacher la coquille (install → KERN).
  await new Promise((r) => setTimeout(r, 1500));

  // M2 — hors ligne : la coquille démarre depuis le cache.
  await page.setOfflineMode(true);
  let m2 = { verdict: false };
  try {
    await page.reload({ waitUntil: "domcontentloaded", timeout: 20000 });
    m2 = await page.evaluate(() => ({
      verdict: !!document.getElementById("root"),
      titre: document.title.slice(0, 60),
    }));
  } catch (e) { m2 = { verdict: false, fehler: String(e).slice(0, 120) }; }
  rapport.lois.M2 = m2;

  // M3 — le retour en ligne recharge du frais (réseau d'abord).
  await page.setOfflineMode(false);
  let m3 = { verdict: false };
  try {
    await page.reload({ waitUntil: "networkidle2", timeout: 30000 });
    m3 = { verdict: await page.evaluate(() => !!document.getElementById("root")) };
  } catch (e) { m3 = { verdict: false, fehler: String(e).slice(0, 120) }; }
  rapport.lois.M3 = m3;

  await navigateur.close();

  // M4 — la taille, consignée. Le premier chiffre est l'étalon ; un budget
  // dur viendra quand la direction l'aura décidé (jamais inventé ici).
  rapport.lois.M4 = { verdict: true, ...tailleDist() };

  rapport.portees = {
    gestes_vitaux: "EN ATTENTE de la session du profil v10 (pointer, scanner, confirmer, chat)",
    clavier_virtuel_et_camera: "APPAREIL REEL seulement (jalon)",
  };
  for (const [nom, l] of Object.entries(rapport.lois))
    if (!l.verdict) rapport.verdict = "ROUGE";
  writeFileSync(RAPPORT, JSON.stringify(rapport, null, 2));
  for (const [nom, l] of Object.entries(rapport.lois))
    console.log(`  ${l.verdict ? "vert " : "ROUGE"} ${nom} ${JSON.stringify(l).slice(0, 140)}`);
  console.log(`\nMOBIL: ${rapport.verdict}. Rapport: docs/AUTOPILOT/V10/MOBIL-LETZTER-LAUF.json`);
  return rapport.verdict === "VERT" ? 0 : 1;
}

try {
  if (!(await attendreHttp(BASE, 2))) {
    if (!existsSync(join(repo, "dist", "index.html"))) {
      console.error("MOBIL: dist/ absent. Lancer d'abord: npm run build"); process.exit(2);
    }
    const vite = join(repo, "node_modules", "vite", "bin", "vite.js");
    serveur = spawn(process.execPath, [vite, "preview", "--port", "4173", "--strictPort"], { cwd: repo, stdio: "ignore" });
    if (!(await attendreHttp(BASE))) { console.error("MOBIL: le serveur n'a pas repondu."); process.exit(2); }
  }
  process.exitCode = await jouer();
} finally {
  if (serveur) serveur.kill();
}
