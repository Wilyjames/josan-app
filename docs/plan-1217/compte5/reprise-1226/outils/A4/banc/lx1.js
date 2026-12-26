const P="/tmp/claude-0/s/783197278975/scratchpad/lexb/"; const pic=(p,n)=>p.screenshot({path:P+n+".png"});
const zq=async()=>JSON.stringify((await sql(`select beleg_id b,status s,versuche v,letzter_fehler f,(lexoffice_voucher_id is not null) x from public.kraftstoff_lexoffice_belege where beleg_id like 'w-b-%' order by beleg_id limit 4`)).map(z=>Object.values(z).join("|")));
sim.frei(); const s=await neu("a",ROLLE,BR,{dunkel:DUNKEL}),p=s.page; if(DUNKEL) await p.evaluate(()=>{document.documentElement.dataset.theme="dark"});
await s.geh("/fuel"); await warte(3500); for(const w of ["Belege & Geld","Lexoffice"]){ await an(p,"^[^|]*\\|\\W*"+w); await warte(2500);} await pic(p,TAG+"-1-tab");
const z=p.locator('[data-anker="kraftstoff.lexoffice-tab-zeile"]').filter({visible:true}); log("Zeilen",await z.count()); log((await z.first().innerText()).replace(/\s+/g," "));
const f=z.locator('[data-anker="kraftstoff.lexoffice-freigeben"]'); log("Knöpfe",await f.count()); await f.first().dblclick(); await warte(3500); await pic(p,TAG+"-2-schnitt");
const sp=p.getByRole("button",{name:/Als PDF speichern/}); log("Schnitt offen",await sp.count()); if(await sp.count()){ await sp.first().dblclick().catch(e=>log(e.message.slice(0,150))); await warte(5000);} 
const bl=p.locator('[data-anker="kraftstoff.lexoffice-vorschau"]'); log("Blatt",await bl.count()); await pic(p,TAG+"-3-blatt");
const nr=await p.locator('[data-feld=nummer] .glv-wert').innerText(); const http=[]; p.on("request",r=>{ if(/vorschau_senden|freigeben|functions\/v1/.test(r.url())) http.push(r.url().split("/").pop()+(r.postData()||"").slice(0,30)); });
const toasts=[]; const uhr=setInterval(async()=>{try{for(const t of await p.locator('.toast').allInnerTexts()) if(!toasts.includes(t)) toasts.push(t);}catch{}},100);
await p.locator('[data-anker="kraftstoff.lexoffice-vorschau-senden"]').evaluate(e=>{e.click();e.click();e.click();}); await warte(5000); clearInterval(uhr); log(nr,"Doppelklick → Rufe",JSON.stringify(http),"Toasts",JSON.stringify(toasts)); await pic(p,TAG+"-4-danach"); log(await zq());
const zl=async()=>(await z.allInnerTexts()).map(t=>t.replace(/\s+/g," ").slice(0,330)).filter(t=>t.includes(nr)||/Freigegeben|Fehl/.test(t)).slice(0,2); log("wartet:",JSON.stringify(await zl()));
log("zwei Läufe zugleich",...(await Promise.all([sim.lauf(),sim.lauf()]))); log("Belege dort",sim.belege.length,"Posts",sim.posts,"Dateien",sim.dateien, await zq()); await an(p,"Aktualisieren"); await warte(1500); log("Text",(await text(p)).replace(/\s+/g," ").slice(0,900)); await pic(p,TAG+"-5-gesendet");
