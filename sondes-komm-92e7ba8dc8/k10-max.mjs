import { chromium } from "playwright";
const PORT=+process.argv[2], AUS=process.argv[3]; const G=process.env.G.split(",").map(s=>s.split("x").map(Number));
const b=await chromium.launch();
for (const [w,h] of G){ const pa=await (await b.newContext({viewport:{width:w,height:h},timezoneId:"Europe/Berlin",locale:"de-DE"})).newPage();
await pa.clock.setFixedTime(new Date("2026-11-12T10:00:00+01:00"));
await pa.goto(`http://127.0.0.1:${PORT}/?dev=dispo&welt=komm`,{waitUntil:"domcontentloaded"}); await pa.waitForSelector(".pw-tile, .side-grp-items",{timeout:120000}); if(await pa.$(".pw-tile")) await pa.$eval(".pw-tile",e=>e.click());
await pa.waitForSelector('[data-view="showroom"]',{state:"attached"}); await pa.$eval('[data-view="showroom"]',e=>e.click()); await pa.waitForTimeout(600);
for (const a of ["zentrale.kommunikation.showroom","zentrale.kommunikation.team.showroom"]){const t=await pa.$(`[data-anker="${a}"]`); if(t){await t.evaluate(e=>e.click()); await pa.waitForTimeout(500);}}
await pa.waitForSelector("#komm-maquette.teamapp",{state:"attached"}); await pa.waitForTimeout(1000);
const z=await pa.$('[data-anker="team.zeile.team"]'); await z.evaluate(e=>e.scrollIntoView({block:"center"})); await pa.waitForTimeout(300);
const zb=await z.boundingBox(); await pa.mouse.click(zb.x+zb.width/2,zb.y+zb.height/2); await pa.waitForTimeout(1200);
const m=async(t)=>pa.evaluate((t)=>{const R=s=>{const e=document.querySelector(s); if(!e) return null; const b=e.getBoundingClientRect(); return [Math.round(b.left),Math.round(b.top),Math.round(b.right),Math.round(b.bottom)];};
 const go=R("#komm-maquette form.comp button.ib.go"), jd=R(".jd-knopf"); const inter=go&&jd&&!(go[2]<=jd[0]||jd[2]<=go[0]||go[3]<=jd[1]||jd[3]<=go[1]);
 const comp=R("#komm-maquette form.comp"); const jdComp=comp&&jd&&!(comp[2]<=jd[0]||jd[2]<=comp[0]||comp[3]<=jd[1]||jd[3]<=comp[1]);
 const c=go&&document.elementFromPoint((go[0]+go[2])/2,(go[1]+go[3])/2);
 return {t, scrollY:Math.round(scrollY), go, jd, comp, goJd:inter, jdSurComp:jdComp, centreGo:c?(c.closest("button.go")?"go":String(c.className&&c.className.baseVal!==undefined?c.closest("[class]")?.className:c.className).split(" ")[0]):null, msgs:R("#komm-maquette #msgs")};},t);
await pa.evaluate(()=>window.scrollTo(0,document.scrollingElement.scrollHeight)); await pa.waitForTimeout(300); await pa.locator("#komm-maquette form.comp textarea, #komm-maquette form.comp input[type=text]").first().fill("Hallo zusammen"); await pa.waitForTimeout(300);
const g=await pa.locator("#komm-maquette form.comp button.ib.go").first().boundingBox(); const n0=await pa.$$eval("#komm-maquette #msgs [data-m]",l=>l.length);
await pa.mouse.click(g.x+g.width/2,g.y+g.height/2); await pa.waitForTimeout(1000);
const n1=await pa.$$eval("#komm-maquette #msgs [data-m]",l=>l.length); const josan=await pa.evaluate(()=>!!document.querySelector(".jd-panel, [role=dialog]"));
console.log(`${w}x${h}`,"scrollY",await pa.evaluate(()=>Math.round(scrollY)),"vrai tap ➤ : envoyé",n1>n0?"OUI":"NON","| Josan ouvert",josan);
await pa.screenshot({path:`${AUS}/max-${w}x${h}-${process.env.R||0}.png`});
await pa.context().close();}
await b.close();
