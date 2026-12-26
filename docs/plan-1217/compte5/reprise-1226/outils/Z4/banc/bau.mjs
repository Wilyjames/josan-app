const { appBauen } = await import(process.argv[2] + "/scripts/planspiel-abnahme-1222/bank.mjs"); console.log(appBauen({ neu: true })); process.exit(0);
