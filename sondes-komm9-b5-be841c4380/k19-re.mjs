import { chromium } from "playwright";
const PORT=+process.argv[2]; const b=await chromium.launch();
for (const [w,h] of [[1024,768],[1440,900]]) { const ctx=await b.newContext({viewport:{width:w,height:h},timezoneId:"Europe/Berlin",locale:"de-DE"}); const pa=await ctx.newPage();
 await pa.clock.setFixedTime(new Date("2026-11-12T10:00:00+01:00"));
 await pa.goto(`http://127.0.0.1:${PORT}/?dev=dispo&welt=komm`,{waitUntil:"domcontentloaded"}); await pa.waitForSelector(".pw-tile, .side-grp-items",{timeout:120000}); if(await pa.$(".pw-tile")) await pa.$eval(".pw-tile",e=>e.click());
 await pa.waitForSelector('[data-view="showroom"]',{state:"attached"}); await pa.$eval('[data-view="showroom"]',e=>e.click()); await pa.waitForTimeout(600);
 for (const a of ["zentrale.kommunikation.showroom","zentrale.kommunikation.team.showroom"]){const t=await pa.$(`[data-anker="${a}"]`); if(t){await t.evaluate(e=>e.click()); await pa.waitForTimeout(500);}}
 await pa.waitForSelector("#komm-maquette.teamapp",{state:"attached"}); await pa.waitForTimeout(800);
 await pa.$eval('#komm-maquette [data-anker="team.zeile.team"]',e=>e.click()); await pa.waitForTimeout(1100);
 const id=await pa.evaluate(()=>{const l=[...document.querySelectorAll("#komm-maquette #msgs [data-m]")].filter(m=>m.querySelector(".chev")); const m=l[l.length-1]; m.scrollIntoView({block:"center",behavior:"instant"}); return m.getAttribute("data-m");}); await pa.waitForTimeout(300);
 const ouvrir=async()=>{ const t=await pa.evaluate((id)=>{const m=document.querySelector(`#komm-maquette [data-m="${id}"]`); const r=(m.querySelector(".txt")||m).getBoundingClientRect(); return [r.left+20,r.top+r.height/2];},id); await pa.mouse.move(t[0],t[1]); await pa.waitForTimeout(250); const c=await pa.evaluate((id)=>{const r=document.querySelector(`#komm-maquette [data-m="${id}"] .chev`).getBoundingClientRect(); return [r.left+r.width/2,r.top+r.height/2];},id); await pa.mouse.click(c[0],c[1]); };
 const lab=async(ms)=>{ await pa.waitForTimeout(ms); return pa.evaluate(()=>{const mn=document.querySelector("#komm-maquette .km-menu[role=menu]"); if(!mn) return "MENU FERMÉ"; return document.querySelector('#komm-maquette .km-menu [data-anker="team.markieren"]')?.innerText||"menu sans entrée";}); };
 await ouvrir(); const a=await lab(800);
 await pa.$eval('#komm-maquette .km-menu [data-anker="team.markieren"]',b=>b.click()).catch(()=>{}); await pa.waitForTimeout(800);
 await ouvrir(); const r300=await lab(300); const r1500=await lab(1200);
 await pa.keyboard.press("Escape"); await pa.waitForTimeout(300); const esc=await pa.evaluate(()=>!!document.querySelector("#komm-maquette .km-menu[role=menu]"));
 console.log(`${w}x${h}: 1re ouverture «${a}» ; après Markieren, rouvert : à 300 ms «${r300}», à 1500 ms «${r1500}» ; Échap → menu ${esc?"RESTE":"fermé"}`); await ctx.close(); }
await b.close();
