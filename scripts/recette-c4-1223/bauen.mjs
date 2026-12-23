import path from "node:path"; const [,, arbre, out]=process.argv;
const { appBauen } = await import(path.join(arbre,"scripts/planspiel-abnahme-1222/bank.mjs")); const t=Date.now(); appBauen({dist:out}); console.log("ok", out, (Date.now()-t)/1000|0); process.exit(0);
