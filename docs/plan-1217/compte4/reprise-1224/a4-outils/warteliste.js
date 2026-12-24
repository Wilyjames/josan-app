const P="/tmp/claude-0/s/783197278975/scratchpad/jagd/";
if(S.x){await S.x.zu(); delete S.x;}
await sql(`delete from public.app_state where key like 'file:t-%zuschnitt'`); await sql(`delete from public.kraftstoff_lexoffice_belege where beleg_id like 't-b-%'`).catch(e=>log("del",e.message));
const s=await neu("x",ROLLE,BR), p=s.page; const fn=[]; sim.frei(); 
await s.geh("/fuel"); await warte(3500); await p.evaluate(()=>{const b=[...document.querySelectorAll("button")].filter(e=>e.offsetParent&&/Belege & Geld/.test(e.innerText))[0]; b&&b.click();}); await warte(3000);
const zu=async()=>{for(let i=0;i<4&&await p.locator('[role=dialog]').filter({visible:true}).count();i++){await p.keyboard.press("Escape");await warte(500);}};
const T='[data-anker="kraftstoff.teilbelege-pruefung"]';
for (const id of ["t-b-foto","t-b-zwei"]) { const k=p.locator(T+`[data-beleg="${id}"]`); await k.scrollIntoViewIfNeeded(); const n=await k.locator('[data-anker="kraftstoff.teilbeleg"]').count();
 for(let i=0;i<n;i++){ const t=k.locator('[data-anker="kraftstoff.teilbeleg"]').nth(i); const ok=t.locator('[data-anker="kraftstoff.teilbeleg-pruefen"]'); const vor=await ok.isDisabled();
  const l=t.locator(".linkbtn, a").filter({visible:true}); const na=await l.allInnerTexts(); const z= i===0?na.findIndex(x=>/Beleg/.test(x)):na.findIndex(x=>/Öffnen/.test(x)); await l.nth(z).click(); await warte(1800); await zu(); const nach=await ok.isDisabled();
  await t.locator('[data-anker="kraftstoff.zuschnitt-oeffnen"]').first().click(); await warte(3500); await bild(p,`weg-${BR}-${id}-${i}-schnitt`); const gr=await p.locator('[data-anker*="zuschnitt"] [data-griff], [data-griff]').count(); await p.getByRole("button",{name:/Als PDF speichern/}).click(); await warte(4500); await zu();
  log(BR,id,"Teil",i+1,"| Link",na[z],"| gesperrt vor/nach",vor,nach,"| Griffe",gr);
  await ok.click(); await warte(2500); }
 const ab=k.locator('[data-anker="kraftstoff.beleg-abschliessen"]'); if(await ab.count()){log("  Abschließen gesperrt",await ab.isDisabled()); await ab.click().catch(e=>log(e.message)); await warte(2500); await zu();} else log("  Karte ist nach der letzten Entscheidung weg"); let o=await kv("state:fuelreq"); while(typeof o==="string")o=JSON.parse(o); const b=o.belege.find(x=>x.id===id); log("  Beleg:",b.status,b.betragGeprueft,JSON.stringify(b.teile.map(x=>[x.status,x.betragGeprueft,x.dateien])),"Anfrage",(o.anfragen.find(x=>x.id===id.replace("t-b","t-a"))||{}).status); }
log("Zuschnitte",JSON.stringify(await sql(`select key,length(value::text) l from public.app_state where key like 'file:t-%' order by 1`)));
const Q2=`select beleg_id,teil_id,status,betrag_aktuell,datei_ids from public.kraftstoff_lexoffice_belege where beleg_id like 't-b-%' order by 1,2`; log("Warteliste",JSON.stringify(await sql(Q2)));
await p.evaluate(()=>{const b=[...document.querySelectorAll("button")].filter(e=>e.offsetParent&&/^\W*Lexoffice/.test(e.innerText))[0]; b&&b.click();}); await warte(4000); await bild(p,`weg-${BR}-tab`);
for (let r=0;r<0;r++){ const f=p.locator('[data-anker="kraftstoff.lexoffice-tab-zeile"] [data-anker="kraftstoff.lexoffice-freigeben"]').filter({visible:true}); const n=await f.count(); log("Freigeben-Knöpfe",n); if(!n)break; await f.first().click(); await warte(3500); const v=p.locator('[data-anker="kraftstoff.lexoffice-vorschau"]'); if(!await v.count()){log("kein Blatt",(await p.locator('[role=dialog]').allInnerTexts()).join("/").slice(0,300)); await bild(p,`weg-${BR}-kein`); break;}
 if(!r){await bild(p,`weg-${BR}-blatt`); log((await v.innerText()).replace(/\n+/g," | ").slice(0,900));}
 const se=v.locator('[data-anker="kraftstoff.lexoffice-vorschau-senden"]'); await se.scrollIntoViewIfNeeded(); await se.click(); await warte(3500); if(await v.count()){log("Blatt noch offen:",(await v.locator('[role=alert]').allInnerTexts()).join()); await bild(p,`weg-${BR}-offen`); await zu(); break;} }
log("danach",JSON.stringify(await sql(Q2))); log("Funktionen",JSON.stringify(fn)); log("http",JSON.stringify([...new Set(s.http4)]).slice(0,400)); await s.zu(); delete S.x;

