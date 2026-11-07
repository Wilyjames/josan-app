import { chromium } from "playwright";
const BASIS = process.argv[2], AUS = process.argv[3];
const b = await chromium.launch();
for (const [w, h] of [[1024, 768], [1280, 800], [375, 667], [320, 568]]) {
  const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 })).newPage();
  await p.goto(BASIS + "/ma/chat?dev=ma&mid=fabian-nack", { waitUntil: "domcontentloaded" });
  await p.waitForSelector(".maapp [data-anker=ma-tabbar]", { timeout: 60000 }); await p.waitForTimeout(1500);
  const sp = p.getByText(/Später einrichten/); if (await sp.count()) { await sp.first().evaluate((e) => e.click()).catch(() => {}); await p.waitForTimeout(800); }
  await p.locator("[data-anker=ma-tabbar] button, [data-anker=ma-tabbar] a").filter({ hasText: /^\s*Team/ }).first().click().catch(() => {});
  const t0 = Date.now(); const serie = [];
  for (let i = 0; i < 14; i++) {
    await p.waitForTimeout(i === 0 ? 300 : 700);
    serie.push(await p.evaluate((t) => { const g = document.querySelector(".nbell-ruf"); const a = document.querySelector("[data-anker='ma-chat.status.aendern']"); if (!a) return "pas d'Ändern";
      const ab = a.getBoundingClientRect(); const gb = g && getComputedStyle(g).display !== "none" ? g.getBoundingClientRect() : null;
      const chev = gb && ab.left < gb.right && ab.right > gb.left && ab.top < gb.bottom && ab.bottom > gb.top;
      const hit = document.elementFromPoint(ab.left + ab.width / 2, ab.top + ab.height / 2);
      return `${((Date.now() - t) / 1000).toFixed(1)}s ruf=${gb ? "oui" : "non"} chevauche=${chev ? "OUI" : "non"} centre=${hit ? (hit.closest(".nbell-ruf") ? "CLOCHE" : a.contains(hit) ? "Ändern" : (hit.getAttribute("data-anker") || String(hit.className).split(" ")[0] || hit.tagName)) : "rien"} scrollY=${Math.round(scrollY)} Ändern=[${Math.round(ab.left)},${Math.round(ab.top)}]` + (gb ? ` ruf=[${Math.round(gb.left)},${Math.round(gb.top)},${Math.round(gb.right)},${Math.round(gb.bottom)}]` : ""); }, t0));
  }
  console.log("== " + w + "x" + h); for (const s of serie) console.log("  " + s);
  await p.waitForTimeout(100);
  await p.screenshot({ path: `${AUS}/${w}x${h}-cloche-fin.png` });
  await p.context().close();
}
await b.close();
