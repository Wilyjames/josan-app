// node lauf2.mjs <dist> <schritt.mjs> <drole> <an> <faelle: 1440,1440d,390,…>  — une base, plusieurs écrans l'un après l'autre
import { pathToFileURL } from "node:url";
const S=process.env.S||"/tmp/claude-0/s/909545301215/scratchpad", [,, dist, datei, drole, an, faelle] = process.argv; process.env.BANK_TMP = S + "/bank-" + dist;
const { bankStarten } = await import(pathToFileURL((process.env.WURZEL||"/home/user/josan-app")+"/scripts/planspiel-abnahme-1222/bank.mjs"));
const b = await bankStarten({ karte:`${S}/karte.tsv`, dist:`${S}/${dist}`, bauen:false, an: an.split(","), ohne: [] });
const step = (await import(pathToFileURL(datei))).default;
for (const f of faelle.split(",")) { const breite=parseInt(f), dunkel=/d/.test(f); const s = await b.sitzung({ drole, breite, dunkel, planspiel:false }), p = s.page; s.fall=f;
  s.kl = async (r, w=1500) => { await p.evaluate((r)=>{const e=[...document.querySelectorAll("button,[role=tab],summary,a,[data-anker]")].find((x)=>x.getAttribute("data-geste")===r||x.innerText.trim()===r); if(e){e.scrollIntoView({block:"center"}); e.click();}}, r); await p.waitForTimeout(w); };
  try { await s.geh("/plan"); await s.ruhig(15000,1000); await step(s,b,p); } catch(e) { console.log(f,"ÉCHEC", String(e.stack||e).slice(0,500)); } console.log(f,"konsole", JSON.stringify([...new Set(s.konsole)].slice(0,4))); await s.zu(); }
await b.zu(); process.exit(0);
