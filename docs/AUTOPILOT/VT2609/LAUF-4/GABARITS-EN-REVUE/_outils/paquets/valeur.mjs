import { pathToFileURL } from "node:url";
const R = process.cwd();
const { liesDrehbuch } = await import(pathToFileURL(`${R}/scripts/v10/lauf4/geste-schema.mjs`).href);
const [tor, ...clefs] = process.argv.slice(2);
const d = await liesDrehbuch();
const gestes = (Array.isArray(d) ? d : (d.gestes || d.alle || Object.values(d).flat())).filter((g) => g && g.tor === tor);
for (const g of gestes.slice(0, 40)) console.log(g.id.slice(0, 62), "::", clefs.map((c) => `${c}=${JSON.stringify(c.split(".").reduce((o, k) => (o || {})[k], g.eingabe))}`).join(" "), "| attendu", (g.erwartet || {}).ergebnis);
