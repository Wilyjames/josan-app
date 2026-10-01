// Les clés tt("…") des écrans (.jsx, comme le banc i18n.coverage) qui manquent
// au dictionnaire, par langue, avec les fichiers qui les emploient.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
const R = "C:/Users/wilfr/josan-app";
const auto = readFileSync(R + "/src/i18n.auto.js", "utf8");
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
