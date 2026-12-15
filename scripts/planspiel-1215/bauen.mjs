// Assemble la page publiable de la Stadt 3D : CSS et JS du dépôt en ligne ; three.js reste chargé depuis jsDelivr (version fixe 0.128.0).
// Usage : node scripts/planspiel-1215/bauen.mjs [dossierSortie] [couches…]   (défaut : veroeffentlicht, toutes les couches stadt/schicht-*.js)
import fs from "node:fs"; import path from "node:path";
const D = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../../docs/planspiel-1215");
const r = (f) => fs.readFileSync(path.join(D, f), "utf8");
const aus = path.resolve(D, process.argv[2] || "veroeffentlicht");
const alle = fs.readdirSync(path.join(D, "stadt")).filter((f) => /^schicht-.*\.js$/.test(f)).sort();
const schichten = process.argv.length > 3 ? process.argv.slice(3) : alle;
let h = r("index.html");
h = h.replace('<link rel="stylesheet" href="zwilling.css">', `<style>\n${r("zwilling.css")}</style>`)
 .replace('<link rel="stylesheet" href="stadt/stadt.css">', `<style>\n${r("stadt/stadt.css")}</style>`)
 .replace('<script src="adapter.js"></script>', `<script>\n${r("adapter.js")}</script>`)
 .replace('<script src="stadt/kern.js"></script>', `<script>\n${r("stadt/kern.js")}</script>`)
 .replace('<!--SCHICHTEN-->', schichten.map((f) => `<script>\n${r("stadt/" + f)}</script>`).join("\n"))
 .replace('<script src="stadt/seite.js"></script>', `<script>\n${r("stadt/seite.js")}</script>`);
fs.mkdirSync(aus, { recursive: true });
fs.writeFileSync(path.join(aus, "index.html"), h);
// registre : base + fragments des couches (stadt/motor-*.json)
const reg = JSON.parse(r("element-motor.json"));
for (const f of fs.readdirSync(path.join(D, "stadt")).filter((f) => /^motor-.*\.json$/.test(f))) Object.assign(reg.elemente, JSON.parse(r("stadt/" + f)).elemente || {});
fs.writeFileSync(path.join(aus, "element-motor.json"), JSON.stringify(reg));
for (const f of ["daten.json", "stadt.json", "zahlen-register.json", "katalog-1213.json"]) fs.copyFileSync(path.join(D, f), path.join(aus, f));
console.log("ok", path.relative(D, aus), h.length, "Schichten:", schichten.join(", ") || "keine", "· Register:", Object.keys(reg.elemente).length);
