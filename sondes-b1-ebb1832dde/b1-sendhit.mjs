import { chromium } from "playwright";
const b=await chromium.launch();
for (const [w,h] of [[568,320]]) { const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:true,hasTouch:true}); const p=await ctx.newPage();
await p.goto("http://127.0.0.1:5496/ma/team?dev=ma&welt=palette&mid=ma-13"); await p.waitForSelector(".maapp"); await p.waitForTimeout(2500);
const k=p.locator('[data-anker="ma-tab-chat"]'); if(await k.count()) await k.first().click(); await p.waitForTimeout(3000);
await p.evaluate(()=>document.querySelector('[data-a="w-open"][data-v="dispo"]').click()); await p.waitForTimeout(1200); await p.screenshot({path:"b1real/send-568.png"});
console.log(w+"x"+h, await p.evaluate(()=>{const e=document.querySelector('[data-anker="ma-team-b1.dispo"] .mx-sendb'); const q=e.getBoundingClientRect(); const cx=q.left+q.width/2, cy=q.top+q.height/2; const hit=(x,y)=>{const t=document.elementFromPoint(x,y); return !!(t&&(t===e||e.contains(t)));}; let u=0,d=0,l=0,r=0; while(u<40&&hit(cx,cy-u-1))u++; while(d<40&&hit(cx,cy+d+1))d++; while(l<40&&hit(cx-l-1,cy))l++; while(r<40&&hit(cx+r+1,cy))r++; const a=getComputedStyle(e,"::after"); const o=document.elementFromPoint(cx,cy); return `box ${Math.round(q.width)}x${Math.round(q.height)} @${Math.round(q.left)},${Math.round(q.top)} hit ${l+r+1}x${u+d+1} dessus=${o?(o.className||o.tagName).toString().slice(0,50):"rien"} scrollY=${scrollY}`;}));
await ctx.close(); }
await b.close();
