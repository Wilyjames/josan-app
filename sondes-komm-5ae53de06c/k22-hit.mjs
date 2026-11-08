// Zone de tap RÉELLE (hit-test) : pour chaque cible, plus grande étendue (hauteur, largeur) où elementFromPoint tombe sur elle, autour de son centre.
import { chromium } from "playwright";
const PORT=+process.argv[2]; const b=await chromium.launch();
const nav=async(pa,kopf)=>{ await pa.clock.setFixedTime(new Date("2026-11-12T10:00:00+01:00"));
 await pa.goto(`http://127.0.0.1:${PORT}/?dev=dispo&welt=komm`,{waitUntil:"domcontentloaded"}); await pa.waitForSelector(".pw-tile, .side-grp-items",{timeout:120000}); if(await pa.$(".pw-tile")) await pa.$eval(".pw-tile",e=>e.click());
 await pa.waitForSelector('[data-view="showroom"]',{state:"attached"}); await pa.$eval('[data-view="showroom"]',e=>e.click()); await pa.waitForTimeout(600);
 for (const a of ["zentrale.kommunikation.showroom","zentrale.kommunikation.team.showroom"]){const t=await pa.$(`[data-anker="${a}"]`); if(t){await t.evaluate(e=>e.click()); await pa.waitForTimeout(500);}}
 await pa.waitForSelector("#komm-maquette.teamapp",{state:"attached"}); await pa.waitForTimeout(800); };
const HIT=(sel)=>[...document.querySelectorAll(sel)].filter(e=>e.getClientRects().length&&getComputedStyle(e).display!=="none").map(e=>{const q=e.getBoundingClientRect(); const cx=q.left+q.width/2, cy=q.top+q.height/2; const hit=(x,y)=>{const t=document.elementFromPoint(x,y); return !!(t&&(t===e||e.contains(t)));};
  let up=0,dn=0,lf=0,rt=0; while(up<40&&hit(cx,cy-up-1)) up++; while(dn<40&&hit(cx,cy+dn+1)) dn++; while(lf<60&&hit(cx-lf-1,cy)) lf++; while(rt<60&&hit(cx+rt+1,cy)) rt++;
  return (e.getAttribute("data-anker")||e.getAttribute("aria-label")||e.className).toString().slice(0,26)+" "+(lf+rt+1)+"x"+(up+dn+1);});
for (const [w,h,mob] of [[844,390,true],[1440,900,false],[320,568,true]]) { const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:mob,isMobile:mob,timezoneId:"Europe/Berlin",locale:"de-DE"}); await ctx.addInitScript(()=>{try{localStorage.setItem("komm.team.kopf","auf")}catch{}}); const pa=await ctx.newPage(); await nav(pa);
 const rail=await pa.evaluate(HIT,"#komm-maquette #rail .rb");
 await pa.$eval('#komm-maquette [data-anker="team.zeile.team"]',e=>e.click()); await pa.waitForTimeout(1000);
 const kopf=await pa.evaluate(HIT,"#komm-maquette .chead button");
 let anh=[]; const tg=await pa.$('#komm-maquette [data-anker="team.typen.umschalten"]'); if(tg && await tg.isVisible()){ await tg.click(); await pa.waitForTimeout(400); anh=await pa.evaluate(HIT,'#komm-maquette [data-anker="team.anhang.typen"]'); await pa.$eval('#komm-maquette [data-anker="team.anhang.typen"]',e=>e.click()); await pa.waitForTimeout(400); anh=anh.concat(await pa.evaluate(HIT,"#komm-maquette .km-pop button")); } else { anh=await pa.evaluate(HIT,'#komm-maquette [data-anker="team.anhang"]'); }
 console.log(`${w}x${h}${mob?" (tél.)":""}\n   rail: ${rail.join(" | ")}\n   en-tête fil: ${kopf.join(" | ")}\n   Anhang/menu: ${anh.join(" | ")}`); await ctx.close(); }
await b.close();
