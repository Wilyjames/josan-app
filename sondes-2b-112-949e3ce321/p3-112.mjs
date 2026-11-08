// 2b 949e · feuille Notfall : « 112 » et croix au DOIGT RÉEL, 9 points, portrait et paysage bas ; la zone de la croix ne vole rien.
import { chromium } from "playwright";
const PORT=+process.argv[2], AUS=process.argv[3]; const b=await chromium.launch();
const G=(process.env.G||"320x568,390x844,768x1024,1440x900,568x320,667x375,844x390").split(",").map(s=>s.split("x").map(Number));
for (const [w,h] of G) { const touch=w<1024||h<500;
 const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:touch,timezoneId:"Europe/Berlin",locale:"de-DE"}); const p=await ctx.newPage();
 const tap=(x,y)=>touch?p.touchscreen.tap(x,y):p.mouse.click(x,y);
 const ouvrir=async()=>{ await p.clock.setFixedTime(new Date("2026-11-12T10:00:00+01:00"));
  await p.goto(`http://127.0.0.1:${PORT}/?dev=ma&welt=palette&mid=ma-13`); await p.waitForSelector(".maapp",{timeout:90000}); await p.waitForTimeout(1800);
  for (const x of await p.locator(".nbell-ruf-x").all()) await x.click().catch(()=>{});
  await p.locator(".maapp nav button, .maapp .mx-side button").filter({hasText:"Plan"}).first().click(); await p.waitForTimeout(1500);
  if (!(await p.locator(".mx-sd-links").first().isVisible().catch(()=>false))) { await p.locator('[data-anker="ma-plan-karte"]').first().click(); await p.waitForTimeout(1000); }
  // « Notfall » au doigt
  const nb=p.locator(".maapp .mx-sd-links button").filter({hasText:"Notfall"}).first(); await nb.evaluate(e=>e.scrollIntoView({block:"center",behavior:"instant"})); await p.waitForTimeout(250);
  const r=await nb.boundingBox(); await tap(r.x+r.width/2,r.y+r.height/2); await p.waitForTimeout(700);
  return p.evaluate(()=>!!document.querySelector('.mx-q-blatt.on [data-anker="mitarbeiter-notfall"], .mx-q-blatt.on a[href="tel:112"]')); };
 const neun=async(sel,marge)=>{ // 9 points : coins à « marge » px à l'intérieur (ou dans la zone de 44 centrée pour la croix), bords, centre
  const el=p.locator(sel).first(); await el.evaluate(e=>e.scrollIntoView({block:"nearest",behavior:"instant"})); await p.waitForTimeout(200);
  const g=await el.evaluate((e,m)=>{const q=e.getBoundingClientRect(); const z=parseFloat(getComputedStyle(e,"::after").width)||0; const zh=parseFloat(getComputedStyle(e,"::after").height)||0; const W=Math.max(q.width,z), H=Math.max(q.height,zh); const cx=q.left+q.width/2, cy=q.top+q.height/2;
    const xs=[cx-W/2+m,cx,cx+W/2-m], ys=[cy-H/2+m,cy,cy+H/2-m]; const pts=[]; for(const y of ys) for(const x of xs) pts.push([x,y]);
    return {box:[Math.round(q.width),Math.round(q.height)],zone:[Math.round(W),Math.round(H)],pts,dansEcran:q.top>=0&&q.bottom<=innerHeight&&q.left>=0&&q.right<=innerWidth};},marge);
  let ok=0; const ko=[];
  for (const [x,y] of g.pts) {
   await p.evaluate((sel)=>{window.__hit=null; const e=document.querySelector(sel); window.addEventListener("click",(ev)=>{ window.__hit=(ev.target===e||e.contains(ev.target))?"cible":((ev.target.getAttribute&&ev.target.getAttribute("data-anker"))||String(ev.target.className).split(" ")[0]||ev.target.tagName); ev.preventDefault(); ev.stopPropagation(); },{capture:true,once:true});},sel);
   await tap(x,y); await p.waitForTimeout(150); const hit=await p.evaluate(()=>window.__hit);
   if(hit==="cible") ok++; else ko.push(`(${Math.round(x)},${Math.round(y)})→${hit}`);
  }
  return {ok,box:g.box,zone:g.zone,ko,dansEcran:g.dansEcran}; };
 try {
  if(!(await ouvrir())){ console.log(`${w}x${h} feuille Notfall NON ouverte`); await ctx.close(); continue; }
  await p.screenshot({path:`${AUS}/notfall-${w}x${h}.png`});
  const T112='.mx-q-blatt.on a[href="tel:112"]', X='.mx-q-blatt.on .mx-sh-h .mx-x';
  const r112=await neun(T112,4); const rx=await neun(X,3);
  // voisins de la zone de la croix : éléments actifs à moins de 30 px de la zone ; tap au centre et au bord le plus proche
  const vois=await p.evaluate((X)=>{const x=document.querySelector(X); const q=x.getBoundingClientRect(); const z=parseFloat(getComputedStyle(x,"::after").width)||q.width; const cx=q.left+q.width/2, cy=q.top+q.height/2; const Z=[cx-z/2,cy-z/2,cx+z/2,cy+z/2];
    return [...document.querySelectorAll(".mx-q-blatt.on button, .mx-q-blatt.on a, .mx-q-blatt.on [role=button], .mx-q-blatt.on input")].filter(e=>e!==x&&!x.contains(e)&&e.getClientRects().length).map(e=>{const r=e.getBoundingClientRect(); const dx=Math.max(Z[0]-r.right,r.left-Z[2],0), dy=Math.max(Z[1]-r.bottom,r.top-Z[3],0); return {t:(e.getAttribute("data-anker")||e.innerText||e.getAttribute("aria-label")||e.tagName).trim().slice(0,22),d:Math.round(Math.hypot(dx,dy)),c:[r.left+r.width/2,r.top+r.height/2],bx:[Math.min(Math.max(cx,r.left+3),r.right-3),Math.min(Math.max(cy,r.top+3),r.bottom-3)]};}).filter(v=>v.d<30);},X);
  const vr=[]; for (const v of vois) for (const pt of [v.c,v.bx]) { const hit=await p.evaluate(([x,y,X])=>{const t=document.elementFromPoint(x,y); return t?(t.closest(X)?"CROIX":"voisin"):"null";},[pt[0],pt[1],X]); vr.push(`${v.t}(${v.d}px):${hit}`); }
  // croix au centre, vrai effet : la feuille se ferme
  const xc=await p.locator(X).first().boundingBox(); await tap(xc.x+xc.width/2,xc.y+xc.height/2); await p.waitForTimeout(600); const ferme=!(await p.evaluate(()=>!!document.querySelector(".mx-q-blatt.on")));
  console.log(`${w}x${h} ${touch?"doigt":"souris"} | 112 ${r112.ok}/9 (${r112.box.join("x")}${r112.dansEcran?"":", défilé"})${r112.ko.length?" KO "+r112.ko.join(" "):""} | croix ${rx.ok}/9 (${rx.box.join("x")} zone ${rx.zone.join("x")})${rx.ko.length?" KO "+rx.ko.join(" "):""} | voisins zone croix: ${vr.join(", ")||"aucun < 30 px"} | tap croix → feuille ${ferme?"fermée":"RESTE"}`);
 } catch(e){ console.log(`${w}x${h} ÉCHEC`,String(e).slice(0,220)); }
 await ctx.close(); }
await b.close();
