import { createRequire } from 'node:module'; import { oeffne, alsFn } from './lib.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'); const [w,h]=process.argv[2].split('x').map(Number), aus=process.argv[3];
const b=await chromium.launch(), p0=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:w<700,hasTouch:w<700});
const p=await oeffne(p0,''); await p.waitForFunction(alsFn('window.FERTIG===1'),null,{timeout:90000}); await p0.waitForTimeout(2500);
const zaehl=()=>{const V=innerWidth,H=innerHeight,sicht=e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);if(r.width<2||r.height<2||r.bottom<=0||r.right<=0||r.top>=H||r.left>=V||c.visibility==='hidden'||+c.opacity<.05)return false;const x=Math.min(V-1,Math.max(0,r.left+r.width/2)),y=Math.min(H-1,Math.max(0,r.top+r.height/2)),o=document.elementFromPoint(x,y);return !!o&&(e.contains(o)||o.contains(e))};
 const kn=[...document.querySelectorAll('button,a,select,input,[role=button],[data-do]')].filter(sicht);const w=document.createTreeWalker(document.body,4);let wo=0,gr={},n;while(n=w.nextNode()){const t=n.data.trim();if(!t||!sicht(n.parentElement))continue;wo+=t.split(/\s+/).length;const f=getComputedStyle(n.parentElement).fontSize;gr[f]=(gr[f]||0)+1}
 return{knoepfe:kn.length,worte:wo,groessen:Object.keys(gr).length,klein:Object.entries(gr).filter(([k])=>parseFloat(k)<12).reduce((a,[,v])=>a+v,0)}};
const t=async n=>{await p0.waitForTimeout(700);console.log(w,n,JSON.stringify(await p.evaluate(zaehl)));await p0.screenshot({path:aus+'/'+w+'-'+n+'.png'})};
await t('0-start');
for(const i of [1,2,3]){await p.evaluate(i=>{const e=document.querySelector('[data-do="modus:'+i+'"]');e&&e.click()},i);await p0.waitForTimeout(1500);await t(i+'-modus')}
await p.evaluate(()=>document.querySelector('[data-do="modus:0"]')?.click());await p0.waitForTimeout(800);
console.log(JSON.stringify(await p.evaluate(()=>[...document.querySelectorAll('header [data-do],#leiste [data-do],#stadt>.glas [data-do],#flaeche>[id],#stadt>[id]')].map(e=>(e.dataset.do||'#'+e.id)+'|'+(e.innerText||'').trim().replace(/\s+/g,' ').slice(0,28)).slice(0,90))));
await b.close();process.exit(0);
