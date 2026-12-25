// A.u-prep1 (11.11.2026) — socle des bancs des patchs PATCHS-APPJSX : ils EXÉCUTENT les vraies
// lignes de src/legacy/App.jsx (trouvées par leur contenu, jamais par leur numéro). Même méthode que le
// Lot C (src/__tests__/lot-c-app-1111/_app.js). UPREP1_APP=<fichier> : juger une autre App.jsx (copie corrigée hors dépôt).
import { readFileSync } from "node:fs";
import { quelle } from "../_quelle.js";
import process from "node:process";

const pfad = process.env.UPREP1_APP || new URL("../../legacy/App.jsx", import.meta.url);
export const APP = (process.env.UPREP1_APP ? readFileSync(pfad, "utf8") : quelle()).split("\n");   // T36 : App.jsx + écrans sortis (src/__tests__/_quelle.js)

/** L'index (0-basé) de l'UNIQUE ligne qui contient `stueck`. */
export function zeileNr(stueck, ab = 0) {
  const treffer = [];
  for (let i = ab; i < APP.length; i++) if (APP[i].includes(stueck)) treffer.push(i);
  if (treffer.length !== 1) throw new Error(`« ${stueck} » : ${treffer.length} lignes dans App.jsx (attendu : 1)`);
  return treffer[0];
}
export const zeile = (stueck) => APP[zeileNr(stueck)];
/** Les lignes de celle qui contient `von` à celle qui contient `bis` (la première après), jointes. */
export function block(von, bis) {
  const a = zeileNr(von);
  let b = a;
  while (b < APP.length && !APP[b].includes(bis)) b++;
  if (b >= APP.length) throw new Error(`« ${bis} » introuvable après « ${von} »`);
  return APP.slice(a, b + 1).join("\n");
}
/** Un morceau de code d'App.jsx exécuté avec les noms donnés. */
export function ausfuehren(code, namen) {
  // eslint-disable-next-line no-new-func
  return new Function(...Object.keys(namen), code)(...Object.values(namen));
}
/** Un `setState` de banc : garde la valeur, joue les fonctions de mise à jour. */
export function zustand(start) {
  const z = { wert: start, rufe: [] };
  z.setzen = (x) => { z.rufe.push(x); z.wert = typeof x === "function" ? x(z.wert) : x; };
  return z;
}

// ---------- JSX : un élément d'App.jsx, extrait par son contenu, exécuté tel quel ----------
/** Le texte de l'élément JSX qui commence par `<Name` à partir de (ligne, colonne) : jusqu'à son `/>`
 *  ou à la fin de sa balise ouvrante `>` (`nurKopf`), accolades et chaînes respectées. */
export function jsxElementAb(zeilenIndex, spalte, { nurKopf = false } = {}) {
  const text = APP.slice(zeilenIndex, zeilenIndex + 80).join("\n").slice(spalte);
  let tiefe = 0, zeichen = null;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (zeichen) { if (c === "\\") i++; else if (c === zeichen) zeichen = null; continue; }
    if (tiefe > 0 && c === "/" && text[i + 1] === "/") { while (i < text.length && text[i] !== "\n") i++; continue; }   // commentaire de ligne dans du code
    if (tiefe > 0 && c === "/" && text[i + 1] === "*") { i = text.indexOf("*/", i) + 1; continue; }
    if (c === '"' || c === "'" || c === "`") { zeichen = c; continue; }
    if (c === "{") tiefe++;
    else if (c === "}") tiefe--;
    else if (tiefe === 0 && c === "/" && text[i + 1] === ">") return text.slice(0, i + 2);
    else if (tiefe === 0 && c === ">" && text[i - 1] !== "=" && nurKopf) return text.slice(0, i) + "/>";
  }
  throw new Error("élément JSX sans fin");
}
/** L'UNIQUE élément `<Name …>` d'App.jsx dont le texte contient `merkmal`. */
export function jsxElement(name, merkmal, opt) {
  const treffer = [];
  for (let i = 0; i < APP.length; i++) {
    let s = -1;
    while ((s = APP[i].indexOf("<" + name, s + 1)) >= 0) {
      const nach = APP[i][s + name.length + 1];
      if (nach && /[A-Za-z0-9_.]/.test(nach)) continue;
      let el; try { el = jsxElementAb(i, s, opt); } catch { continue; }
      if (el.includes(merkmal)) treffer.push(el);
    }
  }
  if (treffer.length !== 1) throw new Error(`<${name}> avec « ${merkmal} » : ${treffer.length} éléments dans App.jsx (attendu : 1)`);
  return treffer[0];
}
/** Un nom que le banc ne fournit pas : appelable, indexable, sans effet. */
export function stumm() {
  const f = function () { return p; };
  const p = new Proxy(f, { get: (_t, k) => (k === Symbol.toPrimitive ? () => "" : k === "then" ? undefined : p), apply: () => p, has: () => true });
  return p;
}
/** Exécute une expression JSX d'App.jsx : rend { typ, props, kinder }. Les noms absents de `namen` sont muets. */
export async function jsxAusfuehren(jsx, namen = {}) {
  const { transformWithOxc } = await import("vite");
  const r = await transformWithOxc(`__r=(${jsx});`, "stueck.jsx", { jsx: { runtime: "classic", pragma: "__h", pragmaFrag: "__F" } });
  const h = (typ, props, ...kinder) => ({ typ, key: props?.key ?? null, props: props || {}, kinder });   // `key` à la racine, comme React
  const eigen = { ...namen, __h: h, __F: "fragment", __r: undefined };
  const leise = stumm();
  const welt = new Proxy(eigen, { has: () => true, get: (t, k) => (k === Symbol.unscopables ? undefined : k in t ? t[k] : k in globalThis ? globalThis[k] : leise), set: (t, k, v) => { t[k] = v; return true; } });
  // eslint-disable-next-line no-new-func
  new Function("__welt", `with(__welt){${r.code}}`)(welt);
  return eigen.__r;
}

