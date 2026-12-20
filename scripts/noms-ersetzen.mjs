#!/usr/bin/env node
// ============================================================
//  12.11.2026 · M2.fautes-app (ordre de M2) — REMPLACER LES NOMS DE PERSONNES, sans en écrire un seul.
//
//  Règle du dépôt : aucun nom de personne. Les noms vivent en milliers d'endroits (docs, rapports,
//  scripts, bancs, données de démo). Les changer à la main entrerait en conflit avec chaque wagon en vol :
//  cet outil est DÉTERMINISTE et IDEMPOTENT, et chef-train le lance en DERNIER wagon, sur l'arbre final.
//
//  LA TABLE N'EST JAMAIS DANS LE DÉPÔT. Elle porte les vrais noms ; elle vit hors dépôt et son chemin est
//  passé en argument. Ce fichier ne contient aucun nom, et sa sortie non plus : il compte par NUMÉRO
//  d'entrée de la table, jamais par nom.
//
//  Table (JSON) : [{ "von": "<texte à remplacer>", "nach": "<rôle ou nom fictif>", "slug": true?, "dieselbe": true? }, …]
//   · `dieselbe: true` : `nach` est le nom inventé DÉJÀ porté par la même personne de démo (Wortlaut 350) ;
//     sa présence avant la passe est voulue et n'entre pas dans `kollision` ;
//   · `von` est cherché en MOT ENTIER (lettres et chiffres Unicode voisins interdits), casse RESPECTÉE ;
//   · un `von` de plusieurs mots trouve aussi les séparateurs « _ », « - », « . » et l'absence de
//     séparateur ; `slug: true` ajoute la forme minuscule « prenom-nom » / « prenom_nom » / « prenom.nom »
//     / « prenomnom » → la même forme de `nach` (les ids et ?mid= suivent les noms) ;
//   · une forme en Capitale (« Xxxx ») est aussi trouvée COLLÉE : à gauche de n'importe quoi (« \nXxxx »,
//     camelCase « fuerXxxx », texte DOM « 26Xxxx »), et à droite de tout sauf une minuscule (« XxxxMannheim »,
//     « Xxxx26 ») ; plus son génitif « Xxxxs ». Jamais à l'intérieur d'un bloc base64/jeton de 40 signes ou plus ;
//   · les entrées les plus LONGUES passent d'abord (le nom complet avant son prénom) ;
//   · refus si un `nach` contient un `von` : l'outil serait non idempotent.
//
//  Ce qui n'est JAMAIS touché (IMMER_AUSSER, liste figée) : supabase/migrations/**, ORAKEL-*.json,
//  WELT-DUMP.json, tout chemin portant BEWEIS, drehbuch, JOURS-BANC ou JOUBAR (gate-sweep compris), ce
//  fichier ; plus les binaires et tout fichier hors des « --bereich ». Nommer un fichier protégé dans
//  --bereich est refusé. La sortie dit combien de fichiers du bereich ont été protégés (`geschuetzt`).
//
//  RÈGLE DE CONSTRUCTION DE LA TABLE (elle se perd avec le conteneur : on la refait, sans jamais l'écrire ici) :
//   1. le prénom du propriétaire, dans ses casses présentes (Capitale, MAJUSCULES, minuscules) et sa forme
//      possessive allemande en « -s » → « le propriétaire » (MAJUSCULES → « LE PROPRIÉTAIRE », minuscules →
//      « proprietaire », « -s » → « des Inhabers ») ;
//   2. les noms de demoData SONT DÉJÀ INVENTÉS (Wortlaut 350, 02.10.2026 : mêmes initiales, même longueur,
//      même ordre alphabétique que les anciens) : ON NE LES TOUCHE PAS. Les vrais noms sont les ANCIENS,
//      ceux que ce remplacement de 10.2026 a quittés (liste : historique git de scripts/demo/namen-ersetzen.mjs,
//      constante PAARE, colonne « ancien »). Chaque ancien nom complet → SON nom inventé
//      (`slug: true`, `dieselbe: true`), plus sa forme MAJUSCULES ; puis chaque prénom et chaque nom seuls →
//      la moitié correspondante (Capitale, MAJUSCULES, minuscules — sauf une minuscule qui est un mot
//      ordinaire d'une autre langue : celle-là ne se prend que dans l'id « prenom-nom ») ;
//      Un nom fictif NOUVEAU (hors `dieselbe`) doit être ABSENT du dépôt avant la passe (mot ET sous-chaîne,
//      toute casse) : sinon deux personnes deviennent une seule. `--pruefen` le contrôle (`kollision` = {}) ;
//   3. vérifier : `--pruefen` rend le même compte qu'avant la perte, `kollision` = {}, et un second
//      `--anwenden` rend 0.
//
//  Usage :
//    node scripts/noms-ersetzen.mjs --tabelle <fichier hors dépôt> --pruefen  [--bereich docs/,scripts/,RAPPORT-*.md] [--wurzel .]
//    node scripts/noms-ersetzen.mjs --tabelle <fichier hors dépôt> --anwenden [--bereich …]
//  --pruefen n'écrit rien : il compte (par zone, par numéro d'entrée). --streng : code 1 s'il reste
//  quelque chose (porte). Sortie JSON sur stdout.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { PAIE_PFAD } from "./lib/paie-pfad.mjs";

