// ============================================================
//  V10 · L'ŒIL — la matrice de rendu et les lois mesurables du front end
//  (KONZEPT-V10.md, chapitre 5). Version 1 : l'écran public (Anmeldung),
//  trois largeurs, deux thèmes, quatre lois, référentiel par empreintes.
//
//  Zéro token : tout est local. Zéro conflit avec la campagne v6 : l'Œil
//  a son propre navigateur (profil éphémère), son propre serveur (vite
//  preview sur 4173), et ne touche ni la production ni le profil
//  JosanMarathon.
//
//  Usage :
//    node scripts/v10/oeil/oeil.mjs --serveur              (mesure et compare)
//    node scripts/v10/oeil/oeil.mjs --serveur --referenz   (approuve la matrice
//                                                           courante comme référence)
//  Sans --serveur, il faut un serveur déjà à l'écoute (--url pour le changer).
//
//  Les LOIS (chaque cellule de la matrice) :
//   L1  jamais de défilement horizontal du corps de page ;
//   L2  sur mobile, toute cible interactive visible fait au moins 44 px
//       dans sa plus petite dimension (loi du pouce) ;
//   L3  tout élément plus large que son cadre défile dans un ancêtre
//       à overflow ; le corps de page, lui, ne défile jamais (voir L1) ;
//   L4  zéro erreur console au rendu.
//
//  Le RÉFÉRENTIEL : les captures vivent hors du dépôt
//  (%LOCALAPPDATA%\JosanV10\referenz), le dépôt ne porte que le manifeste
//  d'empreintes (docs/AUTOPILOT/V10/OEIL-MANIFEST.json). Un écart
//  d'empreinte = à juger : voulu (re-approuver) ou subi (défaut).
// ============================================================

import { createHash } from "node:crypto";
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync, existsSync, rmSync, copyFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const args = process.argv.slice(2);
const lireArg = (nom, defaut) => {
  const i = args.indexOf(nom);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : defaut;
};
const drapeau = (nom) => args.includes(nom);

const BASE = lireArg("--url", "http://localhost:4173");
const AVEC_SERVEUR = drapeau("--serveur");
const APPROUVER = drapeau("--referenz");

const CHROME = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
].find((p) => existsSync(p));
if (!CHROME) { console.error("OEIL: aucun navigateur trouve (Chrome/Edge)."); process.exit(2); }

const MAISON = join(process.env.LOCALAPPDATA || join(process.env.HOME || ".", ".josan"), "JosanV10");
const REFERENZ = join(MAISON, "referenz");
const AKTUELL = join(MAISON, "aktuell");
const MANIFEST = join(repo, "docs", "AUTOPILOT", "V10", "OEIL-MANIFEST.json");
const RAPPORT = join(repo, "docs", "AUTOPILOT", "V10", "OEIL-LETZTER-LAUF.json");
for (const d of [REFERENZ, AKTUELL, dirname(MANIFEST)]) mkdirSync(d, { recursive: true });

const ECRANS = JSON.parse(readFileSync(join(ici, "ecrans.json"), "utf8"));
const LARGEURS = [
  { nom: "handy", largeur: 375, hauteur: 812, mobile: true },
  { nom: "tablette", largeur: 768, hauteur: 1024, mobile: false },
  { nom: "arbeitsplatz", largeur: 1440, hauteur: 900, mobile: false },
];
const THEMES = ["hell", "dunkel"];

// ---------- serveur local (vite preview sur le build existant) ----------
let serveur = null;
async function attendreHttp(url, essais = 40) {
  for (let i = 0; i < essais; i++) {
    try { const r = await fetch(url); if (r.ok || r.status === 200) return true; } catch { }
    await new Promise((res) => setTimeout(res, 250));
  }
  return false;
}
async function demarrerServeur() {
  if (await attendreHttp(BASE, 2)) { console.log("OEIL: serveur deja a l'ecoute, il est reutilise."); return; }
  if (!existsSync(join(repo, "dist", "index.html"))) {
    console.error("OEIL: dist/ absent. Lancer d'abord: npm run build"); process.exit(2);
  }
  const vite = join(repo, "node_modules", "vite", "bin", "vite.js");
  serveur = spawn(process.execPath, [vite, "preview", "--port", "4173", "--strictPort"], {
    cwd: repo, stdio: "ignore",
  });
  if (!(await attendreHttp(BASE))) { console.error("OEIL: le serveur n'a pas repondu."); process.exit(2); }
}

