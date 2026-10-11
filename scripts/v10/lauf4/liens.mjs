// ============================================================
//  LAUF 4 · LES LIENS ENTRE MODULES (lot K1, Wortlaut 539 à 546).
//
//  Concept : docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-4-2026-10-11.md, §3 bis,
//  point 1. Un lien est un fait écrit par une porte d'écriture dans un module
//  et lu par un autre module. Ce relevé le tire du CODE D'AUJOURD'HUI, et de
//  lui seul (clause 546 : « les test passé ne doivent pas trop influencer
//  puisque le code a tellement évolué ») :
//
//    1. pour chacune des 502 portes d'écriture du Gate Sweep, ce qu'elle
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
import { readFileSync, readdirSync, statSync, existsSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname, posix } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { balayen, modulVon } from "../gardes/gate-sweep.mjs";
import { nacktAlle } from "../gardes/g8-bildschirm-je-tuer.mjs";

export const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
export const ZIEL_REL = "docs/AUTOPILOT/VT2609/LAUF-4/LIENS-LAUF-4.json";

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
export function quelleLesen(racine = RACINE) {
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
  if (/^kv:state:eventlog/.test(fakt)) return "journal";
  if (/^kv:state:(notifv2|notifstatus|hinweise)$/.test(fakt) || /^tabelle:(notifications|push_subscriptions)$/.test(fakt)) return "cloche";
  return "metier";
}

/** Les fichiers d'outillage : sauvegarde, démo, remise à zéro, semis. Ils lisent
 *  et réécrivent tout ; ils ne sont pas un lecteur métier d'un fait. */
export const SYSTEM_DATEI = /^src\/(?:lib\/backup\.js|lib\/demo\/|lib\/demoData\.js|lib\/demoWelt[^/]*\.js|lib\/saat[^/]*\.js|modules\/demo\/|modules\/tutorial\/|lib\/dev-harnisch\.js)/;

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
        for (const tab of t.schreibt) raus.push({ fakt: "tabelle:" + tab, rpc: name });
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
    for (const m of d.zeilen[i].matchAll(/queryKey\s*:\s*\[\s*["']([\w-]+)["']/g)) {
      if (!this.queryKeySites.has(m[1])) this.queryKeySites.set(m[1], []);
      this.queryKeySites.get(m[1]).push({ datei: rel, zeile: i + 1 });
    }
  }
};

/** Tous les lecteurs d'un fait, tous modules confondus (le filtre du module
 *  écrivain vient après). Rend Array<{ datei, zeile, einheit, weg, via[] }>. */
Relevé.prototype.leserVon = function (fakt) {
  if (!this.queryKeySites) this.queryKeysIndex();
  const raus = [];
  const gesehen = new Set();
  const stapel = this.lesesitesVon(fakt).map((s) => ({ ...s, via: [], tiefe: 0 }));
  while (stapel.length) {
    const s = stapel.shift();
    const e = this.karte.einheitAn(s.datei, s.zeile);
    const einheit = e ? (e.objekt && e.methode ? e.objekt + "." + e.methode : e.name) : "<module>";
    const schluessel = s.datei + ":" + s.zeile;
    if (gesehen.has(schluessel)) continue;
    gesehen.add(schluessel);
    raus.push({ datei: s.datei, zeile: s.zeile, einheit, weg: s.weg, via: s.via, ...(s.rpc ? { rpc: s.rpc } : {}), ...(s.kanal ? { kanal: s.kanal } : {}) });
    if (s.tiefe >= 3 || /\.jsx$/.test(s.datei)) continue;
    // qui appelle cet endroit ?
    const ziele = [];
    const portes = [...(this.korpusAn.get(schluessel) || [])].filter((p) => !this.torNamen.get(p).schreibend);
    const imSchreibTor = [...(this.korpusAn.get(schluessel) || [])].some((p) => this.torNamen.get(p).schreibend);
    for (const p of portes) ziele.push({ datei: this.torNamen.get(p).datei, name: p, via: p });
    if (!portes.length && !imSchreibTor && e && e.name && e.name !== "<module>") ziele.push({ datei: s.datei, name: e.name, via: s.datei + "#" + e.name });
    for (const z of ziele) {
      for (const r of this.karte.referenzenAuf(z.datei, z.name)) {
        if (r.datei === s.datei && r.zeile >= (e ? e.von : 0) && r.zeile <= (e ? e.bis : 0)) continue;   // l'appel de soi-même
        stapel.push({ datei: r.datei, zeile: r.zeile, weg: "aufruf", via: [...s.via, z.via], tiefe: s.tiefe + 1 });
      }
    }
  }
  return raus.sort((a, b) => (a.datei + ":" + String(a.zeile).padStart(6, "0") < b.datei + ":" + String(b.zeile).padStart(6, "0") ? -1 : 1));
};
