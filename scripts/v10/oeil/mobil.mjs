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
//  03.09.2026 — M2 et M3 exigent désormais que l'app soit MONTÉE (le
//  `#boot0` du HTML a disparu), et non que `#root` existe : `#root` est
//  livré dans index.html, il ne prouvait rien. Les pièces communes
//  (navigateur, attente HTTP, serveur local) viennent de gemeinsam.mjs.
//
//  CE QUE LA V1 NE PROUVE PAS, ET DIT : les gestes vitaux authentifiés
//  (pointer, scanner QR, confirmer, écrire au chat) attendent la
//  session du profil v10 ; le clavier virtuel et l'appareil photo
//  n'existent qu'à l'appareil réel (jalon). Jamais de faux vert.
//
//  Usage : node scripts/v10/oeil/mobil.mjs   (dist/ requis ; le serveur
//  est le NOTRE, sur un port pris par nous — jamais celui d'un autre
//  mesureur : n436, voir le pave plus bas).
//  Rapport : docs/AUTOPILOT/V10/MOBIL-LETZTER-LAUF.json
// ============================================================

import { writeFileSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import puppeteer from "puppeteer-core";
import { chromePfad, serveurLocal } from "../gemeinsam.mjs";
// n436 : les FAITS du sol (prendre un port par un bind, savoir si
// quelqu'un repond deja, savoir si NOTRE serveur vit encore) sont mesures
// et tenus par un banc dans le module de la Porte. On les importe.
import { portFrei, bodenBesetzt, lebtNoch } from "../porte/baumbewegung.mjs";
import { nimmWennFrei, gib } from "../moteur/schleuse.mjs";

// Nom unique par processus : deux porteurs du meme nom se rendraient le
// verrou l'un de l'autre. Le jeton part aussi si le script meurt mal.
const MOI_CHROME = `mobil-${process.pid}`;
for (const ev of ["exit", "SIGINT", "SIGTERM"]) {
  process.on(ev, () => { try { gib("CHROME", MOI_CHROME); } catch { /* la maison a disparu */ } });
}

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
// ============================================================
//  n436, MESURE DU 03.09 AU SOIR — LE VOLET MOBILE EST MORT SUR LE SOL
//  D'UN AUTRE, ET SANS MEME RENDRE DE RAPPORT.
//
//  FAIT, a la commande, dans le couloir B : `node scripts/v10/oeil/
//  mobil.mjs` a trouve 4173 occupe par le `vite preview` (pid 17368) d'un
//  AUTRE Œil (pid 20388) ; `serveurLocal` a rendu `null` — « il ecoute
//  deja, on le reutilise » — puis le volet a attendu l'ecluse CHROME. Le
//  temps qu'il l'obtienne, l'autre Œil avait fini et tue SON serveur dans
//  son `finally` : `page.goto` est tombe sur `net::ERR_CONNECTION_REFUSED
//  at http://localhost:4173/` (mobil.mjs l.144), exception nue, exit 1,
//  et MOBIL-LETZTER-LAUF.json PAS REECRIT — la ronde aurait relu un
//  rapport de la veille en croyant lire celui du jour.
//
//  LE PORT SE PREND, IL NE SE SUPPOSE PAS LIBRE. Le volet choisit
//  desormais SON port (4173 d'abord, puis une suite propre a son pid) en
//  le PRENANT par un bind, et ne monte son `vite preview` que la ; un
//  port qui repond deja est a autrui, on passe au suivant.
// ============================================================
const PORT_HABITUEL = 4173;
const PORTS_CANDIDATS = [PORT_HABITUEL,
  ...Array.from({ length: 20 }, (_, i) => 4200 + ((process.pid + i) % 300))];
let BASE = `http://localhost:${PORT_HABITUEL}`;
/** Le premier port que PERSONNE ne tient — « libre » est un bind reussi,
 *  jamais une absence de reponse HTTP (un socket muet fait jeter `fetch`
 *  et n'en est pas moins pris). Rend `{ port }` ou `{ motifs }`. */
async function portDuMesureur() {
  const motifs = [];
  for (const port of PORTS_CANDIDATS) {
    if (await bodenBesetzt(`http://localhost:${port}`, 1500)) {
      motifs.push(`${port} : un serveur y repond deja — il est a autrui, et son proprietaire le tue dans son finally (n436)`);
      continue;
    }
    const libre = await portFrei(port);
    if (libre === true) return { port, motifs };
    motifs.push(`${port} : ${libre === false ? "PRIS (bind refuse) alors que rien n'y repond en HTTP (n436 ①)" : "impossible de savoir s'il est libre (bind sans reponse) — on ne devine pas"}`);
  }
  return { port: null, motifs };
}
const RAPPORT = join(repo, "docs", "AUTOPILOT", "V10", "MOBIL-LETZTER-LAUF.json");

// 03.09.2026 — la liste des navigateurs et l'attente HTTP étaient
// RECOPIÉES ici alors que gemeinsam.mjs les porte (`chromePfad`,
// `attendreHttp`, `serveurLocal`). Deux copies d'une même règle
// finissent par diverger : celle d'ici tenait un 200 pour la seule
// preuve de vie (`r.ok`), quand la copie commune accepte tout ce qui
// n'est pas une panne serveur — un `vite preview` qui répond 404 à la
// racine faisait attendre 10 s puis échouer une mesure prête à jouer.
let serveur = null;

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
  // 03.09 (n436) — LE RAPPORT NOMME SON SOL. Tant que le port etait cloue
  // a 4173, l'adresse allait de soi et le rapport la taisait ; du jour ou
  // le sol demenage, un rapport muet sur son sol ne dit plus ou il a
  // mesure. L'Œil le fait depuis toujours (champ `base`).
  const rapport = { joue_le: new Date().toISOString(), base: BASE, lois: {}, verdict: "VERT" };
  // L'ECLUSE DU NAVIGATEUR (29.08, decision de le propriétaire) : un seul Chrome vit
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
    executablePath: chromePfad(), headless: "new",
    args: ["--no-first-run", "--disable-extensions", "--disable-gpu"],
  });
  // 03.09.2026 — `navigateur.close()` était la ligne qui suivait M3, sur
  // le chemin heureux : une loi qui levait (un `page.reload` au-delà de
  // son délai lève) laissait un Chrome VIVANT et l'écluse TENUE, et le
  // mesureur suivant attendait vingt minutes un navigateur que personne
  // ne rendrait. Ce qui a été pris se rend dans un `finally`.
  try {
    return await mesurer(await navigateur.newPage(), rapport);
  } finally {
    try { await navigateur.close(); } catch { /* déjà mort : rien à fermer */ }
    try { gib("CHROME", MOI_CHROME); } catch { /* la maison a disparu */ }
  }
}

