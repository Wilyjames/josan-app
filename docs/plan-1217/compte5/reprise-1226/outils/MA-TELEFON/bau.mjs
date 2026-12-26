import path from "node:path"; import { pathToFileURL } from "node:url";
const [a, d] = process.argv.slice(2).map((x) => path.resolve(x)); const { appBauen } = await import(pathToFileURL(path.join(a, "scripts/planspiel-abnahme-1222/bank.mjs"))); console.log(appBauen({ dist: d })); process.exit(0);
