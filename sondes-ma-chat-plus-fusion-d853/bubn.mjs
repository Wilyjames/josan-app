// Sonde C.rel-dt — fusion prod (ma-chat-plus a/b) : pastille + nom + puce sur la bulle d'un collègue, balisage rendu par les vrais composants, CSS réelle.
import { chromium } from "playwright";
import fs from "node:fs";
const [AUS, MK, ...BASES] = process.argv.slice(2); const M = JSON.parse(fs.readFileSync(MK, "utf8"));
const b = await chromium.launch(); let rouge = 0;
for (const base of BASES) for (const theme of ["light", "dark"]) for (const [w, h] of [[320, 568], [375, 667]]) {
  const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage();
  await p.goto(base + "/ma/chat?dev=ma&mid=fabian-nack", { waitUntil: "domcontentloaded" }); await p.waitForSelector(".maapp [data-anker=ma-tabbar]", { timeout: 90000 }); await p.waitForTimeout(1500);
  const sp = p.getByText(/Später einrichten/); if (await sp.count()) { await sp.first().evaluate((e) => e.click()); await p.waitForTimeout(800); }
  await p.evaluate((t) => { document.documentElement.dataset.theme = t; }, theme);
  await p.locator("[data-anker=ma-tabbar] button").filter({ hasText: /^\s*Team/ }).first().click(); await p.waitForTimeout(1200);
  await p.locator("[data-anker^='ma-chat.fil.a_verwaltung']").first().click(); await p.waitForTimeout(1500);
  const r = await p.evaluate((M) => { const mine = document.querySelector("[data-anker^='ma-chat.nachricht.']"); const bub = mine.closest(".bub"); const out = [];
    for (const html of M) { const n = document.createElement("div"); n.className = bub.className.replace(/\bme\b/g, ""); n.innerHTML = html + '<div class="bub-t">Morgen 6 Uhr am Tor 3?</div>'; bub.parentElement.insertBefore(n, bub); n.scrollIntoView({ block: "center" });
      const W = document.documentElement.clientWidth; const bn = n.querySelector(".bub-n"); const nb = n.getBoundingClientRect(); const pa = n.querySelector(".csk-ini").getBoundingClientRect(); const pu = n.querySelector(".cst-puce").getBoundingClientRect();
      const txt = document.createRange(); txt.selectNodeContents(bn); const rects = [...txt.getClientRects()];
      const name = [...bn.childNodes].find((x) => x.nodeType === 3); const rg = document.createRange(); rg.selectNode(name); const nr = rg.getBoundingClientRect();
      const ueber = (a, c) => a.left < c.right - 0.5 && a.right > c.left + 0.5 && a.top < c.bottom - 0.5 && a.bottom > c.top + 0.5;
      out.push({ pastille: [Math.round(pa.width), Math.round(pa.height)], chev_pastille_puce: ueber(pa, pu), chev_nom_puce: ueber(nr, pu), chev_pastille_nom: ueber(pa, nr), hors: pu.right > nb.right + 1 || pu.left < nb.left - 1 || pa.left < nb.left - 1 || nb.right > W + 1, coupe: n.querySelector(".cst-puce").scrollWidth > n.querySelector(".cst-puce").clientWidth + 1, quer: document.scrollingElement.scrollWidth - W }); }
    return out; }, M);
  await p.screenshot({ path: `${AUS}/${base.endsWith("5330") ? "b" : "a"}-${theme}-${w}.png` });
  const ko = r.some((x) => x.chev_pastille_puce || x.chev_nom_puce || x.chev_pastille_nom || x.hors || x.coupe || x.quer > 0); if (ko) rouge++;
  console.log((base.endsWith("5330") ? "(b)" : "(a)") + " " + theme + "-" + w, ko ? "ROUGE" : "ok", JSON.stringify(r)); await p.context().close(); }
await b.close(); console.log("ROUGE", rouge);
