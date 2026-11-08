import { chromium } from "playwright";
const PORT=+process.argv[2]; const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:320,height:568},timezoneId:"Europe/Berlin",locale:"de-DE"}); await ctx.addInitScript(()=>{try{localStorage.setItem("komm.team.kopf","auf")}catch{}}); const pa=await ctx.newPage();
await pa.clock.setFixedTime(new Date("2026-11-12T10:00:00+01:00"));
await pa.goto(`http://127.0.0.1:${PORT}/?dev=dispo&welt=komm`,{waitUntil:"domcontentloaded"}); await pa.waitForSelector(".pw-tile, .side-grp-items",{timeout:120000}); if(await pa.$(".pw-tile")) await pa.$eval(".pw-tile",e=>e.click());
await pa.waitForSelector('[data-view="showroom"]',{state:"attached"}); await pa.$eval('[data-view="showroom"]',e=>e.click()); await pa.waitForTimeout(600);
for (const a of ["zentrale.kommunikation.showroom","zentrale.kommunikation.team.showroom"]){const t=await pa.$(`[data-anker="${a}"]`); if(t){await t.evaluate(e=>e.click()); await pa.waitForTimeout(500);}}
await pa.waitForSelector("#komm-maquette.teamapp",{state:"attached"}); await pa.waitForTimeout(800);
await pa.$eval('[data-anker="team.rail.set"]',e=>e.click()); await pa.waitForTimeout(700);
const r=await pa.evaluate(()=>[...document.querySelectorAll("#komm-maquette #left *")].filter(e=>{const q=e.getBoundingClientRect(); return q.width&&(q.right>innerWidth+1||q.left<-1)&&getComputedStyle(e).visibility!=="hidden";}).map(e=>{const q=e.getBoundingClientRect(); return {tag:e.tagName,cls:String(e.className).slice(0,40),anker:e.getAttribute("data-anker"),txt:(e.innerText||e.getAttribute("aria-label")||"").slice(0,40),x:[Math.round(q.left),Math.round(q.right)],y:Math.round(q.top),par:String(e.parentElement.className).slice(0,40)};}));
console.log(JSON.stringify(r,null,0)); if(r[0]){ await pa.evaluate((y)=>window.scrollTo(0,y-200),r[0].y+scrollY); await pa.waitForTimeout(200);} await pa.screenshot({path:process.argv[3]}); await b.close();
