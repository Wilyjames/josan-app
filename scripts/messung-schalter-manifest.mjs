#!/usr/bin/env node
// ============================================================
//  MESURE 255 (Z1, 13.12.2026) — « Jeder Schalter mit Fiche und Rückweg » : le manifeste que l'app lit.
//  Les fiches sont des fichiers du dépôt (docs/schalter/), hors de l'app : ce script les rend lisibles par l'écran Admin
//  en écrivant src/modules/zwillingRegler/messung/schalterManifest.json.
//  Méthode (dite dans le manifeste) :
//   · les clés = celles que le CODE lit : côté serveur `read_from ->> '<clé>'` / `value ->> '<clé>'` dans les migrations,
//     côté écran `schalterAn("<clé>")` et les constantes `…_SCHALTER = "<clé>"` (tests exclus) ;
//   · la fiche d'une clé = docs/schalter/<clé avec « : . _ » → « - »>.md, ou toute fiche qui cite la clé en entier ;
//   · le retour = la fiche nomme le chemin d'arrêt (AUS, Rückweg, retour, inverse, rollback).
//  Dans le manifeste, une clé n'est jamais écrite en clair : une empreinte (sha1, 10 signes) — l'écran ne montre que le
//  compte ; `--liste` donne les noms à qui lance le script dans le dépôt.
//  `node scripts/messung-schalter-manifest.mjs` réécrit le fichier ; `--pruefen` sort en erreur s'il n'est pas à jour.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import crypto from "node:crypto";
import { istPaie, istPaieMigration, OHNE_AUSNAHMEN } from "./paie-garde.mjs";

const WURZEL = process.cwd();
const ZIEL = path.join(WURZEL, "src/modules/zwillingRegler/messung/schalterManifest.json");
const KEY = /^[a-z][a-z0-9_]*[:.][a-z0-9_.:]+$/;

// GARDE DE PAIE (C2 I154h, 19.12.2026) : un fichier de paie est reconnu par son CHEMIN et n'est JAMAIS lu (liste des règles :
// lohn*, lohnsaetze*, src/lib/lohn*, src/modules/lohn/**, AbwesenheitenView.jsx, src/lib/woche.js, vertretungQuelle.js,
// lohnPruefung.js, maLohnSicht.js, docs/schalter/lohn-*).
export const PAIE_PFAD_ALT = /(^|\/)lohn[^/]*$|\/src\/lib\/lohn[^/]*$|\/src\/modules\/lohn\/|(^|\/)AbwesenheitenView\.jsx$|\/src\/lib\/woche\.js$|(^|\/)vertretungQuelle\.js$|(^|\/)lohnPruefung\.js$|(^|\/)maLohnSicht\.js$|\/docs\/schalter\/lohn-[^/]*$/i;
// C2 1219e (ordre COORD2 13:30Z) : règle LARGE, testée AVANT toute lecture ou descente — « lohn » n'importe où dans le chemin
// (relatif à la racine : x-lohn-y.md, austrittLohnGlocke.js, docs/schalter/statistik-lohnkosten-server.md…), la règle commune
// istPaie (chemin entier) et TOUTE migration *lohn* (istPaieMigration : son texte n'est jamais lu ici, même ses clés).
// Faux positifs « …lOhne… » : seuls les chemins exacts de OHNE_AUSNAHMEN (scripts/paie-garde.mjs) restent lisibles.
const relPfad = (p) => { const r = path.relative(WURZEL, path.resolve(p)).split(path.sep).join("/"); return r.startsWith("..") ? String(p).split(path.sep).join("/") : r; };
export const PAIE_PFAD = { test: (p) => PAIE_PFAD_ALT.test(p) || istPaie(p) || istPaieMigration(p) || (/lohn/i.test(relPfad(p)) && !OHNE_AUSNAHMEN.includes(relPfad(p))) };

