// A chefin entscheidet in der Stadt; danach: wie lange steht der Fall bei A, und bei jemandem, der die Stadt danach frisch öffnet (gleiche Rolle)
import {S,bank,inStadt,warte,bis} from "./stadt-lib.mjs";const FALL=process.env.FALL,b=await bank(),D=(p)=>p.locator("dialog.pfg-dialog");
const A=await inStadt(b,"chefin",1440);await bis(()=>A.js(()=>FALL.length));
const k=await bis(()=>A.js(async(id)=>{if(S.fall!==id||S.modus!==2)act("gedFall:"+id);await new Promise(q=>setTimeout(q,400));return document.querySelector('[data-do="nehmen"]:not([disabled])')?"da":"";},FALL),30000);const f=await A.rahmen();
for(let i=0;i<5;i++)if(await f.locator('[data-do="nehmen"]').first().click({timeout:3000}).then(()=>1,()=>0))break;await f.locator('[data-do="inapp"]').first().click();await D(A.p).waitFor();await warte(4000);console.log("BLATT GF\n"+(await D(A.p).innerText()));
await D(A.p).locator("[data-hand-ja]").click();for(let i=0;i<40;i++){await warte(500);const sd=D(A.p).locator("button:enabled:visible",{hasText:/^Senden$/});if(await sd.count())await sd.last().click().catch(()=>{});if(/Alles erledigt/.test(await D(A.p).innerText()))break;}
const t0=Date.now(),z=()=>Math.round((Date.now()-t0)/1000)+" s";console.log("fertig",new Date().toISOString());await D(A.p).locator("button",{hasText:/^Schließen$/}).last().click();
const st=(X)=>X.js((id)=>{const f=FALL.find(f=>f.id===id);return{da:!!f,titel:f&&String((f.f||f).ti),x:f&&String((f.f||f).x||"").slice(0,200),stand:new Date((ZUSATZ.kern.jetzt||0)*6e4).toISOString().slice(11,19),n:FALL.length,modus:S.modus};},FALL).catch(e=>String(e).slice(0,80));
const n0=A.s.lesen?A.s.lesen.length:0;console.log("A",z(),await st(A));
const [B]=await Promise.all([inStadt(b,"geschaeftsfuehrer"in{}?"":"chefin",1440).catch(e=>({err:e})),(async()=>{for(let i=0;i<9;i++){await warte(10000);console.log("A",z(),JSON.stringify(await st(A)));}})()]);
if(B.err)console.log("B",B.err.message);else{await bis(()=>B.js(()=>FALL.length));for(let i=0;i<2;i++){console.log("B frisch",z(),JSON.stringify(await st(B)));await warte(8000);}}
await A.p.screenshot({path:`${S}/stadt2/nach-${FALL}-A.png`});
await A.s.geh("/entscheidungen");await warte(9000);console.log("Entscheidungen A:",await A.p.locator(`.zne-fall[data-fall="${FALL}"]`).count());await b.zu();process.exit(0);
