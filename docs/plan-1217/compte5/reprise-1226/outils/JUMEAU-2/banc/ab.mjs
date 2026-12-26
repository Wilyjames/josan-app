import { bankStarten } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/bank.mjs";
const S="/tmp/claude-0/s/419036702540/scratchpad"; const an=process.env.AN?["durchfuehrung:absage_bleibt_1226"]:[]; const bank=await bankStarten({karte:S+"/karte-heute.tsv",dist:process.env.DIST,bauen:false,an}); const q=(s)=>bank.db.query(s).then(r=>r.rows,e=>"ERR "+e.message);
const cols=async(t)=>(await q(`select column_name from information_schema.columns where table_name='${t}' order by ordinal_position`)).map(x=>x.column_name).join(",");
for (const t of ["schicht_bestaetigungen","bestaetigung_kv","durchfuehrung_kv_eintraege"]) console.log(t,await cols(t),JSON.stringify(await q(`select * from ${t} limit 2`)).slice(0,700));
console.log(JSON.stringify(await q("select status,count(*) from schicht_bestaetigungen group by 1")));
const B=+(process.env.B||1440), s=await bank.sitzung({drole:"einsatzleiter",breite:B,planspiel:false}), p=s.page; p.on("pageerror",e=>console.log("FEHLER",e.message.slice(0,200)));
await s.geh("/durchfuehrung"); await s.ruhig(8000);
const zeilen=()=>p.evaluate(()=>[...document.querySelectorAll('[data-anker="df.zeile"]')].map((e,i)=>i+": "+e.innerText.replace(/\n+/g," | ").slice(0,260)));

const N=process.env.AN||"alt", bild=(n)=>p.screenshot({path:`${S}/ab-${n}-${B}-${N}.png`});
const db=async()=>{ const t=(await q("select table_name n from information_schema.tables where table_schema='public' and table_name ~ 'durchf|app_state'")).map(x=>x.n); const o=[]; for (const n of t) o.push(n+" "+JSON.stringify(await q(n==="app_state"?"select key,length(value::text) l, (length(value::text)-length(replace(value::text,'durchgefuehrt','')))/13 n from app_state where key ~ 'durchf'":`select count(*) c, max(to_jsonb(x)::text) z from ${n} x where to_jsonb(x)::text ~ 'Hanno|Dario'`)).slice(0,500)); return o.join("\n   "); };
const box=()=>p.evaluate(()=>[...document.querySelectorAll('dialog,[role=dialog],[role=alertdialog]')].filter(e=>e.getClientRects().length).map(e=>e.innerText.replace(/\n+/g," | ").slice(0,600)));
const toast=()=>p.evaluate(()=>[...document.querySelectorAll('[class*=toast],[role=status],[role=alert]')].map(e=>e.innerText.trim()).filter(Boolean).slice(0,4));
console.log("lage",await p.evaluate(()=>document.body.innerText.split("\n").filter(l=>/Lohn|als durchgeführt/.test(l)).slice(0,12).join(" ## ")));
const z=(n,t)=>p.locator('[data-anker="df.zeile"]').filter({hasText:n}).filter({hasText:t}).first(); const klick=async(n,t)=>{ const l=z(n,t); await l.scrollIntoViewIfNeeded(); await l.locator('[data-anker="df.durchgefuehrt"]').click(); await p.waitForTimeout(2500); };
console.log("start",await db());
{ const g=p.locator('[data-anker="df.lage-zuerst"]').first(); console.log("lage-da",await g.count()); if (await g.count()) { await g.scrollIntoViewIfNeeded(); await g.locator("summary").first().click().catch(()=>{}); await p.waitForTimeout(1200); console.log("LAGE",(await g.innerText()).replace(/\n+/g," | ").slice(0,1800)); await bild("0-lage"); } }
await klick("Dario","Mo 21"); console.log("normal toast",await toast(),await db());
await z("Hanno","Di 22").scrollIntoViewIfNeeded(); await bild("1-vor");
const alle=p.getByRole("button",{name:/Alle .*durchgeführt/}); console.log("alle-knöpfe",await alle.allInnerTexts());
await alle.first().scrollIntoViewIfNeeded(); await alle.first().click(); await p.waitForTimeout(1500); console.log("box alle",await box()); await bild("2-box");
await p.getByRole("button",{name:"Alle bestätigen"}).last().click(); await p.waitForTimeout(3000); console.log("toast",await toast()); await bild("3-nach"); console.log("nach alle",(await zeilen()).join("\n"));
console.log(await db());
if (await z("Hanno","Di 22").count()) { await klick("Hanno","Di 22"); console.log("box hanno",await box()); await bild("4-hanno"); if (process.env.AN) { await p.getByRole("button",{name:"War doch da"}).click(); await p.waitForTimeout(2500); console.log("toast",await toast()); } console.log(await db()); await bild("5-ende"); }
await bank.zu(); process.exit(0);
