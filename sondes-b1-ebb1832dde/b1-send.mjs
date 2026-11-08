import { chromium } from "playwright";
const b=await chromium.launch();
for (const thema of ["light","dark"]) for (const [w,h] of [[390,844],[1440,900]]) { const mob=w<900; const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:mob,hasTouch:mob}); const p=await ctx.newPage();
await p.goto("http://127.0.0.1:5496/ma/team?dev=ma&welt=palette&mid=ma-13"); await p.waitForSelector(".maapp"); await p.evaluate((t)=>{const r=document.documentElement; const s=()=>{if(r.getAttribute("data-theme")!==t) r.setAttribute("data-theme",t);}; s(); new MutationObserver(s).observe(r,{attributes:true,attributeFilter:["data-theme"]});},thema); await p.waitForTimeout(2500);
const k=p.locator('[data-anker="ma-tab-chat"]'); if(await k.count()) await k.first().click(); await p.waitForTimeout(3000);
await p.evaluate(()=>document.querySelector('[data-a="w-open"][data-v="dispo"]').click()); await p.waitForTimeout(1200);
console.log(thema,w,JSON.stringify(await p.evaluate(()=>{const lum=(c)=>{const m=c.match(/[\d.]+/g).map(Number); const f=(v)=>{v/=255; return v<=0.03928?v/12.92:((v+0.055)/1.055)**2.4;}; return 0.2126*f(m[0])+0.7152*f(m[1])+0.0722*f(m[2]);}; const cr=(a,b)=>{const x=lum(a),y=lum(b); return +((Math.max(x,y)+0.05)/(Math.min(x,y)+0.05)).toFixed(2);};
 const sb=document.querySelector('[data-anker="ma-team-b1.dispo"] .mx-sendb'); const cs=getComputedStyle(sb); let e=sb.parentElement, bg="rgba(0, 0, 0, 0)"; while(e){const c=getComputedStyle(e).backgroundColor; if(!/rgba\(0, 0, 0, 0\)/.test(c)){bg=c;break;} e=e.parentElement;}
 const comp=document.querySelector('[data-anker="ma-team-b1.dispo"] .mx-comp'); const cb=comp.getBoundingClientRect(); const fa=document.querySelector('[data-anker="ma-team-b1.dispo"]').getBoundingClientRect();
 return {send:cs.backgroundColor, icon:cs.color, fond:bg, bord:cs.borderColor+" "+cs.borderWidth, shadow:cs.boxShadow.slice(0,60), contraste:cr(cs.backgroundColor,bg), compBas:Math.round(cb.bottom), fadenBas:Math.round(fa.bottom), disabled:sb.disabled, opacity:cs.opacity};})));
await ctx.close(); }
await b.close();
