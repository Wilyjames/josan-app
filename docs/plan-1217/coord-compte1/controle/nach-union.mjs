// résout le conflit de la ligne NACH : garde « ours » et ajoute à la fin les migrations de « theirs » absentes
import { readFileSync, writeFileSync } from "node:fs";
const f = process.argv[2]; const t = readFileSync(f, "utf8").split("\n");
const a = t.findIndex((l) => l.startsWith("<<<<<<< ")), m = t.findIndex((l) => l === "======="), b = t.findIndex((l) => l.startsWith(">>>>>>> "));
if (a < 0 || m - a !== 2 || b - m !== 2) { console.error("forme inattendue"); process.exit(1); }
const ours = t[a + 1], theirs = t[m + 1];
const ids = (s) => [...s.matchAll(/"(\d{14}_[a-z0-9_]+\.sql)"/g)].map((x) => x[1]);
const o = new Set(ids(ours)); const neu = ids(theirs).filter((x) => !o.has(x));
const fehlt = ids(ours).filter((x) => !new Set(ids(theirs)).has(x));
let line = ours;
for (const x of neu.sort()) { const nach = ids(line).filter((y) => y < x).at(-1); if (!nach) { console.error("rien avant " + x); process.exit(1); } const i = line.indexOf(`"${nach}"`) + nach.length + 2; line = line.slice(0, i) + `, "${x}"` + line.slice(i); }
t.splice(a, b - a + 1, line); writeFileSync(f, t.join("\n"));
console.log("ajoutées:", neu.join(" ") || "-", "| ours seulement:", fehlt.length);
