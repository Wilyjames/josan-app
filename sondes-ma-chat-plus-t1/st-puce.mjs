import { chromium } from "playwright";
const BASIS = process.argv[2], AUS = process.argv[3];
const b = await chromium.launch();
for (const [w, h] of [[320, 568], [375, 667], [568, 320], [1440, 900]]) {
  const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 })).newPage();
  await p.goto(BASIS + "/ma/chat?dev=ma&mid=fabian-nack", { waitUntil: "domcontentloaded" });
  await p.waitForSelector(".maapp [data-anker=ma-tabbar]", { timeout: 60000 }); await p.waitForTimeout(1500);
  const sp = p.getByText(/Später einrichten/); if (await sp.count()) { await sp.first().evaluate((e) => e.click()).catch(() => {}); await p.waitForTimeout(800); }
  await p.locator("[data-anker=ma-tabbar] button, [data-anker=ma-tabbar] a").filter({ hasText: /^\s*Team/ }).first().click().catch(() => {}); await p.waitForTimeout(800);
  await p.locator("[data-anker^='ma-chat.fil.a_verwaltung']").first().click().catch(() => {}); await p.waitForTimeout(1200);
  const r = await p.evaluate(() => {
    const mine = document.querySelector("[data-anker^='ma-chat.nachricht.']"); if (!mine) return "pas de bulle";
    const bub = mine.closest(".bub") || mine;
    const n = document.createElement("div"); n.className = bub.className.replace(/\bmine\b|\bme\b|\beigen\b/g, "");
    n.innerHTML = `<div class="bub-n"><span aria-hidden="true" class="csk-ini" style="width:20px;height:20px;font-size:8px">AB</span>Anna-Lena Beispielname-Langhausen<span class="cst-puce" data-anker="ma-chat.status.puce">🚧 Auf der Baustelle Donaudampfschifffahrt bis 14 Uhr, Tor 3</span></div><div class="bub-t">Morgen 6 Uhr am Tor 3?</div>`;
    bub.parentElement.insertBefore(n, bub); n.scrollIntoView({ block: "center" });
    const W = document.documentElement.clientWidth; const pu = n.querySelector(".cst-puce"); const pb = pu.getBoundingClientRect(); const nb = n.getBoundingClientRect();
    return { quer: document.scrollingElement.scrollWidth - W, puce: [Math.round(pb.left), Math.round(pb.right), Math.round(pb.height)], bulle: [Math.round(nb.left), Math.round(nb.right)], hors: pb.right > W + 1 || pb.right > nb.right + 1 || pb.left < nb.left - 1, coupe: pu.scrollWidth > pu.clientWidth + 1, lignes: Math.round(pb.height / 16) };
  });
  console.log(w + "x" + h, JSON.stringify(r)); await p.screenshot({ path: `${AUS}/${w}x${h}-puce.png` });
  await p.context().close();
}
await b.close();
