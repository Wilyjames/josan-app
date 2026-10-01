// Les clés tt("…") des écrans (.jsx, comme le banc i18n.coverage) qui manquent
// au dictionnaire, par langue, avec les fichiers qui les emploient.
// 01.10.2026 · S2 — LE TROISIÈME INSTRUMENT VISAIT ENCORE LE DÉPÔT PRINCIPAL.
//  Le 01.10, les deux instruments de fusion ont été corrigés (971455a1) : ils
//  rendaient « un vert qui parlait d'un autre fichier ». Celui-ci portait le
//  même défaut, et il est pire ici : lancé depuis l'arbre d'un agent, il
//  déclarait VERTES les clés que cet agent venait d'ajouter dans SON
//  dictionnaire, et MANQUANTES celles du dépôt principal. La racine est
//  maintenant l'arbre COURANT, un argument la remplace, et le fichier lu est
//  ANNONCÉ : un instrument qui ne dit pas ce qu'il a mesuré ne mesure rien.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
const R = (process.argv[2] || process.cwd()).replace(/\\/g, "/").replace(/\/$/, "");
const AUTO = resolve(R, "src/i18n.auto.js");
console.log("i18n-fehlt lit " + AUTO + " et les .jsx de " + R + "/src");
const auto = readFileSync(AUTO, "utf8");
const LANG = ["fr", "en", "tr", "pl", "ro"];
const bloc = {};
for (let i = 0; i < LANG.length; i++) {
  const a = auto.indexOf(`\n  "${LANG[i]}": {\n`);
  const b = i + 1 < LANG.length ? auto.indexOf(`\n  "${LANG[i + 1]}": {\n`) : auto.length;
  bloc[LANG[i]] = auto.slice(a, b);
}
const has = (l, k) => bloc[l].includes("\n    " + JSON.stringify(k) + ":");
const dateien = [];
const geh = (d) => { for (const e of readdirSync(d)) { const p = join(d, e); if (statSync(p).isDirectory()) { if (e !== "__tests__" && e !== "node_modules") geh(p); } else if (e.endsWith(".jsx")) dateien.push(p); } };
geh(R + "/src");
const fehlt = new Map();
const RE = [/\btt\(\s*"((?:[^"\\]|\\.)*)"/g, /\btt\(\s*'((?:[^'\\]|\\.)*)'/g];
for (const f of dateien) {
  const s = readFileSync(f, "utf8");
  for (const re of RE) for (const m of s.matchAll(re)) {
    let k;
    try { k = JSON.parse('"' + m[1].replace(/\\'/g, "'").replace(/"/g, '\\"') + '"'); } catch { k = m[1]; }
    if (!/[A-Za-zÀ-ž]/.test(k)) continue;
    const manque = LANG.filter((l) => !has(l, k));
    if (!manque.length) continue;
    if (!fehlt.has(k)) fehlt.set(k, { langues: manque, dateien: new Set() });
    fehlt.get(k).dateien.add(f.replace(R + "/src/", "").replace(/\\/g, "/"));
  }
}
console.log("fichiers .jsx :", dateien.length, "· clés manquantes :", fehlt.size);
for (const [k, v] of fehlt) console.log(JSON.stringify(k), "  [" + v.langues.join(",") + "]  <-", [...v.dateien].join(", "));