// RÈGLES PERMANENTES (M2, 12.11 13:22Z) : ces fichiers ne se réécrivent JAMAIS, quel que soit --bereich.
// Les nommer dans --bereich est un REFUS (code 2), pas un contournement.
export const IMMER_AUSSER = Object.freeze([
  /^supabase\/migrations\//,                 // une migration posée ne se réécrit pas
  /^scripts\/noms-ersetzen\.mjs$/,           // l'outil lui-même
  /(^|\/)ORAKEL-[^/]*\.json$/,               // oracles
  /(^|\/)WELT-DUMP\.json$/,                  // dump du monde
  /BEWEIS/, /drehbuch/i, /JOURS-BANC/, /JOUBAR/,   // preuves, scénarios, journaux de banc (gate-sweep compris)
  PAIE_PFAD,                                 // I154j : la paie ne se lit ni ne se réécrit
]);
export const istAusgeschlossen = (f) => IMMER_AUSSER.some((r) => r.test(f));
const BINAER = /\.(png|jpe?g|gif|webp|ico|pdf|zip|gz|woff2?|ttf|otf|eot|mp3|mp4|wav|webm|ogg|sqlite|db|wasm|bin)$/i;
const RAND_VOR = "(?<![\\p{L}\\p{N}])";
const RAND_NACH = "(?![\\p{L}\\p{N}])";
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Lit et vérifie la table. Lève avec un motif qui ne cite AUCUN nom. */
export function tabelleLesen(datei) {
  let roh;
  try { roh = JSON.parse(fs.readFileSync(datei, "utf8")); } catch (e) { throw new Error("table illisible (" + (e && e.code || "JSON") + ")"); }
  if (!Array.isArray(roh) || !roh.length) throw new Error("table vide ou pas une liste");
  roh.forEach((e, i) => {
    if (!e || typeof e.von !== "string" || typeof e.nach !== "string" || e.von.trim().length < 2) throw new Error(`entrée ${i + 1} : von/nach manquant`);
    if (e.von === e.nach) throw new Error(`entrée ${i + 1} : von = nach`);
  });
  return roh.map((e, i) => ({ nr: i + 1, von: e.von, nach: e.nach, slug: e.slug === true, dieselbe: e.dieselbe === true }));
}

// FORMES COLLÉES (relecture du 12.11) : une forme en Capitale (« Xxxx », pas « XXXX » ni « xxxx ») se
// trouve aussi collée à GAUCHE (« \nXxxx », « \tXxxx », camelCase « fuerXxxx », texte DOM « 26Xxxx »,
// « SIXxxx ») et à droite d'une majuscule ou d'un chiffre (« XxxxMannheim », « Xxxx26 ») : jamais devant une
// minuscule, ce qui garde « Xxxxt », « Xxxxerechnung ». Jamais dans un long bloc base64/jeton (GARDE_BLOC).
const KAPITAL = /^\p{Lu}\p{Ll}/u;
const LOSE_NACH = "(?!\\p{Ll})";
const GARDE_BLOC = 40;
const BLOC_ZEICHEN = /[A-Za-z0-9+/=]/;
const istKapital = (v) => KAPITAL.test(v) && v !== v.toUpperCase();

