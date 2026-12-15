// Planspiel 1215 · V19 — assemble la page publiable du nouveau dessin (2D, sans three.js, sans rien charger de l'extérieur sauf la police).
// Usage : node scripts/planspiel-1215/plan-bauen.mjs [dossierSortie]   (défaut : veroeffentlicht)
// Entrées : docs/planspiel-1215/plan.html (gabarit), plan/plan.css, plan/p*.js (dans l'ordre du nom), adapter.js, stadt/kern.js,
//           stadt/schicht-*.js SAUF schicht-essenz.js (l'ancienne vue 2D, gardée au dépôt, n'est plus chargée),
//           stadt/motor-echt.gen.js (le vrai moteur de l'app, s'il est construit), stadt/schluessel.gen.json, stadt/namen.gen.json.
import fs from "node:fs"; import path from "node:path";
const D = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../../docs/planspiel-1215");
const r = (f) => fs.readFileSync(path.join(D, f), "utf8");
const da = (f) => fs.existsSync(path.join(D, f));
const aus = path.resolve(D, process.argv[2] || "veroeffentlicht");
const zu = (s) => s.replace(/<\/script/gi, "<\\/script");   // un « </script » dans une donnée ne ferme jamais le bloc
const schichten = fs.readdirSync(path.join(D, "stadt")).filter((f) => /^schicht-.*\.js$/.test(f) && f !== "schicht-essenz.js").sort();
const plan = fs.readdirSync(path.join(D, "plan")).filter((f) => /^p[1-9].*\.js$/.test(f)).sort();
const gen = {}; for (const [k, f] of [["schluessel", "stadt/schluessel.gen.json"], ["namen", "stadt/namen.gen.json"], ["mitarbeiter", "stadt/mitarbeiter-app.json"], ["signale", "stadt/signale-app.json"]]) gen[k] = da(f) ? JSON.parse(r(f)) : null;
let h = r("plan.html");
h = h.replace('<link rel="stylesheet" href="plan/plan.css">', `<style>\n${r("plan/plan.css")}</style>`)
 .replace('<script src="plan/p0-drei.js"></script>', `<script>\n${zu(r("plan/p0-drei.js"))}</script>`)
 .replace('<script src="adapter.js"></script>', `<script>\n${zu(r("adapter.js"))}</script>`)
 .replace('<script src="stadt/kern.js"></script>', `<script>\n${zu(r("stadt/kern.js"))}</script>`)
 .replace("<!--SCHICHTEN-->", schichten.map((f) => `<script>\n${zu(r("stadt/" + f))}</script>`).join("\n"))
 .replace("<!--MOTOR-->", (da("stadt/motor-echt.gen.js") ? `<script>\n${zu(r("stadt/motor-echt.gen.js"))}</script>\n` : "") + `<script>\nwindow.PL_GEN = ${zu(JSON.stringify(gen))};</script>`)
 .replace("<!--PLAN-->", plan.map((f) => `<script>\n${zu(r("plan/" + f))}</script>`).join("\n"));
fs.mkdirSync(aus, { recursive: true });
fs.writeFileSync(path.join(aus, "index.html"), h);
const reg = JSON.parse(r("element-motor.json"));
for (const f of fs.readdirSync(path.join(D, "stadt")).filter((f) => /^motor-.*\.json$/.test(f))) Object.assign(reg.elemente, JSON.parse(r("stadt/" + f)).elemente || {});
fs.writeFileSync(path.join(aus, "element-motor.json"), JSON.stringify(reg));
for (const f of ["daten.json", "stadt.json", "zahlen-register.json", "katalog-1213.json"]) fs.copyFileSync(path.join(D, f), path.join(aus, f));
console.log("ok", path.relative(D, aus), `${(h.length / 1e6).toFixed(2)} MB`, "· Schichten:", schichten.length, "· Plan:", plan.join(", ") || "keine", "· echter Motor:", da("stadt/motor-echt.gen.js") ? "ja" : "nein", "· Register:", Object.keys(reg.elemente).length);
