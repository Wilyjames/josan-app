import { chromium } from "playwright";
const PORT=+process.argv[2], AUS=process.argv[3]; const b=await chromium.launch();
const nav=async(pa)=>{ await pa.clock.setFixedTime(new Date("2026-11-12T10:00:00+01:00"));
 await pa.goto(`http://127.0.0.1:${PORT}/?dev=dispo&welt=komm`,{waitUntil:"domcontentloaded"}); await pa.waitForSelector(".pw-tile, .side-grp-items",{timeout:120000}); if(await pa.$(".pw-tile")) await pa.$eval(".pw-tile",e=>e.click());
 await pa.waitForSelector('[data-view="showroom"]',{state:"attached"}); await pa.$eval('[data-view="showroom"]',e=>e.click()); await pa.waitForTimeout(600);
 for (const a of ["zentrale.kommunikation.showroom","zentrale.kommunikation.team.showroom"]){const t=await pa.$(`[data-anker="${a}"]`); if(t){await t.evaluate(e=>e.click()); await pa.waitForTimeout(500);}}
 await pa.waitForSelector("#komm-maquette.teamapp",{state:"attached"}); await pa.waitForTimeout(800); };
const tapLoc=async(pa,sel)=>{const l=pa.locator(sel).first(); await l.evaluate(e=>e.scrollIntoView({block:"center",inline:"nearest",behavior:"instant"})); await pa.waitForTimeout(250); const r=await l.evaluate(e=>{const q=e.getBoundingClientRect(); const x=q.left+q.width/2,y=q.top+q.height/2; const t=document.elementFromPoint(x,y); return {x,y,w:Math.round(q.width),h:Math.round(q.height),l:Math.round(q.left),r:Math.round(q.right),ok:!!(t&&(t===e||e.contains(t)))};}); if(r.ok) await pa.touchscreen.tap(r.x,r.y); await pa.waitForTimeout(500); return r;};
// 1) Hintergrund 6 à 320 (bloc ouvert pour le rail)
for (const [w,h] of [[320,568],[360,640]]) { const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:true,timezoneId:"Europe/Berlin",locale:"de-DE"}); await ctx.addInitScript(()=>{try{localStorage.setItem("komm.team.kopf","auf")}catch{}}); const pa=await ctx.newPage(); await nav(pa);
 await tapLoc(pa,'#komm-maquette [data-anker="team.rail.set"]');
 const all=await pa.$$eval('#komm-maquette [data-anker^="team.wand."]',l=>l.map(e=>{const q=e.getBoundingClientRect(); return [e.getAttribute("data-anker").replace("team.wand.",""),Math.round(q.left),Math.round(q.right),Math.round(q.width),Math.round(q.height)];}));
 const r=await tapLoc(pa,'#komm-maquette [data-anker="team.wand.5"]'); const pr=await pa.$eval('#komm-maquette [data-anker="team.wand.5"]',e=>e.getAttribute("aria-pressed")||e.getAttribute("aria-checked")||e.className);
 await pa.screenshot({path:`${AUS}/wand-${w}.png`});
 console.log(`Hintergrund ${w}x${h}: pastilles ${all.map(a=>a[0]+":"+a[1]+"-"+a[2]+"("+a[3]+"x"+a[4]+")").join(" ")} | tap n°6 ${r.ok?"reçu":"COUVERT"} → ${pr} ; hors écran: ${all.filter(a=>a[2]>w+1||a[1]<-1).length}`); await ctx.close(); }
// 2) constats k4 à 390 : première bulle coupée à l'ouverture du fil ; liste décalée ~17 px
for (const K of ["zu","auf"]) { const ctx=await b.newContext({viewport:{width:390,height:844},hasTouch:true,timezoneId:"Europe/Berlin",locale:"de-DE"}); await ctx.addInitScript(k=>{try{localStorage.setItem("komm.team.kopf",k)}catch{}},K); const pa=await ctx.newPage(); await nav(pa);
 const liste=await pa.evaluate(()=>{const l=document.querySelector("#komm-maquette #clist")||document.querySelector("#komm-maquette #left .list"); const L=l.getBoundingClientRect(); const rows=[...l.querySelectorAll(".row")].slice(0,3).map(r=>{const q=r.getBoundingClientRect(); return [Math.round(q.left-L.left),Math.round(L.right-q.right),Math.round(q.width)];}); const left=document.querySelector("#komm-maquette #left").getBoundingClientRect(); return {liste:[Math.round(L.left),Math.round(L.right)],left:[Math.round(left.left),Math.round(left.right)],rows,sL:l.scrollLeft, W:innerWidth};});
 await pa.screenshot({path:`${AUS}/liste-390-${K}.png`});
 await tapLoc(pa,'#komm-maquette [data-anker="team.zeile.team"]'); await pa.waitForTimeout(800);
 const fil=await pa.evaluate(()=>{const ms=document.querySelector("#komm-maquette #msgs"); const M=ms.getBoundingClientRect(); const vis=[...ms.querySelectorAll("[data-m], .day, .sys, .km-hinweis, .banner, .unreadbar")].filter(e=>{const q=e.getBoundingClientRect(); return q.bottom>M.top&&q.top<M.bottom;}); const f=vis[0]; const q=f&&f.getBoundingClientRect(); return {msgs:[Math.round(M.top),Math.round(M.bottom)],scrollTop:Math.round(ms.scrollTop),scrollH:ms.scrollHeight,clientH:ms.clientHeight,premier:f?{cls:String(f.className).split(" ")[0],top:Math.round(q.top),coupe:Math.round(M.top-q.top)}:null, bas:Math.round(ms.scrollHeight-ms.clientHeight-ms.scrollTop)};});
 await pa.screenshot({path:`${AUS}/fil-390-${K}.png`});
 console.log(`390 KOPF=${K}: liste ${JSON.stringify(liste)} | fil ${JSON.stringify(fil)}`); await ctx.close(); }
await b.close();
