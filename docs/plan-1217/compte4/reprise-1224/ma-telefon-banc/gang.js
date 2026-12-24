const D="/tmp/claude-0/s/512323973016/scratchpad/mo/";
const AUD=(function(){
 const vis=e=>{const r=e.getBoundingClientRect();if(!r.width||!r.height)return false;for(let x=e;x;x=x.parentElement){const s=getComputedStyle(x);if(s.visibility==="hidden"||+s.opacity<.1)return false}return true};
 const n=e=>e.tagName.toLowerCase()+"."+String(e.className.baseVal??e.className).trim().split(/\s+/).slice(0,2).join(".")+(e.closest("[data-anker]")?"@"+e.closest("[data-anker]").dataset.anker:""); const t=e=>(e.innerText||e.getAttribute("aria-label")||e.placeholder||"").replace(/\s+/g," ").trim().slice(0,32);
 const W=innerWidth, out={}, add=(k,e)=>{(out[k+" "+n(e)]??=[]).push(t(e))};
 const bs=[...document.querySelectorAll(".mx-sheet.on,.modal-bg,.frage-bg,dialog[open]")].filter(e=>vis(e)&&e.innerText.trim().length>5), R=bs.pop()||document.querySelector(".maapp");
 if(document.documentElement.scrollWidth>W+1)out["SEITE QUER "+document.documentElement.scrollWidth]=[""];
 for(const e of R.querySelectorAll("*")){ if(!vis(e)||e.closest("svg"))continue; const s=getComputedStyle(e),r=e.getBoundingClientRect();
  const scr=(()=>{for(let x=e;x&&x!==R.parentElement;x=x.parentElement){if(/auto|scroll/.test(getComputedStyle(x).overflowX)&&x.scrollWidth>x.clientWidth+1&&x!==R&&!x.matches(".mx-sh-b,.maapp,main"))return true}return false})();
  const eig=[...e.childNodes].some(c=>c.nodeType===3&&c.textContent.trim());
  if((r.right>W+1||r.left<-1)&&!scr&&(eig||e.matches("button,input")))add("RAUS"+Math.round(r.right),e);
  if(eig&&/hidden|clip/.test(s.overflowX)&&e.scrollWidth>e.clientWidth+1)add("GEKÜRZT",e);
  if(eig&&/hidden|clip/.test(s.overflowY)&&e.scrollHeight>e.clientHeight+3)add("HÖHE-AB",e);
  if(eig&&!/hidden|clip|auto|scroll/.test(s.overflowX)&&s.display!=="inline"&&e.scrollWidth>e.clientWidth+2&&e.clientWidth>0)add("ÜBER"+(e.scrollWidth-e.clientWidth),e);
  if(e.matches("input:not([type=file]):not([type=checkbox])")&&e.scrollWidth>e.clientWidth+2)add("FELD-AB",e);
  if(e.matches("button,a[href],input:not([type=hidden]):not([type=file]):not([type=checkbox]):not([type=radio]),textarea,[role=button],[role=tab]")&&(r.height<43.5||r.width<43.5)){const a=getComputedStyle(e,"::after");const g=a.content!=="none"&&parseFloat(a.height)>=43.5&&parseFloat(a.width)>=43.5; if(!g)add("TIPP"+Math.round(r.width)+"x"+Math.round(r.height),e);}
  if(eig&&parseFloat(s.fontSize)<12)add("KLEIN"+s.fontSize,e);
 }
 // zwei Texte übereinander
 const tx=[...R.querySelectorAll("*")].filter(e=>vis(e)&&!e.closest("svg")&&[...e.childNodes].some(c=>c.nodeType===3&&c.textContent.trim())).map(e=>{const g=document.createRange();g.selectNodeContents(e);return [e,[...g.getClientRects()].filter(r=>r.width>3)]});
 for(let i=0;i<tx.length;i++)for(let j=i+1;j<Math.min(tx.length,i+12);j++){const [a,A]=tx[i],[b,B]=tx[j];if(a.contains(b)||b.contains(a))continue; const fest=x=>{for(let y=x;y&&y!==R;y=y.parentElement)if(/fixed|sticky/.test(getComputedStyle(y).position))return true};if(fest(a)!==fest(b))continue;
  if(A.some(p=>B.some(q=>Math.min(p.right,q.right)-Math.max(p.left,q.left)>3&&Math.min(p.bottom,q.bottom)-Math.max(p.top,q.top)>5)))add("ÜBEREINANDER«"+t(b)+"»",a);}
 return [R.className.slice(0,30),Object.entries(out).map(([k,v])=>k+(v.length>1?" ×"+v.length:"")+" «"+[...new Set(v)].slice(0,2).join("|")+"»")];
}).toString();
const TAST=(function(H){ // jedes Feld antippen, Tastatur offen: sieht man es noch?
 const bs=[...document.querySelectorAll(".mx-sheet.on,.modal-bg,.frage-bg,dialog[open]")].filter(e=>e.innerText.trim().length>5&&e.getClientRects().length), R=bs.pop()||document.querySelector(".maapp"); const o=[];
 for(const f of R.querySelectorAll("textarea,input:not([type=file]):not([type=checkbox]):not([type=hidden]):not([type=date])")){ if(!f.getClientRects().length||f.disabled)continue; f.focus(); f.scrollIntoView({block:"nearest"}); const r=f.getBoundingClientRect(), y=Math.min(r.top+Math.min(r.height,44)/2,r.bottom-4), z=document.elementFromPoint(r.left+r.width/2,y); if(r.top<0||r.top+30>innerHeight||!(z===f||f.contains(z)||z?.contains(f)))o.push((f.getAttribute("aria-label")||f.placeholder||f.id||"?").slice(0,30)+" y"+Math.round(r.top)+(z?" unter "+z.tagName+"."+String(z.className).slice(0,20):"")); }
 return o; }).toString();