// ---------- les lois, mesurées dans la page ----------
const MESURE_LOIS = (estMobile) => `(() => {
  const doc = document.scrollingElement || document.documentElement;
  const L1 = doc.scrollWidth <= doc.clientWidth + 1;
  const visibles = (sel) => [...document.querySelectorAll(sel)].filter((e) => {
    const r = e.getBoundingClientRect();
    const s = getComputedStyle(e);
    return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none";
  });
  let L2 = { verdict: true, fautifs: [] };
  if (${estMobile}) {
    for (const e of visibles("button, a[href], input, select, textarea, [role=button]")) {
      const r = e.getBoundingClientRect();
      const min = Math.min(r.width, r.height);
      if (min < 44) L2.fautifs.push({
        balise: e.tagName.toLowerCase(),
        texte: (e.innerText || e.value || e.getAttribute("aria-label") || "").trim().slice(0, 40),
        px: Math.round(min),
      });
    }
    L2.verdict = L2.fautifs.length === 0;
  }
  let L3 = { verdict: true, fautifs: [] };
  for (const e of visibles("table, pre, [class*=tabelle], [class*=table]")) {
    if (e.scrollWidth <= e.clientWidth + 1) continue;
    let a = e.parentElement, cadre = false;
    while (a && a !== document.body) {
      const o = getComputedStyle(a).overflowX;
      if (o === "auto" || o === "scroll") { cadre = true; break; }
      a = a.parentElement;
    }
    if (!cadre) L3.fautifs.push({ balise: e.tagName.toLowerCase(), classe: String(e.className).slice(0, 60) });
  }
  L3.verdict = L3.fautifs.length === 0;
  return { L1, L2, L3 };
})()`;

