// ============================================================
//  V10 · L'ŒIL — la matrice de rendu et les lois mesurables du front end
//  (KONZEPT-V10.md, chapitre 5). Version 1 : l'écran public (Anmeldung),
//  trois largeurs, deux thèmes, SIX lois (L1..L6), référentiel par
//  empreintes.
//  (03.09.2026 — l'en-tête disait encore « quatre lois » depuis l'ajout de
//  L5 et L6 : un en-tête qui raconte un état disparu se met à jour, il ne
//  s'efface pas. Et Q28, 02.09 : l'Anmeldung est `einzelbild`, un seul
//  thème y est mesuré — la matrice compte TROIS cellules, jamais six.)
//
//  Zéro token : tout est local. Zéro conflit avec la campagne v6 : l'Œil
//  a son propre navigateur (profil éphémère), son propre serveur (vite
//  preview sur un port PRIS PAR LUI — 4173 s'il est libre, le suivant
//  sinon, jamais celui d'un autre : n436, voir le pavé plus bas), et ne
//  touche ni la production ni le profil JosanMarathon.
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
//   L4  zéro erreur console au rendu ;
//   L5  la palette (concept 5.3) : aucune couleur rendue qui n'existe
//       dans AUCUNE source de style de l'app — l'état inventé localement ;
//   L6  le contraste (concept 5.3) : le texte se lit au soleil — 4.5:1,
//       3:1 pour le grand texte (WCAG), dans les deux thèmes. Le texte
//       posé sur image ou vidéo est compté à part (mesure impossible
//       sans compositing), jamais passé sous silence.
//
//  Le RÉFÉRENTIEL : les captures vivent hors du dépôt
//  (%USERPROFILE%\JosanV10\referenz), le dépôt ne porte que le manifeste
//  d'empreintes (docs/AUTOPILOT/V10/OEIL-MANIFEST.json). Un écart
//  d'empreinte = à juger : voulu (re-approuver) ou subi (défaut).
// ============================================================

import { createHash } from "node:crypto";
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync, existsSync, rmSync, copyFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import puppeteer from "puppeteer-core";
import { nimmWennFrei, gib } from "../moteur/schleuse.mjs";
import { chromePfad, chromeSandkastenArgs, viteBin } from "../gemeinsam.mjs";
// n436 : les FAITS du sol (prendre un port par un bind, savoir si
// quelqu'un repond, savoir si NOTRE serveur vit encore) sont mesures et
// tenus par un banc dans le module de la Porte. On les importe ; on ne
// les recopie pas.
import { portFrei, bodenBesetzt, lebtNoch } from "../porte/baumbewegung.mjs";
// 03.09.2026 (soir, supervision K-1778) — L'ŒIL PREND SA DECISION DE GEL
// LA OU LE BANC LA JOUE. `gel.mjs` etait un JUMEAU : ses deux fonctions
// pures etaient prouvees par agenten-fix-instrument-k1755-k1758, mais
// l'Œil recopiait la meme regle a la main et n'importait rien — un
// changement de la regle ICI serait passe sous un banc reste vert.
// 04.09.2026 (correcteur d'instrument, K-1857) — `zelleRot` rejoint les
// deux autres : le verdict d'une cellule vit AUSSI en fonction pure, la
// ou un banc le joue. Il comparait encore les pixels sous `--referenz`,
// alors que `pixelWort` avait deja appris a ne pas le faire — deux
// moities de la meme regle, une seule reparee (voir gel.mjs).
import { gelUrteil, pixelWort, zelleRot } from "./gel.mjs";
// 03.09.2026 (soir, couloir B) — L6 sur un DEGRADE. La page rend les faits
// bruts (couleur du texte, `background-image` calcule, taille, graisse) ;
// le jugement vit en fonctions pures, ici importees et jamais recopiees
// (la lecon de K-1778 : une regle recopiee est une regle sans garde).
import { verlaufUrteil } from "./kontrast.mjs";

// Le nom qui tient l'ecluse, unique par processus : deux Oeils qui
// s'appelleraient pareil se rendraient le verrou l'un de l'autre.
const MOI_OEIL = `oeil-${process.pid}`;
// LE JETON RENDU MEME QUAND L'OEIL MEURT MAL — un Oeil tue au timeout ne
// doit pas confisquer le navigateur des cinq autres pendant 25 minutes.
for (const ev of ["exit", "SIGINT", "SIGTERM"]) {
  process.on(ev, () => { try { gib("CHROME", MOI_OEIL); } catch { /* la maison a disparu */ } });
}

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const args = process.argv.slice(2);
const lireArg = (nom, defaut) => {
  const i = args.indexOf(nom);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : defaut;
};
const drapeau = (nom) => args.includes(nom);

// K-0086, 29.08 — L'ŒIL A UN SOL A LUI, et `--url` le fait viser ailleurs
// (la production, une preview, un autre port). C'est legitime : une mesure
// croisee prod/local est exactement ce qui a clos K-0086. Mais viser
// ailleurs ne doit pas ECRASER l'etat de l'organe : le rapport du sol
// propre est ce que la ronde lit pour deposer ses konstats, et un lauf
// etranger l'a remplace en silence pendant ce tick — sauve et remis en
// place a la main, ce qui ne se demande a personne.
// ============================================================
//  n436, RESTE NOMME PAR K-1717 (03.09 au soir) — « LE SOL PROPRE »
//  ETAIT UN PORT, ET C'EST UNE ADRESSE, PAS UNE PROPRIETE.
//
//  `SOL_PROPRE` valait `http://localhost:4173` en dur, et toute la suite
//  en decoulait : le nom du rapport, le refus de `--referenz`, le refus
//  de `--serveur`. Consequence mesuree A LA COMMANDE ce soir, dans ce
//  couloir meme : `node scripts/v10/oeil/oeil.mjs --serveur` a ecrit
//  « serveur deja a l'ecoute, il est reutilise » et a mesure ses trois
//  cellules sur le `vite preview` (pid 17368, ne a 18:24:42) d'un AUTRE
//  Œil (pid 20388, `oeil.mjs --serveur`, ne a 18:24:40) encore vivant.
//  Le proprietaire tue le sien dans son `finally` : s'il avait fini deux
//  secondes plus tot, mes `page.goto` tombaient — le fantome n436 du
//  02.09, a l'identique.
//
//  CE QUI CLOUAIT L'ŒIL AU PORT, et que la Porte a nomme sans pouvoir le
//  reparer (porte.mjs l.803-810) : viser un autre port faisait ecrire le
//  rapport sous `OEIL-LETZTER-LAUF.<hote>.json`, que ni la ronde ni le
//  greffier ni l'instruction ne lisent. Le remede coupe donc la question
//  en deux, la ou elle avait ete confondue :
//   · le SOL est ETRANGER quand un `--url` le fait viser un hote qu'on
//     n'a pas lance (la production, une preview d'ailleurs) — la regle
//     K-0086 reste entiere, et c'est elle qui renomme le rapport ;
//   · le PORT n'est qu'une adresse. Notre propre `vite preview` sur le
//     build local reste NOTRE sol, sur 4173 comme sur 4212 : le rapport
//     garde son nom, et la ronde le lit.
//  `--url http://localhost:4173` reste le sol habituel, sans renommage :
//  qui vise le port de l'Œil ne vise pas ailleurs.
// ============================================================
const PORT_HABITUEL = 4173;
const SOL_HABITUEL = `http://localhost:${PORT_HABITUEL}`;
const URL_DONNEE = lireArg("--url", null);
const SOL_ETRANGER = !!URL_DONNEE && URL_DONNEE !== SOL_HABITUEL;
// Le sol se connait avant la mesure et APRES le choix du port : ce que
// `--serveur` prend, il l'inscrit ici, et le rapport porte l'adresse
// reellement mesuree (champ `base`).
let BASE = URL_DONNEE || SOL_HABITUEL;
const AVEC_SERVEUR = drapeau("--serveur");
const APPROUVER = drapeau("--referenz");

