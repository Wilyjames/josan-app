import { pathToFileURL } from "node:url";
const R = process.cwd();
const { liesDrehbuch } = await import(pathToFileURL(`${R}/scripts/v10/lauf4/geste-schema.mjs`).href);
const cibles = process.argv.slice(2);
const d = await liesDrehbuch();
const gestes = Array.isArray(d) ? d : (d.gestes || d.alle || Object.values(d).flat());
for (const t of cibles) {
  const g = gestes.filter((x) => x && x.tor === t);
  const clefs = new Set(); const ex = [];
  for (const x of g) { for (const k of Object.keys(x.eingabe || {})) clefs.add(k); }
  console.log(`${t} · ${g.length} geste(s) · clefs : ${[...clefs].join(", ")}`);
  if (g[0]) console.log(`   ex. ${g[0].id} :: ${JSON.stringify(g[0].eingabe).slice(0, 220)}`);
}