/** Les formes d'une entrée : [motif, remplacement]. */
export function formen(e) {
  const teile = e.von.split(/\s+/).filter(Boolean);
  const ziel = e.nach.split(/\s+/).filter(Boolean);
  const out = [];
  if (teile.length === 1) {
    out.push([e.von, e.nach]);
    // génitif allemand « Xxxxs » (si la table ne le donne pas elle-même : les entrées explicites passent avant)
    if (istKapital(e.von)) out.push([e.von + "s", e.nach + "s", true]);
  } else {
    out.push([teile.join(" "), e.nach]);
    for (const sep of ["_", "-", "."]) out.push([teile.join(sep), ziel.join(sep)]);
    out.push([teile.join(""), ziel.join("")]);
    if (e.slug) {
      const k = teile.map((t) => t.toLowerCase()), z = ziel.map((t) => t.toLowerCase());
      for (const sep of [" ", "-", "_", ".", ""]) out.push([k.join(sep), z.join(sep)]);
    }
  }
  return out;
}

/** Le plan : toutes les formes, les plus longues d'abord, chacune avec le numéro de son entrée. */
export function plan(tabelle) {
  const alle = [];
  for (const e of tabelle) for (const [von, nach, gen] of formen(e)) alle.push({ nr: e.nr, von, nach, gen: !!gen });
  alle.sort((a, b) => a.gen - b.gen);            // les formes explicites gagnent sur les génitifs déduits
  const seen = new Set();
  const uniq = alle.filter((f) => (seen.has(f.von) ? false : (seen.add(f.von), true)));
  uniq.sort((a, b) => b.von.length - a.von.length || a.nr - b.nr);
  for (const f of uniq) f.lose = istKapital(f.von);
  const muster = (f) => (f.lose ? esc(f.von) + LOSE_NACH : RAND_VOR + esc(f.von) + RAND_NACH);
  // idempotence : aucun remplacement ne doit redonner un texte cherché (avec les mêmes bords que la recherche)
  for (const f of uniq) for (const g of uniq) {
    if (new RegExp(muster(g), "u").test(f.nach)) throw new Error(`entrée ${f.nr} : son remplacement contient le texte cherché de l'entrée ${g.nr} (non idempotent)`);
  }
  const re = new RegExp(uniq.map((f) => "(?:" + muster(f) + ")").join("|"), "gu");
  const map = new Map(uniq.map((f) => [f.von, f]));
  return { re, map, formen: uniq.length };
}

const W = /[\p{L}\p{N}]/u;
/** Vrai si la trouvaille est collée (pas en mot entier) ET dans un long bloc base64/jeton : on n'y touche pas. */
function imBloc(text, at, len) {
  const vor = at > 0 && W.test(text[at - 1]), nach = at + len < text.length && W.test(text[at + len]);
  if (!vor && !nach) return false;
  let a = at, b = at + len;
  while (a > 0 && BLOC_ZEICHEN.test(text[a - 1])) a--;
  while (b < text.length && BLOC_ZEICHEN.test(text[b])) b++;
  return b - a >= GARDE_BLOC;
}

/** Remplace dans un texte. Rend { text, je: Map(nr → n) }. */
export function ersetzen(text, p) {
  const je = new Map();
  const out = text.replace(p.re, (m, at, s) => {
    if (imBloc(s, at, m.length)) return m;
    const f = p.map.get(m); je.set(f.nr, (je.get(f.nr) || 0) + 1); return f.nach;
  });
  return { text: out, je };
}

function bereichPasst(datei, bereiche) {
  return bereiche.some((b) => {
    if (b.includes("*")) return new RegExp("^" + b.split("*").map(esc).join("[^/]*") + "$").test(datei);
    return b.endsWith("/") ? datei.startsWith(b) : datei === b;
  });
}

