const { chromium } = require("playwright"); const { PNG } = require("pngjs");
const lum=(r,g,b)=>{const f=c=>{c/=255;return c<=.03928?c/12.92:((c+.055)/1.055)**2.4};return .2126*f(r)+.7152*f(g)+.0722*f(b)};
async function worst(p, loc){ // fond réel sous le texte, ombre conservée
  await loc.scrollIntoViewIfNeeded(); const bb=await loc.boundingBox(); const col=await loc.evaluate(e=>{const c=getComputedStyle(e).color;e.style.setProperty("color","transparent","important");e.style.setProperty("-webkit-text-fill-color","transparent","important");return c;});
  const m=col.match(/[\d.]+/g).map(Number); const Lt=lum(m[0],m[1],m[2]); const im=PNG.sync.read(await p.screenshot({clip:bb})); let w=99;
  for(let i=0;i<im.data.length;i+=4){const L=lum(im.data[i],im.data[i+1],im.data[i+2]);w=Math.min(w,(Math.max(L,Lt)+.05)/(Math.min(L,Lt)+.05));}
  await loc.evaluate(e=>{e.style.removeProperty("color");e.style.removeProperty("-webkit-text-fill-color")}); return {c:+w.toFixed(2),col}; }
(async()=>{ const b=await chromium.launch(); const res=[];
 for (const w of [320,390,1440]) for (const t of ["light","dark"]) {
  const ctx=await b.newContext({viewport:{width:w,height:w===1440?900:760}}); await ctx.route("**/*",r=>r.request().url().startsWith("http://localhost:4704")?r.continue():r.abort());
  const p=await ctx.newPage(); const errs=[]; p.on("pageerror",e=>errs.push(e.message));
  await p.goto(`http://localhost:4704/harness-pw.html?t=${t}`); await p.waitForSelector(".pw-out"); await p.waitForTimeout(2500);
  await p.addStyleTag({content:"*{animation:none!important;transition:none!important}"});
  const r=await p.evaluate(()=>{const out=document.querySelector(".pw-out"); const ob=out.getBoundingClientRect(); const kb=document.querySelector(".pw-kopf").getBoundingClientRect();
   const h1=document.querySelector(".pw-h1"); const gold=h1.querySelector(".pw-h1-gold");
   const descs=[...document.querySelectorAll(".pw-desc")].map(d=>Math.round(d.getBoundingClientRect().height/parseFloat(getComputedStyle(d).lineHeight)));
   const ov=[...document.querySelectorAll(".pw-kopf *")].some(e=>{const b=e.getBoundingClientRect();return b.width>0&&!(b.right<=ob.left||b.left>=ob.right||b.bottom<=ob.top||b.top>=ob.bottom)});
   return {tiles:document.querySelectorAll(".pw-tile").length, svgIc:document.querySelectorAll(".pw-ic svg.pw-zug").length, emoji:[...document.querySelectorAll(".pw-ic")].filter(e=>!e.querySelector("svg")).length,
    fam:[...document.querySelectorAll(".pw-fam-h")].map(e=>e.textContent).join("|"), akte:!!document.querySelector('[data-anker="pw-eigene-akte"] [data-anker="pw-eigene-akte-tile"]'),
    h1:h1.textContent, gold:gold&&gold.textContent, logo:!!document.querySelector(".pw-kopf .pw-logo svg"), bg:!!document.querySelector(".pw-bg1")&&!!document.querySelector(".pw-bg2"),
    outInView:ob.top>=0&&ob.bottom<=innerHeight, outTop:Math.round(ob.top), outH:Math.round(ob.height), outOverlapsKopf:ov, maxDescLines:Math.max(...descs),
    hs:document.documentElement.scrollWidth-document.documentElement.clientWidth};});
  const outLoc=p.locator(".pw-out"); await outLoc.scrollIntoViewIfNeeded(); await outLoc.click(); const home=await p.evaluate(()=>window.__home);
  await p.locator('[data-anker="pw-eigene-akte-tile"]').click(); const akteClick=await p.evaluate(()=>window.__akte);
  await p.evaluate(()=>scrollTo(0,0));
  const cGold=await worst(p,p.locator(".pw-h1-gold")); const cOut=await worst(p,p.locator(".pw-out span"));
  const cDesc=await worst(p,p.locator(".pw-desc").first());
  const icBg=await p.evaluate(()=>{const e=document.querySelector(".pw-ic");return getComputedStyle(e).color});
  if(t==="dark") await p.screenshot({path:`${__dirname}/pw-${w}.png`});
  res.push({w,t,...r,home,akteClick,cGold,cOut,cDesc,icColor:icBg,errs:errs.length});
  await ctx.close(); }
 console.log(JSON.stringify(res,null,0).replace(/\},\{/g,"},\n{")); await b.close();})();
