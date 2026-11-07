import { chromium } from "playwright";
const BASIS = process.argv[2], AUS = process.argv[3];
const b = await chromium.launch();
for (const [w, h] of [[360, 640], [375, 667], [320, 568], [390, 844]]) {
  const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 })).newPage();
  await p.goto(BASIS + "/ma/chat?dev=ma&mid=fabian-nack", { waitUntil: "domcontentloaded" });
  await p.waitForSelector(".maapp [data-anker=ma-tabbar]", { timeout: 60000 }); await p.waitForTimeout(1500);
  const sp = p.getByText(/Später einrichten/); if (await sp.count()) { await sp.first().evaluate((e) => e.click()).catch(() => {}); await p.waitForTimeout(800); }
  await p.locator("[data-anker=ma-tabbar] button, [data-anker=ma-tabbar] a").filter({ hasText: /^\s*Team/ }).first().click().catch(() => {}); await p.waitForTimeout(1500);
  await p.locator("[data-anker^='ma-chat.fil.a_verwaltung']").first().click().catch(() => {}); await p.waitForTimeout(1200);
  await p.locator("[data-anker='ma-chat.anhaengen']").first().click(); await p.waitForTimeout(300);
  await p.locator("[data-anker='ma-chat.anhaengen.umfrage']").first().click(); await p.waitForTimeout(400);
  await p.locator(".umf-plus").click(); await p.waitForTimeout(300);
  const etat = () => p.evaluate(() => { const g = document.querySelector(".nbell-ruf"); const x = document.querySelector(".umf-weg"); const xb = x.getBoundingClientRect(); const hd = document.querySelector("header.mahead").getBoundingClientRect(); const hit = document.elementFromPoint(xb.left + xb.width / 2, xb.top + xb.height / 2);
    return { ruf: g ? [Math.round(g.getBoundingClientRect().left), Math.round(g.getBoundingClientRect().top), Math.round(g.getBoundingClientRect().right), Math.round(g.getBoundingClientRect().bottom)] : null, x: [Math.round(xb.left), Math.round(xb.top)], header: [Math.round(hd.top), Math.round(hd.bottom), getComputedStyle(document.querySelector("header.mahead")).position], centre: hit ? (x.contains(hit) ? "×" : String(hit.className).split(" ")[0] || hit.tagName) : "rien", y: Math.round(scrollY), ruftxt: g ? g.textContent.trim().slice(0, 60) : "" }; });
  const t = []; t.push(["avant", await etat()]);
  let r1 = "ok"; try { await p.locator(".umf-weg").first().click({ trial: true, timeout: 2000 }); } catch (x) { r1 = "KO"; } t.push(["trial", r1, await etat()]);
  await p.screenshot({ path: `${AUS}/${w}x${h}-weg.png` });
  await p.waitForTimeout(8000); let r2 = "ok"; try { await p.locator(".umf-weg").first().click({ trial: true, timeout: 2000 }); } catch (x) { r2 = "KO"; } t.push(["+8s", r2, await etat()]);
  // vrai clic : la réponse disparaît-elle ?
  const n0 = await p.locator(".umf-form-zeile").count(); await p.locator(".umf-weg").first().click({ timeout: 3000 }).catch(() => {}); t.push(["clic réel", n0 + "→" + (await p.locator(".umf-form-zeile").count())]);
  console.log(w + "x" + h, JSON.stringify(t)); await p.context().close();
}
await b.close();
