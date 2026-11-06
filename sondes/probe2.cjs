const { chromium } = require("playwright"); const { PNG } = require("pngjs");
const lum=(r,g,b)=>{const f=c=>{c/=255;return c<=.03928?c/12.92:((c+.055)/1.055)**2.4};return .2126*f(r)+.7152*f(g)+.0722*f(b)};
(async()=>{ const b=await chromium.launch();
 // 1) contraste tagline avec/sans text-shadow (ombre gardée, texte transparent)
 for (const w of [320,390]) for (const fix of ["none","0 1px 8px rgba(0,0,0,.6)"]) {
  const ctx=await b.newContext({viewport:{width:w,height:760},serviceWorkers:"block"}); await ctx.route("**/*",r=>r.request().url().startsWith("http://localhost:4701")?r.continue():r.abort());
  const p=await ctx.newPage(); await p.goto("http://localhost:4701/"); await p.waitForSelector(".jg-desktop-credit"); await p.waitForTimeout(3500);
  await p.addStyleTag({content:"*{animation-play-state:paused!important}"});
  const tl=p.locator("p.jg-in2").nth(1); const bb=await tl.boundingBox();
  await tl.evaluate((e,fx)=>{e.style.textShadow=fx; e.style.setProperty("color","transparent","important");},fix);
  const im=PNG.sync.read(await p.screenshot({clip:bb})); const Lt=lum(174,186,200); let worst=99;
  for(let i=0;i<im.data.length;i+=4){const L=lum(im.data[i],im.data[i+1],im.data[i+2]);worst=Math.min(worst,(Math.max(L,Lt)+.05)/(Math.min(L,Lt)+.05));}
  console.log("contrast",w,fix,worst.toFixed(2)); await ctx.close(); }
 // 2) hors ligne, SW réel
 const ctx=await b.newContext({viewport:{width:390,height:760}}); await ctx.route("**/*",r=>r.request().url().startsWith("http://localhost:4701")?r.continue():r.abort());
 const p=await ctx.newPage(); await p.goto("http://localhost:4701/"); await p.waitForSelector(".jg-desktop-credit");
 await p.evaluate(async()=>{await navigator.serviceWorker.ready;}); await p.waitForTimeout(3000);
 const kern=await p.evaluate(async()=>{const out=[];for(const k of await caches.keys()){const c=await caches.open(k);for(const r of await c.keys())if(/logo/.test(r.url))out.push(k+":"+r.url)}return out});
 console.log("cache logo",kern);
 await ctx.setOffline(true); const reqs=[]; p.on("request",r=>reqs.push(r.url()));
 await p.reload({waitUntil:"domcontentloaded"});
 const boot=await p.evaluate(()=>{const s=document.querySelector("#boot0 svg.b0logo");return {boot0svg:!!s, html:document.querySelector("#boot0")?"present":"gone"}}).catch(e=>String(e));
 console.log("boot offline",JSON.stringify(boot));
 await p.waitForSelector(".jg-desktop-credit",{timeout:15000}).then(()=>console.log("gate offline rendered")).catch(e=>console.log("gate offline FAIL",e.message));
 const st=await p.evaluate(()=>({netzband:document.body.innerText.includes("Netz"),logo:!!document.querySelector(".jg-marke svg"),imgs:[...document.images].map(i=>i.src)}));
 console.log("offline",JSON.stringify(st),"logoReqs",reqs.filter(u=>/logo/i.test(u)));
 await b.close();})();
