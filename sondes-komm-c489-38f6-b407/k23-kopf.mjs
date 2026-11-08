import { chromium } from "playwright";
const PORT=+process.argv[2]; const b=await chromium.launch();
const src=(await import("fs")).readFileSync(new URL("./k22-hit.mjs",import.meta.url),"utf8");
const nav=eval("(async"+src.split("const nav=async")[1].split("};\nconst HIT")[0]+"})");
for (const [w,h] of [[844,390],[320,568],[390,844]]) { const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true}); await ctx.addInitScript(()=>{try{localStorage.setItem("komm.team.kopf","auf")}catch{}}); const pa=await ctx.newPage(); await nav(pa);
 await pa.$eval('#komm-maquette [data-anker="team.zeile.team"]',e=>e.click()); await pa.waitForTimeout(1000);
 const r=await pa.evaluate(()=>{const ch=document.querySelector("#komm-maquette .chead"); const q=ch.getBoundingClientRect(); const bt=[...ch.querySelectorAll("button")].filter(e=>e.getClientRects().length).map(e=>{const z=e.getBoundingClientRect(); const a=getComputedStyle(e,"::after"); const cx=z.left+z.width/2; const ab=document.elementFromPoint(cx,z.top+z.height/2-20), be=document.elementFromPoint(cx,z.top+z.height/2+20); const nm=x=>x?(x.getAttribute("data-anker")||x.className||x.tagName).toString().slice(0,30):"-";
 return {n:(e.getAttribute("data-anker")||e.getAttribute("aria-label")).slice(0,22),box:[Math.round(z.width),Math.round(z.height)],top:Math.round(z.top),after:a.content!=="none"?[a.width,a.height,a.top]:null,dessus:nm(ab),dessous:nm(be)};}); const mb=document.querySelector(".mainbar"); const m=mb.getBoundingClientRect(); const cs=getComputedStyle(mb); return {chead:[Math.round(q.top),Math.round(q.height)],mainbar:[m.top,m.bottom,cs.position,cs.zIndex,cs.paddingBottom], km:document.querySelector("#komm-maquette").getBoundingClientRect().top, sticky:getComputedStyle(ch).position};});
 console.log(w+"x"+h, JSON.stringify(r)); await ctx.close(); }
await b.close();
