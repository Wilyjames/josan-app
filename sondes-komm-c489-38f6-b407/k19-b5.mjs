// KOMM-9 be84 · MJ-B5a au doigt réel (téléphone émulé : hasTouch + isMobile → (hover:none)) : ⌄ et appui long → menu → Markieren.
import { chromium } from "playwright";
const PORT=+process.argv[2], AUS=process.argv[3]; const b=await chromium.launch();
const G=(process.env.G||"320x568,390x844,568x320,667x375,844x390").split(",").map(s=>s.split("x").map(Number));
for (const [w,h] of G) {
 const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,timezoneId:"Europe/Berlin",locale:"de-DE"}); const pa=await ctx.newPage(); const cdp=await ctx.newCDPSession(pa);
 const tap=(x,y)=>pa.touchscreen.tap(x,y);
 const lang=async(x,y,ms=650,glisse=0)=>{ await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x,y}]}); if(glisse){ for(let i=1;i<=5;i++){ await pa.waitForTimeout(30); await cdp.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x,y:y-glisse*i/5}]}); } } await pa.waitForTimeout(ms); await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]}); await pa.waitForTimeout(400); };
 const menu=()=>pa.evaluate(()=>{const mn=document.querySelector("#komm-maquette .km-menu[role=menu]"); if(!mn) return null; const r=mn.getBoundingClientRect(); const ms=document.querySelector("#komm-maquette #msgs").getBoundingClientRect();
   const it=[...mn.querySelectorAll("button")].map(b=>{const q=b.getBoundingClientRect(); const e=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2); return {t:(b.getAttribute("data-anker")||b.innerText).slice(0,20),h:Math.round(q.height),w:Math.round(q.width),ok:!!(e&&(e===b||b.contains(e)))};});
   return {inFil:r.top>=ms.top-1&&r.bottom<=ms.bottom+1&&r.left>=ms.left-1&&r.right<=ms.right+1,box:[Math.round(r.top),Math.round(r.bottom)],fil:[Math.round(ms.top),Math.round(ms.bottom)],it};});
 const markieren=async()=>{ const m=await pa.$eval('#komm-maquette .km-menu [data-anker="team.markieren"]',b=>{const q=b.getBoundingClientRect(); return [q.left+q.width/2,q.top+q.height/2,b.innerText];}).catch(()=>null); if(!m) return "pas d'entrée"; await tap(m[0],m[1]); await pa.waitForTimeout(700); const t=await pa.evaluate(()=>[...document.querySelectorAll(".toast, .toasts *, [role=status]")].map(e=>e.innerText).filter(Boolean).join("|").slice(0,30)); const reste=await pa.evaluate(()=>!!document.querySelector("#komm-maquette .km-menu[role=menu]")); return `${m[2]}→«${t}»${reste?" menu RESTE":""}`; };
 const out=[];
 try {
 await pa.clock.setFixedTime(new Date("2026-11-12T10:00:00+01:00"));
 await pa.goto(`http://127.0.0.1:${PORT}/?dev=dispo&welt=komm`,{waitUntil:"domcontentloaded"}); await pa.waitForSelector(".pw-tile, .side-grp-items",{timeout:120000}); if(await pa.$(".pw-tile")) await pa.$eval(".pw-tile",e=>e.click());
 await pa.waitForSelector('[data-view="showroom"]',{state:"attached"}); await pa.$eval('[data-view="showroom"]',e=>e.click()); await pa.waitForTimeout(600);
 for (const a of ["zentrale.kommunikation.showroom","zentrale.kommunikation.team.showroom"]){const t=await pa.$(`[data-anker="${a}"]`); if(t){await t.evaluate(e=>e.click()); await pa.waitForTimeout(500);}}
 await pa.waitForSelector("#komm-maquette.teamapp",{state:"attached"}); await pa.waitForTimeout(800);
 const z=pa.locator('#komm-maquette [data-anker="team.zeile.team"]'); await z.evaluate(e=>e.scrollIntoView({block:"center",behavior:"instant"})); await pa.waitForTimeout(250); const zb=await z.boundingBox(); await tap(zb.x+zb.width/2,zb.y+zb.height/2); await pa.waitForTimeout(1100);
 out.push("hover:none="+await pa.evaluate(()=>matchMedia("(hover:none)").matches));
 for (const q of ["premier","dernier"]) {
  const sel=await pa.evaluate((q)=>{const l=[...document.querySelectorAll("#komm-maquette #msgs [data-m]")].filter(m=>m.querySelector(".chev")); const m=q==="dernier"?l[l.length-1]:l[0]; m.scrollIntoView({block:"center",behavior:"instant"}); return m.getAttribute("data-m");},q); await pa.waitForTimeout(300);
  const geo=await pa.evaluate((id)=>{const m=document.querySelector(`#komm-maquette [data-m="${id}"]`); const c=m.querySelector(".chev"); const r=c.getBoundingClientRect(); const a=getComputedStyle(c,"::after"); const zw=Math.max(r.width,parseFloat(a.width)||0), zh=Math.max(r.height,parseFloat(a.height)||0); const e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2); const t=(m.querySelector(".txt")||m.querySelector(".bub")).getBoundingClientRect();
    return {chev:[Math.round(r.width),Math.round(r.height)],zone:[Math.round(zw),Math.round(zh)],disp:getComputedStyle(c).display,ok:!!(e&&(e===c||c.contains(e))),cx:r.left+r.width/2,cy:r.top+r.height/2,tx:t.left+Math.min(t.width/2,50),ty:t.top+t.height/2};},sel);
  // (1) ⌄ au doigt
  let r1="⌄ "+geo.disp+" "+geo.chev.join("x")+" zone "+geo.zone.join("x");
  if(geo.disp!=="none"&&geo.ok){ await tap(geo.cx,geo.cy); await pa.waitForTimeout(500); const m=await menu(); r1+= m?` → menu ${m.inFil?"dans le fil":"HORS fil "+m.box.join("-")+"/"+m.fil.join("-")}; entrées ${m.it.filter(i=>!i.ok).length?"COUVERTES "+m.it.filter(i=>!i.ok).map(i=>i.t).join("/"):"ok"}, h ${[...new Set(m.it.map(i=>i.h))].join("/")} ; Markieren ${await markieren()}`:" → menu NON"; if(await menu()) await pa.keyboard.press("Escape"); }
  else r1+=" → "+(geo.ok?"":"couvert");
  // (2) appui long sur le texte de la bulle
  await pa.evaluate((id)=>document.querySelector(`#komm-maquette [data-m="${id}"]`).scrollIntoView({block:"center",behavior:"instant"}),sel); await pa.waitForTimeout(200);
  const g2=await pa.evaluate((id)=>{const m=document.querySelector(`#komm-maquette [data-m="${id}"]`); const t=(m.querySelector(".txt")||m.querySelector(".bub")).getBoundingClientRect(); return [t.left+Math.min(t.width/2,50),t.top+t.height/2];},sel);
  await lang(g2[0],g2[1]); const m2=await menu(); let r2="appui long → "+(m2?`menu ${m2.inFil?"dans le fil":"HORS fil"} ; Markieren ${await markieren()}`:"menu NON");
  if(await menu()) await pa.keyboard.press("Escape");
  // (3) tap court : pas de menu ; (4) glissé de 40 px pendant l'appui : pas de menu
  await tap(g2[0],g2[1]); await pa.waitForTimeout(500); const m3=!!(await menu()); if(m3) await pa.keyboard.press("Escape");
  await lang(g2[0],g2[1],600,40); const m4=!!(await menu()); if(m4) await pa.keyboard.press("Escape");
  out.push(`${q}: ${r1} | ${r2} | tap court → menu ${m3?"OUVERT (!)":"non"} | glissé → menu ${m4?"OUVERT (!)":"non"}`);
  await pa.screenshot({path:`${AUS}/b5-${w}x${h}-${q}.png`});
 }
 } catch(e){ out.push("ÉCHEC "+String(e).slice(0,200)); }
 console.log(`${w}x${h} (téléphone)`); for(const o of out) console.log("   ",o); await ctx.close(); }
await b.close();
