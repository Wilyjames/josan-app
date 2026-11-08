import { chromium } from "playwright";
const PORT=+process.argv[2], AUS=process.argv[3]; const b=await chromium.launch();
const GEO=()=>{const d=document.querySelector(".maapp details.mx-q-stretch"); if(!d) return null; const s=d.querySelector(":scope>summary"); const S=s.getBoundingClientRect(); const ah=parseFloat(getComputedStyle(s,"::after").height); const top=S.top+S.height/2-ah/2, bot=S.top+S.height/2+ah/2;
 const inter=[...document.querySelectorAll(".maapp button, .maapp a[href], .maapp summary, .maapp input, .maapp [role=button], .maapp label")].filter(e=>e!==s&&!s.contains(e)&&e.getClientRects().length&&!e.closest("details.mx-q-stretch>summary"));
 const vo=inter.map(e=>({e,q:e.getBoundingClientRect()})).filter(({q})=>q.width&&q.right>S.left&&q.left<S.right&&q.bottom>top-30&&q.top<bot+30&&(q.bottom<=S.top+1||q.top>=S.bottom-1));
 window.__v=vo.map(v=>v.e);
 return {S:[Math.round(S.top),Math.round(S.bottom)],after:[Math.round(top),Math.round(bot),Math.round(ah)],v:vo.map(({e,q})=>({t:(e.getAttribute("data-anker")||e.getAttribute("aria-label")||e.innerText||e.tagName).trim().replace(/\s+/g," ").slice(0,30),q:[Math.round(q.top),Math.round(q.bottom)],chev:Math.max(0,Math.round(Math.min(q.bottom,bot)-Math.max(q.top,top)))}))};};
for (const [w,h] of (process.env.G||"320x568,390x844,768x1024,1440x900").split(",").map(s=>s.split("x").map(Number))) {
 const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:true,timezoneId:"Europe/Berlin",locale:"de-DE"}); const p=await ctx.newPage();
 const prep=async(etat)=>{ await p.clock.setFixedTime(new Date("2026-11-12T10:00:00+01:00"));
  await p.goto(`http://127.0.0.1:${PORT}/?dev=ma&welt=palette&mid=ma-13`); await p.waitForSelector(".maapp",{timeout:90000}); await p.waitForTimeout(1800);
  for (const x of await p.locator(".nbell-ruf-x").all()) await x.click().catch(()=>{});
  await p.locator(".maapp nav button, .maapp .mx-side button").filter({hasText:"Plan"}).first().click(); await p.waitForTimeout(1500);
  if (!(await p.locator(".mx-sd-links").first().isVisible().catch(()=>false))) { await p.locator('[data-anker="ma-plan-karte"]').first().click(); await p.waitForTimeout(1000); }
  const det=p.locator(".maapp details.mx-q-stretch").first(); if(!(await det.count())) return null;
  await det.evaluate((d,o)=>{d.open=o;},etat==="ouvert"); await det.evaluate(e=>e.scrollIntoView({block:"center",behavior:"instant"})); await p.waitForTimeout(300);
  return p.evaluate(GEO); };
 try {
 for (const etat of ["fermé","ouvert"]) {
  const geo=await prep(etat); if(!geo){ console.log(`${w}x${h} ${etat}: PSA ABSENT`); continue; }
  await p.screenshot({path:`${AUS}/psa-${w}x${h}-${etat}.png`});
  console.log(`${w}x${h} PSA ${etat}: summary ${geo.S.join("-")} ::after ${geo.after[0]}-${geo.after[1]} (${geo.after[2]}px) | voisins: ${geo.v.map(v=>v.t+" "+v.q.join("-")+" chev "+v.chev).join(" ; ")||"aucun"}`);
  for (let i=0;i<geo.v.length;i++) for (const ou of ["centre","bord"]) {
   if(ou==="bord"&&geo.v[i].chev===0) continue;
   const g2=await prep(etat); if(!g2||g2.v.length<=i){ console.log("    (re-prep différent)"); continue; }
   const pt=await p.evaluate(([i,ou,S])=>{const e=window.__v[i]; const q=e.getBoundingClientRect(); const y= ou==="centre"? q.top+q.height/2 : (q.bottom<=S[0]+1 ? q.bottom-3 : q.top+3); return [q.left+Math.min(q.width/2,60),y];},[i,ou,g2.S]);
   await p.evaluate((i)=>{window.__hit=null; const e=window.__v[i]; const d=document.querySelector(".maapp details.mx-q-stretch"); window.__open0=d.open; const f=(ev)=>{ if(!window.__hit) window.__hit = (e.contains(ev.target)||ev.target===e) ? "voisin" : (ev.target.closest("details.mx-q-stretch>summary") ? "PSA" : (String(ev.target.className).split(" ")[0]||ev.target.tagName)); ev.stopPropagation(); ev.preventDefault(); }; window.addEventListener("click",f,{capture:true,once:true});},i);
   const sous=await p.evaluate(([x,y])=>{const t=document.elementFromPoint(x,y); return t?(t.closest("details.mx-q-stretch>summary")?"PSA":(String(t.className).split(" ")[0]||t.tagName)):"null";},pt);
   await p.touchscreen.tap(pt[0],pt[1]); await p.waitForTimeout(300);
   const r=await p.evaluate(()=>window.__hit);
   console.log(`     ${g2.v[i].t} [${ou} y=${Math.round(pt[1])}, chevauchement ${g2.v[i].chev}px] sous=${sous} → ${r}`);
  }
 }
 } catch(e){ console.log(`${w}x${h} ÉCHEC`,String(e).slice(0,200)); }
 await ctx.close(); }
await b.close();
