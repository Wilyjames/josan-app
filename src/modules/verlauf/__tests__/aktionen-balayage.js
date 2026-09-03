// 03.09.2026 · K-1676 — LE BALAYAGE DU DÉPÔT, OUTIL DU BANC.
//
// L'écran Verlauf nomme les actions par une TABLE (`aktionen.js`). Une table
// écrite à la main vieillit : le jour où un module émet un code neuf, l'écran
// retombe sur le repli `code.replace(/_/g," ")` — de l'allemand brut, hors
// tt(), pour les cinq autres langues. C'est exactement le défaut constaté.
//
// Ce balayage lit le DÉPÔT et rend la liste des codes réellement émis. Le banc
// s'en sert pour exiger un libellé par code : la table ne peut donc plus
// prendre de retard sans faire rougir le banc.
//
// Il ne suffit pas de chercher `logEreignis(` : neuf repositories passent par
// une enveloppe `spure({aktion})`, et le legacy par `journal("code", …)` /
// `pauseJournal("code", …)` — trois portes, un seul journal.
import fs from "node:fs";
import path from "node:path";

const EMETTEUR_OBJEKT = ["logEreignis", "spure"];   // aktion: "…" dans l'objet
const EMETTEUR_POSITION = ["journal", "pauseJournal"]; // le code en 1er argument

/** Les commentaires portent des mots comme « journal (`grund`) » : on les
 *  retire, sinon le balayage récolte de la prose française. */
function ohneKommentare(src) {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .split("\n").map((l) => l.replace(/(^|[^:"'`\\])\/\/.*$/, "$1")).join("\n");
}

/** La tranche entre la parenthèse ouvrante et sa fermante, chaînes comprises. */
function klammerTranche(src, i) {
  let tiefe = 0, q = null;
  for (let j = i; j < src.length; j++) {
    const c = src[j], p = src[j - 1];
    if (q) { if (c === q && p !== "\\") q = null; continue; }
    if (c === '"' || c === "'" || c === "`") { q = c; continue; }
    if (c === "(") tiefe++;
    else if (c === ")") { tiefe--; if (tiefe === 0) return src.slice(i, j + 1); }
  }
  return src.slice(i);
}

/** Coupe une expression à la virgule (ou l'accolade) de son propre niveau. */
function bisKomma(rest) {
  let tiefe = 0, q = null;
  for (let k = 0; k < rest.length; k++) {
    const c = rest[k], p = rest[k - 1];
    if (q) { if (c === q && p !== "\\") q = null; continue; }
    if (c === '"' || c === "'" || c === "`") { q = c; continue; }
    if ("({[".includes(c)) tiefe++;
    else if (")}]".includes(c)) { if (tiefe === 0) return rest.slice(0, k); tiefe--; }
    else if (c === "," && tiefe === 0) return rest.slice(0, k);
  }
  return rest;
}

export function dateienSammeln(wurzel) {
  const out = [];
  (function lauf(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) { if (e.name === "__tests__" || e.name === "node_modules") continue; lauf(p); }
      else if (/\.(js|jsx)$/.test(e.name) && !/\.test\.(js|jsx)$/.test(e.name)) out.push(p);
    }
  })(wurzel);
  return out;
}

/** { codes: [code exact…], praefixe: [préfixe dynamique…], quelle: Map(code -> [fichier…]) } */
export function aktionenBalayen(wurzel) {
  const codes = new Map(), praefixe = new Map();
  const rel = (f) => path.relative(wurzel, f).split(path.sep).join("/");
  const legen = (bag, wort, f) => {
    if (!bag.has(wort)) bag.set(wort, new Set());
    bag.get(wort).add(rel(f));
  };
  const ernten = (ausdruck, f) => {
    // `x === "voll" ? …` : l'opérande d'un TEST n'est pas un code d'action.
    const netto = ausdruck.replace(/[=!]==?\s*["'`][^"'`]*["'`]/g, " ");
    for (const l of netto.match(/["'`]([^"'`$]+)["'`]/g) || []) {
      const wort = l.slice(1, -1);
      legen(/_$/.test(wort) ? praefixe : codes, wort, f);
    }
    // `export ${art}` : famille dynamique, on garde le préfixe.
    const tm = /^`([^`$]*)\$\{/.exec(netto.trim());
    if (tm) legen(praefixe, tm[1], f);
  };
  for (const f of dateienSammeln(wurzel)) {
    const src = ohneKommentare(fs.readFileSync(f, "utf8"));
    for (const nom of EMETTEUR_OBJEKT) {
      const re = new RegExp("(?<![A-Za-z0-9_$])" + nom + "\\(", "g");
      let m;
      while ((m = re.exec(src))) {
        const korpus = klammerTranche(src, m.index + m[0].length - 1);
        const am = /(?:^|[{,\s])aktion\s*:\s*([\s\S]{0,240})/.exec(korpus);
        if (am) ernten(bisKomma(am[1]), f);
      }
    }
    for (const nom of EMETTEUR_POSITION) {
      const re = new RegExp("(?<![A-Za-z0-9_$.])" + nom + "\\(", "g");
      let m;
      while ((m = re.exec(src))) {
        const korpus = klammerTranche(src, m.index + m[0].length - 1).slice(1);
        ernten(bisKomma(korpus), f);
      }
    }
  }
  return {
    codes: [...codes.keys()].sort(),
    praefixe: [...praefixe.keys()].sort(),
    quelle: new Map([...codes].map(([k, v]) => [k, [...v].sort()])),
  };
}
