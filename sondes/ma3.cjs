const { chromium } = require('playwright');
const LONG='Baustellenkoordinationsverantwortlicher-Sicherungsposten-Rangierbegleiter_ABCDEFGHIJKLMNOP';
const tab=async(p,t)=>p.evaluate((t)=>{const c=[...document.querySelectorAll('button,a,[role=tab]')].filter(e=>e.innerText&&e.innerText.trim().split('\n').pop().trim()===t&&e.getBoundingClientRect().width>0);c.length&&c[c.length-1].click();},t);
(async()=>{const b=await chromium.launch();
for(const port of [5197,5196]){const nm=port===5197?'prod':'tête';for(const w of [320,375]){const p=await b.newPage({viewport:{width:w,height:740}});
 await p.goto(`http://localhost:${port}/?dev=ma&mid=dorian-hellmann&welt=ma`,{waitUntil:'networkidle'});await p.waitForTimeout(2000);
 const badge=await p.evaluate(()=>{const e=document.querySelector('.maapp .mahead .nbell-badge');if(!e)return null;const cs=getComputedStyle(e);return {fs:cs.fontSize,txt:e.textContent,w:e.offsetWidth,sw:e.scrollWidth,h:e.offsetHeight,sh:e.scrollHeight}});
 await tab(p,'Team');await p.waitForTimeout(1500);
 const chat=await p.evaluate((L)=>{let n=0;const root=document.querySelector('.maapp .macontent')||document.body;for(const e of root.querySelectorAll('*')){if(e.children.length===0&&e.textContent.trim().length>3&&!e.closest('button')&&n<40){e.textContent+=' '+L;n++;}}
  const vw=innerWidth;const hors=[...root.querySelectorAll('*')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.right>vw+1&&!e.closest('[style*="overflow"]')}).map(e=>String(e.className).slice(0,25));return {inj:n,ov:document.documentElement.scrollWidth-vw,nh:hors.length,hors:[...new Set(hors)].slice(0,4)}},LONG);
 await tab(p,'Material');await p.waitForTimeout(1500);
 const mat=await p.evaluate(()=>[...document.querySelectorAll('.ma-mat-puce.frist,.ma-mat-puce.abh')].slice(0,2).map(e=>e.className.split(' ').pop()+':'+getComputedStyle(e).color));
 await p.emulateMedia({colorScheme:'dark'});await p.evaluate(()=>document.documentElement.setAttribute('data-theme','dark'));await p.waitForTimeout(300);
 const matD=await p.evaluate(()=>[...document.querySelectorAll('.ma-mat-puce.frist,.ma-mat-puce.abh')].slice(0,2).map(e=>e.className.split(' ').pop()+':'+getComputedStyle(e).color));
 console.log(nm,w,'badge',JSON.stringify(badge),'\n   chat',JSON.stringify(chat),'\n   puces clair',JSON.stringify(mat),'sombre',JSON.stringify(matD));await p.close();}}
await b.close();})();
