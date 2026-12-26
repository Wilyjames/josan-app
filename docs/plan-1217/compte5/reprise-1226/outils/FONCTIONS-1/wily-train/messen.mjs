// node messen.mjs <gewichte.js> [<gewichte2.js>] : l'élève seul sur pruef.json ; juste en premier, dans les trois, et « sûr à tort » à plusieurs seuils
import fs from "node:fs"; import path from "node:path"; import { pathToFileURL } from "node:url";
const S = path.resolve("e/src/lib/assistent/trainiert"), L = await import(`${S}/leser1225.js`), { NAMEN } = await import(path.resolve("e/scripts/wily-trainiert-1225/namen.mjs"));
const P = JSON.parse(fs.readFileSync("ml/pruef.json", "utf8")).filter((d) => d.k !== "-"), pr = (a, b) => (b ? (100 * a / b).toFixed(1) : "-");
for (const f of process.argv.slice(2)) {
  L.modellSetzen(L.auspacken((await import(pathToFileURL(path.resolve(f)).href)).default)); const R = P.map((d) => { const l = L.klassen(d.s, { drole: d.ma ? null : "chefin", woerter: NAMEN }), z = d.o || [d.k], i = l.slice(0, 3).findIndex((x) => z.some((y) => L.gleich(y, x.id))); return { q: d.q, i, s: l[0] ? l[0].sicher : 0, a: l[0] ? l[0].sicher - (l[1] ? l[1].sicher : 0) : 0 }; });
  console.log(`\n${f} (${(fs.statSync(f).size / 1e6).toFixed(2)} MB)`);
  for (const q of ["serie1", "serie2", "fragen", "alles"]) { const X = R.filter((r) => q === "alles" || r.q === q); console.log(q.padEnd(7), X.length, `eins ${pr(X.filter((r) => !r.i).length, X.length)} drei ${pr(X.filter((r) => r.i >= 0).length, X.length)}`, [.7, .8, .85, .9, .95].map((s) => { const w = X.filter((r) => r.s >= s && r.a >= .3), g = w.filter((r) => r.i).length; return `≥${s}: ${pr(w.length, X.length)}% sûr, ${pr(g, w.length)}% faux (${g})`; }).join(" · ")); }
}
