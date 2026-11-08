import { chromium } from "playwright";
const PORT=+process.argv[2], AUS=process.argv[3]; const b=await chromium.launch();
for (const sch of ["light","dark"]) for (const [w,h] of (process.env.G||"568x320,667x375,844x390,896x414,320x568,390x844,1440x900").split(",").map(s=>s.split("x").map(Number))) {
 const pa=await (await b.newContext({viewport:{width:w,height:h},colorScheme:sch,timezoneId:"Europe/Berlin",locale:"de-DE"})).newPage();
 try {
 await pa.clock.setFixedTime(new Date("2026-11-12T10:00:00+01:00"));
 await pa.goto(`http://127.0.0.1:${PORT}/?dev=dispo&welt=komm`,{waitUntil:"domcontentloaded"}); await pa.waitForSelector(".pw-tile, .side-grp-items",{timeout:120000}); if(await pa.$(".pw-tile")) await pa.$eval(".pw-tile",e=>e.click());
 await pa.waitForSelector('[data-view="showroom"]',{state:"attached"});
 if ((sch==="dark") !== await pa.evaluate(()=>document.documentElement.getAttribute("data-theme")==="dark")) { await pa.$eval('button[aria-label="Hell / Dunkel"], button[title="Hell / Dunkel"]',e=>e.click()); await pa.waitForTimeout(500); }
 await pa.$eval('[data-view="showroom"]',e=>e.click()); await pa.waitForTimeout(600);
 for (const a of ["zentrale.kommunikation.showroom","zentrale.kommunikation.team.showroom"]){const t=await pa.$(`[data-anker="${a}"]`); if(t){await t.evaluate(e=>e.click()); await pa.waitForTimeout(500);}}
 await pa.waitForSelector("#komm-maquette.teamapp",{state:"attached"}); await pa.waitForTimeout(800);
 const row=pa.locator('#komm-maquette .row[data-anker*="komm-dispo"]').first();
 if(!(await row.count())){ console.log(sch,`${w}x${h}`,"ligne komm-dispo ABSENTE", await pa.$$eval("#komm-maquette .row",l=>l.map(r=>r.getAttribute("data-anker")).join(","))); await pa.context().close(); continue; }
 await row.evaluate(e=>e.scrollIntoView({block:"center",behavior:"instant"})); await pa.waitForTimeout(700);
 const rb=await row.boundingBox(); await pa.mouse.click(rb.x+rb.width/2,rb.y+rb.height/2); await pa.waitForTimeout(1200);
 const poll=pa.locator('#komm-maquette [data-anker="team.umfrage"]').first();
 if(!(await poll.count())){ console.log(sch,`${w}x${h}`,"Umfrage ABSENTE du fil; vue",await pa.evaluate(()=>document.querySelector("#komm-maquette .app")?.getAttribute("data-view"))); await pa.screenshot({path:`${AUS}/umf-abs-${sch}-${w}x${h}.png`}); await pa.context().close(); continue; }
 await poll.evaluate(e=>{const m=document.querySelector("#komm-maquette #msgs"); m.scrollTop=e.offsetTop-40;}); await pa.waitForTimeout(500); console.log(sch,`${w}x${h}`,"SANS-PAN",JSON.stringify(await pa.evaluate(()=>{const m=document.querySelector("#komm-maquette #msgs"); const p=document.querySelector("#komm-maquette [data-anker=\"team.umfrage\"]"); const b=p.closest(".bub")||p.parentElement; return {sW:m.scrollWidth,cW:m.clientWidth,sL:m.scrollLeft,ovx:getComputedStyle(m).overflowX,bub:[Math.round(b.getBoundingClientRect().left),Math.round(b.getBoundingClientRect().right)],opt:[...p.querySelectorAll("button.opt")].map(o=>[Math.round(o.getBoundingClientRect().left),Math.round(o.getBoundingClientRect().right),getComputedStyle(o).minWidth])[0],poll:[Math.round(p.getBoundingClientRect().width),getComputedStyle(p).minWidth,getComputedStyle(p).width]};}))); await pa.screenshot({path:`${AUS}/umf-sanspan-${sch}-${w}x${h}.png`});
 const geo=await pa.evaluate(()=>{const p=document.querySelector('#komm-maquette [data-anker="team.umfrage"]'); const r=p.getBoundingClientRect(); const ms=document.querySelector("#komm-maquette #msgs").getBoundingClientRect();
  const opts=[...p.querySelectorAll("button.opt")].map(o=>{const q=o.getBoundingClientRect(); const e=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2); return {h:Math.round(q.height),w:Math.round(q.width),dans:q.top>=ms.top-1&&q.bottom<=ms.bottom+1, sous:e&&(e===o||o.contains(e))?"ok":(e?(e.closest("[data-anker]")?.getAttribute("data-anker")||String(e.className).split(" ")[0]):"null")};});
  const clip=[...p.querySelectorAll("*")].filter(e=>e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).overflowX!=="visible").map(e=>String(e.className).split(" ")[0]);
  return {poll:[Math.round(r.left),Math.round(r.right)], msgs:[Math.round(ms.left),Math.round(ms.right),Math.round(ms.height)], deborde:r.right>ms.right+1||r.left<ms.left-1, opts, clip, sY:Math.round(scrollY), sH:document.scrollingElement.scrollHeight, H:innerHeight, quer:document.scrollingElement.scrollWidth>innerWidth+1};});
 const o0=pa.locator('#komm-maquette [data-anker="team.umfrage.option.2"]'); const av=await o0.getAttribute("aria-pressed"); const cv=await o0.locator(".c").textContent();
 const ob=await o0.boundingBox(); await pa.mouse.click(ob.x+ob.width/2,ob.y+ob.height/2); await pa.waitForTimeout(900);
 const ap=await o0.getAttribute("aria-pressed"); const cp=await o0.locator(".c").textContent(); const jo=await pa.evaluate(()=>!!document.querySelector(".jd-panel, [role=dialog]"));
 // ➤ dans ce fil
 await pa.locator("#komm-maquette form.comp textarea").first().fill("Umfrage-Fil "+w); await pa.waitForTimeout(250);
 const g=await pa.locator("#komm-maquette form.comp button.ib.go").first().boundingBox(); const n0=await pa.$$eval("#komm-maquette #msgs [data-m]",l=>l.length);
 await pa.mouse.click(g.x+g.width/2,g.y+g.height/2); await pa.waitForTimeout(900); const n1=await pa.$$eval("#komm-maquette #msgs [data-m]",l=>l.length);
 await poll.evaluate(e=>e.scrollIntoView({block:"center",behavior:"instant"})); await pa.waitForTimeout(300);
 await pa.screenshot({path:`${AUS}/umf-${sch}-${w}x${h}.png`});
 const ko=[]; if(geo.deborde) ko.push("déborde"); if(geo.quer) ko.push("quer"); if(geo.sH>geo.H+1 && h<=430 && w>h) ko.push("page défile"); if(geo.opts.some(o=>o.sous!=="ok")) ko.push("option couverte "+geo.opts.map(o=>o.sous).join("/")); if(geo.opts.some(o=>o.h<44)) ko.push("cible<44 "+geo.opts.map(o=>o.h).join("/")); if(geo.clip.length) ko.push("rogné "+geo.clip.join("/"));
 if(!(av!==ap && cv!==cp)) ko.push(`vote sans effet (${av}→${ap}, ${cv}→${cp})`); if(jo) ko.push("Josan ouvert"); if(!(n1>n0)) ko.push("➤ non envoyé");
 console.log(sch,`${w}x${h}`, ko.length?"ROUGE "+ko.join(" ; "):"vert", JSON.stringify({msgsH:geo.msgs[2], opts:geo.opts.map(o=>o.h+"x"+o.w), vote:`${cv}→${cp}`}));
 } catch(e){ console.log(sch,`${w}x${h}`,"ÉCHEC",String(e).slice(0,200)); }
 await pa.context().close(); }
await b.close();
