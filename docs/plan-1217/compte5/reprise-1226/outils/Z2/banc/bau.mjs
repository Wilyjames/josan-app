import { pathToFileURL } from "node:url"; const { appBauen } = await import(pathToFileURL(process.cwd()+"/scripts/planspiel-abnahme-1222/bank.mjs")); console.log(appBauen({ dist: process.argv[2] }));
