require("../sondes-garde/nur-vitest.cjs");   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
const { chromium } = require("../lib/playwright-garde.mjs");
const G=[[320,568],[360,640],[390,844],[430,932],[568,320],[667,375],[844,390],[1024,768],[1280,800]];
const F=[["krank","Krank"],["sonst","Sonstig"],["gespraech","Gespräch"]];
(async()=>{const b=await chromium.launch();let rot=0;const shot=process.argv[2];
for(const [w,h] of G){const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:w<900,hasTouch:w<900});const p=await ctx.newPage();
await p.goto("http://localhost:5173/?dev=ma&mid=dorian-hellmann",{waitUntil:"networkidle",timeout:60000});await p.waitForTimeout(2000);
for(const [k] of F){
 await p.click('[data-anker="ma-tab-chat"]').catch(()=>{});await p.waitForTimeout(800);
 await p.locator('[data-anker="ma-einreichen"]').first().click().catch(()=>{});await p.waitForTimeout(600);
 const t=p.locator(`[data-a="w-form"][data-v="${k}"]`).first(); if(!(await t.count())){console.log(w,h,k,"pas de tuile");rot++;continue;}
 await t.click();await p.waitForTimeout(600);
 const r=await p.evaluate(()=>{const s=document.querySelector('.ma-c2-hote button[form="wform"]');if(!s)return"pas-de-senden";const q=s.getBoundingClientRect();const o=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);return (q.bottom<=innerHeight+1&&o&&(o===s||s.contains(o)))?"ok":"senden-hors-vue "+Math.round(q.bottom)+"/"+innerHeight;});
 if(shot&&w===320&&k==="krank")await p.screenshot({path:shot});
 // clavier : champ actif, fenêtre à 55 %
 const ids=await p.evaluate(()=>[...document.querySelectorAll('#wform input:not([type=file]):not([hidden]),#wform textarea')].map(e=>e.id));
 await p.setViewportSize({width:w,height:Math.round(h*0.55)});await p.waitForTimeout(200);
 let kb="ok";for(const id of ids){await p.focus("#"+id);await p.waitForTimeout(150);const v=await p.evaluate((id)=>{const e=document.getElementById(id);const q=e.getBoundingClientRect();return q.top>=0&&q.bottom<=innerHeight+1;},id);if(!v)kb="caché:"+id;}
 await p.setViewportSize({width:w,height:h});
 if(r!=="ok"||kb!=="ok"){rot++;console.log(w+"x"+h,k,r,kb);}
 await p.keyboard.press("Escape").catch(()=>{});await p.evaluate(()=>{const x=document.querySelector('.ma-c2-hote [data-a="w-sheetx"]');x&&x.click();});await p.waitForTimeout(300);
}
await ctx.close();}
await b.close();console.log("rouges",rot);process.exit(rot?1:0);})();
