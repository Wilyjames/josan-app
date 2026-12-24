const [, , baum, ziel] = process.argv; const { appBauen } = await import(baum + "/scripts/planspiel-abnahme-1222/bank.mjs"); console.log(appBauen({ dist: ziel }));