// 24.09.2026 — UNE SEULE AUTORITE POUR LE NAVIGATEUR. Cette liste etait la
// COPIE de celle de `gemeinsam.mjs`, et elle est restee en arriere le jour ou
// l originale a appris Linux et macOS : l Oeil refusait de prendre son sol
// (« aucun navigateur trouve », code 2) sur une machine ou schirm, lui,
// mesurait. Deux listes pour un seul fait, c est une liste de trop. Le motif
// d echec et le code de sortie ne bougent pas : c est un contrat, deux bancs
// le lisent.
let CHROME = null;
try { CHROME = chromePfad(); } catch { CHROME = null; }
if (!CHROME) { console.error("OEIL: aucun navigateur trouve (Chrome/Edge)."); process.exit(2); }

const MAISON = join(homedir(), "JosanV10");
const REFERENZ = join(MAISON, "referenz");
const AKTUELL = join(MAISON, "aktuell");
const MANIFEST = join(repo, "docs", "AUTOPILOT", "V10", "OEIL-MANIFEST.json");
// Le sol propre garde le nom que la ronde connait ; tout autre sol ecrit a
// COTE, sous son hote, et ne peut donc jamais se faire passer pour l'etat
// de l'organe.
const HOTE = SOL_ETRANGER ? BASE.replace(/^https?:\/\//, "").replace(/[^a-zA-Z0-9.-]/g, "-") : null;
const NOM_RAPPORT = SOL_ETRANGER ? `OEIL-LETZTER-LAUF.${HOTE}.json` : "OEIL-LETZTER-LAUF.json";
const RAPPORT = join(repo, "docs", "AUTOPILOT", "V10", NOM_RAPPORT);
// Et le referentiel, lui, ne s'approuve QUE depuis le sol propre. Meme
// doctrine que n426 : une approbation qui grave dans le manifeste des
// pixels venus d'ailleurs empoisonne toutes les mesures suivantes, et le
// refus se dit au lieu de se subir.
if (SOL_ETRANGER && APPROUVER) {
  console.error(`OEIL: --referenz REFUSE depuis un sol etranger (${BASE}). Le referentiel s'approuve depuis ${SOL_HABITUEL}, jamais d'ailleurs.`);
  process.exit(2);
}
for (const d of [REFERENZ, AKTUELL, dirname(MANIFEST)]) mkdirSync(d, { recursive: true });

const ECRANS = JSON.parse(readFileSync(join(ici, "ecrans.json"), "utf8"));

// ---------- L5 : la palette, extraite des sources de style ----------
// La palette n'est pas un idéal décrété : c'est l'ensemble des couleurs
// que l'app SE DONNE dans ses sources (styles.js, AuthGate, index.html).
// La loi attrape ce qui apparaît à l'écran sans exister dans AUCUNE
// source : un état de bouton inventé localement, une couleur du
// navigateur jamais choisie. Les dégradés (backgroundImage) ne sont pas
// mesurés en v1, et c'est dit.
function paletteDesSources() {
  const sources = ["src/styles.js", "src/AuthGate.jsx", "index.html"];
  const triples = new Set();
  const hex = (h) => {
    if (h.length === 4) h = "#" + [...h.slice(1)].map((c) => c + c).join("");
    const n = parseInt(h.slice(1), 16);
    triples.add(`${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`);
  };
  for (const p of sources) {
    const chemin = join(repo, p);
    if (!existsSync(chemin)) continue;
    const s = readFileSync(chemin, "utf8");
    for (const m of s.match(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g) || []) hex(m.toLowerCase());
    for (const m of s.match(/rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+/g) || []) {
      const [r, g, b] = m.match(/\d+/g);
      triples.add(`${r},${g},${b}`);
    }
  }
  // Les ancres du navigateur que personne ne déclare mais que tout style
  // hérite : le blanc, le noir, le transparent composé.
  triples.add("255,255,255"); triples.add("0,0,0");
  return triples;
}
const PALETTE = paletteDesSources();
const LARGEURS = [
  { nom: "handy", largeur: 375, hauteur: 812, mobile: true },
  { nom: "tablette", largeur: 768, hauteur: 1024, mobile: false },
  { nom: "arbeitsplatz", largeur: 1440, hauteur: 900, mobile: false },
];
const THEMES = ["hell", "dunkel"];

// ---------- serveur local (vite preview sur le build existant) ----------
let serveur = null;
// 03.09 — le refus de connexion est ATTENDU tant que le serveur monte : la
// boucle sonde, elle n'avale pas pour autant. La DERNIERE erreur est gardee
// et redite si l'attente echoue, au lieu de laisser « le serveur n'a pas
// repondu » sans son motif (un port pris, un pare-feu, un ECONNREFUSED).
let derniereErreurHttp = null;
async function attendreHttp(url, essais = 40) {
  for (let i = 0; i < essais; i++) {
    try { const r = await fetch(url); if (r.ok || r.status === 200) return true; }
    catch (e) { derniereErreurHttp = e && (e.cause?.code || e.code || e.message); }
    await new Promise((res) => setTimeout(res, 250));
  }
  return false;
}
// ============================================================
//  PRENDRE LE SOL — LE PORT SE CHOISIT LIBRE, ET « LIBRE » EST UN BIND.
//
//  Les trois FAITS viennent du module de la Porte (baumbewegung.mjs, ou
//  ils ont ete mesures et ou un banc les tient) : `portFrei` PREND le
//  port au lieu de frapper — un socket muet fait jeter `fetch` et n'en
//  est pas moins pris ; `bodenBesetzt` dit si quelqu'un repond deja ;
//  `lebtNoch` dit si NOTRE serveur vit encore quand le port repond — un
//  `vite --strictPort` mort-ne fait repondre le serveur d'AUTRUI, et
//  c'est tout le fantome n436 ②. Le geste est ici, avec les mots de
//  l'Œil, parce qu'un `grund` qui dirait « la Porte » dans un rapport de
//  l'Œil mentirait sur qui a mesure ; les FAITS, eux, ne sont pas
//  recopies.
//
//  ET L'ŒIL NE REPREND PLUS LE SERVEUR D'AUTRUI. Avec `--serveur` il
//  monte le SIEN : un port pris n'est plus une aubaine, c'est un port
//  suivant. Sans `--serveur`, rien ne change — on vise un serveur deja
//  debout, et c'est ce qu'on a demande.
// ============================================================
const PORTS_CANDIDATS = [PORT_HABITUEL,
  // Une suite PROPRE au processus : deux Œils lances la meme seconde ne
  // se disputent pas le meme second choix.
  ...Array.from({ length: 20 }, (_, i) => 4200 + ((process.pid + i) % 300))];
async function prendreLeSol(port, vite) {
  const url = `http://localhost:${port}`;
  if (await bodenBesetzt(url, 1500))
    return { eigen: false, grund: `un serveur repond deja sur ${url} : il est a autrui, et son proprietaire le tue dans son finally (n436)` };
  const libre = await portFrei(port);
  if (libre === false)
    return { eigen: false, grund: `le port ${port} est PRIS (bind refuse) alors que rien n'y repond en HTTP — un serveur d'autrui y monte ou s'y tait (n436 ①)` };
  if (libre === null)
    return { eigen: false, grund: `impossible de savoir si le port ${port} est libre (bind sans reponse) — on ne devine pas, on passe au suivant` };
  let proc = null;
  try {
    proc = spawn(process.execPath, [vite, "preview", "--port", String(port), "--strictPort"], {
      cwd: repo, stdio: "ignore",
    });
  } catch (e) { return { eigen: false, grund: `vite n'a pas pu etre lance sur ${port} (${String(e && e.message).slice(0, 80)})` }; }
  proc.on("error", (e) => { derniereErreurHttp = String((e && e.message) || e); });
  for (let i = 0; i < 40; i++) {
    if (!lebtNoch(proc))
      // 01.10.2026 . QM3 — CE MOTIF AFFIRMAIT UNE CAUSE QU IL N AVAIT PAS
      // MESUREE. Il disait le port pris entre deux instants ; le jour ou le
      // binaire de vite manquait, il l a dit vingt et une fois de suite, et
      // le lecteur a cherche un serveur d autrui qui n existait pas. On
      // enonce donc le FAIT, et les deux causes possibles comme telles.
      return { eigen: false, proc, grund: `notre vite est MORT aussitot sur ${port} (sortie ${proc.exitCode ?? proc.signalCode}) — soit le port a ete pris entre le bind de controle et le lancement, soit vite n a pas demarre du tout (n436 ②)` };
    if (await bodenBesetzt(url, 500)) {
      // VIVANT APRES la reponse, aussi : repondre n'est un titre de
      // propriete que si le repondeur est le notre.
      if (!lebtNoch(proc))
        return { eigen: false, proc, grund: `notre vite est mort pendant la frappe sur ${port} — c'est le serveur d'autrui qui repond (n436 ②)` };
      return { eigen: true, proc };
    }
    await new Promise((res) => setTimeout(res, 250));
  }
  tuerLeServeur(proc);
  return { eigen: false, proc, grund: `notre vite n'a pas repondu sur ${url} en 10 s${derniereErreurHttp ? ` (${derniereErreurHttp})` : ""}` };
}

// Sous Windows, tuer le node de vite laisse vivre ce qu'il a lance : un
// `vite preview` orphelin sur un port EST le fantome n436 pour la marche
// suivante. On abat l'arbre par le pid, comme la Porte le fait pour P4.
function tuerLeServeur(proc) {
  if (!proc || !lebtNoch(proc)) return;
  try {
    if (process.platform === "win32")
      spawnSync("taskkill", ["/PID", String(proc.pid), "/T", "/F"], { encoding: "utf8", shell: false, timeout: 30000 });
    else proc.kill("SIGTERM");
  } catch { proc.kill(); }
}

async function demarrerServeur() {
  // 03.09 — `--serveur` sert LE SOL PROPRE, et lui seul. Avec `--url` vise
  // ailleurs, monter un vite preview sur 4173 puis attendre une reponse de
  // l'autre hote melange deux sols : ou bien l'attente echoue sur un
  // serveur qui va tres bien, ou bien la prod repond et l'Œil annonce
  // « serveur deja a l'ecoute » pour un serveur qu'il n'a pas lance. Meme
  // doctrine que K-0086 : le refus se dit au lieu de se subir.
  if (SOL_ETRANGER) {
    console.error(`OEIL: --serveur REFUSE avec un sol etranger (${BASE}). Le serveur local ne sert que ${SOL_HABITUEL} ; vise ailleurs, l'hote est deja debout.`);
    process.exit(2);
  }
  if (!existsSync(join(repo, "dist", "index.html"))) {
    console.error("OEIL: dist/ absent. Lancer d'abord: npm run build"); process.exit(2);
  }
  // 01.10.2026 . QM3 — LE BINAIRE SE DEMANDE AU RESOLVEUR (voir viteBin),
  // et son ABSENCE se dit ICI, en une fois. Avant, elle se deguisait en
  // vingt et un ports pris : un refus doit nommer sa cause, pas en inventer
  // une chez le voisin.
  const vite = viteBin();
  if (!existsSync(vite)) {
    console.error("OEIL: vite introuvable (" + vite + "). Lancer d'abord: npm install");
    process.exit(2);
  }
  const motifs = [];
  for (const port of PORTS_CANDIDATS) {
    const sol = await prendreLeSol(port, vite);
    if (sol.eigen) {
      serveur = sol.proc;
      BASE = `http://localhost:${port}`;
      console.log(`OEIL: sol PROPRE — vite preview ${sol.proc.pid} sur ${BASE}`
        + (port === PORT_HABITUEL ? "." : ` (le port habituel ${PORT_HABITUEL} etait pris : ${motifs[0]}).`));
      return;
    }
    motifs.push(`${port} — ${sol.grund}`);
  }
  console.error(`OEIL: aucun port libre pour le serveur de mesure. ${PORTS_CANDIDATS.length} essais :\n  `
    + motifs.slice(0, 6).join("\n  "));
  process.exit(2);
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
  // Q22 (tranchée par le propriétaire le 02.09.2026, appliquée ici le 03.09) —
  // LA LOI DU POUCE SE MESURE SUR LE LABEL QUI ACTIVE. Une case à cocher
  // ou un radio natif fait 13x13 dans tous les navigateurs ; quand il vit
  // DANS son <label>, c'est le label qui l'active sur toute sa surface, et
  // c'est donc lui que le doigt vise. Mesure qui a fondé la décision (sonde
  // chrome-handy-daumen) : deux radios de 13x13 portés par un label de
  // 321x56 — l'instrument criait sur une cible que personne ne rate.
  // LA MOITIÉ QUI PROTÈGE L'AUTRE, celle qu'on perd toujours : le compte
  // BRUT reste dit à côté (champ « roh »), sinon un chiffre baisserait parce que
  // l'instrument a changé d'avis, et plus personne ne pourrait le relire.
  // Règle identique à scripts/v10/schirm/proben/chrome-handy-daumen.schirm.mjs
  // (zielRect). Elle vit en double parce qu'elle s'exécute DANS la page :
  // rien de gemeinsam.mjs n'y est importable. Les deux copies se lisent
  // ensemble — changer l'une seule ferait diverger deux mesures du même fait.
  const zielRect = (e) => {
    const l = e.closest("label");
    return l && l.contains(e) ? l.getBoundingClientRect() : e.getBoundingClientRect();
  };
  let L2 = { verdict: true, fautifs: [], roh: 0 };
  if (${estMobile}) {
    for (const e of visibles("button, a[href], input, select, textarea, [role=button]")) {
      const brut = e.getBoundingClientRect();
      if (Math.min(brut.width, brut.height) < 44) L2.roh += 1;
      const r = zielRect(e);
      const min = Math.min(r.width, r.height);
      if (min < 44) L2.fautifs.push({
        balise: e.tagName.toLowerCase(),
        type: e.getAttribute("type") || "",
        texte: (e.innerText || e.value || e.getAttribute("aria-label") || "").trim().slice(0, 40),
        px: Math.round(min),
        // ce que le doigt avait vraiment sous lui, quand un label porte la cible
        label_wh: (() => { const l = e.closest("label"); if (!l) return ""; const q = l.getBoundingClientRect();
          return Math.round(q.width) + "x" + Math.round(q.height); })(),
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

  // L5 — les couleurs RENDUES, avec un exemple porteur par couleur.
  const analyse = (txt) => {
    const m = String(txt).match(/rgba?\\((\\d+),\\s*(\\d+),\\s*(\\d+)(?:,\\s*([0-9.]+))?\\)/);
    if (!m) return null;
    const a = m[4] === undefined ? 1 : parseFloat(m[4]);
    return { r: +m[1], g: +m[2], b: +m[3], a };
  };
  const couleurs = new Map();
  const tous = visibles("*").slice(0, 2500);
  for (const e of tous) {
    const s = getComputedStyle(e);
    for (const prop of ["color", "backgroundColor", "borderTopColor", "borderBottomColor", "borderLeftColor", "borderRightColor"]) {
      const c = analyse(s[prop]);
      if (!c || c.a < 0.02) continue;
      const cle = c.r + "," + c.g + "," + c.b;
      if (!couleurs.has(cle)) couleurs.set(cle, {
        balise: e.tagName.toLowerCase(),
        classe: String(e.className).slice(0, 40), prop,
      });
    }
  }
  const L5 = [...couleurs.entries()].map(([triple, ex]) => ({ triple, ...ex }));

  // L6 — le contraste du texte contre son fond OPAQUE le plus proche.
  // Sur image ou vidéo, la mesure est impossible sans compositing : ces
  // textes sont COMPTÉS (sansFond), jamais tus.
  const lum = (r, g, b) => {
    const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  // 03.09.2026 (soir, couloir B) — LE FOND ABSENT A DEUX CAUSES, ET ELLES
  // NE VALENT PAS PAREIL. \`fondDe\` rendait \`null\` aussi bien pour un texte
  // posé sur une IMAGE ou une VIDEO (mesure vraiment impossible sans
  // compositing — c'est l'excuse que l'en-tête revendique) que pour un
  // texte dont AUCUN ancêtre n'a de fond opaque jusqu'à la racine (rien
  // n'est peint derrière : ce n'est pas une impossibilité de mesure, c'est
  // un fond qu'on n'a pas trouvé). Les deux tombaient dans le même
  // compteur et se couvraient l'un l'autre. La cause est désormais rendue.
  // 03.09.2026 (soir, correcteur R24/instrument) — K-1827 : LA VIDEO N'EST
  // PAS UN ANCETRE, ET LA REMONTEE LA TRAVERSAIT SANS LA VOIR.
  // \`fondDe\` ne parcourait que la chaine des PARENTS. Un element peint
  // DERRIERE le texte sans le contenir — la <video> .jg-video de l'ecran de
  // connexion est un FRERE (z-index 0), avec 3 a 6 voiles semi-transparents
  // entre elle et le texte — n'est sur aucun chemin d'ancetres : la
  // remontee l'ignorait et s'arretait sur le premier fond opaque plus loin
  // (div.jg-root, rgb(10,21,35)). Mesure du couloir B : 11 textes sur 11
  // avaient une video peinte sous eux, 9 etaient juges contre un fond QUE
  // PERSONNE NE VOIT, et TOUJOURS dans le sens de la surestimation
  // (h1 « Cockpit » 18.35 annonce contre 9.88 reel ; span « Josan » 6.83
  // contre 3.46). On lit desormais la PILE REELLEMENT PEINTE sous le texte
  // (elementsFromPoint au centre de sa boite), pas la seule parente : le
  // premier fond opaque de cette pile fait foi, et une <video>/<img>/
  // <canvas> rencontree AVANT lui rend la mesure impossible — c'est le
  // \`sansFond\` que l'en-tete promet depuis toujours et qui rendait 0.
  // La remontee des ancetres reste le repli quand la pile est indisponible
  // (boite vide, texte hors de la fenetre) : on ne perd aucun cas.
  const pilePeinte = (e) => {
    const r = e.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    if (r.bottom < 0 || r.top > window.innerHeight) return null;
    const x = Math.min(Math.max(r.left + r.width / 2, 1), window.innerWidth - 1);
    const y = Math.min(Math.max(r.top + r.height / 2, 1), window.innerHeight - 1);
    const pile = document.elementsFromPoint(x, y) || [];
    const i = pile.indexOf(e);
    if (i >= 0) return pile.slice(i);
    return pile.length ? pile : null;
  };
  const fondDeLaPile = (pile) => {
    for (const n of pile) {
      if (!n || !n.tagName) continue;
      const t = n.tagName.toLowerCase();
      if (t === "video" || t === "img" || t === "canvas" || t === "svg") {
        const src = n.currentSrc || n.getAttribute("poster") || n.getAttribute("src") || t;
        return { fond: null, cause: "image_ou_video", sur: t, bild: 'url("' + src + '")' };
      }
      const st = getComputedStyle(n);
      const c = analyse(st.backgroundColor);
      if (c && c.a >= 0.99) return { fond: c };
      if (st.backgroundImage && st.backgroundImage !== "none")
        return { fond: null, cause: "image_ou_video", sur: t, bild: st.backgroundImage };
    }
    return null;
  };
  const fondDe = (e) => {
    const pile = pilePeinte(e);
    if (pile) { const trouve = fondDeLaPile(pile); if (trouve) return trouve; }
    let a = e;
    while (a && a !== document.documentElement) {
      const c = analyse(getComputedStyle(a).backgroundColor);
      if (c && c.a >= 0.99) return { fond: c };
      const st = getComputedStyle(a);
      if (st.backgroundImage && st.backgroundImage !== "none")
        return { fond: null, cause: "image_ou_video", sur: a.tagName.toLowerCase(), bild: st.backgroundImage };
      a = a.parentElement;
    }
    return { fond: null, cause: "aucun_fond_opaque", sur: "racine" };
  };
  let L6 = { fautifs: [], sansFond: 0, sansFondListe: [] };
  for (const e of tous) {
    const texteRes = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join("").trim();
    if (!texteRes) continue;
    // Un emoji est un glyphe COULEUR : la propriété color ne le teint pas,
    // le contraste ne s'y mesure pas (calibrage du 27.08 : l'œil 👁 rendait
    // un ratio de 1.14 qui n'existait pas). Sans lettre ni chiffre, on passe.
    if (!/[A-Za-z0-9\\u00C0-\\u024F\\u0400-\\u04FF]/.test(texteRes)) continue;
    const s = getComputedStyle(e);
    const fg = analyse(s.color);
    if (!fg || fg.a < 0.05) continue;
    const trouve = fondDe(e);
    const bg = trouve.fond;
    if (!bg) {
      L6.sansFond += 1;
      // « compté, jamais tu » : un compteur nu ne se juge pas. On NOMME le
      // texte qu'on n'a pas su mesurer, sa balise, sa taille et la cause.
      L6.sansFondListe.push({
        balise: e.tagName.toLowerCase(),
        texte: (e.innerText || texteRes).trim().slice(0, 40),
        cause: trouve.cause, sur: trouve.sur,
        px: Math.round((parseFloat(s.fontSize) || 16) * 10) / 10,
        // LES FAITS BRUTS, pour que NODE puisse juger un degrade : la
        // couleur du texte et la couche de fond, telles que calculees.
        couleur: s.color, gras: parseInt(s.fontWeight, 10) >= 700, bild: trouve.bild || "",
      });
      continue;
    }
    // texte semi-transparent : composé sur son fond avant la mesure.
    const r = fg.r * fg.a + bg.r * (1 - fg.a), g = fg.g * fg.a + bg.g * (1 - fg.a), b = fg.b * fg.a + bg.b * (1 - fg.a);
    const l1 = lum(r, g, b), l2 = lum(bg.r, bg.g, bg.b);
    const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    const px = parseFloat(s.fontSize) || 16;
    const gras = parseInt(s.fontWeight, 10) >= 700;
    const seuil = px >= 24 || (px >= 18.66 && gras) ? 3.0 : 4.5;
    if (ratio < seuil) L6.fautifs.push({
      balise: e.tagName.toLowerCase(),
      texte: (e.innerText || "").trim().slice(0, 40),
      ratio: Math.round(ratio * 100) / 100, seuil,
    });
  }
  return { L1, L2, L3, L5, L6 };
})()`;

// ---------- la matrice ----------
// 03.09 — LE NAVIGATEUR SE REND TOUJOURS, MEME QUAND LA MESURE MEURT.
// Il vivait dans une variable locale de `jouer()` et n'etait ferme qu'a la
// fin du chemin heureux : une cellule qui jetait (goto en timeout, page
// detruite) laissait un Chrome headless vivant jusqu'a la mort du process,
// avec le jeton de l'ecluse rendu par le crochet `exit` mais le navigateur,
// lui, toujours debout sur une machine qui n'a pas un giga-octet a perdre.
// Il est donc hors de la fonction, et rendu dans le `finally` du bas —
// comme le serveur. Ce qu'on prend, on le rend dans un finally, jamais
// « a la fin ».
let navigateur = null;
async function fermerNavigateur() {
  if (!navigateur) return;
  const n = navigateur;
  navigateur = null;                         // jamais deux fermetures
  try { await n.close(); }
  catch (e) { console.error(`OEIL: le navigateur a refuse de se fermer (${e && e.message}) — dit, jamais avale.`); }
}
async function jouer() {
  // L'ECLUSE DU NAVIGATEUR (29.08, decision de le propriétaire). Meme regle que
  // pour le pilote : six mesureurs tournent, un seul Chrome vit. L'Oeil
  // n'y echappe pas -- deux navigateurs pesent plus d'un giga-octet, et
  // la machine en a 0,17 de libre quand le pool est plein. Un Oeil qui
  // s'ouvrirait par-dessus un mesureur ferait exactement le mal qu'on
  // corrige, avec en plus des captures rendues sur une machine a genoux.
  const jeton = await nimmWennFrei("CHROME", MOI_OEIL, { pollMs: 10000, maxWartenMs: 20 * 60000 });
  if (!jeton.genommen) {
    throw new Error("PAS PU MESURER A L'ECRAN : l'ecluse du navigateur est tenue depuis "
      + `${jeton.alterMin ?? "?"} min par ${jeton.wer ?? "un autre mesureur"}, 20 min d'attente n'ont pas suffi. `
      + "Aucune capture n'est rendue plutot qu'une capture fausse.");
  }
  navigateur = await puppeteer.launch({
    executablePath: CHROME, headless: "new",
    args: [...chromeSandkastenArgs(), "--no-first-run", "--disable-extensions", "--hide-scrollbars",
      "--disable-gpu", "--force-color-profile=srgb", "--force-device-scale-factor=1",
      "--disable-lcd-text", "--font-render-hinting=none",
      // 29.08 — un couloir est JETABLE : il ne doit rien telecharger ni
      // rien garder. Sans ces drapeaux il gonflait a 100 Mo par mesure.
      "--disable-component-update", "--disk-cache-size=1", "--media-cache-size=1", "--disable-features=OptimizationHints,MediaRouter"],
  });
  const manifesteAncien = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, "utf8")) : { cellules: {} };
  const manifesteNeuf = { approuve_le: manifesteAncien.approuve_le || null, cellules: {} };
  // n426 : combien de cellules ont VRAIMENT ete approuvees. Une approbation
  // qui n'approuve rien ne doit pas dater le referentiel du jour.
  let approuvees = 0;
  const rapport = { joue_le: new Date().toISOString(), base: BASE, cellules: [], verdict: "VERT" };

  for (const ecran of ECRANS) {
    for (const l of LARGEURS) {
      // Q28, TRANCHEE PAR LE PROPRIÉTAIRE le 02.09 : l'Anmeldung est un ecran
      // d'image unique (fond ecrit en dur, video de rail) — l'axe des themes
      // n'y change rien (K-0084 : six cellules declarees, trois images). Un
      // ecran `einzelbild` ne se multiplie plus par un axe qu'il n'a pas.
      for (const theme of (ecran.einzelbild ? ["hell"] : THEMES)) {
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
        // K-0084 (29.08) — L'AXE DES THEMES DOIT PARLER LA LANGUE DE L'APP.
        // La preference du systeme ne suffit pas : l'app ne la lit nulle
        // part. Elle pose le theme par l'ATTRIBUT `data-theme` sur la
        // racine (App.jsx, applyUi : "dunkel" -> dark). Tant que l'Œil
        // n'armait que `prefers-color-scheme`, ses trois cellules
        // « dunkel » rendaient l'image de leurs jumelles « hell », octet
        // pour octet — six cellules declarees, quatre images mesurees.
        // On arme donc LES DEUX, et l'attribut AVANT le premier rendu :
        // pose apres le goto, la capture photographierait le theme d'avant.
        await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: theme === "dunkel" ? "dark" : "light" }]);
        const themeAttribut = theme === "dunkel" ? "dark" : "light";
        await page.evaluateOnNewDocument((t) => {
          const poser = () => { if (document.documentElement) document.documentElement.dataset.theme = t; };
          poser();
          document.addEventListener("DOMContentLoaded", poser, { once: true });
        }, themeAttribut);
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
        //
        // n426 (K-0085, 29.08) — MAIS FIGER NE SUFFIT PAS : IL FAUT AVOIR
        // DE QUOI FIGER. La video est posee derriere un POSTER
        // (AuthGate.jsx : preload="metadata" poster="/rail-bg.jpg"), et
        // Chrome ne peint la frame qu'a partir de readyState >= 2. Tant
        // que les donnees ne sont pas la, `currentTime = 0` ne declenche
        // aucun "seeked" : l'ancien gel abandonnait au bout de 1500 ms,
        // EN SILENCE, et photographiait le poster. Preuve directe :
        // rail-bg.mp4 ecarte du sol, l'Œil rend exactement les empreintes
        // qui ont fait naitre K-0085 (arbeitsplatz 3b7c3d9d7f4ce136) et
        // K-0084 (tablette e74e6d2765ff69c4). Trois konstats du 28.08
        // etaient le poster, jamais l'app.
        // On ATTEND donc les donnees, PUIS on gele, et le gel rend compte
        // de lui-meme au lieu de renoncer sans le dire.
        const gel = await page.evaluate(async (budget) => {
          const attendre = (v, ev, ms) => new Promise((res) => {
            let clos = false;
            const fini = (ok) => { if (!clos) { clos = true; res(ok); } };
            v.addEventListener(ev, () => fini(true), { once: true });
            setTimeout(() => fini(false), ms);
          });
          // ============================================================
          //  04.09.2026 (correcteur d'instrument, K-1867) — LA FRAME PEINTE
          //  N'EST PAS `currentTime`, ET C'EST TOUT LE FLOTTEMENT.
          //
          //  MESURE QUI FONDE CETTE REPARATION (13 laufs consecutifs sur un
          //  dist inchange, 04.09 02h55-03h10) : anmeldung.tablette.hell a
          //  rendu 88c92bc75e6e1efa DOUZE fois et 67e3cef0963c7700 UNE fois.
          //  Les deux PNG sont sur le disque et ont ete DIFFUSES pixel a
          //  pixel : 732 369 pixels differents sur 786 432 (93,13 %), boite
          //  PLEIN CADRE (0..767 x 0..1023), 1024 lignes sur 1024 touchees,
          //  delta max 93 et delta moyen 8,62 — la signature d'une AUTRE
          //  IMAGE DU FILM vue a travers les voiles semi-transparents de
          //  l'ecran, jamais celle d'un antialiasing (localise) ni d'une
          //  police (quelques lignes). Et dans les DEUX laufs, l'etat
          //  declare etait rigoureusement le meme, aux deux instants :
          //  readyState 4, currentTime 0, paused true, gele true,
          //  derive_seit_dem_gel false. C'est la preuve directe que
          //  `currentTime === 0` NE PROUVE PAS que la frame zero est PEINTE.
          //
          //  LA CAUSE : `v.currentTime = 0` quand currentTime vaut DEJA 0 ne
          //  declenche rien — ni "seeked", ni presentation d'une nouvelle
          //  frame au compositeur. La frame qui reste affichee est celle qui
          //  avait ete decodee AVANT la pause, et elle depend de l'instant ou
          //  la pause est tombee : d'un lauf a l'autre, une image differente.
          //  Le gel arretait bien la video ; il ne repeignait pas l'ecran.
          //
          //  LE REMEDE, EN DEUX MOITIES QUI NE VALENT QUE PRISES ENSEMBLE :
          //   ① un SEEK ALLER-RETOUR force (ailleurs, puis zero) : il y a
          //     toujours une presentation, meme si on etait deja a zero ;
          //   ② la frame REELLEMENT PRESENTEE se lit, au lieu de se
          //     supposer — `requestVideoFrameCallback` rend le `mediaTime`
          //     de chaque image poussee au compositeur. Le gel n'est tenu
          //     que si la derniere image presentee est celle de zero.
          //  Sans rVFC (navigateur qui ne l'a pas), on retombe exactement
          //  sur l'ancien jugement : on ne transforme pas un manque de
          //  mesure en TROU permanent.
          // ============================================================
          const rvfcDispo = typeof HTMLVideoElement !== "undefined"
            && typeof HTMLVideoElement.prototype.requestVideoFrameCallback === "function";
          // Le journal des images PRESENTEES, par video, garde sur la page :
          // le declic (plus bas) le relit pour savoir si l'image a bouge.
          window.__oeilFrames = new Map();
          // ============================================================
          //  04.09.2026 (constructeur « instruments », ronde 7 — K-1867,
          //  DEUXIEME TOUR) — LA PREUVE ACCEPTAIT UNE IMAGE D'AVANT LE SEEK.
          //
          //  CE QUI A ETE MESURE, ET C'EST LA PIECE. Le controle final du
          //  correcteur (04.09 01:03:40 → 01:04:33, cinq laufs sur le dist
          //  de 00:54:14, gel_derive false et cellules_non_gelees 0 aux
          //  CINQ) a rendu anmeldung.handy.hell DEUX FOIS DIFFEREMMENT :
          //  1b0c8ff1d77abbef aux laufs 1, 3, 4, 5 et b3a13a33ae8aebd3 au
          //  lauf 2. Les deux PNG ont ete gardes cote a cote et DIFFUSES
          //  par scripts/v10/oeil/pixel-diff.mjs :
          //    241 853 pixels differents sur 304 500 (79,43 %),
          //    boite PLEIN CADRE 0,0 → 374,811, 812 lignes sur 812,
          //    375 colonnes sur 375, delta max 81, delta moyen 5,38.
          //  Meme signature, au chiffre pres, que le flottement de
          //  anmeldung.tablette.hell du matin (93,13 %, delta max 93,
          //  moyen 8,62) : une AUTRE SURFACE DE FOND vue a travers les
          //  memes voiles — jamais un antialiasing (localise) ni une
          //  police (quelques lignes). La reparation du matin (aller-retour
          //  + rVFC) n'a donc PAS ferme handy : elle a reduit le flottement
          //  sans le supprimer.
          //
          //  LA CAUSE, ET ELLE EST DANS CES QUINZE LIGNES. Le journal
          //  `__oeilFrames` etait arme AVANT les seeks et n'etait JAMAIS
          //  vide : la video de l'Anmeldung est en autoplay, une premiere
          //  image lui est presentee des le chargement, et sa mediaTime
          //  vaut ~0 (le film vient de commencer). `attendreFrameZero`
          //  lisait cette entree-la et rendait `true` IMMEDIATEMENT, avant
          //  meme que la presentation demandee par le seek de retour ne
          //  soit arrivee. La preuve « l'image zero est peinte » etait donc
          //  une preuve d'AVANT le geste qu'elle devait prouver : quand le
          //  compositeur avait deja pousse l'image zero, l'empreinte etait
          //  1b0c8ff1d77abbef ; quand il ne l'avait pas encore fait,
          //  l'obturateur s'ouvrait sur le poster (/rail-bg.jpg, une image
          //  fixe TRES PROCHE du premier plan du film — d'ou un ecart plein
          //  cadre de faible amplitude, delta max 81, et non un aplat).
          //
          //  LE REMEDE : le journal se VIDE juste avant le seek de retour,
          //  et la preuve n'accepte plus qu'une image POSTERIEURE a ce
          //  vidage. On ne se contente plus de « une image a zero existe » :
          //  on exige « une image a zero est arrivee DEPUIS que je l'ai
          //  demandee ». Un compteur `gen` porte cette anteriorite au lieu
          //  d'une horloge — deux presentations peuvent tomber dans la
          //  meme milliseconde.
          // ============================================================
          window.__oeilFrameGen = new Map();
          const suivre = (v, i) => {
            if (!rvfcDispo) return;
            const tour = (_maintenant, meta) => {
              const gen = window.__oeilFrameGen.get(i) || 0;
              window.__oeilFrames.set(i, { mediaTime: meta ? meta.mediaTime : null, gen });
              try { v.requestVideoFrameCallback(tour); } catch { /* video detruite */ }
            };
            try { v.requestVideoFrameCallback(tour); } catch { /* aucune image a venir */ }
          };
          /** Ouvre une generation neuve : tout ce qui etait consigne avant
           *  cesse de valoir preuve. Rend le numero a exiger ensuite. */
          const neueGeneration = (i) => {
            const g = (window.__oeilFrameGen.get(i) || 0) + 1;
            window.__oeilFrameGen.set(i, g);
            window.__oeilFrames.delete(i);
            return g;
          };
          const attendreFrameZero = (i, ms, abGen = 0) => new Promise((res) => {
            const t0 = performance.now();
            const voir = () => {
              const f = window.__oeilFrames.get(i);
              if (f && f.mediaTime !== null && Math.abs(f.mediaTime) < 0.001 && (f.gen || 0) >= abGen) return res(true);
              if (performance.now() - t0 > ms) return res(false);
              requestAnimationFrame(voir);
            };
            voir();
          });
          const etats = [];
          const videos = [...document.querySelectorAll("video")];
          for (let i = 0; i < videos.length; i++) {
            const v = videos[i];
            try {
              // ① les donnees d'abord — sans elles, c'est le poster qui est peint.
              if (v.readyState < 2) { try { v.load(); } catch { /* pas de source */ } await attendre(v, "loadeddata", budget); }
              // ② on ecoute les images AVANT de toucher a la video : une
              // presentation ratee ne se rattrape pas apres coup.
              suivre(v, i);
              // ③ le gel ensuite, et seulement ensuite.
              v.pause();
              const duree = Number.isFinite(v.duration) && v.duration > 0.2 ? v.duration : 0;
              // La generation s'ouvre AVANT le dernier seek : tout ce qui a
              // ete presente jusqu'ici (l'image d'autoplay, a mediaTime ~0
              // elle aussi) cesse de valoir preuve.
              let abGen = 0;
              if (duree) {
                // L'ALLER-RETOUR : deux seeks reels, donc deux presentations.
                const ailleurs = Math.min(0.1, duree / 2);
                let seek = attendre(v, "seeked", budget); v.currentTime = ailleurs; await seek;
                abGen = neueGeneration(i);
                seek = attendre(v, "seeked", budget); v.currentTime = 0; await seek;
              } else if (v.currentTime !== 0) {
                abGen = neueGeneration(i);
                const seek = attendre(v, "seeked", budget); v.currentTime = 0; await seek;
              }
              // Aucun seek n'a eu lieu (video sans duree, deja a zero) :
              // aucune presentation neuve ne viendra d'une video en pause.
              // On garde alors l'ancien jugement (abGen 0) plutot que de
              // transformer un manque de geste en TROU permanent.
              // ④ et l'image posee se PROUVE, elle ne se suppose pas — et la
              // preuve doit etre POSTERIEURE a la demande (K-1867, 2e tour).
              const framePosee = rvfcDispo ? await attendreFrameZero(i, 3000, abGen) : null;
              const f = window.__oeilFrames.get(i) || null;
              etats.push({
                readyState: v.readyState, currentTime: v.currentTime, paused: v.paused,
                peint: v.readyState >= 2 ? "frame" : "poster",
                rvfc: rvfcDispo, frame_mediaTime: f ? f.mediaTime : null, frame_posee: framePosee,
                // `framePosee === null` = pas de rVFC : l'ancien jugement,
                // ni plus severe ni plus laxiste. `false` = on a demande
                // l'image zero et elle n'est pas venue : le gel n'a pas tenu.
                gele: v.readyState >= 2 && v.paused && v.currentTime === 0 && framePosee !== false,
              });
            } catch (e) { etats.push({ gele: false, erreur: String(e).slice(0, 120) }); }
          }
          return etats;
        }, 8000);
        await page.evaluate(() => (document.fonts ? document.fonts.ready : Promise.resolve()));
        await new Promise((r) => setTimeout(r, 700));
        const lois = await page.evaluate(MESURE_LOIS(l.mobile));
        // ============================================================
        //  03.09.2026 (soir, couloir B) — L6 NE S'EXCUSE PLUS SUR UN DEGRADE.
        //  Mesure de ce soir, sur le build local : les DEUX seuls textes que
        //  L6 rangeait dans « sans fond » sur les trois cellules etaient les
        //  DEUX BOUTONS de l'ecran public — « Mitarbeiter » (13 px) et
        //  « Anmelden » (15 px) — tous deux sur un `linear-gradient`, et le
        //  rapport n'en disait que le nombre : « 2 ». Un degre n'est pas une
        //  video : ses arrets sont rendus en rgb() et se mesurent. Le
        //  jugement est PUR et importe (kontrast.mjs) ; un degrade qui ECHOUE
        //  devient un fautif L6 comme un autre, et n'est plus une excuse.
        for (const t of (lois.L6.sansFondListe || [])) {
          const u = verlaufUrteil(t);
          t.mesure = u;
          if (!u.messbar) continue;
          t.cause = "degrade_mesure";
          if (!u.ok) lois.L6.fautifs.push({ balise: t.balise, texte: t.texte, ratio: u.pire.ratio, seuil: u.seuil, sur: `degrade ${u.pire.fond}` });
        }
        // Le compteur ne retient que ce qui reste VRAIMENT non mesurable.
        lois.L6.sansFond = (lois.L6.sansFondListe || []).filter((t) => !t.mesure || !t.mesure.messbar).length;
        const L4 = { verdict: erreursConsole.length === 0, erreurs: erreursConsole.slice(0, 5) };
        const png = join(AKTUELL, `${cle}.png`);
        // ============================================================
        //  03.09.2026 (soir) — K-1755 · LE GEL SE PROUVE AU DECLIC, PAS
        //  700 ms AVANT.
        //
        //  Le rapport du lauf de 16:45 inscrivait un gel REUSSI
        //  (readyState 4, currentTime 0, paused true, peint « frame »,
        //  gele true) et rendait ROUGE sur anmeldung.tablette.hell avec
        //  L1..L6 toutes vertes. La piece le tranche : la capture
        //  (18fa78ca32d0927f, empreinte inscrite par l'Œil lui-meme)
        //  n'est PAS l'image zero de rail-bg.mp4 — un homme de voie en
        //  orange y apparait, absent de la reference. Mesure : 481 720
        //  pixels differents sur 768x1024 (61,25 %), boite plein cadre —
        //  signature d'une AUTRE IMAGE DU FILM, jamais d'un antialiasing
        //  ni d'une police. 1 lauf sur 5 (16:45 rouge ; 16:46, 16:52,
        //  16:53, 16:57 verts a 9746d45cbc4c53c2).
        //
        //  CAUSE STRUCTURELLE, ET C'EST ELLE QU'ON REPARE : entre le gel
        //  et le declic il y a `document.fonts.ready`, 700 ms d'attente
        //  et une mesure complete des lois. RIEN ne reverifiait que la
        //  video etait encore a l'arret — un `play()` differe (l'attribut
        //  autoplay que React repose au re-rendu) rejouait le film pendant
        //  cette fenetre, et c'est le gel D'AVANT qui etait ecrit au
        //  rapport. Le faux rouge etait alors INDISCERNABLE d'une
        //  regression : ronde.mjs l.349 en fait `pixels === "ECART"` et
        //  l.357 depose un konstat de REGRESSION contre l'app. La garde
        //  de n426/K-0085 ne l'arretait pas : elle ne couvre que la
        //  cellule NON GELEE (GEL_IMPOSSIBLE -> TROU), et ici le gel se
        //  declarait REUSSI.
        //
        //  LE GEL EST DONC REPOSE ET RELU A LA SECONDE DU DECLIC. S'il a
        //  derive, la cellule devient un TROU (GEL_IMPOSSIBLE) — jamais
        //  un ECART : un instrument qui n'est pas sur de son image
        //  n'accuse pas l'app.
        // ============================================================
        const gelAmKlick = await page.evaluate(async () => {
          const attendre = (v, ev, ms) => new Promise((res) => {
            let clos = false;
            const fini = (ok) => { if (!clos) { clos = true; res(ok); } };
            v.addEventListener(ev, () => fini(true), { once: true });
            setTimeout(() => fini(false), ms);
          });
          const etats = [];
          const videos = [...document.querySelectorAll("video")];
          for (let i = 0; i < videos.length; i++) {
            const v = videos[i];
            try {
              // 04.09 (K-1867) — LA DERIVE SE LIT AUSSI SUR L'IMAGE POSEE.
              // Le journal des presentations tenu par le gel (window.
              // __oeilFrames) dit quelle image le compositeur a REELLEMENT
              // poussee depuis. Une video peut etre a l'arret, a
              // currentTime 0, et montrer une autre frame : c'est
              // exactement le flottement mesure a 93,13 % de pixels sur
              // anmeldung.tablette.hell, avec un etat declare irreprochable.
              const f = (window.__oeilFrames && window.__oeilFrames.get(i)) || null;
              const frameDerive = !!(f && f.mediaTime !== null && Math.abs(f.mediaTime) >= 0.001);
              const derive = !v.paused || v.currentTime !== 0 || frameDerive;
              if (derive) {
                v.pause();
                if (v.currentTime !== 0) { const seek = attendre(v, "seeked", 3000); v.currentTime = 0; await seek; }
              }
              etats.push({
                readyState: v.readyState, currentTime: v.currentTime, paused: v.paused,
                frame_mediaTime: f ? f.mediaTime : null, frame_derive: frameDerive,
                derive_seit_dem_gel: derive,
                gele: v.readyState >= 2 && v.paused && v.currentTime === 0 && !frameDerive,
              });
            } catch (e) { etats.push({ gele: false, erreur: String(e).slice(0, 120) }); }
          }
          return etats;
        });
        // Le gel qui compte est celui des DEUX instants : avant la mesure
        // des lois, et a l'instant ou l'obturateur s'ouvre.
        // 03.09.2026 (soir, supervision K-1778) : la regle vit dans
        // gel.mjs::gelUrteil, la ou le banc la joue — plus de copie ici.
        const { gelOk, derive } = gelUrteil(gel, gelAmKlick);
        if (derive) {
          console.log(`  GEL DERIVE ${cle} : la video a bouge entre le gel et le declic`
            + ` (${JSON.stringify(gelAmKlick)}) — cellule NON MESUREE (TROU), aucun ECART n'est prononce (K-1755).`);
        }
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
        // L5 : la couleur elle-meme est la signature. L6 : l'element et
        // son texte (le ratio bouge au pixel pres, jamais l'identite).
        const sigL5 = (f) => f.triple;
        const sigL6 = (f) => `${f.balise}|${f.texte}`;
        const horsPalette = lois.L5.filter((f) => !PALETTE.has(f.triple));
        // Pendant une approbation, les fautifs courants SONT la base :
        // zero neuf par definition, tout passe en herite (et en file).
        const basisAncien = APPROUVER
          ? { L2: lois.L2.fautifs.map(signature), L3: lois.L3.fautifs.map(signature),
              L5: horsPalette.map(sigL5), L6: lois.L6.fautifs.map(sigL6) }
          : ((reference && reference.basis) || {});
        for (const k of ["L2", "L3", "L5", "L6"]) if (!basisAncien[k]) basisAncien[k] = [];
        const l2Neufs = lois.L2.fautifs.filter((f) => !basisAncien.L2.includes(signature(f)));
        const l3Neufs = lois.L3.fautifs.filter((f) => !basisAncien.L3.includes(signature(f)));
        const l5Neufs = horsPalette.filter((f) => !basisAncien.L5.includes(sigL5(f)));
        const l6Neufs = lois.L6.fautifs.filter((f) => !basisAncien.L6.includes(sigL6(f)));

        // n426 : une approbation sur capture NON GELEE n'ecrit rien du tout.
        // Ni la nouvelle empreinte (ce serait le poster grave dans le
        // referentiel), ni une reference inventee pour une cellule qui n'en
        // avait pas encore : sur une cellule neuve, "garder l'ancienne" ne
        // veut rien dire, et ecrire quand meme serait exactement le poison
        // que ce garde-fou existe pour empecher.
        if (APPROUVER && !gelOk) { if (reference) manifesteNeuf.cellules[cle] = reference; }
        else manifesteNeuf.cellules[cle] = APPROUVER
          ? { empreinte, basis: { L2: lois.L2.fautifs.map(signature), L3: lois.L3.fautifs.map(signature),
              L5: horsPalette.map(sigL5), L6: lois.L6.fautifs.map(sigL6) } }
          : (reference || { empreinte, basis: { L2: [], L3: [], L5: [], L6: [] } });
        // n426 : APPROUVER est le seul geste ou une capture non gelee
        // empoisonnerait le manifeste pour de bon. Elle ne passe pas en
        // silence : la reference reste celle d'avant, et l'Œil rougit.
        if (APPROUVER && !gelOk) {
          rapport.verdict = "ROUGE";
          console.log(`  REFUS D'APPROBATION ${cle} : gel de la video impossible (${JSON.stringify(gel)})`);
        }
        if (APPROUVER && gelOk) { approuvees += 1; copyFileSync(png, join(REFERENZ, `${cle}.png`)); }

        const verdicts = {
          L1: lois.L1,
          L2: l2Neufs.length === 0, L2_herites: lois.L2.fautifs.length - l2Neufs.length,
          L3: l3Neufs.length === 0, L3_herites: lois.L3.fautifs.length - l3Neufs.length,
          L4: L4.verdict,
          L5: l5Neufs.length === 0, L5_herites: horsPalette.length - l5Neufs.length,
          L6: l6Neufs.length === 0, L6_herites: lois.L6.fautifs.length - l6Neufs.length,
        };
        // n426 : le verdict ne se prononce sur les pixels que si le gel a
        // tenu. Un trou de mesure se juge, il ne se confond pas avec une
        // regression (meme doctrine que le doublon de cellules, K-0084).
        // 04.09 (K-1857) : et une APPROBATION ne se compare pas a la
        // reference qu'elle remplace — la regle entiere vit dans
        // gel.mjs::zelleRot, la ou le banc la joue.
        const rouge = zelleRot({ approuver: APPROUVER, gelOk, pixelsIdentiques, verdicts });
        if (rouge) rapport.verdict = "ROUGE";
        rapport.cellules.push({
          cle, verdicts,
          // n426 : une capture non gelee ne se compare a rien. Elle ne dit
          // pas "ECART" (ce mot appelle un konstat de regression, et la
          // ronde en depose un), elle dit ce qu'elle est : un TROU.
          // 03.09.2026 (soir, supervision K-1778) : le mot des pixels vient
          // de gel.mjs::pixelWort — le meme mot que le banc joue.
          pixels: pixelWort({ approuver: APPROUVER, gelOk, pixelsIdentiques }),
          // K-1755 : les DEUX gels sont au rapport. `gel` est celui d'avant
          // la mesure des lois ; `gel_am_klick` est celui de l'instant du
          // declic — c'est lui qui autorise (ou non) le mot « ECART ».
          empreinte, gel, gel_am_klick: gelAmKlick, gel_derive: derive,
          details: {
            L2_fautifs: lois.L2.fautifs.slice(0, 15), L2_nombre: lois.L2.fautifs.length,
            // Q22, 03.09 : le compte BRUT (avant la règle du label) reste
            // lisible à côté du compte jugé — la moitié qui protège l'autre.
            L2_nombre_roh: lois.L2.roh,
            L3_fautifs: lois.L3.fautifs.slice(0, 10), L4_erreurs: L4.erreurs,
            L5_hors_palette: horsPalette.slice(0, 12), L5_nombre: horsPalette.length,
            L6_fautifs: lois.L6.fautifs.slice(0, 12), L6_nombre: lois.L6.fautifs.length,
            L6_sans_fond: lois.L6.sansFond,
            // 03.09 (couloir B) — le compte nommait un nombre, jamais ses
            // textes : « jamais passé sous silence » se tenait à moitié.
            L6_sans_fond_liste: (lois.L6.sansFondListe || []).slice(0, 12),
            // l.8 ② — informatif : nomme le 404 fantôme quand il se montre.
            http: httpFehler.slice(0, 8),
          },
        });
        const etat = rouge ? "ROUGE" : "vert";
        const l2txt = verdicts.L2 ? (verdicts.L2_herites ? `ok (${verdicts.L2_herites} herites en file)` : "ok") : `${l2Neufs.length} NEUFS<44px`;
        const l5txt = verdicts.L5 ? (verdicts.L5_herites ? `ok (${verdicts.L5_herites} herites)` : "ok") : `${l5Neufs.length} NEUFS`;
        const l6txt = verdicts.L6 ? (verdicts.L6_herites ? `ok (${verdicts.L6_herites} herites)` : "ok") : `${l6Neufs.length} NEUFS`;
        console.log(`  ${etat.padEnd(5)} ${cle}  L1:${verdicts.L1 ? "ok" : "NON"} L2:${l2txt} L3:${verdicts.L3 ? "ok" : "NEUFS"} L4:${verdicts.L4 ? "ok" : "erreurs"} L5:${l5txt} L6:${l6txt} pixels:${rapport.cellules.at(-1).pixels}`);
      }
    }
  }
  await fermerNavigateur();
  gib("CHROME", MOI_OEIL);   // le jeton part AVEC le navigateur, jamais apres

  // K-0084 — LE DOUBLON SE NOMME. Deux cellules qui rendent la MEME
  // empreinte ne sont pas deux mesures : c'est une seule capture comptee
  // deux fois. Le registre a porte des konstats jumeaux sans le savoir
  // (anmeldung.tablette.dunkel et sa jumelle hell, 28.08). Le rapport le
  // DIT desormais. INFORMATIF : un trou de couverture se juge, il ne se
  // confond pas avec une regression — le verdict ne bouge pas d'ici.
  const parEmpreinte = new Map();
  for (const c of rapport.cellules) {
    const jumelle = parEmpreinte.get(c.empreinte);
    if (jumelle) c.double_de = jumelle;
    else parEmpreinte.set(c.empreinte, c.cle);
  }
  const doublons = rapport.cellules.filter((c) => c.double_de);
  rapport.cellules_distinctes = parEmpreinte.size;
  if (doublons.length) {
    console.log(`
  ATTENTION — ${rapport.cellules.length} cellules declarees, ${parEmpreinte.size} images distinctes :`);
    for (const c of doublons) console.log(`    ${c.cle} est le DOUBLE de ${c.double_de} (empreinte ${c.empreinte})`);
  }

  // n426 — LE GEL MANQUE SE NOMME AUSSI. Une cellule dont la video n'a
  // pas pu etre figee n'a pas mesure l'ecran : elle a photographie le
  // poster. Le rapport le dit tout haut, et le compte au clair, pour que
  // personne n'ait a le deviner d'une empreinte inconnue.
  const nonGelees = rapport.cellules.filter((c) => c.pixels === "GEL_IMPOSSIBLE");
  rapport.cellules_non_gelees = nonGelees.length;
  if (nonGelees.length) {
    console.log(`
  ATTENTION — ${nonGelees.length} cellule(s) NON GELEE(S) : la video n'avait pas de donnees, c'est le poster qui a ete photographie.
  Ces cellules ne sont comparables a rien : ni vertes, ni rouges — non mesurees.`);
    for (const c of nonGelees) console.log(`    ${c.cle} : ${JSON.stringify(c.gel)}`);
  }

  // n426 : la date d'approbation ne se pose que si quelque chose a ete
  // approuve. Sinon le referentiel porterait la date du jour en affirmant
  // un geste qui n'a pas eu lieu.
  if (APPROUVER && approuvees) manifesteNeuf.approuve_le = new Date().toISOString();
  if (APPROUVER && !approuvees) console.log("  AUCUNE cellule approuvee : le referentiel n'est pas date de ce jour.");
  // 03.09 — LE REFERENTIEL NE S'ECRIT QUE QUAND ON L'APPROUVE. Le manifeste
  // etait reecrit a CHAQUE lauf : une cellule neuve (sans reference) y
  // gravait son empreinte du jour sans que personne ne l'approuve, et le
  // lauf suivant la comparait a elle-meme — « IDENTIQUES » contre une
  // reference que nul n'a jamais regardee. Pire depuis un sol etranger
  // (`--url` sur la production) : le refus de `--referenz` (K-0086) etait
  // contourne par la porte de derriere, et des pixels venus d'ailleurs
  // entraient quand meme dans le referentiel du sol propre. Une mesure
  // LIT le referentiel ; seule une approbation l'ECRIT.
  if (APPROUVER) writeFileSync(MANIFEST, JSON.stringify(manifesteNeuf, null, 2));
  writeFileSync(RAPPORT, JSON.stringify(rapport, null, 2));
  console.log(`\nOEIL: ${rapport.verdict}. Rapport: docs/AUTOPILOT/V10/${NOM_RAPPORT}` + (APPROUVER ? (approuvees ? ` (${approuvees} reference(s) posee(s))` : " (AUCUNE reference posee)") : ""));
  return rapport.verdict === "VERT" ? 0 : 1;
}

