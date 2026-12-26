const O="/tmp/claude-0/s/053264261257/scratchpad/of-a1/";
const W=(p)=>/plan_woche.*schreiben|rpc\/plan_.*(schreib|setz)/.test(p);
const leg=(s)=>{ s.L=[]; s.kaputt=null; s.stoerung=(p,m)=>{ const f=!!(s.kaputt&&s.kaputt(p,m)); if(m!=="GET"&&/plan/.test(p)&&!/lesen/.test(p)) s.L.push({t:Date.now(),p:p.split("/").pop(),f}); return f; }; };
const zahl=(s)=>{const w=s.L.filter(x=>W(x.p)); return `Schreibversuche ${w.length}: gefallen ${w.filter(x=>x.f).length}, angekommen ${w.filter(x=>!x.f).length}`;};
const auf=async(n,wer)=>{const s=await neu(n,wer,1440); leg(s); await s.geh("/plan"); await s.page.waitForTimeout(4500); return s;};
const zeiten=(s)=>s.page.evaluate(()=>[...document.querySelectorAll("b.wm-zeit")].filter(e=>e.checkVisibility()).map(e=>e.innerText).join(" "));
const band=(s)=>s.page.evaluate(()=>[...new Set((document.body.innerText.match(/[^\n]*(noch nicht gespeichert|nicht gesendet|NICHT gespeichert|Unterbrechung|keine Verbindung|Keine Verbindung|nicht erreichbar|wartet auf|Konflikt|gleichzeitig|abgelehnt)[^\n]*/g)||[]))].join(" ## ").slice(0,900)||"(rien)");
const wk=async()=>JSON.stringify(await kv("plan:week:21.12-27.12.26")); const db=async()=>{const m={}; for(const z of ((await wk()).match(/"\d\d:\d\d-\d\d:\d\d"/g)||[])) m[z.slice(1,-1)]=(m[z.slice(1,-1)]||0)+1; return JSON.stringify(m);};
const tippZeit=async(s,n,nach)=>{const p=s.page,c=p.locator("b.wm-zeit").filter({visible:true}).nth(n); await c.scrollIntoViewIfNeeded(); await c.click(); await p.waitForTimeout(1200); const f=p.getByPlaceholder("07:00-15:00",{exact:true}).filter({visible:true}).first(); await f.fill(nach); await f.press("Tab"); await p.waitForTimeout(900); for(let i=0;i<3;i++){const d=p.locator("[role=dialog],.modal-bg").filter({visible:true}).last(); if(!(await d.count())) break; log("   dialog",(await d.innerText()).replace(/\n+/g," | ").slice(0,250)); const j=d.locator("button").filter({hasText:/^(Ja|Trotzdem|Weiter|Speichern|OK|Übernehmen)/}).filter({visible:true}); if(await j.count()) await j.last().click(); else await p.keyboard.press("Escape"); await p.waitForTimeout(700);} };
const bis=async(f,ms)=>{const t=Date.now(); while(Date.now()-t<ms){ if(await f()) return Date.now()-t; await new Promise(r=>setTimeout(r,400)); } return null;};
const has=async(z)=>(await db()).includes(z); const s=await auf("ei","einsatzleiter");
// C : tout le serveur en panne, rechargement pendant la panne
s.kaputt=(p)=>/\/rest\//.test(p); await tippZeit(s,4,"07:00-15:42"); await s.page.waitForTimeout(3000); await s.page.reload(); await s.page.waitForTimeout(20000);
log("C rechargé, serveur mort:",(await s.page.evaluate(()=>document.body.innerText)).replace(/\n+/g," | ").slice(0,300)); await s.bild(O+"C.jpg");
s.L.length=0; s.kaputt=null; const t=await bis(()=>has("15:42"),80000); await s.page.waitForTimeout(6000); log("C retour ms",t,zahl(s),"|",await band(s),"| écran",(await zeiten(s)).includes("15:42")); log(await db());
