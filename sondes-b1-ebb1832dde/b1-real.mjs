import { chromium } from "playwright";
const B="http://127.0.0.1:5496", O="/tmp/claude-0/-home-user-josan-app/75ae33e1-4177-5c7a-aefa-68f3dc8fa2e5/scratchpad/resp/b1real";
const G=[[320,568],[390,844],[568,320],[1440,900]];
const b=await chromium.launch();
for (const thema of ["light","dark"]) for (const [w,h] of G){ const mob=w<900;
 const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:mob,hasTouch:mob});
 await ctx.addInitScript((t)=>{const s=()=>{if(document.documentElement.getAttribute("data-theme")!==t) document.documentElement.setAttribute("data-theme",t);}; s(); new MutationObserver(s).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});},thema);
 const p=await ctx.newPage(); const R={w,h,thema};
 try{
 await p.goto(B+"/ma/team?dev=ma&welt=palette&mid=ma-13",{waitUntil:"domcontentloaded",timeout:60000}); await p.waitForSelector(".maapp",{timeout:60000}); await p.evaluate((t)=>{const r=document.documentElement; const s=()=>{if(r.getAttribute("data-theme")!==t) r.setAttribute("data-theme",t);}; s(); new MutationObserver(s).observe(r,{attributes:true,attributeFilter:["data-theme"]});},thema); await p.waitForTimeout(800); await p.waitForTimeout(2500);
 const k=p.locator('[data-anker="ma-tab-chat"]'); if(await k.count()) await k.first().click(); await p.waitForTimeout(3500);
 await p.evaluate(()=>{for(const x of document.querySelectorAll(".nbell-ruf, .toast, .toasts")) x.style.display="none";});
 await p.screenshot({path:`${O}/${thema}-${w}-liste.png`});
 const m=await p.evaluate(()=>{const e=document.querySelector('[data-a="w-open"][data-v="dispo"]'); if(!e) return null; e.scrollIntoView({block:"center",behavior:"instant"}); const r=e.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2};});
 if(m){ if(mob) await p.touchscreen.tap(m.x,m.y); else await p.mouse.click(m.x,m.y); await p.waitForTimeout(1200); }
 R.mes=await p.evaluate(()=>{const c=document.querySelector('[data-anker="ma-team-b1.dispo"] .mx-comp'); if(!c) return "pas de composeur"; const o={};
  const inp=c.querySelector("input,textarea"); const ir=inp.getBoundingClientRect(); const cs=getComputedStyle(inp);
  const k=document.createElement("span"); k.style.cssText=`font:${cs.font};letter-spacing:${cs.letterSpacing};white-space:nowrap;position:fixed;visibility:hidden`; k.textContent=inp.placeholder; document.body.append(k); const pw=k.getBoundingClientRect().width; k.remove();
  const inner=ir.width-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);
  o.input={h:Math.round(ir.height),w:Math.round(ir.width),ph:inp.placeholder,phW:Math.round(pw),place:Math.round(inner),coupe:pw>inner+0.5,ellipse:cs.textOverflow};
  const kn=c.querySelector('[aria-haspopup="listbox"]').getBoundingClientRect(); o.knopf=Math.round(kn.height);
  const sb=c.querySelector(".mx-sendb").getBoundingClientRect(); o.send=[Math.round(sb.width),Math.round(sb.height)];
  o.compBas=Math.round(c.getBoundingClientRect().bottom); o.vh=innerHeight; const nav=document.querySelector(".mx-nav,.mx-bnav,nav"); o.navTop=nav?Math.round(nav.getBoundingClientRect().top):null;
  return o;});
 R.fond=await p.evaluate(()=>getComputedStyle(document.querySelector('.maapp')).backgroundColor); await p.screenshot({path:`${O}/${thema}-${w}-dispo.png`});
 }catch(e){R.err=String(e.message).slice(0,140);}
 console.log(JSON.stringify(R)); await ctx.close(); }
await b.close();