// ============================================================
//  03.09.2026 — M2 ET M3 SE CONTENTAIENT DE `#root`, QUI EST DANS LE
//  FICHIER.
//
//  `index.html` livre `<div id="root"><div id="boot0">…</div></div>` :
//  la coquille de chargement est ÉCRITE dans le HTML. `!!document
//  .getElementById("root")` était donc VRAI dès que le navigateur avait
//  le HTML — même hors ligne avec un paquet JS introuvable, même sur une
//  page morte où rien n'avait démarré. Un faux vert, exactement ce que
//  l'en-tête de ce fichier interdit.
//
//  La preuve que l'app DÉMARRE, c'est que React a pris la place : le
//  `#boot0` du HTML disparaît quand la racine se rend. On l'attend, avec
//  une borne — un montage n'est pas instantané, et lire trop tôt aurait
//  fabriqué un faux ROUGE à la place du faux vert.
// ============================================================
async function montageLesen(page, sekunden = 12) {
  const bis = Date.now() + sekunden * 1000;
  let vue = { wurzel: false, boot_weg: false, kinder: 0, titre: "" };
  while (Date.now() <= bis) {
    vue = await page.evaluate(() => {
      const r = document.getElementById("root");
      return {
        wurzel: !!r,
        boot_weg: !document.getElementById("boot0"),
        kinder: r ? r.children.length : 0,
        titre: (document.title || "").slice(0, 60),
      };
    });
    if (vue.wurzel && vue.boot_weg && vue.kinder > 0) break;
    await new Promise((r) => setTimeout(r, 500));
  }
  return { verdict: !!(vue.wurzel && vue.boot_weg && vue.kinder > 0), ...vue };
}

