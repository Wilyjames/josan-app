// Menu de la bulle au vrai tap (écran tactile sous 1024, souris au-delà) : ouvrir par ⌄ (Nachrichtenmenü), menu entier à l'écran,
// « Markieren » reçoit le tap → toast, menu fermé ; rouvrir → « Markierung entfernen » ; retirer. Bulles en bas du fil (paysage).
import { chromium } from "playwright";
const PORT=+process.argv[2], AUS=process.argv[3]; const b=await chromium.launch();
const G=(process.env.G||"320x568,390x844,568x320,667x375,844x390,896x414,1024x768,1440x900").split(",").map(s=>s.split("x").map(Number));
for (const sch of (process.env.TH||"light").split(",")) for (const [w,h] of G) { const touch=w<1024;
 const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:touch,colorScheme:sch,timezoneId:"Europe/Berlin",locale:"de-DE"}); const pa=await ctx.newPage();
 pa.on("pageerror",e=>console.log("PAGEERROR",String(e).slice(0,200)));
 const tap=async(x,y)=>touch?pa.touchscreen.tap(x,y):pa.mouse.click(x,y);
 try {
 await pa.clock.setFixedTime(new Date("2026-11-12T10:00:00+01:00"));
 await pa.goto(`http://127.0.0.1:${PORT}/?dev=dispo&welt=komm`,{waitUntil:"domcontentloaded"}); await pa.waitForSelector(".pw-tile, .side-grp-items",{timeout:120000}); if(await pa.$(".pw-tile")) await pa.$eval(".pw-tile",e=>e.click());
 await pa.waitForSelector('[data-view="showroom"]',{state:"attached"});
 if ((sch==="dark") !== await pa.evaluate(()=>document.documentElement.getAttribute("data-theme")==="dark")) { await pa.$eval('button[aria-label="Hell / Dunkel"], button[title="Hell / Dunkel"]',e=>e.click()); await pa.waitForTimeout(400); }
 await pa.$eval('[data-view="showroom"]',e=>e.click()); await pa.waitForTimeout(600);
 for (const a of ["zentrale.kommunikation.showroom","zentrale.kommunikation.team.showroom"]){const t=await pa.$(`[data-anker="${a}"]`); if(t){await t.evaluate(e=>e.click()); await pa.waitForTimeout(500);}}
 await pa.waitForSelector("#komm-maquette.teamapp",{state:"attached"}); await pa.waitForTimeout(800);
 await pa.$eval('[data-anker="team.zeile.team"]',e=>e.click()); await pa.waitForTimeout(1200);
 const out=[];
 for (const quelle of ["dernier","premier"]) {
  // la bulle visée : la dernière (en bas, près de la saisie) puis la première visible en haut
  { const bb=await pa.evaluate((q)=>{const ms=document.querySelector("#komm-maquette #msgs"); const l=[...ms.querySelectorAll("[data-m]")].filter(m=>m.querySelector(".chev")); const m=q==="dernier"?l[l.length-1]:l[0]; m.scrollIntoView({block:q==="dernier"?"end":"start",behavior:"instant"}); const t=m.querySelector(".txt")||m.querySelector(".bub")||m; const r=t.getBoundingClientRect(); return [r.left+Math.min(r.width/2,40),r.top+r.height/2];},quelle); if(touch){ await pa.touchscreen.tap(bb[0],bb[1]); } else { await pa.mouse.move(bb[0],bb[1]); } await pa.waitForTimeout(400); const ouvert=await pa.evaluate(()=>!!document.querySelector("#komm-maquette .km-menu[role=menu]")); if(ouvert) out.push(quelle+": tap sur la bulle OUVRE le menu"); }
  const info=await pa.evaluate((q)=>{const ms=document.querySelector("#komm-maquette #msgs"); const l=[...ms.querySelectorAll("[data-m]")].filter(m=>m.querySelector(".chev")); if(!l.length) return null; const m=q==="dernier"?l[l.length-1]:l[0];
   const c=m.querySelector(".chev"); const r=c.getBoundingClientRect(); const s=getComputedStyle(c); const M=ms.getBoundingClientRect();
   const e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2); return {id:m.getAttribute("data-m"),x:r.left+r.width/2,y:r.top+r.height/2,w:Math.round(r.width),h:Math.round(r.height),vis:s.opacity+"/"+s.visibility+"/"+s.display,dans:r.top>=M.top-1&&r.bottom<=M.bottom+1,sous:e&&(e===c||c.contains(e))?"ok":(e?String(e.className).split(" ")[0]:"null")};},quelle);
  if(!info){out.push(quelle+":pas de ⌄"); continue;}
  await tap(info.x,info.y); await pa.waitForTimeout(500);
  const menu=await pa.evaluate(()=>{const mn=document.querySelector("#komm-maquette .km-menu[role=menu]"); if(!mn) return null; const r=mn.getBoundingClientRect(); const ms=document.querySelector("#komm-maquette #msgs").getBoundingClientRect(); const it=[...mn.querySelectorAll("button")].map(b=>{const q=b.getBoundingClientRect(); const e=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2); return {t:(b.getAttribute("data-anker")||b.innerText).slice(0,22),h:Math.round(q.height),ok:!!(e&&(e===b||b.contains(e))),in:q.top>=0&&q.bottom<=innerHeight&&q.left>=0&&q.right<=innerWidth};});
   return {box:[Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom)],inEcran:r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth,inFil:r.top>=ms.top-1&&r.bottom<=ms.bottom+1,items:it};});
  if(!menu){out.push(`${quelle}:⌄ ${info.w}x${info.h} ${info.vis} sous=${info.sous} → MENU NON OUVERT`); continue;}
  await pa.screenshot({path:`${AUS}/menu-${sch}-${w}x${h}-${quelle}.png`});
  const mk=menu.items.find(i=>i.t==="team.markieren");
  let mres="pas d'entrée Markieren";
  if(mk){ const r=await pa.$eval('#komm-maquette .km-menu [data-anker="team.markieren"]',b=>{const q=b.getBoundingClientRect(); return [q.left+q.width/2,q.top+q.height/2,b.innerText];});
   await tap(r[0],r[1]); await pa.waitForTimeout(700);
   const t1=await pa.evaluate(()=>({toast:[...document.querySelectorAll(".toast, .toasts *, [role=status]")].map(e=>e.innerText).filter(Boolean).join("|").slice(0,40), menu:!!document.querySelector("#komm-maquette .km-menu[role=menu]")}));
   // rouvrir
   const c2=await pa.evaluate((id)=>{const c=document.querySelector(`#komm-maquette [data-m="${id}"] .chev`); const r=c.getBoundingClientRect(); return [r.left+r.width/2,r.top+r.height/2];},info.id);
   await tap(c2[0],c2[1]); await pa.waitForTimeout(500);
   const lab=await pa.evaluate(()=>document.querySelector('#komm-maquette .km-menu [data-anker="team.markieren"]')?.innerText||"—");
   // retirer
   const r3=await pa.$eval('#komm-maquette .km-menu [data-anker="team.markieren"]',b=>{const q=b.getBoundingClientRect(); return [q.left+q.width/2,q.top+q.height/2];}).catch(()=>null);
   if(r3){ await tap(r3[0],r3[1]); await pa.waitForTimeout(600);} 
   const lab2=await (async()=>{await tap(c2[0],c2[1]); await pa.waitForTimeout(400); const l=await pa.evaluate(()=>document.querySelector('#komm-maquette .km-menu [data-anker="team.markieren"]')?.innerText||"—"); await pa.keyboard.press("Escape"); await pa.waitForTimeout(200); const still=await pa.evaluate(()=>!!document.querySelector("#komm-maquette .km-menu[role=menu]")); if(still){await tap(c2[0],c2[1]); await pa.waitForTimeout(300);} return l+(still?" (Échap ne ferme pas)":"");})();
   mres=`${r[2]}→toast «${t1.toast}» menu ${t1.menu?"RESTE":"fermé"} → rouvert «${lab}» → retiré → «${lab2}»`; }
  const ko=[]; if(info.sous!=="ok") ko.push("⌄ couvert "+info.sous); if(info.w<44||info.h<44) ko.push(`⌄ ${info.w}x${info.h}`); if(!menu.inEcran) ko.push("menu hors écran "+menu.box.join(",")); if(menu.items.some(i=>!i.ok||!i.in)) ko.push("entrée couverte/hors "+menu.items.filter(i=>!i.ok||!i.in).map(i=>i.t).join("/")); if(menu.items.some(i=>i.h<44&&!/^.{1,2}$/.test(i.t))) ko.push("entrée<44 "+menu.items.filter(i=>i.h<44).map(i=>i.t+":"+i.h).join("/"));
  out.push(`${quelle}:${ko.length?"ROUGE["+ko.join("; ")+"]":"ok"} {⌄ ${info.w}x${info.h} ${info.vis}; menu ${menu.box.join(",")} ${menu.inFil?"dans fil":"déborde du fil"}; ${mres}}`);
 }
 console.log(sch,`${w}x${h}`,touch?"(tactile)":"(souris)"); for(const o of out) console.log("   ",o);
 } catch(e){ console.log(sch,`${w}x${h}`,"ÉCHEC",String(e).slice(0,200)); }
 await ctx.close(); }
await b.close();
