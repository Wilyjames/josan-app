process.env.BANK_TMP = "/tmp/claude-0/s/431028195639/scratchpad/echt94";
const S = "/tmp/claude-0/s/431028195639/scratchpad";
const { bankStarten } = await import(S + "/wt-echt/scripts/planspiel-abnahme-1222/bank.mjs");
const t = Date.now();
const bank = await bankStarten({ karte: S + "/bus/docs/plan-1217/controle/CLES-CONTROLE-H94.tsv", an: ["planspiel:plan_konzept_1222"], dist: S + "/echt94/dist", bauen: false });
console.log("welt da", Math.round((Date.now() - t) / 1000) + " s"); await bank.zu(); process.exit(0);
