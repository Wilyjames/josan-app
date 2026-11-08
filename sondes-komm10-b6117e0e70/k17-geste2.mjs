// KOMM-10 32e3 au doigt réel (touchscreen.tap sur élément visible ; souris ≥ 1024) : B ladewache (menus ⋮ ligne / ⋮ en-tête / ＋), C ＋ → Anforderung.
import { chromium } from "playwright";
const PORT=+process.argv[2], AUS=process.argv[3]; const b=await chromium.launch();
const G=(process.env.G||"320x568,390x844,568x320,844x390,1024x768,1440x900").split(",").map(s=>s.split("x").map(Number));
for (const [w,h] of G) { const touch=w<1024;
 const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:touch,timezoneId:"Europe/Berlin",locale:"de-DE"}); await ctx.addInitScript(k=>{try{localStorage.setItem("komm.team.kopf",k)}catch{}}, process.env.KOPF||"zu"); const pa=await ctx.newPage();
 pa.on("pageerror",e=>console.log("PAGEERROR",String(e).slice(0,200)));
 const tap=async(x,y)=>touch?pa.touchscreen.tap(x,y):pa.mouse.click(x,y);
 const tapSel=async(sel)=>{ const loc=pa.locator(sel).first(); if(!(await loc.count())) return "absent"; await loc.evaluate(e=>e.scrollIntoView({block:"center",inline:"nearest",behavior:"instant"})); await pa.waitForTimeout(250);
   const r=await loc.evaluate(e=>{const q=e.getBoundingClientRect(); const s=getComputedStyle(e); if(!q.width||s.display==="none"||s.visibility==="hidden") return null; const x=q.left+q.width/2,y=q.top+q.height/2; const t=document.elementFromPoint(x,y); return {x,y,ok:!!(t&&(t===e||e.contains(t))),sur:t?(t.closest("[data-anker]")?.getAttribute("data-anker")||String(t.className).split(" ")[0]):"null",w:Math.round(q.width),h:Math.round(q.height)};});
   if(!r) return "invisible"; if(!r.ok) return "couvert:"+r.sur; await tap(r.x,r.y); await pa.waitForTimeout(500); return "ok "+r.w+"x"+r.h; };
 const pop=()=>pa.evaluate(()=>{const p=document.querySelector("#komm-maquette .km-pop"); if(!p) return null; const q=p.getBoundingClientRect(); return {box:[Math.round(q.left),Math.round(q.top),Math.round(q.right),Math.round(q.bottom)],in:q.left>=0&&q.top>=0&&q.right<=innerWidth&&q.bottom<=innerHeight,items:[...p.querySelectorAll("button,[role=menuitem]")].map(b=>(b.innerText||b.getAttribute("aria-label")||"").trim().slice(0,28))};});
 const out=[];
 try {
 await pa.clock.setFixedTime(new Date("2026-11-12T10:00:00+01:00"));
 await pa.goto(`http://127.0.0.1:${PORT}/?dev=dispo&welt=komm`,{waitUntil:"domcontentloaded"}); await pa.waitForSelector(".pw-tile, .side-grp-items",{timeout:120000}); if(await pa.$(".pw-tile")) await pa.$eval(".pw-tile",e=>e.click());
 await pa.waitForSelector('[data-view="showroom"]',{state:"attached"}); await pa.$eval('[data-view="showroom"]',e=>e.click()); await pa.waitForTimeout(600);
 for (const a of ["zentrale.kommunikation.showroom","zentrale.kommunikation.team.showroom"]){const t=await pa.$(`[data-anker="${a}"]`); if(t){await t.evaluate(e=>e.click()); await pa.waitForTimeout(500);}}
 await pa.waitForSelector("#komm-maquette.teamapp",{state:"attached"}); await pa.waitForTimeout(800);
 // B1 : ⋮ d'une ligne → menu ; tap dehors (zone vide en bas à gauche du fil/liste) → fermé, la vue n'a pas bougé
 const ANK=process.env.ANK||"team.zeile.menue.team"; if(process.env.ANK){ await tapSel('#komm-maquette [data-anker="team.zeile.team"]'); await pa.waitForTimeout(600);} const t1=await tapSel(`#komm-maquette ${ANK.startsWith(".")||ANK.startsWith("[")?ANK:`[data-anker="${ANK}"]`}`); const p1=await pop();
 let b1=`⋮ligne ${t1} menu=${p1?(p1.in?"dans l'écran":"HORS "+p1.box.join(",")):"NON"}`;
 if(p1){ const v0=await pa.evaluate(()=>document.querySelector("#komm-maquette .app").getAttribute("data-view")); const pt=await pa.evaluate(()=>{const p=document.querySelector("#komm-maquette .km-pop").getBoundingClientRect(); // un point hors du menu, dans la liste
     const cands=[[12,innerHeight*0.55],[innerWidth-12,innerHeight*0.3],[innerWidth/2,Math.min(innerHeight-60,p.bottom+40)],[innerWidth/2,Math.max(70,p.top-30)]]; for(const [x,y] of cands){ if(x<p.left||x>p.right||y<p.top||y>p.bottom) return [x,y]; } return [5,innerHeight-5];});
   const sousPt=await pa.evaluate(([x,y])=>{const t=document.elementFromPoint(x,y); return t?String(t.className).split(" ")[0]:"null";},pt);
   await tap(pt[0],pt[1]); await pa.waitForTimeout(500); const p1b=await pop(); const v1=await pa.evaluate(()=>document.querySelector("#komm-maquette .app").getAttribute("data-view"));
   b1+=` → tap dehors (${Math.round(pt[0])},${Math.round(pt[1])} sur ${sousPt}) : menu ${p1b?"RESTE":"fermé"}, vue ${v0}→${v1}`;
   // 2e toucher sur l'ancre ferme
   await tapSel(`#komm-maquette ${ANK.startsWith(".")||ANK.startsWith("[")?ANK:`[data-anker="${ANK}"]`}`); const p1c=!!(await pop()); const t1d=await tapSel(`#komm-maquette ${ANK.startsWith(".")||ANK.startsWith("[")?ANK:`[data-anker="${ANK}"]`}`); const p1d=!!(await pop());
   b1+=` ; ancre: ouvre=${p1c} 2e toucher=${t1d.split(" ")[0]} ferme=${!p1d}`; if(p1d) await pa.keyboard.press("Escape"); }
 out.push("B "+b1);
 // ouvrir le fil Ganzes Team au doigt
 const tz=await tapSel('#komm-maquette [data-anker="team.zeile.team"]'); await pa.waitForTimeout(700);
 // C : ＋ → menu → Anforderung
 let tp=await tapSel('#komm-maquette [data-anker="team.anhang"]'); if(tp==="invisible"){ const tt=await tapSel('#komm-maquette [data-anker="team.typen.umschalten"]'); tp="(paysage: ＋types "+tt+" puis 📎 "+(await tapSel('#komm-maquette [data-anker="team.anhang.typen"]'))+")"; } const p2=await pop();
 let c=`＋ ${tp} menu=${p2?(p2.in?"ok":"HORS "+p2.box.join(","))+" ["+p2.items.join(" | ")+"]":"NON"}`;
 if(p2){ await pa.screenshot({path:`${AUS}/plus-${w}x${h}.png`});
   const it=await pa.evaluate(()=>{const p=document.querySelector("#komm-maquette .km-pop"); const b=[...p.querySelectorAll("button,[role=menuitem]")].find(x=>/Anforderung/.test(x.innerText)); if(!b) return null; const q=b.getBoundingClientRect(); const x=q.left+q.width/2,y=q.top+q.height/2; const t=document.elementFromPoint(x,y); return {x,y,h:Math.round(q.height),ok:!!(t&&(t===b||b.contains(t)))};});
   if(it&&it.ok){ await tap(it.x,it.y); await pa.waitForTimeout(1200);
     const f=await pa.evaluate(()=>{const v=document.querySelector("#komm-maquette .app")?.getAttribute("data-view"); const left=document.querySelector("#komm-maquette #left"); const form=left&&left.querySelector("form, .anf-neu, [data-anker*='anf'], textarea, select, input"); const W=innerWidth;
       const fields=[...(left?left.querySelectorAll("input, select, textarea, button[type=submit]"):[])].filter(e=>e.getClientRects().length); const hors=fields.filter(e=>{const q=e.getBoundingClientRect(); return q.right>W+1||q.left<-1;}).length;
       const txt=(left?.innerText||""); return {v,form:!!form,nF:fields.length,hors,quer:document.scrollingElement.scrollWidth>W+1,bezug:/Ganzes Team|Team|Bezug|Quelle|aus dem Chat/i.test(txt)?((txt.match(/[^\n]*(Ganzes Team|Bezug|Quelle|aus dem Chat)[^\n]*/i)||[""])[0].slice(0,60)):"—"};});
     await pa.screenshot({path:`${AUS}/anf-${w}x${h}.png`});
     // premier champ au doigt
     const ch=await pa.evaluate(()=>{const left=document.querySelector("#komm-maquette #left"); const e=[...left.querySelectorAll("input:not([type=hidden]), select, textarea")].find(x=>x.getClientRects().length); if(!e) return null; e.scrollIntoView({block:"center",behavior:"instant"}); const q=e.getBoundingClientRect(); const x=q.left+Math.min(q.width/2,40),y=q.top+q.height/2; const t=document.elementFromPoint(x,y); return {x,y,ok:!!(t&&(t===e||e.contains(t)||t.closest("label")?.contains(e))),lbl:e.getAttribute("aria-label")||e.name||e.tagName};});
     let chs="—"; if(ch){ await tap(ch.x,ch.y); await pa.waitForTimeout(300); chs=`${ch.lbl}: ${ch.ok?"reçoit":"COUVERT"} focus=${await pa.evaluate(()=>document.activeElement?.tagName)}`; }
     c+=` → Anforderung (${it.h}px) : vue ${f.v}, formulaire ${f.form?"oui":"NON"} (${f.nF} champs, ${f.hors} hors écran, quer=${f.quer}), bezug «${f.bezug}», 1er champ ${chs}`;
   } else c+=" → entrée Anforderung "+(it?"COUVERTE":"ABSENTE"); }
 out.push("C "+c);
 } catch(e){ out.push("ÉCHEC "+String(e).slice(0,200)); }
 console.log(`${w}x${h} ${touch?"(doigt)":"(souris)"}`); for(const o of out) console.log("   ",o); await ctx.close(); }
await b.close();
