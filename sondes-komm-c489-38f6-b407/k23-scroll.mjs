import { chromium } from "playwright";
const PORT=+process.argv[2]; const b=await chromium.launch();
const src=(await import("fs")).readFileSync(new URL("./k22-hit.mjs",import.meta.url),"utf8");
const nav=eval("(async"+src.split("const nav=async")[1].split("};\nconst HIT")[0]+"})");
for (const [w,h] of [[844,390],[320,568]]) { const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true}); await ctx.addInitScript(()=>{try{localStorage.setItem("komm.team.kopf","auf")}catch{}}); const pa=await ctx.newPage(); await nav(pa);
 const s0=await pa.evaluate(()=>[scrollY,document.querySelector("#komm-maquette").getBoundingClientRect().top]);
 await pa.$eval('#komm-maquette [data-anker="team.zeile.team"]',e=>e.click()); await pa.waitForTimeout(1200);
 const s1=await pa.evaluate(()=>[scrollY,document.querySelector("#komm-maquette").getBoundingClientRect().top, document.documentElement.scrollHeight]);
 await pa.evaluate(()=>scrollTo(0,0)); await pa.waitForTimeout(300); const s2=await pa.evaluate(()=>[scrollY,document.querySelector("#komm-maquette .chead").getBoundingClientRect().top]);
 await pa.screenshot({path:`r15/kopf-${PORT}-${w}.png`});
 console.log(w+"x"+h,"avant",s0,"apres ouverture",s1,"apres scrollTo0",s2); await ctx.close(); }
await b.close();
