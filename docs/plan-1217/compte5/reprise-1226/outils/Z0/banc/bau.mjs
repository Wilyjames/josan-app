const { appBauen } = await import(process.cwd()+'/scripts/planspiel-abnahme-1222/bank.mjs'); console.log(appBauen({dist:process.env.DIST})); process.exit(0)
