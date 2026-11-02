// ============================================================
//  ÉTAMPER LE SERVICE WORKER AVEC L'EMPREINTE DU BUILD — 08.08.2026.
//
//  POURQUOI. Un navigateur ne réinstalle un Service Worker que si le
//  FICHIER `sw.js` a changé, octet pour octet. Le nôtre était identique
//  d'un déploiement à l'autre : `activate` ne se rejouait donc JAMAIS, et
//  le ménage qu'il contient n'avait jamais lieu.
//
//  Constaté en production le 08.08 : 248 entrées en cache — tous les
//  fichiers de tous les builds depuis la mise en service, dont aucun ne
//  sera plus jamais demandé (ils portent leur empreinte dans leur nom).
//
//  L'étampe vient du BUNDLE, pas de l'horloge : deux compilations
//  identiques produisent le même `sw.js`, et l'on n'impose pas une
//  réinstallation à tout le monde pour rien.
//
//  USAGE :  node scripts/sw-version.mjs        (après `vite build`)
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const dist = path.resolve(process.cwd(), "dist");
const swDatei = path.join(dist, "sw.js");
const htmlDatei = path.join(dist, "index.html");

const stop = (msg) => { console.error("sw-version : " + msg); process.exit(1); };

if (!fs.existsSync(swDatei)) stop("dist/sw.js introuvable — compiler d'abord.");
if (!fs.existsSync(htmlDatei)) stop("dist/index.html introuvable — compiler d'abord.");

// L'empreinte du bundle d'entrée résume le build : elle ne bouge que si
// quelque chose a réellement changé.
const html = fs.readFileSync(htmlDatei, "utf8");
const treffer = html.match(/assets\/index-([A-Za-z0-9_-]+)\.js/);
if (!treffer) stop("aucun bundle d'entrée dans index.html — build incomplet ?");
const marke = treffer[1];

const sw = fs.readFileSync(swDatei, "utf8");
if (!sw.includes("__BUILD__"))
  stop("le marqueur __BUILD__ est absent de public/sw.js — quelqu'un l'a retiré,\n"
    + "          et le Service Worker cesserait de se mettre à jour SANS que rien n'échoue.");

fs.writeFileSync(swDatei, sw.replaceAll("__BUILD__", marke));
console.log(`✓ Service Worker étampé : build ${marke}`);
