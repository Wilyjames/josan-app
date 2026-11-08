import { chromium } from "playwright";
const PORT=+process.argv[2]; const b=await chromium.launch();
const src=(await import("fs")).readFileSync(new URL("./k22-hit.mjs",import.meta.url),"utf8");
const nav=eval("(async"+src.split("const nav=async")[1].split("};\nconst HIT")[0]+"})");
const ctx=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true}); await ctx.addInitScript(()=>{try{localStorage.setItem("komm.team.kopf","auf")}catch{}}); const pa=await ctx.newPage(); await nav(pa);
await pa.$eval('#komm-maquette [data-anker="team.zeile.team"]',e=>e.click()); await pa.waitForTimeout(1200);
console.log(await pa.evaluate(()=>{const o=[]; let e=document.querySelector("#komm-maquette .chead"); while(e&&e!==document.body){const cs=getComputedStyle(e); const r=e.getBoundingClientRect(); o.push(`${e.tagName}.${String(e.className).slice(0,40)}#${e.id} top=${Math.round(r.top)} h=${Math.round(r.height)} st=${e.scrollTop} pos=${cs.position} mt=${cs.marginTop} t=${cs.top} tr=${cs.transform}`); e=e.parentElement;} return o.join("\n");}));
await b.close();
