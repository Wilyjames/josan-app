// Fuhrpark : changer le conducteur pendant une panne d'écriture, puis le serveur revient
const E=process.env,S="/tmp/claude-0/s/742886069821/scratchpad",Z=S+"/zug/scripts/planspiel-abnahme-1222/";
const { bankStarten }=await import(Z+"bank.mjs"),{ weltFaelle }=await import(Z+"welt-faelle.mjs");
const BR=+(E.BREITE||390),W=E.WER||"chefin",k=(t,n=500)=>String(t).replace(/\s+/g," ").slice(0,n);
const b=await bankStarten({karte:S+"/k-nach.tsv",dist:S+"/bank/ec-nach",bauen:false,welt:weltFaelle({})});
const fz=async()=>{const r=(await b.db.query("select value from public.app_state where key='state:fuhrpark'")).rows[0];let v=r.value;while(typeof v==="string")v=JSON.parse(v);return v.fahrzeuge.map(f=>f.kennzeichen+":"+(f.mitarbeiterId||"-")).join(" ");};
const s=await b.sitzung({drole:W,breite:BR,hoehe:BR<500?800:900,planspiel:false}),p=s.page;await s.geh("/fzzuord");await p.waitForTimeout(3000);
const sel=p.locator("main select, .content select, select").filter({has:p.locator("option",{hasText:"Hanno Scheinbar"})});console.log("Auswahl",await sel.count());
await p.screenshot({path:S+"/zwei/fp-"+BR+"-0.png"});const v0=await fz();console.log("VOR",v0);
if(E.ART!=="ohne")s.stoerung=(pf,m)=>E.ART==="alles"?true:!["GET","HEAD"].includes(m)&&!/lesen|auth/.test(pf);
await p.evaluate(()=>{window.__t=[];new MutationObserver(()=>{for(const e of document.querySelectorAll("[class*=toast],[role=status],[role=alert]")){const t=e.innerText.replace(/\s+/g," ").trim();if(t&&!window.__t.includes(t))window.__t.push(t);}}).observe(document.body,{childList:true,subtree:true,characterData:true});});
const el=sel.nth(+(E.NR||0));await el.scrollIntoViewIfNeeded();const wahl=await el.evaluate(e=>[...e.options].filter(o=>o.value&&!o.selected).map(o=>[o.value,o.text]).find(o=>/Hanno Scheinbar/.test(o[1])));console.log("WAHL",wahl);await el.selectOption(wahl[0]);
await p.waitForTimeout(1200);const j=p.locator("button",{hasText:/^(Wechseln|Zuordnen|Übernehmen)$/});console.log("Knöpfe",await j.allInnerTexts());if(await j.count())await j.last().click();
await p.waitForTimeout(9000);console.log("MELDUNGEN",JSON.stringify(await p.evaluate(()=>window.__t)));console.log("AUSWAHL ZEIGT",await el.evaluate(e=>e.selectedOptions[0]&&e.selectedOptions[0].text));await p.screenshot({path:S+"/zwei/fp-"+BR+"-1.png"});console.log("DB IN PANNE gleich:",v0===await fz());
if(E.ZU){await p.reload({waitUntil:"domcontentloaded"});await p.waitForTimeout(6000);}
s.stoerung=null;await p.evaluate(()=>{window.__t=window.__t||[];window.dispatchEvent(new Event("online"));});await p.waitForTimeout(20000);console.log("DANACH gleich:",v0===await fz(),await fz());console.log("MELDUNGEN",JSON.stringify(await p.evaluate(()=>window.__t)));
await b.zu();process.exit(0);