async function mesurer(page, rapport) {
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
    m2 = await montageLesen(page);
  } catch (e) { m2 = { verdict: false, fehler: String(e).slice(0, 120) }; }
  rapport.lois.M2 = m2;

  // M3 — le retour en ligne recharge du frais (réseau d'abord).
  await page.setOfflineMode(false);
  let m3 = { verdict: false };
  try {
    await page.reload({ waitUntil: "networkidle2", timeout: 30000 });
    m3 = await montageLesen(page);
  } catch (e) { m3 = { verdict: false, fehler: String(e).slice(0, 120) }; }
  rapport.lois.M3 = m3;

  // M4 — la taille, consignée. Le premier chiffre est l'étalon ; un budget
  // dur viendra quand la direction l'aura décidé (jamais inventé ici).
  rapport.lois.M4 = { verdict: true, ...tailleDist() };

  rapport.portees = {
    gestes_vitaux: "EN ATTENTE de la session du profil v10 (pointer, scanner, confirmer, chat)",
    clavier_virtuel_et_camera: "APPAREIL REEL seulement (jalon)",
  };
  for (const l of Object.values(rapport.lois))
    if (!l.verdict) rapport.verdict = "ROUGE";
  mkdirSync(dirname(RAPPORT), { recursive: true });
  writeFileSync(RAPPORT, JSON.stringify(rapport, null, 2));
  for (const [nom, l] of Object.entries(rapport.lois))
    console.log(`  ${l.verdict ? "vert " : "ROUGE"} ${nom} ${JSON.stringify(l).slice(0, 140)}`);
  console.log(`\nMOBIL: ${rapport.verdict}. Rapport: docs/AUTOPILOT/V10/MOBIL-LETZTER-LAUF.json`);
  return rapport.verdict === "VERT" ? 0 : 1;
}

try {
  // n436 : le port est PRIS par nous avant tout lancement. `serveurLocal`
  // ne peut donc plus rendre `null` pour « quelqu'un ecoute deja » — s'il
  // le fait, c'est qu'un tiers s'est glisse entre le bind de controle et
  // le lancement, et cela se DIT au lieu de se subir.
  const sol = await portDuMesureur();
  if (!sol.port) {
    console.error(`MOBIL: aucun port libre pour le serveur de mesure. ${PORTS_CANDIDATS.length} essais :`);
    for (const m of sol.motifs.slice(0, 6)) console.error("  " + m);
    process.exit(2);
  }
  BASE = `http://localhost:${sol.port}`;
  if (sol.port !== PORT_HABITUEL) console.log(`MOBIL: le port habituel ${PORT_HABITUEL} est pris (${sol.motifs[0]}) — sol propre sur ${BASE}.`);
  try { serveur = await serveurLocal(repo, BASE); }
  catch (e) { console.error("MOBIL: " + ((e && e.message) || e)); process.exit(2); }
  if (!serveur) {
    console.error(`MOBIL: ${BASE} etait libre au bind et repond pourtant sans que nous l'ayons lance — le sol est a autrui, rien n'est mesure (n436 ①).`);
    process.exit(2);
  }
  if (!lebtNoch(serveur)) {
    console.error(`MOBIL: notre vite preview est MORT aussitot sur ${BASE} — le port a ete pris entre le bind et le lancement (n436 ②).`);
    process.exit(2);
  }
  // LA PORTE QUI MANQUAIT (03.09, n436) — le choix du sol n'etait
  // mesurable que par un lauf complet (Chrome, ecluse). `--sol` prend le
  // sol, le DIT, le rend, et sort : rien a l'ecran, rien d'ecrit,
  // l'ecluse jamais prise.
  if (process.argv.slice(2).includes("--sol")) {
    console.log(`SOL ${BASE}`);
    console.log("RAPPORT MOBIL-LETZTER-LAUF.json");
  } else {
    process.exitCode = await jouer();
  }
} finally {
  if (serveur) tuerLeServeur(serveur);
}

// Sous Windows, tuer le node de vite laisse vivre ce qu'il a lance : un
// `vite preview` orphelin sur un port EST le fantome n436 pour la marche
// suivante. On abat l'arbre par le pid.
function tuerLeServeur(proc) {
  if (!proc || !lebtNoch(proc)) return;
  try {
    if (process.platform === "win32")
      spawnSync("taskkill", ["/PID", String(proc.pid), "/T", "/F"], { encoding: "utf8", shell: false, timeout: 30000 });
    else proc.kill("SIGTERM");
  } catch { proc.kill(); }
}
