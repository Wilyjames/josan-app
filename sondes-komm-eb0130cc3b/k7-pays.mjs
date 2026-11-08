import { chromium } from "playwright";
const PORT=+process.argv[2], AUS=process.argv[3]; const G=process.env.G.split(",").map(s=>s.split("x").map(Number));
const b=await chromium.launch();
for (const [w,h] of G){ const pa=await (await b.newContext({viewport:{width:w,height:h},timezoneId:"Europe/Berlin",locale:"de-DE"})).newPage();
await pa.clock.setFixedTime(new Date("2026-11-12T10:00:00+01:00"));
await pa.goto(`http://127.0.0.1:${PORT}/?dev=dispo&welt=komm`,{waitUntil:"domcontentloaded"}); await pa.waitForSelector(".pw-tile, .side-grp-items",{timeout:120000}); if(await pa.$(".pw-tile")) await pa.$eval(".pw-tile",e=>e.click());
await pa.waitForSelector('[data-view="showroom"]',{state:"attached"}); await pa.$eval('[data-view="showroom"]',e=>e.click()); await pa.waitForTimeout(600);
for (const a of ["zentrale.kommunikation.showroom","zentrale.kommunikation.team.showroom"]){const t=await pa.$(`[data-anker="${a}"]`); if(t){await t.evaluate(e=>e.click()); await pa.waitForTimeout(500);}}
await pa.waitForSelector("#komm-maquette.teamapp",{state:"attached"}); await pa.waitForTimeout(1000);
await pa.$eval('[data-anker="team.zeile.team"]',e=>e.click()); await pa.waitForTimeout(1200);
const r=await pa.evaluate(()=>{const R=s=>{const e=document.querySelector(s); if(!e) return null; const b=e.getBoundingClientRect(); return `${Math.round(b.top)}-${Math.round(b.bottom)}${b.width?"":" (0w)"} x${Math.round(b.left)}-${Math.round(b.right)}`;};
 const go=document.querySelector("#komm-maquette form.comp button.ib.go"); const jd=document.querySelector(".jd-knopf");
 // chaîne des ancêtres de #msgs avec hauteurs
 const chain=[]; let e=document.querySelector("#komm-maquette #msgs"); while(e&&e!==document.body){const b=e.getBoundingClientRect(); chain.push((e.id?"#"+e.id:"")+"."+String(e.className).split(" ")[0]+":"+Math.round(b.top)+"-"+Math.round(b.bottom)); e=e.parentElement;}
 const top=[...document.querySelectorAll("body *")].filter(x=>{const b=x.getBoundingClientRect(); const s=getComputedStyle(x); return (s.position==="fixed"||s.position==="sticky")&&b.height>0&&b.width>0;}).map(x=>String(x.className).split(" ")[0]+"["+getComputedStyle(x).position+"]:"+Math.round(x.getBoundingClientRect().top)+"-"+Math.round(x.getBoundingClientRect().bottom)+" x"+Math.round(x.getBoundingClientRect().left)+"-"+Math.round(x.getBoundingClientRect().right));
 return {scrollH:document.scrollingElement.scrollHeight, H:innerHeight, go:R("#komm-maquette form.comp button.ib.go"), jd:R(".jd-knopf"), chead:R("#komm-maquette .chead"), comp:R("#komm-maquette form.comp"), msgs:R("#komm-maquette #msgs"), onglets:R(".content>.zentrale"), chain, fixed:top.slice(0,12)};});
console.log(`${w}x${h}`, JSON.stringify(r,null,0)); await pa.screenshot({path:`${AUS}/pays-${w}x${h}.png`}); await pa.context().close();}
await b.close();
