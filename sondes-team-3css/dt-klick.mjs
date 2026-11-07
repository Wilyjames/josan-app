import { chromium } from "playwright";
const BASIS = process.argv[2], AUS = process.argv[3];
const b = await chromium.launch();
for (const [w, h] of [[320, 568], [568, 320], [844, 390], [1024, 768]]) {
  const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage();
  await p.goto(BASIS + "/?demo=dispo", { waitUntil: "networkidle", timeout: 60000 }); await p.waitForTimeout(1200);
  await p.getByText("Teamleiter", { exact: true }).first().click({ timeout: 8000 }).catch(() => {}); await p.waitForTimeout(2200);
  await p.evaluate(() => { const x = document.querySelector('.mobbar [data-view="showroom"]') || document.querySelector('[data-view="showroom"]'); if (x) x.click(); });
  await p.waitForTimeout(2000);
  if (!(await p.locator(".dt-tab-rahmen").count())) await p.evaluate(() => { const go = window.__josanGo; if (go) go("showroom"); });
  await p.waitForTimeout(1000);
  const out = {};
  for (const a of ["dispoteam.suche", "dispoteam.status.mein", "team.filter.alle", "team.push.ja"]) {
    const l = p.locator(`[data-anker='${a}']`).first();
    if (!(await l.count())) { out[a] = "absent"; continue; }
    const info = await l.evaluate((e) => { const bb = e.getBoundingClientRect(); const s = getComputedStyle(e); let clip = null; for (let q = e.parentElement; q; q = q.parentElement) { const st = getComputedStyle(q); if (st.overflow !== "visible" || st.overflowY !== "visible") { const qb = q.getBoundingClientRect(); if (bb.bottom > qb.bottom + 1 || bb.top < qb.top - 1) { clip = (q.getAttribute("data-anker") || q.className) + ` ov=${st.overflowY} h=${Math.round(qb.height)}`; break; } } } return { box: [Math.round(bb.left), Math.round(bb.top), Math.round(bb.width), Math.round(bb.height)], disp: s.display, vis: s.visibility, clip }; });
    let ok = true; try { await l.click({ trial: true, timeout: 3000 }); } catch (x) { ok = String(x.message).split("\n").find((s) => /viewport|intercepts|not visible/.test(s)) || "échec"; }
    out[a] = { ...info, clic: ok };
  }
  console.log(w + "x" + h, JSON.stringify(out));
  await p.screenshot({ path: `${AUS}/${w}x${h}-haut.png` });
}
await b.close();
