#!/usr/bin/env node
// ============================================================
//  COUVERTURE 1218 (C24) — croise le manifeste des clés (fiches docs/schalter) avec les bancs.
//  Pour chaque clé concept:/fix:/planspiel:/stammdaten: qui a une fiche :
//   (a) un banc prouve-t-il « AUS = à l'octet » ?  (b) un banc la teste-t-il « AN » ?  (c) si la clé porte un écran, un banc
//   chromium la rend-il ?
//  LECTURE SEULE : aucun fichier écrit, aucun banc lancé. Sortie : le tableau des trous (ou --json / --alle).
//
//  Comment c'est jugé (règles écrites, pas de devinette) :
//   · clé ← la ligne « read_from["<clé>"] » d'une fiche docs/schalter/*.md (sinon la clé entre accents graves du titre) ;
//   · « porteurs » d'une clé ← les fichiers de src/ (hors bancs) qui écrivent la clé en littéral (son schalter.js…) ;
//   · un banc TOUCHE la clé s'il écrit la clé en littéral, ou s'il importe un de ses porteurs (chemin relatif, ou « src/… »
//     dans la scène d'un banc chromium) ;
//   · (a) AUS : un banc qui touche la clé et dit l'octet ou l'identité (« octet », « identique », « à l'octet », « same »,
//     « identisch », « unverändert », « toBe(null) » / « toBeNull() » sous un titre AUS, « AUS ») — marqueurs listés en AUS_MARKEN ;
//   · (b) AN : un banc qui touche la clé et pose "an" (« "an" », « 'an' ») ou dit « AN » (titre ou commentaire du cas) ;
//   · (c) écran : la fiche dit « monté(e) », « Montage », « montiert » ou nomme un `….jsx` ; chromium : un banc qui
//     touche la clé (ou rend un module du même dossier qu'un porteur) et dont le nom contient « chromium » ou « browser »,
//     ou qui importe playwright.
//  Ce qui n'est pas jugé : la QUALITÉ d'un banc ; un banc rouge compte comme présent. Le tableau dit « présent », pas « vert ».
//
//  Usage : node scripts/couverture-1218/cles.mjs [--alle] [--json] [--cles a,b,c] [--doc docs/plan-1217/allumage-pose-m.md]
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const PRAEFIX = /^(concept|fix|planspiel|stammdaten):/;
const SCHL = /^(concept|fix|planspiel|stammdaten):[a-z0-9_]+$/;
export const AUS_MARKEN = /octet|identique|à l'octet|identisch|unverändert|same\b|toBeNull\(\)|toBe\(null\)|\bAUS\b|clé absente|cle absente/;
export const AN_MARKEN = /["']an["']|\bAN\b/;
const ECRAN = /\bmont(?:é|ée|és|ées)\b|\bMontage\b|\bmontiert\b|`[A-Za-z0-9/._-]+\.jsx`/;

function dateien(dir, filter, out = []) {
  let e;
  try { e = fs.readdirSync(dir, { withFileTypes: true }); } catch { return out; }
  for (const d of e) {
    if (d.name === "node_modules" || d.name.startsWith(".")) continue;
    const p = path.join(dir, d.name);
    if (d.isDirectory()) dateien(p, filter, out); else if (filter(p)) out.push(p);
  }
  return out;
}
const rel = (p) => path.relative(RACINE, p).split(path.sep).join("/");
export const istBanc = (r) => /(__tests__\/|\/tests?\/|\.test\.|\.spec\.)/.test(r);

/** Les clés du manifeste : une par fiche (read_from["…"] d'abord, sinon le titre). */
export function manifest(racine = RACINE) {
  const out = new Map();
  for (const p of dateien(path.join(racine, "docs/schalter"), (f) => f.endsWith(".md"))) {
    const t = fs.readFileSync(p, "utf8");
    const kopf = t.split("\n").slice(0, 12).join("\n");
    const m = /read_from\[\s*["']([^"']+)["']\s*\]/.exec(kopf) || /^#[^\n]*?(?<![a-z0-9_:])((?:concept|fix|planspiel|stammdaten):[a-z0-9_]+)/m.exec(kopf);
    if (!m || !SCHL.test(m[1])) continue;
    if (!out.has(m[1])) out.set(m[1], { fiche: path.relative(racine, p).split(path.sep).join("/"), ecran: ECRAN.test(t) });
  }
  return out;
}

// chemins relatifs, et chemins « src/… » (bancs chromium : la scène est un texte regroupé depuis la racine)
const importe = (src) => [...src.matchAll(/(?:import[^"'`]*?from\s*|import\s*\(\s*|require\s*\(\s*)["'](\.[^"']+|src\/[^"']+)["']/g)].map((m) => m[1]);
function resoudre(vonDatei, spez, racine = RACINE) {
  const b = spez.startsWith("src/") ? path.resolve(racine, spez) : path.resolve(path.dirname(vonDatei), spez);
  for (const c of [b, `${b}.js`, `${b}.jsx`, `${b}.mjs`, path.join(b, "index.js"), path.join(b, "index.jsx")]) if (fs.existsSync(c) && fs.statSync(c).isFile()) return c;
  return null;
}

/** Le croisement : pour chaque clé, ses bancs (a), (b), (c). */
export function croiser(racine = RACINE, nurCles = null) {
  const man = manifest(racine);
  const cles = [...man.keys()].filter((k) => !nurCles || nurCles.includes(k)).sort();
  const quellen = dateien(path.join(racine, "src"), (f) => /\.(m?jsx?)$/.test(f));
  const texte = new Map(quellen.map((p) => [p, fs.readFileSync(p, "utf8")]));
  const bancs = quellen.filter((p) => istBanc(rel(p)));
  const sources = quellen.filter((p) => !istBanc(rel(p)));
  const out = [];
  for (const k of cles) {
    const lit = (t) => t.includes(`"${k}"`) || t.includes(`'${k}'`) || t.includes(`\`${k}\``);
    const porteurs = new Set(sources.filter((p) => lit(texte.get(p))));
    const touchent = bancs.filter((p) => { const t = texte.get(p); return lit(t) || importe(t).some((s) => { const r = resoudre(p, s, racine); return r && porteurs.has(r); }); });
    const a = touchent.filter((p) => AUS_MARKEN.test(texte.get(p)));
    const b = touchent.filter((p) => AN_MARKEN.test(texte.get(p)));
    const istChromium = (p) => /chromium|browser/.test(path.basename(p)) || /from\s+["']playwright["']|require\(["']playwright["']\)/.test(texte.get(p));
    // (c) : un banc chromium qui touche la clé, ou qui rend un module du MÊME DOSSIER qu'un porteur (l'écran de la clé, rendu
    // sans passer par la clé) — v2/ansicht/<écran>/schalter.js ↔ v2/ansicht/<écran>/V2….jsx
    const dossiers = new Set([...porteurs].map((p) => path.dirname(p)));
    const c = bancs.filter((p) => istChromium(p) && (touchent.includes(p) || importe(texte.get(p)).some((s) => { const r = resoudre(p, s, racine); return r && dossiers.has(path.dirname(r)); })));
    const ecran = man.get(k).ecran;
    out.push({ cle: k, fiche: man.get(k).fiche, ecran, porteurs: porteurs.size, bancs: touchent.map(rel), aus: a.map(rel), an: b.map(rel), chromium: c.map(rel),
      trous: [!a.length && "a", !b.length && "b", ecran && !c.length && "c"].filter(Boolean) });
  }
  return out;
}

export function clesDuDocument(doc) {
  const t = fs.readFileSync(doc, "utf8");
  return [...new Set([...t.matchAll(/^#{2,3}\s+\d+\.\s+`([^`]+)`/gm)].map((m) => m[1]).filter((k) => SCHL.test(k)))];
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
  let nur = arg("--cles") ? arg("--cles").split(",") : null;
  if (arg("--doc")) nur = clesDuDocument(path.resolve(arg("--doc")));
  const r = croiser(RACINE, nur);
  if (process.argv.includes("--json")) { process.stdout.write(JSON.stringify(r, null, 1) + "\n"); process.exit(0); }
  const zeig = process.argv.includes("--alle") ? r : r.filter((x) => x.trous.length);
  const ja = (l) => (l.length ? `oui (${l.length})` : "**NON**");
  console.log("| Clé | (a) AUS = octet | (b) AN | (c) chromium | bancs | fiche |");
  console.log("|-----|-----------------|--------|--------------|-------|-------|");
  for (const x of zeig) console.log(`| \`${x.cle}\` | ${ja(x.aus)} | ${ja(x.an)} | ${x.ecran ? ja(x.chromium) : "sans écran"} | ${x.bancs.length} | ${x.fiche} |`);
  const t = { a: r.filter((x) => x.trous.includes("a")).length, b: r.filter((x) => x.trous.includes("b")).length, c: r.filter((x) => x.trous.includes("c")).length };
  console.log(`\n${r.length} clés ; trous : (a) ${t.a} · (b) ${t.b} · (c) ${t.c}`);
}