export function dateien(wurzel, bereiche) {
  for (const b of bereiche) if (!b.endsWith("/") && !b.includes("*") && istAusgeschlossen(b)) throw new Error("--bereich nomme un fichier protégé (règle permanente) : refusé");
  const alle = execFileSync("git", ["ls-files", "-z"], { cwd: wurzel, encoding: "utf8", maxBuffer: 1 << 28 }).split("\0").filter(Boolean);
  const imBereich = alle.filter((f) => bereichPasst(f, bereiche));
  const geschuetzt = imBereich.filter((f) => istAusgeschlossen(f));
  const liste = imBereich.filter((f) => !BINAER.test(f) && !istAusgeschlossen(f));
  liste.geschuetzt = geschuetzt.length;
  return liste;
}

const zoneVon = (f) => (f.includes("/") ? f.split("/")[0] + "/" : "(racine)");

export function lauf({ wurzel = ".", tabelle, bereiche, schreiben = false }) {
  const p = plan(tabelle);
  const zonen = {}, je = {};
  let total = 0, geaendert = 0, gelesen = 0;
  // COLLISION : un nom fictif (`nach` d'une seule « personne ») déjà présent AVANT la passe fondrait deux
  // personnes en une. Compté par numéro d'entrée, en mot entier ; les rôles (« le propriétaire »…) sont exclus.
  const fiktiv = tabelle.filter((e) => !e.dieselbe && /^[\p{L}]+( [\p{L}]+)?$/u.test(e.nach) && !/propri|inhaber/i.test(e.nach));
  const kollRe = fiktiv.length ? new RegExp(RAND_VOR + "(" + fiktiv.map((e) => esc(e.nach)).join("|") + ")" + RAND_NACH, "gu") : null;
  const kollNr = new Map(fiktiv.map((e) => [e.nach, e.nr]));
  const kollision = {};
  const liste = dateien(wurzel, bereiche);
  for (const f of liste) {
    const voll = path.join(wurzel, f);
    let t;
    try { t = fs.readFileSync(voll, "utf8"); } catch { continue; }
    if (t.includes("\u0000")) continue;   // binaire non reconnu par l'extension
    gelesen++;
    if (kollRe && !schreiben) for (const m of t.matchAll(kollRe)) { const nr = kollNr.get(m[1]); kollision[nr] = (kollision[nr] || 0) + 1; }
    const r = ersetzen(t, p);
    if (!r.je.size) continue;
    let n = 0; for (const [nr, k] of r.je) { je[nr] = (je[nr] || 0) + k; n += k; }
    total += n; geaendert++;
    const z = zoneVon(f); zonen[z] = zonen[z] || { dateien: 0, treffer: 0 }; zonen[z].dateien++; zonen[z].treffer += n;
    if (schreiben) fs.writeFileSync(voll, r.text);
  }
  return { modus: schreiben ? "anwenden" : "pruefen", bereiche, gelesen, geschuetzt: liste.geschuetzt, dateien: geaendert, treffer: total, formen: p.formen, zonen, jeEintrag: je, ...(schreiben ? {} : { kollision }) };
}

function arg(name, def = null) { const i = process.argv.indexOf("--" + name); return i < 0 ? def : (process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[i + 1] : true); }

if (import.meta.url === "file://" + path.resolve(process.argv[1] || "")) {
  try {
    const datei = arg("tabelle");
    if (!datei || datei === true) throw new Error("--tabelle <fichier hors dépôt> manque");
    const wurzel = path.resolve(arg("wurzel", "."));
    const absTab = path.resolve(datei);
    if (absTab.startsWith(wurzel + path.sep)) throw new Error("la table est DANS le dépôt : refusé (elle porte les vrais noms)");
    const anwenden = !!arg("anwenden"), pruefen = !!arg("pruefen");
    if (anwenden === pruefen) throw new Error("choisir --pruefen OU --anwenden");
    const b = arg("bereich", "docs/,scripts/,RAPPORT-*.md");
    const r = lauf({ wurzel, tabelle: tabelleLesen(absTab), bereiche: String(b).split(",").filter(Boolean), schreiben: anwenden });
    process.stdout.write(JSON.stringify(r, null, 1) + "\n");
    process.exit(arg("streng") && (r.treffer > 0 || Object.keys(r.kollision || {}).length) ? 1 : 0);
  } catch (e) {
    process.stderr.write("noms-ersetzen : " + (e && e.message) + "\n");
    process.exit(2);
  }
}