// ---------- la matrice ----------
async function jouer() {
  const navigateur = await puppeteer.launch({
    executablePath: CHROME, headless: "new",
    args: ["--no-first-run", "--disable-extensions", "--hide-scrollbars",
      "--disable-gpu", "--force-color-profile=srgb", "--force-device-scale-factor=1",
      "--disable-lcd-text", "--font-render-hinting=none"],
  });
  const manifesteAncien = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, "utf8")) : { cellules: {} };
  const manifesteNeuf = { approuve_le: manifesteAncien.approuve_le || null, cellules: {} };
  const rapport = { joue_le: new Date().toISOString(), base: BASE, cellules: [], verdict: "VERT" };

  for (const ecran of ECRANS) {
    for (const l of LARGEURS) {
      for (const theme of THEMES) {
        const cle = `${ecran.nom}.${l.nom}.${theme}`;
        const page = await navigateur.newPage();
        // DETERMINISME PAR CONSTRUCTION : les polices externes (Google
        // Fonts, graisses 400..900 en course) rendaient jusqu'a 50 % de
        // pixels d'ecart entre deux laufs du MEME build. L'instrument les
        // BLOQUE et mesure sur la pile de repli, toujours identique ; la
        // presence reelle d'Inter se prouve par une sonde SCHIRM dediee,
        // pas au hachage de pixels.
        await page.setRequestInterception(true);
        page.on("request", (rq) => {
          const u = rq.url();
          if (u.includes("fonts.googleapis.com") || u.includes("fonts.gstatic.com")) rq.abort();
          else rq.continue();
        });
        const erreursConsole = [];
        // L'instrument bloque les polices externes : les erreurs de
        // chargement qu'il PROVOQUE ne comptent pas contre l'app.
        page.on("console", (m) => {
          if (m.type() !== "error") return;
          const t = m.text();
          const ou = (m.location && m.location().url) || "";
          if (/fonts\.googleapis\.com|fonts\.gstatic\.com/.test(t + " " + ou)) return;
          erreursConsole.push((t + (ou ? ` [${ou.slice(0, 80)}]` : "")).slice(0, 240));
        });
        // l.8 ② — LE 404 FANTÔME : un « Failed to load resource » console ne
        // porte pas toujours son URL. On consigne donc les réponses HTTP >= 400
        // du serveur LOCAL (l'app mesurée, jamais les origines externes), avec
        // leur URL — INFORMATIF : le champ `http` du rapport nomme le coupable,
        // le verdict L4 ne change pas tant que la ressource n'est pas identifiée
        // (le 404 est apparu 1 fois sur 6 cellules — un flaky qui bloquerait la
        // Porte avant d'être nommé serait pire que le trou).
        const httpFehler = [];
        page.on("response", (res) => {
          try {
            const st = res.status();
            if (st < 400) return;
            const u = res.url();
            if (!u.startsWith(BASE)) return;
            httpFehler.push(`HTTP ${st} ${u.slice(0, 160)}`);
          } catch { /* réponse déjà détruite */ }
        });
        page.on("pageerror", (e) => erreursConsole.push(String(e).slice(0, 200)));
        await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: theme === "dunkel" ? "dark" : "light" }]);
        await page.setViewport({ width: l.largeur, height: l.hauteur, isMobile: l.mobile, hasTouch: l.mobile, deviceScaleFactor: 1 });
        await page.goto(BASE + ecran.pfad, { waitUntil: "networkidle2", timeout: 30000 });
        // L'instrument doit mesurer l'app, pas le bruit : deux laufs sur le
        // MÊME build rendaient six empreintes différentes (mesuré le 28.08).
        // On fige donc tout ce qui bouge tout seul avant de photographier.
        await page.addStyleTag({ content: "*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}" });
        // Le fond de l'Anmeldung est une VIDEO en boucle (rail-bg.mp4) :
        // chaque capture attrapait une image differente du film (mesure au
        // diagnostic du 28.08, ~49 % de pixels d'ecart plein cadre).
        // L'instrument fige toute video a son image zero.
        await page.evaluate(async () => {
          const vids = [...document.querySelectorAll("video")];
          await Promise.all(vids.map((v) => new Promise((res) => {
            try {
              v.pause();
              const fini = () => res();
              v.addEventListener("seeked", fini, { once: true });
              v.currentTime = 0;
              setTimeout(fini, 1500);
            } catch { res(); }
          })));
        });
        await page.evaluate(() => (document.fonts ? document.fonts.ready : Promise.resolve()));
        await new Promise((r) => setTimeout(r, 700));
        const lois = await page.evaluate(MESURE_LOIS(l.mobile));
        const L4 = { verdict: erreursConsole.length === 0, erreurs: erreursConsole.slice(0, 5) };
        const png = join(AKTUELL, `${cle}.png`);
        await page.screenshot({ path: png, fullPage: false });
        const empreinte = createHash("sha256").update(readFileSync(png)).digest("hex").slice(0, 16);
        await page.close();

        const reference = manifesteAncien.cellules[cle];
        const refEmpreinte = typeof reference === "string" ? reference : (reference && reference.empreinte);
        const pixelsIdentiques = refEmpreinte ? refEmpreinte === empreinte : null;

        // LA BASE DES DEFAUTS CONNUS : un defaut de loi HERITE (present a
        // l'approbation de la reference, donc deja dans la file de la
        // pre-phase) ne bloque pas la Porte : sinon elle bloquerait le
        // deploiement qui le corrige. Elle ne rougit que sur du NEUF, et
        // la base fond a chaque re-approbation apres correction.
        const signature = (f) => `${f.balise}|${f.texte}`;
        // Pendant une approbation, les fautifs courants SONT la base :
        // zero neuf par definition, tout passe en herite (et en file).
        const basisAncien = APPROUVER
          ? { L2: lois.L2.fautifs.map((f) => `${f.balise}|${f.texte}`), L3: lois.L3.fautifs.map((f) => `${f.balise}|${f.texte}`) }
          : ((reference && reference.basis) || { L2: [], L3: [] });
        const l2Neufs = lois.L2.fautifs.filter((f) => !basisAncien.L2.includes(signature(f)));
        const l3Neufs = lois.L3.fautifs.filter((f) => !basisAncien.L3.includes(signature(f)));

        manifesteNeuf.cellules[cle] = APPROUVER
          ? { empreinte, basis: { L2: lois.L2.fautifs.map(signature), L3: lois.L3.fautifs.map(signature) } }
          : (reference || { empreinte, basis: { L2: [], L3: [] } });
        if (APPROUVER) copyFileSync(png, join(REFERENZ, `${cle}.png`));

        const verdicts = {
          L1: lois.L1,
          L2: l2Neufs.length === 0, L2_herites: lois.L2.fautifs.length - l2Neufs.length,
          L3: l3Neufs.length === 0, L3_herites: lois.L3.fautifs.length - l3Neufs.length,
          L4: L4.verdict,
        };
        const rouge = !verdicts.L1 || !verdicts.L2 || !verdicts.L3 || !verdicts.L4 || pixelsIdentiques === false;
        if (rouge) rapport.verdict = "ROUGE";
        rapport.cellules.push({
          cle, verdicts,
          pixels: APPROUVER ? "REFERENCE_POSEE" : (pixelsIdentiques === null ? "SANS_REFERENCE" : (pixelsIdentiques ? "IDENTIQUES" : "ECART")),
          empreinte,
          details: {
            L2_fautifs: lois.L2.fautifs.slice(0, 15), L2_nombre: lois.L2.fautifs.length,
            L3_fautifs: lois.L3.fautifs.slice(0, 10), L4_erreurs: L4.erreurs,
            // l.8 ② — informatif : nomme le 404 fantôme quand il se montre.
            http: httpFehler.slice(0, 8),
          },
        });
        const etat = rouge ? "ROUGE" : "vert";
        const l2txt = verdicts.L2 ? (verdicts.L2_herites ? `ok (${verdicts.L2_herites} herites en file)` : "ok") : `${l2Neufs.length} NEUFS<44px`;
        console.log(`  ${etat.padEnd(5)} ${cle}  L1:${verdicts.L1 ? "ok" : "NON"} L2:${l2txt} L3:${verdicts.L3 ? "ok" : "NEUFS"} L4:${verdicts.L4 ? "ok" : "erreurs"} pixels:${rapport.cellules.at(-1).pixels}`);
      }
    }
  }
  await navigateur.close();
  if (APPROUVER) manifesteNeuf.approuve_le = new Date().toISOString();
  writeFileSync(MANIFEST, JSON.stringify(manifesteNeuf, null, 2));
  writeFileSync(RAPPORT, JSON.stringify(rapport, null, 2));
  console.log(`\nOEIL: ${rapport.verdict}. Rapport: docs/AUTOPILOT/V10/OEIL-LETZTER-LAUF.json` + (APPROUVER ? " (reference posee)" : ""));
  return rapport.verdict === "VERT" ? 0 : 1;
}

try {
  if (AVEC_SERVEUR) await demarrerServeur();
  const code = await jouer();
  process.exitCode = code;
} finally {
  if (serveur) serveur.kill();
}
