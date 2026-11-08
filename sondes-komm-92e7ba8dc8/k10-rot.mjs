import { chromium } from "playwright";
const PORT=+process.argv[2]; const b=await chromium.launch();
for (const [pw,ph] of [[375,667],[390,844],[414,896]]) { const pa=await (await b.newContext({viewport:{width:pw,height:ph},timezoneId:"Europe/Berlin",locale:"de-DE"})).newPage();
await pa.clock.setFixedTime(new Date("2026-11-12T10:00:00+01:00"));
await pa.goto(`http://127.0.0.1:${PORT}/?dev=dispo&welt=komm`,{waitUntil:"domcontentloaded"}); await pa.waitForSelector(".pw-tile, .side-grp-items",{timeout:120000}); if(await pa.$(".pw-tile")) await pa.$eval(".pw-tile",e=>e.click());
await pa.waitForSelector('[data-view="showroom"]',{state:"attached"}); await pa.$eval('[data-view="showroom"]',e=>e.click()); await pa.waitForTimeout(600);
for (const a of ["zentrale.kommunikation.showroom","zentrale.kommunikation.team.showroom"]){const t=await pa.$(`[data-anker="${a}"]`); if(t){await t.evaluate(e=>e.click()); await pa.waitForTimeout(500);}}
await pa.waitForSelector("#komm-maquette.teamapp",{state:"attached"}); await pa.waitForTimeout(1000);
const z=await pa.$('[data-anker="team.zeile.team"]'); await z.evaluate(e=>e.scrollIntoView({block:"center"})); const zb=await z.boundingBox(); await pa.mouse.click(zb.x+zb.width/2,zb.y+zb.height/2); await pa.waitForTimeout(1000);
await pa.setViewportSize({width:ph,height:pw}); await pa.waitForTimeout(1000);
console.log("vue après rotation",await pa.evaluate(()=>document.querySelector("#komm-maquette .app")?.getAttribute("data-view")),"form",await pa.$$eval("#komm-maquette form.comp",l=>l.length),"ta",await pa.$$eval("#komm-maquette textarea",l=>l.length)); await pa.screenshot({path:"/tmp/claude-0/-home-user-josan-app/75ae33e1-4177-5c7a-aefa-68f3dc8fa2e5/scratchpad/resp/k10/rot-"+pw+".png"});
for (const sc of ["max","0"]) { await pa.evaluate((sc)=>window.scrollTo(0,sc==="max"?document.scrollingElement.scrollHeight:0),sc); await pa.waitForTimeout(400);
 if(!(await pa.$("#komm-maquette form.comp textarea"))){console.log("pas de saisie");break;} await pa.locator("#komm-maquette form.comp textarea").first().fill("Rot "+sc); await pa.waitForTimeout(300);
 const g=await pa.locator("#komm-maquette form.comp button.ib.go").first().boundingBox(); const n0=await pa.$$eval("#komm-maquette #msgs [data-m]",l=>l.length);
 const inV=g&&g.y>=0&&g.y+g.height<=pw; if(!inV){console.log(`${pw}x${ph}→${ph}x${pw} scroll=${sc} ➤ HORS fenêtre`,JSON.stringify(g));continue;}
 await pa.mouse.click(g.x+g.width/2,g.y+g.height/2); await pa.waitForTimeout(900);
 const n1=await pa.$$eval("#komm-maquette #msgs [data-m]",l=>l.length); const jo=await pa.evaluate(()=>!!document.querySelector(".jd-panel, [role=dialog]"));
 console.log(`${pw}x${ph}→${ph}x${pw} scroll=${sc} ➤x${Math.round(g.x)} envoyé ${n1>n0?"OUI":"NON"} Josan ${jo}`); if(jo) await pa.keyboard.press("Escape"); }
await pa.context().close(); }
await b.close();
