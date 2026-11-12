// M1.ba-01 · chat Teamleiter : quelle lecture rend 403 ? (toutes les réponses >= 400, GET compris)
export async function chat403(c) {
  const { page, ctx } = await c.kontext("ma"); const r = { fehl: [] };
  page.on("response", (q) => { if (q.status() >= 400) r.fehl.push(q.status() + " " + q.request().method() + " " + q.url().replace(/^https?:\/\/[^/]+/, "").slice(0, 140)); });
  c.setSchritt("login"); await c.anmelden(page, "mitarbeiter"); r.nachLogin = r.fehl.length;
  await c.tab(page, "plan"); await page.evaluate(() => { const k = document.querySelector('[data-anker="ma-plan-karte"]'); if (k) k.click(); }); await page.waitForTimeout(1500);
  c.setSchritt("chat"); r.chat = await page.evaluate(() => { const b = [...document.querySelectorAll("button, a")].find((x) => x.getBoundingClientRect().width > 0 && (x.innerText || "").trim() === "Chat"); if (!b) return null; b.click(); return "Chat"; });
  await page.waitForTimeout(3000); r.text = ((await c.texte(page)).match(/[^\n]*(nicht|Fehler|lesbar|Berechtigung)[^\n]*/gi) || []).slice(0, 5);
  await c.bild(page, "g11-chat"); r.kons = page.kons; await ctx.close(); return r;
}

// Urlaub à 1440 : le marcheur de g3 ne trouvait pas le bouton (regex) — bouton exact « Urlaub beantragen ».
export async function urlaubExakt(c) {
  const { page, ctx } = await c.kontext("ma"); const r = {}; c.setSchritt("login"); await c.anmelden(page, "mitarbeiter");
  await c.tab(page, "chat"); await page.waitForTimeout(800);
  await page.evaluate(() => { const b = document.querySelector('[data-anker="ma-team-b1.antraege-voll"]') || [...document.querySelectorAll("button")].find((x) => /Anträge\s*&\s*Belege/.test(x.innerText || "")); if (b) b.click(); }); await page.waitForTimeout(1200);
  r.klick = await c.klickText(page, /^Urlaub/); await page.waitForTimeout(1500);
  const vis = []; for (const d of await page.$$("input[type=date]")) if (await d.isVisible()) vis.push(d);
  if (vis[0]) await vis[0].fill("2026-12-21"); if (vis[1]) await vis[1].fill("2026-12-23");
  c.setSchritt("urlaub");
  r.senden = await page.evaluate(() => { const b = [...document.querySelectorAll("button")].filter((x) => x.getBoundingClientRect().width > 0 && (x.innerText || "").trim() === "Urlaub beantragen"); if (!b.length) return null; const d = b[0].disabled; b[0].scrollIntoView({ block: "center" }); b[0].click(); return "Urlaub beantragen" + (d ? "[dis]" : ""); });
  await page.waitForTimeout(2500); r.toast = await c.toasts(page); await c.bild(page, "g11-urlaub-1440");
  r.kons = page.kons; await ctx.close(); return r;
}
