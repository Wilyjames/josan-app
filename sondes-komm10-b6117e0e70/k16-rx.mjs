import { chromium } from "playwright";
const PORT=+process.argv[2], AUS=process.argv[3]; const b=await chromium.launch();
for (const [w,h] of (process.env.G||"390x844").split(",").map(s=>s.split("x").map(Number))) {
const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:false,timezoneId:"Europe/Berlin",locale:"de-DE"}); const pa=await ctx.newPage();
await pa.clock.setFixedTime(new Date("2026-11-12T10:00:00+01:00"));
await pa.goto(`http://127.0.0.1:${PORT}/?dev=dispo&welt=komm`,{waitUntil:"domcontentloaded"}); await pa.waitForSelector(".pw-tile, .side-grp-items",{timeout:120000}); if(await pa.$(".pw-tile")) await pa.$eval(".pw-tile",e=>e.click());
await pa.waitForSelector('[data-view="showroom"]',{state:"attached"}); await pa.$eval('[data-view="showroom"]',e=>e.click()); await pa.waitForTimeout(600);
for (const a of ["zentrale.kommunikation.showroom","zentrale.kommunikation.team.showroom"]){const t=await pa.$(`[data-anker="${a}"]`); if(t){await t.evaluate(e=>e.click()); await pa.waitForTimeout(500);}}
await pa.waitForSelector("#komm-maquette.teamapp",{state:"attached"}); await pa.waitForTimeout(800);
await pa.$eval('[data-anker="team.zeile.team"]',e=>e.click()); await pa.waitForTimeout(1200);
for (const q of ["premier","dernier"]) {
 const st=async()=>pa.evaluate((q)=>{const l=[...document.querySelectorAll("#komm-maquette #msgs [data-m]")].filter(m=>m.querySelector(".react-btn")); const m=q==="dernier"?l[l.length-1]:l[0]; const r=m.querySelector(".react-btn"); const c=m.querySelector(".chev"); const R=r.getBoundingClientRect(); return {n:l.length,id:m.getAttribute("data-m"),rx:getComputedStyle(r).display+" "+Math.round(R.width)+"x"+Math.round(R.height)+" @"+Math.round(R.left)+","+Math.round(R.top),chev:getComputedStyle(c).display,menu:!!document.querySelector("#komm-maquette .km-menu[role=menu]"),cx:R.left+R.width/2,cy:R.top+R.height/2};},q);
 await pa.evaluate((q)=>{const l=[...document.querySelectorAll("#komm-maquette #msgs [data-m]")].filter(m=>m.querySelector(".react-btn")); const m=q==="dernier"?l[l.length-1]:l[0]; m.scrollIntoView({block:"center",behavior:"instant"});},q); await pa.waitForTimeout(300);
 const s0=await st();
 const bb=await pa.evaluate((id)=>{const m=document.querySelector(`#komm-maquette [data-m="${id}"]`); const t=m.querySelector(".bub")||m; const r=t.getBoundingClientRect(); return [r.left+Math.min(r.width/2,40),r.top+r.height/2];},s0.id);
 await pa.touchscreen.tap(bb[0],bb[1]); await pa.waitForTimeout(400); const s1=await st();
 let s2=null; if(s1.rx.startsWith("grid")||s1.rx.startsWith("flex")||s1.rx.startsWith("block")){ await pa.touchscreen.tap(s1.cx,s1.cy); await pa.waitForTimeout(500); s2=await st(); await pa.screenshot({path:`${AUS}/rx-${w}x${h}-${q}.png`}); await pa.touchscreen.tap(5,5);}
 else await pa.screenshot({path:`${AUS}/rx-${w}x${h}-${q}.png`});
 console.log(`${w}x${h} ${q}: avant tap ${s0.rx} (chev ${s0.chev}) | après tap bulle ${s1.rx} (chev ${s1.chev}) menu=${s1.menu} | après tap Reagieren: ${s2?("menu="+s2.menu):"—"}`);
}
await ctx.close(); }
await b.close();
