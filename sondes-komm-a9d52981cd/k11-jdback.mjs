import { chromium } from "playwright";
const PORT=+process.argv[2]; const b=await chromium.launch();
for (const [w,h] of [[568,320],[667,375],[844,390],[896,414],[390,844]]) { const pa=await (await b.newContext({viewport:{width:w,height:h},timezoneId:"Europe/Berlin",locale:"de-DE"})).newPage();
await pa.clock.setFixedTime(new Date("2026-11-12T10:00:00+01:00"));
await pa.goto(`http://127.0.0.1:${PORT}/?dev=dispo&welt=komm`,{waitUntil:"domcontentloaded"}); await pa.waitForSelector(".pw-tile, .side-grp-items",{timeout:120000}); if(await pa.$(".pw-tile")) await pa.$eval(".pw-tile",e=>e.click());
await pa.waitForSelector('[data-view="showroom"]',{state:"attached"}); await pa.$eval('[data-view="showroom"]',e=>e.click()); await pa.waitForTimeout(600);
for (const a of ["zentrale.kommunikation.showroom","zentrale.kommunikation.team.showroom"]){const t=await pa.$(`[data-anker="${a}"]`); if(t){await t.evaluate(e=>e.click()); await pa.waitForTimeout(500);}}
await pa.waitForSelector("#komm-maquette.teamapp",{state:"attached"}); await pa.waitForTimeout(800);
const jd=()=>pa.evaluate(()=>{const e=document.querySelector(".jd-knopf"); if(!e) return "absent"; const r=e.getBoundingClientRect(); return r.width?"visible":"rangé";});
const a0=await jd(); await pa.$eval('[data-anker="team.zeile.team"]',e=>e.click()); await pa.waitForTimeout(1000); const a1=await jd();
const bk=await (await pa.$("#komm-maquette .chead .back")).boundingBox(); await pa.mouse.click(bk.x+bk.width/2,bk.y+bk.height/2); await pa.waitForTimeout(900); const a2=await jd();
console.log(`${w}x${h} Josan liste:${a0} fil:${a1} retour:${a2} vue:${await pa.$eval("#komm-maquette .app",e=>e.getAttribute("data-view"))}`); await pa.context().close(); }
await b.close();
