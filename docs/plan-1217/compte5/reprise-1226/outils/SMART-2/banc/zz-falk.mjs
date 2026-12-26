import { bankStarten } from "./planspiel-abnahme-1222/bank.mjs"; import { weltFaelle } from "./planspiel-abnahme-1222/welt-faelle.mjs";
const S = "/tmp/claude-0/s/255725519948/scratchpad", bank = await bankStarten({ karte: S + "/cles-coord2.tsv", dist: S + "/bank-tmp/dist", bauen: false, an: ["zwilling:loest_alles_1224", "zwilling:dossier_1225"], welt: weltFaelle() });
const { rows } = await bank.db.query("select key, value from public.app_state where key like 'plan:week:%' order by key"); const J = (v) => typeof v === "string" ? JSON.parse(v) : v;
for (const r of rows.filter((x) => /2[18].12-/.test(x.key))) { const w = J(r.value); w.blocks.forEach((b, bi) => { for (let d = 0; d < 7; d++) if ((b.t || [])[d]) console.log("»", r.key.slice(10), bi, d, b.t[d], b.d[d][0], b.d[d][6], JSON.stringify((b.p || []).map((z) => z[d].slice(0, 4).join("/")))); }); }
await bank.zu(); process.exit(0);
