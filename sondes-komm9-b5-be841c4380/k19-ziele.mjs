import { chromium } from "playwright";
const PORT=+process.argv[2]; const b=await chromium.launch();
for (const [w,h,mob] of [[390,844,true],[844,390,true],[768,1024,true],[1440,900,false]]) { const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:mob,isMobile:mob,timezoneId:"Europe/Berlin",locale:"de-DE"}); await ctx.addInitScript(()=>{try{localStorage.setItem("komm.team.kopf","auf")}catch{}}); const pa=await ctx.newPage();
 await pa.clock.setFixedTime(new Date("2026-11-12T10:00:00+01:00"));
 await pa.goto(`http://127.0.0.1:${PORT}/?dev=dispo&welt=komm`,{waitUntil:"domcontentloaded"}); await pa.waitForSelector(".pw-tile, .side-grp-items",{timeout:120000}); if(await pa.$(".pw-tile")) await pa.$eval(".pw-tile",e=>e.click());
 await pa.waitForSelector('[data-view="showroom"]',{state:"attached"}); await pa.$eval('[data-view="showroom"]',e=>e.click()); await pa.waitForTimeout(600);
 for (const a of ["zentrale.kommunikation.showroom","zentrale.kommunikation.team.showroom"]){const t=await pa.$(`[data-anker="${a}"]`); if(t){await t.evaluate(e=>e.click()); await pa.waitForTimeout(500);}}
 await pa.waitForSelector("#komm-maquette.teamapp",{state:"attached"}); await pa.waitForTimeout(800);
 const z=(sel)=>pa.$$eval(sel,l=>l.filter(e=>e.getClientRects().length).map(e=>{const q=e.getBoundingClientRect(); const a=getComputedStyle(e,"::after"); const aw=a.content&&a.content!=="none"?parseFloat(a.width)||0:0, ah=a.content&&a.content!=="none"?parseFloat(a.height)||0:0; return Math.round(Math.max(q.width,aw))+"x"+Math.round(Math.max(q.height,ah));}));
 const rail=await z("#komm-maquette #rail .rb"); const chips=await z("#komm-maquette .chips .chip");
 await pa.$eval('#komm-maquette [data-anker="team.zeile.team"]',e=>e.click()); await pa.waitForTimeout(1000);
 const reacts=await z("#komm-maquette .reacts button"); const chev=await z("#komm-maquette #msgs .chev"); const kopf=await z("#komm-maquette .chead button");
 const uniq=(a)=>[...new Set(a)].join(" ");
 console.log(`${w}x${h}${mob?" (tél.)":""}: rail ${uniq(rail)} | puces ${uniq(chips)||"—"} | réactions ${uniq(reacts)} | ⌄ ${uniq(chev)} | en-tête fil ${uniq(kopf)}`); await ctx.close(); }
await b.close();
