import { chromium } from "playwright";
const PORT=+process.argv[2]; const b=await chromium.launch();
for (const [w,h] of [[390,844],[1440,900],[568,320]]) { const ctx=await b.newContext({viewport:{width:w,height:h},timezoneId:"Europe/Berlin",locale:"de-DE"}); const pa=await ctx.newPage();
await pa.clock.setFixedTime(new Date("2026-11-12T10:00:00+01:00"));
await pa.goto(`http://127.0.0.1:${PORT}/?dev=dispo&welt=komm`,{waitUntil:"domcontentloaded"}); await pa.waitForSelector(".pw-tile, .side-grp-items",{timeout:120000}); if(await pa.$(".pw-tile")) await pa.$eval(".pw-tile",e=>e.click());
await pa.waitForSelector('[data-view="showroom"]',{state:"attached"}); await pa.$eval('[data-view="showroom"]',e=>e.click()); await pa.waitForTimeout(600);
for (const a of ["zentrale.kommunikation.showroom","zentrale.kommunikation.team.showroom"]){const t=await pa.$(`[data-anker="${a}"]`); if(t){await t.evaluate(e=>e.click()); await pa.waitForTimeout(500);}}
await pa.waitForSelector("#komm-maquette.teamapp",{state:"attached"}); await pa.waitForTimeout(800);
const st=()=>pa.evaluate(()=>{const k=document.querySelector('[data-anker="team.kopf.umschalten.liste"]'); const r=k&&k.getBoundingClientRect(); return {kopf:document.querySelector("#komm-maquette .app")?.getAttribute("data-kopf"), exp:k&&k.getAttribute("aria-expanded"), lbl:k&&k.getAttribute("aria-label"), taille:r?[Math.round(r.width),Math.round(r.height)]:null, focus:document.activeElement?.getAttribute("data-anker"), ls:localStorage.getItem("komm.team.kopf"), outline:k?getComputedStyle(k).outlineStyle+" "+getComputedStyle(k).outlineWidth:null};});
const out=[]; out.push(["départ",await st()]);
// Tab jusqu'au chevron (max 40 tabulations)
let n=0; const vus=[]; for(;n<200;n++){ await pa.keyboard.press("Tab"); vus.push(await pa.evaluate(()=>{const a=document.activeElement; return a?.getAttribute("data-anker")||a?.getAttribute("aria-label")||a?.tagName})); if(await pa.evaluate(()=>document.activeElement?.getAttribute("data-anker")==="team.kopf.umschalten.liste")) break; }
out.push(["Tab×"+(n+1),await st()]); out.push(["ordre",vus.slice(0,12).join(" > ")+" … "+vus.slice(-4).join(" > ")]); await pa.$eval('[data-anker="team.kopf.umschalten.liste"]',e=>e.focus()); out.push(["focus direct",await st()]);
await pa.keyboard.press("Enter"); await pa.waitForTimeout(400); out.push(["Entrée",await st()]);
await pa.keyboard.press("Space"); await pa.waitForTimeout(400); out.push(["Espace",await st()]);
await pa.keyboard.press("Space"); await pa.waitForTimeout(400); out.push(["Espace",await st()]);
await pa.keyboard.press("Escape"); await pa.waitForTimeout(400); out.push(["Échap",await st()]);
// Échap pendant la saisie dans un fil : le texte reste
await pa.$eval('[data-anker="team.kopf.umschalten.liste"]',e=>e.focus()); await pa.keyboard.press("Enter"); await pa.waitForTimeout(300);
await pa.$eval('[data-anker="team.zeile.team"]',e=>e.click()); await pa.waitForTimeout(900);
const ta=pa.locator("#komm-maquette form.comp textarea").first(); await ta.fill("Entwurf"); await ta.focus(); await pa.keyboard.press("Escape"); await pa.waitForTimeout(300);
out.push(["Échap dans saisie", {texte:await ta.inputValue(), kopf:await pa.evaluate(()=>document.querySelector("#komm-maquette .app")?.getAttribute("data-kopf")), vue:await pa.evaluate(()=>document.querySelector("#komm-maquette .app")?.getAttribute("data-view"))}]);
// rechargement : mémorisé
await pa.reload(); await pa.waitForTimeout(500);
console.log(`${w}x${h}`); for (const [k,v] of out) console.log("  ",k,JSON.stringify(v));
await ctx.close(); }
await b.close();
