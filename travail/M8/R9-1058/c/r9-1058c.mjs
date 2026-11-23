// R9 n°1058-c : mesure du haut d'écran (lage, ln, projektierung, msgs), AUS puis AN, 2560 et 390. Noms : monde démo.
const W="/home/user/josan-app"; const OUT=process.argv[2]||"."; const TAG=process.argv[3]||"x";
const fs=await import("node:fs");
const prod=JSON.parse(fs.readFileSync("/tmp/claude-0/r9/carte.json","utf8")); const an={...prod,"ui:entete_alle_1123":"an"};
const { createServer } = await import(W + "/node_modules/vite/dist/node/index.js");
const { chromium } = (await import("node:module")).createRequire(W + "/package.json")("playwright");
const server = await createServer({ root: W, configFile: W + "/vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen(); const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch(); const res={blockiert:0, modi:{}};
const VIEWS=(process.env.VIEWS||"lage,ln,projektierung,msgs").split(",");
for (const [modus,karte] of [["AUS",prod],["AN",an]]) for (const [w,h] of [[2560,1080],[390,844]]) {
  const ctx=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:1}); const p=await ctx.newPage();
  const fe=[]; p.on("pageerror",e=>fe.push(String(e.message).slice(0,140)));
  const schreib=[]; 
  await p.route("**/*",(r)=>{const u=new URL(r.request().url()); if(u.hostname==="127.0.0.1"||u.protocol==="data:"||u.protocol==="blob:"){ if(u.port==="9"){schreib.push(r.request().method()+" "+u.pathname);return r.abort();} return r.continue();} res.blockiert++; return r.abort();});
  await p.goto(basis+"/?demo=dispo",{waitUntil:"domcontentloaded"}); await p.waitForTimeout(5000);
  await p.evaluate(async(k)=>{const bf=await import("/src/data/backendFlag.js"); bf._readFromFuerBank(k);},karte);
  await p.getByText("Administrator",{exact:true}).first().click(); await p.waitForTimeout(5000);
  await p.evaluate(async(k)=>{const bf=await import("/src/data/backendFlag.js"); bf._readFromFuerBank(k);},karte);
  for (const v of VIEWS) {
    const ok=await p.evaluate((v)=>{const x=document.querySelector(`.side-nav [data-view="${v}"]`); if(x){x.click();return true;} return false;},v);
    await p.waitForTimeout(3500);
    for (const x of await p.locator(".nbell-ruf-x").all()) await x.click().catch(()=>null);
    const m=await p.evaluate(()=>{
      const sicht=(el)=>{if(!el)return false;const r=el.getBoundingClientRect();const s=getComputedStyle(el);return r.height>0&&s.display!=="none"&&s.visibility!=="hidden";};
      const H=(sel)=>{const e=[...document.querySelectorAll(sel)].find(sicht); if(!e)return null; const r=e.getBoundingClientRect(); return {top:Math.round(r.top),h:Math.round(r.height)};};
      const band=document.querySelector("section.zentrale");
      const glieder=band?[...band.querySelectorAll(".zentrale-glied")].map(b=>({t:(b.querySelector(".zentrale-glied-t")||{}).textContent,an:b.classList.contains("an"),anker:b.getAttribute("data-anker")})):[];
      const kopf=H(".mod-kopf, .modul-kopf, [data-anker$='.kopf'], .mk-szene"); 
      const zKopf=[...document.querySelectorAll("[class*='kopf'],[class*='Kopf']")].filter(sicht).filter(e=>e.getBoundingClientRect().top<700).slice(0,0);
      return {view:document.querySelector(".side-nav .on, .side-nav [aria-current]")?.getAttribute("data-view")||null,
        band: band?{h:Math.round(band.getBoundingClientRect().height),kompakt:band.getAttribute("data-kompakt"),titel:band.querySelector(".zentrale-titel")?.textContent,glieder}:null,
        modulKopf:H(".modkopf, .mod-kopf"), lnBereiche:H(".ln-bereiche"), pjSchritte:H(".pj-schritte"), inhalt:{lage:H(".sx-raster"),ln:H(".ln-reiter"),projektierung:H(".pj-zutun-kopf")}, lageKopf2:H("header.lage-kopf"), bereiche:H(".mod-bereiche"), lageKopf:H("[data-anker='lage.kopf'], .lage-kopf"),
        content:(()=>{const c=document.querySelector(".content");return c?Math.round(c.getBoundingClientRect().top):null;})()};
    });
    m.navOk=ok;
    if (m.band && !m.band.kompakt) { m.klicks=[]; const n=m.band.glieder.length; for (let i=0;i<n;i++){ await p.evaluate((i)=>document.querySelectorAll("section.zentrale .zentrale-glied")[i].click(),i); await p.waitForTimeout(700);
      m.klicks.push(await p.evaluate(()=>({an:document.querySelector("section.zentrale .zentrale-glied.an .zentrale-glied-t")?.textContent, ordre:document.querySelector("[data-ln-ordre]")?.getAttribute("data-ln-ordre")||null, reiter:document.querySelector(".ln-reiter button.on")?.getAttribute("data-anker")||null, pj:document.querySelector(".pj")?.getAttribute("data-zustand")||null, pjFunktionen:!!document.querySelector("[data-anker='projektierung-funktionen-lesen']"), pjStartLesen:!!document.querySelector("[data-anker='projektierung-start-lesen']")}))); } }
    res.modi[`${modus}-${w}-${v}`]=m;
    await p.screenshot({path:`${OUT}/${TAG}-${modus}-${w}-${v}.png`});
  }
  res.modi[`${modus}-${w}`]={fehler:[...new Set(fe)].slice(0,5),schreib};
  await ctx.close();
}
fs.writeFileSync(`${OUT}/${TAG}.json`,JSON.stringify(res,null,1)); console.log("OK blockiert="+res.blockiert);
await browser.close(); await server.close(); process.exit(0);
