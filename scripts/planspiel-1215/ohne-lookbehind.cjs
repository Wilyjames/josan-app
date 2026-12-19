// C2-PATCH-BLOQUANT-M (I43, 19.12.2026) — un motif « maquette ≠ prod » SANS lookbehind, ÉGAL pour `new RegExp(m).test(s)`.
// Safari iOS < 16.4 ne compile pas « (?<! » / « (?<= » : lesen/hilfe/ficheSaeubern.js#verbotenSetzen l'avale (try/catch) et le
// filtre tombe EN SILENCE. Ici, chaque « (?<!X) » DE TÊTE (X littéral, comme app-bauen.mjs#ohneLookbehind) devient un préfixe
// qui CONSOMME les caractères d'avant : « ce qui précède le motif ne finit par aucun X ». Construction : trie des X renversés ;
// à chaque nœud, soit le début du texte (^), soit un caractère hors des fils ([^…]), soit un fils suivi du reste (les X épuisés
// sont exclus). Égal pour .test / .search / .exec non global (une recherche non ancrée essaie toutes les positions) ; la
// correspondance rendue (m[0]) inclut ce préfixe : seul usage ici, .test. Tout autre lookbehind → erreur (rien de deviné).
"use strict";
const SPEZIAL = /[\\^$.*+?()[\]{}|/]/g;
const esc = (c) => c.replace(SPEZIAL, "\\$&");
const escKlasse = (c) => c.replace(/[\\\]^-]/g, "\\$&");

/** Les X des « (?<!X) » de tête, et le reste du motif. */
function zerlegen(muster) {
  const nicht = []; let m = String(muster), x;
  while ((x = /^\(\?<!((?:[^()\\]|\\.)*)\)/.exec(m))) { nicht.push(x[1].replace(/\\(.)/g, "$1")); m = m.slice(x[0].length); }
  if (/\(\?<[=!]/.test(m)) throw new Error(`lookbehind non convertible : ${muster}`);
  for (const n of nicht) if (!n || /[\ud800-\udfff]/.test(n) || /[()[\]{}|*+?^$.]/.test(n)) throw new Error(`lookbehind non littéral : ${muster}`);
  return { nicht, rest: m };
}

/** Le préfixe « aucun des X ne finit juste avant ». `rev` : les X renversés encore possibles à ce nœud. */
function vorsatz(rev) {
  if (rev.some((r) => r === "")) return null;                 // un X fini ici : branche impossible
  const kinder = [...new Set(rev.map((r) => r[0]))].sort();
  const alt = ["^", `[^${kinder.map(escKlasse).join("")}]`];
  for (const c of kinder) { const sub = vorsatz(rev.filter((r) => r[0] === c).map((r) => r.slice(1))); if (sub !== null) alt.push(`${sub}${esc(c)}`); }
  return `(?:${alt.join("|")})`;
}

/** Le motif sans lookbehind (chaîne inchangée s'il n'en a pas). */
function ohneLookbehindMuster(muster) {
  const { nicht, rest } = zerlegen(muster);
  if (!nicht.length) return String(muster);
  return `(?<vor>${vorsatz(nicht.map((n) => [...n].reverse().join("")))})${rest}`;   // C2 19.12 (BESOIN lookbehind-gen 01) : préfixe en groupe NOMMÉ (pas un lookbehind) ; ficheSaeubern le vérifie par lib/vorErsatz.js sans le consommer (« ganz ohne Hebel. » ≠ « gan. »)
}

module.exports = { ohneLookbehindMuster };
