import {pathToFileURL} from "node:url"; const m=await import(pathToFileURL("/tmp/claude-0/s/785260397429/scratchpad/h98/scripts/planspiel-abnahme-1222/bank.mjs").href); const d=m.appBauen({dist:process.argv[2]}); console.log("BAU",d);
if(process.argv[3]){const b=await m.bankStarten({karte:process.argv[3],dist:d}); await b.zu(); console.log("WELT")} process.exit(0);
