const { chromium } = require("playwright");
const VIEWS = (process.env.VIEWS || "projekte,dokumentation,durchfuehrung,verlauf,qmcockpit,abweichungen,auditmappe,monat").split(",");
const W = [390, 820, 1440];
(async () => {
  const br = await chromium.launch();
  const out = [];
  for (const w of W) {
    const ctx = await br.newContext({ viewport: { width: w, height: 900 } });
    const p = await ctx.newPage();
    await p.route(/^(?!http:\/\/127\.0\.0\.1)/, (r) => r.abort());
    let cons = [], fails = [];
    p.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") cons.push(m.type() + ": " + m.text().slice(0, 300)); });
    p.on("pageerror", (e) => cons.push("PAGEERROR: " + String(e).slice(0, 300)));
    p.on("requestfailed", (r) => { if (r.url().startsWith("http://127.0.0.1")) fails.push(r.url().slice(0, 150) + " " + (r.failure() || {}).errorText); });
    await p.goto("http://127.0.0.1:5174/?dev=dispo", { waitUntil: "domcontentloaded" });
    await p.waitForTimeout(7000);
    await p.getByText(process.env.PROFIL || "Geschäftsführung", { exact: true }).first().click().catch(() => {});
    await p.waitForTimeout(5000);
    cons = []; fails = [];
    for (const v of VIEWS) {
      const t0 = Date.now();
      const ok = await p.evaluate((v) => { const el = document.querySelector(`[data-view="${v}"]`); if (!el) return false; el.click(); return true; }, v);
      if (!ok) { out.push({ w, v, fehlt: true }); continue; }
      // attendre que le texte se stabilise
      let last = -1, stable = 0;
      for (let i = 0; i < 40 && stable < 3; i++) { await p.waitForTimeout(250); const n = await p.evaluate(() => document.body.innerText.length); if (n === last) stable++; else { stable = 0; last = n; } }
      const ms = Date.now() - t0;
      const m = await p.evaluate(() => {
        const vw = document.documentElement.clientWidth;
        const sw = document.documentElement.scrollWidth;
        const main = document.querySelector("main, .main, #root");
        const hors = [];
        document.querySelectorAll("body *").forEach((e) => {
          const r = e.getBoundingClientRect(); if (!r.width || !r.height) return;
          if (r.right > vw + 1 && !e.closest(".table-scroll, .tbl-wrap, [style*=overflow], .side, nav, .drawer")) {
            const cs = getComputedStyle(e); if (cs.position === "fixed") return;
            hors.push((e.className && typeof e.className === "string" ? e.tagName + "." + e.className.split(" ").slice(0, 2).join(".") : e.tagName) + "@" + Math.round(r.right));
          }
        });
        const txt = document.body.innerText;
        const en = (txt.match(/\b(undefined|NaN|null|Loading|Error|Save|Cancel|Delete|Submit)\b/g) || []);
        const tot = [...document.querySelectorAll("button")].filter((b) => { const r = b.getBoundingClientRect(); return r.width > 0 && (r.width < 24 || r.height < 24); }).length;
        return { sw, vw, hors: [...new Set(hors)].slice(0, 8), len: txt.length, en: [...new Set(en)], petits: tot,
          kopf: (document.querySelector("h1, .modul-kopf, .sec-t") || {}).innerText };
      });
      out.push({ w, v, ms, ...m, cons: [...new Set(cons)].slice(0, 6), fails: fails.slice(0, 4) });
      cons = []; fails = [];
      if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}/${v}-${w}.png` });
    }
    await ctx.close();
  }
  await br.close();
  for (const o of out) console.log(JSON.stringify(o));
})();
