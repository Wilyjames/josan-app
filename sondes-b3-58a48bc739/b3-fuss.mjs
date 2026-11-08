import { chromium } from "playwright";
const B="http://127.0.0.1:"+process.argv[2], O=process.argv[3];
const G=(process.env.G||"320x568,568x320,667x375,844x390,390x844,1440x900").split(",").map(s=>s.split("x").map(Number));
const BL=[["Tank","tkKonto"],["Tank","tkDet"],["Material","mtBs"],["Material","mtPr"]];
const b=await chromium.launch(); let rot=0;
for (const thema of ["light","dark"]) for (const [w,h] of G){ const mob=w<900;
 const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:mob,hasTouch:mob}); const p=await ctx.newPage(); const out=[];
 const tapXY=async(x,y)=>{ if(mob) await p.touchscreen.tap(x,y); else await p.mouse.click(x,y); await p.waitForTimeout(700); };
 const tapSel=async(sel,txt)=>{ const m=await p.evaluate(([s,t])=>{const e=[...document.querySelectorAll(s)].find(x=>x.getClientRects().length&&(!t||x.textContent.trim().startsWith(t))); if(!e) return null; e.scrollIntoView({block:"center",behavior:"instant"}); const r=e.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2};},[sel,txt]); if(!m) return false; await tapXY(m.x,m.y); return true; };
 try{
  await p.goto(B+"/ma/team?dev=ma&welt=palette&mid=ma-13",{waitUntil:"domcontentloaded",timeout:60000}); await p.waitForSelector(".maapp",{timeout:60000});
  await p.evaluate((t)=>{const r=document.documentElement; const f=()=>{if(r.getAttribute("data-theme")!==t) r.setAttribute("data-theme",t);}; f(); new MutationObserver(f).observe(r,{attributes:true,attributeFilter:["data-theme"]});},thema); await p.waitForTimeout(2500);
  for (const [tab,a] of BL){
   await p.evaluate(()=>{for(const x of document.querySelectorAll(".nbell-ruf, .toast, .toasts")) x.style.display="none";});
   if(!(await tapSel(".maapp nav button, .maapp nav a, .maapp [role=tab], .maapp .mx-nav button",tab))) { out.push(`${a}: onglet ${tab} absent`); rot++; continue; }
   await p.waitForTimeout(1200);
   if(!(await tapSel(`.maapp [data-a="${a}"]`))) { out.push(`${a}: déclencheur absent`); rot++; continue; }
   await p.waitForTimeout(900);
   const r=await p.evaluate(()=>{const sh=document.querySelector(".mx-sheet.on"); if(!sh) return null; const q=sh.getBoundingClientRect(); const f=sh.querySelector(".mx-sh-f"); const kids=[...sh.children].map(c=>(c.className||c.tagName).toString().split(" ")[0]);
    const res={sheet:[Math.round(q.top),Math.round(q.bottom)],kids,vh:innerHeight};
    if(!f){res.fuss=null; return res;} const fq=f.getBoundingClientRect(); res.fuss=[Math.round(fq.top),Math.round(fq.bottom)];
    res.btn=[...f.querySelectorAll("button,a")].filter(e=>e.getClientRects().length).map(e=>{const z=e.getBoundingClientRect(); const o=document.elementFromPoint(z.left+z.width/2,z.top+z.height/2); return {t:e.textContent.trim().slice(0,18),w:Math.round(z.width),h:Math.round(z.height),b:Math.round(z.bottom),frei:!!o&&(o===e||e.contains(o)),cut:e.scrollWidth>e.clientWidth+1};});
    const body=sh.querySelector(".mx-sh-b"); if(body){res.body={sh:body.scrollHeight,ch:body.clientHeight,ov:getComputedStyle(body).overflowY};} return res;});
   await p.screenshot({path:`${O}/${thema}-${w}x${h}-${a}.png`});
   if(!r){ out.push(`${a}: feuille non ouverte`); rot++; }
   else { const pb=[]; if(!r.fuss) pb.push("pas de pied"); else { if(r.fuss[1]>h+0.5||r.fuss[0]<0) pb.push(`pied hors écran ${r.fuss}`); for(const x of r.btn){ if(x.b>h+0.5) pb.push(`«${x.t}» sous le bord`); if(!x.frei) pb.push(`«${x.t}» couvert`); if(mob&&x.h<44) pb.push(`«${x.t}» h ${x.h}`); if(x.cut) pb.push(`«${x.t}» coupé`);} }
     if(r.sheet[0]<0) pb.push("haut de feuille hors écran"); if(pb.length) rot++;
     out.push(`${a}: ${pb.length?"ROUGE "+pb.join(", "):"ok"} · feuille ${r.sheet} pied ${r.fuss} boutons ${JSON.stringify(r.btn?.map(x=>x.t+" "+x.w+"x"+x.h))} corps ${JSON.stringify(r.body)} enfants ${r.kids.join("|")}`); }
   await p.keyboard.press("Escape"); await p.waitForTimeout(300); await p.evaluate(()=>{const s=document.querySelector(".mx-scrim.on"); if(s) s.click();}); await p.waitForTimeout(500);
  }
 }catch(e){ out.push("ERREUR "+String(e.message).slice(0,140)); rot++; }
 console.log(`${thema} ${w}x${h}${mob?" doigt":" souris"}\n  `+out.join("\n  ")); await ctx.close(); }
await b.close(); console.log(rot?"ROUGE "+rot:"VERT");