const T=(w,i=0)=>q.getByText(w).filter({visible:true}).nth(i).tap({timeout:5000}); const warte=(ms)=>q.waitForTimeout(ms); let q;
const auf=async(o)=>{await t.geh(o==="/ma/plan"?"/ma/tank":"/ma/plan"); await t.geh(o); await warte(1300);};
const S0={ heute:async()=>auf("/ma/heute"), plan:async()=>auf("/ma/plan"), schicht:async()=>{await auf("/ma/plan"); await T("heute · bestätigt"); await warte(1300);},
 btb:async()=>{await auf("/ma/heute"); await T("Bautagebuch"); await warte(1500); await T("Behinderung",1).catch(()=>{}); await T("＋ Mangel").catch(()=>{}); await warte(300);}, psa:async()=>{await auf("/ma/heute"); await q.locator("button",{hasText:/^Öffnen$/}).first().tap(); await warte(1300);},
 zeiten:async()=>{await S0.schicht(); await T("Zeiten erfassen"); await warte(1500);}, kannnicht:async()=>{await S0.schicht(); await T("Kann nicht —"); await warte(1500);}, problem:async()=>{await S0.schicht(); await T("Problem auf dieser Baustelle melden"); await warte(1500);},
 abwesend:async()=>{await S0.schicht(); await T("🔴 abwesend"); await warte(1200);}, notfall:async()=>{await S0.schicht(); await q.locator("button",{hasText:/^Notfall$/}).last().tap(); await warte(1200);},
 ln:async()=>{await S0.schicht(); await T("hochladen"); await warte(1500);}, protokoll:async()=>{await auf("/ma/profil"); await T("Rückgabe / Protokoll"); await warte(1500);}, unterschriften:async()=>{await auf("/ma/profil"); await q.locator(".mx-prof-unters").first().tap({timeout:4000}); await warte(1300);} };
const STEPS=S0; let t;
for(const [B,DU,FS] of KOMBI){ t=await h.neu({uhr:new Date("2026-12-24T05:45:00Z"),breite:B}); q=t.page; await t.geh("/ma/profil"); await warte(2000); if(DU){await q.getByText("Dunkel",{exact:true}).first().tap();} for(let i=0;i<(FS?6:0);i++) await q.getByLabel("Schrift größer").first().tap(); await warte(500);
 log("######",B,DU?"dunkel":"hell",await q.evaluate(()=>document.documentElement.dataset.fsProzent));
 for(const n of NUR||Object.keys(STEPS)){ try{ await STEPS[n](); const [r,l]=await q.evaluate("("+AUD+")()"); await q.screenshot({path:D+[n,B,DU?"d":"h",FS?200:100].join("-")+".png"}); await q.setViewportSize({width:B,height:440}); await warte(250); const k=await q.evaluate("("+TAST+")()"); if(TS) await q.screenshot({path:D+[n,B,DU?"d":"h",FS?200:100,"t"].join("-")+".png"}); await q.setViewportSize({width:B,height:780}); await warte(150); log("== "+n+" ["+r+"]"+(k.length?" TASTATUR: "+k.join(" ; "):"")+"\n   "+l.join("\n   ")); }catch(e){log("!! "+n+" "+e.message.split("\n")[0].slice(0,120)); await q.setViewportSize({width:B,height:780});} }
 await t.ctx.close(); }
