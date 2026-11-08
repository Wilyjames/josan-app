import { chromium } from "playwright";
const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:390,height:844},hasTouch:true,timezoneId:"Europe/Berlin",locale:"de-DE"}); const pa=await ctx.newPage();
await pa.clock.setFixedTime(new Date("2026-11-12T10:00:00+01:00"));
await pa.goto(`http://127.0.0.1:5485/?dev=dispo&welt=komm`,{waitUntil:"domcontentloaded"}); await pa.waitForSelector(".pw-tile, .side-grp-items",{timeout:120000}); if(await pa.$(".pw-tile")) await pa.$eval(".pw-tile",e=>e.click());
await pa.waitForSelector('[data-view="showroom"]',{state:"attached"}); await pa.$eval('[data-view="showroom"]',e=>e.click()); await pa.waitForTimeout(600);
for (const a of ["zentrale.kommunikation.showroom","zentrale.kommunikation.team.showroom"]){const t=await pa.$(`[data-anker="${a}"]`); if(t){await t.evaluate(e=>e.click()); await pa.waitForTimeout(500);}}
await pa.waitForSelector("#komm-maquette.teamapp",{state:"attached"}); await pa.waitForTimeout(800);
await pa.$eval('[data-anker="team.zeile.team"]',e=>e.click()); await pa.waitForTimeout(1200);
await pa.$eval('#komm-maquette #msgs [data-m] .react-btn',e=>e.click()); await pa.waitForTimeout(400);
console.log("clic JS sur .react-btn caché → menu ouvert :", await pa.evaluate(()=>!!document.querySelector("#komm-maquette .km-menu[role=menu]")));
await b.close();
