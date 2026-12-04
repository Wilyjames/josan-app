import { createServer } from "/home/user/josan-app/node_modules/vite/dist/node/index.js";
import pw from "/home/user/josan-app/node_modules/playwright/index.js"; const { chromium } = pw;
const root = process.argv[2] || "/home/user/josan-app";
const srv = await createServer({ root, server: { port: 5291, strictPort: false }, logLevel: "error" });
await srv.listen(); const url = srv.resolvedUrls.local[0];
const br = await chromium.launch();
const out = []; 
for (const W of [1536]) for (const theme of ["light"]) {
  const pg = await br.newPage({ viewport: { width: W, height: 900 } });
  pg.on("pageerror", e => out.push("ERR " + e.message.slice(0, 120)));
  await pg.addInitScript(()=>{window.__lt=[];new PerformanceObserver(l=>{for(const e of l.getEntries())window.__lt.push(Math.round(e.duration))}).observe({type:"longtask",buffered:true})});
  await pg.goto(url + "?demo=dispo", { waitUntil: "networkidle" });
  await pg.waitForTimeout(2500);
  await pg.getByText("Projektmanager",{exact:true}).click(); await pg.waitForTimeout(2500);
  out.push(await pg.evaluate(()=>{const c=[];for(const e of document.querySelectorAll("nav, aside, header, [role=navigation], .side, .topbar, .menu")){const b=e.getBoundingClientRect();c.push(e.tagName+"."+[...e.classList].join(".")+" "+Math.round(b.left)+","+Math.round(b.top)+" "+Math.round(b.width)+"x"+Math.round(b.height)+" pos="+getComputedStyle(e).position)}return c.join("\n")}));
  const probe = async (tag) => {
    const r = await pg.evaluate(() => {
      const side = document.querySelector(".side, nav.side, aside");
      const items = [...document.querySelectorAll(".side a, .side button, nav a, nav button, header.mainbar a, header.mainbar button")].filter(e => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0 && b.top >= 0 && b.bottom <= innerHeight; });
      const bad = [];
      for (const e of items) { const b = e.getBoundingClientRect(); const x = b.left + b.width / 2, y = b.top + b.height / 2; const top = document.elementFromPoint(x, y); if (!top || !(e === top || e.contains(top))) { const st = top ? getComputedStyle(top) : {}; bad.push({ item: (e.textContent || e.getAttribute("aria-label") || "").trim().slice(0, 30), top: top ? top.tagName + "." + [...top.classList].join(".") : null, pos: st.position, z: st.zIndex, chain: top ? (() => { const c = []; let n = top; while (n && c.length < 6) { c.push(n.tagName + "." + [...(n.classList || [])].slice(0, 3).join(".")); n = n.parentElement; } return c.join(" < "); })() : "" }); } }
      return { side: side ? side.className : null, n: items.length, bad: bad.slice(0, 8), nbad: bad.length, scrollY, docH: document.documentElement.scrollHeight };
    });
    out.push(`${W} ${tag}: side=${r.side} items=${r.n} bad=${r.nbad} scrollY=${r.scrollY} docH=${r.docH}` + (r.nbad ? "\n   " + r.bad.map(b => JSON.stringify(b)).join("\n   ") : ""));
  };
  // go to Projekte
  const link = pg.locator("nav, aside, .side").getByText(/Projekte/).filter({visible:true}).first();
  out.push("links "+await link.count()); if (await link.count()) { await link.click({timeout:5000}); await pg.waitForTimeout(1500); } else out.push("no Projekte link");
  await probe("liste top");
  await pg.mouse.wheel(0, 1500); await pg.waitForTimeout(400); await probe("liste scrolled");
  await pg.evaluate(() => scrollTo(0, 0));
  const card = pg.locator("main .pj-karte, main [data-pj-projekt], main .kf-item button, main .kf-item").first();
  const opener = pg.locator("main").getByRole("button", { name: /öffnen|Details|Projekt/i }).first();
  out.push("cards " + await pg.locator("main .kf-item").count());
  await pg.screenshot({ path: `/tmp/claude-0/s/380858402387/scratchpad/menu-${W}-liste.png` });
  globalThis.pg = pg;
  if (process.env.OPEN) { try { await pg.locator(process.env.OPEN).first().click({ timeout: 3000 }); await pg.waitForTimeout(1500); out.push("  longtasks bis Projekt offen: "+JSON.stringify(await pg.evaluate(()=>window.__lt.splice(0)).then(a=>a.slice(-6)))); await probe("projekt top"); await pg.mouse.wheel(0, 2500); await pg.waitForTimeout(400); await probe("projekt scrolled"); out.push("  longtasks beim Scrollen: "+JSON.stringify(await pg.evaluate(()=>window.__lt.splice(0)))); await pg.screenshot({ path: `/tmp/claude-0/s/380858402387/scratchpad/menu-${W}-projekt.png` });
   for (const ziel of ["Controlling","Disposition","Projekte"]) { const t0=Date.now(); const h0=await pg.locator("header.mainbar").innerText(); await pg.locator(".side-nav").getByText(ziel,{exact:true}).click({timeout:5000}).catch(e=>out.push("klick "+ziel+" FAIL "+e.message.slice(0,80))); await pg.waitForTimeout(1200); const h1=await pg.locator("header.mainbar").innerText(); out.push(`  klick ${ziel}: ${h0.split("\n").slice(0,2).join("/")} -> ${h1.split("\n").slice(0,2).join("/")} (${Date.now()-t0}ms)`); if(ziel==="Controlling"){ null.catch(()=>{}); } } } catch (e) { out.push("open fail " + e.message.slice(0, 100)); } }
  await pg.close();
}
console.log(out.join("\n")); await br.close(); await srv.close();