function dateien(dir, ok) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (PAIE_PFAD.test(p)) continue;   // paie : jamais lue, jamais parcourue
    if (e.isDirectory()) { if (e.name !== "__tests__" && e.name !== "node_modules") out.push(...dateien(p, ok)); }
    else if (ok(e.name)) out.push(p);
  }
  return out;
}

export function schluesselSammeln(wurzel = WURZEL) {
  const keys = new Set();
  for (const f of dateien(path.join(wurzel, "supabase/migrations"), (n) => n.endsWith(".sql"))) {
    const s = fs.readFileSync(f, "utf8");
    for (const m of s.matchAll(/value\s*->>\s*'([^']+)'/g)) if (KEY.test(m[1])) keys.add(m[1]);
  }
  for (const f of dateien(path.join(wurzel, "src"), (n) => /\.(js|jsx|mjs)$/.test(n) && !/\.test\./.test(n))) {
    const s = fs.readFileSync(f, "utf8");
    for (const m of s.matchAll(/schalterAn\w*\(\s*["']([^"']+)["']\s*\)/g)) if (KEY.test(m[1])) keys.add(m[1]);
    for (const m of s.matchAll(/[A-Z0-9_]*SCHALTER[A-Z0-9_]*\s*=\s*["']([^"']+)["']/g)) if (KEY.test(m[1])) keys.add(m[1]);
  }
  return [...keys].sort();
}

export function manifestBauen(wurzel = WURZEL, { ohneSperre = false } = {}) {
  const dir = path.join(wurzel, "docs/schalter");
  const fiches = fs.readdirSync(dir).filter((n) => n.endsWith(".md") && !PAIE_PFAD.test(path.join(dir, n))).map((n) => ({ n, s: fs.readFileSync(path.join(dir, n), "utf8") }));
  const nachName = new Map(fiches.map((f) => [f.n, f]));
  const keys = schluesselSammeln(wurzel);
  const ohneFiche = [], ohneRueckweg = [];
  for (const k of keys) {
    const slug = `${k.replace(/[:._]/g, "-")}.md`;
    const f = nachName.get(slug) || fiches.find((x) => x.s.includes(k));
    if (!f) { ohneFiche.push(k); continue; }
    if (!/\bAUS\b|R(ü|ue)ckweg|retour|inverse|rollback/i.test(f.s)) ohneRueckweg.push(k);
  }
  const id = (k) => crypto.createHash("sha1").update(k).digest("hex").slice(0, 10);
  if (process.argv.includes("--liste")) console.log(JSON.stringify({ ohneFiche, ohneRueckweg }, null, 1));
  let schalter = keys.length, oF = ohneFiche.map(id), oR = ohneRueckweg.map(id);
  if (!ohneSperre && path.resolve(wurzel) === path.resolve(WURZEL)) ({ schalter, oF, oR } = lohnAnteil(wurzel, { schalter, ohneFiche, ohneRueckweg, id }));
  return {
    methode: "Schlüssel, die der Code liest (Migrationen: read_from; App: schalterAn, …_SCHALTER) × Fiche in docs/schalter (Dateiname oder Zitat) × Rückweg in der Fiche (AUS, Rückweg, Inverse).",
    schalter, mitFiche: schalter - oF.length, ohneFiche: oF, ohneRueckweg: oR,
    ...(ohneSperre ? { _namen: { keys, ohneFiche, ohneRueckweg } } : {}),   // C2 1219e : pour renouveler l'instantané (jamais écrit au manifeste)
  };
}

