// ============================================================
//  LAUF 4 · LES LIENS ENTRE MODULES (lot K1, Wortlaut 539 à 546).
//
//  Concept : docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-4-2026-10-11.md, §3 bis,
//  point 1. Un lien est un fait écrit par une porte d'écriture dans un module
//  et lu par un autre module. Ce relevé le tire du CODE D'AUJOURD'HUI, et de
//  lui seul (clause 546 : « les test passé ne doivent pas trop influencer
//  puisque le code a tellement évolué ») :
//
//    1. pour chacune des portes d'écriture du Gate Sweep (513 le 14.10.2026 ;
//       le compte n'est pas une constante de ce relevé, il se lit dans
//       `src/diagnose/gate-sweep.json`, champ `schreibend`), ce qu'elle
//       écrit : une clef KV (sSet, schreibungVormerken), une table (from()
//       suivi d'insert, update, upsert ou delete), une fonction serveur
//       (rpc), une clef du navigateur (localStorage), ou ce qu'écrit une
//       autre porte, ou une fonction de la maison, qu'elle appelle ;
//    2. pour chaque fait écrit, ses lecteurs dans les AUTRES modules : la
//       lecture directe (sGet, sGetPraefix, select, getItem, rpc qui lit la
//       table), puis les appelants des méthodes de lecture qui la portent
//       (repositories, hooks, fonctions exportées), jusqu'aux écrans, avec
//       les profils qui voient ces écrans ;
//    3. la confrontation aux deux autres sources : les colonnes upstream et
//       downstream de la Seitenabdeckung, et les cartes du test ultime
//       (DATA-LINEAGE, IMPACT-GRAPH, EVENT-EFFECT). Un document ne crée
//       jamais un lien : il aide à en repérer un, qui n'entre que si le code
//       le porte, fichier et ligne ; ce qu'il nomme et que le code ne porte
//       plus est rayé, avec sa preuve.
//
//  Le découpage de source est celui du Gate Sweep (balayen, korpusVon,
//  hilfsObjekte), importé et jamais recopié : une porte se lit ici
//  exactement comme le balayage la lit.
//
//  Usage :
//    node scripts/v10/lauf4/liens.mjs            écrit LIENS-LAUF-4.json
//    node scripts/v10/lauf4/liens.mjs --zeige <porte|fait>   montre, n'écrit rien
//  Sortie 0 si le relevé est complet, 1 sinon.
// ============================================================
import fs, { readFileSync, readdirSync, statSync, existsSync, writeFileSync, mkdirSync } from "node:fs";
import path, { join, dirname, posix, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createHash } from "node:crypto";
import { balayen, modulVon, wachenVon } from "../gardes/gate-sweep.mjs";
import { nacktAlle } from "../gardes/g8-bildschirm-je-tuer.mjs";

export const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
export const ZIEL_REL = "docs/AUTOPILOT/VT2609/LAUF-4/LIENS-LAUF-4.json";
/** LA LISTE DES EXCLUSIONS DE LA PHASE B, celle que Wilfrid signe (mandat
 *  LAUF 4, §3, ligne K1 ; concept §8, porte de sortie de la phase B et §13
 *  point 2). Ce n'est pas un artefact de la chaîne : c'est un document à
 *  signer, et il s'écrit par `--porte-b --exclusions` pour qu'aucune de ses
 *  lignes ne soit tapée à la main. */
export const EXCL_REL = "docs/AUTOPILOT/VT2609/LAUF-4/EXCLUSIONS-PHASE-B.md";

/** Les noms de profils du Drehbuch (geste-schema.mjs) ; le code dit « chefin ». */
const PROFIL_NAME = (p) => (p === "chefin" ? "gf" : p);

// ------------------------------------------------------------
//  1. LA SOURCE : chaque fichier de src/ (hors bancs), lu une fois.
// ------------------------------------------------------------

function dateienUnter(racine, rel, aus = []) {
  const abs = join(racine, rel);
  if (!existsSync(abs)) return aus;
  for (const e of readdirSync(abs).sort()) {
    if (e === "__tests__" || e === "node_modules" || e.startsWith(".")) continue;
    const r = rel + "/" + e;
    if (statSync(join(racine, r)).isDirectory()) dateienUnter(racine, r, aus);
    else if (/\.(js|jsx|mjs)$/.test(e) && !/\.test\.(js|jsx|mjs)$/.test(e)) aus.push(r);
  }
  return aus;
}

/** La source entière : Map<rel, { rel, text, zeilen, nz }>. `nz` est le texte
 *  nu du Gate Sweep (chaînes vidées, commentaires ôtés) : un appel n'existe
 *  que s'il paraît dans `nz`, sa valeur se lit dans `zeilen` (le brut). */
const QUELLE_CACHE = new Map();

/** La source, lue une fois par racine (le relevé la demande des dizaines de fois). */
export function quelleLesen(racine = RACINE) {
  if (QUELLE_CACHE.has(racine)) return QUELLE_CACHE.get(racine);
  const q = quelleLesenFrisch(racine);
  QUELLE_CACHE.set(racine, q);
  return q;
}

export function quelleLesenFrisch(racine = RACINE) {
  const q = new Map();
  for (const rel of dateienUnter(racine, "src")) {
    const text = readFileSync(join(racine, rel), "utf8");
    const zeilen = text.split("\n");
    q.set(rel, { rel, text, zeilen, nz: nacktAlle(zeilen) });
  }
  return q;
}

/** La n-ième occurrence (0-based) d'un motif dans une chaîne ; rend l'index ou -1. */
function nteStelle(s, re, n) {
  const g = new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g");
  let m, i = 0;
  while ((m = g.exec(s))) { if (i === n) return m.index + m[0].length; i++; if (m[0] === "") g.lastIndex++; }
  return -1;
}

/** Le premier argument d'un appel dont la parenthèse ouvrante précède `ab`,
 *  lu dans le brut (peut couler sur la ligne suivante). */
function erstesArgument(roh, ab) {
  let tiefe = 0, q = null, s = "";
  for (let i = ab; i < roh.length; i++) {
    const c = roh[i];
    if (q) {
      s += c;
      if (c === "\\") { s += roh[++i] || ""; continue; }
      if (c === q) q = null;
      continue;
    }
    if (c === '"' || c === "'" || c === "`") { q = c; s += c; continue; }
    if ("([{".includes(c)) tiefe++;
    if (")]}".includes(c)) { if (tiefe === 0) return s.trim(); tiefe--; }
    if (c === "," && tiefe === 0) return s.trim();
    s += c;
  }
  return s.trim();
}

// ------------------------------------------------------------
//  2. LES CLEFS : une expression de clef du code devient une clef écrite
//     en clair, ou un gabarit dont « * » marque la partie variable
//     (`"plan:week:" + tag` → `plan:week:*`). Les constantes se suivent
//     par la portée locale, le fichier, puis les imports.
// ------------------------------------------------------------

const IDENT = /^[A-Za-z_$][\w$]*$/;

/** Les liaisons d'import d'un fichier : Map<nomLocal, { quelle, name }>
 *  (`name` = "*" pour un espace de noms, "default" pour l'import par défaut). */
function importeVon(text) {
  const raus = new Map();
  const re = /import\s+([\s\S]*?)\s+from\s+["']([^"']+)["']/g;
  let m;
  while ((m = re.exec(text))) {
    const kopf = m[1].trim(), quelle = m[2];
    if (/^type\b/.test(kopf)) continue;
    const ns = /\*\s+as\s+([A-Za-z_$][\w$]*)/.exec(kopf);
    if (ns) raus.set(ns[1], { quelle, name: "*" });
    const def = /^([A-Za-z_$][\w$]*)\s*(?:,|$)/.exec(kopf);
    if (def) raus.set(def[1], { quelle, name: "default" });
    const kl = /\{([\s\S]*)\}/.exec(kopf);
    if (kl) for (const teil of kl[1].split(",")) {
      const t = teil.replace(/\/\/.*$/gm, "").trim();
      if (!t) continue;
      const as = /^([A-Za-z_$][\w$]*)\s+as\s+([A-Za-z_$][\w$]*)$/.exec(t);
      if (as) raus.set(as[2], { quelle, name: as[1] });
      else if (IDENT.test(t)) raus.set(t, { quelle, name: t });
    }
  }
  return raus;
}

/** Les ré-exports d'un fichier : `export { a, b as c } from "x"`, `export * from "x"`. */
function reexporteVon(text) {
  const raus = { namen: new Map(), sterne: [] };
  const re = /export\s+(\*|\{[\s\S]*?\})\s+from\s+["']([^"']+)["']/g;
  let m;
  while ((m = re.exec(text))) {
    if (m[1] === "*") { raus.sterne.push(m[2]); continue; }
    for (const teil of m[1].slice(1, -1).split(",")) {
      const t = teil.trim();
      if (!t) continue;
      const as = /^([A-Za-z_$][\w$]*)\s+as\s+([A-Za-z_$][\w$]*)$/.exec(t);
      if (as) raus.namen.set(as[2], { quelle: m[2], name: as[1] });
      else if (IDENT.test(t)) raus.namen.set(t, { quelle: m[2], name: t });
    }
  }
  return raus;
}

/** Le fichier qu'un chemin d'import désigne, depuis le fichier `von`. */
export function aufloesen(q, von, quelle) {
  if (!quelle.startsWith(".")) return null;
  const basis = posix.normalize(posix.join(posix.dirname(von), quelle));
  for (const k of [basis, basis + ".js", basis + ".jsx", basis + ".mjs", basis + "/index.js", basis + "/index.jsx"])
    if (q.has(k)) return k;
  return null;
}

/** L'index des constantes de premier niveau : Map<rel, Map<NAME, { ausdruck, zeile, params? }>>.
 *  Une constante qui est une petite fonction de clef (`(tag) => \`praesenz:${tag}\``)
 *  garde ses paramètres. */
function konstantenVon(datei) {
  const raus = new Map();
  const { zeilen, nz } = datei;
  for (let i = 0; i < zeilen.length; i++) {
    const n = nz[i];
    let m = /^(?:export\s+)?(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*/.exec(n);
    if (m) {
      const roh = zeilen[i];
      const ab = nteStelle(roh, /^\s*(?:export\s+)?(?:const|let|var)\s+[A-Za-z_$][\w$]*\s*=\s*/, 0);
      if (ab < 0) continue;
      let rest = roh.slice(ab);
      // une fonction fléchée de clef : les paramètres, puis le corps (une ligne, ou la suivante)
      const pf = /^(?:async\s*)?\(([^)]*)\)\s*=>\s*([\s\S]*)$/.exec(rest) || /^(?:async\s+)?([A-Za-z_$][\w$]*)\s*=>\s*([\s\S]*)$/.exec(rest);
      if (pf) {
        let koerper = pf[2].trim();
        if (koerper.startsWith("{")) {
          const ret = zeilen.slice(i, i + 12).join("\n");
          const r = /return\s+([^;\n]+)/.exec(ret);
          koerper = r ? r[1] : "";
        }
        raus.set(m[1], { export: /^export\b/.test(n), ausdruck: koerper.replace(/;\s*$/, "").trim(), zeile: i + 1, params: pf[1].split(",").map((s) => s.trim().split(/[=\s]/)[0]).filter(Boolean) });
        continue;
      }
      // un tableau ou un objet sur plusieurs lignes : on lit jusqu'à l'équilibre
      if (/^[[{]/.test(rest.trim()) && !ausgeglichen(rest)) {
        for (let j = i + 1; j < Math.min(zeilen.length, i + 300); j++) {
          rest += "\n" + zeilen[j].replace(/\/\/.*$/, "");
          if (ausgeglichen(rest)) break;
        }
      }
      raus.set(m[1], { export: /^export\b/.test(n), ausdruck: ausdruckBisEnde(rest), zeile: i + 1 });
      continue;
    }
    m = /^(?:export\s+)?(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(([^)]*)\)/.exec(n);
    if (m) {
      const ret = zeilen.slice(i, i + 12).join("\n");
      const r = /return\s+([^;\n]+)/.exec(ret);
      if (r && /["'`]/.test(r[1]))
        raus.set(m[1], { export: /^export\b/.test(n), ausdruck: r[1].trim(), zeile: i + 1, params: m[2].split(",").map((s) => s.trim().split(/[=\s]/)[0]).filter(Boolean) });
    }
  }
  return raus;
}

/** Les parenthèses, crochets et accolades d'un texte sont-ils équilibrés (hors chaînes) ? */
function ausgeglichen(s) {
  let tiefe = 0, q = null;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { if (c === "\\") { i++; continue; } if (c === q) q = null; continue; }
    if (c === '"' || c === "'" || c === "`") { q = c; continue; }
    if ("([{".includes(c)) tiefe++;
    if (")]}".includes(c)) tiefe--;
  }
  return tiefe <= 0;
}

/** L'expression d'une affectation, jusqu'au point-virgule de premier niveau. */
function ausdruckBisEnde(rest) {
  let tiefe = 0, q = null, s = "";
  for (let i = 0; i < rest.length; i++) {
    const c = rest[i];
    if (q) { s += c; if (c === "\\") { s += rest[++i] || ""; continue; } if (c === q) q = null; continue; }
    if (c === '"' || c === "'" || c === "`") { q = c; s += c; continue; }
    if ("([{".includes(c)) tiefe++;
    if (")]}".includes(c)) tiefe--;
    if (c === ";" && tiefe <= 0) break;
    if (c === "/" && rest[i + 1] === "/" && tiefe <= 0) break;
    s += c;
  }
  return s.trim();
}

/** Coupe une expression sur un opérateur de premier niveau. */
function teileAuf(s, op) {
  const raus = [];
  let tiefe = 0, q = null, cur = "";
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { cur += c; if (c === "\\") { cur += s[++i] || ""; continue; } if (c === q) q = null; continue; }
    if (c === '"' || c === "'" || c === "`") { q = c; cur += c; continue; }
    if ("([{".includes(c)) tiefe++;
    if (")]}".includes(c)) tiefe--;
    // « ? » seul est le ternaire : ni « ?. » ni « ?? »
    const echt = op !== "?" || (s[i + 1] !== "." && s[i + 1] !== "?" && s[i - 1] !== "?");
    if (tiefe === 0 && echt && s.startsWith(op, i)) { raus.push(cur); cur = ""; i += op.length - 1; continue; }
    cur += c;
  }
  raus.push(cur);
  return raus.map((x) => x.trim());
}

const KLAMMER_AUSSEN = /^\((.*)\)$/s;

/** Les arguments de premier niveau d'un appel dont la parenthèse ouvrante précède `ab`. */
function argumente(roh, ab) {
  const raus = [];
  let tiefe = 0, q = null, s = "";
  for (let i = ab; i < roh.length; i++) {
    const c = roh[i];
    if (q) { s += c; if (c === "\\") { s += roh[++i] || ""; continue; } if (c === q) q = null; continue; }
    if (c === '"' || c === "'" || c === "`") { q = c; s += c; continue; }
    if ("([{".includes(c)) tiefe++;
    if (")]}".includes(c)) { if (tiefe === 0) { raus.push(s.trim()); return raus; } tiefe--; }
    if (c === "," && tiefe === 0) { raus.push(s.trim()); s = ""; continue; }
    s += c;
  }
  raus.push(s.trim());
  return raus;
}

const DYN_IMPORT = /^await\s+import\(\s*["']([^"']+)["']\s*\)$/;

/** Le résolveur de clefs. */
export class Schluessel {
  constructor(q) {
    this.q = q;
    this.konst = new Map();
    this.importe = new Map();
    this.reexp = new Map();
    this.global = new Map();           // NAME exporté → [{ rel, k }]
    for (const [rel, d] of q) {
      const k = konstantenVon(d);
      this.konst.set(rel, k);
      this.importe.set(rel, importeVon(d.text));
      this.reexp.set(rel, reexporteVon(d.text));
      for (const [name, v] of k) if (v.export) {
        if (!this.global.has(name)) this.global.set(name, []);
        this.global.get(name).push({ rel, k: v });
      }
    }
  }

  /** Une constante exportée par UN SEUL fichier (ou par plusieurs, de même valeur) :
   *  c'est la forme des imports déstructurés à la volée
   *  (`const [{ LN_KEY }] = await Promise.all([import(…)])`). */
  einzig(name) {
    const l = this.global.get(name) || [];
    if (!l.length) return null;
    const werte = new Set(l.map((x) => x.k.ausdruck));
    return werte.size === 1 ? l[0] : null;
  }

  /** Où vit la constante `name` vue depuis `rel` ? → { rel, k } ou null. */
  konstante(rel, name, tiefe = 0) {
    if (tiefe > 6) return null;
    const lokal = this.konst.get(rel);
    if (lokal && lokal.has(name)) return { rel, k: lokal.get(name) };
    const imp = (this.importe.get(rel) || new Map()).get(name);
    if (imp && imp.name !== "*") {
      const ziel = aufloesen(this.q, rel, imp.quelle);
      if (ziel) return this.exportiert(ziel, imp.name, tiefe + 1);
    }
    return null;
  }

  exportiert(rel, name, tiefe = 0) {
    if (tiefe > 6) return null;
    const lokal = this.konst.get(rel);
    if (lokal && lokal.has(name)) return { rel, k: lokal.get(name) };
    const re = this.reexp.get(rel);
    if (re) {
      const n = re.namen.get(name);
      if (n) { const z = aufloesen(this.q, rel, n.quelle); if (z) return this.exportiert(z, n.name, tiefe + 1); }
      for (const s of re.sterne) { const z = aufloesen(this.q, rel, s); if (z) { const r = this.exportiert(z, name, tiefe + 1); if (r) return r; } }
    }
    const imp = (this.importe.get(rel) || new Map()).get(name);
    if (imp && imp.name !== "*") { const z = aufloesen(this.q, rel, imp.quelle); if (z) return this.exportiert(z, imp.name, tiefe + 1); }
    return null;
  }

  /** Une liaison locale au-dessus de la ligne : `const|let NAME = …`,
   *  `for (const NAME of LISTE)`, `const { NAME } = await import("…")`. */
  lokal(rel, name, zeile) {
    const d = this.q.get(rel);
    const n = name.replace(/\$/g, "\\$");
    const zuw = new RegExp("(?:const|let|var)\\s+" + n + "\\s*=\\s*");
    const fuer = new RegExp("for\\s*\\(\\s*(?:const|let|var)\\s+" + n + "\\s+of\\s+");
    const dest = new RegExp("(?:const|let|var)\\s*\\{[^}]*\\b" + n + "\\b[^}]*\\}\\s*=\\s*await\\s+import\\(\\s*[\"']([^\"']+)[\"']");
    for (let i = zeile - 1; i >= Math.max(0, zeile - 120); i--) {
      const nz = d.nz[i] || "";
      if (zuw.test(nz)) {
        const ab = nteStelle(d.zeilen[i], zuw, 0);
        if (ab >= 0) {
          // l'expression continue sur les lignes qui commencent par un opérateur
          let rest = d.zeilen[i].slice(ab);
          for (let j = i + 1; j < Math.min(d.zeilen.length, i + 8); j++) {
            if (!(/^\s*(?:\?|:|\+|\|\||&&|\?\?)/.test(d.nz[j] || "") || !ausgeglichen(rest))) break;
            rest += " " + d.zeilen[j].trim();
          }
          return { ausdruck: ausdruckBisEnde(rest), zeile: i + 1 };
        }
      }
      if (fuer.test(nz)) {
        const ab = nteStelle(d.zeilen[i], fuer, 0);
        if (ab >= 0) return { liste: d.zeilen[i].slice(ab).split(")")[0].trim(), zeile: i + 1 };
      }
      const dm = dest.exec(d.zeilen[i] || "");
      if (dm && /\bimport\(/.test(nz)) return { importiert: dm[1], zeile: i + 1 };
    }
    return null;
  }

  /** Le paramètre `name` de la fonction locale qui entoure la ligne : on
   *  remonte à sa définition, puis on lit l'argument de même rang à chacun de
   *  ses appels dans le fichier. Un niveau, soixante appels au plus. */
  parameter(rel, name, zeile, tiefe) {
    const d = this.q.get(rel);
    const defs = [
      /\bfunction\s+([A-Za-z_$][\w$]*)\s*\(([^)]*)\)/,
      /\b(?:const|let)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:useCallback\s*\(\s*)?(?:async\s*)?\(([^)]*)\)\s*=>/,
      /^\s*(?:async\s+)?([A-Za-z_$][\w$]*)\s*\(([^)]*)\)\s*\{/,
    ];
    for (let i = zeile - 1; i >= Math.max(0, zeile - 200); i--) {
      for (const re of defs) {
        const m = re.exec(d.nz[i] || "");
        if (!m) continue;
        const params = m[2].split(",").map((s) => s.trim().split(/[=\s]/)[0]);
        const idx = params.indexOf(name);
        if (idx < 0) continue;
        if (["if", "for", "while", "switch", "catch"].includes(m[1])) continue;
        const raus = new Set();
        const ruf = new RegExp("\\b" + m[1].replace(/\$/g, "\\$") + "\\s*\\(", "g");
        let n = 0;
        for (let j = 0; j < d.nz.length && n < 60; j++) {
          if (j === i) continue;
          const nz = d.nz[j] || "";
          let mm, k = 0;
          ruf.lastIndex = 0;
          while ((mm = ruf.exec(nz))) {
            if (/(?:function|const|let)\s+$/.test(nz.slice(0, mm.index))) { k++; continue; }
            const ab = nteStelle(d.zeilen[j], new RegExp(ruf.source), k);
            k++;
            if (ab < 0) continue;
            n++;
            const args = argumente(d.zeilen[j] + "\n" + (d.zeilen[j + 1] || ""), ab);
            if (args[idx]) for (const w of this.werte(rel, args[idx], j + 1, new Set(), tiefe + 1)) raus.add(w);
          }
        }
        return [...raus].sort();
      }
    }
    return [];
  }

  /** Rend la liste des clefs (en clair ou en gabarit) d'une expression, ou [] si
   *  elle n'est pas résoluble. `zeile` sert à la portée locale. */
  werte(rel, ausdruck, zeile = 0, params = new Set(), tiefe = 0) {
    if (tiefe > 8 || !ausdruck) return [];
    let a = ausdruck.trim();
    const kl = KLAMMER_AUSSEN.exec(a);
    if (kl && teileAuf(kl[1], ",").length === 1) a = kl[1].trim();
    // a ? X : Y
    // a ? X : Y, et la chaîne c1 ? A : c2 ? B : C (imbriquée à droite)
    const tern = teileAuf(a, "?");
    if (tern.length >= 2) {
      const kandidaten = [];
      for (let t = 1; t < tern.length; t++) {
        const zw = teileAuf(tern[t], ":");
        if (zw.length !== 2) { kandidaten.length = 0; break; }
        kandidaten.push(zw[0]);
        if (t === tern.length - 1) kandidaten.push(zw[1]);
      }
      if (kandidaten.length) return [...new Set(kandidaten.flatMap((x) => this.werte(rel, x, zeile, params, tiefe + 1)))].sort();
    }
    // a || b, a ?? b : les deux sont des clefs possibles
    let oder = teileAuf(a, "||");
    if (oder.length === 1) oder = teileAuf(a, "??");
    if (oder.length > 1) return [...new Set(oder.flatMap((t) => this.werte(rel, t, zeile, params, tiefe + 1)))].sort();
    // un tableau littéral : chacun de ses éléments
    if (/^\[[\s\S]*\]$/.test(a)) return [...new Set(teileAuf(a.slice(1, -1), ",").filter(Boolean).flatMap((t) => this.werte(rel, t, zeile, params, tiefe + 1)))].sort();
    // concaténation
    const plus = teileAuf(a, "+");
    if (plus.length > 1) {
      let s = "";
      for (const t of plus) {
        const w = this.werte(rel, t, zeile, params, tiefe + 1);
        s += w.length === 1 ? w[0] : "*";
      }
      return /^\*+$/.test(s) ? [] : [s.replace(/\*+/g, "*")];
    }
    let m;
    if ((m = /^"((?:[^"\\]|\\.)*)"$/.exec(a)) || (m = /^'((?:[^'\\]|\\.)*)'$/.exec(a))) return [m[1]];
    if ((m = /^`((?:[^`\\]|\\.)*)`$/.exec(a))) {
      const s = m[1].replace(/\$\{[^}]*\}/g, "*").replace(/\*+/g, "*");
      return /^\*+$/.test(s) ? [] : [s];
    }
    if (params.has(a)) return [];
    if (IDENT.test(a)) {
      const lok = zeile ? this.lokal(rel, a, zeile) : null;
      if (lok && lok.liste) return this.werte(rel, lok.liste, lok.zeile - 1, params, tiefe + 1);
      if (lok && lok.importiert) {
        const z = aufloesen(this.q, rel, lok.importiert);
        const k = z ? this.exportiert(z, a) : null;
        if (k && !k.k.params) return this.werte(k.rel, k.k.ausdruck, 0, new Set(), tiefe + 1);
        return [];
      }
      if (lok) return this.werte(rel, lok.ausdruck, lok.zeile - 1, params, tiefe + 1);
      const k = this.konstante(rel, a);
      if (k && !k.k.params) return this.werte(k.rel, k.k.ausdruck, 0, new Set(), tiefe + 1);
      // le paramètre d'un rappel de tableau : `LISTE.map(async (k) => sGet(k))`
      if (!k && zeile) {
        const d = this.q.get(rel);
        const fenster = [d.zeilen[zeile - 1] || "", d.zeilen[zeile - 2] || ""];
        const re = new RegExp("((?:\\[[^\\]]*\\])|[A-Za-z_$][\\w$.]*)\\s*\\.\\s*(?:map|forEach|flatMap|filter)\\(\\s*(?:async\\s*)?\\(?\\s*" + a.replace(/\$/g, "\\$") + "\\b");
        for (const z of fenster) {
          const mm = re.exec(z);
          if (mm) { const w = this.werte(rel, mm[1].replace(/\.\.\./g, ""), zeile, params, tiefe + 1); if (w.length) return w; }
        }
      }
      if (!k && zeile && tiefe < 3) {
        const p = this.parameter(rel, a, zeile, tiefe);
        if (p.length) return p;
      }
      const e = !k && /^[A-Z][A-Z0-9_]*$/.test(a) ? this.einzig(a) : null;
      if (e && !e.k.params) return this.werte(e.rel, e.k.ausdruck, 0, new Set(), tiefe + 1);
      return [];
    }
    // ns.NAME : espace de noms importé, import dynamique local, ou constante unique
    if ((m = /^([A-Za-z_$][\w$]*)\.([A-Za-z_$][\w$]*)$/.exec(a))) {
      const imp = (this.importe.get(rel) || new Map()).get(m[1]);
      let z = imp && imp.name === "*" ? aufloesen(this.q, rel, imp.quelle) : null;
      if (!z && zeile) {
        const lok = this.lokal(rel, m[1], zeile);
        const dyn = lok && lok.ausdruck ? DYN_IMPORT.exec(lok.ausdruck) : null;
        if (dyn) z = aufloesen(this.q, rel, dyn[1]);
      }
      const k = z ? this.exportiert(z, m[2]) : (/^[A-Z][A-Z0-9_]*$/.test(m[2]) ? this.einzig(m[2]) : null);
      if (k && !k.k.params) return this.werte(k.rel, k.k.ausdruck, 0, new Set(), tiefe + 1);
      return [];
    }
    // fonction de clef : NAME(args)
    if ((m = /^([A-Za-z_$][\w$]*)\s*\(([\s\S]*)\)$/.exec(a))) {
      const k = this.konstante(rel, m[1]) || (/_KEY|Key$/.test(m[1]) ? this.einzig(m[1]) : null);
      if (k && k.k.params) return this.werte(k.rel, k.k.ausdruck, 0, new Set(k.k.params), tiefe + 1);
      return [];
    }
    return [];
  }
}

/** Deux clefs (en clair ou en gabarit) peuvent-elles désigner la même valeur ? */
export function schluesselTreffen(a, b) {
  if (a === b) return true;
  const rx = (p) => new RegExp("^" + p.split("*").map((s) => s.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join(".+") + "$");
  const ka = a.includes("*"), kb = b.includes("*");
  if (!ka && !kb) return false;
  if (ka && !kb) return rx(a).test(b);
  if (!ka && kb) return rx(b).test(a);
  return rx(a).test(b.replace(/\*/g, "x")) || rx(b).test(a.replace(/\*/g, "x"));
}

// ------------------------------------------------------------
//  3. LES SITES : chaque ligne du code qui écrit ou lit un fait.
//     { art: "kv"|"tabelle"|"rpc"|"lokal", modus: "schreibt"|"liest",
//       werte: [clef ou nom], datei, zeile, ausdruck }
//     Un site non résolu garde son expression (werte vide) : il est compté,
//     jamais inventé.
// ------------------------------------------------------------

const SITE_MOTIFE = [
  { re: /\bsSet\s*\(/, art: "kv", modus: "schreibt" },
  { re: /\bschreibungVormerken\s*\(/, art: "kv", modus: "schreibt" },
  { re: /\bsGet\s*\(/, art: "kv", modus: "liest" },
  { re: /\bsGetPraefix\s*\(/, art: "kv", modus: "liest", praefix: true },
  { re: /\b(?:localStorage|sessionStorage)\s*\.\s*setItem\s*\(/, art: "lokal", modus: "schreibt" },
  { re: /\b(?:localStorage|sessionStorage)\s*\.\s*removeItem\s*\(/, art: "lokal", modus: "schreibt" },
  { re: /\b(?:localStorage|sessionStorage)\s*\.\s*getItem\s*\(/, art: "lokal", modus: "liest" },
  { re: /\.\s*rpc\s*\(/, art: "rpc", modus: "ruft" },
];

/** Les définitions des primitives elles-mêmes ne sont pas des sites. */
const PRIMITIV_DATEIEN = new Set(["src/lib/storage.js"]);

export function sitesVon(q, sch) {
  const raus = [];
  for (const [rel, d] of q) {
    if (PRIMITIV_DATEIEN.has(rel)) continue;
    for (let i = 0; i < d.nz.length; i++) {
      const n = d.nz[i];
      if (!n) continue;
      for (const mo of SITE_MOTIFE) {
        const g = new RegExp(mo.re.source, "g");
        let m, k = 0;
        while ((m = g.exec(n))) {
          const ab = nteStelle(d.zeilen[i], mo.re, k);
          k++;
          if (ab < 0) continue;
          const roh = d.zeilen[i] + "\n" + (d.zeilen[i + 1] || "");
          const ausdruck = erstesArgument(roh, ab);
          let werte;
          if (mo.art === "rpc") {
            const lit = /^["'`]([A-Za-z_0-9]+)["'`]$/.exec(ausdruck);
            werte = lit ? [lit[1]] : sch.werte(rel, ausdruck, i + 1).filter((w) => /^[a-z][a-z0-9_]+$/.test(w));
            if (!werte.length && !lit) werte = rpcVariable(d, i, ausdruck);
          } else {
            werte = sch.werte(rel, ausdruck, i + 1);
            if (mo.praefix) werte = werte.map((w) => (w.endsWith("*") ? w : w + "*"));
          }
          raus.push({ art: mo.art, modus: mo.modus, werte, datei: rel, zeile: i + 1, ausdruck: ausdruck.slice(0, 80) });
        }
      }
      // .from("table") … .select|insert|update|upsert|delete(
      const g = /\.\s*from\s*\(/g;
      let m, k = 0;
      while ((m = g.exec(n))) {
        const ab = nteStelle(d.zeilen[i], /\.\s*from\s*\(/, k);
        k++;
        if (ab < 0) continue;
        const roh = d.zeilen[i];
        const ausdruck = erstesArgument(roh, ab);
        const lit = /^["'`]([A-Za-z_0-9]+)["'`]$/.exec(ausdruck);
        if (!lit) continue;                        // Array.from(x), etc. : pas une table
        // la suite du chaînage, jusqu'au point-virgule (au plus huit lignes)
        let kette = d.nz[i].slice(m.index);
        for (let j = i + 1; j < Math.min(i + 9, d.nz.length) && !/;/.test(kette); j++) kette += "\n" + d.nz[j];
        kette = kette.split(";")[0];
        const op = /\.\s*(select|insert|update|upsert|delete)\s*\(/.exec(kette);
        if (!op) continue;
        raus.push({ art: "tabelle", modus: op[1] === "select" ? "liest" : "schreibt", werte: [lit[1]], datei: rel, zeile: i + 1, ausdruck: lit[1] + "." + op[1] });
      }
    }
  }
  return raus;
}

/** `supabase.rpc(fn, args)` : le nom vient d'une variable. On prend les noms
 *  littéraux posés dans les douze lignes au-dessus (`const fn = { … }[status]`,
 *  `status === "x" ? "schicht_bestaetigen" : …`). Ce sont des CANDIDATS : le
 *  rpc n'est retenu que si la migration le définit (voir fakten). */
function rpcVariable(d, i, ausdruck) {
  if (!IDENT.test(ausdruck)) return [];
  const raus = new Set();
  const re = new RegExp("\\b" + ausdruck + "\\b\\s*=");
  for (let j = i; j >= Math.max(0, i - 12); j--) {
    if (!re.test(d.nz[j])) continue;
    for (let k = j; k <= Math.min(i, j + 8); k++)
      for (const m of d.zeilen[k].matchAll(/["']([a-z][a-z0-9_]{3,})["']/g)) raus.add(m[1]);
    break;
  }
  return [...raus].sort();
}

// ------------------------------------------------------------
//  4. LES FAITS ÉCRITS PAR UNE PORTE.
//     Un fait : `kv:<clef>`, `tabelle:<table>`, `rpc:<fonction>` (fonction
//     serveur dont la migration ne dit pas la table), `lokal:<clef>`.
//     Il vient d'un site d'écriture du corps de la porte (korpusVon), ou de
//     ce qu'écrit une porte ou une fonction qu'elle appelle (`via`).
// ------------------------------------------------------------

/** La nature d'un fait, pour lire la matrice : le journal (Verlauf) et la
 *  cloche traversent presque tout ; ils sont comptés, et séparables. */
export function faktArt(fakt) {
  if (/^kv:state:eventlog/.test(fakt) || /^tabelle:(event_log|event_idempotenz)$/.test(fakt)) return "journal";
  if (/^kv:state:(notifv2|notifstatus|hinweise)$/.test(fakt) || /^tabelle:(notifications|push_subscriptions)$/.test(fakt)) return "cloche";
  return "metier";
}

/** Les fichiers d'outillage : sauvegarde, démo, remise à zéro, semis. Ils lisent
 *  et réécrivent tout ; ils ne sont pas un lecteur métier d'un fait. */
/** La tenue du journal et de la cloche : le statut « lu », l'archive du
 *  journal. Atteintes par délégation (logEreignis, sende), elles ne sont pas
 *  l'acte de la porte ; écrites par la porte elle-même, elles le sont. */
export const BUCHHALTUNG = /^(?:kv:state:(?:notifstatus|eventlog_archiv.*)|tabelle:event_idempotenz)$/;

export const SYSTEM_DATEI = /^src\/(?:lib\/backup\.js|lib\/demo\/|lib\/demoData\.js|lib\/demoWelt[^/]*\.js|lib\/saat[^/]*\.js|modules\/demo\/|modules\/tutorial\/|lib\/dev-harnisch\.js)/;

/** Un chemin de lecture qui passe par un semis de démo, un retour d'usine ou
 *  une sauvegarde n'est pas une lecture métier. */
export const SYSTEM_EINHEIT = /(?:^|[#.\s])(?:seed\w*|seede\w*|\w*DemoWelt\w*|\w*[Ww]erksreset\w*|backup\w*|\w*Backup\w*)$/;
export function istSystemWeg(l) {
  return SYSTEM_EINHEIT.test(l.einheit || "") || (l.via || []).some((v) => SYSTEM_DATEI.test(String(v)) || SYSTEM_EINHEIT.test(String(v)));
}

const RUF = /\b([A-Za-z_$][\w$]*)\s*\.\s*([A-Za-z_$][\w$]*)\s*\(/g;
const FN_RUF = /(?:^|[^.\w$])([A-Za-z_$][\w$]*)\s*\(/g;

export class Relevé {
  /** ctx : { q, sch, sites, tore, karte, server } */
  constructor(ctx) {
    Object.assign(this, ctx);
    this.siteAn = new Map();                 // "datei:zeile" → [site]
    for (const s of this.sites) {
      const k = s.datei + ":" + s.zeile;
      if (!this.siteAn.has(k)) this.siteAn.set(k, []);
      this.siteAn.get(k).push(s);
    }
    this.torNamen = new Map(this.tore.map((t) => [t.porte, t]));
    this.korpusAn = new Map();               // "datei:zeile" → Set(porte)
    for (const t of this.tore) for (const z of t.korpus) {
      const k = t.datei + ":" + z.nr;
      if (!this.korpusAn.has(k)) this.korpusAn.set(k, new Set());
      this.korpusAn.get(k).add(t.porte);
    }
    this.memoTor = new Map();
    this.memoFn = new Map();
    this.rpcDef = new Map((this.server.funktionen || []).filter((f) => !f.entfernt).map((f) => [f.name, f]));
  }

  /** Les faits d'un site d'écriture (ou d'un appel rpc). */
  faktenVonSite(s) {
    if (s.art === "kv" && s.modus === "schreibt") return s.werte.length ? s.werte.map((w) => ({ fakt: "kv:" + w })) : [{ fakt: "kv:?", offen: s.ausdruck }];
    if (s.art === "lokal" && s.modus === "schreibt") return s.werte.length ? s.werte.map((w) => ({ fakt: "lokal:" + w })) : [{ fakt: "lokal:?", offen: s.ausdruck }];
    if (s.art === "tabelle" && s.modus === "schreibt") return [{ fakt: "tabelle:" + s.werte[0] }];
    if (s.art === "rpc") {
      const raus = [];
      for (const name of s.werte) {
        const def = this.rpcDef.get(name);
        if (!def) { if (s.werte.length === 1) raus.push({ fakt: "rpc:" + name, rpc: name, ohneMigration: true }); continue; }
        const t = this.server.tabellenVonRpc(name);
        const direkt = new Set(this.server.tabellenVonRpc(name, { ohneTrigger: true }).schreibt);
        for (const tab of t.schreibt) raus.push({ fakt: "tabelle:" + tab, rpc: name, ...(direkt.has(tab) ? {} : { ueberTrigger: true }) });
      }
      return raus;
    }
    return [];
  }

  /** Les faits écrits par une porte : Array<{ fakt, stelle:{datei,zeile}, via: [..] , rpc? }>. */
  torFakten(porte, stapel = []) {
    if (this.memoTor.has(porte)) return this.memoTor.get(porte);
    if (stapel.includes(porte) || stapel.length > 6) return [];
    const t = this.torNamen.get(porte);
    if (!t) return [];
    const raus = [];
    const lauf = [...stapel, porte];
    for (const z of t.korpus) {
      for (const s of this.siteAn.get(t.datei + ":" + z.nr) || [])
        for (const f of this.faktenVonSite(s)) raus.push({ ...f, stelle: { datei: s.datei, zeile: s.zeile }, via: [] });
      raus.push(...this.rufeIn(t.datei, z.nr, z.code, lauf, porte));
    }
    const ein = einmal(raus);
    if (!stapel.length) this.memoTor.set(porte, ein);
    return ein;
  }

  /** Ce qu'écrivent les portes et fonctions appelées sur une ligne. */
  rufeIn(datei, zeile, code, lauf, selbst) {
    const raus = [];
    if (!code) return raus;
    for (const m of code.matchAll(RUF)) {
      const name = m[1] + "." + m[2];
      if (name === selbst || !this.torNamen.has(name)) continue;
      const ziel = this.torNamen.get(name);
      if (!ziel.schreibend) continue;
      for (const f of this.torFakten(name, lauf))
        raus.push({ ...f, via: [{ porte: name, datei, zeile }, ...f.via] });
    }
    for (const m of code.matchAll(FN_RUF)) {
      const ziel = this.funktionZiel(datei, m[1]);
      if (!ziel) continue;
      for (const f of this.funktionFakten(ziel.datei, ziel.name, lauf))
        raus.push({ ...f, via: [{ funktion: ziel.datei + "#" + ziel.name, datei, zeile }, ...f.via] });
    }
    return raus;
  }

  /** La fonction de premier niveau qu'un nom désigne depuis un fichier : la
   *  sienne, ou celle qu'il importe. Les composants (.jsx) ne sont pas suivis. */
  funktionZiel(datei, name) {
    if (/^(if|for|while|switch|catch|return|function|await|async|typeof|new|sGet|sSet|sSeriell|import|require)$/.test(name)) return null;
    const imp = (this.sch.importe.get(datei) || new Map()).get(name);
    let ziel = null;
    if (imp && imp.name !== "*" && imp.name !== "default") {
      const z = aufloesen(this.q, datei, imp.quelle);
      if (z) ziel = this.exportOrt(z, imp.name);
    } else if (!imp) {
      const e = (this.karte.einheiten.get(datei) || []).find((u) => u.name === name);
      if (e) ziel = { datei, name };
    }
    if (!ziel || /\.jsx$/.test(ziel.datei) || ziel.datei === "src/lib/storage.js") return null;
    return ziel;
  }

  exportOrt(datei, name, tiefe = 0) {
    if (tiefe > 5) return null;
    if ((this.karte.einheiten.get(datei) || []).some((u) => u.name === name)) return { datei, name };
    const re = this.sch.reexp.get(datei);
    if (re) {
      const n = re.namen.get(name);
      if (n) { const z = aufloesen(this.q, datei, n.quelle); if (z) return this.exportOrt(z, n.name, tiefe + 1); }
      for (const s of re.sterne) { const z = aufloesen(this.q, datei, s); if (z) { const r = this.exportOrt(z, name, tiefe + 1); if (r) return r; } }
    }
    const imp = (this.sch.importe.get(datei) || new Map()).get(name);
    if (imp && imp.name !== "*") { const z = aufloesen(this.q, datei, imp.quelle); if (z) return this.exportOrt(z, imp.name, tiefe + 1); }
    return null;
  }

  /** Les faits qu'écrit une fonction de premier niveau (son corps entier). */
  funktionFakten(datei, name, stapel = []) {
    const key = datei + "#" + name;
    if (this.memoFn.has(key)) return this.memoFn.get(key);
    if (stapel.includes(key) || stapel.length > 6) return [];
    const e = (this.karte.einheiten.get(datei) || []).find((u) => u.name === name);
    if (!e) return [];
    const d = this.q.get(datei);
    const raus = [];
    const lauf = [...stapel, key];
    for (let z = e.von; z <= e.bis; z++) {
      for (const s of this.siteAn.get(datei + ":" + z) || [])
        for (const f of this.faktenVonSite(s)) raus.push({ ...f, stelle: { datei: s.datei, zeile: s.zeile }, via: [] });
      raus.push(...this.rufeIn(datei, z, d.nz[z - 1], lauf, null));
    }
    const ein = einmal(raus);
    this.memoFn.set(key, ein);
    return ein;
  }
}

/** Un fait par (fait, chemin le plus court) : la première écriture trouvée garde sa preuve. */
function einmal(liste) {
  const raus = new Map();
  for (const f of liste) {
    const alt = raus.get(f.fakt);
    if (!alt || f.via.length < alt.via.length) raus.set(f.fakt, f);
  }
  return [...raus.values()].sort((a, b) => (a.fakt < b.fakt ? -1 : a.fakt > b.fakt ? 1 : 0));
}

// ------------------------------------------------------------
//  5. LES LECTEURS D'UN FAIT.
//     Le site de lecture lui-même, puis, s'il vit dans une porte de lecture
//     ou dans une fonction (hook, logique, chargeur), chacun de ses appelants,
//     jusqu'à trois fichiers .js de suite ; un composant (.jsx) est un écran
//     et arrête la remontée. Chaque lecteur garde son fichier, sa ligne, son
//     unité, le chemin (`via`), et les profils qui voient cet endroit.
// ------------------------------------------------------------

Relevé.prototype.lesesitesVon = function (fakt) {
  const [art, ...rest] = fakt.split(":");
  const wert = rest.join(":");
  const raus = [];
  if (art === "kv" || art === "lokal") {
    for (const s of this.sites) if (s.art === art && s.modus === "liest" && s.werte.some((w) => schluesselTreffen(w, wert))) raus.push({ datei: s.datei, zeile: s.zeile, weg: "direkt" });
    // le chargeur d'App.jsx : la vue qui consomme la prop est lectrice
    if (art === "kv") for (const [clef, namen] of this.ladeKarte()) if (schluesselTreffen(clef, wert))
      for (const name of [...namen].sort()) for (const p of this.propLeser(name))
        raus.push({ datei: p.datei, zeile: p.zeile, weg: "props", via: ["src/legacy/App.jsx#" + name], props: true });
  } else if (art === "tabelle") {
    for (const s of this.sites) if (s.art === "tabelle" && s.modus === "liest" && s.werte[0] === wert) raus.push({ datei: s.datei, zeile: s.zeile, weg: "select" });
    for (const s of this.sites) if (s.art === "rpc") for (const name of s.werte) {
      if (!this.rpcDef.has(name)) continue;
      const t = this.server.tabellenVonRpc(name);
      if (t.liest.includes(wert) && !t.schreibt.length) raus.push({ datei: s.datei, zeile: s.zeile, weg: "rpc", rpc: name });
    }
    for (const e of this.server.echtzeit || []) if (e.table === wert)
      for (const qk of e.queryKeys || []) for (const s of this.queryKeySites.get(qk) || []) raus.push({ datei: s.datei, zeile: s.zeile, weg: "echtzeit", kanal: wert + "→" + qk });
  }
  return raus;
};

/** Les sites `queryKey: ["famille", …]` (les caches que le temps réel invalide). */
Relevé.prototype.queryKeysIndex = function () {
  this.queryKeySites = new Map();
  for (const [rel, d] of this.q) for (let i = 0; i < d.zeilen.length; i++) {
    if (!/queryKey/.test(d.nz[i] || "")) continue;
    // une requête qui lit (useQuery et ses cousins), jamais une invalidation
    const umfeld = (d.nz[i - 2] || "") + (d.nz[i - 1] || "") + d.nz[i];
    if (!/\b(?:useQuery|useQueries|useSuspenseQuery|useInfiniteQuery|fetchQuery|ensureQueryData|prefetchQuery)\s*\(/.test(umfeld)) continue;
    if (/\b(?:invalidateQueries|setQueryData|removeQueries|cancelQueries|refetchQueries|getQueryData|resetQueries)\s*\(/.test(d.nz[i])) continue;
    for (const m of d.zeilen[i].matchAll(/queryKey\s*:\s*\[\s*["']([\w-]+)["']/g)) {
      if (!this.queryKeySites.has(m[1])) this.queryKeySites.set(m[1], []);
      this.queryKeySites.get(m[1]).push({ datei: rel, zeile: i + 1 });
    }
  }
};

/** Tous les lecteurs d'un fait, tous modules confondus (le filtre du module
 *  écrivain vient après). Rend Array<{ datei, zeile, einheit, weg, via[] }>. */
/** LA PROP QUI PORTE L'OBJET D'UN HOOK. Un écran range le hook dans une
 *  variable (`const mat = useMaterial()`) et la passe à ses enfants
 *  (`<MaterialAktionSheet mat={mat} …>`) ; l'enfant lit alors les mêmes faits
 *  sans jamais appeler le hook. Rend les enfants qui consomment la prop,
 *  [{ datei, zeile, via }]. Un seul niveau de descente. */
Relevé.prototype.durchProp = function (datei, zeile) {
  this._durchPropMemo = this._durchPropMemo || new Map();
  const schluessel = datei + ":" + zeile;
  if (this._durchPropMemo.has(schluessel)) return this._durchPropMemo.get(schluessel);
  const raus = [];
  const d = this.q.get(datei);
  const m = d && /(?:const|let)\s*(?:\{[^}]*\}|([A-Za-z_$][\w$]*))\s*=\s*(use[A-Z][\w$]*)\s*\(/.exec(d.nz[zeile - 1] || "");
  if (m && m[1]) {
    const eltern = this.karte.einheitAn(datei, zeile);
    const name = m[1];
    if (eltern) {
      const prop = new RegExp("\\b([A-Za-z_$][\\w$]*)\\s*=\\s*\\{\\s*" + name.replace(/\$/g, "\\$") + "\\s*\\}");
      const von = eltern.methodeVon || eltern.von, bis = eltern.methodeBis || eltern.bis;
      for (let z = von - 1; z < bis && z < d.zeilen.length; z++) {
        const zeileText = d.zeilen[z] || "";
        for (const b of zeileText.matchAll(/<([A-Z][\w$]*)\b/g)) {
          const kopf = (zeileText.slice(b.index) + " " + (d.zeilen[z + 1] || "") + " " + (d.zeilen[z + 2] || "")).split(/\/?>/)[0];
          const pm = prop.exec(kopf);
          if (!pm) continue;
          const kind = this.komponentenOrt(datei, b[1]);
          if (!kind) continue;
          const zz = this.verbrauchtProp(kind, pm[1]);
          // la preuve sur la ligne de l'enfant est le NOM DE LA PROP : le chemin finit par lui
          if (zz) raus.push({ datei: kind.datei, zeile: zz, via: kind.name + "#" + pm[1] });
        }
      }
    }
  }
  this._durchPropMemo.set(schluessel, raus);
  return raus;
};

/** Où vit le composant `name` vu depuis `vonDatei` : son import résolu (y
 *  compris paresseux et par défaut), sinon son unité du même fichier. */
Relevé.prototype.komponentenOrt = function (vonDatei, name) {
  const imp = (this.sch.importe.get(vonDatei) || new Map()).get(name);
  if (imp && imp.name !== "*") {
    const z = aufloesen(this.q, vonDatei, imp.quelle);
    if (z) {
      const units = this.karte.einheiten.get(z) || [];
      const gesucht = imp.name === "default"
        ? (units.find((u) => new RegExp("export\\s+default\\s+(?:function\\s+)?" + u.name + "\\b").test(this.q.get(z).text)) || {}).name
        : imp.name;
      const u = gesucht && units.find((x) => x.name === gesucht);
      if (u) return { datei: z, ...u };
    }
  }
  const e = (this.karte.einheiten.get(vonDatei) || []).find((u) => u.name === name);
  if (!e) return null;
  // le composant paresseux : `const X = faul(() => import("…"))`
  const def = this.q.get(vonDatei).zeilen.slice(e.von - 1, e.bis).join(" ");
  const lz = /\bimport\(\s*["']([^"']+)["']\s*\)/.exec(def);
  if (lz) {
    const z = aufloesen(this.q, vonDatei, lz[1]);
    const units = z ? (this.karte.einheiten.get(z) || []) : [];
    const u = units.find((x) => new RegExp("export\\s+default\\s+(?:function\\s+)?" + x.name + "\\b").test(this.q.get(z).text));
    if (u) return { datei: z, ...u };
  }
  return { datei: vonDatei, ...e };
};

/** La ligne où un composant consomme la prop `prop` (`props.prop`, ou `prop`
 *  déstructuré dans ses paramètres) ; 0 s'il ne la consomme pas. */
Relevé.prototype.verbrauchtProp = function (c, prop) {
  const n = prop.replace(/\$/g, "\\$");
  const zugriff = new RegExp("\\bprops\\s*\\.\\s*" + n + "\\b");
  const param = new RegExp("[({,]\\s*" + n + "\\s*[,}=)]");
  const d = this.q.get(c.datei);
  const von = c.methodeVon || c.von, bis = c.methodeBis || c.bis;
  for (let i = von - 1; i < bis && i < d.nz.length; i++) {
    const z = d.nz[i] || "";
    if (zugriff.test(z)) return i + 1;
    if (i < von + 2 && param.test(z)) return i + 1;
  }
  return 0;
};

Relevé.prototype.leserVon = function (fakt) {
  if (!this.queryKeySites) this.queryKeysIndex();
  const raus = [];
  const gesehen = new Set();
  const stapel = this.lesesitesVon(fakt).map((s) => ({ ...s, via: s.via || [], tiefe: s.props ? 3 : 0 }));
  while (stapel.length) {
    const s = stapel.shift();
    const e = this.karte.einheitAn(s.datei, s.zeile);
    const einheit = e ? (e.objekt && e.methode ? e.objekt + "." + e.methode : e.name) : "<module>";
    const schluessel = s.datei + ":" + s.zeile;
    if (gesehen.has(schluessel)) continue;
    gesehen.add(schluessel);
    // lire pour réécrire n'est pas lire : la porte ou l'unité qui écrit elle-même ce
    // fait (directement ; pour le journal, se tracer soi-même ne compte pas) n'en est
    // pas lectrice
    const torHier = [...(this.korpusAn.get(schluessel) || [])].map((p) => this.torNamen.get(p));
    // une ligne d'une porte de LECTURE est une lecture, même si la méthode répare la clef en passant
    const lesTor = torHier.some((t) => !t.schreibend);
    if (s.tiefe === 0 && !lesTor && ((torHier.length && torHier.every((t) => t.schreibend && this.torSchreibtDirekt(t, fakt)))
      || (e && e.name && e.name !== "<module>" && this.schreibtIn(s.datei, e, fakt, faktArt(fakt) === "journal")))) continue;
    raus.push({ datei: s.datei, zeile: s.zeile, einheit, weg: s.weg, via: s.via, ...(s.rpc ? { rpc: s.rpc } : {}), ...(s.kanal ? { kanal: s.kanal } : {}), ...(s.domaene ? { domaene: s.domaene } : {}), ...(s.als ? { als: s.als } : {}) });
    if (s.tiefe >= 4 || /\.jsx$/.test(s.datei)) continue;
    // LA DERNIÈRE MARCHE, QUAND ELLE NOMME UN ÉCRAN. La remontée s'arrêtait à
    // la profondeur 3. Mesuré le 13.10 sur le train 16, en suivant les unités
    // de lib jusqu'à leurs appelants composants : 134 liens métier restaient
    // sans écran nommé alors qu'un composant appelle l'unité qui lit, soit 323
    // lecteurs, et un lien changeait de verdict
    // (lohnRepository.vmaRegelSetzen>kv:state:lohnsaetze). On autorise donc une
    // marche de plus, et SEULEMENT lorsqu'elle tombe sur un composant : un
    // `.jsx` n'escalade pas plus loin, donc la marche est auto-bornée, et
    // toutes les gardes de la remontée restent les mêmes puisque c'est la même
    // machine qui la franchit.
    const nurEcran = s.tiefe >= 3;
    // qui appelle cet endroit ?
    const ziele = [];
    const portes = [...(this.korpusAn.get(schluessel) || [])].filter((p) => !this.torNamen.get(p).schreibend);
    const imSchreibTor = [...(this.korpusAn.get(schluessel) || [])].some((p) => this.torNamen.get(p).schreibend);
    for (const p of portes) ziele.push({ datei: this.torNamen.get(p).datei, name: p, via: p });
    // une méthode d'un objet interne (`kv.list`, `tables.list`) vaut la porte de même nom du fichier
    if (!portes.length && !imSchreibTor && e && e.objekt && e.methode) {
      const fassade = this.tore.find((t) => t.datei === s.datei && t.porte.endsWith("." + e.methode));
      if (fassade && !fassade.schreibend) ziele.push({ datei: s.datei, name: fassade.porte, via: fassade.porte });
      else if (!fassade && !this.schreibtIn(s.datei, e, fakt)) ziele.push({ datei: s.datei, name: e.objekt + "." + e.methode, via: s.datei + "#" + e.objekt + "." + e.methode });
    }
    // lire pour réécrire n'est pas lire : une unité qui écrit le même fait est un écrivain
    else if (!portes.length && !imSchreibTor && e && e.name && e.name !== "<module>" && !this.schreibtIn(s.datei, e, fakt))
      ziele.push({ datei: s.datei, name: e.name, via: s.datei + "#" + e.name });
    for (const z of ziele) {
      for (const r of this.karte.referenzenAuf(z.datei, z.name)) {
        if (nurEcran && !/\.jsx$/.test(r.datei)) continue;   // au delà de trois marches, seul un écran se nomme
        if (r.datei === s.datei && e && r.zeile >= (e.methodeVon || e.von) && r.zeile <= (e.methodeBis || e.bis)) continue;   // l'appel de soi-même
        // le journal se lit par domaine : `verlaufListe("lohn")` ne montre que la paie
        let domaene = s.domaene;
        const roh = (this.q.get(r.datei) || { zeilen: [] }).zeilen[r.zeile - 1] || "";
        const vl = /verlaufListe\(\s*(?:(["'])(\w+)\1|(\)))/.exec(roh);
        if (vl) domaene = vl[2] || null;
        // le nom écrit sur la ligne, quand l'import le renomme (`useNotifications as useSmartMeldungen`)
        const als = r.form && !String(r.form).includes(String(z.name).split(".").pop()) ? String(r.form) : null;
        stapel.push({ datei: r.datei, zeile: r.zeile, weg: "aufruf", via: [...s.via, z.via], tiefe: s.tiefe + 1, domaene, ...(als ? { als } : {}) });
        if (nurEcran) continue;   // la dernière marche ne suit pas les props : elle ne sert qu'à nommer l'écran
        // …et l'écran à qui ce référent PASSE l'objet du hook par une prop
        // (`const mat = useMaterial()` puis `<MaterialAktionSheet mat={mat} …>`) :
        // la lecture vit dans le hook, l'écran qui l'affiche est lecteur lui aussi.
        for (const w of this.durchProp(r.datei, r.zeile))
          stapel.push({ datei: w.datei, zeile: w.zeile, weg: "props", via: [...s.via, z.via, w.via], tiefe: s.tiefe + 1, domaene });
      }
    }
  }
  // un lecteur par unité : la première ligne qui lit garde la preuve
  raus.sort((a, b) => cmp(a.datei, b.datei) || a.zeile - b.zeile);
  const proEinheit = new Map();
  for (const r of raus) { const k = r.datei + "#" + r.einheit; if (!proEinheit.has(k)) proEinheit.set(k, r); }
  return [...proEinheit.values()];
};

/** L'unité `e` du fichier écrit-elle ce fait (un site d'écriture dans sa plage) ? */
Relevé.prototype.torSchreibtDirekt = function (t, fakt) {
  const [art, ...r] = fakt.split(":"); const wert = r.join(":");
  return t.korpus.some((z) => (this.siteAn.get(t.datei + ":" + z.nr) || [])
    .some((s) => s.modus === "schreibt" && s.art === art && s.werte.some((w) => schluesselTreffen(w, wert))));
};

Relevé.prototype.schreibtIn = function (datei, e, fakt, nurDirekt = false) {
  const [art, ...r] = fakt.split(":"); const wert = r.join(":");
  // une méthode d'objet se juge sur sa propre plage, pas sur l'objet entier
  const von = e.methodeVon || e.von, bis = e.methodeBis || e.bis;
  for (let z = von; z <= bis; z++) for (const s of this.siteAn.get(datei + ":" + z) || [])
    if (s.modus === "schreibt" && s.art === art && s.werte.some((w) => schluesselTreffen(w, wert))) return true;
  // …ou par ce qu'elle appelle (zugriffVerweigert lit le journal, puis l'écrit par logEreignis)
  if (!nurDirekt && !e.methode && e.name && e.name !== "<module>" && (this.karte.einheiten.get(datei) || []).some((u) => u.name === e.name))
    // une porte que l'unité appelle ou expose (un hook rend ses mutations) n'en fait pas un écrivain
    return this.funktionFakten(datei, e.name).some((f) => f.fakt === fakt && !(f.via.length && f.via[0].porte));
  return false;
};

// ------------------------------------------------------------
//  6. LES MOTS D'UN MODULE : pour confronter le relevé aux colonnes
//     upstream et downstream de la Seitenabdeckung, qui disent en prose quel
//     module une fonction nourrit. Un indice de confrontation, jamais une
//     source de lien.
// ------------------------------------------------------------

export const MODUL_WOERTER = {
  abschluss: ["monatsabschluss", "abschluss", "cloture", "mois clos"],
  antraege: ["antrag", "antrage", "antraege", "vorschuss"],
  bestaetigung: ["bestatig", "bestaetig", "unbestatigt"],
  chat: ["chat", "konversation", "nachricht"],
  dateien: ["dateien", "baustellenfoto", "postfach"],
  datencenter: ["datencenter"],
  dokumentation: ["dokumentation"],
  durchfuehrung: ["durchfuhrung", "durchfuehrung", "prasenz-kontrolle"],
  einsatzsteuerung: ["einsatzsteuerung"],
  fahrgemeinschaft: ["fahrgemeinschaft"],
  fuhrpark: ["fuhrpark", "fahrzeug"],
  koordination: ["koordination"],
  kraftstoff: ["kraftstoff", "tankbeleg", "tank-anfrage", "carburant"],
  ln: ["leistungsnachweis", "nachweis-paket"],
  lohn: ["lohn", "paie", "datev"],
  material: ["material"],
  notation: ["notation", "stellungnahme"],
  notifications: ["cloche", "glocke", "notification"],
  projekte: ["projekt"],
  statistik: ["statistik", "rentabilitat", "wirtschaft", "defizit"],
  todo: ["todo", "aufgabe"],
  unterkunft: ["unterkunft", "logement"],
  verlauf: ["verlauf"],
  verwaltung: ["verwaltung", "urlaub", "dokumenttyp", "personalakte"],
  zeitbefund: ["zeiterfassung", "zeitbefund"],
  legacy: ["wochenplan", "einsatztabelle", "mitarbeiter-ansicht"],
};

const normWort = (s) => String(s || "").toLowerCase()
  .replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u").replace(/ß/g, "ss")
  .replace(/[éèê]/g, "e").replace(/[àâ]/g, "a").replace(/[ôö]/g, "o").replace(/[îï]/g, "i").replace(/ç/g, "c");

export function moduleImText(text) {
  const t = normWort(text);
  return Object.keys(MODUL_WOERTER).filter((m) => MODUL_WOERTER[m].some((w) => t.includes(w))).sort();
}

// ------------------------------------------------------------
//  7. L'ASSEMBLAGE.
// ------------------------------------------------------------

const PROFIL_ORDNUNG = ["master", "gf", "teamleiter", "einsatzleiter", "lohn", "verwaltung", "material", "fuhrpark",
  "kraftstoff", "unterkunft", "fahrgemeinschaft", "statistiker", "lnb", "projektmanager", "qm", "mitarbeiter"];
const profilSort = (l) => [...new Set(l.map(PROFIL_NAME))].sort((a, b) => PROFIL_ORDNUNG.indexOf(a) - PROFIL_ORDNUNG.indexOf(b));
const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

/** Le relevé entier. `deps` : { karte, server, funktionsOrte, karten, roles } (voir plus bas). */
/** Les ancres d'écran portées par une unité : ce que la recette lira. */
export function ankerIn(q, datei, e) {
  const d = q.get(datei);
  if (!d || !e) return [];
  const raus = new Set();
  const von = e.methodeVon || e.von, bis = e.methodeBis || e.bis;
  for (let z = von - 1; z < bis && z < d.zeilen.length; z++)
    for (const a of ankerAufZeile(d.zeilen[z])) raus.add(a);
  return [...raus].sort();
}

/** L'EMPREINTE D'UNE LIGNE CITÉE — et la fin de la FENÊTRE FIXE.
 *
 *  15.10.2026 (LAUF 4 · K1, ligne passée par la coordination après l'épreuve
 *  contrôlée de D-IDEM). **UNE CITATION SE DONNE PAR SON TEXTE, SON NUMÉRO
 *  S'ESTAMPILLE DE SON SOCLE** (règle de D2). Jusqu'ici une citation du
 *  registre ne portait QUE son numéro : tout correctif d'app qui insère des
 *  lignes au-dessus la rendait fausse, et sous l'ordre « tous les lots
 *  corrigent l'app » cela se produit à chaque correction. Mesuré chez moi :
 *  une insertion contrôlée de 90 lignes dans `RichtigstellungMarke.jsx` périme
 *  **478** des citations posées d'un coup. L'exemption par le FAIT (le relevé
 *  d'ici refait-il le même lien ?) évitait le rouge — mais **une citation
 *  exemptée est une citation qui n'est plus vérifiée**, et c'est le trou que
 *  cette empreinte ferme : la ligne citée se RETROUVE par son texte, où
 *  qu'elle soit allée dans son fichier, et elle continue d'être jugée.
 *
 *  POURQUOI UNE EMPREINTE ET NON LE TEXTE LUI-MÊME, mesuré et non estimé :
 *  l'empreinte des 22 973 citations coûte **621 013 octets** sur un registre
 *  de 12 205 044 (12 205 044 → 12 826 057, **+5,1 %**) ; le texte des mêmes
 *  lignes en coûterait près du triple. Mais le poids n'est pas la raison
 *  principale : **recopier des lignes de source dans un artefact versionné y
 *  recopierait tout ce qu'elles portent**, et une empreinte situe la ligne
 *  sans rien divulguer de son contenu.
 *
 *  Normalisation : les blancs se replient, les bords se coupent. Une
 *  réindentation ne périme donc pas une citation ; une ligne RÉÉCRITE, si, et
 *  c'est voulu — là, le fait doit être rejugé et non retrouvé. */
/** L'empreinte d'une ligne citée, et TROIS ISSUES PLUTÔT QU'UNE ABSENCE MUETTE
 *  (15.10.2026 ; la coordination a fait cette critique au patron d'une autre
 *  fenêtre, et elle vaut mot pour mot contre celui-ci, qui estampille
 *  22 990 citations).
 *
 *  Cette fonction rendait `null` pour TROIS causes que rien ne distinguait :
 *   · le corpus n'a pas été bâti   — LA MESURE N'A PAS EU LIEU ;
 *   · le fichier cité n'y est pas  — il n'a jamais été LU ;
 *   · le fichier est lu, la ligne  — LE VRAI SIGNAL : va voir le code.
 *     n'existe pas
 *  Et en aval, une citation sans empreinte est comptée « ancienne forme » par
 *  mon banc, c'est-à-dire « elle précède l'empreinte ». **Donc un fichier jamais
 *  lu se serait rendu comme une citation d'avant-hier** : la cause de l'inconnu
 *  absorbée par l'inconnu, encore la même famille.
 *
 *  MESURÉ AVANT DE CORRIGER, ET C'EST POURQUOI LA CORRECTION EST PETITE :
 *  22 990 sites sur 22 990 portent une empreinte aujourd'hui, donc le `null`
 *  ne tire JAMAIS à cet arbre. Le défaut est LATENT, et je ne le gonfle pas en
 *  défaut vivant. Mais il porte sur 22 990 citations et non sur une, et le jour
 *  où `quelleLesen` échoue il mentirait en silence sur toutes : le motif voyage
 *  donc avec l'échec, et le banc compte les trois causes à part. */
export const ligneEmpreinteMotif = (q, datei, zeile) => {
  if (!q) return { empreinte: null, cause: "corpus-absent", motif: "le corpus des sources n'a pas été bâti : la mesure n'a pas eu lieu" };
  const d = q.get(datei);
  if (!d) return { empreinte: null, cause: "fichier-non-lu", motif: `le fichier cité « ${datei} » n'est pas dans le corpus : il n'a pas été lu, ce qui n'est pas une ligne absente` };
  const t = d.zeilen[(zeile | 0) - 1];
  if (typeof t !== "string") return { empreinte: null, cause: "ligne-absente", motif: `« ${datei} » est lu et ne porte pas de ligne ${zeile} (il en porte ${d.zeilen.length})` };
  return { empreinte: createHash("sha256").update(t.replace(/\s+/g, " ").trim()).digest("hex").slice(0, 12), cause: "trouvee", motif: "" };
};

/** La même mesure, réduite à l'empreinte seule, pour les appelants qui n'ont rien
 *  à dire de la cause. Elle n'EFFACE pas la cause, elle la laisse à qui la veut :
 *  c'est `ligneEmpreinteMotif` qui est la source. */
export const ligneEmpreinte = (q, datei, zeile) => ligneEmpreinteMotif(q, datei, zeile).empreinte;

export function erheben(racine, deps) {
  const q = quelleLesen(racine);
  const sch = new Schluessel(q);
  const sites = sitesVon(q, sch);
  const tore = balayen(join(racine, "src"), { mitKorpus: true });
  const R = new Relevé({ q, sch, sites, tore, karte: deps.karte, server: deps.server });
  const { schreibRollen, wachen } = deps.roles;

  const leserMemo = new Map();
  const leser = (f) => { if (!leserMemo.has(f)) leserMemo.set(f, R.leserVon(f)); return leserMemo.get(f); };

  const liens = [];
  const portes = {};
  for (const t of tore.filter((x) => x.schreibend)) {
    const fakten = R.torFakten(t.porte);
    // qui pousse cette porte : les écrans qui l'appellent, bornés par le droit écrit
    const rufer = deps.karte.referenzenAuf(t.datei, t.porte).filter((r) => r.datei !== t.datei && !SYSTEM_DATEI.test(r.datei));
    const schirmProfile = profilSort(rufer.flatMap((r) => deps.karte.profileVon(r.datei, r.zeile)));
    const bereich = wachen.get(t.repository);
    const rechte = bereich && bereich.bereich && !(bereich.ohneWache || new Set()).has(t.porte.split(".")[1])
      ? profilSort(schreibRollen(bereich.je && bereich.je[t.porte.split(".")[1]] || bereich.bereich)) : null;
    let profile = schirmProfile;
    if (rechte && rechte.length) {
      const schnitt = schirmProfile.filter((p) => rechte.includes(p) || p === "mitarbeiter");
      if (schnitt.length) profile = schnitt;
    }
    // PAR OÙ ON POUSSE CETTE PORTE : les écrans qui l'appellent, leurs vues et leurs
    // ancres. Sans cela, un lot qui doit écrire le geste manquant ne sait pas où cliquer.
    const ecrans = [];
    let direkt = rufer.filter((x) => /\.jsx$/.test(x.datei));
    // l'appel passe souvent par un hook ou une commande : un niveau de remontée
    if (!direkt.length) {
      const indirekt = [];
      for (const ref of rufer.filter((x) => /\.js$/.test(x.datei)).slice(0, 6)) {
        const e = deps.karte.einheitAn(ref.datei, ref.zeile);
        const name = e && (e.objekt && e.methode ? e.methode : e.name);
        if (!name || name === "<module>") continue;
        for (const r2 of deps.karte.referenzenAuf(ref.datei, name).filter((x) => /\.jsx$/.test(x.datei)).slice(0, 4))
          indirekt.push({ ...r2, durch: ref.datei + "#" + name });
      }
      direkt = indirekt;
    }
    for (const ref of direkt.slice(0, 6)) {
      const e = deps.karte.einheitAn(ref.datei, ref.zeile);
      ecrans.push({
        datei: ref.datei, zeile: ref.zeile, ecran: (e && e.name) || "<module>",
        ansichten: deps.karte.ansichtenVon(ref.datei, ref.zeile).slice(0, 6),
        ancres: ankerIn(q, ref.datei, e).slice(0, 6),
        ...(ref.durch ? { durch: ref.durch } : {}),
      });
    }
    const eintrag = { modul: t.modul, datei: t.datei, zeile: t.zeile, profile, ...(ecrans.length ? { ecrans } : {}), fakten: [], liens: [], offen: [] };
    const empfaenger = R.empfaengerVon(t);
    for (const f of fakten) {
      if (f.fakt.endsWith(":?")) { eintrag.offen.push({ ausdruck: f.offen, datei: f.stelle.datei, zeile: f.stelle.zeile }); continue; }
      // la tenue du journal et de la cloche (statut lu, archive) n'est pas l'acte de la porte
      if (f.via.length && BUCHHALTUNG.test(f.fakt)) continue;
      eintrag.fakten.push(f.fakt);
      const alle = leser(f.fakt);
      let fremd = alle.filter((l) => modulVon(l.datei) !== t.modul && !SYSTEM_DATEI.test(l.datei) && !istSystemWeg(l));
      const art = faktArt(f.fakt);
      let domaene = null;
      if (art === "journal") {
        domaene = R.domaeneVon(f);
        if (domaene) fremd = fremd.filter((l) => !l.domaene || l.domaene === domaene);
      }
      // le journal et la cloche traversent toutes les portes : on garde l'écran qui les montre
      if (art !== "metier") fremd = fremd.filter((l) => /\.jsx$/.test(l.datei));
      let profilFilter = null;
      if (art === "cloche" && empfaenger.length) profilFilter = empfaenger;
      const mitProfil = fremd.map((l) => {
        let p = profilSort(deps.karte.profileVon(l.datei, l.zeile));
        if (profilFilter) p = p.filter((x) => profilFilter.includes(x));
        return { l, p };
      }).filter((x) => !profilFilter || x.p.length);
      if (!mitProfil.length) continue;
      const id = t.porte + ">" + f.fakt;
      liens.push({
        id,
        fait: f.fakt,
        art: faktArt(f.fakt),
        ecrivain: {
          porte: t.porte, modul: t.modul, datei: t.datei, zeile: t.zeile, profile,
          // l'empreinte de la ligne citée : son numéro s'estampille du socle,
          // son TEXTE la retrouve au socle suivant (voir `ligneEmpreinte`).
          ...(() => { const e = ligneEmpreinte(q, t.datei, t.zeile); return e ? { empreinte: e } : {}; })(),
          ...(rechte ? { rechte } : {}),
          ecriture: { datei: f.stelle.datei, zeile: f.stelle.zeile,
            ...(() => { const e = ligneEmpreinte(q, f.stelle.datei, f.stelle.zeile); return e ? { empreinte: e } : {}; })(),
            ...(f.rpc ? { rpc: f.rpc } : {}), ...(f.ueberTrigger ? { ueberTrigger: true } : {}) },
          ...(f.via.length ? { via: f.via.map((v) => (v.porte || v.funktion) + "@" + v.datei + ":" + v.zeile) } : {}),
        },
        ...(domaene ? { domaene } : {}),
        ...(profilFilter ? { empfaenger } : {}),
        lecteurs: mitProfil.map(({ l, p }) => ({
          modul: modulVon(l.datei),
          [/\.jsx$/.test(l.datei) ? "ecran" : "fonction"]: l.einheit,
          datei: l.datei, zeile: l.zeile,
          ...(() => { const e = ligneEmpreinte(q, l.datei, l.zeile); return e ? { empreinte: e } : {}; })(),
          profile: p,
          weg: l.weg,
          ...(l.via.length ? { via: l.via } : {}),
          ...(l.rpc ? { rpc: l.rpc } : {}),
          ...(l.kanal ? { kanal: l.kanal } : {}),
          ...(l.als ? { als: l.als } : {}),
        })),
        provenance: "code seul (ajouté)",
      });
      eintrag.liens.push(id);
    }
    eintrag.fakten = [...new Set(eintrag.fakten)].sort();
    if (!eintrag.liens.length) eintrag.motif = !eintrag.fakten.length
      ? (eintrag.offen.length ? "écrit par une clef que le relevé ne résout pas : " + eintrag.offen.map((o) => o.ausdruck).join(", ") : "aucun fait écrit dans le corps de la porte ni dans ce qu'elle appelle")
      : "ses faits (" + eintrag.fakten.join(", ") + ") ne sont lus que dans son module " + t.modul + (eintrag.fakten.some((f) => leser(f).length) ? "" : ", ou par personne");
    portes[t.porte] = eintrag;
  }
  liens.sort((a, b) => cmp(a.id, b.id));
  return { q, sch, sites, tore, R, liens, portes, leser };
}

// ------------------------------------------------------------
//  8. LES 765 FONCTIONS DE LA SEITENABDECKUNG : amont et aval.
//     Une fonction est ancrée dans le code d'aujourd'hui par ses sites
//     (portes, ancres, identifiants, fichier ; voir funktionsOrte). Son
//     AVAL : les liens dont la porte écrivain est citée par elle ou appelée
//     dans l'unité qui porte un de ses sites. Son AMONT : les liens dont un
//     lecteur est dans cette unité, ou passe par une porte qu'elle cite.
//     Une unité de plus de 600 lignes (le composant App) est réduite à une
//     fenêtre de quarante lignes autour du site.
// ------------------------------------------------------------

/** LES PORTES QU'UN HOOK EXPOSE SOUS UN AUTRE NOM. La maison écrit
 *  `bewegungBuchen: aktion((a) => materialRepository.bewegungBuchen(a))` dans
 *  son hook, et l'écran appelle `mat.bewegungBuchen(…)` : l'appel de la porte
 *  n'y paraît pas sous son nom. Sans cette carte, l'aval d'une fonction
 *  d'écran reste vide alors que son geste écrit (mesuré le 12.10 : 171 des 502
 *  portes d'écriture ne sont atteintes QUE de cette façon). Rend
 *  Map<nomExposé, [{ porte, datei }]>. */
export function hookPorten(q, tore) {
  const raus = new Map();
  const namen = new Set(tore.map((t) => t.porte));
  const re = /\b([A-Za-z_$][\w$]*)\s*:\s*(?:aktion\s*\()?[^=]*?=>\s*([A-Za-z_$][\w$]*(?:Repository|Tor|Ablage))\s*\.\s*([A-Za-z_$][\w$]*)\s*\(/g;
  for (const [rel, d] of q) for (const zeile of d.zeilen) {
    for (const m of String(zeile).matchAll(re)) {
      const porte = m[2] + "." + m[3];
      if (!namen.has(porte)) continue;
      if (!raus.has(m[1])) raus.set(m[1], []);
      if (!raus.get(m[1]).some((x) => x.porte === porte)) raus.get(m[1]).push({ porte, datei: rel });
    }
  }
  for (const [, l] of raus) l.sort((a, b) => cmp(a.porte, b.porte));
  return raus;
}

/** LE SITE DE SECOURS, PAR LES MOTS DE L'ANCRE. Quatre fiches du 05.09 ne
 *  citent que des numéros de ligne périmés ou des noms disparus : elles
 *  n'avaient aucun lieu, donc ni amont ni aval. Leur ancre, elle, nomme le
 *  geste (`master-ma-konto-einladen`, `mitarbeiter-notfall`). On cherche donc
 *  ses mots dans le code d'aujourd'hui : une ancre d'écran, un identifiant
 *  défini au plus trois fois, une classe de style. Au plus trois sites, et
 *  chacun existe : c'est le même contrat que l'ancrage ordinaire. */
export function notOrte(erg, ankerId) {
  if (!erg._notIndex) {
    const anker = new Map(), ident = new Map(), klasse = new Map();
    for (const [rel, d] of erg.q) for (let i = 0; i < d.zeilen.length; i++) {
      const roh = d.zeilen[i] || "";
      for (const a of ankerAufZeile(roh)) if (!anker.has(a)) anker.set(a, { datei: rel, zeile: i + 1 });
      const dm = /^\s*(?:export\s+)?(?:async\s+)?(?:function|const|let)\s+([A-Za-z_$][\w$]*)/.exec(d.nz[i] || "");
      if (dm) { if (!ident.has(dm[1])) ident.set(dm[1], []); ident.get(dm[1]).push({ datei: rel, zeile: i + 1 }); }
      if (/\.jsx$/.test(rel)) for (const m of roh.matchAll(/className="([^"]+)"/g))
        for (const k of m[1].split(/\s+/)) if (k.length >= 4 && !klasse.has(k)) klasse.set(k, { datei: rel, zeile: i + 1 });
    }
    erg._notIndex = { anker, ident, klasse };
  }
  const { anker, ident, klasse } = erg._notIndex;
  const hinaus = new Set(["master", "mitarbeiter", "teamleiter", "verwaltung", "einsatzleiter", "chefin", "statistiker", "unterkunft", "kraftstoff", "fuhrpark", "material", "lohn"]);
  const raus = [];
  for (const w of String(ankerId).split("-").filter((x) => x.length >= 4 && !hinaus.has(x))) {
    const klein = w.toLowerCase();
    let gefunden = null;
    for (const [a, o] of anker) if (a.toLowerCase().includes(klein)) { gefunden = { art: "anker", wert: a, ...o }; break; }
    if (!gefunden) for (const [id, l] of ident) if (l.length <= 3 && id.toLowerCase().includes(klein)) { gefunden = { art: "bezeichner", wert: id, ...l[0] }; break; }
    if (!gefunden) for (const [k, o] of klasse) if (k.toLowerCase() === klein) { gefunden = { art: "klasse", wert: k, ...o }; break; }
    if (gefunden && !raus.some((x) => x.datei === gefunden.datei && x.zeile === gefunden.zeile)) raus.push(gefunden);
    if (raus.length >= 3) break;
  }
  return raus.sort((a, b) => cmp(a.art, b.art) || cmp(a.datei, b.datei) || a.zeile - b.zeile);
}

/** LA CLASSE D'UNE FONCTION DONT UN CÔTÉ EST VIDE (porte B de la phase B).
 *
 *  Trois issues, et trois seulement, demandées par le mandat du LAUF 4 : la
 *  fonction reçoit son lien, ou son geste au Drehbuch, ou une ligne motivée
 *  dans `EXCLUSIONS-PHASE-B.md` que Wilfrid signe. Pour trancher il faut une
 *  preuve et non une impression, et la preuve est la même pour toutes :
 *
 *   · `pousse` — les portes d'écriture que ses unités poussent. VIDE veut dire
 *     que la fonction n'écrit rien : un aval ne peut pas exister, et l'exiger
 *     serait exiger qu'une fonction de lecture écrive. Exclusion FONDÉE.
 *     NON VIDE avec un aval vide serait un TROU de mon relevé, puisque les 513
 *     portes du registre portent toutes au moins un lien : la classe le dit
 *     alors, et c'est à instruire chez moi, jamais à exclure.
 *   · `lit` — les faits que ses unités lisent. VIDE : la fonction reçoit tout
 *     en argument (une présentation) ; un amont ne peut pas exister chez elle,
 *     il existe chez son appelant. Exclusion FONDÉE, et le nom de l'appelant
 *     est le geste à écrire, pas un lien à inventer.
 *   · `litDehors` — ceux de ces faits qu'une porte d'un AUTRE module écrit.
 *     VIDE avec `lit` non vide : elle ne lit que son propre module, donc aucun
 *     lien entre modules n'y entre, et la transversalité ne se mesure pas sur
 *     elle. Exclusion FONDÉE. NON VIDE avec un amont vide : le lien EXISTE et
 *     ma remontée ne le rattache pas, la lecture relevée tombant dans une
 *     autre unité (un hook, dont l'objet arrive par une prop). À INSTRUIRE
 *     chez moi : c'est la seule famille qui reste ouverte, et elle est nommée.
 *
 *  Rien n'est tranché par cette fonction : elle range et elle prouve. La
 *  signature de Wilfrid porte sur la liste, pas sur le classement. */
/** LA SIGNATURE DE WILFRID, PORTÉE PAR LA SOURCE ET NON PAR LE DOCUMENT.
 *
 *  La liste des exclusions se refait à l'identique par
 *  `--porte-b --exclusions`. Une signature écrite DANS ce fichier serait donc
 *  effacée à la première course, et personne ne saurait, en relisant le
 *  document, si elle a été donnée puis perdue ou jamais donnée. Elle vit ici,
 *  avec son jour, ses mots et le nombre de lignes qu'elle a lues — même patron
 *  que les radiations signées (`RAYES_SIGNES`) : la décision vit dans la
 *  source, le mécanisme l'applique, et le document la porte.
 *
 *  LA GARDE : `lignesSignees`. Une signature ne couvre que la liste qu'elle a
 *  lue. Si la mesure rend un autre nombre de lignes — une classe qui bouge, une
 *  fonction qui entre ou sort — la signature est PÉRIMÉE, le document le dit en
 *  tête de son bloc, et il faut la redemander. Elle n'arrête aucun code de
 *  sortie : `--porte-b` rend 0 dès qu'aucune fonction n'est ouverte, parce
 *  qu'un code de sortie qui dépendrait d'une main humaine serait un rouge que
 *  personne ne peut corriger.
 *
 *  À null, la liste est simplement « à signer », et le document le dit.
 *
 *  15.10.2026, SECONDE SIGNATURE, ET LE CHIFFRE QU'ELLE CORRIGE. La première
 *  couvrait 590 lignes ; la mesure en rendait une de plus, donc la garde
 *  ci-dessus l'avait périmée, et c'est elle qui a fait redemander la
 *  signature. Wilfrid l'a redonnée. Le document de passation annonçait
 *  « 590 → 597 lignes » : ce 597 était un chiffre RELAYÉ et jamais remesuré.
 *  La mesure du jour sur la tête du socle (train 88, b450252e0) rend
 *  371 fonctions à un côté vide sur 765, par classe 4 + 273 + 314, hors
 *  classe 0, OUVERT 0 — donc **591 lignes**, et l'écart avec la signature
 *  précédente était d'UNE ligne, pas de sept. Un chiffre relayé n'est pas un
 *  chiffre publié. */
export const SIGNATURE_PHASE_B = {
  qui: "Wilfrid",
  jour: "2026-10-15",
  mots: "je resigne  pour la phase B",
  canal: "à la fenêtre de coordination du LAUF 4 (Claude Code), sur la liste remesurée le 15.10.2026 : 591 lignes, porte B OUVERT 0",
  lignesSignees: 591,
  // LE CHAMP EST POSÉ, ET IL EST VIDE — C'EST LA BORNE DU POSEUR, ET ELLE EST
  // JUSTE : « le mécanisme peut entrer au train, la valeur non. » Une empreinte
  // écrite ici par une fenêtre ferait entrer une attestation par la porte de la
  // forme. Vide, le champ ne dit rien, et il MONTRE À WILFRID OÙ SA SIGNATURE
  // SE POSERA. Ce `""` n'est pas de lui : il n'est de personne.
  //
  // `verdictSignature` traite `""` exactement comme un champ ABSENT — c'est
  // mesuré, pas supposé : le témoin ⑮ éprouve six formes fausses, dont la chaîne
  // vide, et les cinq rendent `sans-empreinte`. Donc poser le champ vide ne
  // change aucun verdict ; il rend la forme visible, et c'est tout ce qu'il fait.
  empreinteSignee: "",
  // PAS D'EMPREINTE, ET C'EST UN FAIT, PAS UN OUBLI. La seconde signature a été
  // donnée sur un COMPTE remesuré, pas sur une empreinte : son `canal` le dit.
  // Or un compte ne distingue pas 591 lignes de 591 AUTRES lignes — c'est ce que
  // l'épreuve du 15.10 a montré sur la première signature. Donc le champ reste
  // ABSENT, et `verdictSignature` rend l'état `sans-empreinte` : périmée, à
  // redemander sous la forme avec empreinte, SANS accuser personne.
  //
  // CE QUE LA FUSION DU 15.10 A FAILLI FAIRE ICI. L'autre côté portait
  // `empreinteSignee` avec la valeur de la liste à 590 lignes. Reportée à côté du
  // compte 591, elle donne : empreinte DONNÉE, empreinte DIFFÉRENTE, et le compte
  // qui CONCORDE avec la mesure — c'est-à-dire exactement `liste-substituee`,
  // le seul état qui ACCUSE. Mon instrument aurait accusé Wilfrid d'avoir
  // substitué la liste qu'il venait de signer. R30 existe contre cette faute, et
  // une résolution de conflit la recréait. `empreinteSignee` est une FORME, pas
  // une valeur reportable : la valeur naît du même geste que la signature.
};

/** LA PROSE DE LA LISTE À SIGNER (porte B de la phase B).
 *
 *  Le mandat du LAUF 4 donne trois issues à une fonction dont un côté est
 *  vide : son lien, son geste au Drehbuch, ou une ligne motivée ici, que
 *  Wilfrid signe. Ce texte porte la troisième. Il est ÉCRIT PAR LA MESURE :
 *  chaque ligne nomme sa fonction, son côté, sa classe et la preuve qu'on peut
 *  aller voir. Aucune ligne ne se tape à la main, et le document se refait à
 *  l'identique par `node scripts/v10/lauf4/liens.mjs --porte-b --exclusions`.
 *
 *  Ce qu'il ne contient pas : une fonction classée `trou-du-releve`. Celle-là
 *  n'est pas à exclure, elle est à corriger chez moi, et la porte B n'est à
 *  zéro ouvert que lorsqu'il n'en reste aucune. */
/** L'EMPREINTE DE LA LISTE SIGNÉE, et pourquoi un COMPTE ne suffisait pas.
 *
 *  Éprouvé le 15.10.2026 dans un worktree jetable, à la demande de la
 *  coordination (« prouve-le dans les deux sens ») : j'avais écrit que la garde
 *  du compte de lignes attraperait un changement du producteur du champ
 *  `szenario`. **ELLE NE MORD PAS.** Une clef renommée sans que le nombre
 *  change — `BE|einsatzleiter|einsatzleiter-cockpit-accueil` devenue
 *  `…-EPREUVE` — laissait `--porte-b` rendre 0 et imprimer « liste signée par
 *  Wilfrid » : la signature couvrait une liste qui avait changé, et rien ne le
 *  disait. Un compte ne distingue pas 590 lignes de 590 AUTRES lignes.
 *
 *  La garde porte donc sur une EMPREINTE des clefs et de leurs classes, triées.
 *  Tout renommage, toute entrée, toute sortie, tout reclassement la fait
 *  mordre. Le compte reste à côté, parce qu'il dit à l'humain CE QUI a bougé
 *  là où l'empreinte dit seulement QUE quelque chose a bougé. */
export function empreinteDesExclusions(r) {
  const lignes = [];
  for (const [nom, f] of Object.entries(r.fonctions).sort((a, c) => cmp(a[0], c[0])))
    for (const e of f.porteB || []) lignes.push(nom + "\u0000" + e.cote + "\u0000" + e.classe);
  return { lignes: lignes.length, empreinte: createHash("sha256").update(lignes.sort().join("\n")).digest("hex").slice(0, 16) };
}

/** LE VERDICT DE LA SIGNATURE, EN UN SEUL ENDROIT — et R30, la faute que ma
 *  garde commettait sur un innocent.
 *
 *  15.10.2026, demande de la coordination, et elle a raison. Ma garde n'avait
 *  que DEUX issues : « concorde » ou « PÉRIMÉE … MÊME NOMBRE, AUTRE LISTE ».
 *  Or une signature de l'ANCIENNE FORME — donnée avant que j'ajoute l'empreinte
 *  — ne PORTE PAS d'empreinte. Comparée à la mesure, elle tombait donc dans la
 *  branche de l'accusation : ma garde disait « liste substituée » devant une
 *  vraie signature de Wilfrid, pour la seule raison qu'elle était plus ancienne
 *  que mon instrument. **UNE GARDE QUI ACCUSE UN INNOCENT PERD SON AUTORITÉ LE
 *  JOUR OÙ ELLE ATTRAPERA UN COUPABLE.**
 *
 *  Et c'est ENCORE la même famille que je nomme depuis ce matin : deux
 *  prédicats voisins lus l'un pour l'autre. **« empreinte NON DONNÉE » n'est
 *  pas « empreinte DIFFÉRENTE »** — l'une dit « je ne peux pas vérifier »,
 *  l'autre dit « ce n'est pas la liste signée ». Les confondre, c'est répondre
 *  à une question qu'on ne s'est pas posée.
 *
 *  CINQ ÉTATS, et un seul est une accusation :
 *   · `a-signer`          — aucune signature en source ;
 *   · `signee`            — compte ET empreinte concordent : la seule issue verte ;
 *   · `sans-empreinte`    — ancienne forme : PÉRIMÉE, à redemander sous la forme
 *                           actuelle, et DIT POURQUOI. Même quand le compte
 *                           concorde, parce qu'un compte ne prouve rien (c'est
 *                           la mesure du 15.10) ;
 *   · `liste-changee`     — empreinte donnée et différente, ET le compte a bougé :
 *                           la liste a changé, ce qui s'explique sans malice ;
 *   · `liste-substituee`  — empreinte donnée et différente, MÊME COMPTE : la
 *                           seule vraie accusation de substitution, celle que
 *                           mon épreuve en arbre jetable a fabriquée.
 *
 *  Un seul calcul pour les deux lecteurs (la ligne de `--porte-b` et le bloc du
 *  document) : deux fabriques sur le même fait finissent par diverger.
 *  La signature se passe en argument (par défaut celle de la source) pour que
 *  les cinq états soient ÉPROUVABLES au banc : une garde à cinq issues dont
 *  une seule accuse doit se prouver sur les cinq, pas sur celle du jour.
 */
export function verdictSignature(r, lignesMesurees = null, signature = SIGNATURE_PHASE_B) {
  const sig = signature;
  const emp = empreinteDesExclusions(r);
  const lignes = lignesMesurees === null ? emp.lignes : lignesMesurees;
  if (!sig) return { etat: "a-signer", emp, lignes, sig: null };
  const memeCompte = sig.lignesSignees === lignes;
  const empreinteDonnee = typeof sig.empreinteSignee === "string" && /^[0-9a-f]{16}$/.test(sig.empreinteSignee);
  const memeEmpreinte = empreinteDonnee && sig.empreinteSignee === emp.empreinte;
  if (memeCompte && memeEmpreinte) return { etat: "signee", emp, lignes, sig, memeCompte, empreinteDonnee };
  if (!empreinteDonnee) return { etat: "sans-empreinte", emp, lignes, sig, memeCompte, empreinteDonnee };
  if (memeCompte) return { etat: "liste-substituee", emp, lignes, sig, memeCompte, empreinteDonnee };
  return { etat: "liste-changee", emp, lignes, sig, memeCompte, empreinteDonnee };
}

/** La même phrase pour les deux lecteurs, courte pour la ligne d'une course. */
export function signatureKurz(v) {
  const { sig, emp, lignes } = v;
  if (v.etat === "a-signer") return "à signer";
  if (v.etat === "signee") return `signée par ${sig.qui} le ${sig.jour} (empreinte ${emp.empreinte})`;
  if (v.etat === "sans-empreinte")
    return `SIGNATURE À REDEMANDER SOUS LA FORME ACTUELLE (${sig.qui}, ${sig.jour}, ${sig.lignesSignees} lignes`
      + ` — ANCIENNE FORME, SANS EMPREINTE : rien ne prouve que c'est cette liste${memeOuPas(v)}`
      + ` ; mesuré ${lignes} lignes empreinte ${emp.empreinte}). CE N'EST PAS UNE SUBSTITUTION.`;
  if (v.etat === "liste-substituee")
    return `LISTE SUBSTITUÉE (signée ${sig.lignesSignees} lignes empreinte ${sig.empreinteSignee} ;`
      + ` mesuré ${lignes} lignes empreinte ${emp.empreinte} — MÊME NOMBRE, AUTRE LISTE)`;
  return `SIGNATURE PÉRIMÉE (signée ${sig.lignesSignees} lignes empreinte ${sig.empreinteSignee} ;`
    + ` mesuré ${lignes} lignes empreinte ${emp.empreinte} — le nombre de lignes a changé)`;
}

const memeOuPas = (v) => (v.memeCompte ? ", et le compte concorde, ce qui ne prouve rien" : ", et le compte a changé");

export function exclusionsAlsText(r) {
  const b = r.summe.porteB;
  const parClasse = new Map();
  for (const [nom, f] of Object.entries(r.fonctions).sort((a, c) => cmp(a[0], c[0])))
    for (const e of f.porteB || []) {
      if (!parClasse.has(e.classe)) parClasse.set(e.classe, []);
      parClasse.get(e.classe).push({ nom, ...e });
    }
  const EN_TETE = {
    "exclusion-lecture-seule": {
      titre: "Classe 1 · AVAL VIDE PARCE QUE LA FONCTION N'ÉCRIT RIEN",
      regle: "Ses unités ne poussent AUCUNE des portes d'écriture du registre. Une fonction qui ne pose rien ne peut pas être relue ailleurs : exiger un aval d'elle serait exiger qu'une lecture écrive. La preuve est l'ensemble VIDE des portes poussées, et il se vérifie porte par porte sur les 513 du registre.",
    },
    "exclusion-presentation": {
      titre: "Classe 2 · AMONT VIDE PARCE QUE LA FONCTION NE LIT AUCUN FAIT",
      regle: "Ses unités ne lisent aucun fait du magasin : la fonction reçoit ses données en argument (une présentation, une vue qui consomme une prop). Son amont existe, mais chez son APPELANT, et c'est là qu'un geste le joue — l'inscrire ici serait inventer un lien que le code ne porte pas. Quand ses unités touchent un fait pour le RÉÉCRIRE, la ligne le dit : lire pour réécrire n'est pas lire, et c'est la garde même du relevé.",
    },
    "exclusion-intra-module": {
      titre: "Classe 3 · AMONT VIDE PARCE QUE TOUT CE QU'ELLE LIT VIENT DE SON PROPRE MODULE",
      regle: "Ses unités lisent des faits, mais tous écrits dans son module, ou par aucune porte. Le lien est l'unité de mesure de la transversalité (concept, §3 bis) et un lien va d'un module à un AUTRE : il n'en entre donc aucun chez elle. Ce n'est pas un trou, c'est une fonction qui ne traverse rien.",
    },
    "trou-du-releve": {
      titre: "NON EXCLU · À CORRIGER CHEZ K1",
      regle: "Le lien EXISTE et le relevé ne le rattache pas. Ces lignes ne se signent pas : elles se corrigent. Si cette section n'est pas vide, la porte B n'est pas à zéro ouvert.",
    },
  };
  const L = [];
  L.push("# LAUF 4 · PHASE B · LES EXCLUSIONS, À SIGNER PAR WILFRID");
  L.push("");
  L.push("> **Ce document est écrit par la mesure, jamais à la main.**  ");
  L.push("> `node scripts/v10/lauf4/liens.mjs --porte-b --exclusions` le refait à l'identique.  ");
  // La date de la maison, et non celle du fuseau de la machine : une liste
  // signée porte le jour où elle a été mesurée à Buchholz, pas à Greenwich.
  const jour = new Intl.DateTimeFormat("fr-CA", { timeZone: "Europe/Berlin" }).format(new Date());
  L.push("> Lot K1 (les liens), branche `l4c-k1`. Relevé du " + jour + " (Europe/Berlin).");
  L.push("");
  L.push("## Ce qu'on te demande de signer, et pourquoi");
  L.push("");
  L.push("La porte de sortie de la phase B exige « zéro fonction sans ses liens d'amont et d'aval »");
  L.push("(concept, §8). Sur les " + r.summe.fonctions + " fonctions de la Seitenabdeckung, **"
    + b.fonctionsAUnCoteVide + " ont un côté vide** : " + r.summe.fonctionsSansAmont
    + " sans amont, " + r.summe.fonctionsSansAval + " sans aval.");
  L.push("");
  L.push("Un côté vide n'est pas un défaut en soi, et c'est tout l'objet de ce document. Une");
  L.push("fonction qui ne pousse aucune porte d'écriture ne PEUT pas avoir d'aval ; une fonction qui");
  L.push("ne lit aucun fait ne PEUT pas avoir d'amont. Ce qui distingue l'exclusion fondée du trou,");
  L.push("c'est la preuve, et chaque ligne ci-dessous porte la sienne, vérifiable dans le code.");
  L.push("");
  L.push("**Aucune fonction n'est hors classe** (" + b.horsClasse + "), et **aucune n'est un trou du"
    + " relevé** (" + (b.parClasse["trou-du-releve"] || 0) + ") : la porte B est donc à **"
    + b.ouvert + " ouvert**, et il ne reste que ta signature.");
  L.push("");
  L.push("| Classe | Lignes | Ce qu'elle dit |");
  L.push("|---|---|---|");
  for (const [k, v] of parClasse) L.push("| `" + k + "` | " + v.length + " | " + (EN_TETE[k] ? EN_TETE[k].titre.replace(/^[^·]*· /, "") : "") + " |");
  L.push("");
  L.push("Total des lignes : " + [...parClasse.values()].reduce((n, v) => n + v.length, 0)
    + " pour " + b.fonctionsAUnCoteVide + " fonctions — une fonction dont les DEUX côtés sont vides ("
    + r.summe.fonctionsSansRien + ") porte deux lignes, une par côté.");
  L.push("");
  L.push("## Ce que ta signature ne couvre pas");
  L.push("");
  L.push("Elle ne dit pas que ces fonctions ne seront pas jouées : chacune garde sa recette et son");
  L.push("geste au Drehbuch. Elle dit seulement que **la transversalité ne se mesure pas sur le côté");
  L.push("vide nommé**, parce que le code ne porte rien de ce côté-là. Le jour où le code en porte,");
  L.push("le relevé le voit et la ligne tombe d'elle-même : aucune de ces exclusions n'est figée.");
  L.push("");
  for (const [k, liste] of parClasse) {
    const t = EN_TETE[k] || { titre: k, regle: "" };
    L.push("---");
    L.push("");
    L.push("## " + t.titre + " — " + liste.length + " lignes");
    L.push("");
    L.push(t.regle);
    L.push("");
    L.push("| Fonction (Seitenabdeckung) | Côté | La preuve, mesurée |");
    L.push("|---|---|---|");
    for (const e of liste) {
      const p = e.preuve || {};
      const preuve = k === "exclusion-lecture-seule"
        ? "0 porte d'écriture poussée par ses " + (p.sites || 0) + " site(s)"
        : k === "exclusion-presentation"
          ? "0 fait lu par ses " + (p.sites || 0) + " site(s)"
            + (p.litPourReecrire ? " ; lu pour réécrire : " + p.litPourReecrire.join(" · ") : "")
          : k === "exclusion-intra-module"
            ? (p.lit || []).length + " fait(s) lu(s), tous de son module : " + (p.lit || []).join(" · ")
            : e.motif;
      // Le nom d'une fonction porte des barres verticales (`BE|material|…`),
      // qui coupent une cellule de tableau même dans un accent inverse : on
      // les échappe, sinon la liste à signer s'affiche en pièces.
      L.push("| `" + e.nom.replace(/\|/g, "\\|") + "` | " + e.cote + " | " + preuve.replace(/\|/g, "\\|") + (e.reserve ? " — " + e.reserve : "") + " |");
    }
    L.push("");
  }
  L.push("---");
  L.push("");
  L.push("## La signature");
  L.push("");
  const lignesMesurees = [...parClasse.values()].reduce((n, v) => n + v.length, 0);
  const sig = SIGNATURE_PHASE_B;
  const emp = empreinteDesExclusions(r);
  const verdict = verdictSignature(r, lignesMesurees);
  if (verdict.etat === "signee") {
    L.push("> **SIGNÉE.** Je, " + sig.qui + ", ai lu les " + lignesMesurees
      + " lignes ci-dessus et je les accepte comme exclusions de la phase B du LAUF 4.");
    L.push(">");
    L.push("> Date : " + sig.jour + " · Signature : **" + sig.qui + "**, mot pour mot : « "
      + sig.mots + " » (" + sig.canal + ").");
    L.push(">");
    L.push("> La signature vit dans `SIGNATURE_PHASE_B` (`scripts/v10/lauf4/liens.mjs`) et non");
    L.push("> dans ce fichier, qui se régénère : écrite ici, elle serait effacée à la première");
    L.push("> course. Elle ne couvre que **" + sig.lignesSignees + "** lignes : si la mesure en");
    L.push("> rend un autre nombre, ou une autre empreinte, ce bloc le dit et la signature est");
    L.push("> à redemander. Empreinte de la liste signée : `" + emp.empreinte + "`.");
  } else if (verdict.etat === "sans-empreinte") {
    // R30 — L'INNOCENT. Une signature donnée AVANT que la garde porte une
    // empreinte est une VRAIE signature : elle ne se traite pas en substitution.
    L.push("> **SIGNATURE DONNÉE, À REDEMANDER SOUS LA FORME ACTUELLE — ET CE N'EST PAS UNE");
    L.push("> SUBSTITUTION.** " + sig.qui + " a signé une liste de " + sig.lignesSignees
      + " lignes le " + sig.jour + (sig.mots ? ", mot pour mot : « " + sig.mots + " »" : "")
      + ". Mais cette signature est de l'**ancienne forme** : elle ne porte **aucune empreinte**,");
    L.push("> et un compte ne distingue pas " + sig.lignesSignees + " lignes de " + sig.lignesSignees
      + " AUTRES lignes (mesuré le 15.10.2026 en arbre jetable). "
      + (verdict.memeCompte
        ? "Le compte concorde ici — **et il ne prouve rien.**"
        : "Le compte a changé depuis : celle-ci porte " + lignesMesurees + " lignes.")
      + " Empreinte de la liste mesurée ici : `" + emp.empreinte + "`.");
    L.push(">");
    L.push("> **Ce qui manque n'est pas la décision de " + sig.qui + ", c'est la FORME de sa");
    L.push("> preuve.** À faire une seule fois : rejouer `--porte-b --exclusions` sur la tête");
    L.push("> posée, lui faire lire la liste imprimée, et porter DANS `SIGNATURE_PHASE_B`");
    L.push("> l'empreinte que cette course imprime. **Personne n'écrit une empreinte à sa");
    L.push("> place** : il signe une liste qu'il a lue.");
  } else if (verdict.etat === "liste-substituee") {
    L.push("> **LISTE SUBSTITUÉE — LA SIGNATURE NE COUVRE PAS CETTE LISTE.** " + sig.qui
      + " a signé " + sig.lignesSignees + " lignes le " + sig.jour + ", empreinte `"
      + sig.empreinteSignee + "` ; celle-ci en porte " + lignesMesurees + ", empreinte `"
      + emp.empreinte + "`. **LE NOMBRE EST LE MÊME ET LA LISTE A CHANGÉ** : c'est exactement");
    L.push("> le cas qu'un compte de lignes laissait passer. La signature est à redemander, et");
    L.push("> ce qui a bougé se lit au relevé, fonction par fonction.");
  } else if (sig) {
    L.push("> **SIGNATURE PÉRIMÉE — À REDEMANDER.** " + sig.qui + " a signé une liste de "
      + sig.lignesSignees + " lignes le " + sig.jour + ", empreinte `" + sig.empreinteSignee
      + "` ; celle-ci en porte " + lignesMesurees + ", empreinte `" + emp.empreinte
      + "`. Le nombre de lignes a changé. Une signature ne couvre que la liste qu'elle a lue.");
    L.push(">");
    L.push("> Ce qui a bougé depuis se lit au relevé, fonction par fonction. Tant que la");
    L.push("> signature n'est pas redonnée, la liste est **à signer** ; la porte B, elle, reste");
    L.push("> fermée tant qu'aucune fonction n'est ouverte.");
  } else {
    L.push("> Je, Wilfrid, ai lu les " + lignesMesurees
      + " lignes ci-dessus et je les accepte comme exclusions de la phase B du LAUF 4.");
    L.push(">");
    L.push("> Date : ............................   Signature : ............................");
  }
  L.push("");
  L.push("Si une seule ligne te paraît fausse, ne signe pas la liste : nomme la fonction, et elle");
  L.push("retourne au relevé. Une exclusion refusée n'est pas une exclusion à réécrire, c'est un lien");
  L.push("à trouver ou un geste à écrire.");
  L.push("");
  return L.join("\n");
}

export function classeB(f) {
  const ouvert = [];
  if (!f.aval) {
    if (f.pousse.length) ouvert.push({ cote: "aval", classe: "trou-du-releve",
      motif: `aval vide alors que ses unités poussent ${f.pousse.length} porte(s) d'écriture (${f.pousse.slice(0, 5).join(", ")}) : les 513 portes du registre portent toutes un lien, donc le lien existe et mon relevé ne le rattache pas`,
      preuve: { pousse: f.pousse } });
    else ouvert.push({ cote: "aval", classe: "exclusion-lecture-seule",
      motif: `aval vide parce que ses ${f.sites} site(s) ne poussent AUCUNE porte d'écriture : la fonction ne pose rien, donc rien d'elle ne peut être relu ailleurs. Exiger un aval serait exiger qu'une lecture écrive`,
      preuve: { pousse: [], sites: f.sites } });
  }
  if (!f.amont) {
    if (!f.lit.length) ouvert.push({ cote: "amont", classe: "exclusion-presentation",
      motif: `amont vide parce que ses ${f.sites} site(s) ne lisent AUCUN fait : la fonction reçoit ses données en argument. Son amont existe chez son appelant, et c'est là qu'un geste le joue`
        + (f.litPourReecrire.length ? ` — ses unités touchent bien ${f.litPourReecrire.length} fait(s), mais pour les RÉÉCRIRE (${f.litPourReecrire.slice(0, 3).join(", ")}), et lire pour réécrire n'est pas lire` : ""),
      preuve: { lit: [], sites: f.sites, ...(f.litPourReecrire.length ? { litPourReecrire: f.litPourReecrire } : {}) } });
    else if (!f.litDehors.length) ouvert.push({ cote: "amont", classe: "exclusion-intra-module",
      motif: `amont vide parce que les ${f.lit.length} fait(s) que ses unités lisent sont tous écrits dans son propre module, ou par aucune porte : aucun lien ENTRE MODULES n'y entre, et la transversalité ne se mesure pas sur elle`,
      preuve: { lit: f.lit } });
    else ouvert.push({ cote: "amont", classe: "trou-du-releve",
      motif: `amont vide alors que ses unités lisent ${f.litDehors.length} fait(s) écrit(s) hors de son module (${f.litDehors.slice(0, 5).join(", ")}) : le lien existe et ma remontée ne le rattache pas, la lecture relevée tombant dans une autre unité`,
      preuve: { litDehors: f.litDehors, lit: f.lit } });
  }
  if (f.parAncre) for (const e of ouvert) e.reserve = "sites retrouvés par les mots de son ancre : la fiche du 05.09 ne cite plus rien qui existe, donc la preuve ci-dessus vaut pour les unités retrouvées et non pour une fiche";
  return ouvert;
}

export function fonctionsVon(erg, deps) {
  const { liens } = erg;
  const schreiberVonFakt = new Map();
  for (const [porte, p] of Object.entries(erg.portes)) for (const f of p.fakten) {
    if (!schreiberVonFakt.has(f)) schreiberVonFakt.set(f, []);
    schreiberVonFakt.get(f).push(porte);
  }
  const abdeckung = JSON.parse(readFileSync(join(deps.racine, "src/diagnose/seiten-abdeckung.json"), "utf8"));
  const orte = deps.funktionsOrte;
  // les sites d'appel de chaque porte écrivain d'un lien
  const ruferVon = new Map();
  for (const l of liens) if (!ruferVon.has(l.ecrivain.porte))
    ruferVon.set(l.ecrivain.porte, deps.karte.referenzenAuf(l.ecrivain.datei, l.ecrivain.porte));
  const torNamen = new Set(erg.tore.map((t) => t.porte));
  const expose = hookPorten(erg.q, erg.tore);
  const raus = {};
  for (const z of abdeckung.zeilen) {
    // UNE LIGNE SANS IDENTIFIANT N'EST PAS UNE FONCTION. Le Seitenabdeckung du
    // train 8 porte deux lignes dont le `szenario` est la chaîne vide
    // (src/diagnose/seiten-abdeckung.json:505 et :506, ancres be-r1 et be-r2,
    // source « schirme-nach-abbildung »). Les prendre fabriquait une entrée de
    // clef vide, où les deux lignes se fondaient : un lot n'aurait jamais pu
    // nommer cette fonction, ni la jouer. On les écarte et on les rend dans
    // `quellen.seitenAbdeckung.lignesSansId`, pour que leur producteur les
    // voie, puisque ce fichier n'est pas le mien.
    if (!z.szenario) continue;
    let o = orte.get(z.szenario) || { orte: [], motif: "fonction absente de l'ancrage" };
    if (!o.orte.length) {
      const not = notOrte(erg, z.anker);
      if (not.length) o = { ...o, orte: not, notOrte: true };
    }
    const bereiche = [];
    for (const s of o.orte) {
      // une porte se lit par son nom ; une clef citée n'est pas un lieu du code ;
      // les primitives de stockage ne sont l'écran de personne
      if (s.art === "porte" || s.art === "schluessel" || s.datei === "src/lib/storage.js") continue;
      // un fichier cité vaut l'écran entier s'il est un composant de module ; App.jsx n'est l'écran de personne
      if (s.art === "datei") {
        const n = (erg.q.get(s.datei) || { zeilen: [] }).zeilen.length;
        if (/^src\/modules\/[^/]+\/components\//.test(s.datei) && n <= 3000) bereiche.push({ datei: s.datei, von: 1, bis: n });
        continue;
      }
      let e = deps.karte.einheitAn(s.datei, s.zeile);
      let datei = s.datei;
      // un site qui tombe sur un import paresseux (`const X = faul(() => import(…))`)
      // désigne le composant importé, pas la ligne de l'import
      if (e && e.name && e.bis - e.von <= 2) {
        const echt = erg.R.komponentenOrt(s.datei, e.name);
        if (echt && echt.datei !== s.datei) { datei = echt.datei; e = echt; }
      }
      const ev = e && (e.methodeVon || e.von), eb = e && (e.methodeBis || e.bis);
      if (e && eb - ev <= 600) bereiche.push({ datei, von: ev, bis: eb });
      else bereiche.push({ datei, von: Math.max(1, s.zeile - 40), bis: s.zeile + 40 });
    }
    const drin = (datei, zeile) => bereiche.some((b) => b.datei === datei && zeile >= b.von && zeile <= b.bis);
    const zitiert = new Set(o.orte.filter((s) => s.art === "porte" && torNamen.has(s.wert)).map((s) => s.wert));
    // les portes que les unités de la fonction appellent sous le nom qu'un hook leur donne
    const ueberHook = new Set();
    for (const b of bereiche) {
      const d = erg.q.get(b.datei);
      if (!d) continue;
      for (let z = b.von; z <= b.bis && z <= d.nz.length; z++)
        for (const m of String(d.nz[z - 1] || "").matchAll(/\.\s*([A-Za-z_$][\w$]*)\s*\(/g)) {
          const kand = expose.get(m[1]);
          if (!kand) continue;
          // un nom qui mène à plusieurs portes se départage par le fichier du hook,
          // importé par celui qui appelle, ou par le module de la porte
          const genau = kand.length === 1 ? kand
            : kand.filter((x) => [...(erg.sch.importe.get(b.datei) || new Map()).values()].some((i) => aufloesen(erg.q, b.datei, i.quelle) === x.datei)
              || modulVon(x.datei) === modulVon(b.datei));
          for (const x of genau) ueberHook.add(x.porte);
        }
    }
    const aval = [], amont = [];
    for (const l of liens) {
      if (zitiert.has(l.ecrivain.porte) || ueberHook.has(l.ecrivain.porte)
        || (ruferVon.get(l.ecrivain.porte) || []).some((r) => drin(r.datei, r.zeile))) aval.push(l.id);
      if (l.lecteurs.some((x) => drin(x.datei, x.zeile) || (x.via || []).some((v) => zitiert.has(v)))) amont.push(l.id);
    }
    // DERNIER RECOURS : LA CLEF CITÉE EST UN FAIT, PAS UN LIEU. Une fiche qui ne
    // nomme qu'une clef (« state:conf2 ») désigne le fait que son geste touche ;
    // son ancrage en ligne tombe sur la première utilisation venue et ne vaut
    // rien, mais le fait, lui, est sûr. On rattache alors les liens de ce fait :
    // en aval si le profil de la fonction est l'un de ceux qui poussent la porte
    // (elle écrit), en amont sinon (elle lit ce qu'un autre écrit).
    const zitierteFakten = [...new Set(o.orte.filter((x) => x.art === "schluessel").map((x) => "kv:" + x.wert))];
    let durchFakt = null;
    if (zitierteFakten.length && (!aval.length || !amont.length)) {
      const profil = PROFIL_NAME(z.profil);
      const treffer = liens.filter((l) => zitierteFakten.some((f) => schluesselTreffen(l.fait.replace(/^kv:/, ""), f.replace(/^kv:/, "")) && l.fait.startsWith("kv:")));
      const schreibt = treffer.filter((l) => l.ecrivain.profile.includes(profil));
      const liest = treffer.filter((l) => !l.ecrivain.profile.includes(profil));
      if (!aval.length && schreibt.length) { for (const l of schreibt) aval.push(l.id); durchFakt = { seite: "aval", fakten: zitierteFakten, liens: schreibt.length }; }
      if (!amont.length && liest.length) { for (const l of liest) amont.push(l.id); durchFakt = { ...(durchFakt || {}), seiteAmont: "amont", fakten: zitierteFakten, liensAmont: liest.length }; }
    }
    // ------------------------------------------------------------
    //  LA PORTE B : CE QUE CETTE FONCTION POUSSE, ET CE QU'ELLE LIT.
    //  « Zéro fonction sans ses liens d'amont et d'aval » (phase B du concept,
    //  §8). Un côté vide n'est pas un défaut en soi : une fonction qui ne
    //  pousse AUCUNE porte d'écriture ne peut pas avoir d'aval, et une
    //  fonction qui ne lit AUCUN fait ne peut pas avoir d'amont. Ce qui
    //  distingue l'exclusion fondée du trou, c'est la PREUVE, et la voici,
    //  rendue avec l'entrée au lieu d'être laissée à une phrase : les portes
    //  d'écriture que ses unités poussent, et les faits que ses unités lisent
    //  avec le module qui les écrit. `portes.avecLien` valant 513 sur 513, un
    //  aval vide avec une porte poussée serait un trou de mon relevé et non
    //  une exclusion — c'est exactement ce que la classe le dit.
    // ------------------------------------------------------------
    const pousse = Object.keys(erg.portes).filter((porte) => zitiert.has(porte) || ueberHook.has(porte)
      || (ruferVon.get(porte) || []).some((r) => drin(r.datei, r.zeile))).sort(cmp);
    const lit = new Map();                    // « art:valeur » → { modul, lieu } de la première unité qui lit
    const litPourReecrire = new Map();        // les mêmes, écartées, avec leur lieu
    for (const b of bereiche) for (let z = b.von; z <= b.bis; z++)
      for (const si of (erg.R.siteAn.get(b.datei + ":" + z) || []))
        if (si.modus === "liest") for (const w of si.werte) {
          const fakt = si.art + ":" + w;
          // LIRE POUR RÉÉCRIRE N'EST PAS LIRE — la même garde qu'au relevé
          // (`leserVon`, ligne 947), et appelée par le même code. Sans elle,
          // six fonctions paraissaient privées d'un amont qui existe : quatre
          // lisaient `kv:state:eventlog` à l'intérieur de `logEreignis`
          // (src/lib/verlauf.js:313), qui relit le journal pour y ajouter sa
          // ligne, et deux lisaient `kv:state:durchfuehrung` à
          // src/legacy/App.jsx:9399, où la ligne suivante le réécrit
          // (réindexation après la suppression d'une rangée). Un classement
          // qui ne tiendrait pas cette garde fabriquerait six trous là où le
          // relevé, lui, n'en voit aucun : l'écart aurait été dans mon
          // classement, pas dans le code.
          const e = erg.R.karte.einheitAn(b.datei, z);
          if (e && e.name && e.name !== "<module>" && erg.R.schreibtIn(b.datei, e, fakt, faktArt(fakt) === "journal")) {
            if (!litPourReecrire.has(fakt)) litPourReecrire.set(fakt, b.datei + ":" + z);
            continue;
          }
          if (!lit.has(fakt)) lit.set(fakt, { modul: modulVon(b.datei), lieu: b.datei + ":" + z });
        }
    // LE LIEU DE LA LECTURE EST RENDU AVEC LE FAIT, et non résumé en un
    // module : une exclusion se signe sur une preuve qu'on peut aller voir,
    // et c'est ce lieu qui dit si la lecture est la vague de chargement du
    // monolithe, une lecture pour réécrire, ou une vraie lecture d'écran.
    const litDehors = [...lit].filter(([f, v]) => (schreiberVonFakt.get(f) || []).some((porte) => erg.portes[porte].modul !== v.modul))
      .map(([f, v]) => f + " @ " + v.lieu).sort(cmp);
    const eintrag = { amont: amont.sort(cmp), aval: aval.sort(cmp), orte: o.orte.length, ...(durchFakt ? { parFaitCite: durchFakt } : {}) };
    if (!aval.length || !amont.length) eintrag.porteB = classeB({
      aval: aval.length, amont: amont.length, pousse, lit: [...lit.keys()].sort(cmp), litDehors,
      litPourReecrire: [...litPourReecrire].map(([f, l]) => f + " @ " + l).sort(cmp),
      sites: o.orte.length, parAncre: !!o.notOrte,
    });
    const motive = [];
    if (!o.orte.length) motive.push("aucun site dans le code d'aujourd'hui : " + (o.motif || "sans motif"));
    else if (o.notOrte) motive.push("sites retrouvés par les mots de son ancre, sa fiche du 05.09 ne citant plus rien qui existe (" + o.motif + ")");
    else {
      if (!aval.length) motive.push("aval vide : ses " + o.orte.length + " site(s) n'appellent aucune porte d'écriture dont le fait est lu dans un autre module");
      if (!amont.length) {
        // le vide se distingue de l'oubli : ses unités lisent-elles un fait, et de qui ?
        const gelesen = new Map();
        for (const b of bereiche) for (let z = b.von; z <= b.bis; z++)
          for (const si of (erg.R.siteAn.get(b.datei + ":" + z) || []))
            if (si.modus === "liest") for (const w of si.werte) gelesen.set(si.art + ":" + w, modulVon(b.datei));
        const fremd = [...gelesen].filter(([f, mod]) => (schreiberVonFakt.get(f) || []).some((porte) => erg.portes[porte].modul !== mod));
        motive.push(!gelesen.size
          ? "amont vide : ses sites ne lisent aucun fait (une fonction de présentation, ou qui reçoit ses données en argument)"
          : fremd.length
            ? `amont vide : ses sites lisent ${gelesen.size} fait(s), dont ${fremd.length} écrit(s) hors de son module, mais la lecture relevée pour ces liens est dans une autre unité (un hook, le plus souvent, dont l'objet arrive par une prop)`
            : `amont vide : ses sites lisent ${gelesen.size} fait(s), tous écrits dans son module ou par aucune porte : aucun lien entre modules n'y entre`);
      }
    }
    if (motive.length) eintrag.motif = motive.join(" ; ");
    // la confrontation à la prose du registre (indice, pas source)
    const docAval = moduleImText(z.downstream), docAmont = moduleImText(z.upstream);
    const codeAval = [...new Set(aval.flatMap((id) => (erg.lienParId.get(id).lecteurs.map((x) => x.modul))))].sort();
    const codeAmont = [...new Set(amont.map((id) => erg.lienParId.get(id).ecrivain.modul))].sort();
    // le module de la fonction elle-même ne fait pas un lien ; la cloche et le
    // Verlauf se lisent par la nature du lien, pas par un module
    const eigene = new Set([...o.orte.map((x) => modulVon(x.datei)), ...aval.map((id) => erg.lienParId.get(id).ecrivain.modul)]);
    const artenAval = new Set(aval.map((id) => erg.lienParId.get(id).art));
    const artenAmont = new Set(amont.map((id) => erg.lienParId.get(id).art));
    const gedeckt = (m, codeMods, arten) => codeMods.includes(m) || eigene.has(m)
      || (m === "notifications" && arten.has("cloche")) || (m === "verlauf" && arten.has("journal"));
    eintrag.document = {
      aval: docAval, amont: docAmont,
      avalSansCode: docAval.filter((m) => !gedeckt(m, codeAval, artenAval)),
      amontSansCode: docAmont.filter((m) => !gedeckt(m, codeAmont, artenAmont)),
    };
    raus[z.szenario] = eintrag;
  }
  return raus;
}

// ------------------------------------------------------------
//  9. LA CONFRONTATION AUX CARTES DU TEST ULTIME (août 2026).
//     Clause 546 : une carte ne crée pas de lien. Chaque entrée est
//       · CONFIRMÉE quand un lien du code porte ses noms (le fait et un bout,
//         ou les deux bouts) : le lien prend la provenance « code et document » ;
//       · RAYÉE quand un nom qu'elle donne au fait ou à l'écrivain n'existe
//         plus dans src/ (preuve : zéro occurrence aujourd'hui) ;
//       · HORS DES LIENS sinon, avec son motif (un calcul sans fait écrit, un
//         fait qu'aucune porte n'écrit, un fait lu dans son seul module…).
// ------------------------------------------------------------

/** LE NOM NU D'UNE CITATION. `posix.basename` sur une valeur dont les `\` sont
 *  d'abord ramenés à `/`, et non `.split("/").pop()` : si la valeur portait un
 *  `\`, `.pop()` rendrait le CHEMIN ENTIER et la comparaison échouerait en
 *  silence. C'est la faute que quatre instruments de la maison ont payée les 14
 *  et 15.10 (`leser-anker-uebertragen.mjs:178`, `leser-anker.mjs:272` et `:284`,
 *  `prise-par-nom.mjs` chez CET). Ici la valeur vient d'un DOCUMENT écrit à la
 *  main : son séparateur n'est garanti par rien, donc on ne le suppose pas. */
const basis = (p) => posix.basename(String(p || "").replace(/\\/g, "/")).replace(/[#:].*$/, "");

export function dokumenteKonfrontieren(erg, deps) {
  const { liens, q, sites } = erg;
  const alles = [...q.values()].map((d) => d.text).join("\n");
  const vorkommen = new Map();
  const zaehle = (wort) => {
    if (!vorkommen.has(wort)) {
      const re = new RegExp("(^|[^\\w$])" + wort.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![\\w$])", "g");
      vorkommen.set(wort, (alles.match(re) || []).length);
    }
    return vorkommen.get(wort);
  };
  const dateiBasen = new Set([...q.keys()].map(basis));
  // L'EXISTENCE D'UN FICHIER CITÉ SE JUGE PAR SON CHEMIN, EN DEUX ÉTAGES QUI NE
  // SE CONFONDENT PAS (15.10.2026, après la faute de CET sur `prise-par-nom.mjs`).
  //   ① la citation porte un dossier → appariement EXACT par suffixe de chemin ;
  //   ② elle ne porte qu'un nom nu → PRÉSOMPTION par le nom, comptée à part et
  //      rendue sous ce mot, parce qu'une présomption ne se lit pas comme une
  //      mesure.
  // L'ancien jugement prenait le nom nu dans les DEUX cas : il déclarait vivant
  // `modules/disparu/repository.js` parce que trente modules portent un
  // `repository.js` — il jugeait sur l'ignorance qu'il venait de produire, la
  // faute même que la coordination a balayée dans dix instruments. La fonction
  // voisine `dateiPasst`, dix lignes plus bas, appariait DÉJÀ par suffixe et le
  // disait dans son commentaire : deux jugements voisins, deux règles.
  const dateiZaehler = { exact: 0, presume: 0, presumeModule: [], ambiguDansModule: [], cheminAbsent: [] };
  const dateiExistiert = (wert) => {
    const cit = String(wert || "").replace(/\\/g, "/").replace(/[#:].*$/, "")
      .replace(/^\.\//, "").replace(/^src\//, "");
    if (!cit) return false;
    if (cit.includes("/")) {
      // ÉTAGE 1 — l'appariement exact par suffixe de chemin.
      if ([...q.keys()].some((d) => d === "src/" + cit || d.endsWith("/" + cit))) { dateiZaehler.exact++; return true; }
      // ÉTAGE 2 — la présomption par le MODULE, et elle seule. Mesuré le 15.10 :
      // une carte cite `statistik/StatistikBereich.jsx` quand le fichier vit à
      // `src/modules/statistik/components/StatistikBereich.jsx`, un dossier de
      // plus. Le nom nu suffirait à le « trouver », mais il le trouverait aussi
      // dans n'importe quel autre module : la présomption se borne donc au
      // module que la citation nomme, et elle est rendue sous ce mot.
      const mod = cit.split("/")[0], nom = basis(cit);
      const dans = [...q.keys()].filter((d) => d.startsWith("src/modules/" + mod + "/") && basis(d) === nom);
      if (dans.length === 1) { dateiZaehler.presumeModule.push({ cite: cit, PRESUME: dans[0] }); return true; }
      if (dans.length > 1) { dateiZaehler.ambiguDansModule.push({ cite: cit, candidats: dans }); return false; }
      if (dateiBasen.has(nom)) dateiZaehler.cheminAbsent.push(cit);
      return false;
    }
    // un nom nu, sans dossier : aucune information de lieu n'a été jetée, il n'y
    // en avait pas. La présomption est entière et comptée comme telle.
    const ok = dateiBasen.has(cit);
    if (ok) dateiZaehler.presume++;
    return ok;
  };
  const torNamen = new Set(erg.tore.map((t) => t.porte));
  const expose = hookPorten(erg.q, erg.tore);
  const lebt = (t) => {
    if (t.art === "schluessel") { const k = t.basis || t.wert; return zaehle(k.replace(/\*.*$/, "")) > 0 || sites.some((s) => s.werte.some((w) => schluesselTreffen(w, k))); }
    if (t.art === "porte") return torNamen.has(t.wert) || zaehle(t.wert) > 0;
    if (t.art === "datei") return dateiExistiert(t.wert);
    if (t.art === "funktion" || t.art === "stammdaten" || t.art === "tabelle") return zaehle(t.wert) > 0;
    if (t.art === "ecran") return zaehle(String(t.wert).replace(/^ecran\./, "")) > 0;
    return true;
  };
  // ce que le document nomme, côté fait, côté écrivain, côté lecteur. Un fichier se
  // compare par son chemin (`repository.js` existe dans trente modules), une
  // méthode seule n'est prise que dans son fichier.
  const dateiPasst = (t, datei) => t.art === "datei" && (t.pfad === datei || datei.endsWith("/" + String(t.wert).replace(/^src\//, "")));
  const passt = (e, l) => {
    const alle = [...e.schreiber, ...e.leser, ...e.sonst];
    const [art, ...r] = l.fait.split(":"); const wert = r.join(":");
    const fakt = alle.some((t) => (t.art === "schluessel" && art === "kv" && schluesselTreffen(t.basis || t.wert, wert))
      || (t.art === "tabelle" && art === "tabelle" && t.wert === wert));
    const methode = l.ecrivain.porte.split(".")[1];
    const seite = e.schreiber.length ? e.schreiber : alle;
    const schreibDirekt = alle.some((t) => t.art === "porte" && t.wert === l.ecrivain.porte)
      || seite.some((t) => dateiPasst(t, l.ecrivain.datei) && t.fn === methode);
    // par délégation (métier seulement) : la porte appelée est nommée
    const schreibVia = (l.ecrivain.via || []).some((v) => { const name = String(v).split("@")[0]; return alle.some((t) => t.art === "porte" && t.wert === name); });
    const namen = new Set(alle.filter((t) => ["funktion", "ecran"].includes(t.art)).map((t) => t.wert));
    const les = l.lecteurs.some((x) => alle.some((t) => dateiPasst(t, x.datei) && (!t.fn || t.fn === (x.ecran || x.fonction)))
      || namen.has(x.ecran || x.fonction)
      || (x.via || []).some((v) => alle.some((t) => t.art === "porte" && t.wert === v)));
    // le journal et la cloche traversent toutes les portes : sans la porte nommée, rien n'est confirmé
    if (l.art !== "metier") return schreibDirekt && (fakt || les);
    const schreib = schreibDirekt || schreibVia;
    return (fakt && (schreib || les)) || (schreib && les);
  };
  const zaehler = { eintraege: 0, bestaetigt: 0, gestrichen: 0, ohneLien: 0, proDoc: {} };
  const rayes = [];
  const ohneLien = [];
  const belege = new Map();
  const schreiberVonFakt = new Map();
  for (const [porte, p] of Object.entries(erg.portes)) for (const f of p.fakten) {
    if (!schreiberVonFakt.has(f)) schreiberVonFakt.set(f, []);
    schreiberVonFakt.get(f).push(porte);
  }
  for (const e of deps.karten) {
    const alle = [...e.schreiber, ...e.leser, ...e.sonst];
    zaehler.eintraege++;
    const pd = zaehler.proDoc[e.doc] = zaehler.proDoc[e.doc] || { eintraege: 0, bestaetigt: 0, gestrichen: 0, ohneLien: 0 };
    pd.eintraege++;
    const docRel = "docs/TEST-ULTIME/" + e.doc + ".md";
    const treffer = liens.filter((l) => passt(e, l));
    if (treffer.length) {
      zaehler.bestaetigt++; pd.bestaetigt++;
      for (const l of treffer) {
        if (!belege.has(l.id)) belege.set(l.id, []);
        belege.get(l.id).push(docRel + ":" + e.zeile);
      }
      continue;
    }
    // une fonction n'est rayée que si l'entrée la situe dans un fichier (`fichier#fn`, ou un fichier
    // cité du même côté) : un nom de mesure (`prod.dokumentAblauf`) n'a jamais été du code
    const situiert = (t, seite) => t.art !== "funktion" || !!t.fn || seite.some((x) => x.art === "datei");
    const tot = [...e.schreiber.filter((t) => situiert(t, e.schreiber)), ...e.leser.filter((t) => situiert(t, e.leser)), ...e.sonst.filter((t) => situiert(t, e.sonst))]
      .filter((t) => ["schluessel", "porte", "funktion", "datei", "stammdaten", "tabelle"].includes(t.art) && !lebt(t));
    const totFakt = tot.filter((t) => t.art === "schluessel" || t.art === "tabelle" || t.art === "stammdaten");
    const totPorte = tot.filter((t) => t.art === "porte");
    const schreibNamen = e.schreiber.filter((t) => ["porte", "funktion"].includes(t.art) && situiert(t, e.schreiber));
    const schreiberTot = schreibNamen.length && schreibNamen.every((t) => !lebt(t));
    if (totFakt.length || totPorte.length || schreiberTot) {
      zaehler.gestrichen++; pd.gestrichen++;
      rayes.push({
        doc: docRel, zeile: e.zeile, art: e.art, titel: e.titel,
        provenance: "document seul (rayé)",
        preuve: [...new Set((totFakt.length || totPorte.length ? [...totFakt, ...totPorte] : schreibNamen).map((t) => `${t.art} « ${t.basis || t.wert} » : 0 occurrence dans src/ au ${deps.stand || "jour du relevé"}`))],
      });
      continue;
    }
    zaehler.ohneLien++; pd.ohneLien++;
    const schluessel = [...new Set(alle.filter((t) => t.art === "schluessel").map((t) => "kv:" + (t.basis || t.wert)))];
    let motif;
    if (!alle.some((t) => ["schluessel", "tabelle", "porte"].includes(t.art))) motif = "décrit un calcul, un écran ou un geste, sans fait écrit par une porte nommé";
    else if (schluessel.length && schluessel.every((k) => ![...schreiberVonFakt.keys()].some((f) => f.startsWith("kv:") && schluesselTreffen(f.slice(3), k.slice(3)))))
      motif = "le fait nommé (" + schluessel.join(", ") + ") n'est écrit par aucune porte d'écriture du Gate Sweep";
    else if (schluessel.length) motif = "le fait nommé est écrit par une porte, mais aucun lecteur hors de son module ne correspond aux noms de l'entrée";
    else motif = "les noms existent dans le code, sans former un fait écrit ici et lu ailleurs";
    ohneLien.push({ doc: docRel, zeile: e.zeile, titel: e.titel, motif });
  }
  for (const l of liens) if (belege.has(l.id)) { l.provenance = "code et document"; l.documents = [...new Set(belege.get(l.id))].sort(); }
  // le jugement des fichiers cités, rendu avec sa part de présomption : les
  // citations qui ne portent qu'un nom nu, et celles dont le CHEMIN n'existe
  // plus alors que le nom existe ailleurs — l'écart que l'ancien jugement
  // avalait en silence.
  zaehler.fichiersCites = {
    parCheminExact: dateiZaehler.exact,
    PRESUME_parModule: [...new Map(dateiZaehler.presumeModule.map((x) => [x.cite + " → " + x.PRESUME, x])).values()],
    PRESUME_parNomNu: dateiZaehler.presume,
    ambiguDansSonModule: dateiZaehler.ambiguDansModule,
    cheminAbsentNomPresent: [...new Set(dateiZaehler.cheminAbsent)].sort(),
    regle: "trois étages qui ne se confondent pas : ① suffixe de chemin exact ; ② PRÉSOMPTION bornée au module que la citation nomme, et seulement s'il n'y a qu'un candidat ; ③ nom nu sans dossier, présomption entière. Un chemin cité qui n'existe ni exactement ni dans son module ne vit pas, même si son nom existe ailleurs : c'est l'ignorance que l'ancien jugement produisait puis invoquait",
  };
  return { zaehler, rayes, ohneLien };
}

/** Le domaine du journal d'une écriture du journal : le `domaene: "x"` de
 *  l'appel à logEreignis par lequel elle passe (trois lignes au plus). */
Relevé.prototype.domaeneVon = function (f) {
  const glied = (f.via || []).find((v) => v.funktion && /#logEreignis$/.test(v.funktion));
  if (!glied) return null;
  const d = this.q.get(glied.datei);
  for (let z = glied.zeile - 1; z < Math.min(d.zeilen.length, glied.zeile + 3); z++) {
    const m = /domaene\s*:\s*["']([\w-]+)["']/.exec(d.zeilen[z] || "");
    if (m) return m[1];
  }
  return null;
};

/** Les destinataires d'une cloche posée par la porte : les `an: "dispo:<rôle>"`
 *  et `an: "ma:" + …` écrits dans son corps. Rend des noms de profils. */
Relevé.prototype.empfaengerVon = function (t) {
  const raus = new Set();
  // Le rôle calculé (`an: `dispo:${rolle}``) ne nomme pas un profil, mais il
  // nomme la FAMILLE : la cloche part à la Disposition et non au Mitarbeiter.
  // Garder toute la Disposition est encore une borne haute, mais elle écarte
  // les écrans du Mitarbeiter, ce que « aucun destinataire » ne faisait pas.
  const DISPO_TOUS = PROFIL_ORDNUNG.filter((x) => x !== "mitarbeiter");
  const lies = (txt) => {
    for (const m of String(txt).matchAll(/\ban\s*:\s*(?:["'`])(dispo|ma):([\w-]*)/g)) {
      if (m[1] === "ma") raus.add("mitarbeiter");
      else if (m[2]) raus.add(PROFIL_NAME(m[2]));
      else for (const p of DISPO_TOUS) raus.add(p);          // `dispo:${…}` : la famille, pas le rôle
    }
    // LA FORME ABRÉGÉE. Le code écrit le plus souvent `sende({ an, typ, … })`,
    // et `an` est une variable posée plus haut dans la même unité. Mesuré le
    // 13.10 sur le train 16 : des 294 liens de cloche sans destinataire, 46
    // portent une famille littérale que cette forme cachait, 40 en `dispo:` et
    // 6 en `ma:`. On résout donc `const an = …` avant de lire.
    if (/(^|[\s{,])an\s*(,|$)/m.test(String(txt))) {
      for (const m of String(txt).matchAll(/\b(?:const|let|var)\s+an\s*=\s*([^;\n]+)/g)) lies("an: " + m[1]);
    }
  };
  for (const z of t.korpus) {
    lies(z.txt);
    // l'avis composé par une fonction appelée (`melde(zuweisungStatusNotif(…))`) : un niveau
    for (const m of String(z.code || "").matchAll(FN_RUF)) {
      const ziel = this.funktionZiel(t.datei, m[1]);
      if (!ziel || !/Notif|Meldung|Glocke|notif|meldung/.test(ziel.name)) continue;
      const e = (this.karte.einheiten.get(ziel.datei) || []).find((u) => u.name === ziel.name);
      if (e) for (let i = e.von - 1; i < e.bis; i++) lies(this.q.get(ziel.datei).zeilen[i]);
    }
  }
  return profilSort([...raus]);
};

// ------------------------------------------------------------
//  10. LA CARTE DES ÉCRANS : quelles vues, et donc quels profils, atteignent une ligne du code.
//  Écrit pour ce lot par un sous-agent, relu et intégré ici tel quel, dans
//  sa propre portée (aucun nom n'en sort que ceux du `return`).
// ------------------------------------------------------------
const ECRANS = (() => {
  // ============================================================
  //  LAUF 4 · K1 : LA CARTE DES ÉCRANS.
  //
  //  Pour tout endroit du code (fichier + ligne) : quelles vues de l'app
  //  l'atteignent, et donc quels profils le voient.
  //
  //  Modèle (lu dans le code d'aujourd'hui, rien de recopié) :
  //   1. UNITÉS : les déclarations de premier niveau de chaque .js/.jsx de src/
  //      (hors __tests__) ; le reste du fichier est l'unité « <module> ». Les
  //      méthodes d'un objet de premier niveau (`const _roh = { liste() {…} }`)
  //      sont des sous-unités (nœuds `datei#objekt#methode`).
  //   2. RÉFÉRENCES : `<B`, `B(`, `B.`, `B` passé en valeur, vers une unité du
  //      même fichier ou un nom importé résolu (imports nommés, par défaut,
  //      renommés, `* as ns` → `ns.B`, ré-exports, `export *`, imports
  //      dynamiques `import("…")` sous leurs formes `faul(()=>import())`,
  //      `.then((m)=>m.B)`, `.then(({B})=>…)`, `const {B}=await import()`,
  //      `const m=await import()`, `(await import()).B`).
  //   3. RACINES : l'aiguillage des vues de la Disposition (`{view==="v"&&…}`,
  //      `{[…].includes(view)&&…}`) dans le composant de la Disposition, les
  //      onglets `{tab==="t"&&…}` du composant racine du Mitarbeiter (celui que
  //      App rend sous `screen==="ma"`), et src/main.jsx (le point d'entrée).
  //   4. PROPAGATION : une unité hérite des vues de toutes les unités qui la
  //      référencent (fermeture transitive, liste de travail, sans boucle).
  //   5. PROFILS : DISPO_ALLOW de src/lib/roles.js (chefin → gf), `ma:*` et
  //      `*ma` → mitarbeiter, `*dispo` → tous les profils de la Disposition.
  //
  //  Module sans effet de bord à l'import ; n'utilise que node:fs, node:path,
  //  node:url (et importe src/lib/roles.js en lecture, dans ecranKarte).
  // ============================================================

  const APP_DATEI = "src/legacy/App.jsx";
  const MAIN_DATEI = "src/main.jsx";
  const MODUL = "<module>";

  // ------------------------------------------------------------
  //  1. LE LECTEUR : le code « nu », même longueur, mêmes lignes.
  //  Commentaires, contenu des chaînes, texte brut des gabarits, corps des
  //  regex, texte JSX, noms d'attributs JSX et balises fermantes deviennent des
  //  espaces. Restent : le code, les noms des balises ouvrantes, les
  //  expressions `{…}` et `${…}`. On note pour chaque ligne si elle commence au
  //  niveau du module (pile vide, profondeur 0, hors commentaire et chaîne).
  //  Lecture caractère par caractère : une apostrophe dans un texte JSX
  //  (« l'été ») ne fausse pas le compte, contrairement à un découpage ligne
  //  à ligne.
  // ------------------------------------------------------------
  const C_CODE = 0, C_TMPL = 1, C_TAG = 2, C_KIDS = 3;
  const AUSDRUCK_NACH = new Set(["return", "typeof", "instanceof", "in", "of", "new", "delete", "void",
    "throw", "case", "do", "else", "yield", "await", "default", "extends"]);
  const idStart = (c) => (c >= 97 && c <= 122) || (c >= 65 && c <= 90) || c === 95 || c === 36 || c >= 0xC0;
  const idTeil = (c) => idStart(c) || (c >= 48 && c <= 57);
  const istBuchstabe = (c) => (c >= 97 && c <= 122) || (c >= 65 && c <= 90);

  function scanne(src, spur = null) {
    const L = src.length;
    const s = new Uint16Array(L);
    for (let k = 0; k < L; k++) s[k] = src.charCodeAt(k);
    const out = s.slice();
    const top = [1];
    const stack = [{ t: C_CODE, b: 0, cl: false, p: 0 }];
    let lex = false;
    const nl = () => {
      top.push(!lex && stack.length === 1 && stack[0].b === 0 ? 1 : 0);
      if (spur) spur.push(stack.map((x) => "CTGK"[x.t] + (x.t === C_CODE ? x.b : "")).join(" ") + (lex ? " lex" : ""));
    };
    const leer = (k) => { if (s[k] !== 10) out[k] = 32; };
    const fertig = () => { const t = stack[stack.length - 1]; if (t.t === C_CODE) t.p = 1; };
    let i = 0;
    while (i < L) {
      const c = s[i];
      if (c === 10) { nl(); i++; continue; }
      const ctx = stack[stack.length - 1];
      if (ctx.t === C_CODE) {
        if (c === 32 || c === 9 || c === 13 || c === 0xA0 || c === 0xFEFF) { i++; continue; }
        const n = i + 1 < L ? s[i + 1] : 0;
        if (c === 47) { // '/'
          if (n === 47) { while (i < L && s[i] !== 10) { leer(i); i++; } continue; }
          if (n === 42) {
            lex = true; leer(i); leer(i + 1); i += 2;
            while (i < L && !(s[i] === 42 && s[i + 1] === 47)) { if (s[i] === 10) nl(); else leer(i); i++; }
            if (i < L) { leer(i); leer(i + 1); i += 2; }
            lex = false; continue;
          }
          if (ctx.p === 0) { // regex
            i++; let klasse = false;
            while (i < L) {
              const r = s[i];
              if (r === 10) break;
              if (r === 92) { leer(i); if (i + 1 < L && s[i + 1] !== 10) leer(i + 1); i += 2; continue; }
              if (r === 91) klasse = true; else if (r === 93) klasse = false;
              else if (r === 47 && !klasse) { i++; break; }
              leer(i); i++;
            }
            while (i < L && idTeil(s[i])) i++;
            ctx.p = 1; continue;
          }
          ctx.p = 0; i++; continue;
        }
        if (c === 39 || c === 34) { // ' "
          i++; lex = true;
          while (i < L) {
            const r = s[i];
            if (r === 92) { leer(i); i++; if (i < L) { if (s[i] === 10) nl(); else leer(i); i++; } continue; }
            if (r === c) { i++; break; }
            if (r === 10) break;
            leer(i); i++;
          }
          lex = false; ctx.p = 1; continue;
        }
        if (c === 96) { stack.push({ t: C_TMPL }); i++; continue; }
        if (idStart(c)) {
          const a = i; i++;
          while (i < L && idTeil(s[i])) i++;
          ctx.p = AUSDRUCK_NACH.has(src.slice(a, i)) ? 0 : 1; continue;
        }
        if (c >= 48 && c <= 57) { i++; while (i < L && (idTeil(s[i]) || s[i] === 46)) i++; ctx.p = 1; continue; }
        if (c === 123 || c === 40 || c === 91) { ctx.b++; ctx.p = 0; i++; continue; }
        if (c === 125) {
          if (ctx.b === 0 && ctx.cl) { stack.pop(); i++; continue; }
          ctx.b--; ctx.p = 1; i++; continue;
        }
        if (c === 41 || c === 93) { ctx.b--; ctx.p = 1; i++; continue; }
        if (c === 60 && ctx.p === 0 && (istBuchstabe(n) || n === 62 || n === 95 || n === 36)) { // JSX
          if (n === 62) { stack.push({ t: C_KIDS }); i += 2; continue; }
          stack.push({ t: C_TAG, name: true }); i++; continue;
        }
        if ((c === 43 || c === 45) && n === c) { i += 2; if (ctx.p !== 1) ctx.p = 0; continue; }
        if (c === 46 && n >= 48 && n <= 57) { i++; while (i < L && idTeil(s[i])) i++; ctx.p = 1; continue; }
        ctx.p = 0; i++; continue;
      }
      if (ctx.t === C_TMPL) {
        if (c === 92) { leer(i); i++; if (i < L && s[i] !== 10) { leer(i); i++; } continue; }
        if (c === 96) { stack.pop(); fertig(); i++; continue; }
        if (c === 36 && s[i + 1] === 123) { leer(i); stack.push({ t: C_CODE, b: 0, cl: true, p: 0 }); i += 2; continue; }
        leer(i); i++; continue;
      }
      if (ctx.t === C_TAG) {
        if (c === 32 || c === 9 || c === 13) { i++; continue; }
        if (ctx.name) {
          ctx.name = false;
          while (i < L && (idTeil(s[i]) || s[i] === 46 || s[i] === 45 || s[i] === 58)) i++;
          continue;
        }
        if (c === 123) { stack.push({ t: C_CODE, b: 0, cl: true, p: 0 }); i++; continue; }
        if (c === 34 || c === 39) {
          i++; lex = true;
          while (i < L && s[i] !== c) { if (s[i] === 10) nl(); else leer(i); i++; }
          lex = false; i++; continue;
        }
        if (c === 47 && s[i + 1] === 62) { i += 2; stack.pop(); fertig(); continue; }
        // commentaires entre deux attributs (`// …`, `/* … */`) : permis par Babel/esbuild
        if (c === 47 && s[i + 1] === 47) { while (i < L && s[i] !== 10) { leer(i); i++; } continue; }
        if (c === 47 && s[i + 1] === 42) {
          lex = true; leer(i); leer(i + 1); i += 2;
          while (i < L && !(s[i] === 42 && s[i + 1] === 47)) { if (s[i] === 10) nl(); else leer(i); i++; }
          if (i < L) { leer(i); leer(i + 1); i += 2; }
          lex = false; continue;
        }
        if (c === 62) { ctx.t = C_KIDS; i++; continue; }
        leer(i); i++; continue;
      }
      // C_KIDS
      if (c === 123) { stack.push({ t: C_CODE, b: 0, cl: true, p: 0 }); i++; continue; }
      if (c === 60) {
        const n = s[i + 1];
        if (n === 47) {
          while (i < L && s[i] !== 62) { if (s[i] === 10) nl(); else leer(i); i++; }
          if (i < L) { leer(i); i++; }
          stack.pop(); fertig(); continue;
        }
        if (n === 62) { stack.push({ t: C_KIDS }); i += 2; continue; }
        stack.push({ t: C_TAG, name: true }); i++; continue;
      }
      leer(i); i++;
    }
    const ok = stack.length === 1 && stack[0].b === 0;
    const teile = [];
    for (let k = 0; k < L; k += 8192) teile.push(String.fromCharCode.apply(null, out.subarray(k, k + 8192)));
    return { nackt: teile.join(""), top, ok };
  }

  // ------------------------------------------------------------
  //  Petits outils de texte (sur le code nu).
  // ------------------------------------------------------------
  function zeilenAnfaenge(text) {
    const a = [0];
    for (let k = text.indexOf("\n"); k >= 0; k = text.indexOf("\n", k + 1)) a.push(k + 1);
    return a;
  }
  function zeileVon(starts, off) { // 1-based
    let lo = 0, hi = starts.length - 1;
    while (lo < hi) { const m = (lo + hi + 1) >> 1; if (starts[m] <= off) lo = m; else hi = m - 1; }
    return lo + 1;
  }
  /** L'indice du crochet fermant qui répond à celui de `auf` (code nu). */
  function passendZu(n, auf) {
    let t = 0;
    for (let k = auf; k < n.length; k++) {
      const c = n.charCodeAt(k);
      if (c === 40 || c === 91 || c === 123) t++;
      else if (c === 41 || c === 93 || c === 125) { t--; if (t === 0) return k; }
    }
    return -1;
  }
  function passendZurueck(n, zu) {
    let t = 0;
    for (let k = zu; k >= 0; k--) {
      const c = n.charCodeAt(k);
      if (c === 41 || c === 93 || c === 125) t++;
      else if (c === 40 || c === 91 || c === 123) { t--; if (t === 0) return k; }
    }
    return -1;
  }
  const leerZ = (c) => c === 32 || c === 9 || c === 10 || c === 13;
  function vorZeichen(n, off) { let k = off - 1; while (k >= 0 && leerZ(n.charCodeAt(k))) k--; return k; }
  function nachZeichen(n, off) { let k = off; while (k < n.length && leerZ(n.charCodeAt(k))) k++; return k; }
  function wortVor(n, off) { // le mot qui finit juste avant off (espaces sautés) : [debut, mot]
    let k = vorZeichen(n, off);
    const e = k + 1;
    while (k >= 0 && idTeil(n.charCodeAt(k))) k--;
    return [k + 1, n.slice(k + 1, e)];
  }
  function stringAb(raw, off) { // la chaîne littérale qui commence à off ("…", '…', `…` sans ${})
    const q = raw[off];
    if (q !== '"' && q !== "'" && q !== "`") return null;
    const e = raw.indexOf(q, off + 1);
    if (e < 0) return null;
    const v = raw.slice(off + 1, e);
    if (q === "`" && v.includes("${")) return null;
    return { wert: v, ende: e + 1 };
  }
  const ID_RE = /[A-Za-z_$\u00C0-\uFFFF][\w$\u00C0-\uFFFF]*/g;

  // ------------------------------------------------------------
  //  2. LES FICHIERS ET LEURS UNITÉS.
  // ------------------------------------------------------------
  function dateienSammeln(racine) {
    const raus = [];
    const gehen = (rel) => {
      for (const e of readdirSync(join(racine, rel)).sort()) {
        if (e === "__tests__" || e === "node_modules" || e.startsWith(".")) continue;
        const r = rel + "/" + e;
        if (statSync(join(racine, r)).isDirectory()) gehen(r);
        else if (/\.(js|jsx)$/.test(e)) raus.push(r);
      }
    };
    gehen("src");
    return raus.sort();
  }

  const FORTSETZUNG_ANF = /^(\.|\?|:|\)|\]|\}|,|\+|-|\*|\/|&&|\|\||=|>|<|\?\?)/;
  const FORTSETZUNG_ENDE = /(=|,|\(|\[|\?|:|\+|-|\*|\/|&&|\|\||=>|\.|\?\?)\s*$/;

  /** Les instructions de premier niveau d'un fichier et ses unités. */
  function analysieren(rel, raw) {
    const { nackt: n, top, ok } = scanne(raw);
    const starts = zeilenAnfaenge(raw);
    const nZeilen = starts.length;
    const zeileText = (z) => n.slice(starts[z - 1], z < nZeilen ? starts[z] - 1 : n.length);
    const hatCode = new Uint8Array(nZeilen + 2);
    for (let z = 1; z <= nZeilen; z++) hatCode[z] = /\S/.test(zeileText(z)) ? 1 : 0;
    // débuts d'instruction : ligne au niveau du module, code en colonne 0.
    const anfaenge = [];
    let letzteCode = "";
    for (let z = 1; z <= nZeilen; z++) {
      if (!hatCode[z]) continue;
      const t = zeileText(z);
      if (top[z - 1] && !leerZ(t.charCodeAt(0)) && !FORTSETZUNG_ANF.test(t) && !FORTSETZUNG_ENDE.test(letzteCode)) anfaenge.push(z);
      letzteCode = t;
    }
    const anweisungen = [];
    for (let k = 0; k < anfaenge.length; k++) {
      const von = anfaenge[k];
      let bis = (k + 1 < anfaenge.length ? anfaenge[k + 1] : nZeilen + 1) - 1;
      while (bis > von && !hatCode[bis]) bis--;
      const a = starts[von - 1];
      const e = bis < nZeilen ? starts[bis] - 1 : n.length;
      anweisungen.push({ von, bis, a, e });
    }
    const einheiten = [];
    const statisch = []; // imports statiques et ré-exports
    const exporte = { direkt: new Map(), sterne: [], weiter: new Map() };
    const ausgeschlossen = []; // [a, e) : imports, listes d'export, alias d'export
    for (const st of anweisungen) {
      const kopf = n.slice(st.a, Math.min(st.e, st.a + 400));
      let m;
      if ((m = /^import\s*(?=[\w${*"'])/.exec(kopf))) {
        ausgeschlossen.push([st.a, st.e]);
        const seg = n.slice(st.a, st.e);
        const fm = /\bfrom\s*["']/.exec(seg) || /^import\s*["']/.exec(seg);
        if (!fm) continue;
        const qOff = st.a + fm.index + fm[0].length - 1;
        const q = stringAb(raw, qOff);
        if (!q) continue;
        const klausel = /\bfrom\s*["']/.test(seg) ? seg.slice(6, fm.index).trim() : "";
        statisch.push({ art: "import", spez: q.wert, klausel, zeile: st.von });
        continue;
      }
      if ((m = /^export\s*(\*|\{)/.exec(kopf))) {
        ausgeschlossen.push([st.a, st.e]);
        const seg = n.slice(st.a, st.e);
        const fm = /\bfrom\s*["']/.exec(seg);
        let spez = null;
        if (fm) { const q = stringAb(raw, st.a + fm.index + fm[0].length - 1); if (q) spez = q.wert; }
        if (m[1] === "*") {
          const as = /^export\s*\*\s*as\s+([\w$]+)/.exec(seg);
          if (spez) statisch.push({ art: as ? "ns-export" : "stern", spez, name: as ? as[1] : null, zeile: st.von });
          continue;
        }
        const liste = seg.slice(seg.indexOf("{") + 1, seg.indexOf("}"));
        const paare = [];
        for (const teil of liste.split(",")) {
          const b = /^\s*([\w$]+)(?:\s+as\s+([\w$]+))?\s*$/.exec(teil);
          if (b) paare.push([b[1], b[2] || b[1]]);
        }
        if (spez) statisch.push({ art: "weiter", spez, paare, zeile: st.von });
        else for (const [lokal, aussen] of paare) exporte.direkt.set(aussen, { lokal });
        continue;
      }
      if ((m = /^export\s+default\s+(async\s+)?function\s*\*?\s*([\w$]+)?/.exec(kopf))) {
        const name = m[2] || "default";
        const nOff = m[2] ? st.a + m[0].length - m[2].length : -1;
        einheiten.push({ name, von: st.von, bis: st.bis, a: st.a, e: st.e, nOff, art: "funktion" });
        exporte.direkt.set("default", { lokal: name });
        continue;
      }
      if ((m = /^(export\s+)?(default\s+)?(async\s+)?function\s*\*?\s*([\w$]+)/.exec(kopf))
        || (m = /^(export\s+)?(default\s+)?()class\s+([\w$]+)/.exec(kopf))) {
        const name = m[4];
        einheiten.push({ name, von: st.von, bis: st.bis, a: st.a, e: st.e, nOff: st.a + m[0].length - name.length, art: /class/.test(m[0]) ? "klasse" : "funktion" });
        if (m[2]) exporte.direkt.set("default", { lokal: name });
        else if (m[1]) exporte.direkt.set(name, { lokal: name });
        continue;
      }
      if ((m = /^(export\s+)?(const|let|var)\s+([\w$]+)\s*(=?)/.exec(kopf))) {
        const name = m[3];
        const u = { name, von: st.von, bis: st.bis, a: st.a, e: st.e, nOff: st.a + kopf.indexOf(name, m[0].indexOf(m[2]) + m[2].length), art: "wert" };
        if (m[4]) u.init = nachZeichen(n, st.a + m[0].length);
        einheiten.push(u);
        if (m[1]) exporte.direkt.set(name, { lokal: name });
        continue;
      }
      if ((m = /^export\s+(const|let|var)\s*\{([^}]*)\}/.exec(kopf))) {
        for (const teil of m[2].split(",")) {
          const b = /^\s*(?:[\w$]+\s*:\s*)?([\w$]+)/.exec(teil);
          if (b) exporte.direkt.set(b[1], { modul: true });
        }
        continue;
      }
      if ((m = /^export\s+default\s+/.exec(kopf))) {
        const rest = n.slice(st.a + m[0].length, st.e);
        // `export default X;` · `export default memo(X);` : un alias, pas une unité.
        if (st.von === st.bis && !/[{]|=>|\bfunction\b|\bclass\b/.test(rest)) {
          ausgeschlossen.push([st.a, st.e]);
          exporte.direkt.set("default", { ausdruck: [...rest.matchAll(ID_RE)].map((x) => x[0]) });
          continue;
        }
        einheiten.push({ name: "default", von: st.von, bis: st.bis, a: st.a, e: st.e, nOff: -1, art: "wert", init: st.a + m[0].length });
        exporte.direkt.set("default", { lokal: "default" });
        continue;
      }
      // le reste : une instruction du module (expression, if, try…)
    }
    // Méthodes des objets littéraux de premier niveau (`const X = {`).
    for (const u of einheiten) {
      u.methoden = [];
      if (u.init === undefined || n[u.init] !== "{") continue;
      const zu = passendZu(n, u.init);
      if (zu < 0) continue;
      u.objektEnde = zu;
      let k = u.init + 1;
      while (k < zu) {
        k = nachZeichen(n, k);
        if (k >= zu) break;
        // fin du membre : la virgule de profondeur 0 ou la fin de l'objet
        let t = 0, ende = zu;
        for (let j = k; j < zu; j++) {
          const c = n.charCodeAt(j);
          if (c === 40 || c === 91 || c === 123) t++;
          else if (c === 41 || c === 93 || c === 125) t--;
          else if (c === 44 && t === 0) { ende = j; break; }
        }
        const seg = n.slice(k, ende);
        const mm = /^(?:async\s+)?(?:\*\s*)?(?:(?:get|set)\s+(?=[\w$]+\s*\())?([\w$]+)\s*\(/.exec(seg)
          || /^([\w$]+)\s*:\s*(?:async\s*)?(?:function\b|\(|[\w$]+\s*=>)/.exec(seg);
        if (mm && !/^(if|for|while|switch|catch|return|function)$/.test(mm[1])) {
          let le = ende - 1;
          while (le > k && leerZ(n.charCodeAt(le))) le--;
          u.methoden.push({ name: mm[1], a: k, e: le + 1, von: zeileVon(starts, k), bis: zeileVon(starts, le) });
        }
        k = ende + 1;
      }
    }
    return { rel, raw, n, starts, nZeilen, ok, einheiten, statisch, exporte, ausgeschlossen };
  }

  // ------------------------------------------------------------
  //  Résolution des chemins et des exports.
  // ------------------------------------------------------------
  function aufloesen(dateiSet, von, spez) {
    if (!/^\.\.?\//.test(spez)) return null;
    const basis = posix.normalize(posix.join(posix.dirname(von), spez));
    for (const k of [basis, basis + ".js", basis + ".jsx", basis + "/index.js", basis + "/index.jsx"]) {
      if (dateiSet.has(k)) return k;
    }
    return null;
  }

  // ------------------------------------------------------------
  //  3-4-5. LA CARTE.
  // ------------------------------------------------------------
  async function ecranKarte(racine) {
    const dateiListe = dateienSammeln(racine);
    const dateiSet = new Set(dateiListe);
    const D = new Map();
    for (const rel of dateiListe) D.set(rel, analysieren(rel, readFileSync(join(racine, rel), "utf8")));

    // Liaisons d'import statiques (nom local → {datei, name} | {datei, ns}).
    for (const f of D.values()) {
      f.bindungen = new Map();
      f.modulKanten = new Set();
      f.einheitNach = new Map(f.einheiten.map((u) => [u.name, u]));
      for (const st of f.statisch) {
        const ziel = aufloesen(dateiSet, f.rel, st.spez);
        st.ziel = ziel;
        if (!ziel) continue;
        f.modulKanten.add(ziel);
        if (st.art === "import" && st.klausel) {
          let kl = st.klausel;
          const ns = /\*\s*as\s+([\w$]+)/.exec(kl);
          if (ns) { f.bindungen.set(ns[1], { datei: ziel, ns: true }); kl = kl.replace(ns[0], ""); }
          const geschw = /\{([^}]*)\}/.exec(kl);
          if (geschw) {
            for (const teil of geschw[1].split(",")) {
              const b = /^\s*([\w$]+)(?:\s+as\s+([\w$]+))?\s*$/.exec(teil);
              if (b) f.bindungen.set(b[2] || b[1], { datei: ziel, name: b[1] });
            }
            kl = kl.replace(geschw[0], "");
          }
          const def = /^\s*([\w$]+)/.exec(kl);
          if (def) f.bindungen.set(def[1], { datei: ziel, name: "default" });
        } else if (st.art === "weiter") {
          for (const [innen, aussen] of st.paare) f.exporte.weiter.set(aussen, { datei: ziel, name: innen });
        } else if (st.art === "stern") f.exporte.sterne.push(ziel);
        else if (st.art === "ns-export") f.exporte.weiter.set(st.name, { datei: ziel, ns: true });
      }
    }

    // Un export (datei, name) → les unités qu'il désigne [datei#name…].
    const exportCache = new Map();
    function exportAufloesen(datei, name, gesehen = new Set()) {
      const sk = datei + "|" + name;
      if (exportCache.has(sk)) return exportCache.get(sk);
      if (gesehen.has(sk)) return [];
      gesehen.add(sk);
      const f = D.get(datei);
      let raus = [];
      if (f) {
        const d = f.exporte.direkt.get(name);
        if (d) {
          if (d.lokal) raus = lokalAufloesen(f, d.lokal, gesehen);
          else if (d.ausdruck) {
            for (const w of d.ausdruck) raus.push(...lokalAufloesen(f, w, gesehen));
          }
        } else if (f.exporte.weiter.has(name)) {
          const w = f.exporte.weiter.get(name);
          raus = w.ns ? alleExporte(w.datei, gesehen) : exportAufloesen(w.datei, w.name, gesehen);
        } else if (name !== "default") {
          for (const st of f.exporte.sterne) raus.push(...exportAufloesen(st, name, gesehen));
        }
      }
      raus = [...new Set(raus)].sort();
      exportCache.set(sk, raus);
      return raus;
    }
    function lokalAufloesen(f, lokal, gesehen) {
      if (f.einheitNach.has(lokal)) return [f.rel + "#" + lokal];
      const b = f.bindungen.get(lokal);
      if (b) return b.ns ? alleExporte(b.datei, gesehen) : exportAufloesen(b.datei, b.name, gesehen);
      return [];
    }
    function alleExporte(datei, gesehen = new Set()) {
      const f = D.get(datei);
      if (!f) return [];
      const namen = new Set([...f.exporte.direkt.keys(), ...f.exporte.weiter.keys()]);
      const raus = [];
      for (const nm of namen) raus.push(...exportAufloesen(datei, nm, gesehen));
      return [...new Set(raus)].sort();
    }

    // Objets et alias (`export const r = seriellesRepository(KEY, _roh, …)`).
    const einheitVonKey = (key) => { const [d, nm] = key.split("#"); const f = D.get(d); return f ? f.einheitNach.get(nm) : null; };
    for (const f of D.values()) {
      for (const u of f.einheiten) {
        if (u.methoden.length || u.init === undefined) continue;
        const m = /^[\w$.]+\s*\(/.exec(f.n.slice(u.init, u.init + 200));
        if (!m) continue;
        const auf = u.init + m[0].length - 1;
        const zu = passendZu(f.n, auf);
        if (zu < 0) continue;
        let t = 0;
        const args = f.n.slice(auf + 1, zu);
        let flach = "";
        for (const ch of args) { if ("([{".includes(ch)) t++; else if (")]}".includes(ch)) t--; else if (t === 0) flach += ch; }
        for (const w of flach.match(ID_RE) || []) {
          const o = f.einheitNach.get(w);
          if (o && o !== u && o.methoden.length) { u.aliasVon = o.name; break; }
        }
      }
    }
    const objektVon = (key) => { // l'objet qui porte les méthodes d'une unité : elle-même ou son original
      const u = einheitVonKey(key);
      if (!u) return null;
      if (u.methoden.length) return key;
      if (u.aliasVon) return key.split("#")[0] + "#" + u.aliasVon;
      return null;
    };

    // Les sous-unités : à quelle unité, à quelle méthode appartient un offset.
    for (const f of D.values()) {
      f.zeileEinheit = new Int32Array(f.nZeilen + 2).fill(-1);
      f.einheiten.forEach((u, idx) => { for (let z = u.von; z <= u.bis; z++) f.zeileEinheit[z] = idx; });
    }
    const knotenAn = (f, off) => { // → [einheit|null, methode|null]
      const z = zeileVon(f.starts, off);
      const idx = f.zeileEinheit[z];
      if (idx < 0) return [null, null];
      const u = f.einheiten[idx];
      for (const m of u.methoden) if (off >= m.a && off < m.e) return [u, m];
      return [u, null];
    };
    const knotenKey = (f, u, m) => f.rel + "#" + (u ? u.name : MODUL) + (m ? "#" + m.name : "");

    // ---- Les références ----
    const refs = []; // { quelle:knotenKey, datei, zeile, off, einheit, methode, ziele:[unitKey], member, form, lokal, aliasDecl }
    const modulKanten = []; // [quelleKnoten, zielModulKnoten]
    for (const f of D.values()) {
      const n = f.n;
      for (const z of [...f.modulKanten].sort()) modulKanten.push([f.rel + "#" + MODUL, z + "#" + MODUL, -1]);
      const ausgeschlossen = f.ausgeschlossen.slice();
      const nOffs = new Set(f.einheiten.map((u) => u.nOff));
      const scoped = []; // { a, e, lokal, b:{datei,name|ns} }
      const neueRef = (off, ziele, member, form, lokal, extra = {}) => {
        const [u, m] = knotenAn(f, off);
        refs.push({ quelle: knotenKey(f, u, m), datei: f.rel, zeile: zeileVon(f.starts, off), off,
          einheit: u ? u.name : MODUL, methode: m ? m.name : null, objekt: m ? u.name : null,
          ziele, member, form, lokal, ...extra });
      };
      // -- imports dynamiques --
      for (const im of n.matchAll(/(?<![\w$.])import\s*\(/g)) {
        const auf = im.index + im[0].length - 1;
        const sOff = nachZeichen(n, auf + 1);
        const q = stringAb(f.raw, sOff);
        if (!q) continue;
        const ziel = aufloesen(dateiSet, f.rel, q.wert);
        if (!ziel) continue;
        const zu = passendZu(n, auf);
        if (zu < 0) continue;
        const [u, m] = knotenAn(f, im.index);
        modulKanten.push([knotenKey(f, u, m), ziel + "#" + MODUL, im.index]);
        const scopeEnde = m ? m.e : u ? u.e : n.length;
        // (a) en arrière : `await`, `= `, `{…} =`, `(await import()).x`
        let k = vorZeichen(n, im.index);
        let [wa, w] = wortVor(n, im.index);
        if (w === "await") { k = vorZeichen(n, wa); }
        const nachZu = nachZeichen(n, zu + 1);
        let gebunden = false;
        if (n[k] === "(" && n[nachZu] === ")") {
          const mm = /^\)\s*\??\.\s*([\w$]+)(?:\s*\??\.\s*([\w$]+))?/.exec(n.slice(nachZu, nachZu + 200));
          if (mm) { neueRef(im.index, exportAufloesen(ziel, mm[1]), mm[2] || null, `import("${q.wert}").${mm[1]}` + (mm[2] ? "." + mm[2] : ""), mm[1]); gebunden = true; }
        } else if (n[k] === "=" && n[k - 1] !== "=" && n[k - 1] !== ">" && n[k - 1] !== "!") {
          const k2 = vorZeichen(n, k);
          if (n[k2] === "}") {
            const ka = passendZurueck(n, k2);
            for (const teil of n.slice(ka + 1, k2).split(",")) {
              const b = /^\s*([\w$]+)\s*(?::\s*([\w$]+))?/.exec(teil);
              if (b) scoped.push({ a: zu, e: scopeEnde, lokal: b[2] || b[1], b: { datei: ziel, name: b[1] } });
            }
            gebunden = true;
          } else {
            const [, v] = wortVor(n, k);
            if (v) { scoped.push({ a: zu, e: scopeEnde, lokal: v, b: { datei: ziel, ns: true } }); gebunden = true; }
          }
        }
        // (b) en avant : `.then((m)=>…)`, `.then(({a})=>…)`
        if (!gebunden) {
          let j = zu + 1;
          while (j < n.length && (leerZ(n.charCodeAt(j)) || n[j] === ")")) j++;
          const th = /^\.\s*then\s*\(\s*(?:async\s*)?(\(\s*\{([^}]*)\}\s*\)|\{([^}]*)\}|\(\s*([\w$]+)\s*\)|([\w$]+)|\(\s*\))\s*=>/.exec(n.slice(j, j + 400));
          if (th) {
            const tZu = passendZu(n, j + th[0].indexOf("("));
            const tAuf = j + th[0].length;
            const liste = th[2] ?? th[3];
            if (liste !== undefined) {
              for (const teil of liste.split(",")) {
                const b = /^\s*([\w$]+)\s*(?::\s*([\w$]+))?/.exec(teil);
                if (b) scoped.push({ a: tAuf, e: tZu, lokal: b[2] || b[1], b: { datei: ziel, name: b[1] } });
              }
            } else if (th[4] || th[5]) scoped.push({ a: tAuf, e: tZu, lokal: th[4] || th[5], b: { datei: ziel, ns: true } });
            gebunden = true;
          }
        }
        // (c) `()=>import("X")` nu : le composant paresseux, l'export par défaut.
        if (!gebunden) {
          const kk = vorZeichen(n, im.index);
          if (n[kk] === ">" && n[kk - 1] === "=") {
            // sans export par défaut (un chargeur de semis, par exemple) : tout ce que le module exporte
            const def = exportAufloesen(ziel, "default");
            neueRef(im.index, def.length ? def : alleExporte(ziel), null, `import("${q.wert}")`, "default");
          }
        }
      }
      // -- `const [{ A }, ns] = await Promise.all([import("a"), import("b")])` --
      const elemente = (von, bis) => { // les éléments de premier niveau de n[von, bis)
        const raus = [];
        let t = 0, a = von;
        for (let j = von; j <= bis; j++) {
          const c = j < bis ? n.charCodeAt(j) : 44;
          if (c === 40 || c === 91 || c === 123) t++;
          else if (c === 41 || c === 93 || c === 125) t--;
          else if (c === 44 && t === 0) { const s = nachZeichen(n, a); raus.push([s, j]); a = j + 1; }
        }
        return raus;
      };
      for (const pa of n.matchAll(/\bPromise\s*\.\s*all\s*\(\s*\[/g)) {
        const arrAuf = pa.index + pa[0].length - 1;
        const arrZu = passendZu(n, arrAuf);
        if (arrZu < 0) continue;
        let k = vorZeichen(n, pa.index);
        const [wa, w] = wortVor(n, pa.index);
        if (w === "await") k = vorZeichen(n, wa);
        if (n[k] !== "=") continue;
        const k2 = vorZeichen(n, k);
        if (n[k2] !== "]") continue;
        const patAuf = passendZurueck(n, k2);
        if (patAuf < 0) continue;
        const muster = elemente(patAuf + 1, k2);
        const werte = elemente(arrAuf + 1, arrZu);
        const [u, m] = knotenAn(f, pa.index);
        const scopeEnde = m ? m.e : u ? u.e : n.length;
        werte.forEach(([ws], idx) => {
          if (!/^import\s*\(/.test(n.slice(ws, ws + 12)) || !muster[idx]) return;
          const q = stringAb(f.raw, nachZeichen(n, n.indexOf("(", ws) + 1));
          const ziel = q && aufloesen(dateiSet, f.rel, q.wert);
          if (!ziel) return;
          const [ms, me] = muster[idx];
          const pat = n.slice(ms, me).trim();
          if (pat.startsWith("{")) {
            for (const teil of pat.slice(1, pat.lastIndexOf("}")).split(",")) {
              const b = /^\s*([\w$]+)\s*(?::\s*([\w$]+))?/.exec(teil);
              if (b) scoped.push({ a: arrZu, e: scopeEnde, lokal: b[2] || b[1], b: { datei: ziel, name: b[1] } });
            }
          } else if (/^[\w$]+$/.test(pat)) scoped.push({ a: arrZu, e: scopeEnde, lokal: pat, b: { datei: ziel, ns: true } });
        });
      }
      // -- identifiants --
      const kandidat = (name, off) => {
        let best = null;
        for (const sc of scoped) if (sc.lokal === name && off >= sc.a && off <= sc.e && (!best || sc.a >= best.a)) best = sc;
        if (best) return best.b;
        if (f.einheitNach.has(name)) return { lokal: true };
        return f.bindungen.get(name) || null;
      };
      const namen = new Set([...f.einheitNach.keys(), ...f.bindungen.keys(), ...scoped.map((s) => s.lokal)]);
      ausgeschlossen.sort((x, y) => x[0] - y[0]);
      let ai = 0;
      for (const mt of n.matchAll(ID_RE)) {
        const name = mt[0];
        if (!namen.has(name)) continue;
        const off = mt.index;
        while (ai < ausgeschlossen.length && ausgeschlossen[ai][1] <= off) ai++;
        if (ai < ausgeschlossen.length && ausgeschlossen[ai][0] <= off) continue;
        if (nOffs.has(off)) continue;
        const pc = off > 0 ? n.charCodeAt(off - 1) : 0;
        if (pc >= 48 && pc <= 57) continue; // 1e5
        const vk = vorZeichen(n, off);
        if (n[vk] === "." && !(n[vk - 1] === "." && n[vk - 2] === ".")) continue; // membre d'un autre objet
        const nk = nachZeichen(n, off + name.length);
        if (n[nk] === ":" && n[nk + 1] !== ":" && (n[vk] === "{" || n[vk] === ",")) continue; // clé d'objet
        if (n[nk] === "(") { // définition de méthode ou de fonction : X(…) {
          const zu = passendZu(n, nk);
          if (zu > 0 && n[nachZeichen(n, zu + 1)] === "{") continue;
        }
        if (wortVor(n, off)[1] === "function") continue;
        const b = kandidat(name, off);
        if (!b) continue;
        // membre qui suit : `.x` ou `?.x`
        const mm = /^\s*\??\.\s*([\w$]+)(?:\s*\??\.\s*([\w$]+))?/.exec(n.slice(off + name.length, off + name.length + 160));
        const istJsx = n[vk] === "<";
        let ziele, member = null, form = (istJsx ? "<" : "") + name;
        if (b.lokal) ziele = [f.rel + "#" + name], member = mm ? mm[1] : null;
        else if (b.ns) {
          if (mm) { ziele = exportAufloesen(b.datei, mm[1]); member = mm[2] || null; form += "." + mm[1]; }
          else ziele = alleExporte(b.datei);
        } else { ziele = exportAufloesen(b.datei, b.name); member = mm ? mm[1] : null; }
        if (!ziele.length) continue;
        if (member) form += "." + member;
        const [u] = knotenAn(f, off);
        const aliasDecl = !!(u && u.aliasVon && b.lokal && name === u.aliasVon && !member);
        neueRef(off, ziele, member, form, name, { aliasDecl });
      }
      // -- `this.m` dans une méthode d'objet --
      for (const u of f.einheiten) {
        if (!u.methoden.length) continue;
        const mset = new Set(u.methoden.map((m) => m.name));
        for (const m of u.methoden) {
          for (const tm of n.slice(m.a, m.e).matchAll(/\bthis\s*\??\.\s*([\w$]+)/g)) {
            if (!mset.has(tm[1])) continue;
            neueRef(m.a + tm.index, [f.rel + "#" + u.name], tm[1], "this." + tm[1], "this");
          }
        }
      }
    }

    // ---- Les racines ----
    const app = D.get(APP_DATEI);
    const wurzeln = [];
    const fest = new Map(); // knotenKey (unité) → { datei, a, e, basis:[vues], bloecke:[{a,e,ansichten,zeile,bisZeile}] }
    function bloeckeLesen(f, u, variable) {
      const raus = [];
      const re = new RegExp(String.raw`\{\s*((?:${variable}\s*===\s*"[\w-]+"|\[\s*(?:"[\w-]+"\s*,?\s*)+\]\.includes\(\s*${variable}\s*\))(?:\s*\|\|\s*(?:${variable}\s*===\s*"[\w-]+"|\[\s*(?:"[\w-]+"\s*,?\s*)+\]\.includes\(\s*${variable}\s*\)))*)\s*&&`, "g");
      const text = f.raw.slice(u.a, u.e);
      for (const m of text.matchAll(re)) {
        const off = u.a + m.index;
        const vOff = off + m[0].indexOf(m[1]);
        if (f.n[off] !== "{" || !idStart(f.n.charCodeAt(vOff)) && f.n[vOff] !== "[") continue;
        if (raus.some((b) => off > b.a && off < b.e)) continue; // imbriqué dans un bloc déjà lu
        const zu = passendZu(f.n, off);
        if (zu < 0) continue;
        const ansichten = [...new Set([...m[1].matchAll(/"([\w-]+)"/g)].map((x) => x[1]))].sort();
        raus.push({ a: off, e: zu, ansichten, zeile: zeileVon(f.starts, off), bisZeile: zeileVon(f.starts, zu) });
      }
      return raus;
    }
    let dispoWurzel = null, maWurzel = null;
    if (app) {
      // la Disposition : l'unité d'App.jsx qui porte le plus de blocs `view===`
      let bestN = 0;
      for (const u of app.einheiten) {
        const bl = bloeckeLesen(app, u, "view");
        if (bl.length > bestN) { bestN = bl.length; dispoWurzel = { u, bloecke: bl }; }
      }
      // le Mitarbeiter : le composant qu'App rend sous `screen==="ma"`
      const appU = app.einheitNach.get("App") || app.einheiten.find((x) => app.exporte.direkt.get("default")?.lokal === x.name);
      if (appU) {
        const sm = /\{\s*screen\s*===\s*"ma"\s*&&[^<]*<([A-Z][\w$]*)/.exec(app.raw.slice(appU.a, appU.e));
        const mu = sm && app.einheitNach.get(sm[1]);
        if (mu) maWurzel = { u: mu, bloecke: bloeckeLesen(app, mu, "tab").map((b) => ({ ...b, ansichten: b.ansichten.map((t) => "ma:" + t) })) };
      }
    }
    if (dispoWurzel) fest.set(APP_DATEI + "#" + dispoWurzel.u.name, { f: app, u: dispoWurzel.u, basis: ["*dispo"], bloecke: dispoWurzel.bloecke });
    if (maWurzel) fest.set(APP_DATEI + "#" + maWurzel.u.name, { f: app, u: maWurzel.u, basis: ["*ma"], bloecke: maWurzel.bloecke });
    const main = D.get(MAIN_DATEI);
    if (main) fest.set(MAIN_DATEI + "#" + MODUL, { f: main, u: null, basis: ["*dispo", "*ma"], bloecke: [] });
    const festVon = (key) => fest.get(key.split("#").slice(0, 2).join("#"));
    const regionAnsichten = (fe, off) => {
      const v = new Set();
      for (const b of fe.bloecke) if (off >= b.a && off <= b.e) b.ansichten.forEach((x) => v.add(x));
      return v.size ? [...v] : fe.basis;
    };

    // ---- Les arêtes ----
    const kanten = new Map(); // quelle → Set(ziel)
    const saat = new Map(); // ziel → Set(vues) (depuis les racines fixes)
    const saatHerkunft = new Map(); // ziel → [{ ansichten, datei, zeile }] : le site de la racine
    const kante = (q, z, refOff) => {
      if (q === z) return;
      if (fest.has(z)) return; // pas d'héritage vers une racine fixe
      const fe = festVon(q);
      if (fe) {
        const v = regionAnsichten(fe, refOff ?? -1);
        if (!saat.has(z)) saat.set(z, new Set());
        v.forEach((x) => saat.get(z).add(x));
        if (!saatHerkunft.has(z)) saatHerkunft.set(z, []);
        saatHerkunft.get(z).push({ ansichten: v, datei: fe.f.rel, zeile: refOff >= 0 ? zeileVon(fe.f.starts, refOff) : (fe.u ? fe.u.von : 1) });
        return;
      }
      if (!kanten.has(q)) kanten.set(q, new Set());
      kanten.get(q).add(z);
    };
    const methodenKnoten = (objKey) => einheitVonKey(objKey).methoden.map((m) => objKey + "#" + m.name);
    for (const r of refs) {
      for (const z of r.ziele) {
        kante(r.quelle, z, r.off);
        const o = objektVon(z);
        if (!o) continue;
        if (o !== z) kante(r.quelle, o, r.off);
        if (r.aliasDecl) continue;
        const ou = einheitVonKey(o);
        if (r.member) { if (ou.methoden.some((m) => m.name === r.member)) kante(r.quelle, o + "#" + r.member, r.off); }
        else for (const mk of methodenKnoten(o)) kante(r.quelle, mk, r.off);
      }
    }
    for (const [q, z, off] of modulKanten) kante(q, z, off);

    // ---- La propagation ----
    const ansichten = new Map();
    const arbeit = [];
    for (const [z, v] of [...saat.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1))) { ansichten.set(z, new Set(v)); arbeit.push(z); }
    for (let ai = 0; ai < arbeit.length; ai++) {
      const q = arbeit[ai];
      const vq = ansichten.get(q);
      for (const z of kanten.get(q) || []) {
        if (!ansichten.has(z)) ansichten.set(z, new Set());
        const vz = ansichten.get(z);
        const vor = vz.size;
        vq.forEach((x) => vz.add(x));
        if (vz.size !== vor) arbeit.push(z);
      }
    }

    // ---- Les racines lues, pour le rapport ----
    const komponentenIn = (key, test) => [...new Set(refs.filter((r) => r.quelle === key && r.lokal !== "default" && test(r.off)).map((r) => r.lokal))].sort();
    for (const [key, fe] of [...fest.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1))) {
      const imBlock = (off) => fe.bloecke.some((b) => off >= b.a && off <= b.e);
      for (const b of fe.bloecke) {
        const komp = komponentenIn(key, (off) => off >= b.a && off <= b.e);
        for (const v of b.ansichten) wurzeln.push({ ansicht: v, datei: fe.f.rel, zeile: b.zeile, bisZeile: b.bisZeile, komponenten: komp });
      }
      const zeile = fe.u ? fe.u.von : (fe.f.raw.split("\n").findIndex((l) => /\bcreateRoot\s*\(/.test(l) && !/^\s*(\/\/|import)/.test(l)) + 1 || 1);
      const komp = komponentenIn(key, (off) => !imBlock(off));
      for (const v of fe.basis) wurzeln.push({ ansicht: v, datei: fe.f.rel, zeile, komponenten: komp });
    }
    wurzeln.sort((a, b) => (a.datei < b.datei ? -1 : a.datei > b.datei ? 1 : a.zeile - b.zeile || (a.ansicht < b.ansicht ? -1 : a.ansicht > b.ansicht ? 1 : 0)));

    // ---- Les profils ----
    const { DISPO_ALLOW } = await import(pathToFileURL(join(racine, "src", "lib", "roles.js")).href);
    const profilName = (p) => (p === "chefin" ? "gf" : p);
    const dispoProfile = Object.keys(DISPO_ALLOW).map(profilName).sort();
    const profileDerAnsicht = (v) => {
      if (v === "*dispo") return dispoProfile;
      if (v === "*ma" || v.startsWith("ma:")) return ["mitarbeiter"];
      return Object.entries(DISPO_ALLOW).filter(([, l]) => l.includes(v)).map(([p]) => profilName(p));
    };

    // ---- L'interface ----
    const einheiten = new Map();
    for (const f of D.values()) {
      einheiten.set(f.rel, f.einheiten.map((u) => ({ name: u.name, von: u.von, bis: u.bis })).sort((a, b) => a.von - b.von));
    }
    const einheitAn = (datei, zeile) => {
      zeile = Number(zeile);
      const f = D.get(datei);
      if (!f || !Number.isInteger(zeile) || zeile < 1 || zeile > f.nZeilen) return null;
      const idx = f.zeileEinheit[zeile];
      if (idx < 0) return { name: MODUL, von: 1, bis: f.nZeilen };
      const u = f.einheiten[idx];
      const raus = { name: u.name, von: u.von, bis: u.bis };
      const m = u.methoden.find((x) => zeile >= x.von && zeile <= x.bis);
      if (m) Object.assign(raus, { objekt: u.name, methode: m.name, methodeVon: m.von, methodeBis: m.bis });
      return raus;
    };
    const ansichtenVon = (datei, zeile) => {
      zeile = Number(zeile);
      const e = einheitAn(datei, zeile);
      if (!e) return [];
      const key = datei + "#" + e.name;
      const fe = fest.get(key);
      if (fe) {
        const v = new Set();
        for (const b of fe.bloecke) if (zeile >= b.zeile && zeile <= b.bisZeile) b.ansichten.forEach((x) => v.add(x));
        return (v.size ? [...v] : [...fe.basis]).sort();
      }
      const k = e.methode ? key + "#" + e.methode : key;
      return [...(ansichten.get(k) || [])].sort();
    };
    const profileVon = (datei, zeile) => {
      const p = new Set();
      for (const v of ansichtenVon(datei, zeile)) profileDerAnsicht(v).forEach((x) => p.add(x));
      return [...p].sort();
    };
    const refsNachZiel = new Map();
    for (const r of refs) for (const z of r.ziele) {
      if (!refsNachZiel.has(z)) refsNachZiel.set(z, []);
      refsNachZiel.get(z).push(r);
    }
    const referenzenAuf = (datei, name) => {
      const [obj, methode] = String(name).split(".");
      let gruppe = [datei + "#" + obj];
      if (methode) {
        const o = objektVon(datei + "#" + obj);
        if (o) {
          const f = D.get(datei);
          gruppe = [o, ...f.einheiten.filter((u) => u.aliasVon && datei + "#" + u.aliasVon === o).map((u) => datei + "#" + u.name)];
        }
      }
      const raus = new Map();
      for (const g of [...new Set(gruppe)]) for (const r of refsNachZiel.get(g) || []) {
        if (methode && r.member !== methode) continue;
        const s = { datei: r.datei, zeile: r.zeile, einheit: r.einheit };
        if (r.methode) s.methode = r.methode;
        s.form = r.form;
        const k = `${r.datei}|${String(r.zeile).padStart(7, "0")}|${r.einheit}|${r.methode || ""}|${r.form}`;
        raus.set(k, s);
      }
      return [...raus.keys()].sort().map((k) => raus.get(k));
    };
    const alsJson = () => {
      const ein = {};
      for (const [d, liste] of einheiten) {
        const f = D.get(d);
        ein[d] = liste.map((u) => {
          const fu = f.einheitNach.get(u.name);
          const o = [u.name, u.von, u.bis];
          if (fu && fu.methoden.length) o.push(fu.methoden.map((m) => [m.name, m.von, m.bis]));
          if (fu && fu.aliasVon) o.push({ alias: fu.aliasVon });
          return o;
        });
      }
      const ans = {};
      for (const k of [...ansichten.keys()].sort()) ans[k] = [...ansichten.get(k)].sort();
      const kz = {};
      for (const q of [...kanten.keys()].sort()) kz[q] = [...kanten.get(q)].sort();
      return {
        dateien: dateiListe.length,
        lesefehler: dateiListe.filter((d) => !D.get(d).ok),
        wurzeln,
        einheiten: ein,
        ansichten: ans,
        kanten: kz,
        referenzen: refs.length,
      };
    };
    // Le chemin qui mène une vue jusqu'à une ligne (pour relire une sonde à la main) :
    // du nœud de la ligne, on remonte par les référents qui portent la vue (le moins
    // de vues d'abord, puis l'ordre alphabétique), jusqu'au site de la racine.
    const rueck = new Map();
    for (const q of [...kanten.keys()].sort()) for (const z of kanten.get(q)) {
      if (!rueck.has(z)) rueck.set(z, []);
      rueck.get(z).push(q);
    }
    const weg = (datei, zeile, ansicht) => {
      const e = einheitAn(datei, zeile);
      if (!e || !ansichtenVon(datei, zeile).includes(ansicht)) return [];
      if (fest.has(datei + "#" + e.name)) return [`${datei}:${zeile} (racine ${ansicht})`];
      const start = datei + "#" + e.name + (e.methode ? "#" + e.methode : "");
      const vater = new Map([[start, null]]);
      const herkunftVon = (k) => (saatHerkunft.get(k) || []).filter((h) => h.ansichten.includes(ansicht))
        .sort((a, b) => (a.datei < b.datei ? -1 : a.datei > b.datei ? 1 : a.zeile - b.zeile))[0];
      const schlange = [start];
      for (let qi = 0; qi < schlange.length; qi++) { // en largeur : le chemin le plus court
        const cur = schlange[qi];
        const h = herkunftVon(cur);
        if (h) {
          const raus = [];
          for (let k = cur; k; k = vater.get(k)) raus.unshift(k);
          raus.push(`${h.datei}:${h.zeile} (racine ${ansicht})`);
          return raus;
        }
        for (const q of (rueck.get(cur) || []).filter((x) => ansichten.get(x) && ansichten.get(x).has(ansicht)).sort()) {
          if (vater.has(q)) continue;
          vater.set(q, cur); schlange.push(q);
        }
      }
      return [start];
    };
    return {
      einheiten, einheitAn, ansichtenVon, profileVon, wurzeln, referenzenAuf, alsJson, weg,
      // pour le contrôle
      _intern: { D, refs, kanten, ansichten, fest, dispoWurzel: dispoWurzel && dispoWurzel.u.name, maWurzel: maWurzel && maWurzel.u.name, DISPO_ALLOW, profileDerAnsicht, exportAufloesen },
    };
  }

  return { ecranKarte };
})();

// ------------------------------------------------------------
//  11. LA CARTE DU SERVEUR : fonctions SQL, triggers, tables écrites et lues, canal temps réel.
//  Écrit pour ce lot par un sous-agent, relu et intégré ici tel quel, dans
//  sa propre portée (aucun nom n'en sort que ceux du `return`).
// ------------------------------------------------------------
const SERVER = (() => {
  // ============================================================
  //  K1 · rpc.mjs : la carte serveur <-> app, lue dans les fichiers.
  //
  //  Ce module ne fait QUE lire (node:fs, node:path) et rendre des donnees.
  //  Aucun effet de bord a l'import. Deterministe : chaque liste est triee
  //  explicitement (comparaison par unites de code, jamais de locale) ; les
  //  chemins sont relatifs a la racine, en barres obliques.
  //
  //  INTERFACE
  //    serverKarte(racine) -> { funktionen, trigger, aufrufe, echtzeit, grenzen }
  //    tabellenVonRpc(karte, name, opts?) -> { schreibt, liest, ... }
  //
  //  funktionen[] : { name, datei, zeile, schreibt[], liest[], ruft[], securityDefiner,
  //                   + signatur, schreibtArt{table:[ops]}, triggerFunktion?, dynamisch?[], entfernt? }
  //     une entree par (nom, signature) : une surcharge vivante et une retiree sont deux entrees.
  //     `liest` ne contient pas les tables ecrites ; les tables hors schema public portent leur
  //     schema (`cron.job`, `vault.secrets`, `pg_catalog.pg_class`) ; `ruft` = public.* seulement.
  //  trigger[]    : { name, table, fn, datei, zeile, ereignisse[insert|update|delete|truncate], entfernt? }
  //     cle = (table, nom). Les triggers poses en boucle par un `do $$ foreach t in array array[..]
  //     execute format('create trigger .. on public.%I', t)` sont resolus (un par table).
  //  aufrufe[]    : { art: rpc|select|insert|update|upsert|delete, name, datei, zeile, weg, ueber?, aufrufstelle? }
  //     weg = "direkt"   : `.rpc("nom"` / `.from("table")` + premier verbe de la chaine, sur la ligne `zeile`.
  //     weg = "variable" : `.rpc(fn, ..)` ou fn est une variable locale affectee de litteraux (zeile = le litteral).
  //     weg = "wrapper"  : `.rpc(fn, ..)` / `.from(t)` dans une fonction dont fn/t est un parametre ;
  //                        zeile = l'appel du wrapper qui porte le litteral ; aufrufstelle = le `.rpc(`/`.from(`.
  //  echtzeit[]   : { table|null, queryKeys[], datei, zeile, kanal, art, ... } (voir relevéEchtzeit)
  //  grenzen      : ce qui n'a pas pu etre resolu (triggers dynamiques, drops inconnus, sites JS non litteraux).
  //
  //  LIMITES CONNUES (voir aussi la reponse du lot)
  //   - SQL dynamique `execute format('.. public.%I ..', r.tabelle)` dont la table vient d'un registre :
  //     non resolu, signale dans `dynamisch` (baustelle_tabellen_loeschen, werksreset_tabellen,
  //     wiederherstellung_tabellen, sicherung_tabellen_schreiben, betriebsdaten_zaehlen).
  //   - tabellenVonRpc est une borne HAUTE statique : ni `when (..)` de trigger, ni branche `if`
  //     ne sont evalues. Les triggers sont filtres par evenement (insert/update/delete), pas par colonne.
  //   - une vue lue par une fonction est comptee comme une table.
  //
  //  Cote SQL (supabase/migrations/*.sql, tries par nom ; APPLY-ALL-v2.sql et nur-staging/ ignores) :
  //  un lexeur PostgreSQL (commentaires, chaines, guillemets, dollar-quoting) rend des jetons ;
  //  chaque instruction de premier niveau est classee (create function / create trigger / drop
  //  function / drop trigger / alter publication / do) ; les corps sont analyses jeton par jeton.
  //  Cote app (src/, .js/.jsx, hors __tests__) : un lexeur JavaScript (commentaires, chaines,
  //  gabarits, regex) rend des jetons ; les wrappers sont resolus sur 4 niveaux au plus.
  // ============================================================

  // ------------------------------------------------------------
  //  Petits outils
  // ------------------------------------------------------------
  const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
  const cmpStr = (a, b) => cmp(String(a ?? "\uffff"), String(b ?? "\uffff"));
  const sortedArr = (it) => [...it].sort(cmp);
  const slash = (p) => p.split("\\").join("/");
  const lire = (p) => readFileSync(p, "utf8");

  function listeDateien(dir, filter, skipDirs = new Set()) {
    const out = [];
    if (!existsSync(dir)) return out;
    const walk = (d) => {
      const namen = readdirSync(d).sort(cmp);
      for (const n of namen) {
        const p = join(d, n);
        let st;
        try { st = statSync(p); } catch { continue; }
        if (st.isDirectory()) { if (!skipDirs.has(n)) walk(p); }
        else if (filter(n)) out.push(p);
      }
    };
    walk(dir);
    return out;
  }

  // ============================================================
  //  1) LEXEUR SQL
  // ============================================================
  const ID0 = /[A-Za-z_\u0080-\uffff]/;
  const IDN = /[A-Za-z0-9_\u0080-\uffff]/;
  const DOLLAR = /^\$([A-Za-z_\u0080-\uffff][A-Za-z0-9_\u0080-\uffff]*)?\$/;

  function compte(s, from, to) {
    let n = 0;
    for (let i = from; i < to; i++) if (s.charCodeAt(i) === 10) n++;
    return n;
  }

  /** Jetons : {k:'w'|'q'|'s'|'d'|'n'|'p', v, l}. 'w' = mot (minuscule), 'q' = identifiant
   *  entre guillemets, 's' = chaine '...', 'd' = chaine dollar ($$...$$, v = contenu),
   *  'p' = ponctuation (un caractere, sauf '::'). l = ligne 1-based du debut. */
  function lexSql(src, line0 = 1) {
    const out = [];
    const n = src.length;
    let i = 0, line = line0;
    while (i < n) {
      const c = src[i];
      if (c === "\n") { line++; i++; continue; }
      if (c === " " || c === "\t" || c === "\r" || c === "\f") { i++; continue; }
      if (c === "-" && src[i + 1] === "-") { while (i < n && src[i] !== "\n") i++; continue; }
      if (c === "/" && src[i + 1] === "*") {
        let depth = 1, j = i + 2;
        while (j < n && depth > 0) {
          if (src[j] === "/" && src[j + 1] === "*") { depth++; j += 2; }
          else if (src[j] === "*" && src[j + 1] === "/") { depth--; j += 2; }
          else { if (src[j] === "\n") line++; j++; }
        }
        i = j; continue;
      }
      if (c === "'") {
        let j = i + 1, v = "";
        const l0 = line;
        while (j < n) {
          if (src[j] === "'") { if (src[j + 1] === "'") { v += "'"; j += 2; continue; } break; }
          if (src[j] === "\n") line++;
          v += src[j]; j++;
        }
        out.push({ k: "s", v, l: l0 });
        i = j + 1; continue;
      }
      if (c === '"') {
        let j = i + 1, v = "";
        while (j < n) {
          if (src[j] === '"') { if (src[j + 1] === '"') { v += '"'; j += 2; continue; } break; }
          v += src[j]; j++;
        }
        out.push({ k: "q", v, l: line });
        i = j + 1; continue;
      }
      if (c === "$") {
        const m = DOLLAR.exec(src.slice(i, i + 80));
        if (m) {
          const tag = m[0];
          let e = src.indexOf(tag, i + tag.length);
          if (e < 0) e = n;
          const inhalt = src.slice(i + tag.length, e);
          out.push({ k: "d", v: inhalt, l: line, tag });
          line += compte(src, i + tag.length, e);
          i = Math.min(n, e + tag.length); continue;
        }
        out.push({ k: "p", v: "$", l: line }); i++; continue;
      }
      if (ID0.test(c)) {
        let j = i + 1;
        while (j < n && IDN.test(src[j])) j++;
        out.push({ k: "w", v: src.slice(i, j).toLowerCase(), l: line });
        i = j; continue;
      }
      if (c >= "0" && c <= "9") {
        let j = i + 1;
        while (j < n && /[0-9]/.test(src[j])) j++;
        if (src[j] === "." && /[0-9]/.test(src[j + 1] || "")) { j++; while (j < n && /[0-9]/.test(src[j])) j++; }
        out.push({ k: "n", v: src.slice(i, j), l: line });
        i = j; continue;
      }
      if (c === ":" && src[i + 1] === ":") { out.push({ k: "p", v: "::", l: line }); i += 2; continue; }
      out.push({ k: "p", v: c, l: line });
      i++;
    }
    return out;
  }

  const isP = (t, v) => !!t && t.k === "p" && t.v === v;
  const isW = (t, v) => !!t && t.k === "w" && (v === undefined || t.v === v);

  function matchParen(T, i) {
    let d = 0;
    for (let j = i; j < T.length; j++) {
      if (T[j].k === "p") {
        if (T[j].v === "(") d++;
        else if (T[j].v === ")") { d--; if (d === 0) return j; }
      }
    }
    return T.length - 1;
  }

  /** Nom qualifie : mot|"q" ( . mot|"q" )*  -> {schema, name, next, line} ou null. */
  function parseQN(T, j) {
    const a = T[j];
    if (!a || (a.k !== "w" && a.k !== "q")) return null;
    let schema = null, name = a.v, k = j + 1;
    while (isP(T[k], ".") && T[k + 1] && (T[k + 1].k === "w" || T[k + 1].k === "q")) {
      schema = schema == null ? name : schema + "." + name;
      name = T[k + 1].v;
      k += 2;
    }
    return { schema, name, next: k, line: a.l, quoted: a.k === "q" };
  }

  const NICHT_TABELLE = new Set([
    "select", "set", "where", "values", "lateral", "only", "as", "on", "using", "when", "then", "else", "end",
    "and", "or", "not", "null", "true", "false", "table", "return", "returning", "into", "from", "join", "inner",
    "left", "right", "full", "cross", "natural", "group", "order", "limit", "offset", "having", "union",
    "intersect", "except", "loop", "if", "exists", "case", "with", "for", "do", "new", "old", "begin", "declare",
    "default", "in", "is", "like", "between", "array", "row",
  ]);

  function tabKey(qn, lesen) {
    if (qn.schema == null) {
      if (lesen && (qn.name.startsWith("pg_") || qn.name === "information_schema")) return "pg_catalog." + qn.name;
      return qn.name;
    }
    if (qn.schema === "public") return qn.name;
    return qn.schema + "." + qn.name;
  }

  // ------------------------------------------------------------
  //  Signature d'une fonction (types des arguments IN)
  // ------------------------------------------------------------
  const TYPEN = new Map([
    ["int", "integer"], ["int4", "integer"], ["int8", "bigint"], ["int2", "smallint"], ["bool", "boolean"],
    ["timestamp with time zone", "timestamptz"], ["timestamp without time zone", "timestamp"],
    ["character varying", "varchar"], ["double precision", "float8"], ["decimal", "numeric"],
    ["time with time zone", "timetz"], ["time without time zone", "time"],
  ]);
  const MEHRWORT = new Set(["double", "timestamp", "time", "character", "bit", "national"]);
  const MEHRWORT2 = new Set(["precision", "with", "without", "varying"]);

  function argGruppen(T, open, close) {
    const gruppen = [];
    let cur = [], d = 0;
    for (let j = open + 1; j < close; j++) {
      const t = T[j];
      if (t.k === "p" && (t.v === "(" || t.v === "[")) d++;
      if (t.k === "p" && (t.v === ")" || t.v === "]")) d--;
      if (d === 0 && isP(t, ",")) { gruppen.push(cur); cur = []; continue; }
      cur.push(t);
    }
    if (cur.length) gruppen.push(cur);
    return gruppen;
  }

  function signatur(T, open) {
    const close = matchParen(T, open);
    const typen = [];
    for (const g0 of argGruppen(T, open, close)) {
      // 1) couper au premier `default` / `=` de niveau 0
      let g = [], d = 0;
      for (const t of g0) {
        if (t.k === "p" && (t.v === "(" || t.v === "[")) d++;
        if (t.k === "p" && (t.v === ")" || t.v === "]")) d--;
        if (d === 0 && (isW(t, "default") || isP(t, "=") || isP(t, ":"))) break;
        g.push(t);
      }
      // 2) items : mots qualifies regroupes, suffixes [] et (n,m) ecartes
      const items = [];
      for (let j = 0; j < g.length; j++) {
        const t = g[j];
        if (t.k === "w" || t.k === "q") {
          let s = t.v;
          while (isP(g[j + 1], ".") && g[j + 2] && (g[j + 2].k === "w" || g[j + 2].k === "q")) { s += "." + g[j + 2].v; j += 2; }
          items.push(s);
        } else if (isP(t, "[")) { if (items.length) items[items.length - 1] += "[]"; while (j < g.length && !isP(g[j], "]")) j++; }
        else if (isP(t, "(")) { let dd = 0; while (j < g.length) { if (isP(g[j], "(")) dd++; if (isP(g[j], ")")) { dd--; if (dd === 0) break; } j++; } }
      }
      if (!items.length) continue;
      let mode = null;
      if (["in", "out", "inout", "variadic"].includes(items[0]) && items.length > 1) mode = items.shift();
      if (mode === "out") continue;
      if (items.length >= 2) {
        const typStart = MEHRWORT.has(items[0]) && MEHRWORT2.has(items[1]);
        if (!typStart) items.shift(); // le premier mot est le NOM de l'argument
      }
      let ty = items.join(" ").replace(/\bpublic\./g, "").replace(/\bpg_catalog\./g, "");
      ty = TYPEN.get(ty) || ty;
      typen.push(ty);
    }
    return { typen, text: typen.join(", "), end: close };
  }

  // ============================================================
  //  2) ANALYSE D'UN CORPS (jetons) : ecritures, lectures, appels
  // ============================================================
  const STOP_FROM = new Set([
    "where", "group", "order", "limit", "offset", "having", "window", "union", "intersect", "except", "returning",
    "for", "into", "on", "using", "join", "inner", "left", "right", "full", "cross", "natural", "set", "loop",
    "then", "else", "end", "and", "or", "when", "fetch", "tablesample", "select", "values", "with",
  ]);
  const FROM_NICHT_QUELLE = new Set(["extract", "substring", "trim", "overlay", "position", "normalize"]);
  const KEIN_AUFRUF_VOR = new Set(["into", "update", "table", "truncate", "on", "references", "function", "procedure", "trigger", "only", "type", "index"]);

  function neuesErgebnis() {
    return { w: new Map(), r: new Set(), c: new Set(), dyn: new Set() };
  }
  function addW(res, key, op) {
    if (!res.w.has(key)) res.w.set(key, new Set());
    res.w.get(key).add(op);
  }
  function merge(a, b) {
    for (const [k, ops] of b.w) for (const o of ops) addW(a, k, o);
    for (const x of b.r) a.r.add(x);
    for (const x of b.c) a.c.add(x);
    for (const x of b.dyn) a.dyn.add(x);
  }

  /** Litteral de `execute` : chaines adjacentes et `||` ; au premier element non litteral -> __dyn__. */
  function litteralAb(T, j, ende) {
    let text = "", partiell = false, k = j;
    while (k < ende) {
      const t = T[k];
      if (t.k === "s") { text += t.v; k++; continue; }
      if (t.k === "d") { text += t.v; k++; continue; }
      if (isP(t, "|") && isP(T[k + 1], "|")) { k += 2; continue; }
      partiell = true; break;
    }
    if (partiell) text += "__dyn__";
    return { text, partiell, line: T[j] ? T[j].l : 0 };
  }

  /** format('...%I...', a, b) : remplace les %I %s %L par les arguments resolus (litteraux / env). */
  function formatErsetzen(vorlage, argTokens, env) {
    const args = argTokens.map((g) => {
      if (g.length === 1 && g[0].k === "s") return g[0].v;
      if (g.length === 1 && g[0].k === "w" && env && Object.prototype.hasOwnProperty.call(env, g[0].v)) return env[g[0].v];
      return null;
    });
    let ai = 0;
    return vorlage.replace(/%(?:(\d+)\$)?([IsLl%])/g, (m, pos, typ) => {
      if (typ === "%") return "%";
      const idx = pos ? Number(pos) - 1 : ai++;
      const v = args[idx];
      if (v == null) return "__dyn__";
      return typ === "L" ? "'" + String(v).replace(/'/g, "''") + "'" : String(v);
    });
  }

  /** Analyse des jetons d'un corps SQL/plpgsql. */
  function analysiere(T, bekannt, tiefe = 0) {
    const res = neuesErgebnis();
    const cte = new Set();
    // --- noms locaux : CTE (with x as (...)) et tables temporaires
    for (let i = 0; i < T.length; i++) {
      if (isW(T[i], "with") && !isP(T[i - 1], ".")) {
        let j = i + 1;
        if (isW(T[j], "recursive")) j++;
        for (;;) {
          const a = T[j];
          if (!a || (a.k !== "w" && a.k !== "q")) break;
          let k = j + 1;
          if (isP(T[k], "(")) k = matchParen(T, k) + 1;
          if (!isW(T[k], "as")) break;
          k++;
          if (isW(T[k], "not")) k++;
          if (isW(T[k], "materialized")) k++;
          if (!isP(T[k], "(")) break;
          cte.add(a.v);
          k = matchParen(T, k) + 1;
          if (isP(T[k], ",")) { j = k + 1; continue; }
          break;
        }
      }
      if (isW(T[i], "create") && (isW(T[i + 1], "temp") || isW(T[i + 1], "temporary")) && isW(T[i + 2], "table")) {
        let j = i + 3;
        if (isW(T[j], "if") && isW(T[j + 1], "not") && isW(T[j + 2], "exists")) j += 3;
        const qn = parseQN(T, j);
        if (qn) cte.add(qn.name);
      }
    }
    const lokal = (qn) => qn.schema === "pg_temp" || (qn.schema == null && cte.has(qn.name));
    const dynName = (qn) => qn.name.startsWith("__dyn__");

    const schreibe = (qn, op) => {
      if (!qn || lokal(qn) || NICHT_TABELLE.has(qn.name) && qn.schema == null) return;
      if (dynName(qn)) { res.dyn.add(op + ":dynamisch"); return; }
      addW(res, tabKey(qn, false), op);
    };
    const lese = (qn) => {
      if (!qn || lokal(qn)) return;
      if (qn.schema == null && NICHT_TABELLE.has(qn.name)) return;
      if (dynName(qn)) { res.dyn.add("select:dynamisch"); return; }
      res.r.add(tabKey(qn, true));
    };

    const fromItem = (j) => {
      let k = j;
      if (isW(T[k], "lateral")) k++;
      if (isW(T[k], "only")) k++;
      const t = T[k];
      if (!t) return k;
      if (isP(t, "(")) return matchParen(T, k) + 1;
      const qn = parseQN(T, k);
      if (!qn) return k;
      if (isP(T[qn.next], "(")) return qn.next; // fonction dans FROM : un appel, pas une table
      lese(qn);
      return qn.next;
    };
    const fromListe = (j) => {
      let k = fromItem(j);
      for (;;) {
        // sauter alias / (colonnes) jusqu'a `,` ou un mot d'arret, au meme niveau
        while (k < T.length) {
          const t = T[k];
          if (isP(t, "(")) { k = matchParen(T, k) + 1; continue; }
          if (isP(t, ",") || isP(t, ";") || isP(t, ")")) break;
          if (t.k === "w" && STOP_FROM.has(t.v)) break;
          k++;
        }
        if (isP(T[k], ",")) { k = fromItem(k + 1); continue; }
        break;
      }
    };

    const stack = [];
    const skipFrom = new Set();
    let letzteInsert = null;
    for (let i = 0; i < T.length; i++) {
      const t = T[i];
      if (t.k === "p") {
        if (t.v === "(") stack.push(T[i - 1] && T[i - 1].k === "w" ? T[i - 1].v : null);
        else if (t.v === ")") stack.pop();
        continue;
      }
      if (t.k !== "w") continue;
      if (isP(T[i - 1], ".")) continue; // partie d'un nom qualifie / champ d'enregistrement
      switch (t.v) {
        case "insert": {
          if (isW(T[i + 1], "into")) {
            const qn = parseQN(T, i + 2);
            if (qn) { schreibe(qn, "insert"); letzteInsert = qn; }
          }
          break;
        }
        case "conflict": {
          if (isW(T[i - 1], "on") && letzteInsert) {
            for (let j = i + 1; j < T.length; j++) {
              if (isP(T[j], ";")) break;
              if (isW(T[j], "do")) { if (isW(T[j + 1], "update")) schreibe(letzteInsert, "update"); break; }
            }
          }
          break;
        }
        case "update": {
          let j = i + 1;
          if (isW(T[j], "only")) j++;
          const qn = parseQN(T, j);
          if (!qn || (qn.schema == null && NICHT_TABELLE.has(qn.name))) break;
          j = qn.next;
          if (isP(T[j], "*")) j++;
          if (isW(T[j], "as")) j++;
          if (T[j] && (T[j].k === "w" || T[j].k === "q") && !isW(T[j], "set")) j++;
          if (isW(T[j], "set")) schreibe(qn, "update");
          break;
        }
        case "delete": {
          if (isW(T[i + 1], "from")) {
            skipFrom.add(i + 1);
            let j = i + 2;
            if (isW(T[j], "only")) j++;
            const qn = parseQN(T, j);
            if (qn) {
              schreibe(qn, "delete");
              let k = qn.next;
              while (k < T.length && !isP(T[k], ";") && !isP(T[k], ")") && !isW(T[k], "where") && !isW(T[k], "using") && !isW(T[k], "returning")) k++;
              if (isW(T[k], "using")) fromListe(k + 1);
            }
          }
          break;
        }
        case "truncate": {
          let j = i + 1;
          if (isW(T[j], "table")) j++;
          if (isW(T[j], "only")) j++;
          for (;;) {
            const qn = parseQN(T, j);
            if (!qn) break;
            schreibe(qn, "truncate");
            j = qn.next;
            if (isP(T[j], ",")) { j++; continue; }
            break;
          }
          break;
        }
        case "merge": {
          if (isW(T[i + 1], "into")) {
            const qn = parseQN(T, i + 2);
            if (qn) { schreibe(qn, "insert"); schreibe(qn, "update"); schreibe(qn, "delete"); }
          }
          break;
        }
        case "from": {
          if (skipFrom.has(i)) break;
          if (isW(T[i - 1], "distinct")) break; // is [not] distinct from
          const top = stack.length ? stack[stack.length - 1] : null;
          if (top && FROM_NICHT_QUELLE.has(top)) break; // extract(x from y), substring(...)
          fromListe(i + 1);
          break;
        }
        case "join": {
          fromItem(i + 1);
          break;
        }
        case "execute": {
          let j = i + 1;
          if (isW(T[j], "format") && isP(T[j + 1], "(")) {
            const close = matchParen(T, j + 1);
            const gr = argGruppen(T, j + 1, close);
            const first = gr[0] || [];
            const lit = litteralAb(first, 0, first.length);
            if (!first.length || (first[0].k !== "s" && first[0].k !== "d")) { res.dyn.add("execute:?"); break; }
            const sql = formatErsetzen(lit.text, gr.slice(1), null);
            unterSql(sql, T[i].l, res, bekannt, tiefe);
          } else if (T[j] && (T[j].k === "s" || T[j].k === "d")) {
            let ende = j;
            while (ende < T.length && (T[ende].k === "s" || T[ende].k === "d" || (isP(T[ende], "|") && isP(T[ende + 1], "|")) || (isP(T[ende], "|") && isP(T[ende - 1], "|")))) ende++;
            const lit = litteralAb(T, j, ende);
            // `execute 'truncate table ' || liste` : une suite non litterale suit
            const weiter = T[ende] && !isP(T[ende], ";") && !isW(T[ende], "into") && !isW(T[ende], "using");
            unterSql(lit.text + (weiter ? "__dyn__" : ""), T[i].l, res, bekannt, tiefe);
          } else if (T[j]) {
            res.dyn.add("execute:?");
          }
          break;
        }
        case "public": {
          // appel qualifie : public.nom(
          if (isP(T[i + 1], ".") && T[i + 2] && (T[i + 2].k === "w" || T[i + 2].k === "q") && isP(T[i + 3], "(")) {
            const prev = T[i - 1];
            if (!(prev && prev.k === "w" && KEIN_AUFRUF_VOR.has(prev.v))) res.c.add(T[i + 2].v);
          }
          break;
        }
        default: {
          // appel non qualifie d'une fonction publique connue : nom(
          if (bekannt && bekannt.has(t.v) && isP(T[i + 1], "(")) {
            const prev = T[i - 1];
            if (!(prev && prev.k === "w" && KEIN_AUFRUF_VOR.has(prev.v)) && !isP(prev, ".")) res.c.add(t.v);
          }
        }
      }
    }
    return res;
  }

  /** SQL dynamique (chaine d'un execute) : lexer, analyser, fusionner. */
  const DDL_ANFANG = new Set(["create", "alter", "drop", "grant", "revoke", "comment", "set", "reset", "notify"]);
  function unterSql(sql, zeile, res, bekannt, tiefe) {
    if (tiefe > 3) return;
    const T = lexSql(sql, zeile);
    // Une chaine DDL (create policy ... using (... public.authorize(...))) ne CALLE rien :
    // elle pose un objet dont le corps s'executera plus tard. On ne l'analyse pas.
    if (T.length && T[0].k === "w" && DDL_ANFANG.has(T[0].v)) return;
    merge(res, analysiere(T, bekannt, tiefe + 1));
  }

  // ============================================================
  //  3) LES MIGRATIONS : fonctions, triggers, blocs do
  // ============================================================
  function splitStmts(T) {
    const out = [];
    let cur = [];
    for (const t of T) {
      if (t.k === "p" && t.v === ";") { if (cur.length) out.push(cur); cur = []; continue; }
      cur.push(t);
    }
    if (cur.length) out.push(cur);
    return out;
  }

  /** create [or replace] function <qn> ( ... ) ... -> {schema,name,sig,...} */
  function parseCreateFunction(S) {
    let i = 1;
    if (isW(S[i], "or") && isW(S[i + 1], "replace")) i += 2;
    if (!isW(S[i], "function")) return null;
    i++;
    const qn = parseQN(S, i);
    if (!qn || !isP(S[qn.next], "(")) return null;
    const sg = signatur(S, qn.next);
    let securityDefiner = false, trigger = false, bodyTok = null, sprache = null;
    for (let j = sg.end + 1; j < S.length; j++) {
      const t = S[j];
      if (isW(t, "security") && isW(S[j + 1], "definer")) securityDefiner = true;
      if (isW(t, "returns") && isW(S[j + 1], "trigger")) trigger = true;
      if (isW(t, "language") && S[j + 1] && S[j + 1].k === "w") sprache = S[j + 1].v;
      if (isW(t, "as") && S[j + 1] && (S[j + 1].k === "d" || S[j + 1].k === "s") && !bodyTok) bodyTok = S[j + 1];
    }
    return { schema: qn.schema, name: qn.name, sig: sg, zeile: S[0].l, securityDefiner, trigger, bodyTok, sprache };
  }

  /** drop function [if exists] a(..), b(..) [cascade] -> [{schema,name,sigText|null}] */
  function parseDropFunction(S) {
    let i = 2;
    if (isW(S[i], "if") && isW(S[i + 1], "exists")) i += 2;
    const out = [];
    for (;;) {
      const qn = parseQN(S, i);
      if (!qn) break;
      let sigText = null, next = qn.next;
      if (isP(S[next], "(")) { const sg = signatur(S, next); sigText = sg.text; next = sg.end + 1; }
      out.push({ schema: qn.schema, name: qn.name, sigText });
      if (isP(S[next], ",")) { i = next + 1; continue; }
      break;
    }
    return out;
  }

  /** create [or replace] [constraint] trigger <name> <timing> <events> on <table> ... execute function <fn>() */
  function parseCreateTrigger(S) {
    let i = 1;
    if (isW(S[i], "or") && isW(S[i + 1], "replace")) i += 2;
    if (isW(S[i], "constraint")) i++;
    if (!isW(S[i], "trigger")) return null;
    i++;
    const nameTok = S[i];
    if (!nameTok || (nameTok.k !== "w" && nameTok.k !== "q")) return null;
    const name = nameTok.v;
    i++;
    const ereig = [];
    let onIdx = -1;
    for (let j = i; j < S.length; j++) {
      const t = S[j];
      if (isW(t, "on")) { onIdx = j; break; }
      if (isW(t, "of")) { // update of a, b, c
        j++;
        while (j < S.length && !isW(S[j], "on") && !isW(S[j], "or")) j++;
        if (isW(S[j], "on")) { onIdx = j; break; }
        continue;
      }
      if (isW(t, "insert") || isW(t, "update") || isW(t, "delete") || isW(t, "truncate")) ereig.push(t.v);
    }
    if (onIdx < 0) return null;
    const qn = parseQN(S, onIdx + 1);
    if (!qn) return null;
    let fn = null;
    for (let j = qn.next; j < S.length; j++) {
      if (isW(S[j], "execute") && (isW(S[j + 1], "function") || isW(S[j + 1], "procedure"))) {
        const f = parseQN(S, j + 2);
        if (f) fn = f.schema == null || f.schema === "public" ? f.name : f.schema + "." + f.name;
        break;
      }
    }
    const ordnung = ["insert", "update", "delete", "truncate"];
    const events = ordnung.filter((e) => ereig.includes(e));
    const tabelle = qn.schema == null || qn.schema === "public" ? qn.name : qn.schema + "." + qn.name;
    return { name, table: tabelle, fn, ereignisse: events, zeile: S[0].l };
  }

  function parseDropTrigger(S) {
    let i = 2;
    if (isW(S[i], "if") && isW(S[i + 1], "exists")) i += 2;
    const nameTok = S[i];
    if (!nameTok || (nameTok.k !== "w" && nameTok.k !== "q")) return null;
    if (!isW(S[i + 1], "on")) return null;
    const qn = parseQN(S, i + 2);
    if (!qn) return null;
    return { name: nameTok.v, table: qn.schema == null || qn.schema === "public" ? qn.name : qn.schema + "." + qn.name };
  }

  // --- bloc do : interpretation minimale (boucles sur tableaux litteraux + execute)
  function schleifenEnde(T, loopIdx) {
    let d = 1;
    for (let j = loopIdx + 1; j < T.length; j++) {
      if (isW(T[j], "loop") && !isW(T[j - 1], "end")) d++;
      else if (isW(T[j], "end") && isW(T[j + 1], "loop")) { d--; if (d === 0) return j; }
    }
    return T.length;
  }

  function schleifenWerte(T, a, b) {
    // array [ 'x', 'y', ... ] dans T[a..b[
    for (let j = a; j < b; j++) {
      if (isW(T[j], "array") && isP(T[j + 1], "[")) {
        const werte = [];
        let ok = true;
        for (let k = j + 2; k < b && !isP(T[k], "]"); k++) {
          if (T[k].k === "s") werte.push(T[k].v);
          else if (isP(T[k], ",")) continue;
          else { ok = false; break; }
        }
        return ok ? werte : null;
      }
    }
    return null;
  }

  /** Interprete un bloc do : appelle emit(kind, daten) pour chaque instruction DDL rencontree. */
  function interpretiereDo(T, a, b, env, emit, ctx) {
    let i = a;
    while (i < b) {
      const t = T[i];
      // boucle avec variable : foreach v in array array[...] loop / for v in select unnest(array[...]) loop
      if ((isW(t, "foreach") || isW(t, "for")) && T[i + 1] && T[i + 1].k === "w" && isW(T[i + 2], "in")) {
        let L = i + 3;
        while (L < b && !isW(T[L], "loop")) L++;
        const E = schleifenEnde(T, L);
        const werte = schleifenWerte(T, i + 3, L);
        const v = T[i + 1].v;
        if (werte) for (const w of werte) interpretiereDo(T, L + 1, Math.min(E, b), { ...env, [v]: w }, emit, ctx);
        else interpretiereDo(T, L + 1, Math.min(E, b), { ...env, [v]: null }, emit, ctx);
        i = E + 2;
        continue;
      }
      if (isW(t, "execute") && !isP(T[i - 1], ".")) {
        let j = i + 1;
        let sql = null, line = t.l;
        if (isW(T[j], "format") && isP(T[j + 1], "(")) {
          const close = matchParen(T, j + 1);
          const gr = argGruppen(T, j + 1, close);
          const first = gr[0] || [];
          if (first.length && (first[0].k === "s" || first[0].k === "d")) {
            const lit = litteralAb(first, 0, first.length);
            sql = formatErsetzen(lit.text, gr.slice(1), env);
            line = first[0].l;
          }
          i = close + 1;
        } else if (T[j] && (T[j].k === "s" || T[j].k === "d")) {
          let ende = j;
          while (ende < b && (T[ende].k === "s" || T[ende].k === "d")) ende++;
          const lit = litteralAb(T, j, ende);
          sql = lit.text; line = T[j].l;
          i = ende;
        } else { i++; }
        if (sql != null) emit("sql", { sql, line });
        continue;
      }
      // DDL statique : alter publication ... add table ...
      if (isW(t, "alter") && isW(T[i + 1], "publication") && !isP(T[i - 1], ".")) {
        let e = i;
        while (e < b && !isP(T[e], ";")) e++;
        emit("stmt", { tokens: T.slice(i, e) });
        i = e + 1;
        continue;
      }
      // DDL statique : create [or replace] [constraint] trigger / function ; drop trigger / function
      if ((isW(t, "create") || isW(t, "drop")) && !isP(T[i - 1], ".")) {
        let j = i + 1;
        if (isW(t, "create") && isW(T[j], "or") && isW(T[j + 1], "replace")) j += 2;
        if (isW(t, "create") && isW(T[j], "constraint")) j++;
        if (isW(T[j], "trigger") || isW(T[j], "function")) {
          let e = i;
          while (e < b && !isP(T[e], ";")) e++;
          emit("stmt", { tokens: T.slice(i, e) });
          i = e + 1;
          continue;
        }
      }
      i++;
    }
  }

  // ------------------------------------------------------------
  //  Lecture des migrations
  // ------------------------------------------------------------
  function lesMigrationen(racine) {
    const dir = join(racine, "supabase", "migrations");
    const dateien = existsSync(dir) ? readdirSync(dir).filter((n) => n.endsWith(".sql")).sort(cmp) : [];
    // ordre des evenements : fichier, puis ordre d'apparition
    const ereignisse = []; // {typ:'fn'|'dropfn'|'trg'|'droptrg', ...}
    const grenzen = { dynamischeTrigger: [], unbekannteDrops: [] };
    for (const n of dateien) {
      const pfad = "supabase/migrations/" + n;
      const text = lire(join(dir, n));
      const T = lexSql(text);
      const verarbeite = (S, zeileOverride) => {
        if (!S.length || S[0].k !== "w") return;
        if (S[0].v === "create") {
          let j = 1;
          if (isW(S[j], "or") && isW(S[j + 1], "replace")) j += 2;
          if (isW(S[j], "function")) {
            const f = parseCreateFunction(S);
            if (f && (f.schema == null || f.schema === "public")) ereignisse.push({ typ: "fn", datei: pfad, ...f, zeile: zeileOverride ?? f.zeile });
          } else if (isW(S[j], "trigger") || (isW(S[j], "constraint") && isW(S[j + 1], "trigger"))) {
            const tr = parseCreateTrigger(S);
            if (tr) ereignisse.push({ typ: "trg", datei: pfad, ...tr, zeile: zeileOverride ?? tr.zeile });
          }
        } else if (S[0].v === "drop") {
          if (isW(S[1], "function")) {
            for (const d of parseDropFunction(S)) if (d.schema == null || d.schema === "public") ereignisse.push({ typ: "dropfn", datei: pfad, name: d.name, sigText: d.sigText, zeile: S[0].l });
          } else if (isW(S[1], "trigger")) {
            const d = parseDropTrigger(S);
            if (d) ereignisse.push({ typ: "droptrg", datei: pfad, name: d.name, table: d.table, zeile: S[0].l });
          }
        } else if (S[0].v === "alter" && isW(S[1], "publication")) {
          // alter publication <nom> add|drop table a, b
          const pub = S[2] && S[2].v;
          const op = S[3] && S[3].v;
          if ((op === "add" || op === "drop") && isW(S[4], "table")) {
            let j = 5;
            for (;;) {
              if (isW(S[j], "only")) j++;
              const qn = parseQN(S, j);
              if (!qn) break;
              ereignisse.push({ typ: "pub", datei: pfad, pub, op, table: qn.schema == null || qn.schema === "public" ? qn.name : qn.schema + "." + qn.name, zeile: S[0].l });
              j = qn.next;
              if (isP(S[j], ",")) { j++; continue; }
              break;
            }
          }
        } else if (S[0].v === "do") {
          const body = S.find((t) => t.k === "d");
          if (!body) return;
          const B = lexSql(body.v, body.l);
          interpretiereDo(B, 0, B.length, {}, (kind, daten) => {
            if (kind === "stmt") verarbeite(daten.tokens);
            else if (kind === "sql") {
              if (daten.sql.includes("__dyn__") && /\b(create|drop)\s+(or\s+replace\s+)?(constraint\s+)?(trigger|function)\b/i.test(daten.sql)) {
                grenzen.dynamischeTrigger.push({ datei: pfad, zeile: daten.line, sql: daten.sql.replace(/\s+/g, " ").slice(0, 120) });
                return;
              }
              const U = lexSql(daten.sql, daten.line);
              for (const s of splitStmts(U)) verarbeite(s, daten.line);
            }
          }, {});
        }
      };
      for (const S of splitStmts(T)) verarbeite(S);
    }
    return { ereignisse, grenzen };
  }

  const KANON = (s) => s.replace(/\s+/g, " ").trim();

  function baueFunktionenUndTrigger(racine) {
    const { ereignisse, grenzen } = lesMigrationen(racine);
    // --- fonctions : cle = nom + signature ; la derniere definition l'emporte
    const fns = new Map(); // key -> {def, entfernt}
    const namenBekannt = new Set();
    for (const e of ereignisse) {
      if (e.typ === "fn") {
        namenBekannt.add(e.name);
        fns.set(e.name + "(" + e.sig.text + ")", { def: e, entfernt: false });
      } else if (e.typ === "dropfn") {
        const gleiche = [...fns.entries()].filter(([, v]) => v.def.name === e.name);
        let ziel = null;
        if (e.sigText != null) ziel = gleiche.find(([k]) => k === e.name + "(" + e.sigText + ")") || null;
        if (!ziel) {
          const lebend = gleiche.filter(([, v]) => !v.entfernt);
          if (e.sigText == null && lebend.length) { for (const [, v] of lebend) v.entfernt = true; continue; }
          if (lebend.length === 1) ziel = lebend[0];
        }
        if (ziel) ziel[1].entfernt = true;
        else grenzen.unbekannteDrops.push({ datei: e.datei, zeile: e.zeile, name: e.name, signatur: e.sigText });
      }
    }
    // --- analyse des corps des definitions gagnantes
    const funktionen = [];
    for (const [, v] of fns) {
      const d = v.def;
      let res = neuesErgebnis();
      if (d.bodyTok) {
        const B = lexSql(d.bodyTok.v, d.bodyTok.l);
        res = analysiere(B, namenBekannt);
      }
      const schreibt = sortedArr(res.w.keys());
      const liest = sortedArr([...res.r].filter((x) => !res.w.has(x)));
      const ruft = sortedArr([...res.c].filter((x) => x !== d.name));
      const schreibtArt = {};
      for (const k of schreibt) schreibtArt[k] = sortedArr(res.w.get(k));
      const eintrag = {
        name: d.name,
        datei: d.datei,
        zeile: d.zeile,
        schreibt,
        liest,
        ruft,
        securityDefiner: d.securityDefiner,
        signatur: d.sig.text,
        schreibtArt,
      };
      if (d.trigger) eintrag.triggerFunktion = true;
      if (res.dyn.size) eintrag.dynamisch = sortedArr(res.dyn);
      if (v.entfernt) eintrag.entfernt = true;
      funktionen.push(eintrag);
    }
    funktionen.sort((a, b) => cmp(a.name, b.name) || cmp(a.signatur, b.signatur));

    // --- triggers : cle = table + nom
    const trgs = new Map();
    for (const e of ereignisse) {
      if (e.typ === "trg") trgs.set(e.table + "\u0000" + e.name, { def: e, entfernt: false });
      else if (e.typ === "droptrg") {
        const v = trgs.get(e.table + "\u0000" + e.name);
        if (v) v.entfernt = true;
      }
    }
    const trigger = [];
    for (const [, v] of trgs) {
      const d = v.def;
      const t = { name: d.name, table: d.table, fn: d.fn, datei: d.datei, zeile: d.zeile, ereignisse: d.ereignisse };
      if (v.entfernt) t.entfernt = true;
      trigger.push(t);
    }
    trigger.sort((a, b) => cmp(a.table, b.table) || cmp(a.name, b.name));
    const publikation = new Set();
    for (const e of ereignisse) {
      if (e.typ !== "pub" || e.pub !== "supabase_realtime") continue;
      if (e.op === "add") publikation.add(e.table); else publikation.delete(e.table);
    }
    grenzen.dynamischeTrigger.sort((a, b) => cmp(a.datei, b.datei) || a.zeile - b.zeile);
    grenzen.unbekannteDrops.sort((a, b) => cmp(a.datei, b.datei) || a.zeile - b.zeile);
    return { funktionen, trigger, grenzen, publikation };
  }

  // ============================================================
  //  4) LEXEUR JAVASCRIPT (assez pour .rpc / .from / KARTE)
  // ============================================================
  const RE_VOR_ID = new Set(["return", "typeof", "case", "in", "of", "delete", "void", "throw", "new", "else", "do", "yield", "await", "instanceof"]);

  function lexJs(src) {
    const T = [];
    const n = src.length;
    let i = 0, line = 1;
    const prev = () => (T.length ? T[T.length - 1] : null);
    // saute un gabarit `...` ; rend {end, interp, lines}
    const gabarit = (start) => {
      let j = start + 1, interp = false, lines = 0;
      while (j < n) {
        const c = src[j];
        if (c === "\\") { if (src[j + 1] === "\n") lines++; j += 2; continue; }
        if (c === "`") return { end: j + 1, interp, lines };
        if (c === "\n") lines++;
        if (c === "$" && src[j + 1] === "{") {
          interp = true;
          j += 2;
          let d = 1;
          while (j < n && d > 0) {
            const e = src[j];
            if (e === "{") d++;
            else if (e === "}") d--;
            else if (e === "\n") lines++;
            else if (e === "`") { const g = gabarit(j); lines += g.lines; j = g.end; continue; }
            else if (e === "'" || e === '"') {
              let k = j + 1;
              while (k < n && src[k] !== e && src[k] !== "\n") { if (src[k] === "\\") k++; k++; }
              j = k + 1; continue;
            }
            j++;
          }
          continue;
        }
        j++;
      }
      return { end: n, interp, lines };
    };
    while (i < n) {
      const c = src[i];
      if (c === "\n") { line++; i++; continue; }
      if (c === " " || c === "\t" || c === "\r") { i++; continue; }
      if (c === "/" && src[i + 1] === "/") { while (i < n && src[i] !== "\n") i++; continue; }
      if (c === "/" && src[i + 1] === "*") {
        let j = i + 2;
        while (j < n && !(src[j] === "*" && src[j + 1] === "/")) { if (src[j] === "\n") line++; j++; }
        i = j + 2; continue;
      }
      if (c === "'" || c === '"') {
        let j = i + 1, ok = false, v = "";
        while (j < n && src[j] !== "\n") {
          if (src[j] === "\\") { v += src[j + 1] || ""; j += 2; continue; }
          if (src[j] === c) { ok = true; break; }
          v += src[j]; j++;
        }
        if (ok) { T.push({ k: "str", v, l: line }); i = j + 1; continue; }
        T.push({ k: "p", v: c, l: line }); i++; continue;
      }
      if (c === "`") {
        const g = gabarit(i);
        if (g.interp) T.push({ k: "tpl", v: src.slice(i + 1, g.end - 1), l: line });
        else T.push({ k: "str", v: src.slice(i + 1, g.end - 1), l: line });
        line += g.lines;
        i = g.end; continue;
      }
      if (c === "/") {
        const p = prev();
        const regexOk = !p || (p.k === "p" && !")]}".includes(p.v)) || (p.k === "id" && RE_VOR_ID.has(p.v));
        if (regexOk) {
          let j = i + 1, inKlasse = false, found = false;
          while (j < n && src[j] !== "\n") {
            const e = src[j];
            if (e === "\\") { j += 2; continue; }
            if (e === "[") inKlasse = true;
            else if (e === "]") inKlasse = false;
            else if (e === "/" && !inKlasse) { found = true; break; }
            j++;
          }
          if (found) {
            j++;
            while (j < n && /[a-z]/.test(src[j])) j++;
            T.push({ k: "re", v: "", l: line });
            i = j; continue;
          }
        }
        T.push({ k: "p", v: "/", l: line }); i++; continue;
      }
      if (/[A-Za-z_$]/.test(c) || c > "\u007f") {
        let j = i + 1;
        while (j < n && (/[A-Za-z0-9_$]/.test(src[j]) || src[j] > "\u007f")) j++;
        T.push({ k: "id", v: src.slice(i, j), l: line });
        i = j; continue;
      }
      if (c >= "0" && c <= "9") {
        let j = i + 1;
        while (j < n && /[0-9A-Za-z_.]/.test(src[j])) j++;
        T.push({ k: "num", v: src.slice(i, j), l: line });
        i = j; continue;
      }
      T.push({ k: "p", v: c, l: line });
      i++;
    }
    return T;
  }

  const jp = (t, v) => !!t && t.k === "p" && t.v === v;
  const ji = (t, v) => !!t && t.k === "id" && (v === undefined || t.v === v);

  function jMatch(T, i) {
    let d = 0;
    for (let j = i; j < T.length; j++) {
      const t = T[j];
      if (t.k !== "p") continue;
      if (t.v === "(" || t.v === "[" || t.v === "{") d++;
      else if (t.v === ")" || t.v === "]" || t.v === "}") { d--; if (d === 0) return j; }
    }
    return T.length - 1;
  }

  /** Groupes d'arguments entre T[open] et T[close] : [[a,b[, ...]. */
  function jArgs(T, open, close) {
    const out = [];
    let a = open + 1, d = 0;
    for (let j = open + 1; j < close; j++) {
      const t = T[j];
      if (t.k === "p") {
        if (t.v === "(" || t.v === "[" || t.v === "{") d++;
        else if (t.v === ")" || t.v === "]" || t.v === "}") d--;
        else if (t.v === "," && d === 0) { out.push([a, j]); a = j + 1; }
      }
    }
    if (a < close) out.push([a, close]);
    return out;
  }

  // --- fonctions d'un fichier (pour resoudre les wrappers)
  const KW_NON_FN = new Set(["if", "for", "while", "switch", "catch", "with", "function", "return", "typeof", "await", "else"]);
  function findeFunktionen(T) {
    const fns = [];
    const params = (open) => {
      const close = jMatch(T, open);
      const ps = [];
      for (const [a, b] of jArgs(T, open, close)) {
        let k = a;
        if (jp(T[k], ".") && jp(T[k + 1], ".") && jp(T[k + 2], ".")) k += 3;
        if (ji(T[k]) ) ps.push(T[k].v); else ps.push(null);
      }
      return { ps, close };
    };
    const arrowBody = (after) => {
      // after = index du jeton apres `=>`
      if (jp(T[after], "{")) return { s: after, e: jMatch(T, after) };
      let d = 0, j = after;
      for (; j < T.length; j++) {
        const t = T[j];
        if (t.k === "p") {
          if (t.v === "(" || t.v === "[" || t.v === "{") d++;
          else if (t.v === ")" || t.v === "]" || t.v === "}") { if (d === 0) break; d--; }
          else if ((t.v === ";" || t.v === ",") && d === 0) break;
        }
      }
      return { s: after, e: j - 1 };
    };
    for (let i = 0; i < T.length; i++) {
      const t = T[i];
      // function NAME ( ... ) {
      if (ji(t, "function")) {
        let j = i + 1;
        if (jp(T[j], "*")) j++;
        let name = null;
        if (ji(T[j]) && jp(T[j + 1], "(")) { name = T[j].v; j++; }
        if (jp(T[j], "(")) {
          const { ps, close } = params(j);
          if (jp(T[close + 1], "{")) fns.push({ name, params: ps, s: close + 1, e: jMatch(T, close + 1), decl: i });
        }
        continue;
      }
      // const NAME = [async] ( ... ) => | const NAME = [async] x =>
      if ((ji(t, "const") || ji(t, "let") || ji(t, "var")) && ji(T[i + 1]) && jp(T[i + 2], "=")) {
        let j = i + 3;
        if (ji(T[j], "async")) j++;
        if (jp(T[j], "(")) {
          const { ps, close } = params(j);
          if (jp(T[close + 1], "=") && jp(T[close + 2], ">")) {
            const b = arrowBody(close + 3);
            fns.push({ name: T[i + 1].v, params: ps, s: b.s, e: b.e, decl: i });
          }
        } else if (ji(T[j]) && jp(T[j + 1], "=") && jp(T[j + 2], ">")) {
          const b = arrowBody(j + 3);
          fns.push({ name: T[i + 1].v, params: [T[j].v], s: b.s, e: b.e, decl: i });
        }
        continue;
      }
      // methode / propriete : NAME ( ... ) {   ou   NAME : [async] ( ... ) =>
      if (ji(t) && !KW_NON_FN.has(t.v) && jp(T[i + 1], "(") && !jp(T[i - 1], ".")) {
        const { ps, close } = params(i + 1);
        if (jp(T[close + 1], "{") && (jp(T[i - 1], ",") || jp(T[i - 1], "{") || ji(T[i - 1], "async") || jp(T[i - 1], "}") || ji(T[i - 1], "static") || ji(T[i - 1], "get") || ji(T[i - 1], "set"))) {
          fns.push({ name: t.v, params: ps, s: close + 1, e: jMatch(T, close + 1), decl: i });
        }
        continue;
      }
      if (ji(t) && jp(T[i + 1], ":")) {
        let j = i + 2;
        if (ji(T[j], "async")) j++;
        if (jp(T[j], "(")) {
          const { ps, close } = params(j);
          if (jp(T[close + 1], "=") && jp(T[close + 2], ">")) {
            const b = arrowBody(close + 3);
            fns.push({ name: t.v, params: ps, s: b.s, e: b.e, decl: i });
          }
        }
      }
    }
    return fns;
  }

  /** Litteraux affectes a `name` dans T[s..e] : `name = expr` (const/let/var ou simple affectation).
   *  Valeurs : le premier jeton de l'initialiseur, les branches `? "a" : "b"` et les replis `|| "a"` / `?? "a"`
   *  au niveau 0 (les chaines d'une comparaison `x === "a"` ne sont PAS des valeurs). */
  function zuweisungen(T, name, s, e) {
    const werte = [];
    let gefunden = false;
    for (let i = s; i <= e && i < T.length; i++) {
      if (ji(T[i], name) && jp(T[i + 1], "=") && !jp(T[i + 2], "=") && !jp(T[i - 1], ".") && !jp(T[i - 1], "=") && !jp(T[i - 1], "!") && !jp(T[i - 1], "<") && !jp(T[i - 1], ">")) {
        gefunden = true;
        let d = 0;
        for (let j = i + 2; j < T.length; j++) {
          const t = T[j];
          if (t.k === "p") {
            if (t.v === "(" || t.v === "[" || t.v === "{") d++;
            else if (t.v === ")" || t.v === "]" || t.v === "}") { if (d === 0) break; d--; }
            else if ((t.v === ";" || t.v === ",") && d === 0) break;
          } else if (t.k === "str" && d === 0) {
            const vor = T[j - 1];
            const istWert = j === i + 2 || jp(vor, "?") || jp(vor, ":") || jp(vor, "|");
            if (istWert && /^[A-Za-z_][A-Za-z0-9_.]*$/.test(t.v)) werte.push({ v: t.v, l: t.l });
          }
        }
      }
    }
    return { werte, gefunden };
  }

  /** Appels de la fonction `fnName` dans le fichier : [{a,b}] = plage de jetons de l'argument d'index k. */
  function aufrufStellen(T, fnName, k) {
    const out = [];
    for (let i = 0; i < T.length; i++) {
      if (ji(T[i], fnName) && jp(T[i + 1], "(") && !jp(T[i - 1], ".") && !ji(T[i - 1], "function")) {
        const close = jMatch(T, i + 1);
        if (jp(T[close + 1], "{")) continue; // `nom(...) {` : une definition de methode, pas un appel
        const gr = jArgs(T, i + 1, close);
        if (gr[k]) out.push({ a: gr[k][0], b: gr[k][1], callIdx: i });
      }
    }
    return out;
  }

  // ============================================================
  //  5) L'APP : .rpc(...) et .from(...)<verbe>
  // ============================================================
  const VERBEN = new Set(["select", "insert", "update", "upsert", "delete"]);

  function relevéApp(racine) {
    const srcDir = join(racine, "src");
    const dateien = listeDateien(srcDir, (n) => n.endsWith(".js") || n.endsWith(".jsx"), new Set(["__tests__", "node_modules"]));
    const rel = (p) => slash(p.slice(racine.length + 1));
    const cache = new Map();
    for (const p of dateien) {
      const text = lire(p);
      const T = lexJs(text);
      cache.set(rel(p), { T, fns: null, text });
    }
    const fnsVon = (datei) => {
      const c = cache.get(datei);
      if (!c.fns) c.fns = findeFunktionen(c.T);
      return c.fns;
    };
    const aufrufe = [];
    const unaufgeloest = [];
    const nameOk = (s) => /^[A-Za-z_][A-Za-z0-9_]*$/.test(s);

    // importe : nom -> fichiers qui importent ce nom (approx., par texte d'import)
    const importiert = (datei, name) => {
      const c = cache.get(datei);
      for (let i = 0; i < c.T.length; i++) {
        if (ji(c.T[i], "import")) {
          let j = i + 1;
          while (j < c.T.length && !ji(c.T[j], "from") && !jp(c.T[j], ";")) { if (ji(c.T[j], name)) return true; j++; }
        }
      }
      return false;
    };

    // resolution d'un identifiant `name` utilise au jeton idx de `datei`
    // -> { werte:[{v,l,datei,via}], offen:boolean }
    const loese = (datei, idx, name, tiefe, gesehen) => {
      const erg = { werte: [], offen: false };
      if (tiefe > 4) { erg.offen = true; return erg; }
      const c = cache.get(datei);
      const fns = fnsVon(datei).filter((f) => f.s <= idx && idx <= f.e).sort((a, b) => b.s - a.s);
      for (const f of fns) {
        const z = zuweisungen(c.T, name, f.s, f.e);
        if (z.gefunden) {
          for (const w of z.werte) erg.werte.push({ v: w.v, l: w.l, datei, via: "variable" });
          if (!z.werte.length) erg.offen = true;
          return erg;
        }
        const pi = f.params.indexOf(name);
        if (pi >= 0 && f.name) {
          const schluessel = datei + "#" + f.name + "#" + pi;
          if (gesehen.has(schluessel)) { erg.offen = true; return erg; }
          gesehen.add(schluessel);
          let irgendwo = false;
          const kandidaten = [datei];
          for (const d2 of cache.keys()) if (d2 !== datei && cache.get(d2).text.includes(f.name) && importiert(d2, f.name)) kandidaten.push(d2);
          for (const d2 of kandidaten) {
            const c2 = cache.get(d2);
            for (const s of aufrufStellen(c2.T, f.name, pi)) {
              irgendwo = true;
              const toks = c2.T.slice(s.a, s.b);
              if (toks.length === 1 && toks[0].k === "str") {
                if (nameOk(toks[0].v)) erg.werte.push({ v: toks[0].v, l: toks[0].l, datei: d2, via: "wrapper", ueber: f.name });
              } else if (toks.length === 1 && ji(toks[0])) {
                const sub = loese(d2, s.a, toks[0].v, tiefe + 1, gesehen);
                for (const w of sub.werte) erg.werte.push({ ...w, via: "wrapper", ueber: f.name });
                if (sub.offen) erg.offen = true;
              } else {
                // gabarit, concatenation, appel... : on garde les chaines simples du groupe
                const lits = toks.filter((t) => t.k === "str" && nameOk(t.v));
                for (const t of lits) erg.werte.push({ v: t.v, l: t.l, datei: d2, via: "wrapper", ueber: f.name });
                if (!lits.length) erg.offen = true;
              }
            }
          }
          if (!irgendwo) erg.offen = true;
          return erg;
        }
      }
      // constante de module
      const z = zuweisungen(c.T, name, 0, c.T.length - 1);
      if (z.gefunden) {
        for (const w of z.werte) erg.werte.push({ v: w.v, l: w.l, datei, via: "variable" });
        if (!z.werte.length) erg.offen = true;
        return erg;
      }
      erg.offen = true;
      return erg;
    };

    for (const [datei, c] of [...cache.entries()].sort((a, b) => cmp(a[0], b[0]))) {
      const T = c.T;
      for (let i = 1; i < T.length; i++) {
        // .rpc(
        if (ji(T[i], "rpc") && jp(T[i - 1], ".") && jp(T[i + 1], "(")) {
          const close = jMatch(T, i + 1);
          const gr = jArgs(T, i + 1, close);
          if (!gr.length) continue;
          const [a, b] = gr[0];
          const toks = T.slice(a, b);
          const l = T[i].l;
          if (toks.length === 1 && toks[0].k === "str") {
            aufrufe.push({ art: "rpc", name: toks[0].v, datei, zeile: l, weg: "direkt" });
          } else if (toks.length === 1 && ji(toks[0])) {
            const r = loese(datei, a, toks[0].v, 0, new Set());
            for (const w of r.werte) aufrufe.push({ art: "rpc", name: w.v, datei: w.datei, zeile: w.l, weg: w.via, ueber: w.ueber || toks[0].v, aufrufstelle: datei + ":" + l });
            if (r.offen || !r.werte.length) unaufgeloest.push({ art: "rpc", datei, zeile: l, text: toks[0].v, grund: "nom non litteral" });
          } else {
            unaufgeloest.push({ art: "rpc", datei, zeile: l, text: toks.map((t) => t.v).join(" ").slice(0, 60), grund: "nom non litteral" });
          }
          continue;
        }
        // .from(<table>) + premier verbe de la chaine
        if (ji(T[i], "from") && jp(T[i - 1], ".") && jp(T[i + 1], "(")) {
          const close = jMatch(T, i + 1);
          const gr = jArgs(T, i + 1, close);
          if (gr.length !== 1) continue;
          const [a, b] = gr[0];
          // verbe suivant : . verbe (
          let verb = null;
          if (jp(T[close + 1], ".") && ji(T[close + 2]) && VERBEN.has(T[close + 2].v) && jp(T[close + 3], "(")) verb = T[close + 2].v;
          const toks = T.slice(a, b);
          const l = T[i].l;
          // recepteur capitalise (Array.from, Buffer.from, Uint8Array.from ...) : pas Supabase
          const rec = T[i - 2];
          if (rec && ji(rec) && /^[A-Z]/.test(rec.v)) continue;
          if (!verb) {
            if (toks.length === 1 && toks[0].k === "str" && nameOk(toks[0].v)) {
              unaufgeloest.push({ art: "from", datei, zeile: l, text: toks[0].v, grund: "from sans verbe sur la meme instruction" });
            }
            continue;
          }
          if (toks.length === 1 && toks[0].k === "str") {
            aufrufe.push({ art: verb, name: toks[0].v, datei, zeile: l, weg: "direkt" });
          } else if (toks.length === 1 && ji(toks[0])) {
            const r = loese(datei, a, toks[0].v, 0, new Set());
            for (const w of r.werte) aufrufe.push({ art: verb, name: w.v, datei: w.datei, zeile: w.l, weg: w.via, ueber: w.ueber || toks[0].v, aufrufstelle: datei + ":" + l });
            if (r.offen || !r.werte.length) unaufgeloest.push({ art: verb, datei, zeile: l, text: toks[0].v, grund: "table non litterale" });
          } else {
            unaufgeloest.push({ art: verb, datei, zeile: l, text: toks.map((t) => t.v).join(" ").slice(0, 60), grund: "table non litterale" });
          }
        }
      }
    }
    // dedoublonnage exact (un meme litteral atteint par plusieurs chemins)
    const gesehen = new Set();
    const uniq = [];
    for (const x of aufrufe) {
      const k = [x.art, x.name, x.datei, x.zeile, x.weg, x.ueber || "", x.aufrufstelle || ""].join("\u0000");
      if (gesehen.has(k)) continue;
      gesehen.add(k);
      uniq.push(x);
    }
    uniq.sort((a, b) => cmp(a.art, b.art) || cmp(a.name, b.name) || cmp(a.datei, b.datei) || a.zeile - b.zeile || cmp(a.weg, b.weg) || cmp(a.aufrufstelle || "", b.aufrufstelle || ""));
    unaufgeloest.sort((a, b) => cmp(a.datei, b.datei) || a.zeile - b.zeile || cmp(a.art, b.art));
    return { aufrufe: uniq, unaufgeloest, cache };
  }

  // ============================================================
  //  6) LE CANAL TEMPS REEL
  // ============================================================
  // Famille (premier element) et cle complete d'une queryKey ecrite sous forme de jetons.
  //   ["chat", id]            -> { f: "chat",   voll: "chat/{id}" }
  //   KANAL_QK                -> constante : on lit sa definition (const KANAL_QK = ["ln","sakrakanal"])
  //   chatQK(konvId)          -> fonction  : on lit sa definition (=> ["chat", konvId])
  function schluesselAus(toks, nameFn) {
    const teile = [];
    let d = 0;
    for (let j = 0; j < toks.length; j++) {
      const t = toks[j];
      if (t.k === "p") { if (t.v === "[") { d++; continue; } if (t.v === "]") { d--; if (d === 0) break; continue; } if (t.v === ",") continue; }
      if (d === 1 && j >= 0) {
        if (t.k === "str") teile.push(t.v);
        else if (t.k === "id") { teile.push("{" + t.v + "}"); }
        else if (t.k === "num") teile.push(t.v);
        // expression plus complexe : on avance jusqu'a la prochaine virgule de niveau 1
        if (t.k === "id" && (jp(toks[j + 1], "(") || jp(toks[j + 1], "."))) {
          let dd = 0, k = j + 1;
          for (; k < toks.length; k++) {
            const u = toks[k];
            if (u.k === "p") { if ("([{".includes(u.v)) dd++; else if (")]}".includes(u.v)) { if (dd === 0) break; dd--; } else if (u.v === "," && dd === 0) break; }
          }
          j = k - 1;
        }
      }
    }
    return teile;
  }

  function queryKeyVon(cache, toks) {
    const roh = toks.map((t) => (t.k === "str" ? JSON.stringify(t.v) : t.v)).join("");
    if (!toks.length) return { f: roh, voll: roh };
    if (jp(toks[0], "[")) {
      const teile = schluesselAus(toks);
      return { f: teile.length ? teile[0] : roh, voll: teile.join("/") || roh };
    }
    if (ji(toks[0])) {
      const nm = toks[0].v;
      for (const [, c] of [...cache.entries()].sort((a, b) => cmp(a[0], b[0]))) {
        const T = c.T;
        for (let i = 0; i < T.length - 3; i++) {
          const defConst = (ji(T[i], "const") || ji(T[i], "let")) && ji(T[i + 1], nm) && jp(T[i + 2], "=");
          const defFn = ji(T[i], "function") && ji(T[i + 1], nm);
          if (!defConst && !defFn) continue;
          const ende = Math.min(T.length - 1, i + 40);
          for (let j = i + 3; j <= ende; j++) {
            if (jp(T[j], "[")) {
              const k = jMatch(T, j);
              const teile = schluesselAus(T.slice(j, k + 1));
              if (teile.length) return { f: teile[0], voll: teile.join("/") };
              break;
            }
            if (jp(T[j], ";")) break;
          }
        }
      }
    }
    return { f: roh, voll: roh };
  }

  // Topic : "chat:" + konvId -> "chat:{konvId}" ; KANAL_TOPIC -> valeur de la constante.
  function themaVon(cache, toks) {
    if (toks.length === 1 && toks[0].k === "str") return toks[0].v;
    if (toks.length === 1 && ji(toks[0])) {
      for (const [, c] of [...cache.entries()].sort((a, b) => cmp(a[0], b[0]))) {
        const T = c.T;
        for (let i = 0; i < T.length - 3; i++) {
          if ((ji(T[i], "const") || ji(T[i], "let")) && ji(T[i + 1], toks[0].v) && jp(T[i + 2], "=") && T[i + 3].k === "str") return T[i + 3].v;
        }
      }
      return "{" + toks[0].v + "}";
    }
    return toks.map((t) => (t.k === "str" ? t.v : t.k === "id" ? "{" + t.v + "}" : "")).join("");
  }

  // Les queryKeys invalidees par le code atteint depuis les jetons [a, b] (suivi des fonctions nommees du fichier, 3 niveaux).
  function invalidierte(cache, datei, a, b, tiefe, besucht, out) {
    const c = cache.get(datei);
    const T = c.T;
    if (!c.fns) c.fns = findeFunktionen(T);
    for (let j = a; j <= b && j < T.length; j++) {
      if (ji(T[j], "invalidateQueries") && jp(T[j + 1], "(")) {
        const cl = jMatch(T, j + 1);
        if (cl === j + 2) { out.add("*"); continue; }
        for (let k = j + 2; k < cl; k++) {
          if (ji(T[k], "queryKey") && jp(T[k + 1], ":")) {
            let e = k + 2, d = 0;
            for (; e < cl; e++) { const t = T[e]; if (t.k === "p") { if ("([{".includes(t.v)) d++; else if (")]}".includes(t.v)) d--; else if (t.v === "," && d === 0) break; } }
            out.add(queryKeyVon(cache, T.slice(k + 2, e)).f);
          }
        }
        continue;
      }
      if (tiefe < 3 && ji(T[j]) && jp(T[j + 1], "(") && !jp(T[j - 1], ".")) {
        for (const f of c.fns) {
          if (f.name === T[j].v) {
            const key = datei + "#" + f.name + "#" + f.s;
            if (besucht.has(key)) continue;
            besucht.add(key);
            invalidierte(cache, datei, f.s, f.e, tiefe + 1, besucht, out);
          }
        }
      }
    }
  }

  function relevéEchtzeit(racine, cache, publikation) {
    const echtzeit = [];
    const hat = (d) => cache.has(d);
    const imPub = (t) => publikation.has(t);
    // --- a) KARTE : postgres_changes sur les TABLES (src/data/realtimeTabellen.js)
    const rt = "src/data/realtimeTabellen.js";
    if (hat(rt)) {
      const T = cache.get(rt).T;
      for (let i = 0; i < T.length; i++) {
        if (ji(T[i], "KARTE") && jp(T[i + 1], "=") && jp(T[i + 2], "{")) {
          const close = jMatch(T, i + 2);
          for (const [a, b] of jArgs(T, i + 2, close)) {
            const k = T[a];
            if (!k || (k.k !== "id" && k.k !== "str") || !jp(T[a + 1], ":") || !jp(T[a + 2], "[")) continue;
            const kc = jMatch(T, a + 2);
            const keys = sortedArr(T.slice(a + 3, kc).filter((t) => t.k === "str").map((t) => t.v));
            echtzeit.push({ table: k.v, queryKeys: keys, datei: rt, zeile: k.l, kanal: "tabellen_rt", art: "postgres_changes", publikationMigration: imPub(k.v) });
          }
          break;
        }
      }
    }
    // --- b) app_state : postgres_changes dans src/supabase.js (storage.subscribe)
    const sbf = "src/supabase.js";
    if (hat(sbf)) {
      const T = cache.get(sbf).T;
      for (let i = 0; i < T.length; i++) {
        if (ji(T[i], "channel") && jp(T[i + 1], "(") && T[i + 2] && T[i + 2].k === "str" && T[i + 2].v === "app_state_rt") {
          let tab = null;
          for (let j = i; j < Math.min(T.length, i + 40); j++) if (ji(T[j], "table") && jp(T[j + 1], ":") && T[j + 2].k === "str") { tab = T[j + 2].v; break; }
          if (tab) echtzeit.push({ table: tab, queryKeys: [], datei: sbf, zeile: T[i].l, kanal: "app_state_rt", art: "postgres_changes", publikationMigration: imPub(tab), schluessel: "payload.new.key / payload.old.key : la clef app_state ; aucune queryKey ici" });
          break;
        }
      }
    }
    // --- c) les lecteurs de window.storage.subscribe (les clefs app_state arrivent ici)
    for (const [datei, c] of [...cache.entries()].sort((a, b) => cmp(a[0], b[0]))) {
      const T = c.T;
      for (let i = 3; i < T.length; i++) {
        if (ji(T[i], "subscribe") && jp(T[i - 1], ".") && ji(T[i - 2], "storage") && jp(T[i + 1], "(")) {
          if (!c.fns) c.fns = findeFunktionen(T);
          const close = jMatch(T, i + 1);
          const keys = new Set();
          const arg = T.slice(i + 2, close);
          if (arg.length === 1 && ji(arg[0])) {
            // subscribe(planifie) : on suit la fonction nommee
            for (const f of c.fns) if (f.name === arg[0].v) invalidierte(cache, datei, f.s, f.e, 0, new Set([datei + "#" + f.name + "#" + f.s]), keys);
          } else {
            invalidierte(cache, datei, i + 2, close - 1, 0, new Set(), keys);
          }
          // filtre de clefs : X.includes(key) avec X une constante tableau de chaines
          let clefs = null;
          for (let j = i + 2; j < close; j++) {
            if (ji(T[j]) && jp(T[j + 1], ".") && ji(T[j + 2], "includes") && jp(T[j + 3], "(")) {
              const nm = T[j].v;
              for (let q = 0; q < T.length - 4; q++) {
                if (ji(T[q], "const") && ji(T[q + 1], nm) && jp(T[q + 2], "=") && jp(T[q + 3], "[")) {
                  clefs = T.slice(q + 3, jMatch(T, q + 3) + 1).filter((t) => t.k === "str").map((t) => t.v);
                  break;
                }
              }
            }
          }
          const e = { table: "app_state", queryKeys: sortedArr(keys), datei, zeile: T[i].l, kanal: "app_state_rt", art: "storage.subscribe-hoerer", schluessel: clefs ? "filtre sur " + clefs.length + " clefs app_state" : "toutes les clefs app_state (change.key)" };
          if (clefs) e.appStateKeys = sortedArr(clefs);
          echtzeit.push(e);
        }
      }
    }
    // --- d) broadcast.js : abonnements par topic (pas de table)
    const bc = "src/data/broadcast.js";
    if (hat(bc)) {
      const T = cache.get(bc).T;
      for (let i = 0; i < T.length; i++) {
        if (ji(T[i], "function") && ji(T[i + 1], "subscribeBroadcast")) {
          echtzeit.push({ table: null, queryKeys: [], datei: bc, zeile: T[i].l, kanal: "{topic}", art: "broadcast-definition", topic: "{topic}", schluessel: "canal Broadcast PRIVE par topic (event *) ; invalide les queryKeys passees, debounce 500 ms ; aucune table" });
          break;
        }
      }
    }
    for (const [datei, c] of [...cache.entries()].sort((a, b) => cmp(a[0], b[0]))) {
      if (datei === bc) continue;
      const T = c.T;
      for (let i = 0; i < T.length; i++) {
        if (ji(T[i], "subscribeBroadcast") && jp(T[i + 1], "(") && !ji(T[i - 1], "import") && !ji(T[i - 1], "function")) {
          const close = jMatch(T, i + 1);
          const gr = jArgs(T, i + 1, close);
          if (gr.length < 1) continue;
          const topic = themaVon(cache, T.slice(gr[0][0], gr[0][1]));
          const fam = [], voll = [];
          if (gr[1] && jp(T[gr[1][0]], "[")) {
            const kc = jMatch(T, gr[1][0]);
            for (const [a, b] of jArgs(T, gr[1][0], kc)) { const q = queryKeyVon(cache, T.slice(a, b)); fam.push(q.f); voll.push(q.voll); }
          }
          echtzeit.push({ table: null, queryKeys: sortedArr(new Set(fam)), datei, zeile: T[i].l, kanal: topic, art: "broadcast", topic, queryKeysVoll: sortedArr(new Set(voll)) });
        }
      }
    }
    // --- e) echtzeitAbgleich.js : logique pure, aucune souscription
    const ea = "src/lib/echtzeitAbgleich.js";
    if (hat(ea)) {
      const T = cache.get(ea).T;
      for (let i = 0; i < T.length; i++) {
        if (ji(T[i], "function") && ji(T[i + 1], "aenderungsAbgleich")) {
          echtzeit.push({ table: "app_state", queryKeys: [], datei: ea, zeile: T[i].l, kanal: "app_state_rt", art: "abgleich-logik", publikationMigration: imPub("app_state"), schluessel: "ne souscrit a rien (aucun import) : collecte les clefs app_state d'une rafale et compare key/version/updated_at" });
          break;
        }
      }
    }
    echtzeit.sort((a, b) => cmpStr(a.table, b.table) || cmp(a.datei, b.datei) || a.zeile - b.zeile || cmp(a.art, b.art));
    return echtzeit;
  }

  // ============================================================
  //  7) INTERFACE PUBLIQUE
  // ============================================================
  function serverKarte(racine) {
    racine = resolve(racine);
    const { funktionen, trigger, grenzen, publikation } = baueFunktionenUndTrigger(racine);
    const { aufrufe, unaufgeloest, cache } = relevéApp(racine);
    const echtzeit = relevéEchtzeit(racine, cache, publikation);
    return {
      funktionen,
      trigger,
      aufrufe,
      echtzeit,
      grenzen: { ...grenzen, unaufgeloesteAufrufe: unaufgeloest },
    };
  }

  const _index = new WeakMap();
  function indexVon(karte) {
    if (_index.has(karte)) return _index.get(karte);
    const byName = new Map();
    for (const f of karte.funktionen) {
      if (f.entfernt) continue;
      if (!byName.has(f.name)) byName.set(f.name, []);
      byName.get(f.name).push(f);
    }
    const trgByTable = new Map();
    for (const t of karte.trigger) {
      if (t.entfernt) continue;
      if (!trgByTable.has(t.table)) trgByTable.set(t.table, []);
      trgByTable.get(t.table).push(t);
    }
    const idx = { byName, trgByTable };
    _index.set(karte, idx);
    return idx;
  }

  /** Tables ecrites / lues par un rpc : fermeture transitive de `ruft` + triggers des tables ecrites.
   *  opts.ereignisse === false : un trigger sur une table ecrite compte quel que soit l'evenement. */
  function tabellenVonRpc(karte, name, opts = {}) {
    const mitEreignis = opts.ereignisse !== false;
    const { byName, trgByTable } = indexVon(karte);
    const schreibt = new Map(); // table -> Set(op)
    const liest = new Set();
    const fnBesucht = new Set();
    const trgBesucht = new Set();
    const dynamisch = new Set();
    const besuche = (n) => {
      if (fnBesucht.has(n)) return;
      fnBesucht.add(n);
      for (const f of byName.get(n) || []) {
        for (const x of f.liest) liest.add(x);
        for (const tb of f.schreibt) {
          const ops = (f.schreibtArt && f.schreibtArt[tb]) || ["insert", "update", "delete"];
          for (const op of ops) schreibeTabelle(tb, op);
        }
        for (const d of f.dynamisch || []) dynamisch.add(n + ": " + d);
        for (const c of f.ruft) besuche(c);
      }
    };
    const schreibeTabelle = (tb, op) => {
      if (!schreibt.has(tb)) schreibt.set(tb, new Set());
      const s = schreibt.get(tb);
      if (s.has(op)) return;
      s.add(op);
      if (opts.ohneTrigger) return;   // K1 : la table écrite par la fonction et ses appels, sans les triggers
      for (const tr of trgByTable.get(tb) || []) {
        if (mitEreignis && !tr.ereignisse.includes(op)) continue;
        const key = tr.table + "\u0000" + tr.name;
        if (!trgBesucht.has(key)) trgBesucht.add(key);
        if (tr.fn) besuche(tr.fn);
      }
    };
    besuche(name);
    const schreibtListe = sortedArr(schreibt.keys());
    const liestListe = sortedArr([...liest].filter((x) => !schreibt.has(x)));
    const art = {};
    for (const k of schreibtListe) art[k] = sortedArr(schreibt.get(k));
    return {
      schreibt: schreibtListe,
      liest: liestListe,
      schreibtArt: art,
      funktionen: sortedArr(fnBesucht),
      trigger: sortedArr(trgBesucht).map((s) => s.replace("\u0000", ".")),
      definiert: byName.has(name),
      dynamisch: sortedArr(dynamisch),
    };
  }

  return { serverKarte, tabellenVonRpc };
})();

// ------------------------------------------------------------
//  12. L'ANCRAGE DES 765 FONCTIONS dans le code d'aujourd'hui.
//  Écrit pour ce lot par un sous-agent, relu et intégré ici tel quel, dans
//  sa propre portée (aucun nom n'en sort que ceux du `return`).
// ------------------------------------------------------------
const FONCTIONS = (() => {
  // ============================================================
  //  K1 · ANCRAGE DES 765 FONCTIONS DU REGISTRE DE COUVERTURE DANS LE CODE
  //  D'AUJOURD'HUI.
  //
  //  Entrée : la racine du dépôt. Sortie : pour chaque ligne de
  //  src/diagnose/seiten-abdeckung.json (clef = `szenario`), les SITES de code
  //  qu'elle désigne, re-trouvés dans src/ (hors __tests__) :
  //    porte      : une méthode de repository du Gate Sweep (gate-sweep.json,
  //                 ligne vérifiée, re-cherchée dans son fichier si elle a bougé)
  //    anker      : une ancre d'écran citée et posée dans src (data-anker,
  //                 data-testid, prop anker/ankerName, propriété `anker:`,
  //                 constantes *ANKER*, fichiers anker.js, constante passée à
  //                 data-anker={NOM}) ; une ancre de gabarit rend le préfixe
  //    bezeichner : un identifiant cité et DÉFINI aujourd'hui (function, const,
  //                 let, class, méthode d'objet, propriété-fonction), au plus 3
  //                 définitions
  //    datei      : un fichier cité qui existe (ligne 1) : .jsx de src/modules,
  //                 ou le `datei` du registre des écrans
  //    schluessel : une clef KV citée (state:, app:, plan:, file:, demo:, foto:,
  //                 chat:) ; première ligne de code (hors commentaire), fichiers
  //                 triés, qui l'écrit entre guillemets
  //
  //  Aucun effet de bord à l'import. Lit des fichiers, rend des données.
  //  Aucun numéro de ligne n'est recopié d'un document : chaque ligne rendue est
  //  re-trouvée dans le fichier d'aujourd'hui.
  // ============================================================

  const DOC = "docs/AUTOPILOT/V10/ABBILDUNG-JOSAN-COCKPIT-2026-09-05.html";
  const ABDECKUNG = "src/diagnose/seiten-abdeckung.json";
  const SCHIRME = "src/diagnose/schirme-nach-abbildung.json";
  const GATES = "src/diagnose/gate-sweep.json";

  const KV_PRAEFIXE = ["state", "app", "plan", "file", "demo", "foto", "chat"];
  const ART_ORDNUNG = ["anker", "bezeichner", "datei", "porte", "schluessel"];

  // Comparaison par point de code : jamais localeCompare (dépend de l'ICU).
  const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

  // ------------------------------------------------------------
  //  LISTE D'ARRÊT des identifiants : mots-clefs, globaux du navigateur et de
  //  React, et les noms de la maison trop génériques pour désigner un site.
  // ------------------------------------------------------------
  const STOP = new Set(`
    async await break case catch class const continue default delete else export extends false finally
    function import from return static super switch this throw true typeof undefined void while with yield
    null NaN Infinity let var new for
    Array Boolean Date Error JSON Map Math Number Object Promise Proxy Reflect RegExp Set String Symbol WeakMap
    console window document navigator localStorage sessionStorage indexedDB fetch setTimeout clearTimeout
    setInterval clearInterval requestAnimationFrame innerWidth innerHeight scrollWidth scrollHeight
    clientWidth clientHeight offsetWidth offsetHeight scrollTop scrollLeft tabIndex className onClick
    onChange onSubmit onBlur onFocus onKeyDown onInput style children props key ref refs
    React useState useEffect useMemo useRef useCallback useContext useReducer useLayoutEffect useQuery
    useMutation useQueryClient queryClient queryKey queryFn invalidateQueries
    push pop shift unshift slice splice concat join split map filter reduce some every find findIndex
    includes indexOf forEach sort keys values entries length trim replace match test toString parse
    stringify assign freeze from then catch finally resolve reject
    name type status text data list get set load save item items value values label title titel grund
    rolle role user users version kind wert werte liste daten eintrag eintraege alle neu alt art typ
    id ids heute jetzt monat woche tag tage jahr datum zeit start ende von bis ziel quelle state store
    error fehler result ergebnis ok res req opts optionen options config payload event events ctx context
    props args param params body head html node root next prev index count summe total info meta
    open close show hide toggle update create remove delete add edit view render handle submit cancel
    confirm reset clear init setup run call send read write fetch lesen schreiben speichern laden
    anker zeile zeilen spalte datei pfad key schluessel nachricht meldung frage antwort
    undefined true false
  `.split(/\s+/).filter(Boolean));

  const KEYWORDS = new Set(["if", "for", "while", "switch", "catch", "with", "function", "return", "typeof",
    "await", "new", "else", "do", "try", "yield", "delete", "void", "in", "of", "case", "throw", "super", "import"]);

  // ------------------------------------------------------------
  //  LES FICHIERS
  // ------------------------------------------------------------
  function quellDateien(racine) {
    const aus = [];
    const geh = (rel) => {
      const ein = readdirSync(join(racine, rel), { withFileTypes: true })
        .map((e) => ({ name: e.name, dir: e.isDirectory() }))
        .sort((a, b) => cmp(a.name, b.name));
      for (const e of ein) {
        const r = rel + "/" + e.name;
        if (e.dir) {
          if (e.name === "__tests__" || e.name === "node_modules") continue;
          geh(r);
        } else if (/\.(jsx?|mjs)$/.test(e.name) && !/\.(test|spec)\.(jsx?|mjs)$/.test(e.name)) aus.push(r);
      }
    };
    geh("src");
    return aus.sort(cmp);
  }

  /** Une ligne (ou la colonne d'une ligne) est-elle dans un commentaire ?
   *  Lecture de ligne : commentaire de tête (`//`, `*`, `/*`, `{/*`), ou `//`
   *  (ou un `/*` non refermé) placé avant la colonne, hors chaîne. */
  function istKommentar(zeile, spalte = 0) {
    const t = zeile.trimStart();
    if (t.startsWith("//") || t.startsWith("/*") || t.startsWith("*") || t.startsWith("{/*")) return true;
    let q = null;
    const fin = Math.min(spalte, zeile.length);
    for (let i = 0; i < fin; i++) {
      const c = zeile[i];
      if (q) { if (c === "\\") { i++; continue; } if (c === q) q = null; continue; }
      if (c === '"' || c === "'" || c === "`") { q = c; continue; }
      if (c === "/" && zeile[i + 1] === "/") return true;
      if (c === "/" && zeile[i + 1] === "*") {
        const e = zeile.indexOf("*/", i + 2);
        if (e < 0 || e >= fin) return true;
        i = e + 1;
      }
    }
    return false;
  }

  function zeilenStarts(text) {
    const s = [0];
    for (let i = 0; i < text.length; i++) if (text.charCodeAt(i) === 10) s.push(i + 1);
    return s;
  }
  function zeileVonOffset(starts, off) {
    let lo = 0, hi = starts.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (starts[mid] <= off) lo = mid; else hi = mid - 1;
    }
    return lo + 1;
  }

  // ------------------------------------------------------------
  //  L'INDEX DU CODE D'AUJOURD'HUI
  // ------------------------------------------------------------
  const ANKER_FORM = /^[a-z][A-Za-z0-9_]*(?:[.-][A-Za-z0-9_]+)*$/;
  const ANKER_ATTR = /(?<![\w$-])(data-anker|data-testid|anker|ankerName)\s*=\s*(?:"([^"\n]+)"|\{)/g;
  const ANKER_PROP = /(?<![\w$-])anker\s*:\s*["']([^"'\n]+)["']/g;
  const STRING_LIT = /"((?:[^"\\\n]|\\.)*)"|'((?:[^'\\\n]|\\.)*)'|`((?:[^`\\]|\\.)*)`/g;

  /** L'expression entre accolades qui suit `data-anker={` : jusqu'à
   *  l'accolade fermante de même niveau, chaînes respectées, 600 car. au plus. */
  function klammerAusdruck(text, start) {
    let tiefe = 1, i = start, q = null;
    const fin = Math.min(text.length, start + 600);
    for (; i < fin; i++) {
      const c = text[i];
      if (q) { if (c === "\\") { i++; continue; } if (c === q) q = null; continue; }
      if (c === '"' || c === "'" || c === "`") { q = c; continue; }
      if (c === "{") tiefe++;
      else if (c === "}") { tiefe--; if (tiefe === 0) return text.slice(start, i); }
    }
    return null;
  }

  function baueIndex(racine) {
    const dateien = quellDateien(racine);
    const text = new Map();
    const zeilen = new Map();
    for (const d of dateien) {
      const t = readFileSync(join(racine, d), "utf8");
      text.set(d, t);
      zeilen.set(d, t.split("\n"));
    }

    // --- les ancres ---
    const ankerLit = new Map(); // anker → [{datei, zeile, form}]
    const gabarit = new Map(); // präfix → [{datei, zeile}]
    const konstNamen = new Set(); // NOM de data-anker={NOM…}
    const addA = (m, k, site) => { if (!m.has(k)) m.set(k, []); m.get(k).push(site); };

    for (const d of dateien) {
      const t = text.get(d), L = zeilen.get(d), starts = zeilenStarts(t);
      const site = (off, form) => {
        const z = zeileVonOffset(starts, off);
        return { datei: d, zeile: z, form, spalte: off - starts[z - 1] };
      };
      const kommentar = (s) => istKommentar(L[s.zeile - 1], s.spalte);
      ANKER_ATTR.lastIndex = 0;
      let m;
      while ((m = ANKER_ATTR.exec(t))) {
        if (m[2] !== undefined) {
          const s = site(m.index + m[0].indexOf('"') + 1, 0);
          if (kommentar(s)) continue;
          if (ANKER_FORM.test(m[2])) addA(ankerLit, m[2], s);
          continue;
        }
        const start = m.index + m[0].length;
        const ausdruck = klammerAusdruck(t, start);
        if (ausdruck == null) continue;
        if (kommentar(site(m.index, 0))) continue;
        STRING_LIT.lastIndex = 0;
        let s;
        while ((s = STRING_LIT.exec(ausdruck))) {
          const wert = s[1] ?? s[2] ?? s[3];
          const off = start + s.index + 1;
          const vorher = ausdruck.slice(0, s.index).trimEnd();
          const nachher = ausdruck.slice(s.index + s[0].length).trimStart();
          if (s[3] !== undefined && wert.includes("${")) {
            const p = wert.slice(0, wert.indexOf("${"));
            if (p.length >= 3 && /^[a-z]/.test(p)) addA(gabarit, p, site(off, 0));
            continue;
          }
          if (vorher.endsWith("+")) continue; // suffixe : l'ancre n'existe qu'à l'exécution
          if (nachher.startsWith("+")) {
            if (wert.length >= 3 && /^[a-z]/.test(wert)) addA(gabarit, wert, site(off, 0));
            continue;
          }
          if (ANKER_FORM.test(wert)) addA(ankerLit, wert, site(off, 0));
        }
        for (const n of ausdruck.matchAll(/(?<![\w$.])([A-Z][A-Z0-9_]{2,})(?![\w$])/g)) konstNamen.add(n[1]);
      }
      ANKER_PROP.lastIndex = 0;
      while ((m = ANKER_PROP.exec(t))) {
        const s = site(m.index + m[0].search(/["']/) + 1, 1);
        if (kommentar(s)) continue;
        if (ANKER_FORM.test(m[1])) addA(ankerLit, m[1], s);
      }
    }

    // Les constantes d'ancres : `const X_ANKER… = …` (bloc entier), les fichiers
    // *anker*.js (toutes leurs chaînes), et les constantes passées à data-anker.
    const konstWert = (d, zi, rumpf, offBase) => {
      STRING_LIT.lastIndex = 0;
      let s;
      while ((s = STRING_LIT.exec(rumpf))) {
        const wert = s[1] ?? s[2] ?? s[3];
        if (wert == null || wert.includes("${")) continue;
        const z = zi(offBase + s.index + 1);
        const L = zeilen.get(d)[z - 1];
        if (istKommentar(L, 0)) continue;
        if (/^[a-z][A-Za-z0-9_]*(?:[.-][A-Za-z0-9_]+)*[.-]$/.test(wert) && wert.length >= 3)
          addA(gabarit, wert, { datei: d, zeile: z, form: 1 });
        else if (ANKER_FORM.test(wert)) addA(ankerLit, wert, { datei: d, zeile: z, form: 1 });
      }
    };
    for (const d of dateien) {
      const t = text.get(d), starts = zeilenStarts(t);
      const zi = (off) => zeileVonOffset(starts, off);
      const base = d.split("/").pop();
      if (/anker/i.test(base)) { konstWert(d, zi, t, 0); continue; }
      for (const m of t.matchAll(/(?:const|let)\s+([A-Z][A-Z0-9_]*)\s*=\s*/g)) {
        const name = m[1];
        if (!/ANKER/.test(name) && !konstNamen.has(name)) continue;
        const start = m.index + m[0].length;
        // le bloc : jusqu'au `;` ou à la fin de ligne de profondeur 0
        let tiefe = 0, i = start, q = null;
        for (; i < Math.min(t.length, start + 20000); i++) {
          const c = t[i];
          if (q) { if (c === "\\") { i++; continue; } if (c === q) q = null; continue; }
          if (c === '"' || c === "'" || c === "`") { q = c; continue; }
          if (c === "(" || c === "[" || c === "{") tiefe++;
          else if (c === ")" || c === "]" || c === "}") tiefe--;
          else if ((c === ";" || c === "\n") && tiefe <= 0) break;
        }
        if (istKommentar(zeilen.get(d)[zi(m.index) - 1], 0)) continue;
        konstWert(d, zi, t.slice(start, i), start);
      }
    }

    // --- les définitions d'identifiants ---
    const defs = new Map(); // name → [{datei, zeile, exportiert}]
    // art : "fn" (fonction, méthode, composant, classe, const = fonction),
    // "top" (constante de premier niveau ou exportée), "local" (variable
    // indentée qui ne porte pas de fonction : une donnée locale).
    const addD = (name, d, z, exp, art) => {
      if (!defs.has(name)) defs.set(name, []);
      const l = defs.get(name);
      if (!l.some((x) => x.datei === d && x.zeile === z)) l.push({ datei: d, zeile: z, exportiert: exp, art });
    };
    const FN_WERT = /^\s*(?:async\b|function\b|\([^()]*\)\s*=>|\(\s*$|\(\{|[A-Za-z_$][\w$]*\s*=>|use(?:Callback|Memo)\(|(?:React\.)?(?:memo|forwardRef|lazy)\()/;
    const R_FN = /(?:^|[^\w$.])function\s*\*?\s*([A-Za-z_$][\w$]*)\s*\(/g;
    const R_VAR = /(?:^|[^\w$.])(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=(?![=>])/g;
    const R_CLASS = /(?:^|[^\w$.])class\s+([A-Za-z_$][\w$]*)/g;
    const R_METH = /^(\s*)(?:static\s+)?(?:async\s+)?(?:\*\s*)?(?:get\s+|set\s+)?([A-Za-z_$][\w$]*)\s*\(/;
    const R_PROPFN = /^\s*([A-Za-z_$][\w$]*)\s*:\s*(?:async\s+)?(?:function\b|\([^()]*\)\s*=>|[A-Za-z_$][\w$]*\s*=>|\(\s*$|\(\{)/;
    for (const d of dateien) {
      const t = text.get(d), L = zeilen.get(d), starts = zeilenStarts(t);
      for (let i = 0; i < L.length; i++) {
        const z = L[i];
        if (istKommentar(z, 0)) continue;
        const exp = /^\s*export\b/.test(z);
        for (const R of [R_FN, R_VAR, R_CLASS]) {
          R.lastIndex = 0;
          let m;
          while ((m = R.exec(z))) {
            if (istKommentar(z, m.index + 1)) continue;
            let art = "fn";
            // un import paresseux (`const X = faul(() => import(…))`) n'est pas
            // une définition : c'est une liaison vers le fichier qui définit X
            if (R === R_VAR && /^\s*(?:React\.)?(?:faul|lazy|require|import)\(/.test(z.slice(m.index + m[0].length))) continue;
            if (R === R_VAR) {
              if (FN_WERT.test(z.slice(m.index + m[0].length))) art = "fn";
              else art = exp || !/^\s/.test(z) ? "top" : "local";
            }
            addD(m[1], d, i + 1, exp, art);
          }
        }
        const mm = R_METH.exec(z);
        if (mm && !KEYWORDS.has(mm[2])) {
          // méthode : `name(params) {` : la parenthèse fermante suivie de `{`
          let off = starts[i] + mm[0].length, tiefe = 1, q = null;
          const fin = Math.min(t.length, off + 3000);
          for (; off < fin && tiefe > 0; off++) {
            const c = t[off];
            if (q) { if (c === "\\") { off++; continue; } if (c === q) q = null; continue; }
            if (c === '"' || c === "'" || c === "`") { q = c; continue; }
            if (c === "(") tiefe++; else if (c === ")") tiefe--;
          }
          if (tiefe === 0 && /^\s*\{/.test(t.slice(off, off + 20))) addD(mm[2], d, i + 1, false, "fn");
        }
        const pm = R_PROPFN.exec(z);
        if (pm && !KEYWORDS.has(pm[1])) addD(pm[1], d, i + 1, false, "fn");
      }
    }

    // --- les clefs KV : première occurrence de code, fichiers triés ---
    const kv = new Map();
    const R_KV = new RegExp(`["'\`]((?:${KV_PRAEFIXE.join("|")}):[A-Za-z0-9_]+)(?![A-Za-z0-9_])`, "g");
    for (const d of dateien) {
      const L = zeilen.get(d);
      for (let i = 0; i < L.length; i++) {
        if (!L[i].includes(":")) continue;
        R_KV.lastIndex = 0;
        let m;
        while ((m = R_KV.exec(L[i]))) {
          if (kv.has(m[1]) || istKommentar(L[i], m.index)) continue;
          kv.set(m[1], { datei: d, zeile: i + 1 });
        }
      }
    }

    // --- tous les fichiers de src (pour résoudre une citation de fichier) ---
    const alleDateien = [];
    const geh = (rel) => {
      for (const e of readdirSync(join(racine, rel), { withFileTypes: true }).sort((a, b) => cmp(a.name, b.name))) {
        const r = rel + "/" + e.name;
        if (e.isDirectory()) { if (e.name !== "__tests__" && e.name !== "node_modules") geh(r); }
        else alleDateien.push(r);
      }
    };
    geh("src");
    alleDateien.sort(cmp);

    return { dateien, zeilen, ankerLit, gabarit, defs, kv, alleDateien };
  }

  // ------------------------------------------------------------
  //  LES PORTES (Gate Sweep), lignes vérifiées
  // ------------------------------------------------------------
  function baueTore(racine, idx) {
    const gs = JSON.parse(readFileSync(join(racine, GATES), "utf8"));
    const tore = new Map(); // porte → {datei, zeile}
    const nachMethode = new Map(); // m → [porte]
    const repos = new Set();
    const verschoben = [];
    for (const t of gs.tore) {
      const m = t.porte.slice(t.porte.lastIndexOf(".") + 1);
      const L = idx.zeilen.get(t.datei) || (existsSync(join(racine, t.datei)) ? readFileSync(join(racine, t.datei), "utf8").split("\n") : null);
      if (!L) continue;
      const wort = new RegExp(`(?<![\\w$])${m.replace(/\$/g, "\\$")}(?![\\w$])`);
      let zeile = t.zeile;
      if (!wort.test(L[zeile - 1] || "")) {
        // la ligne a bougé : la définition de la méthode dans le même fichier
        const def = new RegExp(`^\\s*(?:async\\s+)?${m.replace(/\$/g, "\\$")}\\s*(?:\\(|:)`);
        const i = L.findIndex((z) => def.test(z));
        if (i < 0) { verschoben.push(t.porte); continue; }
        zeile = i + 1;
      }
      tore.set(t.porte, { datei: t.datei, zeile, methode: m });
      repos.add(t.repository || t.porte.slice(0, t.porte.lastIndexOf(".")));
      if (!nachMethode.has(m)) nachMethode.set(m, []);
      nachMethode.get(m).push(t.porte);
    }
    return { tore, nachMethode, repos, verschoben };
  }

  // ------------------------------------------------------------
  //  LES FICHES DU 05.09 (regex recopiée de fichenAusHtml)
  // ------------------------------------------------------------
  const entities = (s) => String(s || "").replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&rsquo;/g, "’").replace(/&laquo;/g, "«")
    .replace(/&raquo;/g, "»").replace(/&mdash;/g, "—").replace(/&amp;/g, "&");
  const textVon = (h) => entities(String(h || "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();

  function fichenAusHtml(html) {
    const raus = new Map();
    const re = /<article class="fn" id="([^"]+)">\s*<h4>([\s\S]*?)<\/h4>([\s\S]*?)<\/article>/g;
    let m;
    while ((m = re.exec(html))) {
      const roh = m[2] + " " + m[3];
      const codes = [...roh.matchAll(/<code>([\s\S]*?)<\/code>/g)].map((c) => textVon(c[1]));
      const prosa = textVon(roh.replace(/<code>[\s\S]*?<\/code>/g, " ⟂ "));
      raus.set(m[1], { codes, prosa });
    }
    return raus;
  }

  // ------------------------------------------------------------
  //  LECTURE D'UNE CITATION : fichiers, portes, clefs, ancres, identifiants
  // ------------------------------------------------------------
  const R_PFAD = /(?<![\w./-])((?:[\w.-]+\/)*[\w-]+(?:\.[\w-]+)*\.(?:jsx|js|mjs))(?![\w])((?::\d[\d,\s–-]*)|(?:#[A-Za-z_$][\w$]*))?/g;
  const R_KVCIT = new RegExp(`(?<![\\w$])((?:${KV_PRAEFIXE.join("|")}):[A-Za-z_][A-Za-z0-9_]*)`, "g");
  const R_ANKTOK = /(?<![\w.-])([A-Za-z][A-Za-z0-9_]*(?:[.-][A-Za-z0-9_]+)+)/g;
  const R_IDENT = /(?<![\w$])([A-Za-z_$][\w$]*)/g;
  const hatHoecker = (w) => /^[a-z_$][a-z0-9_$]*[A-Z]/.test(w) || /^[A-Z][a-z0-9]+[A-Z]/.test(w)
    || /^[A-Z][A-Z0-9]*_[A-Z0-9_]+$/.test(w);

  function resolvePfad(idx, p) {
    if (p.startsWith("src/")) return idx.alleDateien.includes(p) ? [p] : [];
    const p2 = p.replace(/^\.\//, "");
    return idx.alleDateien.filter((d) => d === p2 || d.endsWith("/" + p2));
  }

  /** Tout ce qu'un texte cite. `codes` : les segments <code> (lecture large) ;
   *  `prosa` : le reste (lecture étroite : seulement les formes de code). */
  function zitate(codes, prosa) {
    const z = { pfade: [], pfadRoh: [], hashIdent: [], tore: [], kv: [], ankerTok: [], codeWort: [], ident: [], aufruf: [] };
    const alle = [...codes, prosa];
    for (const t of alle) {
      for (const m of t.matchAll(R_PFAD)) {
        z.pfade.push(m[1]);
        z.pfadRoh.push(m[1].split("/").pop() + (m[2] && m[2].startsWith(":") ? ":" + m[2].slice(1).replace(/\s+/g, "").replace(/[,–-]+$/, "") : ""));
        if (m[2] && m[2].startsWith("#")) z.hashIdent.push({ datei: m[1], name: m[2].slice(1) });
      }
      for (const m of t.matchAll(/(?<![\w$])([A-Za-z_$][\w$]*)\.([A-Za-z_$][\w$]*)/g)) z.tore.push([m[1], m[2]]);
      for (const m of t.matchAll(R_KVCIT)) z.kv.push(m[1]);
    }
    // Les ancres se lisent hors <code> : dans le document du 05.09, un `a.b`
    // entre <code> est un chemin de donnée (`fp.fahrzeuge`), jamais une ancre.
    for (const m of prosa.matchAll(R_ANKTOK)) z.ankerTok.push(m[1]);
    for (const c of codes) {
      const k = c.trim();
      if (/^[A-Za-z][A-Za-z0-9_]*$/.test(k)) z.codeWort.push(k);
    }
    // identifiants : on retire chemins, clefs, chaînes entre guillemets
    const nettoie = (t) => t.replace(R_PFAD, " ").replace(R_KVCIT, " ")
      .replace(/"[^"]*"|«[^»]*»|“[^”]*”/g, " ");
    for (const c of codes) {
      const t = nettoie(c);
      for (const m of t.matchAll(R_IDENT)) {
        const w = m[1];
        const vor = t[m.index - 1];
        const nach = t.slice(m.index + w.length).trimStart()[0];
        if (vor === "." && !hatHoecker(w)) continue; // propriété générique : einsatz.name
        if (vor === "-" || nach === "-") continue; // morceau d'ancre ou de mot composé
        // un mot minuscule sans bosse (module, champ, classe CSS : « notation »,
        // « einsatz », « cbar ») ne désigne une définition qu'en forme d'appel.
        if (nach === "(") { z.ident.push(w); z.aufruf.push(w); continue; }
        if (/^[a-z_$][a-z0-9_$]*$/.test(w)) continue;
        z.ident.push(w);
      }
    }
    const p = nettoie(prosa);
    for (const m of p.matchAll(R_IDENT)) {
      const w = m[1];
      const nach = p.slice(m.index + w.length)[0];
      const vor = p[m.index - 1];
      if (vor === "-" || nach === "-") continue;
      if (nach === "(") { z.ident.push(w); z.aufruf.push(w); continue; }
      if (hatHoecker(w)) z.ident.push(w);
    }
    for (const h of z.hashIdent) z.ident.push(h.name);
    for (const k of Object.keys(z)) if (Array.isArray(z[k]) && typeof z[k][0] !== "object") z[k] = [...new Set(z[k])];
    return z;
  }

  // ------------------------------------------------------------
  //  LA RÉSOLUTION D'UNE FONCTION
  // ------------------------------------------------------------
  function anker(idx, name, bevorzugt, extraErlaubt) {
    const sites = idx.ankerLit.get(name);
    if (sites && sites.length) {
      const r = [...sites].sort((a, b) =>
        (bevorzugt.has(a.datei) ? 0 : 1) - (bevorzugt.has(b.datei) ? 0 : 1)
        || a.form - b.form || cmp(a.datei, b.datei) || a.zeile - b.zeile)[0];
      return { art: "anker", wert: name, datei: r.datei, zeile: r.zeile };
    }
    if (extraErlaubt) {
      // ancre déclarée par l'écran mais posée sous une autre forme (id="…",
      // chaîne passée à un composant) : la chaîne littérale, dans les fichiers
      // préférés d'abord, puis dans src trié.
      const ordre = [...[...bevorzugt].sort(cmp), ...idx.dateien];
      for (const d of ordre) {
        const L = idx.zeilen.get(d);
        if (!L) continue;
        for (let i = 0; i < L.length; i++) {
          const z = L[i];
          if (!z.includes(name)) continue;
          if (!(z.includes(`"${name}"`) || z.includes(`'${name}'`) || z.includes("`" + name + "`"))) continue;
          if (istKommentar(z, z.indexOf(name))) continue;
          return { art: "anker", wert: name, datei: d, zeile: i + 1 };
        }
      }
    }
    return null;
  }

  function gabaritAnker(idx, tok, bevorzugt, erlaubtePraefixe) {
    let best = null;
    for (const [p, sites] of idx.gabarit) {
      // « x.<clé> » : le texte écrit le préfixe lui-même, sans son séparateur
      const genau = p.length === tok.length + 1 && p.startsWith(tok) && /[.\-_]$/.test(p);
      if (!genau) {
        if (!tok.startsWith(p) || tok.length <= p.length) continue;
        const sep = /[.\-_]$/.test(p) || /[.\-_]/.test(tok[p.length]);
        if (!sep) continue;
      }
      if (p.length < 6 && !erlaubtePraefixe.has(p)) continue;
      if (!best || p.length > best.p.length) best = { p, sites };
    }
    if (!best) return null;
    const r = [...best.sites].sort((a, b) =>
      (bevorzugt.has(a.datei) ? 0 : 1) - (bevorzugt.has(b.datei) ? 0 : 1)
      || cmp(a.datei, b.datei) || a.zeile - b.zeile)[0];
    return { art: "anker", wert: best.p, datei: r.datei, zeile: r.zeile };
  }

  function loese(idx, gates, { codes, prosa, bevorzugtePfade = [], schirm = null, datei = null }) {
    const z = zitate(codes, prosa);
    const orte = [];
    const fehlt = { absent: [], verbreitet: [], lokal: [], toreUnbekannt: [], kvUnbekannt: [] };

    // fichiers cités → préférences et sites `datei`
    // Un nom ambigu (« repository.js:451 ») ne vaut que dans un module déjà
    // nommé sans ambiguïté par la même fiche ; sinon il ne préfère rien.
    const zitierteDateien = new Set();
    const modulVon = (d) => (d.match(/^src\/modules\/[^/]+\//) || [d.slice(0, d.lastIndexOf("/") + 1)])[0];
    const mehrdeutig = [];
    for (const p of z.pfade) {
      const r = resolvePfad(idx, p);
      if (r.length === 1) zitierteDateien.add(r[0]); else if (r.length > 1) mehrdeutig.push(r);
    }
    const module = new Set([...zitierteDateien].map(modulVon));
    for (const r of mehrdeutig) for (const d of r) if (module.has(modulVon(d))) zitierteDateien.add(d);
    for (const p of z.pfade) {
      const r = resolvePfad(idx, p).filter((d) => /^src\/modules\/.*\.jsx$/.test(d));
      if (r.length === 1) orte.push({ art: "datei", wert: r[0], datei: r[0], zeile: 1 });
    }
    if (datei && existsSync(join(idx.racine, datei)) && statSync(join(idx.racine, datei)).isFile())
      orte.push({ art: "datei", wert: datei, datei, zeile: 1 });

    const bevorzugt = new Set([...zitierteDateien, ...bevorzugtePfade]);
    const verbraucht = new Set();

    // portes
    for (const [a, b] of z.tore) {
      if (!gates.repos.has(a) || /^(?:jsx?|mjs)$/.test(b)) continue; // « rechnungRepository.js » est un fichier
      verbraucht.add(a); verbraucht.add(b);
      const t = gates.tore.get(`${a}.${b}`);
      if (t) orte.push({ art: "porte", wert: `${a}.${b}`, datei: t.datei, zeile: t.zeile });
      else fehlt.toreUnbekannt.push(`${a}.${b}`);
    }
    const istCode = new Set(z.codeWort);
    for (const w of z.ident) {
      if (verbraucht.has(w) || !gates.nachMethode.has(w) || STOP.has(w)) continue;
      if (!(istCode.has(w) || z.aufruf.includes(w))) continue;
      let kand = gates.nachMethode.get(w);
      if (kand.length > 1) kand = kand.filter((p) => bevorzugt.has(gates.tore.get(p).datei));
      verbraucht.add(w);
      if (kand.length === 1) {
        const t = gates.tore.get(kand[0]);
        orte.push({ art: "porte", wert: kand[0], datei: t.datei, zeile: t.zeile });
      }
    }

    // clefs KV
    for (const k0 of z.kv) {
      const k = k0.split(".")[0].replace(/:+$/, "");
      const s = idx.kv.get(k);
      if (s) orte.push({ art: "schluessel", wert: k, datei: s.datei, zeile: s.zeile });
      else fehlt.kvUnbekannt.push(k);
    }

    // ancres
    const schirmAnker = new Set(schirm ? [
      ...(schirm.anker || []),
      ...(schirm.tueren || []).flatMap((t) => t.anker || []),
      ...(schirm.gemeinsam || []),
    ] : []);
    const schirmPraefixe = new Set(schirm ? (schirm.ankerGabarit || []).map((g) => g.praefix) : []);
    const ankerGefunden = new Set();
    for (const tok of z.ankerTok) {
      const a = anker(idx, tok, bevorzugt, schirmAnker.has(tok));
      if (a) { orte.push(a); ankerGefunden.add(tok); continue; }
      const g = gabaritAnker(idx, tok, bevorzugt, schirmPraefixe);
      if (g) { orte.push(g); ankerGefunden.add(tok); continue; }
      // ancre abrégée par la recette (« fall.grund » pour
      // « unterkunft-entscheidung.fall.grund ») : une seule ancre déclarée par
      // l'écran se termine par elle
      if (schirm) {
        const voll = [...schirmAnker].filter((x) => x.endsWith("." + tok) || x.endsWith("-" + tok));
        if (voll.length === 1) {
          const a2 = anker(idx, voll[0], bevorzugt, true);
          if (a2) { orte.push(a2); ankerGefunden.add(tok); }
        }
      }
    }
    // ancres d'un mot cité en prose et déclarées par l'écran
    if (schirm) {
      for (const m of prosa.matchAll(/(?<![\w.-])([a-z][a-z0-9_]*)(?![\w.-])/g)) {
        const tok = m[1];
        if (!schirmAnker.has(tok) || ankerGefunden.has(tok)) continue;
        const a = anker(idx, tok, bevorzugt, true);
        if (a) { orte.push(a); ankerGefunden.add(tok); verbraucht.add(tok); }
      }
    }

    // identifiants
    const nachDatei = new Map();
    for (const h of z.hashIdent) {
      const ds = new Set(resolvePfad(idx, h.datei));
      const d = (idx.defs.get(h.name) || []).filter((x) => ds.has(x.datei));
      if (d.length) { nachDatei.set(h.name, d); }
    }
    for (const w of z.ident) {
      if (verbraucht.has(w) || STOP.has(w) || w.length < 4) continue;
      if (gates.nachMethode.has(w) || gates.repos.has(w)) continue;
      let d = nachDatei.get(w) || idx.defs.get(w) || [];
      if (!d.length) { fehlt.absent.push(w); continue; }
      if (!nachDatei.has(w)) {
        const imZitat = d.filter((x) => bevorzugt.has(x.datei));
        if (d.length > 3) {
          // plus de 3 définitions : pris seulement si un fichier cité en porte une seule
          if (imZitat.length === 1) d = imZitat;
          else { fehlt.verbreitet.push(`${w} (${d.length})`); continue; }
        } else if (imZitat.length) d = imZitat;
        else if (d.filter((x) => x.exportiert).length === 1) d = d.filter((x) => x.exportiert);
        // une donnée locale (variable indentée qui ne porte pas de fonction) ne
        // se prend que si elle est unique dans src ET dans un fichier cité
        if (d.every((x) => x.art === "local")
          && !(idx.defs.get(w).length === 1 && bevorzugt.has(d[0].datei))) { fehlt.lokal.push(w); continue; }
        d = d.filter((x) => x.art !== "local" || bevorzugt.has(x.datei));
      }
      for (const x of d) orte.push({ art: "bezeichner", wert: w, datei: x.datei, zeile: x.zeile });
    }

    // dédoublonnage + tri
    const schon = new Set();
    const raus = [];
    for (const o of orte) {
      const k = `${o.art}\u0000${o.wert}\u0000${o.datei}\u0000${o.zeile}`;
      if (schon.has(k)) continue;
      schon.add(k);
      raus.push({ art: o.art, wert: o.wert, datei: o.datei, zeile: o.zeile });
    }
    raus.sort((a, b) => ART_ORDNUNG.indexOf(a.art) - ART_ORDNUNG.indexOf(b.art)
      || cmp(a.datei, b.datei) || a.zeile - b.zeile || cmp(a.wert, b.wert));

    let motif;
    if (!raus.length) {
      const teile = [];
      const roh = [...new Set(z.pfadRoh)];
      if (roh.length) teile.push(`la fiche ne cite que ${roh.slice(0, 6).join(", ")}${roh.length > 6 ? ", …" : ""}`
        + (zitierteDateien.size ? "" : " (fichiers introuvables aujourd'hui)"));
      else teile.push("la fiche ne cite aucun fichier");
      const absent = [...new Set(fehlt.absent)];
      if (absent.length) teile.push(`identifiants absents d'aujourd'hui : ${absent.slice(0, 8).join(", ")}${absent.length > 8 ? ", …" : ""}`);
      if (fehlt.verbreitet.length) teile.push(`identifiants trop répandus (> 3 définitions) : ${fehlt.verbreitet.slice(0, 6).join(", ")}`);
      if (fehlt.lokal.length) teile.push(`identifiants qui ne sont que des variables locales hors des fichiers cités : ${[...new Set(fehlt.lokal)].slice(0, 6).join(", ")}`);
      if (fehlt.toreUnbekannt.length) teile.push(`portes absentes du Gate Sweep : ${[...new Set(fehlt.toreUnbekannt)].join(", ")}`);
      if (fehlt.kvUnbekannt.length) teile.push(`clefs KV introuvables : ${[...new Set(fehlt.kvUnbekannt)].join(", ")}`);
      if (!absent.length && !fehlt.verbreitet.length && !fehlt.lokal.length && !fehlt.toreUnbekannt.length && !fehlt.kvUnbekannt.length)
        teile.push("aucun identifiant, porte, ancre ni clef KV reconnaissable");
      motif = teile.join(" ; ");
    }
    return { orte: raus, motif };
  }

  // ------------------------------------------------------------
  //  L'INTERFACE
  // ------------------------------------------------------------
  function funktionsOrte(racine) {
    const idx = baueIndex(racine);
    idx.racine = racine;
    const gates = baueTore(racine, idx);
    const abd = JSON.parse(readFileSync(join(racine, ABDECKUNG), "utf8"));
    const reg = JSON.parse(readFileSync(join(racine, SCHIRME), "utf8"));
    const fichen = fichenAusHtml(readFileSync(join(racine, DOC), "utf8"));
    const gemeinsam = reg.gemeinsameWirtAnker || [];
    const rezepte = new Map();
    for (const s of reg.schirme) for (const r of s.rezepte || []) rezepte.set(`${s.id}|${r.id}`, { s, r });

    const zeilen = [...abd.zeilen].sort((a, b) => cmp(a.szenario, b.szenario));
    const aus = new Map();
    for (const z of zeilen) {
      const spalten = [z.input, z.upstream, z.downstream].filter((x) => typeof x === "string");
      let res, quelle;
      if (z.quelle === "schirme-nach-abbildung") {
        quelle = "schirme";
        const teile = z.szenario.split("|");
        const e = rezepte.get(`${z.schirm || teile[1]}|${z.anker || teile[2]}`);
        const s = e ? e.s : (reg.schirme.find((x) => x.id === z.schirm) || null);
        const r = e ? e.r : null;
        const prosa = [
          ...(r ? [r.titel, ...(r.gesten || []), ...(r.lesen || []),
            ...(Array.isArray(r.korrektur) ? r.korrektur : r.korrektur ? [String(r.korrektur)] : [])] : []),
          ...spalten,
        ].join(" · ");
        const bevorzugtePfade = s ? [s.datei, ...(s.tueren || []).map((t) => t.wirt)].filter(Boolean) : [];
        res = loese(idx, gates, {
          codes: [], prosa, bevorzugtePfade,
          schirm: s ? { ...s, gemeinsam } : null,
          datei: z.datei || (s && s.datei) || null,
        });
      } else {
        quelle = "abbildung";
        // Les colonnes input/upstream/downstream sont des copies tronquées des
        // champs de la fiche (Étapes, Quand, Et ensuite) sans les <code> : la
        // fiche entière les contient. Elles ne servent que si la fiche manque.
        const f = fichen.get(z.anker);
        const codes = f ? f.codes : [];
        const prosa = f ? f.prosa : spalten.join(" · ");
        res = loese(idx, gates, { codes, prosa });
        if (!f && !res.orte.length) res.motif = `fiche « ${z.anker} » absente du document du 05.09 ; ` + res.motif;
      }
      const wert = { profil: z.profil, quelle, orte: res.orte };
      if (!res.orte.length) wert.motif = res.motif;
      aus.set(z.szenario, wert);
    }
    return aus;
  }

  function funktionsOrteJson(racine) {
    const m = funktionsOrte(racine);
    const o = {};
    for (const k of [...m.keys()].sort(cmp)) {
      const v = m.get(k);
      const e = { profil: v.profil, quelle: v.quelle, orte: v.orte.map((x) => ({ art: x.art, wert: x.wert, datei: x.datei, zeile: x.zeile })) };
      if (v.motif !== undefined) e.motif = v.motif;
      o[k] = e;
    }
    return o;
  }

  return { funktionsOrte };
})();

// ------------------------------------------------------------
//  13. LA LECTURE DES CARTES DU TEST ULTIME (DATA-LINEAGE, IMPACT-GRAPH, EVENT-EFFECT).
//  Écrit pour ce lot par un sous-agent, relu et intégré ici tel quel, dans
//  sa propre portée (aucun nom n'en sort que ceux du `return`).
// ------------------------------------------------------------
const CARTES = (() => {
  // cartes.mjs : lecteur MECANIQUE des trois cartes du test ultime (DATA-LINEAGE, IMPACT-GRAPH, EVENT-EFFECT).
  //
  // Interface :  kartenEintraege(racine) -> Array<Eintrag>, tri par doc (ordre alphabetique) puis zeile.
  //              extrahiereTokens(racine, texte) -> Token[]   (aide au controle : meme extraction que pour une cellule)
  // Ne lit que des fichiers (docs/TEST-ULTIME/*.md ; un index des fichiers de src/ scripts/ supabase/ pour resoudre
  // les chemins ; les CREATE TABLE de supabase/). Aucun effet de bord a l'import. Aucune date, aucun hasard,
  // readdir toujours trie, tri explicite des entrees et des tokens : deux appels = meme JSON.
  //
  // Une entree :
  //   { doc, zeile, bis, art, titel, abschnitt, relation?, brut?, kurz?, schreiber: Token[], leser: Token[], sonst: Token[] }
  //   doc      "DATA-LINEAGE" | "EVENT-EFFECT" | "IMPACT-GRAPH"
  //   zeile    1-based, ligne du .md ou l'entree commence (ligne du tableau ; titre de section ou "FAIT" pour une section a puces)
  //   bis      derniere ligne couverte par l'entree (= zeile pour une ligne de tableau simple)
  //   art      "fait" | "noeud" | "arete" | "evenement"
  //   titel    premiere cellule en texte nu (<= 160 caracteres) ; pour un tableau champ/valeur : la valeur de la ligne
  //            "fait"/"geste" ; pour une section a puces : le titre de section ou l'ouverture "FAIT ..."
  //   abschnitt  dernier titre Markdown avant l'entree (<= 120 caracteres)
  //   kurz      "5/9" : ligne de tableau de 5 cellules sous un en-tete de 9 colonnes. Les cellules sont alignees a gauche ;
  //             les roles (schreiber/leser) d'une telle ligne sont donc incertains (EVENT-EFFECT l.10-14 : colonne "geste ecran" absente)
  //   relation  aretes d'un tableau a colonne "relation" : WRITES | READS | DISPLAYS | CALLS | AFFECTS_* | ... ;
  //             brut = texte d'origine quand la relation etait ecrite en toutes lettres ("EST LU PAR", "ecrit", "lit"...)
  // Un token :
  //   {art:"datei",      wert:"lib/lohn.js", pfad?:"src/lib/lohn.js", fn?:"rateFor", zeile_doc?:123}
  //   {art:"ecran",      wert:"UnterkunftKarte"}                 (de `ecran.UnterkunftKarte`)
  //   {art:"funktion",   wert:"rateFor"}
  //   {art:"porte",      wert:"unterkunftRepository.aendern"}
  //   {art:"schluessel", wert:"state:material.bewegungen", basis?:"state:material"}
  //   {art:"stammdaten", wert:"loehne", pfad?:"loehne.ma"}          (de `sd.loehne...` / `stammdaten.loehne...`)
  //   {art:"tabelle",    wert:"app_state"}
  // zeile_doc est la ligne que LE DOC cite (jamais une ligne verifiee dans le code) ; pfad n'existe que si le chemin
  // cite se resout de facon unique dans le depot.


  const DOC_DIR = "docs/TEST-ULTIME";
  const DOCS = ["DATA-LINEAGE", "EVENT-EFFECT", "IMPACT-GRAPH"]; // ordre alphabetique = ordre de sortie
  const ART_PAR_DOC_PROSE = { "DATA-LINEAGE": "fait", "IMPACT-GRAPH": "fait", "EVENT-EFFECT": "evenement" };
  const ART_PAR_DOC_TABELLE = { "DATA-LINEAGE": "fait", "EVENT-EFFECT": "evenement" };

  const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

  /* ------------------------------------------------------------------ */
  /* Texte : normalisation, texte nu, decoupe des cellules               */
  /* ------------------------------------------------------------------ */

  function normLabel(s) {
    return String(s)
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/œ/g, "oe")
      .replace(/[*`]/g, "")
      .replace(/[’‘]/g, "'")
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim()
      .replace(/[\s:?.]+$/, "");
  }

  function kuerze(t, max) {
    if (t.length <= max) return t;
    let cut = t.slice(0, max - 1);
    const last = cut.charCodeAt(cut.length - 1);
    if (last >= 0xd800 && last <= 0xdbff) cut = cut.slice(0, -1); // pas de moitie de paire surrogate
    return cut.trimEnd() + "…";
  }

  // texte nu : sans gras/italique/code/liens, espaces compactes
  function plain(s, max = 160) {
    let t = String(s);
    t = t.replace(/\\\|/g, "|");
    t = t.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1");
    t = t.replace(/<br\s*\/?>/gi, " ");
    t = t.replace(/\*\*|__/g, "");
    t = t.replace(/`+/g, "");
    t = t.replace(/\*([^*\n]+)\*/g, "$1");
    t = t.replace(/\s+/g, " ").trim();
    return kuerze(t, max);
  }

  const SEP_RE = /^\|[\s:|-]*-{3,}[\s:|-]*\|?\s*$/;
  const isSep = (l) => SEP_RE.test(l);

  // cellules d'une ligne de tableau : `\|` = pipe litteral, les `|` dans un code span ne coupent pas
  function zellen(line) {
    const s = line.trim().replace(/^\|/, "");
    const out = [];
    let cur = "";
    let inCode = 0;
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (ch === "\\" && s[i + 1] === "|") {
        cur += "|";
        i++;
        continue;
      }
      if (ch === "`") {
        let j = i;
        while (s[j] === "`") j++;
        const run = j - i;
        if (inCode === 0) inCode = run;
        else if (inCode === run) inCode = 0;
        cur += s.slice(i, j);
        i = j - 1;
        continue;
      }
      if (ch === "|" && !inCode) {
        out.push(cur);
        cur = "";
        continue;
      }
      cur += ch;
    }
    out.push(cur);
    if (inCode !== 0) {
      // accent grave non ferme : repli sur la decoupe naive
      const naive = s.split(/(?<!\\)\|/).map((c) => c.replace(/\\\|/g, "|"));
      if (naive.length && naive[naive.length - 1].trim() === "") naive.pop();
      return naive;
    }
    if (out.length && out[out.length - 1].trim() === "") out.pop();
    return out;
  }

  /* ------------------------------------------------------------------ */
  /* Contexte lu dans le depot : fichiers, modules, tables               */
  /* ------------------------------------------------------------------ */

  const DATEI_EXT = ["jsx", "js", "mjs", "cjs", "tsx", "ts", "sql", "css"];
  const SKIP_DIRS = new Set(["node_modules", ".git", "__tests__", "dist", "build", "coverage"]);

  function walk(absDir, relDir, out) {
    let ents;
    try {
      ents = fs.readdirSync(absDir, { withFileTypes: true });
    } catch {
      return;
    }
    ents.sort((a, b) => cmp(a.name, b.name));
    for (const e of ents) {
      if (e.name.startsWith(".")) continue;
      const rel = relDir ? relDir + "/" + e.name : e.name;
      if (e.isDirectory()) {
        if (SKIP_DIRS.has(e.name)) continue;
        walk(path.join(absDir, e.name), rel, out);
      } else if (e.isFile()) {
        out.push(rel);
      }
    }
  }

  function baueKontext(racine, nodeTypes) {
    const alle = [];
    for (const d of ["src", "scripts", "supabase"]) walk(path.join(racine, d), d, alle);
    const dateien = alle.filter((p) => DATEI_EXT.includes(p.slice(p.lastIndexOf(".") + 1))).sort(cmp);
    const dateiSet = new Set(dateien);

    const moduleNames = new Set();
    for (const p of dateien) {
      if (!(p.startsWith("src/lib/") || p.startsWith("src/modules/") || p.startsWith("src/data/"))) continue;
      const base = p.slice(p.lastIndexOf("/") + 1).replace(/\.[^.]+$/, "");
      if (/^[a-z][a-z0-9_]{2,}$/.test(base) && base !== "index") moduleNames.add(base);
    }

    const tables = new Set(["app_state"]);
    const sqlFiles = alle.filter((p) => p.startsWith("supabase/") && p.endsWith(".sql")).sort(cmp);
    for (const p of sqlFiles) {
      let txt = "";
      try {
        txt = fs.readFileSync(path.join(racine, p), "utf8");
      } catch {
        continue;
      }
      const re = /create\s+table\s+(?:if\s+not\s+exists\s+)?(?:public\.)?"?([a-z_][a-z0-9_]*)"?/gi;
      let m;
      while ((m = re.exec(txt))) tables.add(m[1].toLowerCase());
    }

    const cache = new Map();
    const inhalt = new Map();
    const liesDatei = (p) => {
      if (!inhalt.has(p)) {
        let txt = "";
        try {
          txt = fs.readFileSync(path.join(racine, p), "utf8");
        } catch {
          txt = "";
        }
        inhalt.set(p, txt);
      }
      return inhalt.get(p);
    };
    const definiert = (p, fn) => {
      const f = fn.replace(/\$/g, "\\$");
      const re = new RegExp(
        "(?:function\\s*\\*?\\s*" + f + "\\b|(?:const|let|var)\\s+" + f + "\\b|^\\s*(?:async\\s+)?" + f + "\\s*\\([^)]*\\)\\s*\\{|\\b" + f + "\\s*:\\s*(?:async\\s*)?(?:function|\\())",
        "m",
      );
      return re.test(liesDatei(p));
    };
    // chemin du depot pour un chemin cite dans un doc : exact, sous src/, ou suffixe unique ;
    // un nom nu ambigu est tranche par la seule definition de la fonction citee (#fn), sinon non resolu
    function loese(wert, fn) {
      const key = wert + "#" + (fn || "");
      if (cache.has(key)) return cache.get(key);
      let res = null;
      if (dateiSet.has(wert)) res = wert;
      else if (dateiSet.has("src/" + wert)) res = "src/" + wert;
      else {
        const treffer = dateien.filter((p) => p.endsWith("/" + wert));
        if (treffer.length === 1) res = treffer[0];
        else if (treffer.length > 1 && fn) {
          const def = treffer.filter((p) => definiert(p, fn));
          if (def.length === 1) res = def[0];
        }
      }
      cache.set(key, res);
      return res;
    }
    return { moduleNames, tables, loese, nodeTypes };
  }

  /* ------------------------------------------------------------------ */
  /* Extraction des tokens                                               */
  /* ------------------------------------------------------------------ */

  const KV_PREFIX = ["state", "app", "plan", "chat", "demo", "v2", "ma", "kv", "file"];
  const KV_RE = new RegExp("(?<![A-Za-z0-9_.:/\\-])(" + KV_PREFIX.join("|") + "):([A-Za-z0-9_:\\-.]+)", "g");
  const SD_RE = /(?<![A-Za-z0-9_.])(?:sd|stammdaten)\.([A-Za-z_][A-Za-z0-9_]*)((?:\.[A-Za-z_][A-Za-z0-9_]*)*)/g;
  const PORTE_RE = /(?<![A-Za-z0-9_$])([a-z][A-Za-z0-9_]*(?:Repository|Tor))\s?[.#]([A-Za-z_$][A-Za-z0-9_$]*)/g;
  const ECRAN_RE = /(?<![A-Za-z0-9_])ecran\.([^\s`|,;()[\]{}"'<>]+)/g;
  const HASHFN_RE = /#([A-Za-z_$][A-Za-z0-9_$]{2,})/g;

  const JS_WORDS = new Set(
    (
      "if for while switch return catch function typeof new await async else do try throw delete void in of class import export require super this " +
      "Math Number String Boolean Date Object Array JSON Promise Map Set Symbol Error RegExp parseInt parseFloat isNaN isFinite " +
      "toLowerCase toUpperCase toString toFixed toISOString toLocaleString toLocaleDateString toLocaleTimeString padStart padEnd " +
      "localStorage sessionStorage getElementById querySelector querySelectorAll addEventListener removeEventListener " +
      "setTimeout clearTimeout setInterval clearInterval forEach startsWith endsWith findIndex hasOwnProperty includes indexOf lastIndexOf " +
      "localeCompare replaceAll matchAll charAt codePointAt fromEntries isArray isInteger " +
      "useState useEffect useMemo useCallback useRef useContext useQuery useMutation useReducer queryClient invalidateQueries mutateAsync " +
      "isSuccess isLoading isError isPending isFetching onClick onChange onSubmit className innerHTML textContent preventDefault stopPropagation " +
      "createElement getItem setItem removeItem getTime getDate getDay getMonth getFullYear getHours getMinutes maxLength readOnly tabIndex " +
      "dataTestId testId min max rgb rgba hsl hsla calc url main elementFromPoint innerText"
    ).split(" "),
  );
  const CALL_RE = /(?<![A-Za-z0-9_$.#])([a-z_$][A-Za-z0-9_$]*)\(/g;
  const MODFN_RE = /(?<![A-Za-z0-9_$.#/])([a-z][a-z0-9_]*)\.([a-z][A-Za-z0-9_$]*[A-Z][A-Za-z0-9_$]*)/g;

  function codeSpans(text) {
    const out = [];
    let i = 0;
    while (i < text.length) {
      if (text[i] !== "`") {
        i++;
        continue;
      }
      let j = i;
      while (text[j] === "`") j++;
      const run = j - i;
      let k = j;
      let ende = -1;
      while (k < text.length) {
        if (text[k] === "`") {
          let m = k;
          while (text[m] === "`") m++;
          if (m - k === run) {
            ende = k;
            break;
          }
          k = m;
        } else k++;
      }
      if (ende < 0) {
        i = j;
        continue;
      }
      out.push(text.slice(j, ende).trim());
      i = ende + run;
    }
    return out;
  }

  function gueltigeFn(fn) {
    return (
      /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(fn) &&
      fn.length >= 3 &&
      !JS_WORDS.has(fn) &&
      !DATEI_EXT.includes(fn) &&
      !/[a-z]Ids?$/.test(fn)
    );
  }

  function extrahiere(textRoh, ctx) {
    const text = String(textRoh).replace(/\\\|/g, "|");
    const tokens = [];
    const add = (t) => tokens.push(t);

    // schluessel (KV)
    for (const m of text.matchAll(KV_RE)) {
      const prefix = m[1];
      const val = m[2].replace(/[.:\-]+$/, "");
      if (!val) continue;
      const t = { art: "schluessel", wert: prefix + ":" + val };
      let basis = null;
      if (prefix === "plan") {
        const seg = val.split(":");
        if (seg.length > 1) basis = "plan:" + seg[0];
      } else if (["state", "app", "v2", "kv", "chat", "demo"].includes(prefix)) {
        const p = val.indexOf(".");
        if (p > 0) basis = prefix + ":" + val.slice(0, p);
      }
      if (basis) t.basis = basis;
      add(t);
    }

    // stammdaten (sd.xxx, stammdaten.xxx)
    for (const m of text.matchAll(SD_RE)) {
      const t = { art: "stammdaten", wert: m[1] };
      if (m[2]) t.pfad = m[1] + m[2];
      add(t);
    }

    // porte (xxxRepository.methode / xxxTor.methode)
    for (const m of text.matchAll(PORTE_RE)) {
      if (DATEI_EXT.includes(m[2])) continue;
      add({ art: "porte", wert: m[1] + "." + m[2] });
    }

    // ecran.Xxx
    for (const m of text.matchAll(ECRAN_RE)) {
      const val = m[1].replace(/[.:\-–—]+$/, "");
      if (val) add({ art: "ecran", wert: val });
    }

    // datei (+ #fonction, :ligne, l.ligne)
    for (const m of text.matchAll(/[A-Za-z0-9_\-./]+/g)) {
      let chunk = m[0];
      let end = m.index + chunk.length;
      chunk = chunk.replace(/\.+$/, (d) => {
        end -= d.length;
        return "";
      });
      const ext = chunk.slice(chunk.lastIndexOf(".") + 1);
      if (!DATEI_EXT.includes(ext) || chunk.lastIndexOf(".") < 1) continue;
      if (chunk.includes("//") || chunk.startsWith("/") || chunk.startsWith("-") || chunk.includes("node_modules")) continue;
      const base = chunk.slice(chunk.lastIndexOf("/") + 1);
      if (/^index-[A-Za-z0-9_-]{6,}\.js$/.test(base)) continue;
      if (!/[A-Za-z]/.test(base.replace(/\.[^.]+$/, ""))) continue;
      let wert = chunk.replace(/^\.\//, "").replace(/^src\//, "");
      if (!wert) continue;
      if (/(^|\/)__tests__\//.test(wert) || /\.test\.[jt]sx?$/.test(wert)) continue; // les bancs ne font pas partie de l'app
      const t = { art: "datei", wert };
      let rest = text.slice(end);
      let fn = null;
      let zl = null;
      const mf = /^#([A-Za-z_$][A-Za-z0-9_$]*)/.exec(rest);
      if (mf) {
        fn = mf[1];
        rest = rest.slice(mf[0].length);
        if (/(Repository|Tor)$/.test(fn) && rest[0] === ".") fn = null; // objet porte, pas une fonction
      }
      const ml = /^:(\d+)(?:[-–]\d+)?/.exec(rest) || /^[`)\]*]*\s*[,;(]?\s*(?:ll?\.|Zeile)\s*(\d+)/.exec(rest);
      if (ml) zl = Number(ml[1]);
      const pfad = ctx.loese(wert, fn);
      if (pfad) t.pfad = pfad;
      if (fn) t.fn = fn;
      if (zl) t.zeile_doc = zl;
      add(t);
      if (fn && gueltigeFn(fn)) add({ art: "funktion", wert: fn });
    }

    // funktion : #fn n'importe ou
    for (const m of text.matchAll(HASHFN_RE)) {
      const fn = m[1];
      if (/^[0-9a-fA-F]{3,8}$/.test(fn)) continue;
      const after = text[m.index + m[0].length];
      if (/(Repository|Tor)$/.test(fn) && after === ".") continue;
      if (m.index >= 2 && text.slice(m.index - 2, m.index) === "](") continue;
      if (gueltigeFn(fn)) add({ art: "funktion", wert: fn });
    }

    // funktion : dans les accents graves
    for (const span of codeSpans(text)) {
      const nodeKey = span.replace(/\(\)$/, "").trim();
      const nt = ctx.nodeTypes.get(nodeKey);
      if (nt === "fonction") {
        const fn = nodeKey.split(/[.#]/).pop();
        if (gueltigeFn(fn)) add({ art: "funktion", wert: fn });
      }
      if (nt === "fait" || nt === "ecran" || nt === "écran") continue; // un fait n'est pas une fonction
      for (const m of span.matchAll(CALL_RE)) {
        if (gueltigeFn(m[1])) add({ art: "funktion", wert: m[1] });
      }
      const bare = span.replace(/^#/, "").replace(/\(\)$/, "");
      if (/^[a-z]{2,}[A-Za-z0-9_$]*$/.test(bare) && /^[a-z]{2,}[a-z0-9_$]*[A-Z]/.test(bare) && bare.length >= 5 && gueltigeFn(bare)) {
        add({ art: "funktion", wert: bare });
      }
      for (const m of span.matchAll(MODFN_RE)) {
        if (!ctx.moduleNames.has(m[1]) || m[1] === "stammdaten") continue;
        if (m[2].length < 5 || !gueltigeFn(m[2])) continue;
        add({ art: "funktion", wert: m[2] });
      }
    }

    // tabelle : contexte SQL, from("x"), nom connu avec underscore entre accents graves
    const tab = (name) => {
      if (name && !SQL_WORDS.has(name)) add({ art: "tabelle", wert: name });
    };
    for (const m of text.matchAll(/\bfrom\(\s*["'`]([A-Za-z_][A-Za-z0-9_]*)["'`]\s*\)/g)) tab(m[1]);
    for (const m of text.matchAll(/\b(?:FROM|JOIN|INTO|UPDATE|TABLE)\s+(?:ONLY\s+)?(?:public\.)?([a-z_][a-z0-9_]*)\b(\s*\()?/g)) {
      if (!m[2] || ctx.tables.has(m[1])) tab(m[1]);
    }
    for (const m of text.matchAll(/\b(?:PATCH|POST|PUT|DELETE|GET|UPSERT)\s+(?:rest\/v1\/)?(?:public\.)?([a-z_][a-z0-9_]*)(?![A-Za-z0-9_:])/g)) {
      if (ctx.tables.has(m[1])) tab(m[1]);
    }
    for (const span of codeSpans(text)) {
      if (/^[a-z][a-z0-9]*_[a-z0-9_]+$/.test(span) && ctx.tables.has(span)) tab(span);
    }
    for (const m of text.matchAll(/\b[Tt]abelle?s?\s+`([a-z_][a-z0-9_]*)`/g)) {
      if (ctx.tables.has(m[1]) && m[1].includes("_")) tab(m[1]);
    }

    return tokens;
  }
  const SQL_WORDS = new Set(["select", "set", "where", "values", "only", "if", "not", "exists", "the", "table", "public"]);

  const ART_ORDER_KEYS = ["art", "wert", "basis", "pfad", "fn", "zeile_doc"];
  function tokenKey(t) {
    return ART_ORDER_KEYS.map((k) => (t[k] === undefined ? "" : String(t[k]))).join("\u0001");
  }
  function finalisiereTokens(list) {
    const seen = new Map();
    for (const t of list) {
      const k = tokenKey(t);
      if (!seen.has(k)) {
        const o = {};
        for (const key of ART_ORDER_KEYS) if (t[key] !== undefined) o[key] = t[key];
        seen.set(k, o);
      }
    }
    return [...seen.entries()]
      .sort((a, b) => {
        const ta = a[1];
        const tb = b[1];
        return (
          cmp(ta.art, tb.art) ||
          cmp(ta.wert, tb.wert) ||
          cmp(ta.fn ?? "", tb.fn ?? "") ||
          (ta.zeile_doc ?? 0) - (tb.zeile_doc ?? 0) ||
          cmp(a[0], b[0])
        );
      })
      .map((e) => e[1]);
  }

  /* ------------------------------------------------------------------ */
  /* Roles : table de correspondance explicite des en-tetes et etiquettes */
  /* ------------------------------------------------------------------ */

  // en-tetes (normalises) -> role. Tout ce qui n'est pas liste ici va dans `sonst`.
  const SCHREIBER_HEADERS = new Set([
    "ecrivain(s)",
    "ecrivains",
    "ecrivain",
    "ecrivains du fait",
    "commande/handler",
    "commande / handler",
    "commande",
    "ecriture",
    "commande / ecriture",
    "posee par",
  ]);
  const LESER_HEADERS = new Set([
    "consommateur(s)",
    "consommateurs",
    "consommateur",
    "consommateur en aval",
    "ecran aval",
    "ecran",
    "lecteur",
    "lecteurs",
    "demandee par",
  ]);
  const NUM_HEADERS = new Set(["#", "n°", "no"]);

  function roleDeEntete(hn) {
    if (SCHREIBER_HEADERS.has(hn)) return "schreiber";
    if (LESER_HEADERS.has(hn)) return "leser";
    if (NUM_HEADERS.has(hn)) return "num";
    return "sonst";
  }

  // etiquettes de ligne (tableaux champ/valeur, listes a puces) -> role
  function roleDeEtiquette(ln) {
    if (/^(ecrivain|ecriture|commande|handler|pose par|posee par|ecrit par)/.test(ln)) return "schreiber";
    if (/^(consommateur|lecteur|ecran)/.test(ln)) return "leser";
    return "sonst";
  }
  const FACT_ROW_RE = /^(fait( critique| metier)?|geste( ecran| d'ecran)?|evenement( metier)?)$/;
  const KV_HEAD_FIRST = new Set(["", "champ", "element", "etage", "maillon", "etape"]);
  const DITTO = new Set(["idem", "″", "〃", "ditto"]);
  const PLAIN_ATTACH_RE = /^(ecrivains?|consommateurs?|declencheurs?|lecteurs?|ecriture)$/;

  // relations : table de correspondance explicite. orientation = quelles cellules portent quel role
  const ORIENT = {
    schreiberVers: { from: "schreiber", to: "sonst" }, // from ecrit to
    faitVersLecteur: { from: "sonst", to: "leser" }, // from (fait) est lu par to
    lecteurVersFait: { from: "leser", to: "sonst" }, // from lit to (fait)
    neutre: { from: "sonst", to: "sonst" },
  };
  const REL_CANON = {
    WRITES: ORIENT.schreiberVers,
    READS: ORIENT.faitVersLecteur,
    DISPLAYS: ORIENT.faitVersLecteur,
  };
  const REL_FREI = [
    [/^ecrit\b/, "WRITES", ORIENT.schreiberVers],
    [/^(lit|lisent)\b/, "READS", ORIENT.lecteurVersFait],
    [/^est lue? par\b/, "READS", ORIENT.faitVersLecteur],
    [/^appelle[nt]?\b/, "CALLS", ORIENT.neutre],
  ];
  function interpretiereRelation(cell) {
    const raw = plain(cell, 80);
    const nrm = normLabel(raw);
    for (const [re, name, orient] of REL_FREI) {
      if (re.test(nrm)) {
        const kanon = /^[A-Z][A-Z0-9_]+$/.test(raw) && raw === name;
        return { name, orient, brut: kanon ? null : raw };
      }
    }
    if (/^[A-Z][A-Z0-9_]+$/.test(raw)) return { name: raw, orient: REL_CANON[raw] || ORIENT.neutre, brut: null };
    const kurz = nrm.split(/[(—:]/)[0];
    const name = kurz.toUpperCase().replace(/[^A-Z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 40) || "INCONNUE";
    return { name, orient: ORIENT.neutre, brut: raw };
  }
  const REL_ZEILE_RE = /^[A-Z][A-Z0-9_]+$/;

  /* ------------------------------------------------------------------ */
  /* En-tetes de tableaux                                                */
  /* ------------------------------------------------------------------ */

  function artFuerTabelle(doc, hn) {
    if (doc !== "IMPACT-GRAPH") return ART_PAR_DOC_TABELLE[doc];
    if (hn.includes("relation")) return "arete";
    if (hn[0] === "node_id" || hn[0] === "noeud") return "noeud";
    if (
      ["de", "depuis", "from", "source", "lecteur", "site"].includes(hn[0]) &&
      hn.some((h) => ["vers", "→", "cible", "consommateur", "consommateur en aval", "to"].includes(h))
    )
      return "arete";
    if (hn[0] === "fait" || hn.some((h) => h === "ecrivain" || h.startsWith("autorite") || h === "posee par")) return "fait";
    return "noeud";
  }

  function machEntete(doc, cells, zeile) {
    const hn = cells.map((c) => normLabel(plain(c, 400)));
    const kv = KV_HEAD_FIRST.has(hn[0]);
    const relIdx = hn.indexOf("relation");
    return {
      zeile,
      cells,
      hn,
      kv,
      relIdx,
      art: artFuerTabelle(doc, hn),
      roles: hn.map(roleDeEntete),
      spaltenFakten: kv && hn.slice(1).length > 1 && hn.slice(1).every((h) => /^fait\b/.test(h)),
    };
  }

  /* ------------------------------------------------------------------ */
  /* Lecture d'un document                                               */
  /* ------------------------------------------------------------------ */

  const HEADING_RE = /^(#{1,6})\s+(.*)$/;
  const BULLET_LABEL_RE = /^\s*[-*+]\s+\*\*(.+?)\*\*/;
  const PARA_LABEL_RE = /^\*\*(.+?)\*\*/;
  const INLINE_LABEL_RE =
    /(?:^|[\s.;·—(*])(?:\*\*)?(Autorit[ée]|AUTORIT[ÉE]|Source autoritaire|SOURCE AUTORITAIRE|[ÉE]crivains?|[ÉE]CRIVAINS?|D[ée]clencheurs?|D[ÉE]CLENCHEURS?|Consommateurs?|CONSOMMATEURS?|Lecteurs?|LECTEURS?)(?![A-Za-zÀ-ÖØ-öø-ÿ])[^:`\n]{0,120}?:/g;

  function klasseDerEtiquette(ln) {
    if (/^(fait|geste|evenement)\b/.test(ln)) return "FACT";
    if (/^(autorite|source autoritaire|source faisant foi|source d'autorite|source unique|source de verite|porte unique)/.test(ln)) return "AUT";
    if (/^(ecrivain|ecriture)/.test(ln)) return "WR";
    if (/^(consommateur|lecteur)/.test(ln)) return "RD";
    if (/^declencheur/.test(ln)) return "TR";
    return "OTHER";
  }
  // classe d'une etiquette en ligne ("Autorite :", "**commande** :", ...)
  function klasseInline(wort) {
    const n = normLabel(wort);
    if (/^(autorite|source autoritaire|source faisant foi)/.test(n)) return "AUT";
    if (/^(ecrivain|ecriture|commande|handler)/.test(n)) return "WR";
    if (/^(consommateur|lecteur|ecran)/.test(n)) return "RD";
    if (/^declencheur/.test(n)) return "TR";
    return "OTHER";
  }
  const BOLD_INLINE_RE = /\*\*\s*([^*:]{2,40}?)\s*\*\*\s*:/g;
  // etiquettes en ligne d'une ouverture (hors sa propre etiquette, qui finit a `abIndex`) : [{index, end, cls}]
  function findeInline(text, abIndex) {
    const alle = [];
    for (const m of text.matchAll(INLINE_LABEL_RE)) alle.push({ index: m.index, end: m.index + m[0].length, cls: klasseInline(m[1]) });
    for (const m of text.matchAll(BOLD_INLINE_RE)) alle.push({ index: m.index, end: m.index + m[0].length, cls: klasseInline(m[1]) });
    alle.sort((a, b) => a.index - b.index || b.end - a.end);
    const out = [];
    let letztesEnde = abIndex;
    for (const m of alle) {
      if (m.index < letztesEnde) continue;
      out.push(m);
      letztesEnde = m.end;
    }
    return out;
  }
  const istFaitUeberschrift = (t) => /^fait\b/.test(normLabel(t)) || /«/.test(t);

  function liesDoc(doc, text, ctx) {
    const lines = text.split(/\r?\n/);
    const out = [];
    const headers = [];
    let heading = null; // {zeile, text}
    let pendingOpener = null; // {zeile, text}
    let inFence = false;

    const abschnittText = () => (heading ? plain(heading.text, 120) : "");
    const neuerEintrag = (zeile, art, titel) => ({
      doc,
      zeile,
      bis: zeile,
      art,
      titel,
      abschnitt: abschnittText(),
      schreiber: [],
      leser: [],
      sonst: [],
    });
    const addTokens = (e, rolle, cellText) => {
      const toks = extrahiere(cellText, ctx);
      if (rolle === "schreiber") e.schreiber.push(...toks);
      else if (rolle === "leser") e.leser.push(...toks);
      else if (rolle !== "num") e.sonst.push(...toks);
    };
    const emit = (e) => {
      e.schreiber = finalisiereTokens(e.schreiber);
      e.leser = finalisiereTokens(e.leser);
      e.sonst = finalisiereTokens(e.sonst);
      out.push(e);
    };

    /* ---------- tableaux ---------- */

    function waehleOrphan(cells) {
      const n = cells.length;
      let cand = headers.filter((h) => !h.kv);
      if (!cand.length) return null;
      let best = Math.min(...cand.map((h) => Math.abs(h.cells.length - n)));
      cand = cand.filter((h) => Math.abs(h.cells.length - n) === best);
      if (doc === "IMPACT-GRAPH") {
        const looksEdge = REL_ZEILE_RE.test(plain(cells[1] ?? "", 60));
        const passend = cand.filter((h) => (h.art === "arete") === looksEdge);
        if (passend.length) cand = passend;
      }
      return cand[cand.length - 1];
    }

    function tabellenBlock(start) {
      let end = start;
      while (end < lines.length && lines[end].startsWith("|")) end++;
      let tbl = null;
      const flush = () => {
        if (tbl && tbl.flush) tbl.flush();
        tbl = null;
      };
      for (let k = start; k < end; k++) {
        const l = lines[k];
        if (isSep(l)) continue;
        if (k + 1 < end && isSep(lines[k + 1])) {
          flush();
          const hdr = machEntete(doc, zellen(l), k + 1);
          headers.push(hdr);
          tbl = neueTabelle(hdr);
          continue;
        }
        const cells = zellen(l);
        if (cells.every((c) => c.trim() === "")) continue;
        if (!tbl) tbl = neueTabelle(waehleOrphan(cells));
        tbl.row(k + 1, cells);
      }
      flush();
      pendingOpener = null;
      return end;
    }

    function neueTabelle(hdr) {
      if (hdr && hdr.kv) return neueKvTabelle(hdr);
      return neuePlainTabelle(hdr);
    }

    function neuePlainTabelle(hdr) {
      const art = hdr ? hdr.art : doc === "IMPACT-GRAPH" ? "noeud" : ART_PAR_DOC_TABELLE[doc];
      let prev = null;
      let prevEff = null; // cellules effectives de la ligne precedente ("idem" reprend la cellule du dessus)
      const titelCol = hdr ? Math.max(0, hdr.roles.findIndex((r) => r !== "num")) : 0;
      return {
        row(zeile, cellsRoh) {
          const cells = cellsRoh.map((c, idx) =>
            prevEff && idx < prevEff.length && DITTO.has(normLabel(plain(c, 40))) ? prevEff[idx] : c,
          );
          const label = normLabel(plain(cells[0] ?? "", 80));
          if (prev && PLAIN_ATTACH_RE.test(label) && !(hdr && PLAIN_ATTACH_RE.test(hdr.hn[0]))) {
            const rolle = roleDeEtiquette(label);
            for (let c = 1; c < cells.length; c++) addTokens(prev, rolle, cells[c]);
            prev.bis = zeile;
            return;
          }
          const e = neuerEintrag(zeile, art, plain(cells[titelCol] ?? "", 160));
          // ligne plus courte que l'en-tete : cellules alignees a gauche, roles incertains (voir `kurz`)
          if (hdr && cells.length < hdr.cells.length && hdr.cells.length > 2) e.kurz = cells.length + "/" + hdr.cells.length;
          let orient = null;
          if (hdr && hdr.relIdx >= 0) {
            const rel = interpretiereRelation(cells[hdr.relIdx] ?? "");
            e.relation = rel.name;
            if (rel.brut) e.brut = rel.brut;
            orient = rel.orient;
          }
          for (let c = 0; c < cells.length; c++) {
            if (hdr && c === hdr.relIdx) continue;
            let rolle = hdr && c < hdr.roles.length ? hdr.roles[c] : "sonst";
            if (orient && hdr) {
              if (c === hdr.relIdx - 1) rolle = orient.from;
              else if (c === hdr.relIdx + 1) rolle = orient.to;
            }
            addTokens(e, rolle, cells[c]);
          }
          if (prev) emit(prev);
          prev = e;
          prevEff = cells;
        },
        flush() {
          if (prev) emit(prev);
          prev = null;
        },
      };
    }

    function neueKvTabelle(hdr) {
      // un eintrag par bloc "fait" ; avec colonnes "fait A / fait B" : un eintrag par colonne
      const art = hdr.art;
      let subs = []; // [{e, col}]
      const titelFallback = () => (pendingOpener ? plain(pendingOpener.text, 160) : heading ? plain(heading.text, 160) : "");
      const neu = (zeile, titel) => {
        if (hdr.spaltenFakten) {
          const arr = [];
          for (let c = 1; c < hdr.cells.length; c++) arr.push({ e: neuerEintrag(zeile, art, plain(hdr.cells[c], 160)), col: c });
          return arr;
        }
        return [{ e: neuerEintrag(zeile, art, titel), col: null }];
      };
      const abschliessen = () => {
        for (const s of subs) emit(s.e);
        subs = [];
      };
      return {
        row(zeile, cells) {
          const label = normLabel(plain(cells[0] ?? "", 80));
          const istFakt = FACT_ROW_RE.test(label);
          if (istFakt && subs.length && subs.some((s) => s.sawFact)) abschliessen();
          if (!subs.length) {
            const titel = istFakt ? plain(cells[1] ?? "", 160) : titelFallback() || plain(cells[0] ?? "", 160);
            subs = neu(zeile, titel);
            if (istFakt) subs.forEach((s) => (s.sawFact = true));
          }
          const rolle = istFakt ? "sonst" : roleDeEtiquette(label);
          for (const s of subs) {
            s.e.bis = zeile;
            for (let c = 1; c < cells.length; c++) {
              if (s.col !== null && c !== s.col) continue;
              addTokens(s.e, rolle, cells[c]);
            }
          }
        },
        flush: abschliessen,
      };
    }

    /* ---------- prose (puces et paragraphes etiquetes) ---------- */

    const proseArt = ART_PAR_DOC_PROSE[doc];
    let entry = null; // {zeile, bis, titel, felder:[{cls,text,start,end}], ankerUeberschrift}
    let seg = null; // segment en cours {start,end,kind,label,ln,cls,lines:[]}
    let sectionHatEintrag = false;

    function flushEintrag() {
      if (entry) {
        const hatRolle = entry.felder.some((f) => f.cls === "WR" || f.cls === "RD");
        if (hatRolle) {
          const e = neuerEintrag(entry.zeile, proseArt, entry.titel);
          const rolleOk = () => e.schreiber.length + e.leser.length > 0;
          e.abschnitt = entry.abschnitt;
          e.bis = entry.felder.reduce((m, f) => Math.max(m, f.end), entry.zeile);
          if (entry.ankerUeberschrift) addTokens(e, "sonst", entry.ankerUeberschrift);
          for (const f of entry.felder) {
            const rolle = f.cls === "WR" ? "schreiber" : f.cls === "RD" ? "leser" : "sonst";
            addTokens(e, rolle, f.text);
          }
          if (rolleOk()) {
            emit(e);
            sectionHatEintrag = true;
            pendingOpener = null;
          }
        }
      }
      entry = null;
    }

    function beginneEintrag(zeile, titel, ankerUeberschrift) {
      entry = { zeile, bis: zeile, titel, abschnitt: abschnittText(), felder: [], ankerUeberschrift: ankerUeberschrift || "" };
    }

    function verarbeiteSegment(s) {
      const text = s.lines.join(" ");
      if (s.cls === "FACT") {
        // premier eintrag d'une section a titre de fait : ancre sur le titre
        const ankerTitel = heading && !sectionHatEintrag && !entry && istFaitUeberschrift(heading.text);
        flushEintrag();
        const eigen = /^\s*(?:[-*+]\s+)?\*\*.+?\*\*\s*:?/.exec(text);
        const matches = findeInline(text, eigen ? eigen[0].length : 0);
        const kopfEnde = matches.length ? matches[0].index : text.length;
        let kopf = text.slice(0, kopfEnde);
        pendingOpener = { zeile: s.start, text: kopf };
        let titel = plain(kopf, 400);
        if (/^(geste|evenement)\b/.test(s.ln)) titel = titel.replace(/^[^:]*:\s*/, "");
        titel = kuerze(titel.replace(/\s*[·;]+\s*$/, ""), 160);
        if (ankerTitel) {
          beginneEintrag(heading.zeile, plain(heading.text, 160), heading.text);
        } else {
          beginneEintrag(s.start, titel, "");
        }
        entry.felder.push({ cls: "FACTTEXT", text: kopf, start: s.start, end: s.end });
        matches.forEach((m, idx) => {
          const bis = idx + 1 < matches.length ? matches[idx + 1].index : text.length;
          entry.felder.push({ cls: m.cls, text: text.slice(m.end, bis), start: s.start, end: s.end });
        });
        return;
      }
      if (["AUT", "WR", "RD", "TR"].includes(s.cls)) {
        if (entry && s.cls === "AUT" && entry.felder.some((f) => f.cls === "AUT")) flushEintrag(); // une 2e autorite = un autre fait
        if (!entry) {
          if (heading && !sectionHatEintrag) beginneEintrag(heading.zeile, plain(heading.text, 160), heading.text);
          else beginneEintrag(s.start, heading ? plain(heading.text, 160) : plain(s.label, 160), "");
        }
        entry.felder.push({ cls: s.cls, text, start: s.start, end: s.end });
        return;
      }
      // etiquette inconnue : seulement rattachee si c'est une puce collee a la precedente
      if (entry && s.kind === "bullet" && s.start === entry.felder[entry.felder.length - 1].end + 1) {
        entry.felder.push({ cls: "OTHER", text, start: s.start, end: s.end });
      }
    }

    function schliesseSegment() {
      if (seg) {
        verarbeiteSegment(seg);
        seg = null;
      }
    }

    /* ---------- boucle principale ---------- */

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const n = i + 1;

      if (/^\s*(```|~~~)/.test(line)) {
        schliesseSegment();
        flushEintrag();
        inFence = !inFence;
        continue;
      }
      if (inFence) continue;

      if (line.startsWith("|")) {
        schliesseSegment();
        flushEintrag();
        i = tabellenBlock(i) - 1;
        continue;
      }

      const hm = HEADING_RE.exec(line);
      if (hm) {
        schliesseSegment();
        flushEintrag();
        heading = { zeile: n, text: hm[2].trim() };
        pendingOpener = null;
        sectionHatEintrag = false;
        continue;
      }
      if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
        schliesseSegment();
        flushEintrag();
        pendingOpener = null;
        continue;
      }
      if (line.trim() === "") {
        schliesseSegment();
        continue;
      }

      const bm = BULLET_LABEL_RE.exec(line);
      const pm = bm ? null : PARA_LABEL_RE.exec(line);
      if (bm || pm) {
        schliesseSegment();
        const label = (bm || pm)[1];
        const ln = normLabel(label);
        seg = { start: n, end: n, kind: bm ? "bullet" : "para", label, ln, cls: klasseDerEtiquette(ln), lines: [line] };
        continue;
      }
      if (/^\s*[-*+]\s/.test(line)) {
        schliesseSegment();
        continue;
      }
      if (seg) {
        seg.lines.push(line.trim());
        seg.end = n;
      }
    }
    schliesseSegment();
    flushEintrag();

    return out;
  }

  /* ------------------------------------------------------------------ */
  /* Interface                                                           */
  /* ------------------------------------------------------------------ */

  function liesNoeudTypen(racine) {
    // pre-passe : node_id -> type, pour savoir qu'un `a.b` est un fait et non une fonction
    const types = new Map();
    const p = path.join(racine, DOC_DIR, "IMPACT-GRAPH.md");
    const lines = fs.readFileSync(p, "utf8").split(/\r?\n/);
    let hdrKnoten = false;
    for (let i = 0; i < lines.length; i++) {
      const l = lines[i];
      if (!l.startsWith("|")) continue;
      if (isSep(l)) continue;
      if (i + 1 < lines.length && isSep(lines[i + 1])) {
        const hn = zellen(l).map((c) => normLabel(plain(c, 80)));
        hdrKnoten = hn[0] === "node_id" && hn[1] === "type";
        continue;
      }
      const c = zellen(l);
      const typ = normLabel(plain(c[1] ?? "", 40));
      // lignes de noeuds : en-tete node_id/type, ou lignes orphelines (2e cellule = nature d'un noeud)
      if (hdrKnoten || ["fonction", "fait", "ecran"].includes(typ)) {
        const id = plain(c[0] ?? "", 200);
        if (id && ["fonction", "fait", "ecran"].includes(typ) && !types.has(id)) types.set(id, typ);
      }
    }
    return types;
  }

  // aide au controle : tokens d'un texte libre (meme extraction que pour les cellules)
  function extrahiereTokens(racine, text) {
    const ctx = baueKontext(racine, liesNoeudTypen(racine));
    return finalisiereTokens(extrahiere(text, ctx));
  }

  function kartenEintraege(racine) {
    if (!racine || typeof racine !== "string") throw new TypeError("kartenEintraege(racine) : racine requise");
    const nodeTypes = liesNoeudTypen(racine);
    const ctx = baueKontext(racine, nodeTypes);
    const alle = [];
    for (const doc of DOCS) {
      const text = fs.readFileSync(path.join(racine, DOC_DIR, doc + ".md"), "utf8");
      alle.push(...liesDoc(doc, text, ctx));
    }
    const mitSeq = alle.map((e, seq) => ({ e, seq }));
    mitSeq.sort((a, b) => cmp(a.e.doc, b.e.doc) || a.e.zeile - b.e.zeile || a.seq - b.seq);
    return mitSeq.map((x) => x.e);
  }

  return { kartenEintraege };
})();

// ------------------------------------------------------------
//  14. LE RELEVÉ COMPLET, et ce qu'il écrit.
// ------------------------------------------------------------

/** Les gardes de repository (`torWache("domaine")`) de tout src/ : Map<repository, garde>. */
function wachenAlle(q) {
  const raus = new Map();
  for (const [, d] of q) {
    if (!/torWache/.test(d.text)) continue;
    for (const [k, v] of wachenVon(d.text, d.zeilen)) raus.set(k, v);
  }
  return raus;
}

/** La matrice : pour chaque module écrivain, le nombre de liens lus par chaque module lecteur. */
export function matriceVon(liens) {
  const m = {};
  for (const l of liens) for (const mod of [...new Set(l.lecteurs.map((x) => x.modul))].sort()) {
    m[l.ecrivain.modul] = m[l.ecrivain.modul] || {};
    m[l.ecrivain.modul][mod] = (m[l.ecrivain.modul][mod] || 0) + 1;
  }
  const sortiert = {};
  for (const k of Object.keys(m).sort()) {
    sortiert[k] = {};
    for (const k2 of Object.keys(m[k]).sort()) sortiert[k][k2] = m[k][k2];
  }
  return sortiert;
}

/** LES 159 PORTES DE LECTURE, et les faits que leur corps touche. Le concept
 *  les joue aussi (« les 159 portes de lecture sont lues à l'écran qui les
 *  affiche », §2), et un geste du Drehbuch en cite : sans elles, ce geste ne
 *  sait pas quel lien il relit. On y range aussi la porte qui ne écrit pas
 *  elle-même mais délègue l'écriture à un `schreibe` que l'appelant fournit
 *  (`abwesenheitTor.erfassen` : « Diese Tuer schreibt nie allein ») : le fait
 *  est bien touché par le geste, mais par la main de l'appelant. */
export function portesLectureVon(erg) {
  const raus = {};
  for (const t of erg.tore.filter((x) => !x.schreibend)) {
    const fakten = new Set();
    let delegiert = false;
    for (const z of t.korpus) {
      for (const si of erg.R.siteAn.get(t.datei + ":" + z.nr) || [])
        for (const w of si.werte) fakten.add((si.art === "rpc" ? "rpc:" : si.art + ":") + w);
      if (/\bschreibe\s*\(|durchSchreiber\s*\(/.test(z.code || "")) delegiert = true;
    }
    raus[t.porte] = {
      modul: t.modul, datei: t.datei, zeile: t.zeile,
      fakten: [...fakten].sort(),
      ...(delegiert ? { schreibtDurchAufrufer: true } : {}),
    };
  }
  return Object.fromEntries(Object.keys(raus).sort().map((k) => [k, raus[k]]));
}

export async function liensBerechnen(racine = RACINE) {
  // les présomptions se recomptent à chaque course : deux courses, le même
  // résultat (banc ①)
  auflosenZaehlerLeeren();
  const karte = await ECRANS.ecranKarte(racine);
  const sk = SERVER.serverKarte(racine);
  const server = { ...sk, tabellenVonRpc: (n, o) => SERVER.tabellenVonRpc(sk, n, o) };
  const roles = await import(pathToFileURL(join(racine, "src", "lib", "roles.js")).href);
  const q0 = quelleLesen(racine);
  const erg = erheben(racine, { karte, server, roles: { schreibRollen: roles.schreibRollen, wachen: wachenAlle(q0) } });
  erg.lienParId = new Map(erg.liens.map((l) => [l.id, l]));
  // Les radiations signées s'appliquent AVANT tout compte, pour qu'aucun chiffre
  // du registre ne porte un lien rayé : il sort de `liens`, de `lienParId` et
  // des listes des portes, et il est rendu dans `rayesSignes` avec sa décision.
  const rayesSignes = [];
  for (const r of RAYES_SIGNES) {
    const lien = erg.lienParId.get(r.id);
    if (!lien) { rayesSignes.push({ ...r, etat: "déjà absent du relevé : la rayure n'a plus d'objet, et la décision reste citée" }); continue; }
    erg.liens = erg.liens.filter((l) => l.id !== r.id);
    erg.lienParId.delete(r.id);
    for (const p of Object.values(erg.portes)) if (p.liens) p.liens = p.liens.filter((x) => x !== r.id);
    rayesSignes.push({ ...r, etat: "rayé du registre", fait: lien.fait, porte: lien.ecrivain.porte, lecteursQuIlAvait: lien.lecteurs.map((x) => x.datei + ":" + x.zeile) });
  }
  const funktionsOrte = FONCTIONS.funktionsOrte(racine);
  const fonctions = fonctionsVon(erg, { racine, karte, funktionsOrte });
  const karten = CARTES.kartenEintraege(racine);
  const dok = dokumenteKonfrontieren(erg, { karten, stand: "11.10.2026" });

  // la Seitenabdeckung confrontée : un lien que la prose d'une fonction nomme
  const seiten = new Map();
  for (const [id, f] of Object.entries(fonctions)) {
    for (const lid of f.aval) {
      const l = erg.lienParId.get(lid);
      if (l.art !== "metier") continue;
      if (l.lecteurs.some((x) => f.document.aval.includes(x.modul))) (seiten.get(lid) || seiten.set(lid, []).get(lid)).push(id);
    }
    for (const lid of f.amont) {
      const l = erg.lienParId.get(lid);
      if (l.art !== "metier") continue;
      if (f.document.amont.includes(l.ecrivain.modul)) (seiten.get(lid) || seiten.set(lid, []).get(lid)).push(id);
    }
  }
  for (const l of erg.liens) if (seiten.has(l.id)) {
    l.provenance = "code et document";
    l.seitenAbdeckung = [...new Set(seiten.get(l.id))].sort().slice(0, 12);
    if (seiten.get(l.id).length > 12) l.seitenAbdeckungMehr = new Set(seiten.get(l.id)).size - 12;
  }

  // les écritures qui ne passent par aucune porte (ni corps, ni délégation)
  const gedeckt = new Set();
  for (const t of erg.tore) for (const f of erg.R.torFakten(t.porte)) gedeckt.add(f.stelle.datei + ":" + f.stelle.zeile);
  for (const t of erg.tore) for (const z of t.korpus) gedeckt.add(t.datei + ":" + z.nr);
  const hors = new Map();
  for (const s of erg.sites) {
    if (s.modus === "liest" || SYSTEM_DATEI.test(s.datei) || gedeckt.has(s.datei + ":" + s.zeile)) continue;
    // un semis de démo, une sauvegarde, un retour d'usine ne sont pas des gestes de l'app
    const e = karte.einheitAn(s.datei, s.zeile);
    const name = e ? (e.objekt && e.methode ? e.objekt + "." + e.methode : e.name) : "";
    if (SYSTEM_EINHEIT.test(name) || /\bsaat\.js$/.test(s.datei)) continue;
    const einheit = name || "<module>";
    for (const w of s.werte.length ? s.werte : ["?"]) {
      const k = s.art + ":" + w;
      if (!hors.has(k)) hors.set(k, []);
      hors.get(k).push({ datei: s.datei, zeile: s.zeile, einheit });
    }
  }
  const ecrituresHorsPortes = [...hors.entries()].sort((a, b) => cmp(a[0], b[0]))
    .map(([fait, orte]) => ({ fait, orte: orte.sort((x, y) => cmp(x.datei, y.datei) || x.zeile - y.zeile) }));

  const matrice = matriceVon(erg.liens);
  const matriceMetier = matriceVon(erg.liens.filter((l) => l.art === "metier"));
  const fl = Object.values(fonctions);
  const offen = erg.sites.filter((x) => !x.werte.length);
  // LES LIENS QU'AUCUN ÉCRAN NE LIT (demande de la coordination du 13.10,
  // pièce « c »). Un lien s'ouvre quand un geste pousse la porte qui écrit ; il
  // ne se ferme que lorsqu'un écran montre la valeur à l'autre bout. Ceux dont
  // aucun lecteur n'est nommé par un écran ne se fermeront jamais à l'écran :
  // tant qu'ils restent dans la liste des joueurs, une fenêtre dépense son
  // temps sur des impossibles sans savoir que c'était impossible. On les rend
  // donc nommés, avec leur lecteur, l'unité qui lit, le nombre d'appelants, et
  // l'hypothèse que la mesure soutient. Je ne tranche pas la radiation, qui est
  // du registre : je dis seulement ce que la mesure soutient.
  // QUI CHARGE CE MODULE. Une lecture au chargement d'un module n'a pas
  // d'appelant : elle s'exécute dès que le module est importé. Dire « aucune
  // unité ne l'appelle » est donc vrai et trompeur à la fois. On cherche donc
  // les composants qui importent ce fichier, directement ou à un remove, pour
  // distinguer « lu au chargement d'un module qu'un écran charge » de « code
  // que rien n'atteint ». Mesuré le 13.10 sur le train 16 : des 14 liens sans
  // appelant, 13 se lisent au chargement de src/modules/dokumentation/repository.js,
  // importé par src/modules/abschluss/repository.js, lui-même importé par six
  // composants ; le quatorzième, src/data/repositories/planung.js:110
  // (leseSyncFehler), n'a qu'UNE occurrence dans tout le dépôt, sa propre
  // définition, donc aucun appelant même par un nom calculé.
  const importeursJsx = (rel) => {
    const nom = rel.replace(/^src\//, "").replace(/\.jsx?$/, "");
    const queue = [nom], vus = new Set([nom]), ecrans = new Set();
    for (let tour = 0; tour < 2 && queue.length; tour++) {
      for (const cible of queue.splice(0, queue.length)) {
        const kurz = cible.split("/").slice(-2).join("/");
        const motif = new RegExp("(?:from|import\\()\\s*[\"'][^\"']*" + kurz.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?:\\.jsx?)?[\"']");
        for (const [datei, d] of erg.q) {
          if (!(d.zeilen || []).some((z) => motif.test(z))) continue;
          if (/\.jsx$/.test(datei)) { ecrans.add(datei); continue; }
          const n2 = datei.replace(/^src\//, "").replace(/\.jsx?$/, "");
          if (!vus.has(n2)) { vus.add(n2); queue.push(n2); }
        }
      }
    }
    return [...ecrans].sort();
  };
  const liensSansEcran = erg.liens.filter((l) => !l.lecteurs.some((r) => r.ecran)).map((l) => {
    const lecteurs = l.lecteurs.map((r) => {
      const u = karte.einheitAn ? karte.einheitAn(r.datei, r.zeile) : null;
      const nom = (u && (u.name || u.einheit)) || null;
      const appelants = nom && karte.referenzenAuf ? (karte.referenzenAuf(r.datei, nom) || []) : [];
      // UN COMPOSANT APPELANT NE COMPTE QUE S'IL SURVIVRAIT AUX GARDES DU
      // RELEVÉ. Mesuré le 13.10 : mon premier classement disait « jouable » dès
      // qu'un composant appelait l'unité qui lit, et c'était faux pour
      // lohnRepository.vmaRegelSetzen>kv:state:lohnsaetze : le seul composant
      // qui lit ce fait est atteint par le semis de démo, que la décision 4
      // écarte comme outil, et le site direct d'App.jsx est écarté par « lire
      // pour réécrire n'est pas lire ». Un composant n'est donc compté ici que
      // s'il n'est pas un fichier d'outil et que son unité n'écrit pas le fait.
      const parEcran = appelants.filter((x) => {
        const f = String(x.datei || x.von || "");
        if (!/\.jsx$/.test(f) || SYSTEM_DATEI.test(f)) return false;
        const e2 = karte.einheitAn ? karte.einheitAn(f, x.zeile) : null;
        return !(e2 && e2.name && e2.name !== "<module>" && erg.R.schreibtIn(f, e2, l.fait, false));
      });
      return { modul: r.modul, datei: r.datei, zeile: r.zeile, unite: nom || "<module>", appelants: appelants.length, appelantsEcran: parEcran.length, chemin: r.weg };
    });
    const aucunAppelant = lecteurs.every((x) => !x.appelants);
    // pour une lecture au chargement, l'écran qui charge le module vaut l'appelant
    const chargeurs = auChargementDeModule(lecteurs) ? [...new Set(lecteurs.flatMap((x) => (x.unite === "<module>" ? importeursJsx(x.datei) : [])))] : [];
    const parEcran = lecteurs.some((x) => x.appelantsEcran);
    const auChargement = lecteurs.every((x) => x.unite === "<module>");
    const motif = auChargement && chargeurs.length
      ? "lu au chargement du module, et ce module est chargé par " + chargeurs.length + " composant(s) : " + chargeurs.slice(0, 3).map((x) => x.replace(/^src\//, "")).join(", ")
      : aucunAppelant
      ? "aucune unité du code n'appelle le lecteur"
      : parEcran
        ? "un composant appelle le lecteur, survit aux gardes du relevé, et la remontée ne nomme pourtant pas l'écran"
        : auChargement
          ? "la lecture a lieu au chargement du module, hors de toute unité appelable"
          : "le lecteur est appelé, mais par aucun composant : collecteur, chaîne ou outil";
    const hypothese = auChargement && chargeurs.length
      ? "à jouer autrement : la lecture s'exécute au chargement du module, qu'un écran charge, donc aucun geste ne la provoque et elle ne se raye pas ; sa preuve est le chargement"
      : aucunAppelant
      ? "à instruire, et peut-être à rayer : aucun appelant, et aucun composant ne charge son module, donc aucun geste ne peut provoquer cette lecture (même forme que le §6 point 4)"
      : parEcran
        ? "jouable : l'écran existe et c'est mon relevé qui ne le nomme pas encore ; rien à rayer"
        : "à jouer autrement : la lecture a lieu hors écran, et sa preuve est la sortie du collecteur ou de la chaîne, pas une ancre";
    return { id: l.id, fait: l.fait, art: l.art, porte: l.ecrivain.porte, lecteurs, ...(chargeurs.length ? { chargeurs } : {}), motif, hypothese };
  });
  const summe = {
    portesEcriture: Object.keys(erg.portes).length,
    portesAvecLien: Object.values(erg.portes).filter((p) => p.liens.length).length,
    portesAvecLienMetier: Object.values(erg.portes).filter((p) => p.liens.some((id) => erg.lienParId.get(id).art === "metier")).length,
    liens: erg.liens.length,
    parArt: Object.fromEntries(["metier", "journal", "cloche"].map((a) => [a, erg.liens.filter((l) => l.art === a).length])),
    lecteurs: erg.liens.reduce((n, l) => n + l.lecteurs.length, 0),
    codeEtDocument: erg.liens.filter((l) => l.provenance === "code et document").length,
    codeSeulAjoute: erg.liens.filter((l) => l.provenance === "code seul (ajouté)").length,
    rayes: dok.rayes.length,
    fonctions: fl.length,
    fonctionsSansAmont: fl.filter((f) => !f.amont.length).length,
    fonctionsSansAval: fl.filter((f) => !f.aval.length).length,
    fonctionsSansRien: fl.filter((f) => !f.amont.length && !f.aval.length).length,
    // LA PORTE B, comptée par classe. « 0 ouvert » veut dire : aucune
    // fonction à un côté vide n'est hors classe, et la classe `trou-du-releve`
    // est à zéro — les exclusions, elles, sont fondées et signées.
    porteB: (() => {
      const cl = {};
      let horsClasse = 0;
      for (const f of fl) {
        if (f.amont.length && f.aval.length) continue;
        if (!f.porteB || !f.porteB.length) { horsClasse++; continue; }
        for (const e of f.porteB) cl[e.classe] = (cl[e.classe] || 0) + 1;
      }
      const aCote = fl.filter((f) => !f.amont.length || !f.aval.length).length;
      return { fonctionsAUnCoteVide: aCote, horsClasse, parClasse: Object.fromEntries(Object.keys(cl).sort(cmp).map((k) => [k, cl[k]])),
        ouvert: horsClasse + (cl["trou-du-releve"] || 0),
        regle: "une fonction à un côté vide reçoit son lien, son geste au Drehbuch, ou une ligne motivée dans EXCLUSIONS-PHASE-B.md ; ouvert = hors classe, ou classée trou-du-releve" };
    })(),
    sites: erg.sites.length,
    sitesNonResolus: offen.length,
    ecrituresHorsPortes: ecrituresHorsPortes.length,
    rayesSignes: rayesSignes.filter((r) => r.etat === "rayé du registre").length,
    liensSansEcran: liensSansEcran.length,
    liensSansEcranParHypothese: Object.fromEntries([...new Set(liensSansEcran.map((x) => x.hypothese.split(" :")[0]))].sort()
      .map((h) => [h, liensSansEcran.filter((x) => x.hypothese.startsWith(h)).length])),
  };
  const ergebnis = {
    erzeugtAm: new Date().toISOString(),
    quellen: {
      konzept: "docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-4-2026-10-11.md §3 bis, point 1 ; Wortlaut 539 à 546",
      relevé: "scripts/v10/lauf4/liens.mjs",
      code: "src/ (hors __tests__), lu le jour du relevé ; seule source qui crée un lien (clause 546)",
      gateSweep: { datei: "src/diagnose/gate-sweep.json", portesEcriture: Object.keys(erg.portes).length, decoupage: "balayen et korpusVon de scripts/v10/gardes/gate-sweep.mjs" },
      seitenAbdeckung: {
        datei: "src/diagnose/seiten-abdeckung.json",
        couple: abdeckungCouple(RACINE),
        fonctions: fl.length,
        lignesSansId: lignesSansId(RACINE),
        usage: "colonnes upstream et downstream confrontées aux modules des liens (indice, jamais source) ; une ligne sans `szenario` n'est pas une fonction et n'entre pas dans `fonctions`, elle est rendue dans `lignesSansId` pour son producteur",
      },
      documents: { ...dok.zaehler, cartes: ["docs/TEST-ULTIME/DATA-LINEAGE.md", "docs/TEST-ULTIME/IMPACT-GRAPH.md", "docs/TEST-ULTIME/EVENT-EFFECT.md"] },
      rpcTabellen: Object.fromEntries([...new Set((sk.aufrufe || []).filter((a) => a.art === "rpc").map((a) => a.name))].sort()
        .map((fn) => [fn, (({ schreibt, liest }) => ({ schreibt, liest }))(server.tabellenVonRpc(fn))])),
      serveur: { migrations: "supabase/migrations/*.sql", fonctions: sk.funktionen.length, triggers: sk.trigger.length, note: "les tables écrites par un rpc sont une borne haute statique : les branches et les clauses when des triggers ne sont pas évaluées ; ueberTrigger marque la table atteinte seulement par un trigger" },
      regles: [
        "fait : kv:<clef> (sSet, schreibungVormerken), tabelle:<table> (from().insert|update|upsert|delete, ou tables écrites par un rpc selon les migrations), rpc:<fonction> (rpc sans définition), lokal:<clef> (localStorage)",
        "une clef se résout par la portée locale, le fichier, les imports (y compris dynamiques), les paramètres d'une fonction locale et les boucles ; « * » marque la partie variable",
        "une porte écrit ce qu'écrit son corps (korpusVon) et ce qu'écrivent les portes et les fonctions qu'elle appelle (via)",
        "un lecteur est un site de lecture du fait, ou un appelant d'une porte de lecture ou d'une fonction qui le lit, jusqu'à trois fichiers .js ; un composant .jsx est un écran et arrête la remontée",
        "lire pour réécrire n'est pas lire : une unité qui écrit elle-même le fait n'en est pas lectrice, et la remontée s'y arrête",
        "seuls comptent les lecteurs d'un autre module que la porte ; les outils (sauvegarde, démo, semis, retour d'usine) ne sont pas des lecteurs",
        "journal et cloche : la tenue (statut lu, archive, idempotence) atteinte par délégation n'est pas l'acte de la porte ; seuls les écrans qui les montrent sont lecteurs ; le journal se filtre par domaine (logEreignis({domaene}) contre verlaufListe(\"<domaine>\")), la cloche par destinataire (an: \"dispo:<rôle>\" ou \"ma:\")",
        "profils de l'écrivain : ceux des écrans qui atteignent un appel de la porte, bornés par le droit écrit (SCHREIB_BEREICHE) ; mitarbeiter gardé quand un onglet du Mitarbeiter l'atteint ; estimation haute (un hook qui expose la porte compte pour l'écran qui l'utilise)",
        "profils d'un lecteur : ceux des vues qui atteignent sa ligne (aiguillage de Dispo, onglets de MA, DISPO_ALLOW)",
        "provenance : « code et document » quand une carte du test ultime ou la prose d'une fonction de la Seitenabdeckung le nomme ; « code seul (ajouté) » sinon ; ce qu'un document nomme et que le code ne porte plus est rayé (rayes), avec sa preuve",
      ],
    },
    summe,
    liens: erg.liens.map(({ documents, seitenAbdeckung, seitenAbdeckungMehr, ...l }) => ({ ...l, ...(documents ? { documents } : {}), ...(seitenAbdeckung ? { seitenAbdeckung } : {}), ...(seitenAbdeckungMehr ? { seitenAbdeckungMehr } : {}) })),
    matrice,
    matriceMetier,
    portes: Object.fromEntries(Object.keys(erg.portes).sort().map((k) => [k, erg.portes[k]])),
    portesLecture: portesLectureVon(erg),
    fonctions: Object.fromEntries(Object.keys(fonctions).sort().map((k) => [k, fonctions[k]])),
    rayes: dok.rayes,
    horsDesLiens: dok.ohneLien,
    liensSansEcran,
    rayesSignes,
    ecrituresHorsPortes,
    sitesNonResolus: offen.map((x) => ({ art: x.art, modus: x.modus, datei: x.datei, zeile: x.zeile, ausdruck: x.ausdruck })),
  };
  // le relevé interne, pour `--zeige` et les bancs ; jamais sérialisé
  Object.defineProperty(ergebnis, "_intern", { value: erg, enumerable: false });
  return ergebnis;
}

/** L'écriture du registre : un lien par ligne, pour que le diff se lise. */
export function alsText(r) {
  const teile = [];
  for (const [k, v] of Object.entries(r)) {
    if (k === "liens") teile.push(`  "liens": [\n${v.map((l) => "    " + JSON.stringify(l)).join(",\n")}\n  ]`);
    else if (["portes", "fonctions"].includes(k)) teile.push(`  ${JSON.stringify(k)}: {\n${Object.entries(v).map(([a, b]) => "    " + JSON.stringify(a) + ": " + JSON.stringify(b)).join(",\n")}\n  }`);
    else teile.push(`  ${JSON.stringify(k)}: ${JSON.stringify(v, null, 1).split("\n").join("\n  ")}`);
  }
  return "{\n" + teile.join(",\n") + "\n}\n";
}

async function main(argv) {
  // --plan : la table de jeu, depuis le registre déjà écrit (aucun balayage)
  if (argv.includes("--plan")) {
    const plan = planBerechnen(RACINE);
    // le compteur des présomptions d'ancrage vient du plan lui-même : il était
    // attaché ici, et il manquait donc à tout autre appelant (clause ⑨).
    const s = plan.summe;
    const avant = existsSync(join(RACINE, PLAN_REL)) ? JSON.parse(readFileSync(join(RACINE, PLAN_REL), "utf8")) : null;
    const ecart = avant ? planEcart(avant, plan) : null;
    // --controle : on ne rend qu'un chiffre, on n'écrit rien. La chaîne tourne
    // chez le poseur, une fois par train ; un lot contrôle sans régénérer.
    if (argv.includes("--controle")) {
      if (!avant) { console.log(`LAUF 4 · table de jeu : ${PLAN_REL} absent, rien à contrôler`); process.exitCode = 1; return; }
      const cause = ecart.identique ? "aucune"
        : !ecart.memeDrehbuch ? `l'arbre a bougé : le Drehbuch qu'elle a lu portait ${ecart.drehbuchEcrit && ecart.drehbuchEcrit.gestes} gestes, celui d'ici ${s.gestes}`
        : ecart.releveInconnu ? "la table ne porte pas l'empreinte du relevé qui l'a faite : elle précède cette mesure, et la prochaine course de la chaîne la lui donnera"
        : !ecart.memeReleve ? `le relevé s'est corrigé depuis : empreinte ${ecart.releveEcrit} dans la table, ${ecart.releveAujourdhui} ici`
        : "même arbre et même relevé, et pourtant un écart : la table est périmée";
      console.log(ecart.identique
        ? `LAUF 4 · table de jeu : la table écrite est celle du code d'aujourd'hui (${s.gestes} gestes, ${s.liensOuverts} liens ouverts). Rien à relancer.`
        : `LAUF 4 · table de jeu, écart avec le code d'ici (code ${(!ecart.memeDrehbuch || ecart.memeReleve || ecart.releveInconnu) ? "1, relancer la chaîne ou fusionner une tête" : "2, l'arbre est bon et le relevé s'est corrigé depuis la pose"}). Cause : ${cause}. Gestes nommés qui n'existent plus : ${ecart.gestesDisparus} ; gestes d'ici qui lui manquent : ${ecart.gestesNouveaux}. Chiffres qui bougent : ${ecart.champsDifferents.join(" ; ") || "aucun"}. Champs en écart : ${ecart.champsEnEcartTexte || "aucun"}. Un relevé plus récent que la table s'excuse dans une branche, jamais à la pose : ce contrôle ne rend 0 que sur l'identité. À relancer par le poseur, avec toute la chaîne : node scripts/v10/lauf4/liens.mjs && node scripts/v10/lauf4/liens.mjs --plan`);
      // DEUX CODES POUR DEUX CAUSES, demande de la coordination du 13.10 : un
      // contrôle qui rend le même chiffre pour deux causes force à lire son
      // texte, et un jour quelqu'un lira le chiffre seul.
      //   0 : la table posée est celle du code d'ici.
      //   1 : il faut relancer la chaîne ou fusionner une tête. L'arbre a
      //       bougé, ou bien c'est le même relevé et la table est périmée, ou
      //       bien la table ne porte pas d'empreinte et sa provenance ne se
      //       prouve pas (on la tient alors pour périmée, par prudence).
      //   2 : l'arbre est le bon et le relevé s'est corrigé depuis la pose.
      //       La chaîne doit tourner avec CE relevé ; rien n'est à fusionner.
      process.exitCode = ecart.identique ? 0 : (!ecart.memeDrehbuch || ecart.memeReleve || ecart.releveInconnu) ? 1 : 2;
      return;
    }
    writeFileSync(join(RACINE, PLAN_REL), JSON.stringify(plan, null, 1) + "\n");
    console.log(`LAUF 4 · table de jeu : ${s.liensOuverts} liens ouverts et ${s.liensFermes} fermés par ${s.gestesPorteurs} des ${s.gestes} gestes des ${s.joursEcrits} jours écrits sur ${s.joursAttendus} ; ${s.liensSansGeste} liens sans geste dans ${s.portesSansGeste} portes ; écrit ${PLAN_REL}`);
    if (ecart && !ecart.identique) console.log(`   la table précédente était en retard : ${ecart.gestesDisparus} gestes qu'elle nommait n'existent plus, ${ecart.gestesNouveaux} gestes lui manquaient.`);
    process.exitCode = 0;
    return;
  }
  // --ancres : les ancres que chaque vue porte vraiment, et les candidates des introuvables
  if (argv.includes("--ancres")) {
    const karte = await ECRANS.ecranKarte(RACINE);
    const plan = existsSync(join(RACINE, PLAN_REL)) ? JSON.parse(readFileSync(join(RACINE, PLAN_REL), "utf8")) : null;
    const a = ancresKarte(RACINE, karte, plan);
    writeFileSync(join(RACINE, ANCRES_REL), JSON.stringify(a, null, 1) + "\n");
    const s = a.summe;
    console.log(`LAUF 4 · ancres : ${s.ancresDansLeCode} ancres dans le code sur ${s.vues} vues ; ${s.ancresIntrouvables} citées et absentes, dont ${s.avecCandidate} avec une candidate de leur propre vue et ${s.sansCandidate} sans ; ${s.lecturesConcernees} lectures nommées ; écrit ${ANCRES_REL}`);
    return;
  }
  // --tabellen : la carte { porte → table ou fonction serveur }, pour K4
  if (argv.includes("--tabellen")) {
    const karte = await ECRANS.ecranKarte(RACINE);
    const sk = SERVER.serverKarte(RACINE);
    const server = { ...sk, tabellenVonRpc: (n, o) => SERVER.tabellenVonRpc(sk, n, o) };
    const roles = await import(pathToFileURL(join(RACINE, "src", "lib", "roles.js")).href);
    const erg = erheben(RACINE, { karte, server, roles: { schreibRollen: roles.schreibRollen, wachen: wachenAlle(quelleLesen(RACINE)) } });
    const t = tablesKarte(erg, sk);
    writeFileSync(join(RACINE, TABLES_REL), JSON.stringify(t, null, 1) + "\n");
    const s = t.summe;
    console.log(`LAUF 4 · portes et tables : ${s.portesEcriture} portes d'écriture, ${s.avecTable} touchent ${s.tables} tables (${s.parArt.tabelle} directes, ${s.parArt.rpc} par fonction serveur, ${s.parArt.mixte} les deux), ${s.parArt.kv} en KV seule, ${s.parArt.ecrivainNonTrouve} dont l écrivain n a pas été trouvé ; ${s.ambigues} ambiguës nommées ; écrit ${TABLES_REL}`);
    return;
  }
  const r = await liensBerechnen(RACINE);
  // --porte-b : la porte B de la phase B, lue et non écrite. Rien n'est posé
  // sur le disque ; la liste des exclusions, elle, est un document signé
  // (docs/AUTOPILOT/VT2609/LAUF-4/EXCLUSIONS-PHASE-B.md) et se fabrique par
  // `--porte-b --liste`.
  if (argv.includes("--porte-b")) {
    const b = r.summe.porteB;
    console.log(`LAUF 4 · porte B : ${b.fonctionsAUnCoteVide} fonctions à un côté vide sur ${r.summe.fonctions}`
      + ` (sans amont ${r.summe.fonctionsSansAmont}, sans aval ${r.summe.fonctionsSansAval}) ;`
      + ` par classe ${Object.entries(b.parClasse).map(([k, n]) => `${k} ${n}`).join(", ")} ;`
      + ` hors classe ${b.horsClasse} ; OUVERT ${b.ouvert}`
      + ` ; liste ${signatureKurz(verdictSignature(r))}`);
    if (argv.includes("--liste")) for (const [nom, f] of Object.entries(r.fonctions).sort((a, c) => cmp(a[0], c[0]))) {
      for (const e of f.porteB || []) console.log(`${e.classe}\t${nom}\t${e.cote}\t${e.motif}${e.reserve ? " — " + e.reserve : ""}`);
    }
    // --porte-b --exclusions : LA LISTE À SIGNER. Le seul document que ce
    // relevé écrit hors du registre, et il l'écrit parce que Wilfrid doit le
    // SIGNER : une exclusion se signe sur un texte, et un texte tapé à la main
    // cesse d'être la mesure. Il se refait à l'identique par cette commande.
    if (argv.includes("--exclusions")) {
      writeFileSync(join(RACINE, EXCL_REL), exclusionsAlsText(r));
      console.log(`LAUF 4 · porte B : écrit ${EXCL_REL} — ${b.fonctionsAUnCoteVide} fonctions, `
        + `${Object.values(b.parClasse).reduce((n, x) => n + x, 0)} lignes motivées, ${b.ouvert} ouvert`);
    }
    process.exitCode = r.summe.porteB.ouvert ? 1 : 0;
    return;
  }
  const i = argv.indexOf("--zeige");
  if (i >= 0) {
    const was = argv[i + 1] || "";
    if (r.portes[was]) console.log(JSON.stringify({ porte: r.portes[was], liens: r.liens.filter((l) => l.ecrivain.porte === was) }, null, 1));
    else if (r.fonctions[was]) console.log(JSON.stringify(r.fonctions[was], null, 1));
    else console.log(JSON.stringify(r.liens.filter((l) => l.fait === was || l.id === was), null, 1));
    return;
  }
  const ziel = join(RACINE, ZIEL_REL);
  mkdirSync(dirname(ziel), { recursive: true });
  writeFileSync(ziel, alsText(r));
  console.log(`LAUF 4 · liens : ${r.summe.liens} liens (${r.summe.parArt.metier} métier, ${r.summe.parArt.journal} journal, ${r.summe.parArt.cloche} cloche), ${r.summe.lecteurs} lecteurs ; ${r.summe.portesAvecLien} portes sur ${r.summe.portesEcriture} ; fonctions sans amont ${r.summe.fonctionsSansAmont}, sans aval ${r.summe.fonctionsSansAval} ; rayés ${r.summe.rayes} ; écrit ${ZIEL_REL}`);
  // LA SENTINELLE, MISE A LA MESURE (13.10.2026, corrigee le 14.10.2026).
  //
  // Elle a porte deux nombres ECRITS EN DUR, « 502 portes d'ecriture et 765
  // fonctions », poses le 11.10.2026 a 21 h 55 (`dffbcf419`). Ce jour-la le
  // compte etait juste. Il a cesse de l'etre le 12.10, et pour DEUX causes
  // qu'un nombre figé confond (rapport K1, §10) :
  //   1. DEUX portes de code neuf : `rueckRepository.zuruecknehmen`
  //      (code `da9b21f70`, registre `3cca2c4f5`) et
  //      `verwaltungRepository.dokumentAnfordern` (code `8fb088e45`, n483,
  //      registre `98883b129`) ;
  //   2. NEUF portes de domaine, dont le code est anterieur au 11.10 et que
  //      le balayage ne VOYAIT pas : l'extraction de `portenAusRepo`
  //      (`a6af4e7ae`, constat K5 du 12.10) leur a donne le meme calcul
  //      qu'aux methodes de repository.
  // Un nombre figé accuse donc le CODE d'une derive qui est dans la REGLE, et
  // c'est le faux rouge que la maison paie deux fois : une fois pour le lire,
  // une fois pour le recalibrer. La sentinelle lit desormais ses deux attendus
  // dans leurs SOURCES, comme les bancs ③ et ④, et compare des ENSEMBLES DE
  // NOMS et non des comptes : elle nomme ce qui manque et ce qui est en trop,
  // et elle ne se perime plus a chaque train.
  const ecarts = sentinelleEcarts(r, RACINE);
  for (const l of ecarts) console.log("  ROUGE · " + l);
  process.exitCode = ecarts.length ? 1 : 0;
}


// ------------------------------------------------------------
//  15. LE CHARGEUR D'App.jsx ET SES PROPS.
//     App lit une trentaine de clefs d'une seule vague (sGet, `lade(clef,
//     setter)`, `Promise.all`) et les range dans son état ; l'état descend par
//     `shared` puis `{...props}` jusqu'aux vues. Le lecteur réel d'une telle
//     clef est la vue qui consomme la prop : `props.ist`, ou `{ ist }`
//     déstructuré dans ses paramètres. On suit ce passage d'un niveau.
// ------------------------------------------------------------

const APP = "src/legacy/App.jsx";

Relevé.prototype.ladeKarte = function () {
  if (this._ladeKarte) return this._ladeKarte;
  const d = this.q.get(APP);
  const karte = new Map();                    // clef → Set(nom d'état)
  if (!d) return (this._ladeKarte = karte);
  const app = this.karte.einheitAn(APP, (d.zeilen.findIndex((z) => /^export default function App\b/.test(z)) + 1) || 1);
  const von = app ? app.von : 1, bis = app ? app.bis : d.zeilen.length;
  // setter → état : `const[ist,setIstS]=useState(…)`
  const zustand = new Map();
  for (let i = von - 1; i < bis; i++) {
    const m = /const\s*\[\s*([A-Za-z_$][\w$]*)\s*,\s*(set[A-Za-z_$][\w$]*)\s*\]\s*=\s*useState/.exec(d.nz[i] || "");
    if (m) zustand.set(m[2], m[1]);
  }
  const fuege = (clef, setter) => {
    const name = zustand.get(setter);
    if (!name) return;
    if (!karte.has(clef)) karte.set(clef, new Set());
    karte.get(clef).add(name);
  };
  const appSites = this.sites.filter((s) => s.datei === APP && s.art === "kv" && s.modus === "liest" && s.zeile >= von && s.zeile <= bis);
  for (const s of appSites) {
    const roh = d.zeilen[s.zeile - 1];
    // (a) la même ligne pose l'état : `setHinweise(await sGet("state:hinweise"))`, `lade("state:ist",setIstS,{})`
    for (const m of roh.matchAll(/\b(set[A-Za-z_$][\w$]*)\b/g)) if (zustand.has(m[1]) && s.werte.length === 1) {
      const vor = roh.slice(0, m.index), nach = roh.slice(m.index);
      const k = s.werte[0];
      if (nach.includes(k) || vor.lastIndexOf(k) > vor.lastIndexOf(")")) fuege(k, m[1]);
    }
  }
  // (b) la vague : `const [vA, vB, …] = await Promise.all([sGet(a), sGet(b), …])`, puis `setXS(vB)`
  for (let i = von - 1; i < bis; i++) {
    const m = /const\s*\[([^\]]+)\]\s*=\s*await\s+Promise\.all\(\s*\[/.exec(d.zeilen[i] || "");
    if (!m) continue;
    const namen = m[1].split(",").map((x) => x.trim());
    const klammer = [];
    for (let j = i; j < Math.min(bis, i + 40); j++) {
      for (const s of appSites.filter((x) => x.zeile === j + 1)) klammer.push(s);
      if (/\]\s*\)\s*;/.test(d.nz[j] || "") && j > i) break;
    }
    klammer.sort((a, b) => a.zeile - b.zeile || (d.zeilen[a.zeile - 1].indexOf(a.ausdruck) - d.zeilen[b.zeile - 1].indexOf(b.ausdruck)));
    // l'ordre des sGet dans la vague = l'ordre des noms ; deux sGet par ligne se départagent par leur colonne
    const geordnet = [];
    for (const s of klammer) {
      const roh = d.zeilen[s.zeile - 1];
      let ab = 0;
      for (const mm of roh.matchAll(/\bsGet\s*\(([^,)]+)/g)) {
        if (mm.index < ab) continue;
        const w = this.sch.werte(APP, mm[1].trim(), s.zeile);
        geordnet.push({ zeile: s.zeile, werte: w, pos: mm.index });
        ab = mm.index + 1;
      }
    }
    const gesehen = new Set();
    const eindeutig = geordnet.filter((g) => { const k = g.zeile + ":" + g.pos; if (gesehen.has(k)) return false; gesehen.add(k); return true; });
    eindeutig.forEach((g, idx) => {
      const v = namen[idx];
      if (!v || g.werte.length !== 1) return;
      for (let j = i; j < Math.min(bis, i + 120); j++) {
        const mm = new RegExp("\\b(set[A-Za-z_$][\\w$]*)\\s*\\([^;]*\\b" + v.replace(/\$/g, "\\$") + "\\b").exec(d.nz[j] || "");
        if (mm && zustand.has(mm[1])) fuege(g.werte[0], mm[1]);
      }
    });
  }
  return (this._ladeKarte = karte);
};

/** Les composants qui consomment la prop `name` ET la reçoivent de la chaîne
 *  App → Dispo|MA → vue (premier niveau : `{...props}`, `{...shared}` ou
 *  `name={…}` sur la balise ; second niveau : `name={name}` ou
 *  `name={props.name}` passé par une vue du premier niveau). Consommer, c'est
 *  `props.name`, ou `name` déstructuré dans les paramètres.
 *  Rend [{ datei, zeile, einheit }]. */
Relevé.prototype.propLeser = function (name) {
  this._propMemo = this._propMemo || new Map();
  if (this._propMemo.has(name)) return this._propMemo.get(name);
  const n = name.replace(/\$/g, "\\$");
  const zugriff = new RegExp("\\bprops\\s*\\.\\s*" + n + "\\b");
  const param = new RegExp("^(?:export\\s+)?(?:default\\s+)?(?:function\\s+[A-Z][\\w$]*\\s*\\(\\s*\\{|const\\s+[A-Z][\\w$]*\\s*=\\s*(?:memo\\()?\\(\\s*\\{)[^}]*\\b" + n + "\\b");
  const explizit = new RegExp("\\b" + n + "\\s*=\\s*\\{\\s*(?:props\\s*\\.\\s*)?" + n + "\\s*\\}");
  // la définition d'un composant : celui que le fichier importe, sinon le sien
  const ort = (vonDatei, c) => {
    const imp = (this.sch.importe.get(vonDatei) || new Map()).get(c);
    if (imp && imp.name !== "*") {
      const z = aufloesen(this.q, vonDatei, imp.quelle);
      if (z) {
        const name2 = imp.name === "default" ? ((this.karte.einheiten.get(z) || []).find((u) => /^[A-Z]/.test(u.name) && new RegExp("export\\s+default\\s+(?:function\\s+)?" + u.name + "\\b").test(this.q.get(z).text)) || {}).name : imp.name;
        const e = name2 && (this.karte.einheiten.get(z) || []).find((u) => u.name === name2);
        if (e) return { datei: z, ...e };
      }
    }
    const e = (this.karte.einheiten.get(vonDatei) || []).find((u) => u.name === c);
    if (!e) return null;
    // le composant paresseux : `const X = faul(() => import("…"))`, `lazy(() => import("…").then((m) => m.Y))`
    const def = this.q.get(vonDatei).zeilen.slice(e.von - 1, e.bis).join(" ");
    const lz = /\bimport\(\s*["']([^"']+)["']\s*\)(?:\s*\.then\(\s*\(?\s*\w+\s*\)?\s*=>\s*\(?\s*\{?\s*default\s*:\s*\w+\.(\w+)|\s*\.then\(\s*\(?\s*\w+\s*\)?\s*=>\s*\w+\.(\w+))?/.exec(def);
    if (lz) {
      const z = aufloesen(this.q, vonDatei, lz[1]);
      if (z) {
        const gesucht = lz[2] || lz[3];
        const units = this.karte.einheiten.get(z) || [];
        const u = gesucht ? units.find((x) => x.name === gesucht)
          : units.find((x) => new RegExp("export\\s+default\\s+(?:function\\s+)?" + x.name + "\\b").test(this.q.get(z).text));
        if (u) return { datei: z, ...u };
      }
    }
    return { datei: vonDatei, ...e };
  };
  // les balises d'une plage qui passent la prop, avec leur composant
  const balisen = (datei, von, bis, ersteStufe) => {
    const d = this.q.get(datei);
    const raus = [];
    for (let i = von - 1; i < bis; i++) {
      const z = d.zeilen[i] || "";
      for (const m of z.matchAll(/<([A-Z][\w$]*)\b/g)) {
        const attr = z.slice(m.index) + " " + (d.zeilen[i + 1] || "") + " " + (d.zeilen[i + 2] || "");
        const kopf = attr.split(/\/?>/)[0];
        if (explizit.test(kopf) || (ersteStufe && /\{\s*\.\.\.\s*(?:props|shared)\s*\}/.test(kopf))) raus.push(m[1]);
      }
    }
    return raus;
  };
  const verbraucht = (c) => {
    for (let i = c.von - 1; i < c.bis; i++) {
      const z = this.q.get(c.datei).nz[i] || "";
      if (zugriff.test(z) || (i === c.von - 1 && param.test(z))) return i + 1;
    }
    return 0;
  };
  const d = this.q.get(APP);
  const naben = (this.karte.einheiten.get(APP) || []).filter((u) => ["App", "Dispo", "MA"].includes(u.name));
  const stufe1 = new Map();
  for (const nb of naben) for (const c of balisen(APP, nb.von, nb.bis, true)) {
    const o = ort(APP, c);
    if (o && !["App", "Dispo", "MA"].includes(o.name)) stufe1.set(o.datei + "#" + o.name, o);
  }
  const alle = new Map(stufe1);
  for (const o of stufe1.values()) for (const c of balisen(o.datei, o.von, o.bis, false)) {
    const o2 = ort(o.datei, c);
    if (o2) alle.set(o2.datei + "#" + o2.name, o2);
  }
  const raus = [];
  for (const o of [...alle.values()].sort((a, b) => cmp(a.datei, b.datei) || a.von - b.von)) {
    const z = verbraucht(o);
    if (z) raus.push({ datei: o.datei, zeile: z, einheit: o.name });
  }
  this._propMemo.set(name, raus);
  return raus;
};


// ------------------------------------------------------------
//  16. LA TABLE DE JEU : QUEL GESTE PORTE QUEL LIEN.
//     Demande de la coordination du 12.10 : K11 mesure que les liens du
//     registre sont à zéro couverts, aucun geste ne les nommant. Cette table
//     dit, pour chaque jour du Drehbuch et chaque geste déjà écrit, les liens
//     qu'il OUVRE (sa porte écrit le fait) et ceux qu'il FERME (il relit un
//     fait qu'un autre module a écrit) — le `deckt` à coller, au format
//     `lien:<id>` de geste-schema.mjs. Les liens qu'aucun geste ne touche
//     encore sont rendus à part, groupés par porte, pour que les lots qui
//     écrivent les jours manquants sachent quoi jouer.
//     Elle ne modifie aucun fichier d'un autre lot : elle s'écrit à côté du
//     registre et se lit.
// ------------------------------------------------------------

export const PLAN_REL = "docs/AUTOPILOT/VT2609/LAUF-4/LIENS-PLAN.json";
export const SIGNES_REL = "docs/AUTOPILOT/VT2609/LAUF-4/TORE-AUSSER-REGISTER.json";

/** LES RADIATIONS SIGNÉES PAR LA COORDINATION. Un lien ne se raye pas sur une
 *  impression : il se raye sur une décision, qui cite la mesure. Le LIEN est
 *  rayé du registre ; le code, lui, ne se touche pas, sa suppression étant du
 *  nettoyage d'app qui rejoint la liste groupée d'après-test (règle 3 du lot).
 *  Chaque entrée porte sa décision, son motif complet et sa preuve, pour que
 *  la rayure se relise sans revenir demander pourquoi. */
export const RAYES_SIGNES = [
  {
    id: "baustelleCascade.verwaisteBaustellendatenBereinigen>lokal:v2:planung:sync_fehler",
    decision: "coordination du LAUF 4, 13.10.2026 : radiation signée, sur ma mesure du train 16 (84acb413c), revérifiée à la relecture",
    motif: "code mort : le lecteur de ce lien est leseSyncFehler (src/data/repositories/planung.js:110), dont le nom n'a qu'UNE occurrence dans tout le dépôt, sa propre définition ; aucun appelant par son nom, ni par un nom calculé, ni par une chaîne de caractères, ni dans src/, ni dans scripts/ ; et aucun composant ne charge son module d'une façon qui provoque la lecture",
    preuve: [
      "src/data/repositories/planung.js:110 : « export function leseSyncFehler() », seule occurrence du nom dans le dépôt",
      "grep du nom dans src/ et scripts/ : 1 occurrence, la définition elle-même",
      "appelants relevés par la carte des références : 0, dont 0 composant",
    ],
    note: "le lien est rayé, la fonction ne se touche pas : sa suppression est du nettoyage d'app et rejoint la liste groupée d'après-test",
  },
];
export const DREHBUCH_REL = "docs/AUTOPILOT/VT2609/LAUF-4/drehbuch";

/** Les jours écrits du Drehbuch : [{ datei, tag, quelle, gesten }]. */
export function drehbuchLesen(racine = RACINE) {
  const dir = join(racine, DREHBUCH_REL);
  if (!existsSync(dir)) return [];
  const raus = [];
  for (const datei of readdirSync(dir).filter((n) => /\.json$/.test(n)).sort()) {
    const m = /^(\d{4}-\d{2}-\d{2})\.([a-z0-9]+)\.json$/.exec(datei);
    if (!m) continue;
    let inhalt;
    try { inhalt = JSON.parse(readFileSync(join(dir, datei), "utf8")); } catch { continue; }
    if (inhalt && Array.isArray(inhalt.gesten)) raus.push({ datei: DREHBUCH_REL + "/" + datei, tag: m[1], quelle: m[2], gesten: inhalt.gesten });
  }
  return raus;
}

const DEF_CACHE = new Map();
const SCH_CACHE = new Map();

/** Le résolveur de clefs, une fois par racine. */
export function schluesselVon(racine = RACINE) {
  if (!SCH_CACHE.has(racine)) SCH_CACHE.set(racine, new Schluessel(quelleLesen(racine)));
  return SCH_CACHE.get(racine);
}

/** L'index des définitions de tout src/ : Map<nom, [{ datei, von, bis }]>.
 *  Construit une fois : `citeeAufloesen` interroge des dizaines de noms. */
export function definitionsIndex(racine = RACINE) {
  if (DEF_CACHE.has(racine)) return DEF_CACHE.get(racine);
  const q = quelleLesen(racine);
  const raus = new Map();
  const DEF = [
    /^\s*(?:export\s+)?(?:default\s+)?(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(/,
    /^\s*(?:export\s+)?(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=/,
    /^\s*(?:async\s+)?([A-Za-z_$][\w$]*)\s*\([^)]*\)\s*\{/,
    /^\s*([A-Za-z_$][\w$]*)\s*:\s*(?:async\s*)?(?:function\b|\()/,
  ];
  for (const [rel, d] of q) for (let i = 0; i < d.nz.length; i++) {
    const z = d.nz[i] || "";
    let name = null;
    for (const re of DEF) { const m = re.exec(z); if (m) { name = m[1]; break; } }
    if (!name || /^(if|for|while|switch|catch|return|function)$/.test(name)) continue;
    let tiefe = 0, begonnen = false, bis = i;
    for (let j = i; j < Math.min(d.nz.length, i + 200); j++) {
      const auf = (d.nz[j].match(/\{/g) || []).length, zu = (d.nz[j].match(/\}/g) || []).length;
      tiefe += auf - zu;
      if (auf) begonnen = true;
      bis = j;
      if (begonnen && tiefe <= 0) break;
      if (!begonnen && /;\s*$/.test(d.nz[j]) && j > i) break;
    }
    if (!raus.has(name)) raus.set(name, []);
    raus.get(name).push({ datei: rel, von: i + 1, bis: bis + 1 });
  }
  DEF_CACHE.set(racine, raus);
  return raus;
}

/** UN NOM DE PORTE CITÉ PAR UN GESTE, RÉSOLU DANS LE CODE. Les lots de
 *  conversion nomment souvent, à la place d'une porte, ce que l'écran appelle
 *  vraiment : `unterkunft/repository.unterkunftProblemMelden` (une fonction
 *  exportée), `stammdaten.mitarbeiterEntfernen` (un module de lib),
 *  `LohnBereich.setLohnSatz` (un setter d'écran), `admin-accounts.invite` (une
 *  fonction serveur Deno). Aucun n'est une porte du Gate Sweep, et le geste ne
 *  pouvait donc porter aucun lien.
 *  On résout ici le nom, puis on suit DEUX niveaux d'appels (la file locale,
 *  puis la fonction importée qui écrit vraiment : `setStammdaten` pose l'état
 *  React, confie la suite à `stammdatenFolge`, qui appelle `stammdatenSchreiben`,
 *  qui nomme `app:stammdaten`), et on relève les portes, les clefs et les
 *  fonctions serveur. Tout est vérifiable par fichier et ligne. */
/** LA TRAÇABILITÉ DES TROIS ÉTAGES DE `citeeAufloesen` (15.10.2026, demande de
 *  la coordination). L'étage 1 apparie par SUFFIXE DE CHEMIN, l'étage 2 par le
 *  NOM DE FICHIER nu, l'étage 3 par l'unité hôte. Les étages 2 et 3 sont des
 *  PRÉSOMPTIONS, et une présomption qui ne se distingue pas d'une mesure finit
 *  par être lue comme une mesure. Le compteur les sépare, et le relevé les rend.
 *  Il est remis à zéro à chaque calcul, pour que deux courses rendent le même
 *  résultat (banc ①). */
export const AUFLOESEN_ZAEHLER = { appels: 0, sansPrefixeOuUnSeulCandidat: 0, parSuffixeDeChemin: 0, PRESUME_parNomDeFichier: [], PRESUME_parUniteHote: [], tropRepandu: 0 };
export function auflosenZaehlerLeeren() {
  AUFLOESEN_ZAEHLER.appels = 0;
  AUFLOESEN_ZAEHLER.sansPrefixeOuUnSeulCandidat = 0;
  AUFLOESEN_ZAEHLER.parSuffixeDeChemin = 0;
  AUFLOESEN_ZAEHLER.PRESUME_parNomDeFichier = [];
  AUFLOESEN_ZAEHLER.PRESUME_parUniteHote = [];
  AUFLOESEN_ZAEHLER.tropRepandu = 0;
}

/** LE COMPTEUR, LU APRÈS LE CALCUL ET JAMAIS PENDANT.
 *
 *  Première version de ce bloc, le 15.10 : il était écrit DANS le littéral
 *  `quellen` de `planBerechnen`, donc évalué AVANT les appels qu'il compte, et
 *  il publiait `0` partout — un chiffre faux, produit par mon propre
 *  instrument, dans le document même qui dénonce les chiffres faux. Mesuré
 *  depuis l'extérieur après l'appel : 51 appels, 3 résolus par suffixe. Le
 *  compteur se lit donc par cette fonction, après le calcul, et la ligne de
 *  commande l'attache au plan juste avant de l'écrire. */
export function ancrageParNomCiteMesure() {
  return {
    appels: AUFLOESEN_ZAEHLER.appels,
    sansPrefixeOuUnSeulCandidat: AUFLOESEN_ZAEHLER.sansPrefixeOuUnSeulCandidat,
    parSuffixeDeChemin: AUFLOESEN_ZAEHLER.parSuffixeDeChemin,
    PRESUME_parNomDeFichier: AUFLOESEN_ZAEHLER.PRESUME_parNomDeFichier,
    PRESUME_parUniteHote: AUFLOESEN_ZAEHLER.PRESUME_parUniteHote,
    regle: "le préfixe d'un nom cité se résout d'abord par SUFFIXE DE CHEMIN ; à défaut par le nom de fichier nu, puis par l'unité hôte, et ces deux-là sont des PRÉSOMPTIONS nommées une par une",
  };
}

export function citeeAufloesen(racine, nom) {
  const q = quelleLesen(racine);
  const idx = definitionsIndex(racine);
  const sch = schluesselVon(racine);
  const teile = String(nom).split(".");
  const name = teile.pop();
  const praefix = teile.join(".");
  const kandidaten = idx.get(name) || [];
  // le préfixe départage : un chemin de fichier, un nom de fichier, ou l'unité hôte
  let bereiche = kandidaten;
  AUFLOESEN_ZAEHLER.appels++;
  if (!(praefix && kandidaten.length > 1)) AUFLOESEN_ZAEHLER.sansPrefixeOuUnSeulCandidat++;
  if (praefix && kandidaten.length > 1) {
    const pfad = praefix.replace(/\./g, "/").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const nachPfad = kandidaten.filter((b) => new RegExp("(?:^|/)" + pfad + "\\.(?:js|jsx)$").test(b.datei));
    if (nachPfad.length) { bereiche = nachPfad; AUFLOESEN_ZAEHLER.parSuffixeDeChemin++; }
    else {
      // ÉTAGE 2 — le préfixe cité est un NOM DE FICHIER et non un chemin
      // (`repository.istSetzen`). `basename()` et non `.split("/").pop()` : les
      // chemins d'ici viennent de `dateienUnter`, qui les concatène avec `/`,
      // mais la règle de la maison ne dépend pas de cette chance.
      const nachDatei = kandidaten.filter((b) => basis(b.datei).replace(/\.(js|jsx)$/, "").toLowerCase() === praefix.toLowerCase());
      if (nachDatei.length) {
        bereiche = nachDatei;
        AUFLOESEN_ZAEHLER.PRESUME_parNomDeFichier.push({ nom, PRESUME: nachDatei.map((b) => b.datei) });
      } else {
        const hoete = idx.get(praefix) || [];
        const drin = kandidaten.filter((b) => hoete.some((h) => h.datei === b.datei && b.von >= h.von && b.bis <= h.bis));
        if (drin.length) {
          bereiche = drin;
          AUFLOESEN_ZAEHLER.PRESUME_parUniteHote.push({ nom, PRESUME: [...new Set(drin.map((b) => b.datei))] });
        }
      }
    }
  }
  if (bereiche.length > 3) bereiche = [];        // un nom trop répandu ne désigne rien de précis
  if (!bereiche.length && praefix) {
    const dir = join(racine, "supabase", "functions", praefix);
    if (existsSync(dir)) return { bereiche: [], porten: [], schluessel: [], rpc: [], serverFunktion: "supabase/functions/" + praefix };
  }
  // un nom de fonction SQL : elle vit dans une migration, et l'app l'appelle ou non
  if (!bereiche.length && !praefix && /^[a-z][a-z0-9_]+$/.test(name)) {
    const dir = join(racine, "supabase", "migrations");
    const re = new RegExp("create\\s+(?:or\\s+replace\\s+)?function\\s+(?:public\\.)?" + name + "\\s*\\(", "i");
    if (existsSync(dir)) for (const f of readdirSync(dir).filter((x) => x.endsWith(".sql")).sort()) {
      const text = readFileSync(join(dir, f), "utf8");
      if (!re.test(text)) continue;
      const zeile = text.split("\n").findIndex((z) => re.test(z)) + 1;
      return { bereiche: [], porten: [], schluessel: [], rpc: [name], sqlFunktion: "supabase/migrations/" + f + ":" + zeile };
    }
  }
  // deux vagues d'appels : dans le fichier, ou vers une fonction qu'il importe
  const alle = [...bereiche];
  const durch = new Set();
  let rand = bereiche;
  for (let welle = 0; welle < 2 && rand.length; welle++) {
    const naechste = [];
    for (const b of rand) {
      const d = q.get(b.datei);
      if (!d) continue;
      for (let z = b.von - 1; z < b.bis && z < d.nz.length; z++)
        for (const m of String(d.nz[z]).matchAll(/\b([A-Za-z_$][\w$]*)\s*(?:\.\s*([A-Za-z_$][\w$]*)\s*)?\(/g)) {
          const eigen = (z2) => (idx.get(z2) || []).filter((x) => x.datei === b.datei
            || [...(sch.importe.get(b.datei) || new Map()).values()].some((i) => aufloesen(q, b.datei, i.quelle) === x.datei));
          const verboten = /^(if|for|while|switch|catch|return|function|await|async|typeof|new|String|Number|Object|Array|JSON|Promise|Math|Date|console|tt|clean|map|filter|find|push|slice|split|join|toast|warn)$/;
          let ziel = m[2] || m[1];
          if (verboten.test(ziel)) continue;
          let treffer = eigen(ziel);
          // `stammdatenFolge.plane(…)` : la méthode n'est définie nulle part, mais l'objet l'est
          if (treffer.length !== 1 && m[2] && !verboten.test(m[1])) { ziel = m[1]; treffer = eigen(ziel); }
          if (treffer.length !== 1) continue;
          const t = treffer[0];
          if (alle.some((x) => x.datei === t.datei && x.von === t.von)) continue;
          if (t.datei === b.datei && t.von >= b.von && t.bis <= b.bis) continue;
          if (alle.length + naechste.length > 24) continue;
          naechste.push(t); durch.add(m[2] ? m[1] + "." + m[2] : m[1]);
        }
    }
    alle.push(...naechste);
    rand = naechste;
  }
  const porten = new Set(), rpc = new Set();
  for (const b of alle) {
    const d = q.get(b.datei);
    if (!d) continue;
    for (let z = b.von - 1; z < b.bis && z < d.nz.length; z++) {
      for (const m of String(d.nz[z]).matchAll(/\b([A-Za-z_$][\w$]*(?:Repository|Tor|Ablage))\s*\.\s*([A-Za-z_$][\w$]*)\s*\(/g)) porten.add(m[1] + "." + m[2]);
      for (const m of String(d.zeilen[z]).matchAll(/\.\s*rpc\s*\(\s*["`']([a-z_0-9]+)["`']/g)) rpc.add(m[1]);
    }
  }
  // un gabarit trop large (`state:*`) ne désigne pas un fait ; le journal et la cloche
  // sont atteints par presque toute délégation et noieraient le rattachement
  const schluessel = genannteSchluessel(racine, alle)
    .filter((x) => !/^[a-z0-9]+:\*?$/.test(x) && !x.includes(":*") && !/\s/.test(x)
      && !/^state:(eventlog|notifv2|notifstatus|hinweise)/.test(x));
  return { bereiche, porten: [...porten].sort(), schluessel, rpc: [...rpc].sort(),
    ...(durch.size ? { durch: [...durch].sort().slice(0, 10) } : {}) };
}

/** Les clefs qu'une plage de code NOMME, en clair ou par une constante connue. */
export function genannteSchluessel(racine, bereiche) {
  if (!bereiche.length) return [];
  const q = quelleLesen(racine);
  const sch = schluesselVon(racine);
  const raus = new Set();
  for (const b of bereiche) {
    const d = q.get(b.datei);
    if (!d) continue;
    for (let z = b.von - 1; z < b.bis && z < d.zeilen.length; z++) {
      for (const m of String(d.zeilen[z]).matchAll(/["`]((?:state|app|plan|file|foto|demo|backup|chat|v2):[^"`]*)["`]/g)) raus.add(m[1]);
      for (const m of String(d.nz[z] || "").matchAll(/\b([A-Z][A-Z0-9_]*_KEY)\b/g)) for (const w of sch.werte(b.datei, m[1], z + 1)) raus.add(w);
    }
  }
  return [...raus].sort();
}

/** La plage d'une fonction interne portant ce nom (`const mutiereAnwesen =
 *  useCallback((…) => { … })`, `function setAntraege(…)`), dans tout src/.
 *  Trois définitions au plus : au delà, le nom ne désigne plus rien de précis. */
export function setzerBereich(racine, name) {
  const q = quelleLesen(racine);
  // Le nom entre dans une RegExp : TOUT métacaractère s'échappe — un tor
  // malformé « logEreignis (src/lib/verlauf.js) » a cassé le banc le 12.10.
  const n = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp("(?:const|let|var|function)\\s+" + n + "\\s*[=(]");
  const raus = [];
  for (const [rel, d] of q) for (let i = 0; i < d.nz.length; i++) {
    if (!re.test(d.nz[i] || "")) continue;
    let tiefe = 0, begonnen = false, bis = i;
    for (let j = i; j < Math.min(d.nz.length, i + 200); j++) {
      const auf = (d.nz[j].match(/\{/g) || []).length, zu = (d.nz[j].match(/\}/g) || []).length;
      tiefe += auf - zu;
      if (auf) begonnen = true;
      bis = j;
      if (begonnen && tiefe <= 0) break;
      if (!begonnen && /;\s*$/.test(d.nz[j]) && j > i) break;
    }
    raus.push({ datei: rel, von: i + 1, bis: bis + 1 });
    if (raus.length > 3) return [];
  }
  return raus;
}

/** Les lignes du Seitenabdeckung, et celles qui n'ont pas d'identifiant. Une
 *  ligne sans `szenario` ne nomme aucune fonction : personne ne peut la jouer
 *  ni la citer dans un geste. Elles sont rendues avec leur ligne de fichier,
 *  pour leur producteur. */
export function abdeckungZeilen(racine = RACINE) {
  try { return JSON.parse(readFileSync(join(racine, "src", "diagnose", "seiten-abdeckung.json"), "utf8")).zeilen || []; }
  catch { return []; }
}

/** LE COUPLE, et non un compte. Le champ `szenario` du Seitenabdeckung n'est
 *  pas un identifiant : c'est la liste des gestes qui couvrent la ligne
 *  (src/__tests__/seiten-abdeckung.test.js:323 et :395), vide quand aucun
 *  geste ne cite l'ancre. Un compte de lignes dit donc autre chose à chaque
 *  train sans que personne n'ait rien cassé, tandis que le couple « couvertes
 *  par au moins un geste » et « sans geste » garde son sens : déclarer un
 *  écran déplace un nombre d'une colonne à l'autre. Les lignes dont le champ
 *  nomme plusieurs gestes sont comptées à part, puisqu'elles se lisent mal
 *  quand on prend ce champ pour une clef. */
export function abdeckungCouple(racine = RACINE) {
  const z = abdeckungZeilen(racine);
  const couvertes = z.filter((x) => x.szenario);
  return {
    lignes: z.length,
    couvertesParUnGeste: couvertes.length,
    sansGeste: z.length - couvertes.length,
    aGestesJoints: couvertes.filter((x) => String(x.szenario).includes(" · ")).length,
    parSource: Object.fromEntries([...new Set(z.map((x) => x.quelle || "(fiche)"))].sort().map((q) => {
      const l = z.filter((x) => (x.quelle || "(fiche)") === q);
      return [q, { lignes: l.length, couvertes: l.filter((x) => x.szenario).length, sansGeste: l.filter((x) => !x.szenario).length }];
    })),
    regle: "le champ szenario nomme les gestes qui couvrent la ligne, et non une clef : vide veut dire « aucun geste ne cite cette ancre », et ce vide est produit par construction, pas par accident",
  };
}

/** LES DEUX ATTENDUS DE LA SENTINELLE, LUS DANS LEURS SOURCES.
 *
 *  Le relevé tire ses portes du MOTEUR du balayage (`balayen`) et ses
 *  fonctions des lignes du Seitenabdeckung. La sentinelle confronte donc
 *  chacune de ces deux familles a la source qui en fait foi :
 *    - les portes d'ecriture du Gate Sweep posé (`src/diagnose/gate-sweep.json`,
 *      champ `schreibend`) : l'ensemble des NOMS, comme le banc ④ ;
 *    - les `szenario` non vides du Seitenabdeckung
 *      (`src/diagnose/seiten-abdeckung.json`) : l'ensemble des NOMS, comme le
 *      banc ③. Une ligne sans `szenario` n'est pas une fonction : elle est
 *      rendue dans `lignesSansId` pour son producteur, et n'entre dans aucun
 *      attendu.
 *  Une source illisible est elle-meme un ecart nommé, jamais un vert par
 *  defaut : sans attendu, la sentinelle ne garde plus rien. */
export function sentinelleEcarts(r, racine = RACINE) {
  const ecarts = [];
  const liste = (xs, n = 5) => xs.slice(0, n).join(", ") + (xs.length > n ? ` … (+${xs.length - n})` : "");

  let attendues = null;
  try {
    attendues = JSON.parse(readFileSync(join(racine, "src/diagnose/gate-sweep.json"), "utf8"))
      .tore.filter((t) => t.schreibend).map((t) => t.porte).sort();
  } catch {
    ecarts.push("src/diagnose/gate-sweep.json illisible : la sentinelle n'a plus d'attendu pour les portes d'ecriture");
  }
  if (attendues) {
    const vues = Object.keys(r.portes).sort();
    const manquent = attendues.filter((p) => !(p in r.portes));
    const enTrop = vues.filter((p) => !attendues.includes(p));
    if (manquent.length) ecarts.push(`${manquent.length} porte(s) d'ecriture du Gate Sweep absente(s) du releve : ${liste(manquent)}`);
    if (enTrop.length) ecarts.push(`${enTrop.length} porte(s) du releve que le Gate Sweep posé ne porte pas : ${liste(enTrop)} (le registre est perimé, ou le decoupage a change)`);
  }

  let szenarien = null;
  try {
    szenarien = [...new Set(abdeckungZeilen(racine).map((z) => z.szenario).filter(Boolean))].sort();
  } catch {
    ecarts.push("src/diagnose/seiten-abdeckung.json illisible : la sentinelle n'a plus d'attendu pour les fonctions");
  }
  if (szenarien) {
    const vues = Object.keys(r.fonctions).sort();
    const manquent = szenarien.filter((f) => !(f in r.fonctions));
    const enTrop = vues.filter((f) => !szenarien.includes(f));
    if (manquent.length) ecarts.push(`${manquent.length} fonction(s) du Seitenabdeckung absente(s) du releve : ${liste(manquent)}`);
    if (enTrop.length) ecarts.push(`${enTrop.length} fonction(s) du releve que le Seitenabdeckung ne porte pas : ${liste(enTrop)}`);
  }
  return ecarts;
}

export function lignesSansId(racine = RACINE) {
  const rel = "src/diagnose/seiten-abdeckung.json";
  let texte = [];
  try { texte = readFileSync(join(racine, rel), "utf8").split("\n"); } catch { /* illisible : on rend la forme sans la ligne */ }
  return abdeckungZeilen(racine).filter((z) => !z.szenario).map((z) => {
    const i = texte.findIndex((l) => z.anker && l.includes('"anker":"' + z.anker + '"'));
    return { ...(i >= 0 ? { lieu: rel + ":" + (i + 1) } : { lieu: rel }), anker: z.anker || null, profil: z.profil || null, quelle: z.quelle || null, schirm: z.schirm || null };
  });
}

/** Une ancre littérale, et non un morceau d'interpolation. Le Tutorial écrit
 *  du balisage dans des chaînes (`data-anker="' + anker + '"`), et le motif
 *  d'extraction y attrapait l'expression elle-même : quatre fausses ancres
 *  relevées le 13.10, toutes dans src/modules/tutorial. Une ancre ne porte que
 *  des lettres, des chiffres et les séparateurs du vocabulaire des ancres. */
export const istAnkerLiteral = (x) => typeof x === "string" && /^[A-Za-z0-9_.:#*-]+$/.test(x);

/** LES ANCRES QU'UNE LIGNE PORTE, SOUS LES DEUX FORMES. Le code écrit une
 *  ancre de deux façons : littérale, `data-anker="X"` ou `data-testid="X"`, et
 *  passée en PROP, `anker="X"`, à un composant qui la rend ensuite en
 *  `data-anker` chez lui. Ne lire que la première comptait comme absentes des
 *  ancres qui sont bien dans le DOM. Mesuré le 13.10 sur le train 16 : 132
 *  ancres passées en prop, dont 127 que la forme littérale ne porte pas, et 16
 *  de mes 779 « citées et absentes » existent ainsi. Trouvé par le balayage de
 *  la coordinatrice adjointe, vérifié chez moi avant d'être pris. */
export function ankerAufZeile(text) {
  const raus = [];
  for (const m of String(text).matchAll(/(?:data-anker|(?<!data-)\banker)\s*=\s*\{?["`]([^"`{}]+)["`]/g))
    if (istAnkerLiteral(m[1])) raus.push(m[1]);
  return raus;
}

/** Les ancres que le code porte aujourd'hui : Set des valeurs de `data-anker`. */
/** UN INSTRUMENT NE DOIT JAMAIS ÊTRE PLUS INDULGENT QUE CELUI QUI JOUERA
 *  (15.10.2026, mesuré par ANC1, règle de K2 étendue).
 *
 *  Le joueur cherche une ancre par ÉGALITÉ : `selektorVon("abweichungen")`
 *  (`scripts/v10/schirm/proben/_hauswahl.mjs:75`) rend
 *  `[data-anker="abweichungen"],[data-testid="abweichungen"],#abweichungen`.
 *  Trois tolérances comptaient pourtant une citation comme portée dès qu'une
 *  ancre du code la contenait d'un côté ou de l'autre :
 *    · `a.startsWith(citation)` — le code porte `abweichungen.tor`, la recette
 *      cite `abweichungen` : le joueur ne trouve RIEN. 24 citations, mesuré ;
 *    · `a.endsWith(citation)` — `kompass-gfcockpit` sauvait `gfcockpit`. 6 ;
 *    · `citation.startsWith(a)` sur une ancre littérale — `nw` sauvait
 *      `nw-r1`. 8.
 *  Soit 38 citations que la maison croyait portées. ANC1 l'a prouvé autrement :
 *  elle a redaté 60 citations dans 18 fichiers et le compteur n'a pas bougé
 *  d'un seul cran. Tant que ces tolérances étaient là, « citées et absentes »
 *  était un PLANCHER et non un compte, et toute dérive de suffixe y était
 *  invisible.
 *
 *  CE QUI RESTE, ET POURQUOI. Une seule tolérance a une raison : le GABARIT.
 *  Quand le code écrit `data-anker={"kette.schritt-" + s.code}`
 *  (`ErsatzVorbereiten.jsx:193`) ou `data-anker={"mobbar-" + id}`
 *  (`App.jsx:6225`), la forme littérale n'existe nulle part et le joueur
 *  trouvera pourtant l'ancre complète à l'exécution. Mais le gabarit ne prouve
 *  que la FAMILLE, jamais la citation précise : `mobbar-` couvre les vues que
 *  la barre porte, pas un `mobbar-r1` quelconque. C'est donc une PRÉSOMPTION,
 *  comptée et nommée sous ce mot avec le gabarit qui la couvre, jamais fondue
 *  dans la mesure — le même partage que les trois étages du jugement par
 *  chemin (§14 du compte rendu). */
export const estGabaritDAncre = (a) => typeof a === "string" && /[.:-]$/.test(a);

export function gabaritQuiCouvre(ancresDuCode, citation) {
  let meilleur = null;
  for (const a of ancresDuCode) {
    if (a === citation || !estGabaritDAncre(a) || !String(citation).startsWith(a)) continue;
    if (!meilleur || a.length > meilleur.length) meilleur = a;
  }
  return meilleur;
}

export function ankerImCode(racine = RACINE) {
  const raus = new Set();
  for (const [, d] of quelleLesen(racine)) for (const zeile of d.zeilen)
    for (const a of ankerAufZeile(zeile)) raus.add(a);
  return raus;
}

/** La table de jeu, depuis le registre écrit et les jours écrits. */
export function planBerechnen(racine = RACINE, registre = null, anker = null) {
  // `citeeAufloesen` n'est appelée QUE d'ici : le compteur de ses présomptions
  // se remet donc à zéro ici, et le plan les rend.
  auflosenZaehlerLeeren();
  const r = registre || JSON.parse(readFileSync(join(racine, ZIEL_REL), "utf8"));
  const tage = drehbuchLesen(racine);
  const imCode = anker || ankerImCode(racine);
  // LES NOMS SIGNÉS DU 12.10. La coordination a signé un nom de domaine
  // (`module.verbe`) pour chaque acte qui persiste sans porte, et six
  // renommages depuis les noms que les gestes citaient. On les relie ici aux
  // noms cités, pour que le lot qui renomme son geste sache quoi écrire.
  const signes = { umbenennungen: {}, parSchreiber: new Map(), parNom: new Map() };
  const sPfad = join(racine, SIGNES_REL);
  if (existsSync(sPfad)) {
    try {
      const t = JSON.parse(readFileSync(sPfad, "utf8"));
      const ns = (t && t.namen_signiert) || {};
      signes.umbenennungen = ns.umbenennungen || {};
      for (const x of ns.namen || []) {
        for (const m of String(x.schreiber || "").matchAll(/\b([A-Za-z_$][\w$/.]*\.[A-Za-z_$][\w$]*)/g)) {
          if (!signes.parSchreiber.has(m[1])) signes.parSchreiber.set(m[1], []);
          if (!signes.parSchreiber.get(m[1]).includes(x.name)) signes.parSchreiber.get(m[1]).push(x.name);
        }
        // Un geste cite parfois le nom SIGNÉ lui-même (`rechte.schreibrechtSetzen`),
        // qui n'est le nom d'aucun symbole du code : c'est un nom d'acte. Son
        // écrivain, son fichier et sa clef sont dans la colonne `schreiber`
        // (« App.mutiereAnwesen (src/legacy/App.jsx:2111, state:anwesen) »).
        // On les sort ici pour résoudre le nom par son écrivain.
        const s = String(x.schreiber || "");
        const ecrivains = [...s.matchAll(/\b([A-Za-z_$][\w$/.]*\.[A-Za-z_$][\w$]*)/g)].map((m) => m[1])
          .filter((n) => !/^(src\/|supabase\/)/.test(n) && !/\.(js|jsx|mjs|sql|ts|tsx)$/.test(n));
        const stelle = s.match(/\b((?:src|supabase)\/[\w./-]+):(\d+)/);
        const fait = (s.match(/\b((?:state|app|plan|v2|kv):[\w:*-]+)/) || [])[1] || null;
        signes.parNom.set(x.name, {
          nom: x.name,
          schreiber: x.schreiber === undefined ? null : x.schreiber,
          ecrivains,
          ...(stelle ? { datei: stelle[1], zeile: Number(stelle[2]) } : {}),
          ...(fait ? { fait } : {}),
        });
      }
      // un renommage signé vaut aussi comme nom d'acte : le geste peut citer l'un ou l'autre
      for (const [ancien, neuf] of Object.entries(signes.umbenennungen)) {
        if (/^refus/i.test(String(neuf))) continue;
        const cible = signes.parNom.get(neuf);
        if (cible && !signes.parNom.has(ancien)) signes.parNom.set(ancien, { ...cible, citeSous: ancien });
      }
    } catch { /* un registre illisible ne casse pas la table */ }
  }
  const parPorte = new Map();
  const parFait = new Map();
  for (const l of r.liens) {
    if (!parPorte.has(l.ecrivain.porte)) parPorte.set(l.ecrivain.porte, []);
    parPorte.get(l.ecrivain.porte).push(l.id);
    if (!parFait.has(l.fait)) parFait.set(l.fait, []);
    parFait.get(l.fait).push(l.id);
  }
  const lesen = r.portesLecture || {};
  const geoeffnet = new Set(), geschlossen = new Set();
  const parJour = {}, parChaine = {};
  const unbekanntePorten = new Map();
  const unbekannteAnker = new Map();
  const presumeParGabarit = new Map();      // citation → { gabarit, gestes }
  let gesten = 0, mitLien = 0, lesungen = 0;

  for (const t of tage) {
    const eintrag = { datei: t.datei, quelle: t.quelle, gesten: [], liens: [], relit: [] };
    for (const g of t.gesten) {
      gesten++;
      if (!g) continue;
      // les ancres que ce geste relit : celles que le code ne porte plus sont nommées
      for (const l of g.lesen || []) {
        if (!l || !l.anker) continue;
        lesungen++;
        if (imCode.has(l.anker)) continue;
        // le compteur compte ce que le JOUEUR exige : l'égalité. Seul le
        // gabarit est toléré, et il est PRÉSUMÉ, jamais porté (voir
        // `gabaritQuiCouvre`).
        const gab = gabaritQuiCouvre(imCode, l.anker);
        if (gab) {
          if (!presumeParGabarit.has(l.anker)) presumeParGabarit.set(l.anker, { gabarit: gab, gestes: [] });
          const pg = presumeParGabarit.get(l.anker);
          if (pg.gestes.length < 6) pg.gestes.push(g.id);
          continue;
        }
        if (!unbekannteAnker.has(l.anker)) unbekannteAnker.set(l.anker, []);
        if (unbekannteAnker.get(l.anker).length < 6) unbekannteAnker.get(l.anker).push(g.id);
      }
      if (!g.tor) continue;
      const oeffnet = parPorte.get(g.tor) || [];
      const lp = lesen[g.tor];
      // une porte qui délègue son écriture à l'appelant ouvre quand même le fait
      const durchFait = lp && lp.schreibtDurchAufrufer
        ? [...new Set(lp.fakten.flatMap((f) => parFait.get(f) || []))] : [];
      // une porte de lecture ferme les liens des faits qu'elle relit
      const schliesst = lp && !lp.schreibtDurchAufrufer
        ? [...new Set(lp.fakten.flatMap((f) => parFait.get(f) || []))] : [];
      if (!oeffnet.length && !durchFait.length && !schliesst.length) {
        if (!parPorte.has(g.tor) && !lp) {
          if (!unbekanntePorten.has(g.tor)) unbekanntePorten.set(g.tor, []);
          unbekanntePorten.get(g.tor).push(g.id);
        }
        continue;
      }
      mitLien++;
      const auf = [...new Set([...oeffnet, ...durchFait])].sort(cmp);
      const zu = schliesst.filter((x) => !auf.includes(x)).sort(cmp);
      eintrag.gesten.push({
        id: g.id, tor: g.tor, akteur: g.akteur && g.akteur.profil, ...(g.kette ? { kette: g.kette, glied: g.glied } : {}),
        ...(auf.length ? { deckt: auf.map((x) => "lien:" + x) } : {}),
        ...(zu.length ? { relit: zu.map((x) => "lien:" + x) } : {}),
        ...(durchFait.length && !oeffnet.length ? { voie: "par le fait, la porte déléguant son écriture à l'appelant" } : {}),
      });
      for (const x of auf) { geoeffnet.add(x); if (!eintrag.liens.includes(x)) eintrag.liens.push(x); }
      for (const x of zu) { geschlossen.add(x); if (!eintrag.relit.includes(x)) eintrag.relit.push(x); }
      if (g.kette) {
        parChaine[g.kette] = parChaine[g.kette] || { liens: [], jours: [] };
        for (const x of auf) if (!parChaine[g.kette].liens.includes(x)) parChaine[g.kette].liens.push(x);
        if (!parChaine[g.kette].jours.includes(t.tag)) parChaine[g.kette].jours.push(t.tag);
      }
    }
    eintrag.gesten.sort((a, b) => cmp(a.id, b.id));
    eintrag.liens.sort(cmp); eintrag.relit.sort(cmp);
    if (parJour[t.tag]) {
      parJour[t.tag].gesten.push(...eintrag.gesten);
      parJour[t.tag].liens = [...new Set([...parJour[t.tag].liens, ...eintrag.liens])].sort(cmp);
      parJour[t.tag].relit = [...new Set([...parJour[t.tag].relit, ...eintrag.relit])].sort(cmp);
    } else parJour[t.tag] = eintrag;
  }
  for (const k of Object.keys(parChaine)) { parChaine[k].liens.sort(cmp); parChaine[k].jours.sort(); }

  // ce qu'aucun geste ne touche encore, groupé par porte
  const sansGeste = [];
  for (const [porte, ids] of [...parPorte].sort((a, b) => cmp(a[0], b[0]))) {
    const offen = ids.filter((x) => !geoeffnet.has(x)).sort(cmp);
    if (!offen.length) continue;
    const p = r.portes[porte];
    sansGeste.push({
      porte, modul: p.modul, datei: p.datei, zeile: p.zeile, profile: p.profile,
      // par où on pousse la porte, et avec quelle ancre : ce qu'il faut pour écrire le geste
      ...(p.ecrans ? { ecrans: p.ecrans } : { motif: "aucun écran ne l'appelle, d'après la carte des références : du code mort, ou un appel par un nom calculé que la carte ne voit pas" }),
      liens: offen,
    });
  }
  const jours = Object.keys(parJour).sort();
  const plan = {
    erzeugtAm: new Date().toISOString(),
    quellen: {
      registre: ZIEL_REL,
      // L'empreinte du relevé qui a écrit cette table. Un fichier fabriqué est
      // fonction de DEUX choses, l'arbre et le code qui le fabrique : sans
      // cette empreinte, une table qui diffère du recalcul ne dit pas si
      // l'arbre a bougé (elle est périmée) ou si le relevé s'est corrigé
      // depuis (elle attend la prochaine course de la chaîne). Le banc ⑨
      // s'appuie dessus pour rester rouge dans le premier cas.
      releve: { fichier: "scripts/v10/lauf4/liens.mjs", empreinte: releveEmpreinte(racine) },
      // LE COMPTEUR DES PRÉSOMPTIONS D'ANCRAGE, ATTACHÉ PAR LE PRODUCTEUR
      // (15.10.2026, clause ⑨ du train, et elle avait raison).
      //
      // Il était attaché par l'APPELANT, dans `main --plan`. Donc `planBerechnen()`
      // — la fonction que le banc, la chaîne et la clause ⑨ appellent — rendait un
      // plan SANS cette clef : `undefined`, pas un zéro, pas une mesure. Le
      // compteur n'existait que sur un seul chemin.
      //
      // ET C'EST ENCORE DEUX PRÉDICATS VOISINS LUS L'UN POUR L'AUTRE : j'avais
      // corrigé « la mesure est lue AVANT les appels » et laissé « la mesure est
      // lue PAR L'APPELANT ». Ma garde ⑫ surveillait le QUAND et jamais le OÙ :
      // une garde juste, à la mauvaise ALTITUDE.
      //
      // ET LA PLACE EXACTE A COÛTÉ UNE SECONDE MESURE. Posé ICI, dans le littéral
      // `quellen`, l'appel rendait 0 — mesuré, pas supposé. Les appels à
      // `citeeAufloesen` viennent d'une propriété SŒUR de ce même littéral
      // (`portesCiteesInconnues`), évaluée APRÈS `quellen` : **« après le corps de
      // la fonction » n'est pas « après les appels »**, et c'est la même famille
      // que la clause ⑨ elle-même, commise en la corrigeant. Le compteur
      // s'attache donc une fois l'objet ENTIÈREMENT construit, juste avant le
      // `return` — et le témoin ⑫ exige maintenant qu'il soit non nul, parce
      // qu'un zéro est précisément ce que cette faute publie.
      drehbuch: { dossier: DREHBUCH_REL, fichiers: tage.length, jours: jours.length, gestes: gesten },
      regles: [
        "un geste OUVRE un lien (`deckt: \"lien:<id>\"`) quand sa porte est l'écrivain du lien dans le registre",
        "une porte qui ne écrit pas elle-même mais délègue l'écriture à un `schreibe` fourni par l'appelant (champ schreibtDurchAufrufer du registre) ouvre quand même les liens des faits qu'elle touche ; le geste porte alors `voie`",
        "un geste FERME un lien (`relit`) quand sa porte est une porte de lecture dont les faits comptent ce lien : c'est la preuve d'aval que le §3 bis demande",
        "un lien qu'aucun geste n'ouvre est rendu dans sansGeste, groupé par porte avec les profils qui peuvent la pousser, les écrans qui l'appellent (vue et ancres, pour écrire le geste et sa recette), ou le motif quand aucun écran ne l'appelle",
        "la table ne nomme que des liens du registre et des gestes qui existent dans les fichiers de jour lus : rien n'y est inventé",
        "la fermeture par l'ANCRE d'une lecture a été mesurée puis écartée : l'ancre tombe le plus souvent dans une grande unité d'écran qui relit beaucoup, et rattachait 137 liens par lecture en moyenne (196 504 rattachements pour 1 435 lectures), ce qui ne prouve rien d'un lien en particulier ; la preuve d'aval se mesure en jouant, par la valeur que l'écran affiche",
        "les ancres qu'un geste relit et que le code d'aujourd'hui ne porte plus sont nommées dans ancresIntrouvables, avec les gestes qui les citent : une recette d'écran ne les trouvera pas (clause 546)",
        "un nom de porte cité par un geste qui n'est ni une porte d'écriture ni une porte de lecture est rendu dans portesCiteesInconnues, avec ce qu'il écrit hors de toute porte quand c'est un setter de l'écran legacy, et avec le nom signé par la coordination (TORE-AUSSER-REGISTER.json) qui le remplace",
      ],
    },
    summe: {
      liens: r.liens.length,
      joursEcrits: jours.length, joursAttendus: 21,
      gestes: gesten, gestesPorteurs: mitLien,
      liensOuverts: geoeffnet.size, liensFermes: geschlossen.size,
      liensSansGeste: r.liens.length - geoeffnet.size,
      portesSansGeste: sansGeste.length, portesEcriture: Object.keys(r.portes).length,
      chaines: Object.keys(parChaine).length,
      portesCiteesInconnues: unbekanntePorten.size,
      lectures: lesungen, ancresIntrouvables: unbekannteAnker.size,
      // les citations qu'un GABARIT couvre : présumées portées, jamais mesurées
      ancresPRESUMEESParGabarit: presumeParGabarit.size,
    },
    parJour: Object.fromEntries(jours.map((k) => [k, parJour[k]])),
    parChaine: Object.fromEntries(Object.keys(parChaine).sort().map((k) => [k, parChaine[k]])),
    sansGeste,
    portesCiteesInconnues: Object.fromEntries([...unbekanntePorten].sort((a, b) => cmp(a[0], b[0])).map(([k, v]) => {
      // le nom cité est souvent un setter de l'écran legacy (`App.mutiereAnwesen`), qui
      // n'est pas une porte : on dit alors ce qu'il écrit HORS de toute porte, et si un
      // lien existe quand même sur ce fait, écrit ailleurs par une vraie porte
      const rpcTab = (r.quellen && r.quellen.rpcTabellen) || {};
      // La résolution d'UN nom, qu'il soit le nom cité ou l'écrivain que le
      // registre des noms signés lui donne.
      const loese = (nom) => {
        const name = String(nom).split(".").pop();
        // le setter d'un écran legacy est une fonction INTERNE au composant : l'unité relevée
        // est le composant (`App`), pas le setter. On borne donc sa définition et on prend
        // les écritures qui tombent dedans.
        const innen = setzerBereich(racine, name);
        const passt = (o) => o.einheit === name || o.einheit === nom
          || innen.some((b) => b.datei === o.datei && o.zeile >= b.von && o.zeile <= b.bis);
        const horsPorte = (r.ecrituresHorsPortes || []).filter((e) => e.orte.some(passt));
        // …et les clefs que le setter NOMME, l'écriture vivant souvent un étage plus bas
        // (`setAntraege` appelle `spiegelSchreiben("state:antraege", v)`)
        const genannt = genannteSchluessel(racine, innen).map((x) => "kv:" + x)
          .filter((f) => (r.ecrituresHorsPortes || []).some((e) => e.fait === f) || parFait.has(f));
        const fakten = [...new Set([...horsPorte.map((e) => e.fait), ...genannt])].sort(cmp);
        // le nom désigne peut-être une fonction, un setter d'écran ou une fonction serveur :
        // on résout alors ce qu'il appelle, ce qui donne les liens que le geste ouvre
        const auf = fakten.length ? null : citeeAufloesen(racine, nom);
        const durchPorte = auf ? [...new Set(auf.porten.flatMap((x) => parPorte.get(x) || []))].sort(cmp) : [];
        const durchRpc = auf ? [...new Set([nom, ...auf.rpc].flatMap((fn) => [
          ...r.liens.filter((l) => l.ecrivain.ecriture.rpc === fn).map((l) => l.id),
          ...((rpcTab[fn] && rpcTab[fn].schreibt) || []).flatMap((tb) => parFait.get("tabelle:" + tb) || []),
        ]))].sort(cmp) : [];
        const durchKey = auf ? [...new Set(auf.schluessel.map((x) => "kv:" + x).flatMap((f) => parFait.get(f) || []))].sort(cmp) : [];
        const indirekt = [...new Set([...durchPorte, ...durchRpc, ...durchKey])].sort(cmp);
        const liens = [...new Set(fakten.flatMap((f) => parFait.get(f) || []))].sort(cmp);
        return { innen, passt, horsPorte, fakten, auf, indirekt, liens, vide: !fakten.length && !indirekt.length && !(auf && auf.bereiche.length) };
      };
      let { passt, horsPorte, fakten, auf, indirekt, liens, innen, vide } = loese(k);
      // LE NOM CITÉ EST LUI-MÊME UN NOM SIGNÉ. `rechte.schreibrechtSetzen` n'est
      // le nom d'aucun symbole du code : c'est un nom d'acte, signé par la
      // coordination, et son écrivain est nommé dans le registre signé
      // (`App.setStammdaten`). On résout alors par cet écrivain, et on le dit.
      const acte = signes.parNom.get(k) || null;
      let parEcrivainSigne = null;
      if (vide && acte) {
        for (const e of acte.ecrivains) {
          const r2 = loese(e);
          if (!r2.vide) { ({ passt, horsPorte, fakten, auf, indirekt, liens, innen } = r2); parEcrivainSigne = e; vide = false; break; }
        }
      }
      // la clef que le registre signé donne à cet acte, quand il la donne
      const faitSigne = acte && acte.fait ? (parFait.has("kv:" + acte.fait) ? "kv:" + acte.fait : parFait.has(acte.fait) ? acte.fait : null) : null;
      const liensDuFaitSigne = faitSigne ? [...(parFait.get(faitSigne) || [])].sort(cmp) : [];
      // le nom signé qui remplace ce nom cité, quand la coordination en a posé un
      const umbenannt = signes.umbenennungen[k];
      const signiert = [...new Set([
        ...(umbenannt && !/^refus/i.test(String(umbenannt)) ? [umbenannt] : []),
        ...(signes.parSchreiber.get(k) || []),
        ...(signes.parSchreiber.get(String(k).split(".").pop()) || []),
      ])].sort();
      return [k, {
        gestes: v.sort().slice(0, 8), gestesCompte: v.length,
        ...(signiert.length ? { nomSigne: signiert } : {}),
        ...(acte ? { acteSigne: {
          ...(acte.citeSous ? { citeSousSonAncienNom: acte.nom } : {}),
          schreiber: acte.schreiber,
          ...(acte.datei ? { ecrivainEn: acte.datei + ":" + acte.zeile } : {}),
          ...(acte.fait ? { faitSigne: acte.fait } : {}),
        } } : {}),
        ...(parEcrivainSigne ? { resoluParSonEcrivainSigne: parEcrivainSigne } : {}),
        ...(liensDuFaitSigne.length ? { liensDuFaitSigne } : {}),
        ...(umbenannt && /^refus/i.test(String(umbenannt)) ? { nomRefuse: String(umbenannt) } : {}),
        ...(fakten.length ? { ecritHorsPorte: fakten, orte: [...new Set([...horsPorte.flatMap((e) => e.orte.filter(passt).map((o) => o.datei + ":" + o.zeile)), ...innen.map((b) => b.datei + ":" + b.von)])].sort().slice(0, 4) } : {}),
        ...(liens.length ? { liensDuMemeFait: liens } : {}),
        ...(auf && auf.bereiche.length ? { definiEn: auf.bereiche.map((b) => b.datei + ":" + b.von) } : {}),
        ...(auf && auf.porten.length ? { appellePortes: auf.porten } : {}),
        ...(auf && auf.rpc.length ? { appelleRpc: auf.rpc } : {}),
        ...(auf && auf.serverFunktion ? { fonctionServeur: auf.serverFunktion } : {}),
        ...(auf && auf.sqlFunktion ? { fonctionSql: auf.sqlFunktion } : {}),
        ...(auf && auf.durch ? { parCeQuElleAppelle: auf.durch } : {}),
        ...(indirekt.length ? { liensParCeQuElleAppelle: indirekt } : {}),
        motif: parEcrivainSigne
          ? "le nom cité est un nom d'acte signé par la coordination, qu'aucun symbole du code ne porte : il est résolu par l'écrivain que le registre signé lui donne (" + parEcrivainSigne + "), et les liens nommés sont ceux de ce que cet écrivain touche"
          : fakten.length
          ? (liens.length
            ? "le nom cité n'est pas une porte du Gate Sweep : il écrit hors de toute porte, mais une vraie porte écrit le même fait ailleurs, d'où les liens nommés"
            : "le nom cité n'est pas une porte du Gate Sweep : il écrit hors de toute porte, et aucune porte n'écrit ce fait, donc aucun lien n'existe et aucun des onze contrôles ne couvre ce geste")
          : indirekt.length
            ? "le nom cité n'est pas une porte mais une fonction, un setter d'écran ou une fonction serveur, résolue dans le code : les liens nommés sont ceux des portes et des faits qu'elle touche"
            : auf && auf.bereiche.length
              ? "le nom cité est résolu dans le code, mais ce qu'il touche n'ouvre aucun lien entre modules"
              : auf && auf.sqlFunktion
                ? "le nom cité est une fonction SQL, définie en migration mais qu'aucun appel de src/ ne porte : le geste doit citer la porte qui en est le miroir, ou l'app ne joue pas ce chemin"
                : auf && auf.serverFunktion
                ? "le nom cité est une fonction serveur Deno (" + auf.serverFunktion + ") : elle agit hors du navigateur, aucun lien du registre ne la porte"
                : acte
                  ? "le nom cité est un nom d'acte signé par la coordination, qu'aucun symbole du code ne porte, et son écrivain n'est pas nommé par le registre signé (" + (acte.schreiber === null ? "colonne schreiber vide" : "écrivain « " + acte.schreiber + " » non résolu dans le code") + ") : le geste se joue, mais le relevé ne peut pas dire quel fait il écrit"
                  : "le nom cité n'existe ni comme porte d'écriture ni comme porte de lecture, et le code ne porte aucune définition unique de ce nom : à reprendre par le lot qui a converti ce geste",
      }];
    })),
    ancresIntrouvables: Object.fromEntries([...unbekannteAnker].sort((a, b) => cmp(a[0], b[0])).map(([k, v]) => [k, v.sort()])),
    ancresPRESUMEESParGabarit: Object.fromEntries([...presumeParGabarit].sort((a, b) => cmp(a[0], b[0]))
      .map(([k, v]) => [k, { PRESUME_parGabarit: v.gabarit, gestes: v.gestes.sort() }])),
  };
  // le compteur, attaché par le PRODUCTEUR et une fois l'objet entièrement
  // construit : c'est la seule place qui soit à la fois dans `planBerechnen`
  // (clause ⑨) et après tous les appels qu'il compte (témoin ⑫).
  plan.quellen.ancrageParNomCite = ancrageParNomCiteMesure();
  return plan;
}

/** Une lecture qui n'a lieu qu'au chargement d'un module. */
export const auChargementDeModule = (lecteurs) => lecteurs.length > 0 && lecteurs.every((x) => x.unite === "<module>");

/** L'empreinte du relevé lui-même : les douze premiers signes du sha256 de
 *  `scripts/v10/lauf4/liens.mjs`. Elle est écrite dans la table pour qu'on
 *  sache, en la relisant, quelle version du relevé l'a faite. */
export function releveEmpreinte(racine = RACINE) {
  try {
    return createHash("sha256").update(readFileSync(join(racine, "scripts", "v10", "lauf4", "liens.mjs"))).digest("hex").slice(0, 12);
  } catch { return null; }
}

/** L'écart entre la table de jeu écrite et celle que le code d'aujourd'hui
 *  donne. Deux usages : le contrôle `--plan --controle`, qui ne rend qu'un
 *  chiffre et n'écrit rien, et le banc ⑨, qui exige l'identité quand c'est le
 *  même Drehbuch et la seule cohérence sinon. Un fichier fabriqué est fonction
 *  de l'arbre entier : il peut donc venir d'une autre course de la chaîne que
 *  celle de la branche où on le lit, et la différence se mesure au lieu de se
 *  deviner. */
export function planEcart(ecrite, neuve) {
  const sansZeit = (x) => JSON.stringify({ ...x, erzeugtAm: null });
  const memeDrehbuch = JSON.stringify(ecrite.quellen && ecrite.quellen.drehbuch) === JSON.stringify(neuve.quellen && neuve.quellen.drehbuch);
  const gestenVon = (p) => new Set(Object.values(p.parJour || {}).flatMap((j) => (j.gesten || []).map((g) => g.id)));
  const a = gestenVon(ecrite), b = gestenVon(neuve);
  const disparus = [...a].filter((x) => !b.has(x)).sort();
  const nouveaux = [...b].filter((x) => !a.has(x)).sort();
  // les champs du premier étage qui diffèrent, avec leur taille des deux
  // côtés : un vert qui ne dit pas ce qu'il a excusé devient un vert qu'on
  // cite plus tard comme une identité (condition de la coordination, 13.10)
  const champsEnEcart = [];
  for (const k of new Set([...Object.keys(ecrite), ...Object.keys(neuve)])) {
    if (k === "erzeugtAm") continue;
    const x = JSON.stringify(ecrite[k]), y = JSON.stringify(neuve[k]);
    if (x !== y) champsEnEcart.push({ clef: k, octetsTablePosee: (x || "").length, octetsRecalcul: (y || "").length });
  }
  champsEnEcart.sort((a, b) => (a.clef < b.clef ? -1 : a.clef > b.clef ? 1 : 0));
  // les chiffres qui bougent, nommés un par un : « en retard » sans dire en
  // quoi ne guide aucune reprise
  const champs = [];
  for (const k of new Set([...Object.keys(ecrite.summe || {}), ...Object.keys(neuve.summe || {})])) {
    const x = (ecrite.summe || {})[k], y = (neuve.summe || {})[k];
    if (JSON.stringify(x) !== JSON.stringify(y)) champs.push(k + " " + JSON.stringify(x) + " vers " + JSON.stringify(y));
  }
  // l'empreinte du relevé qui a écrit la table, quand elle la porte : elle
  // sépare « l'arbre a bougé » de « le relevé s'est corrigé depuis »
  const empreinteEcrite = ((ecrite.quellen || {}).releve || {}).empreinte || null;
  const empreinteAujourdhui = ((neuve.quellen || {}).releve || {}).empreinte || null;
  return {
    identique: sansZeit(ecrite) === sansZeit(neuve),
    memeDrehbuch,
    memeReleve: empreinteEcrite !== null && empreinteEcrite === empreinteAujourdhui,
    releveInconnu: empreinteEcrite === null,
    releveEcrit: empreinteEcrite,
    releveAujourdhui: empreinteAujourdhui,
    drehbuchEcrit: (ecrite.quellen || {}).drehbuch || null,
    drehbuchAujourdhui: (neuve.quellen || {}).drehbuch || null,
    gestesDisparus: disparus.length,
    gestesNouveaux: nouveaux.length,
    exemplesDisparus: disparus.slice(0, 5),
    exemplesNouveaux: nouveaux.slice(0, 5),
    champsDifferents: champs.sort(),
    champsEnEcart,
    champsEnEcartTexte: champsEnEcart.map((c) => c.clef + " (" + c.octetsTablePosee + " octets posés contre " + c.octetsRecalcul + ")").join(" ; "),
    liensEcrits: (ecrite.summe || {}).liens ?? null,
    liensAujourdhui: (neuve.summe || {}).liens ?? null,
  };
}


// ------------------------------------------------------------
//  17. LA CARTE { PORTE → TABLE OU FONCTION SERVEUR }.
//     Demande de la coordination du 12.10 : K4 mécanise la famille « basis »
//     et doit savoir, pour chacune des portes d'écriture, ce qu'elle touche
//     côté serveur. Le relevé des liens le sait déjà, porte par porte et avec
//     la ligne : on l'extrait tel quel, sans nouvelle mesure.
//     Trois cas sont nommés plutôt que lissés : plusieurs tables, un rpc
//     composite (sa table n'est atteinte que par un trigger, ou il en écrit
//     plusieurs), et l'écriture KV seule (aucune table, aucun rpc).
// ------------------------------------------------------------

export const TABLES_REL = "docs/AUTOPILOT/VT2609/LAUF-4/PORTES-TABLES-LAUF-4.json";

/** Les tables de SERVICE : la cloche et le journal, que presque toute porte
 *  touche. Elles ne disent pas ce que la porte fait, et les mêler au métier
 *  ferait croire que 270 portes écrivent en base. */
export const DIENST_TABELLEN = /^(notifications|push_subscriptions|event_log|event_idempotenz)$/;

export function tablesKarte(erg, server) {
  const portes = {};
  const parTable = {};
  const ambigues = [];
  for (const t of erg.tore.filter((x) => x.schreibend)) {
    const fakten = erg.R.torFakten(t.porte);
    const direkt = new Set(), parRpc = new Map(), trigger = new Set(), kv = new Set(), lokal = new Set(), rpcOhne = new Set(), offenOrte = new Set(), belege = new Map();
    for (const f of fakten) {
      const [art, ...r] = f.fakt.split(":");
      const wert = r.join(":");
      // LA PREUVE PAR LIGNE : le fichier et la ligne qui touchent vraiment, jamais une
      // déduction du nom. Pour un rpc, l'appel ET la migration qui définit la fonction.
      const beleg = f.stelle ? f.stelle.datei + ":" + f.stelle.zeile : null;
      if (beleg) {
        const cle = f.fakt;
        if (!belege.has(cle)) belege.set(cle, { ecrit: beleg, ...(f.via && f.via.length ? { par: f.via.map((v) => (v.porte || v.funktion) + "@" + v.datei + ":" + v.zeile) } : {}) });
      }
      if (art === "kv") { kv.add(wert); if (wert === "?" && f.stelle) offenOrte.add(f.stelle.datei + ":" + f.stelle.zeile); }
      else if (art === "lokal") lokal.add(wert);
      else if (art === "rpc") rpcOhne.add(wert);
      else if (art === "tabelle") {
        if (f.rpc) { if (!parRpc.has(f.rpc)) parRpc.set(f.rpc, new Set()); parRpc.get(f.rpc).add(wert); if (f.ueberTrigger) trigger.add(wert); }
        else direkt.add(wert);
      }
    }
    // LA CLOCHE ET LE JOURNAL NE SONT PAS L'ACTE. Presque toute porte sonne et
    // trace : sans cette séparation, 270 portes paraîtraient écrire en base alors
    // que leur seule table est `notifications`. `art` juge donc le MÉTIER.
    const dienst = (tb) => DIENST_TABELLEN.test(tb);
    const direktM = [...direkt].filter((x) => !dienst(x)).sort();
    const parRpcM = new Map();
    const dienstTab = new Set([...direkt].filter(dienst));
    const dienstRpc = new Set();
    for (const [fn, tb] of parRpc) {
      const metier = [...tb].filter((x) => !dienst(x)).sort();
      for (const x of tb) if (dienst(x)) dienstTab.add(x);
      if (metier.length) parRpcM.set(fn, new Set(metier)); else dienstRpc.add(fn);
    }
    const triggerM = [...trigger].filter((x) => !dienst(x)).sort();
    // les clefs KV de service : le journal, son archive, la cloche et son statut
    const kvD = [...kv].filter((x) => /^state:(eventlog|notifv2|notifstatus|hinweise)/.test(x)).sort();
    const kvM = [...kv].filter((x) => x !== "?" && !kvD.includes(x)).sort();
    // une clef non résolue qui vit dans le journal ou la cloche n'est pas l'acte de la porte :
    // 466 portes l'héritaient de `logEreignis` (src/lib/verlauf.js), ce qui ne dit rien d'elles
    const offenMetier = [...offenOrte].filter((o) => !/^src\/(?:lib\/verlauf\.js|modules\/notifications\/)/.test(o)).sort();
    const tabellen = [...new Set([...direktM, ...[...parRpcM.values()].flatMap((s) => [...s])])].sort();
    const art = tabellen.length ? (direktM.length && parRpcM.size ? "mixte" : parRpcM.size ? "rpc" : "tabelle")
      : (rpcOhne.size ? "rpc" : kvM.length ? "kv" : lokal.size ? "lokal" : (dienstTab.size || kvD.length) ? "service" : "ecrivainNonTrouve");
    const warum = [];
    if (tabellen.length > 1) warum.push("plusieurs tables");
    if (parRpcM.size > 1) warum.push("plusieurs fonctions serveur");
    for (const [fn, tb] of parRpcM) if (tb.size > 1) warum.push(`rpc composite : ${fn} écrit ${[...tb].sort().join(", ")}`);
    if (triggerM.length) warum.push(`table atteinte seulement par un trigger : ${triggerM.join(", ")}`);
    if (!tabellen.length && !rpcOhne.size && kvM.length) warum.push("écriture KV seule, aucune table ni fonction serveur de métier");
    if (!tabellen.length && !rpcOhne.size && !kvM.length && !lokal.size) warum.push((dienstTab.size || kvD.length) ? "ne touche que la cloche ou le journal" : "écrivain non trouvé : le relevé ne voit aucune écriture dans le corps de la porte ni dans ce qu'elle appelle, ce qui n'est PAS un zéro mesuré mais une absence de source");
    if (offenMetier.length) warum.push("une écriture dont le relevé ne résout pas la clef : " + offenMetier.join(", "));
    const e = {
      modul: t.modul, datei: t.datei, zeile: t.zeile, art,
      ...(direktM.length ? { tablesDirectes: direktM } : {}),
      ...(parRpcM.size ? { tablesParRpc: Object.fromEntries([...parRpcM].sort((a, b) => cmp(a[0], b[0])).map(([fn, tb]) => [fn, [...tb].sort()])) } : {}),
      ...(triggerM.length ? { tablesParTrigger: triggerM } : {}),
      ...(dienstTab.size ? { tablesDeService: [...dienstTab].sort() } : {}),
      ...(dienstRpc.size ? { rpcDeService: [...dienstRpc].sort() } : {}),
      ...(rpcOhne.size ? { rpcSansTable: [...rpcOhne].sort() } : {}),
      ...(kvM.length ? { kv: kvM } : {}),
      ...(kvD.length ? { kvDeService: kvD } : {}),
      ...(offenMetier.length ? { kvNonResolu: offenMetier } : {}),
      ...(lokal.size ? { navigateur: [...lokal].sort() } : {}),
      ...(warum.length ? { ambigu: warum } : {}),
      // la preuve, fait par fait : où l'écriture a lieu, par quel chemin, et pour un
      // rpc la migration qui définit la fonction serveur
      preuves: Object.fromEntries([...belege].sort((a, b) => cmp(a[0], b[0])).map(([fakt, b]) => {
        const fn = [...parRpc.keys(), ...parRpcM.keys()].find((x) => (parRpc.get(x) || new Set()).has(fakt.replace(/^tabelle:/, "")));
        const def = fn && (server.funktionen || []).find((x) => x.name === fn && !x.entfernt);
        return [fakt, { ...b, ...(def ? { fonctionServeur: fn, definieEn: def.datei + ":" + def.zeile } : {}) }];
      })),
    };
    portes[t.porte] = e;
    if (warum.length) ambigues.push({ porte: t.porte, art, ambigu: warum });
    for (const tb of tabellen) { parTable[tb] = parTable[tb] || []; parTable[tb].push(t.porte); }
  }
  for (const k of Object.keys(parTable)) parTable[k].sort();
  const liste = Object.values(portes);
  return {
    erzeugtAm: new Date().toISOString(),
    quellen: {
      registre: ZIEL_REL, relevé: "scripts/v10/lauf4/liens.mjs (option --tabellen)",
      gateSweep: "src/diagnose/gate-sweep.json, champ schreibend",
      serveur: { migrations: "supabase/migrations/*.sql", fonctions: (server.funktionen || []).length, triggers: (server.trigger || []).length },
      regles: [
        "une table DIRECTE vient d'un from(\"table\") suivi d'insert, update, upsert ou delete dans le corps de la porte ou dans ce qu'elle appelle",
        "une table PAR RPC vient des migrations : ce que la fonction serveur écrit, en suivant ses appels et ses triggers ; c'est une borne haute statique, les branches et les clauses when ne sont pas évaluées",
        "une table marquée parTrigger n'est atteinte que par un trigger de la table que le rpc écrit lui-même",
        "kv nomme les clefs MÉTIER du magasin versionné (sSet) ; kvDeService le journal et la cloche ; navigateur, celles de localStorage ; kvNonResolu donne le fichier et la ligne d'une écriture dont la clef n'est pas résolue, et seulement hors du journal et de la cloche, que 466 portes héritaient sans que cela dise rien d'elles",
        "la cloche et le journal (notifications, push_subscriptions, event_log, event_idempotenz) sont des tables de SERVICE : presque toute porte les touche, elles sont rendues à part et ne comptent pas dans art",
        "art vaut tabelle, rpc, mixte, kv, lokal, service ou ecrivainNonTrouve, et juge le MÉTIER ; ambigu nomme le cas plutôt que de le lisser",
        "ecrivainNonTrouve dit qu'aucune écriture n'a été VUE : c'est une absence de source, jamais un zéro mesuré",
        "preuves donne, fait par fait, le fichier et la ligne de l'écriture, le chemin suivi (par) et, pour une fonction serveur, la migration qui la définit : rien n'est déduit d'un nom",
      ],
    },
    summe: {
      portesEcriture: liste.length,
      parArt: Object.fromEntries(["tabelle", "rpc", "mixte", "kv", "lokal", "service", "ecrivainNonTrouve"].map((a) => [a, liste.filter((x) => x.art === a).length])),
      avecTable: liste.filter((x) => x.tablesDirectes || x.tablesParRpc).length,
      tables: Object.keys(parTable).length,
      ambigues: ambigues.length,
    },
    portes: Object.fromEntries(Object.keys(portes).sort().map((k) => [k, portes[k]])),
    parTable: Object.fromEntries(Object.keys(parTable).sort().map((k) => [k, parTable[k]])),
    ambigues: ambigues.sort((a, b) => cmp(a.porte, b.porte)),
  };
}


// ------------------------------------------------------------
//  18. LES ANCRES QUE CHAQUE VUE PORTE VRAIMENT.
//     Mesuré le 12.10 au soir : 7 463 des 13 516 lectures du Drehbuch citent
//     une ancre que le code ne porte pas (780 ancres distinctes), et la
//     correspondance mécanique par les mots n'en sauve que 57. Une recette
//     d'écran ne trouvera donc pas son élément, et le geste n'est pas jouable
//     (clause 546 : le code fait foi).
//     Ce que les lots peuvent faire, eux, c'est citer une ancre qui existe
//     DANS LA VUE que le geste ouvre. On leur donne donc la liste, vue par
//     vue, avec le fichier et la ligne, puis pour chaque ancre introuvable
//     les candidates de sa propre vue, triées par proximité de mots.
// ------------------------------------------------------------

export const ANCRES_REL = "docs/AUTOPILOT/VT2609/LAUF-4/ANCRES-PAR-VUE-LAUF-4.json";

const mots = (a) => String(a).toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length >= 3);

export function ancresParVue(racine, karte) {
  const q = quelleLesen(racine);
  const parVue = new Map();
  const orte = new Map();
  for (const [rel, d] of q) {
    if (!/\.jsx$/.test(rel)) continue;
    for (let i = 0; i < d.zeilen.length; i++)
      for (const nom of ankerAufZeile(d.zeilen[i])) {
        if (!orte.has(nom)) orte.set(nom, { datei: rel, zeile: i + 1 });
        for (const v of karte.ansichtenVon(rel, i + 1)) {
          if (!parVue.has(v)) parVue.set(v, new Set());
          parVue.get(v).add(nom);
        }
      }
  }
  return { parVue, orte };
}

export function ancresKarte(racine, karte, plan) {
  const { parVue, orte } = ancresParVue(racine, karte);
  const introuvables = {};
  const drehbuch = drehbuchLesen(racine);
  const citees = new Map();        // ancre → Map(vue → [gestes])
  const presumeGab = new Map();    // citation → { gabarit, gestes }
  for (const t of drehbuch) for (const g of t.gesten || []) for (const l of g.lesen || []) {
    if (!l || !l.anker || orte.has(l.anker)) continue;
    // même règle qu'au plan : l'égalité, et le gabarit seulement comme
    // PRÉSOMPTION nommée (voir `gabaritQuiCouvre`)
    const gab = gabaritQuiCouvre(orte.keys(), l.anker);
    if (gab) {
      if (!presumeGab.has(l.anker)) presumeGab.set(l.anker, { gabarit: gab, gestes: [] });
      const pg = presumeGab.get(l.anker);
      if (pg.gestes.length < 4) pg.gestes.push(g.id);
      continue;
    }
    if (!citees.has(l.anker)) citees.set(l.anker, new Map());
    const vue = l.schirm || "<sans vue>";
    if (!citees.get(l.anker).has(vue)) citees.get(l.anker).set(vue, []);
    const liste = citees.get(l.anker).get(vue);
    if (liste.length < 4) liste.push(g.id);
  }
  for (const [anker, parV] of [...citees].sort((a, b) => cmp(a[0], b[0]))) {
    const w = mots(anker);
    const vues = {};
    for (const [vue, gestes] of [...parV].sort((a, b) => cmp(a[0], b[0]))) {
      // les ancres de CETTE vue, les plus proches d'abord ; la vue d'un geste est
      // souvent une vue de l'app (`fuel`, `monat`), parfois un écran P5 ou une phrase
      const dieser = parVue.get(vue) || new Set();
      const note = (a) => { const m = mots(a); return w.filter((x) => m.some((y) => y.includes(x) || x.includes(y))).length; };
      const kandidaten = [...dieser].map((a) => ({ anker: a, note: note(a) })).filter((x) => x.note > 0)
        .sort((a, b) => b.note - a.note || cmp(a.anker, b.anker)).slice(0, 8)
        .map((x) => ({ anker: x.anker, ...orte.get(x.anker) }));
      vues[vue] = {
        gestes, ancresDeLaVue: dieser.size,
        ...(kandidaten.length ? { candidates: kandidaten } : {}),
        ...(dieser.size ? {} : { motif: "cette vue n'est pas une vue de l'app ni un écran P5 que la carte connaît : le geste nomme un chemin de menu ou une phrase" }),
      };
    }
    introuvables[anker] = vues;
  }
  const liste = Object.values(introuvables);
  return {
    erzeugtAm: new Date().toISOString(),
    quellen: {
      relevé: "scripts/v10/lauf4/liens.mjs (option --ancres)",
      code: "les data-anker des .jsx de src/, avec leur fichier et leur ligne",
      vues: "la carte des écrans du relevé : l'aiguillage de Dispo, les onglets du Mitarbeiter, DISPO_ALLOW",
      drehbuch: DREHBUCH_REL,
      regles: [
        "une ancre est portée par une vue quand la ligne qui l'écrit est atteinte par cette vue",
        "une ancre citée par un geste et absente du code est introuvable ; un préfixe de gabarit ou une abréviation de recette ne compte pas comme absente",
        "les candidates sont les ancres de la VUE que le geste ouvre, triées par le nombre de mots communs ; c'est une proposition à valider, jamais un remplacement d'office",
        "rien n'est écrit dans les fichiers d'un autre lot : cette carte se lit",
      ],
    },
    summe: {
      ancresDansLeCode: orte.size,
      vues: parVue.size,
      ancresIntrouvables: liste.length,
      ancresPRESUMEESParGabarit: presumeGab.size,
      avecCandidate: liste.filter((v) => Object.values(v).some((x) => x.candidates)).length,
      sansCandidate: liste.filter((v) => !Object.values(v).some((x) => x.candidates)).length,
      lecturesConcernees: [...citees.values()].reduce((n, m) => n + [...m.values()].reduce((k, l) => k + l.length, 0), 0),
      ...(plan ? { lecturesTotales: plan.summe.lectures } : {}),
    },
    parVue: Object.fromEntries([...parVue].sort((a, b) => cmp(a[0], b[0]))
      .map(([v, s]) => [v, [...s].sort().map((a) => ({ anker: a, ...orte.get(a) }))])),
    introuvables,
  };
}

// La ligne de commande, en tout dernier : tout le module (prototypes compris) est chargé.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main(process.argv.slice(2));
