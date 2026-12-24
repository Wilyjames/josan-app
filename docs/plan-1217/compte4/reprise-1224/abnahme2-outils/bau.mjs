const b=await import(process.cwd()+"/scripts/planspiel-abnahme-1222/bank.mjs");
if(process.argv[3]==="welt"){const d=await b.weltHolen();await d.close();}else b.appBauen({dist:process.argv[2]});console.log("ok",process.argv[3]||"build");process.exit(0);
