// Assemble la page publiable (CSS et JS en ligne ; daten.json et element-motor.json restent des fichiers lus par fetch).
import fs from "node:fs"; import path from "node:path";
const D = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../../docs/planspiel-1215");
const r = (f) => fs.readFileSync(path.join(D, f), "utf8");
let h = r("index.html");
h = h.replace('<link rel="stylesheet" href="planspiel.css">', `<style>\n${r("planspiel.css")}</style>`)
 .replace('<script src="adapter.js"></script>', `<script>\n${r("adapter.js")}</script>`)
 .replace('<script src="schema.js"></script>', `<script>\n${r("schema.js")}</script>`)
 .replace('<script src="karte.js"></script>', `<script>\n${r("karte.js")}</script>`)
 .replace('<script src="komponenten.js"></script>', `<script>\n${r("komponenten.js")}</script>`);
fs.mkdirSync(path.join(D, "veroeffentlicht"), { recursive: true });
fs.writeFileSync(path.join(D, "veroeffentlicht/index.html"), h);
for (const f of ["daten.json", "element-motor.json"]) fs.copyFileSync(path.join(D, f), path.join(D, "veroeffentlicht", f));
console.log("ok", h.length);