// LA PORTE QUI MANQUAIT (03.09, n436) — le choix du sol n'etait mesurable
// que par un lauf complet (Chrome, ecluse, soixante secondes) : aucun banc
// ne pouvait l'atteindre, et c'est pourquoi le defaut a survecu a trois
// ticks. `--sol` prend le sol, le DIT, le rend, et sort. Rien n'est mesure
// a l'ecran, rien n'est ecrit, l'ecluse n'est pas prise.
if (drapeau("--sol")) {
  await demarrerServeur();
  console.log(`SOL ${BASE}`);
  console.log(`RAPPORT ${NOM_RAPPORT}`);
  if (serveur) tuerLeServeur(serveur);
  process.exit(0);
}

try {
  if (AVEC_SERVEUR) await demarrerServeur();
  const code = await jouer();
  process.exitCode = code;
} finally {
  // Ce qu'on a pris, on le rend — dans cet ordre : le navigateur (qui pese),
  // puis le jeton de l'ecluse (qui bloque les cinq autres mesureurs), puis
  // le serveur. Aucun de ces trois gestes n'attend le chemin heureux.
  await fermerNavigateur();
  try { gib("CHROME", MOI_OEIL); } catch { /* la maison a disparu */ }
  if (serveur) tuerLeServeur(serveur);
}
