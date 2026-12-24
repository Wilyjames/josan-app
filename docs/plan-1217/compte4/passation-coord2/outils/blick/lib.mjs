import { createRequire } from "node:module"; const { chromium } = createRequire("/home/user/josan-app/package.json")("playwright"); import fs from "node:fs";
export const S="/tmp/claude-0/s/431028195639/scratchpad/blick";
export async function auf(w,h){ const b=await chromium.connect(fs.readFileSync(S+"/ws","utf8")); const ctx=await b.newContext({viewport:{width:w,height:h},timezoneId:"Europe/Berlin",locale:"de-DE"}); const page=await ctx.newPage(); page.f=[]; page.on("pageerror",e=>page.f.push(e.message.slice(0,200)));
await page.route("**/*",r=>{const u=new URL(r.request().url()); return (u.hostname==="127.0.0.1"||/^(data|blob):/.test(u.protocol))?r.continue():r.abort();});
await page.goto("http://127.0.0.1:5199/scripts/blick/konzept.html?p=chefin&stufe=4",{timeout:50000}); await page.click('[data-geste="planspiel-reiter-planspiel"]',{timeout:40000}); await page.waitForFunction(()=>window.PL_BEREIT===true,null,{timeout:60000}); await page.waitForTimeout(5000); return {b,page}; }
