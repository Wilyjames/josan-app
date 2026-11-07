import { chromium } from "playwright";
const BASIS = process.argv[2], AUS = process.argv[3];
const b = await chromium.launch();
const ouvrir = async (w, h) => {
  const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 })).newPage();
  await p.goto(BASIS + "/ma/chat?dev=ma&mid=fabian-nack", { waitUntil: "domcontentloaded" });
  await p.waitForSelector(".maapp [data-anker=ma-tabbar]", { timeout: 60000 }); await p.waitForTimeout(1500);
  const sp = p.getByText(/Später einrichten/); if (await sp.count()) { await sp.first().evaluate((e) => e.click()).catch(() => {}); await p.waitForTimeout(800); }
  await p.locator("[data-anker=ma-tabbar] button, [data-anker=ma-tabbar] a").filter({ hasText: /^\s*Team/ }).first().click().catch(() => {});
  await p.waitForTimeout(500); return p;
};
// A : la carte amenée en haut de l'écran pendant que la cloche est là
for (const [w, h] of [[1024, 768], [1280, 800], [375, 667]]) {
  const p = await ouvrir(w, h);
  const r = await p.evaluate(() => { const a = document.querySelector("[data-anker='ma-chat.status.aendern']"); const k = document.querySelector("[data-anker='ma-chat.status']"); k.scrollIntoView({ block: "start" });
    const g = document.querySelector(".nbell-ruf"); const ab = a.getBoundingClientRect(); const hit = document.elementFromPoint(ab.left + ab.width / 2, ab.top + ab.height / 2);
    const kopf = document.elementFromPoint(ab.left + ab.width / 2, 30);
    return { ruf: !!g, aendern: [Math.round(ab.left), Math.round(ab.top), Math.round(ab.bottom)], centre: hit ? (hit.closest(".nbell-ruf") ? "CLOCHE" : a.contains(hit) ? "Ändern" : (hit.getAttribute("data-anker") || String(hit.className).split(" ")[0] || hit.tagName)) : "rien", y: Math.round(scrollY) }; });
  let clic = true; try { await p.locator("[data-anker='ma-chat.status.aendern']").click({ trial: true, timeout: 1500 }); } catch (x) { clic = String(x.message).split("\n").find((s) => /intercepts/.test(s)) || "échec"; }
  r.clicPlaywright = clic; await p.screenshot({ path: `${AUS}/${w}x${h}-carte-en-haut.png` });
  const ferme = await p.locator(".nbell-ruf button, .nbell-ruf [aria-label]").count();
  console.log("A", w + "x" + h, JSON.stringify(r), "bouton de fermeture sur la cloche:", ferme);
  await p.context().close();
}
// B : la puce dans les fils où d'autres ont écrit
for (const [w, h] of [[320, 568], [1440, 900]]) {
  const p = await ouvrir(w, h);
  const fils = await p.locator("[data-anker^='ma-chat.fil.']").evaluateAll((l) => l.map((e) => e.getAttribute("data-anker")));
  const vus = [];
  for (const f of fils.slice(0, 12)) {
    const l = p.locator(`[data-anker='${f}']`).first(); await l.scrollIntoViewIfNeeded().catch(() => {}); await l.click({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(1500);
    const m = await p.evaluate(() => { const W = document.documentElement.clientWidth; const pu = [...document.querySelectorAll("[data-anker='ma-chat.status.puce']")];
      return { autres: document.querySelectorAll(".bub-n").length, puces: pu.length, ko: pu.filter((e) => { const b = e.getBoundingClientRect(); const n = e.closest(".bub-n") || e.parentElement; const nb = n.getBoundingClientRect(); return b.right > W + 1 || b.right > nb.right + 1 || b.left < -1 || (e.scrollWidth > e.clientWidth + 1); }).length, quer: document.scrollingElement.scrollWidth - W }; });
    vus.push(f.replace("ma-chat.fil.", "") + ":" + JSON.stringify(m));
    if (m.puces) { await p.locator("[data-anker='ma-chat.status.puce']").first().scrollIntoViewIfNeeded(); await p.screenshot({ path: `${AUS}/${w}x${h}-puce.png` }); break; }
    await p.goBack().catch(() => {}); await p.waitForTimeout(600);
    await p.locator("[data-anker=ma-tabbar] button, [data-anker=ma-tabbar] a").filter({ hasText: /^\s*Team/ }).first().click().catch(() => {}); await p.waitForTimeout(600);
  }
  console.log("B", w + "x" + h, vus.join("  "));
  await p.context().close();
}
await b.close();
