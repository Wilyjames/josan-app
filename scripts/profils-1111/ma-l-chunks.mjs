#!/usr/bin/env node
// ============================================================
//  PROFILS-1111 · M2.p-ma-l (11.11.2026) — INVENTAIRE DES MORCEAUX DU BUILD (brut / gzip / brotli).
//
//    node scripts/profils-1111/ma-l-chunks.mjs --dist <dist> [--json <fichier>] [--mesures <ma-l-ecrans-*.json>]
//
//  Lit le build de prod local : chaque fichier de /assets (JS, CSS), sa taille brute, gzip (niveau 6) et brotli (9).
//  Avec --mesures (sortie de ma-l-sonde.mjs) : dit pour chaque écran du Mitarbeiter quels morceaux il charge
//  et ce que pèse le chemin « connexion → Plan ». Ne juge pas (seuils : ma-l-seuils.mjs). Aucun réseau.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const DIST = path.resolve(arg("dist", "dist"));
const dateien = [];
const lauf = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) lauf(p); else if (/\.(m?js|css)$/.test(f.name)) dateien.push(p); } };
lauf(DIST);
const ko = (n) => Math.round(n / 1024);
const liste = dateien.map((f) => { const roh = fs.readFileSync(f);
  return { fichier: path.relative(DIST, f), nom: path.basename(f).replace(/-[A-Za-z0-9_-]{8}\.(m?js|css)$/, ".$1"), brut: roh.length, gz: zlib.gzipSync(roh, { level: 6 }).length, br: zlib.brotliCompressSync(roh, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9 } }).length }; })
  .sort((a, b) => b.gz - a.gz);
const js = liste.filter((x) => /js$/.test(x.fichier)); const css = liste.filter((x) => /css$/.test(x.fichier));
const somme = (l, k) => l.reduce((a, x) => a + x[k], 0);
const aus = { sonde: "ma-l-chunks", tete: arg("tete", ""), variante: arg("variante", ""), fichiers_js: js.length, fichiers_css: css.length,
  total_js_ko: { brut: ko(somme(js, "brut")), gz: ko(somme(js, "gz")), br: ko(somme(js, "br")) }, total_css_ko: { brut: ko(somme(css, "brut")), gz: ko(somme(css, "gz")), br: ko(somme(css, "br")) },
  plus_gros: liste.slice(0, 25).map((x) => ({ nom: x.nom, brut_ko: ko(x.brut), gz_ko: ko(x.gz), br_ko: ko(x.br) })) };
if (arg("mesures")) {
  const m = JSON.parse(fs.readFileSync(arg("mesures"), "utf8"));
  const par = new Map(liste.map((x) => [x.fichier, x]));
  aus.par_ecran = {};
  for (const [id, e] of Object.entries(m.ecrans || {})) { const z = e.froid; if (!z || !z.fichiers) continue;
    const f = z.fichiers.map((s) => s.split(" ")[0]).map((k) => par.get(k)).filter(Boolean);
    if (f.length) aus.par_ecran[id] = { n: f.length, brut_ko: ko(somme(f, "brut")), gz_ko: ko(somme(f, "gz")), br_ko: ko(somme(f, "br")), morceaux: f.sort((a, b) => b.gz - a.gz).slice(0, 8).map((x) => `${x.nom} ${ko(x.brut)}/${ko(x.gz)}`) }; }
}
if (arg("json")) { fs.mkdirSync(path.dirname(path.resolve(arg("json"))), { recursive: true }); fs.writeFileSync(arg("json"), JSON.stringify(aus, null, 1) + "\n"); }
console.log(`JS : ${aus.fichiers_js} fichiers, ${aus.total_js_ko.brut} Ko brut, ${aus.total_js_ko.gz} Ko gzip, ${aus.total_js_ko.br} Ko brotli · CSS : ${aus.fichiers_css} fichiers, ${aus.total_css_ko.gz} Ko gzip`);
console.log("brut Ko".padStart(9), "gz Ko".padStart(7), "br Ko".padStart(7), " morceau");
for (const x of aus.plus_gros) console.log(String(x.brut_ko).padStart(9), String(x.gz_ko).padStart(7), String(x.br_ko).padStart(7), " " + x.nom);
for (const [id, e] of Object.entries(aus.par_ecran || {})) console.log(`${id} : ${e.n} fichiers, ${e.brut_ko} Ko brut / ${e.gz_ko} Ko gzip — ${e.morceaux.slice(0, 4).join(", ")}`);
