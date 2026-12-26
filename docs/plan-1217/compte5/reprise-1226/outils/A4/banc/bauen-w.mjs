process.env.BANK_TMP="/tmp/claude-0/s/783197278975/scratchpad/bank";
const {appBauen}=await import(process.argv[3]+"/scripts/planspiel-abnahme-1222/bank.mjs"); console.log(appBauen({dist:process.argv[2]})); process.exit(0);
