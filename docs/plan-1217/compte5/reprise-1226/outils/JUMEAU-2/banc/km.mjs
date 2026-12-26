import { bankStarten } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/bank.mjs";
const S="/tmp/claude-0/s/419036702540/scratchpad", AN=process.env.AN, N=AN?"an":"alt"; const bank=await bankStarten({karte:S+"/karte-heute.tsv",dist:process.env.DIST,bauen:false,an:AN?["lohn:konstat_monat_1226","durchfuehrung:absage_bleibt_1226"]:[]});
const q=(s)=>bank.db.query(s).then(r=>r.rows,e=>"ERR "+e.message);
await bank.db.exec("set session_replication_role=replica");
for (const w of ["07.12-13.12.26","30.11-06.12.26"]) for (const k of ["state:durchfuehrung","state:ist"]) console.log(k, await q(`update app_state set value=(select jsonb_object_agg(e.key,e.value) from jsonb_each(value::jsonb) e where e.key not like '${w}%') where key='${k}' returning 1`).then(r=>r.length??r));
for (const w of ["07.12-13.12.26","30.11-06.12.26"]) await q(`delete from ist_zeiten where woche_tag='${w}'`);
await bank.db.exec("set session_replication_role=origin");
const zahl=async()=>JSON.stringify(await q("select count(*) n from app_state a,jsonb_each(a.value::jsonb) w,jsonb_each(w.value->'schichten') s where a.key='state:durchfuehrung' and s.value->>'st'='durchgefuehrt'"));
for (const B of (process.env.B||"1440,390").split(",").map(Number)) { const s=await bank.sitzung({drole:process.env.R||"lohn",breite:B,planspiel:false}), p=s.page; p.on("pageerror",e=>console.log("FEHLER",e.message.slice(0,200)));
 await s.geh("/lohnauto"); await s.ruhig(12000);
 const pa=async()=>p.evaluate(()=>{const e=document.querySelector('[data-anker="lohn-konstat-monat"]')||document.querySelector('[data-anker="lohn-pa-konstat-offen"]');return e?e.innerText.replace(/\n+/g," | ").slice(0,900):"kein block";});
 const summe=async()=>p.evaluate(()=>[...document.querySelectorAll(".lohn-pruef .kf-zahl")].map(e=>e.innerText.replace(/\n+/g," ")).slice(0,5).join(" · "));
 console.log(B,N,await pa(),"##",await summe(),await zahl()); const bl=p.locator('[data-anker="lohn-konstat-monat"],[data-anker="lohn-pa-konstat-offen"]').first(); if (await bl.count()) await bl.scrollIntoViewIfNeeded(); await p.screenshot({path:`${S}/km-1-${B}-${N}.png`});
 if (AN) { await p.locator(".km-alle").click(); await p.waitForTimeout(900); await p.screenshot({path:`${S}/km-2-${B}-${N}.png`}); console.log("box",await p.evaluate(()=>[...document.querySelectorAll('dialog,[role=dialog],[role=alertdialog]')].filter(e=>e.getClientRects().length).map(e=>e.innerText.replace(/\n+/g," | ").slice(0,500))));
  await p.getByRole("button",{name:"Ja, als durchgeführt feststellen"}).click(); await p.waitForTimeout(7000); await s.ruhig(5000); console.log("nach",await pa(),"##",await summe(),await zahl()); if (await bl.count()) await bl.scrollIntoViewIfNeeded(); await p.screenshot({path:`${S}/km-3-${B}-${N}.png`});
  await p.locator('.km-fertig button').click(); await p.waitForTimeout(12000); await s.ruhig(5000); console.log("zurück",await pa(),"##",await summe(),await zahl());
  const e=p.locator(".km-tun button",{hasText:"Einzeln"}).first(); await e.click(); await s.ruhig(6000); console.log("ziel",p.url().replace(/^https?:..[^/]+/,""),await p.evaluate(()=>(document.body.innerText.match(/KW \d+ · [^\n]+/)||[])[0])); } }
await bank.zu(); process.exit(0);
