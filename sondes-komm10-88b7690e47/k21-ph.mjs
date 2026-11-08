import { chromium } from "playwright";
const PORT=+process.argv[2]; const b=await chromium.launch();
for (const [w,h] of [[320,568],[360,640],[390,844]]) { const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:true,timezoneId:"Europe/Berlin",locale:"de-DE"}); const pa=await ctx.newPage();
 await pa.clock.setFixedTime(new Date("2026-11-12T10:00:00+01:00"));
 await pa.goto(`http://127.0.0.1:${PORT}/?dev=dispo&welt=komm`,{waitUntil:"domcontentloaded"}); await pa.waitForSelector(".pw-tile, .side-grp-items",{timeout:120000}); if(await pa.$(".pw-tile")) await pa.$eval(".pw-tile",e=>e.click());
 await pa.waitForSelector('[data-view="showroom"]',{state:"attached"}); await pa.$eval('[data-view="showroom"]',e=>e.click()); await pa.waitForTimeout(600);
 for (const a of ["zentrale.kommunikation.showroom","zentrale.kommunikation.team.showroom"]){const t=await pa.$(`[data-anker="${a}"]`); if(t){await t.evaluate(e=>e.click()); await pa.waitForTimeout(500);}}
 await pa.waitForSelector("#komm-maquette.teamapp",{state:"attached"}); await pa.waitForTimeout(800);
 await pa.$eval('#komm-maquette [data-anker="team.zeile.team"]',e=>e.click()); await pa.waitForTimeout(1000);
 const r=await pa.evaluate(()=>{const t=document.querySelector("#komm-maquette form.comp textarea"); const q=t.getBoundingClientRect(); const cs=getComputedStyle(t); return {w:Math.round(q.width),h:Math.round(q.height),sh:t.scrollHeight,ch:t.clientHeight,lh:cs.lineHeight,ph:t.placeholder,crowPR:getComputedStyle(t.closest(".crow")||t.parentElement).paddingRight};});
 console.log(`${w}x${h}:`,JSON.stringify(r)); await ctx.close(); }
await b.close();
