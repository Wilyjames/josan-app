const { chromium } = require("playwright");
(async () => {
  const br = await chromium.launch();
  const w = +(process.env.W || 390);
  const p = await (await br.newContext({ viewport: { width: w, height: 900 } })).newPage();
  await p.route(/^(?!http:\/\/127\.0\.0\.1)/, (r) => r.abort());
  const cons = []; p.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") cons.push(m.text().slice(0, 250)); }); p.on("pageerror", (e) => cons.push("PE " + String(e).slice(0, 250)));
  await p.goto("http://127.0.0.1:5174/?dev=dispo", { waitUntil: "domcontentloaded" }); await p.waitForTimeout(7000);
  await p.getByText("Geschäftsführung", { exact: true }).first().click().catch(() => {}); await p.waitForTimeout(4000);
  for (const v of ["lohnauto", "lohnmonat", "lohn"]) {
    await p.evaluate((v) => { const e = document.querySelector(`[data-view="${v}"]`); if (e) e.click(); }, v); await p.waitForTimeout(2500);
    const n = await p.locator('[data-anker^="lohn-abschluss"]').count(); console.log("vue", v, "ancres abschluss", n);
    if (n) break;
  }
  const zust = async () => p.evaluate(() => [...document.querySelectorAll('[data-anker^="lohn-abschluss-zustand"]')].map((e) => e.getAttribute("data-anker") + ": " + e.innerText.slice(0, 120).replace(/\n/g, " | ")));
  console.log("AVANT", JSON.stringify(await zust()));
  const s = p.locator('[data-anker="lohn-abschluss-schliessen"], [data-anker="lohn-abschluss-erzwungen"]').first();
  if (await s.count()) {
    await s.scrollIntoViewIfNeeded(); await s.dblclick().catch((e) => console.log("dbl", e.message.slice(0, 80))); await p.waitForTimeout(2500);
    const frag = await p.evaluate(() => [...document.querySelectorAll('[role="dialog"], .bestaetigen, .modal')].map((e) => e.innerText.slice(0, 300)));
    console.log("DIALOG", JSON.stringify(frag));
    const ok = p.getByRole("button", { name: /Schließen|Trotzdem|Bestätigen|Ja/ }).last(); if (frag.length && await ok.count()) { await ok.dblclick(); await p.waitForTimeout(2500); }
    console.log("APRES", JSON.stringify(await zust()));
    const vl = await p.evaluate(async () => { try { const k = Object.keys(localStorage).filter((x) => /abschluss|verlauf/i.test(x)); return k.map((x) => x + ":" + String(localStorage.getItem(x)).length); } catch (e) { return String(e); } });
    console.log("STORE", JSON.stringify(vl).slice(0, 400));
  }
  console.log("console", JSON.stringify(cons.slice(0, 8)));
  await p.screenshot({ path: process.env.SHOT + `/abs2-${w}.png`, fullPage: false });
  await br.close();
})();
