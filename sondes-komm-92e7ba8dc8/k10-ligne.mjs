import { chromium } from "playwright";
const PORT=+process.argv[2], AUS=process.argv[3]; const b=await chromium.launch();
for (const [w,h] of (process.env.G||"375x667,360x640,320x568,390x844,568x320,667x375").split(",").map(s=>s.split("x").map(Number))) { const pa=await (await b.newContext({viewport:{width:w,height:h},timezoneId:"Europe/Berlin",locale:"de-DE"})).newPage();
await pa.clock.setFixedTime(new Date("2026-11-12T10:00:00+01:00"));
await pa.goto(`http://127.0.0.1:${PORT}/?dev=dispo&welt=komm`,{waitUntil:"domcontentloaded"}); await pa.waitForSelector(".pw-tile, .side-grp-items",{timeout:120000}); if(await pa.$(".pw-tile")) await pa.$eval(".pw-tile",e=>e.click());
await pa.waitForSelector('[data-view="showroom"]',{state:"attached"}); await pa.$eval('[data-view="showroom"]',e=>e.click()); await pa.waitForTimeout(600);
for (const a of ["zentrale.kommunikation.showroom","zentrale.kommunikation.team.showroom"]){const t=await pa.$(`[data-anker="${a}"]`); if(t){await t.evaluate(e=>e.click()); await pa.waitForTimeout(500);}}
await pa.waitForSelector("#komm-maquette.teamapp",{state:"attached"}); await pa.waitForTimeout(800);
const info=async()=>pa.evaluate(()=>{const z=document.querySelector('[data-anker="team.zeile.team"]'); const r=z.getBoundingClientRect(); const mb=document.querySelector(".mobbar"); const m=mb&&mb.getClientRects().length?mb.getBoundingClientRect():null; const jd=document.querySelector(".jd-knopf")?.getBoundingClientRect();
 const e=document.elementFromPoint(r.left+r.width/2,Math.min(r.top+r.height/2,innerHeight-1)); return {y:[Math.round(r.top),Math.round(r.bottom)], mobbar:m?Math.round(m.top):null, sous:e?(e.closest("[data-anker]")?.getAttribute("data-anker")||String(e.className).split(" ")[0]):null, sY:Math.round(scrollY), sH:document.scrollingElement.scrollHeight, fluid:document.querySelector("#komm-maquette.teamapp")?.dataset.fluid||"-"};});
const i0=await info(); for(let k=0;k<6;k++){await pa.mouse.move(w/2,h/2); await pa.mouse.wheel(0,300); await pa.waitForTimeout(250);} const i1=await info();
console.log(`${w}x${h}`,"avant",JSON.stringify(i0),"| après molette",JSON.stringify(i1)); await pa.screenshot({path:`${AUS}/ligne-${w}x${h}.png`}); await pa.context().close(); }
await b.close();
