const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
for (const [n,vw,vh,dsf] of [['m',390,844,2],['d',1440,900,2]]){
const p=await b.newPage({viewport:{width:vw,height:vh},deviceScaleFactor:dsf});const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join('|')));p.on('console',m=>{if(m.type()==='error'||/essenz|angehalten/.test(m.text()))errs.push(m.text())});
await p.goto('http://localhost:8799/index.html');await p.waitForTimeout(6000);
const el=await p.$('.zw-buehne');await el.screenshot({path:`/tmp/essenz-${n}0.png`});
const ov=await p.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+1);
let schritte=0;
for(const tab of ['stoerung','ablauf','zwilling','stunden']){
  await p.evaluate((t)=>document.querySelector(`.es-tabs button[data-tab=${t}]`).click(),tab);
  const n2=await p.evaluate(()=>document.querySelectorAll('.es-liste button').length);
  for(let i=0;i<n2;i++){
    await p.evaluate((i)=>document.querySelectorAll('.es-liste button')[i].click(),i);
    for(let k=0;k<40;k++){schritte++;const w=await p.evaluate(()=>{const b=document.querySelector('.es-spiel button[data-sp=weiter]');if(b&&!b.disabled){b.click();return true}return false});if(!w)break;}
    if(n==='d'&&tab==='ablauf'&&i===0){await p.waitForTimeout(2500);await el.screenshot({path:'/tmp/essenz-abl.png'});}
    if(n==='d'&&tab==='zwilling'&&i===0){await p.evaluate(()=>{document.querySelector('.es-spiel button[data-sp=zurueck]').click()});await p.waitForTimeout(1500);await el.screenshot({path:'/tmp/essenz-kette.png'});}
    await p.evaluate(()=>document.querySelector('.es-spiel button[data-sp=zu]').click());
  }}
// clic sur un nœud → carte ; focus → bulle
await p.evaluate(()=>document.querySelector('.e2n[data-k=g3]').dispatchEvent(new MouseEvent('click',{bubbles:true})));await p.waitForTimeout(600);
const karte=await p.evaluate(()=>{const k=document.querySelector('#zs-karte');return k&&!k.hidden?k.querySelector('h3').textContent:null});
await el.screenshot({path:`/tmp/essenz-${n}k.png`});
console.log(n,'schritte',schritte,'errs',errs.length,'overflow',ov,'karte',karte);errs.slice(0,5).forEach(e=>console.log(' ',e.slice(0,260)));await p.close();}
await b.close();})();
