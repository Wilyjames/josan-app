// 2b 5225 · zones 44 globales (.mx-ib0, .mx-sh-h .mx-x) : 9 points dans la zone de chaque cible, puis centre et bord de chaque voisin (≤ 30 px) — doigt réel.
import { chromium } from "playwright";
const PORT=+process.argv[2], AUS=process.argv[3]; const b=await chromium.launch();
const SEL='.maapp .mx-ib0, .maapp .mx-sh-h .mx-x';
for (const [w,h] of (process.env.G||"320x568,390x844,568x320,1440x900").split(",").map(s=>s.split("x").map(Number))) { const touch=w<1024;
 const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch,timezoneId:"Europe/Berlin",locale:"de-DE"}); const p=await ctx.newPage();
 const tap=(x,y)=>touch?p.touchscreen.tap(x,y):p.mouse.click(x,y);
 const tapEl=async(loc)=>{ await loc.evaluate(e=>e.scrollIntoView({block:"center",behavior:"instant"})); await p.waitForTimeout(200); const r=await loc.boundingBox(); await tap(r.x+r.width/2,r.y+r.height/2); await p.waitForTimeout(700); };
 const start=async(tab)=>{ await p.clock.setFixedTime(new Date("2026-11-12T10:00:00+01:00")); await p.goto(`http://127.0.0.1:${PORT}/?dev=ma&welt=palette&mid=ma-13`); await p.waitForSelector(".maapp",{timeout:90000}); await p.waitForTimeout(1800);
   for (const x of await p.locator(".nbell-ruf-x").all()) await x.click().catch(()=>{});
   await p.locator(".maapp nav button, .maapp .mx-side button").filter({hasText:tab}).first().click(); await p.waitForTimeout(1300); };
 const pruefen=async(name)=>{
  const ziele=await p.evaluate((SEL)=>[...document.querySelectorAll(SEL)].filter(e=>{const q=e.getBoundingClientRect(); const s=getComputedStyle(e); return q.width&&s.visibility!=="hidden"&&q.bottom>0&&q.top<innerHeight&&!e.closest("[aria-hidden=true]")&&!(e.closest(".mx-sheet")&&!e.closest(".mx-sheet.on"));}).map((e,i)=>{e.setAttribute("data-zz",i); return i;}),SEL);
  const res=[];
  for (const i of ziele) {
   const g=await p.evaluate((i)=>{const T=document.querySelector(`[data-zz="${i}"]`); const q=T.getBoundingClientRect(); const a=getComputedStyle(T,"::after"); const zw=Math.max(q.width,parseFloat(a.width)||0), zh=Math.max(q.height,parseFloat(a.height)||0); const cx=q.left+q.width/2, cy=q.top+q.height/2; const Z=[cx-zw/2,cy-zh/2,cx+zw/2,cy+zh/2];
     const pts=[]; for(const fy of [0.12,0.5,0.88]) for(const fx of [0.12,0.5,0.88]) pts.push([Z[0]+(Z[2]-Z[0])*fx,Z[1]+(Z[3]-Z[1])*fy]);
     const K=T.closest("[role=dialog], .mx-sheet, .mx-top, header, nav")||document.querySelector(".maapp"); const vois=[...K.querySelectorAll("button, a[href], [role=button], input, summary, label, select")].filter(e=>e!==T&&!T.contains(e)&&!e.contains(T)&&e.getClientRects().length&&getComputedStyle(e).visibility!=="hidden"&&!e.closest("[aria-hidden=true]")).map(e=>{const r=e.getBoundingClientRect(); const dx=Math.max(Z[0]-r.right,r.left-Z[2],0), dy=Math.max(Z[1]-r.bottom,r.top-Z[3],0); return {e,r,d:Math.hypot(dx,dy)};}).filter(v=>v.d<30&&v.r.width>0&&v.r.top<innerHeight&&v.r.bottom>0);
     vois.forEach((v,j)=>v.e.setAttribute("data-vv",i+"-"+j));
     return {t:T.getAttribute("data-anker")||T.getAttribute("aria-label")||T.className, box:[Math.round(q.width),Math.round(q.height)], zone:[Math.round(zw),Math.round(zh)], pts, vois:vois.map((v,j)=>({id:i+"-"+j,t:(v.e.getAttribute("data-anker")||v.e.getAttribute("aria-label")||v.e.innerText||v.e.tagName).trim().replace(/\s+/g," ").slice(0,22),d:Math.round(v.d),c:[v.r.left+v.r.width/2,v.r.top+v.r.height/2],b:[Math.min(Math.max(cx,v.r.left+3),v.r.right-3),Math.min(Math.max(cy,v.r.top+3),v.r.bottom-3)]}))};},i);
   const qui=async(x,y,selCible)=>{ await p.evaluate((s)=>{window.__hit=null; const c=document.querySelector(s); window.addEventListener("click",(ev)=>{window.__hit=(ev.target===c||c.contains(ev.target))?"cible":(ev.target.closest("[data-zz]")?"CROIX/IB0":(ev.target.closest("[data-vv]")?"autre voisin":(String(ev.target.className).split(" ")[0]||ev.target.tagName))); ev.stopPropagation(); ev.preventDefault();},{capture:true,once:true});},selCible); await tap(x,y); await p.waitForTimeout(150); return p.evaluate(()=>window.__hit); };
   let ok=0; const ko=[]; for (const [x,y] of g.pts){ const r=await qui(x,y,`[data-zz="${i}"]`); if(r==="cible") ok++; else ko.push(`(${Math.round(x)},${Math.round(y)})→${r}`); }
   const vr=[]; for (const v of g.vois) for (const [k,pt] of [["centre",v.c],["bord",v.b]]) { const r=await qui(pt[0],pt[1],`[data-vv="${v.id}"]`); if(r!=="cible") vr.push(`${v.t}(${v.d}px,${k})→${r}`); }
   res.push(`${g.t} ${g.box.join("x")} zone ${g.zone.join("x")}: ${ok}/9${ko.length?" KO "+ko.join(" "):""} ; voisins ${g.vois.length} [${g.vois.map(v=>v.t+" "+v.d+"px").join(", ")}] ${vr.length?"VOLÉS: "+vr.join(" ; "):"aucun tap volé"}`);
  }
  await p.screenshot({path:`${AUS}/${name}-${w}x${h}.png`});
  return `${name}: ${res.length?res.join(" || "):"aucune cible .mx-ib0/.mx-x visible"}`; };
 const out=[];
 try {
  await start("Heute"); out.push(await pruefen("en-tête Heute"));
  const row=p.locator('.maapp .mx-row[aria-haspopup="dialog"]').filter({visible:true}).first(); if(await row.count()){ await tapEl(row); out.push(await pruefen("feuille Heute (1b)")); } else out.push("feuille Heute: pas d'ouvreur");
  await start("Heute"); const menu=p.locator('.maapp [data-anker="ma-kopf-menu"]').filter({visible:true}).first(); if(await menu.count()){ await tapEl(menu); out.push(await pruefen("menu du kopf (1b)")); } else out.push("menu du kopf: absent à cette taille");
  for (const [lbl,txt] of [["Notfall (2b)","Notfall"],["Problem melden (2b)","Problem"]]) { await start("Plan"); if (!(await p.locator(".mx-sd-links").first().isVisible().catch(()=>false))) { await p.locator('[data-anker="ma-plan-karte"]').first().click(); await p.waitForTimeout(900); }
    const bt=p.locator(".maapp .mx-sd-links button").filter({hasText:txt}).first(); if(await bt.count()){ await tapEl(bt); out.push(await pruefen(lbl)); } else out.push(lbl+": pas d'ouvreur"); }
 } catch(e){ out.push("ÉCHEC "+String(e).slice(0,200)); }
 console.log(`${w}x${h} ${touch?"(doigt)":"(souris)"}`); for(const o of out) console.log("   ",o); await ctx.close(); }
await b.close();
