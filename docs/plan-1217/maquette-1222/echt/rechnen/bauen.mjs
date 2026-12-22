process.env.BANK_TMP = process.argv[2];
const { appBauen } = await import(process.argv[3] + "/scripts/planspiel-abnahme-1222/bank.mjs");
const t = Date.now(); const d = appBauen({ dist: process.argv[2] + "/dist" }); console.log("fertig", d, Math.round((Date.now() - t) / 1000) + " s"); process.exit(0);
