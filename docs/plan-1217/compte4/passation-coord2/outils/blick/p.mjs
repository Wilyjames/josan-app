import { createRequire } from "node:module"; const { chromium } = createRequire("/home/user/josan-app/package.json")("playwright"); import fs from "node:fs";
const S=process.argv[2]; const b=await chromium.connect(fs.readFileSync(S+"/ws","utf8")); const ctx=await b.newContext({viewport:{width:1440,height:900},timezoneId:"Europe/Berlin",locale:"de-DE"}); const page=await ctx.newPage(); const f=[];
page.on("pageerror",e=>f.push("PE "+e.message.slice(0,300))); page.on("console",m=>{if(m.type()==="error"&&!/ERR_FAILED|Failed to load/.test(m.text()))f.push(m.text().slice(0,300))});
await page.route("**/*",r=>{const u=new URL(r.request().url()); return (u.hostname==="127.0.0.1"||/^(data|blob):/.test(u.protocol))?r.continue():r.abort();});
const t=Date.now(); await page.goto("http://127.0.0.1:5199/scripts/blick/konzept.html?p=chefin&stufe=4",{timeout:50000}).catch(e=>f.push(String(e).slice(0,200)));
await page.waitForSelector('[data-geste="planspiel-reiter-planspiel"]',{timeout:35000}).catch(e=>f.push("kein Reiter"));
console.log(Date.now()-t,"ms",f.slice(0,8)); console.log((await page.evaluate(()=>document.body.innerText)).slice(0,600)); console.log(await page.evaluate(()=>[...document.querySelectorAll("[data-geste]")].slice(0,30).map(e=>e.dataset.geste))); await page.screenshot({path:S+"/a.png"}); await b.close();