// La part de la paie, FIGÉE (C2 I154h) : les fichiers de paie ne sont plus lus ; ce qu'ils apportaient au manifeste vient de
// GESPERRT, tiré UNE fois du manifeste committé (47933126e6) par différence avec la sortie sans paie — aucune paie ouverte pour
// le faire. Le manifeste reste identique à l'octet. `schalterPlus` : clés lues SEULEMENT dans la paie ; `ohneFicheDazu` : leurs
// empreintes sans fiche, chacune avec l'empreinte qui la précède (`nach`) pour garder l'ordre ; `ohneFicheWeg` : clés dont la
// SEULE fiche est une fiche lohn-* (elles ont une fiche) ; idem pour le Rückweg. Si la LISTE des fichiers de paie (noms
// seulement) change, le script s'arrête : l'instantané est à renouveler par le compte 1.
const GESPERRT = "scripts/messung-schalter-manifest.gesperrt.json";
export function paieNamen(wurzel) {
  const out = [];
  // C2 1219e : seuls les NOMS qui pourraient apporter au manifeste (ce que dateien()/manifestBauen() liraient s'ils n'étaient pas
  // de la paie) : src hors __tests__ et hors *.test.*, fiches .md de docs/schalter, .sql de supabase/migrations. Un banc *lohn*
  // neuf n'arrête donc plus le script (il n'a jamais rien apporté : les bancs ne sont pas lus).
  const lauf = (d, ok) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory() && (e.name === "__tests__" || e.name === "node_modules")) continue; if (PAIE_PFAD.test(p)) { if (e.isDirectory() || ok(e.name)) out.push(path.relative(wurzel, p)); } else if (e.isDirectory()) lauf(p, ok); } };
  lauf(path.join(wurzel, "src"), (n) => /\.(js|jsx|mjs)$/.test(n) && !/\.test\./.test(n)); lauf(path.join(wurzel, "docs/schalter"), (n) => n.endsWith(".md")); lauf(path.join(wurzel, "supabase/migrations"), (n) => n.endsWith(".sql"));
  return out.sort();
}
// C (19.12) : une entrée figée porte le NOM de sa clé (`schluessel`, retrouvé par empreinte parmi les noms des fichiers NON-paie,
// aucune paie ouverte) ; elle reprend sa place dans le TRI par nom — l'ordre exact de l'algorithme d'origine (les clés sont
// triées). L'ancien placement par voisin (`nach`) cassait dès qu'une clé non-paie neuve se glissait entre (vu sur 05c243159a).
function einfuegen(namen, weg, dazu, id) {
  const bleibt = namen.filter((k) => !weg.includes(id(k)));
  for (const d of dazu) if (typeof d.schluessel !== "string" || id(d.schluessel) !== d.id) throw new Error(`${GESPERRT} : entrée ${d.id} sans nom de clé vérifiable`);
  return [...new Set([...bleibt, ...dazu.map((d) => d.schluessel)])].sort().map(id);
}
export function lohnAnteil(wurzel, { schalter, ohneFiche, ohneRueckweg, id }) {
  const g = JSON.parse(fs.readFileSync(path.join(wurzel, GESPERRT), "utf8"));
  const namen = paieNamen(wurzel);
  if (JSON.stringify(namen) !== JSON.stringify(g.paieNamen)) throw new Error(`${GESPERRT} : la liste des fichiers de paie a changé (${g.paieNamen.length} → ${namen.length}) — instantané à renouveler par le compte 1 (aucun fichier de paie n'est lu ici)`);
  return { schalter: schalter + g.schalterPlus, oF: einfuegen(ohneFiche, g.ohneFicheWeg, g.ohneFicheDazu, id), oR: einfuegen(ohneRueckweg, g.ohneRueckwegWeg, g.ohneRueckwegDazu, id) };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const neu = `${JSON.stringify(manifestBauen(), null, 1)}\n`;
  if (process.argv.includes("--pruefen")) {
    const alt = fs.existsSync(ZIEL) ? fs.readFileSync(ZIEL, "utf8") : "";
    if (alt !== neu) { console.error("schalterManifest.json ist nicht aktuell: node scripts/messung-schalter-manifest.mjs"); process.exit(1); }
    console.log("schalterManifest.json aktuell");
  } else {
    fs.writeFileSync(ZIEL, neu);
    const m = JSON.parse(neu);
    console.log(`${m.schalter} Schalter, ${m.ohneFiche.length} ohne Fiche, ${m.ohneRueckweg.length} ohne Rückweg`);
  }
}