/** Le texte équilibré `{…}` / `(…)` / `` `…` `` qui commence à `ab` dans `text` (chaînes et commentaires respectés). */
export function klammerAb(text, ab) {
  const auf = text[ab], zu = { "{": "}", "(": ")", "[": "]" }[auf];
  if (auf === "`") {   // gabarit : les `${…}` peuvent porter d'autres gabarits
    let i = ab + 1;
    while (i < text.length && text[i] !== "`") {
      if (text[i] === "\\") i += 2;
      else if (text[i] === "$" && text[i + 1] === "{") i += 1 + klammerAb(text, i + 1).length;
      else i++;
    }
    return text.slice(ab, i + 1);
  }
  let tiefe = 0, zeichen = null;
  for (let i = ab; i < text.length; i++) {
    const c = text[i];
    if (zeichen) { if (c === "\\") i++; else if (c === zeichen) zeichen = null; continue; }
    if (c === "/" && text[i + 1] === "*") { i = text.indexOf("*/", i) + 1; continue; }
    if (c === "/" && text[i + 1] === "/" && (i === 0 || /\s/.test(text[i - 1]))) { while (i < text.length && text[i] !== "\n") i++; continue; }   // commentaire de ligne (ses apostrophes ne sont pas des chaînes)
    if (c === "`") { i += klammerAb(text, i).length - 1; continue; }
    if (c === '"' || c === "'") { zeichen = c; continue; }
    if (c === auf) tiefe++;
    else if (c === zu && --tiefe === 0) return text.slice(ab, i + 1);
  }
  throw new Error("parenthèse sans fin");
}
/** Tous les morceaux équilibrés qui suivent `vor` dans App.jsx (le morceau commence au dernier caractère de `vor`). */
export function stueckeNach(vor, zeilen = 12, nurZeile = () => true) {
  const aus = [];
  for (let i = 0; i < APP.length; i++) {
    if (!nurZeile(APP[i])) continue;
    let s = -1;
    while ((s = APP[i].indexOf(vor, s + 1)) >= 0) aus.push(klammerAb(APP.slice(i, i + zeilen).join("\n"), s + vor.length - 1));
  }
  return aus;
}

// ---------- arbre rendu par jsxAusfuehren : lire le texte, trouver un élément ----------
/** Tout le texte d'un arbre { typ, props, kinder } (les `false`/`null` ne sont pas du texte). */
export function texte(el) {
  if (el == null || el === false || el === true) return "";
  if (Array.isArray(el)) return el.map(texte).join("");
  if (typeof el === "object" && "kinder" in el) return texte(el.kinder);
  return typeof el === "string" || typeof el === "number" ? String(el) : "";
}
/** Tous les éléments de l'arbre que `praedikat` retient. */
export function elemente(el, praedikat, aus = []) {
  if (Array.isArray(el)) el.forEach((x) => elemente(x, praedikat, aus));
  else if (el && typeof el === "object" && "kinder" in el) { if (praedikat(el)) aus.push(el); elemente(el.kinder, praedikat, aus); }
  return aus;
}

/** Comme `ausfuehren`, mais les noms que le banc ne fournit pas sont muets (au lieu de ReferenceError). */
export function ausfuehrenStumm(code, namen = {}) {
  const eigen = { ...namen };
  const leise = stumm();
  const welt = new Proxy(eigen, { has: () => true, get: (t, k) => (k === Symbol.unscopables ? undefined : k in t ? t[k] : k in globalThis ? globalThis[k] : leise), set: (t, k, v) => { t[k] = v; return true; } });
  return new Function("__welt", `with(__welt){return (function(){${code}\n})();}`)(welt);
}
