// Rubriques KOMM au vrai tap : rail → rubrique ; la rubrique s'affiche, pas de défilement horizontal, la dernière ligne atteignable
// (page + conteneurs défilés au bout, au-dessus de la barre du bas et de Josan), puis vrai tap sur le premier élément actif.
import { chromium } from "playwright";
const PORT=+process.argv[2], AUS=process.argv[3]; const b=await chromium.launch();
const G=(process.env.G||"320x568,390x844,568x320,667x375,844x390,1024x768,1440x900").split(",").map(s=>s.split("x").map(Number));
for (const [w,h] of G) { const ctx=await b.newContext({viewport:{width:w,height:h},timezoneId:"Europe/Berlin",locale:"de-DE"}); await ctx.addInitScript(()=>{try{localStorage.setItem("komm.team.kopf","auf")}catch{}}); const pa=await ctx.newPage();
 pa.on("pageerror",e=>console.log("PAGEERROR",String(e).slice(0,200)));
 const ouvrir=async()=>{ await pa.clock.setFixedTime(new Date("2026-11-12T10:00:00+01:00"));
 await pa.goto(`http://127.0.0.1:${PORT}/?dev=dispo&welt=komm`,{waitUntil:"domcontentloaded"}); await pa.waitForSelector(".pw-tile, .side-grp-items",{timeout:120000}); if(await pa.$(".pw-tile")) await pa.$eval(".pw-tile",e=>e.click());
 await pa.waitForSelector('[data-view="showroom"]',{state:"attached"}); await pa.$eval('[data-view="showroom"]',e=>e.click()); await pa.waitForTimeout(600);
 for (const a of ["zentrale.kommunikation.showroom","zentrale.kommunikation.team.showroom"]){const t=await pa.$(`[data-anker="${a}"]`); if(t){await t.evaluate(e=>e.click()); await pa.waitForTimeout(500);}}
 await pa.waitForSelector("#komm-maquette.teamapp",{state:"attached"}); await pa.waitForTimeout(800);
};
 await ouvrir();
 const rubs=await pa.$$eval("#komm-maquette #rail .rb",l=>l.filter(x=>x.getClientRects().length).map(x=>x.getAttribute("data-anker")));
 const res=[];
 for (const r of rubs) {
  await ouvrir();
  await pa.evaluate(()=>{window.scrollTo({top:0,behavior:"instant"}); for(const x of document.querySelectorAll("#komm-maquette *")) if(x.scrollTop) x.scrollTo({top:0,behavior:"instant"});});
  const bt=pa.locator(`#komm-maquette #rail [data-anker="${r}"]`); await bt.evaluate(e=>e.scrollIntoView({block:"nearest",inline:"nearest",behavior:"instant"})); await pa.waitForTimeout(200);
  const bb=await bt.boundingBox(); const sous=await pa.evaluate(([x,y,a])=>{const e=document.elementFromPoint(x,y); return e&&e.closest(`[data-anker="${a}"]`)?"ok":(e?(e.closest("[data-anker]")?.getAttribute("data-anker")||String(e.className).split(" ")[0]):"null");},[bb.x+bb.width/2,bb.y+bb.height/2,r]);
  await pa.mouse.click(bb.x+bb.width/2,bb.y+bb.height/2); await pa.waitForTimeout(700);
  const st=await pa.evaluate((a)=>{const W=innerWidth; const cur=document.querySelector(`#komm-maquette #rail [data-anker="${a}"]`)?.getAttribute("aria-current");
   const left=document.querySelector("#komm-maquette #left"); const txt=(left?.innerText||"").trim().length;
   const quer=document.scrollingElement.scrollWidth>W+1; const qL=[...document.querySelectorAll("#komm-maquette #left, #komm-maquette #left *")].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1&&/(auto|scroll)/.test(getComputedStyle(e).overflowX)&&!e.closest(".types,.chips,.seg,.seg2,.tabs")).map(e=>(e.id||String(e.className).split(" ")[0])+":"+e.scrollWidth+">"+e.clientWidth).slice(0,3);
   const hors=[...document.querySelectorAll("#komm-maquette #left *")].filter(e=>{const q=e.getBoundingClientRect(); return q.width&&(q.right>W+1||q.left<-1)&&!e.closest(".types,.chips,.seg2,.tabs")&&getComputedStyle(e).visibility!=="hidden";}).map(e=>String(e.className).split(" ")[0]||e.tagName).slice(0,4);
   const act=[...(left?left.querySelectorAll("button, a, input, textarea, select, [role=button]"):[])].filter(e=>e.getClientRects().length&&!e.disabled);
   const last=act[act.length-1]; let bas=null;
   if(last){ for(let x=last.parentElement;x;x=x.parentElement) if(x!==document.documentElement&&x.scrollHeight>x.clientHeight+1&&/(auto|scroll)/.test(getComputedStyle(x).overflowY)) x.scrollTo({top:x.scrollHeight,behavior:"instant"}); window.scrollTo({top:document.documentElement.scrollHeight,behavior:"instant"});
     const q=last.getBoundingClientRect(); const e=document.elementFromPoint(q.left+Math.min(q.width/2,20),q.top+q.height/2); bas={y:[Math.round(q.top),Math.round(q.bottom)],H:innerHeight,sous:e&&(e===last||last.contains(e))?"ok":(e?(e.closest("[data-anker]")?.getAttribute("data-anker")||String(e.className).split(" ")[0]):"null"),lbl:(last.getAttribute("data-anker")||last.getAttribute("aria-label")||last.innerText||"").slice(0,30)}; }
   return {cur,txt,quer,qL,hors,nAct:act.length,bas};},r);
  // vrai tap sur le premier élément actif de la rubrique (ligne, carte, bouton)
  await pa.evaluate(()=>{window.scrollTo({top:0,behavior:"instant"}); for(const x of document.querySelectorAll("#komm-maquette #left, #komm-maquette #left *")) if(x.scrollTop) x.scrollTo({top:0,behavior:"instant"});}); await pa.waitForTimeout(150);
  await pa.evaluate(()=>{const left=document.querySelector("#komm-maquette #left"); const e=[...(left?left.querySelectorAll(".row, .card, .rq, button.it, .list > button, .list > div[role=button]"):[])].find(e=>e.getClientRects().length&&!e.disabled); if(e) e.scrollIntoView({block:"center",behavior:"instant"});}); await pa.waitForTimeout(250);
  const prem=await pa.evaluate(()=>{const left=document.querySelector("#komm-maquette #left"); const l=[...(left?left.querySelectorAll(".row, .card, .rq, button.it, .list > button, .list > div[role=button]"):[])].filter(e=>e.getClientRects().length&&!e.disabled&&e.getBoundingClientRect().top>=0&&e.getBoundingClientRect().bottom<=innerHeight); const e=l[0]; if(!e) return null; const q=e.getBoundingClientRect(); const x=q.left+Math.min(q.width/2,60), y=q.top+q.height/2; const t=document.elementFromPoint(x,y); return {x,y,ok:t&&(t===e||e.contains(t)),sur:t?(t.closest("[data-anker]")?.getAttribute("data-anker")||String(t.className).split(" ")[0]):"null",lbl:(e.getAttribute("data-anker")||e.innerText||"").slice(0,25).replace(/\n/g," ")};});
  let tap=null; if(prem){ const av=await pa.evaluate(()=>[document.querySelector("#komm-maquette .app")?.getAttribute("data-view"),!!document.querySelector("#komm-maquette .rp:not([hidden]), #komm-maquette .km-pop, #komm-maquette .rechts"),location.href].join("|")); await pa.mouse.click(prem.x,prem.y); await pa.waitForTimeout(700); const ap=await pa.evaluate(()=>[document.querySelector("#komm-maquette .app")?.getAttribute("data-view"),!!document.querySelector("#komm-maquette .rp:not([hidden]), #komm-maquette .km-pop, #komm-maquette .rechts"),location.href].join("|")); const jo=await pa.evaluate(()=>!!document.querySelector(".jd-panel, [role=dialog]"));
    tap={lbl:prem.lbl,cible:prem.ok?"ok":"COUVERT "+prem.sur,effet:av!==ap?"oui":"non",josan:jo}; if(jo) await pa.keyboard.press("Escape");
    const back=await pa.$("#komm-maquette .chead .back"); if(back&&await back.isVisible()) {await back.click(); await pa.waitForTimeout(400);} await pa.keyboard.press("Escape"); await pa.waitForTimeout(200); }
  const ko=[]; if(sous!=="ok") ko.push("rail couvert "+sous); if(st.cur!=="true") ko.push("pas courant"); if(st.txt<5) ko.push("vide"); if(st.quer) ko.push("quer page"); if(st.qL.length) ko.push("quer "+st.qL.join("/")); if(st.hors.length) ko.push("hors "+st.hors.join("/")); if(st.bas&&(st.bas.sous!=="ok"||st.bas.y[1]>st.bas.H+1||st.bas.y[0]<0)) ko.push("dernier "+st.bas.lbl+" "+st.bas.sous+" "+st.bas.y.join("-")+"/"+st.bas.H); if(tap&&tap.cible!=="ok") ko.push("1er "+tap.cible); if(tap&&tap.josan) ko.push("Josan");
  res.push(`${r.replace("team.rail.","")}:${ko.length?"ROUGE["+ko.join("; ")+"]":"ok"}${tap?"(tap "+tap.lbl+" effet "+tap.effet+")":"(rien à taper)"}`);
  await pa.screenshot({path:`${AUS}/rub-${w}x${h}-${r.replace("team.rail.","")}.png`});
 }
 console.log(`${w}x${h}`, res.join(" | ")); await ctx.close(); }
await b.close();
