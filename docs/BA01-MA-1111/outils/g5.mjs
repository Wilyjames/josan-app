async function login(c, rolle = "mitarbeiter") { const { page, ctx } = await c.kontext(rolle); c.setSchritt("login-" + rolle); await c.anmelden(page, rolle); return { page, ctx }; }
const knopf = (page, re) => page.evaluate((src) => { const rx = new RegExp(src); const b = [...document.querySelectorAll("button")].filter((x) => x.getBoundingClientRect().width > 0 && rx.test((x.innerText || "").trim())); if (!b.length) return null; b[0].scrollIntoView({ block: "center" }); b[0].click(); return (b[0].innerText || "").trim().slice(0, 50) + (b[0].disabled ? "[DIS " + (b[0].title || "") + "]" : ""); }, re.source);
const zuAntr = async (c, page) => { await c.tab(page, "chat"); await page.waitForTimeout(800); await page.evaluate(() => { const b = document.querySelector('[data-anker="ma-team-b1.antraege-voll"]') || [...document.querySelectorAll("button")].find((x) => /Anträge\s*&\s*Belege/.test(x.innerText || "")); if (b) b.click(); }); await page.waitForTimeout(1500); };

export async function offlineSw(c) {
  const { page, ctx } = await login(c); const r = {};
  r.sw = await page.evaluate(async () => { const reg = await navigator.serviceWorker?.getRegistration(); return reg ? (reg.active ? "active" : "installing") : "keiner"; });
  // laisser le Vorrat se remplir (sw.js : budget)
  await page.waitForTimeout(12000);
  r.cache = await page.evaluate(async () => { const ks = await caches.keys(); let n = 0, team = false; for (const k of ks) { const c = await caches.open(k); const req = await c.keys(); n += req.length; if (req.some((q) => /TeamMaB1/.test(q.url))) team = true; } return { n, team }; });
  c.setSchritt("offline"); c.setOffline(true); await ctx.setOffline(true);
  await zuAntr(c, page); await c.bild(page, "g5-offline-team");
  r.teamText = ((await c.texte(page)).match(/[^\n]*(konnte nicht|Krankmeldung)[^\n]*/g) || []).slice(0, 3);
  r.klick = await knopf(page, /^Krankmeldung/); await page.waitForTimeout(1200);
  await page.fill("#wf-von", "2026-11-19").catch((e) => { r.fillFehler = String(e).slice(0, 80); }); await page.fill("#wf-bis", "2026-11-19").catch(() => {});
  r.senden = await knopf(page, /^Krankmeldung senden$/); await page.waitForTimeout(3000);
  r.toastOffline = await c.toasts(page); await c.bild(page, "g5-offline-krank");
  c.setSchritt("online"); c.setOffline(false); await ctx.setOffline(false);
  await page.waitForTimeout(8000); r.toastOnline = await c.toasts(page); await c.bild(page, "g5-online");
  c.setSchritt("reload"); await page.reload(); await page.waitForSelector(".maapp .macontent"); await page.waitForTimeout(3000);
  await c.tab(page, "chat"); r.wartet = ((await c.texte(page)).match(/\d+ Anträge? warte[^\n]*/) || [null])[0];
  r.kons = page.kons.filter((k) => !/ERR_INTERNET_DISCONNECTED/.test(k)); await ctx.close();
  // la Verwaltung voit-elle la Krankmeldung du 19.11 ?
  const v = await login(c, "verwaltung"); c.setSchritt("verwaltung");
  const t0 = await c.texte(v.page); r.verwaltungStart = (t0.match(/[^\n]*(Krank|Antr)[^\n]*/g) || []).slice(0, 5);
  await c.bild(v.page, "g5-verwaltung");
  await v.ctx.close(); return r;
}
