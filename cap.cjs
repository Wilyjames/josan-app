// usage: node cap.cjs <index.html> <dossier sortie> <préfixe>
const { chromium } = require('playwright'); const fs=require('fs'); const path=require('path');
(async()=>{ const [,,html,out,pre]=process.argv; fs.mkdirSync(out,{recursive:true});
 const src=fs.readFileSync(html,'utf8'); const b=await chromium.launch(); const res=[];
 for (const w of [360,390,412,1280]) for (const th of ['light','dark']) {
  const h = w===1280?800:800; const ctx=await b.newContext({viewport:{width:w,height:h},colorScheme:th,deviceScaleFactor:1,reducedMotion:'reduce'});
  const p=await ctx.newPage();
  await p.route('**/*', r=>{const u=r.request().url(); if(u==='http://x.test/') return r.fulfill({body:src,contentType:'text/html'}); return r.fulfill({status:204,body:''});});
  await p.goto('http://x.test/'); await p.waitForTimeout(1500);
  const m=await p.evaluate(()=>{const d=document.documentElement; const q=s=>{const e=document.querySelector(s); if(!e) return null; const r=e.getBoundingClientRect(); return [Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)];};
   const over=[...document.querySelectorAll('#boot0 *')].filter(e=>{const r=e.getBoundingClientRect(); return r.width>0&&(r.left< -0.5||r.right>innerWidth+0.5);}).map(e=>e.tagName+'.'+(e.getAttribute('class')||''));
   return {quer:d.scrollWidth>innerWidth, sw:d.scrollWidth, boot:!!document.querySelector('#boot0'), logo:q('#boot0 .b0logo, #boot0 img, #boot0 svg'), over, anim:[...document.querySelectorAll('#boot0 *')].filter(e=>getComputedStyle(e).animationName!=='none').map(e=>e.tagName+'.'+(e.getAttribute('class')||'')+':'+getComputedStyle(e).animationName)};});
  res.push({w,th,...m}); await p.screenshot({path:path.join(out,`${pre}-${w}-${th}.png`)}); await ctx.close(); }
 await b.close(); console.log(JSON.stringify(res,null,0).replace(/},{/g,'},\n{'));
 process.exit(res.some(r=>r.quer||r.over.length||!r.boot)?1:0); })();
