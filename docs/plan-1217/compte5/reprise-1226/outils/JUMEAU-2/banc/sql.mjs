import { bankStarten } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/bank.mjs";
const S="/tmp/claude-0/s/419036702540/scratchpad";
const b = await bankStarten({ karte: S + "/karte-prod.tsv", dist: process.env.DIST, bauen: false });
console.log(Object.keys(b)); const db=b.db||b.pg; const q=async(s)=>(await db.query(s)).rows;
for (const s of process.argv.slice(2)) { console.log("\n>>",s.slice(0,200)); try { for (const r of await q(s)) console.log(Object.values(r).map(x=>typeof x==="object"?JSON.stringify(x):x).join(" | ").slice(0,4200)); } catch(e){console.log("ERR",e.message)} }
await b.zu(); process.exit(0);
