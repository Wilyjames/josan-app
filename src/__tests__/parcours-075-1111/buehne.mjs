// PARCOURS 075 · la scène : l'app BÂTIE (vite build, adresse de staging FACTICE https://bank.supabase.co),
// servie sur 127.0.0.1, chaque appel Supabase répondu par PgRest sur PGlite (toutes les migrations, RLS
// par compte) — le monde de scripts/r33/boot-bank. Tout autre hôte est coupé. Rien n'atteint staging ni prod.
import os from "node:os"; import { execSync } from "node:child_process";
import fs from "node:fs"; import http from "node:http"; import path from "node:path";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../../../scripts/r33/boot-bank/welt.mjs";
import { PgRest } from "../../../scripts/r33/boot-bank/pgrest.mjs";
const DIST=process.env.PARCOURS_DIST||path.join(os.tmpdir(),"josan-parcours075-dist");
// Rebâti dès qu'un fichier que ce parcours juge est plus récent que le build (la correction doit se voir).
const GEJUGT=["src/legacy/App.jsx","src/modules/antraege/logic.js","src/modules/antraege/components/SonstigeAntraegeBereich.jsx","src/lib/smart/startTag.js","src/modules/verwaltung/components/VerwaltungBereich.jsx"];
export function bauen(){ const idx=path.join(DIST,"index.html");
  if(fs.existsSync(idx)){const t=fs.statSync(idx).mtimeMs; if(GEJUGT.every(f=>!fs.existsSync(f)||fs.statSync(f).mtimeMs<t))return;}
  execSync(`${JSON.stringify(process.execPath)} node_modules/vite/bin/vite.js build --outDir ${JSON.stringify(DIST)} --emptyOutDir`,{stdio:["ignore","ignore","inherit"],
    env:{...Object.fromEntries(Object.entries(process.env).filter(([k])=>!/^(VITEST|NODE_ENV|TEST$|MODE$)/.test(k))),NODE_ENV:"production",VITE_SUPABASE_URL_STAGING:"https://bank.supabase.co",VITE_SUPABASE_KEY_STAGING:"sb_publishable_bank"}}); } const FAKE="https://bank.supabase.co";
const MIME={".js":"text/javascript",".mjs":"text/javascript",".css":"text/css",".html":"text/html",".json":"application/json",".svg":"image/svg+xml",".png":"image/png",".webmanifest":"application/manifest+json",".wasm":"application/wasm",".pdf":"application/pdf"};
export async function start({seed}={}){
  bauen();
  const server=http.createServer((req,res)=>{const p=decodeURIComponent(new URL(req.url,"http://x").pathname);let f=path.join(DIST,p);if(!f.startsWith(DIST)||!fs.existsSync(f)||fs.statSync(f).isDirectory())f=path.join(DIST,"index.html");res.writeHead(200,{"content-type":MIME[path.extname(f)]||"application/octet-stream"});fs.createReadStream(f).pipe(res);});
  await new Promise(r=>server.listen(0,"127.0.0.1",r));
  const PORT=server.address().port; const APP=`http://bank.staging.localhost:${PORT}/`;
  const {db}=await weltBauen({log:()=>{}});
  if(seed) await seed(db);
  const nutzer=new Map(KONTEN.map(k=>[k.email,k]));
  const browser=await chromium.launch({args:["--no-sandbox","--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"]});
  async function konto(drole,vp={width:1366,height:768},opts={}){
    const k=KONTEN.find(x=>x.drole===drole); const rest=new PgRest(db,nutzer);
    const ctx=await browser.newContext({viewport:vp,serviceWorkers:"block",...(opts.ctx||{})});
    const page=await ctx.newPage(); const log={reqs:[],konsole:[],fremd:[],offline:false};
    await ctx.routeWebSocket(/.*/,ws=>{ws.onMessage(roh=>{let m;try{m=JSON.parse(String(roh));}catch{return;}const arr=Array.isArray(m);const [jr,ref,topic,event,payload]=arr?m:[m.join_ref,m.ref,m.topic,m.event,m.payload];const a=resp=>ws.send(JSON.stringify(arr?[jr,ref,topic,"phx_reply",{status:"ok",response:resp}]:{join_ref:jr,ref,topic,event:"phx_reply",payload:{status:"ok",response:resp}}));if(event==="phx_join")a({postgres_changes:((payload&&payload.config&&payload.config.postgres_changes)||[]).map((c,i)=>({...c,id:i+1}))});else a({});});});
    await ctx.route("**/*",async route=>{const r=route.request();const url=r.url();
      if(url.startsWith(`http://bank.staging.localhost:${PORT}`))return route.continue();
      if(!url.startsWith(FAKE)){log.fremd.push(url.slice(0,100));return route.abort();}
      if(log.offline)return route.abort("internetdisconnected");
      let a;try{a=await rest.behandeln({method:r.method(),url,headers:r.headers(),body:r.postData()});}catch(e){a={status:500,body:JSON.stringify({message:String(e)})};}
      const u=new URL(url);log.reqs.push({m:r.method(),p:u.pathname+decodeURIComponent(u.search).slice(0,120),st:a.status,body:(r.postData()||"").slice(0,300),resp:String(a.body||"").slice(0,200)});
      return route.fulfill({status:a.status,headers:{"content-type":"application/json","access-control-allow-origin":"*",...(a.headers||{})},body:a.body});});
    page.on("console",c=>{if(c.type()==="error"||c.type()==="warning")log.konsole.push(c.type()+": "+c.text().slice(0,240));});
    page.on("pageerror",e=>log.konsole.push("PAGEERROR: "+String(e).slice(0,300)));
    await page.goto(APP,{waitUntil:"domcontentloaded"});
    await page.waitForSelector("input[type=email]",{timeout:60000});
    if(drole!=="mitarbeiter"){await page.getByText("Disposition",{exact:true}).first().click().catch(()=>{});await page.waitForTimeout(300);}
    await page.fill("input[type=email]",k.email);await page.fill("input[type=password]",PASSWORT);
    await page.evaluate(()=>document.querySelector("form button[type=submit]").click());
    await page.waitForSelector("nav.side-nav, .ma-nav, nav",{timeout:90000});
    await page.waitForTimeout(2500);
    return {page,ctx,log,k};
  }
  return {db,konto,browser,APP,close:async()=>{await browser.close();server.close();}};
}
export const txt=(page)=>page.evaluate(()=>document.body.innerText);
