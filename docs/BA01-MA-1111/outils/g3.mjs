const zuAntr = async (c, page) => { await c.tab(page, "chat"); await page.evaluate(() => { const b = document.querySelector('[data-anker="ma-team-b1.antraege-voll"]') || [...document.querySelectorAll("button")].find((x) => /Anträge\s*&\s*Belege/.test(x.innerText || "")); if (b) b.click(); }); await page.waitForTimeout(1200); };
const dialogText = (page) => page.evaluate(() => { const d = [...document.querySelectorAll("[role=dialog], .mx-sheet.on, .modal, .ov")].filter((x) => x.getBoundingClientRect().height > 40).pop(); return d ? d.innerText.replace(/\s+/g, " ").slice(0, 400) : null; });
const frageOk = async (page, text) => {
  await page.waitForSelector(".frage-bg", { timeout: 8000 });
  if (text != null) { const t = await page.$(".frage-bg textarea, .frage-bg input[type=text]"); if (t) await t.fill(text); }
  await page.evaluate(() => { const bs = [...document.querySelectorAll(".frage-bg button")]; const ok = bs[bs.length - 1]; ok.click(); });
  await page.waitForTimeout(1800);
};
async function login(c) { const { page, ctx } = await c.kontext("ma"); c.setSchritt("login"); await c.anmelden(page, "mitarbeiter"); return { page, ctx }; }

export async function krank(c) {
  const { page, ctx } = await login(c); const r = {};
  c.setSchritt("krank"); await zuAntr(c, page);
  r.klick = await c.klickText(page, /^Krankmeldung/); await page.waitForTimeout(1500);
  r.form = await dialogText(page); await c.bild(page, "g3-krank-form");
  await page.fill("#wf-von", "2026-11-12").catch((e) => { r.vonFehler = String(e).slice(0, 100); });
  await page.fill("#wf-bis", "2026-11-13").catch(() => {});
  r.knoepfe = await page.evaluate(() => [...document.querySelectorAll("button")].filter((b) => b.getBoundingClientRect().width > 0).map((b) => (b.innerText || "").trim().slice(0, 40)).filter(Boolean).slice(-8));
  r.senden = await c.klickText(page, /^Krankmeldung senden$/); await page.waitForTimeout(2500);
  r.toast = await c.toasts(page); r.nach = await dialogText(page); await c.bild(page, "g3-krank-nach");
  c.setSchritt("krank-reload"); await page.reload(); await page.waitForSelector(".maapp .macontent"); await page.waitForTimeout(2500);
  await c.tab(page, "chat"); r.gesendet = ((await c.texte(page)).match(/\d+ Anträge? warte[^\n]*/) || [null])[0];
  r.kons = page.kons; await ctx.close(); return r;
}
export async function urlaub(c) {
  const { page, ctx } = await login(c); const r = {};
  c.setSchritt("urlaub"); await zuAntr(c, page);
  r.klick = await c.klickText(page, /^Urlaub/); await page.waitForTimeout(1500);
  r.form = await dialogText(page); await c.bild(page, "g3-urlaub-form");
  r.felder = await page.evaluate(() => [...document.querySelectorAll("input, select, textarea")].filter((i) => i.getBoundingClientRect().width > 0).map((i) => i.type + ":" + (i.id || i.name || i.getAttribute("aria-label") || "")));
  const vis = []; for (const d of await page.$$("input[type=date]")) if (await d.isVisible()) vis.push(d);
  if (vis[0]) await vis[0].fill("2026-12-21"); if (vis[1]) await vis[1].fill("2026-12-23");
  r.knoepfe = await page.evaluate(() => [...document.querySelectorAll("button")].filter((b) => b.getBoundingClientRect().width > 0).map((b) => (b.innerText || "").trim().slice(0, 40) + (b.disabled ? "[dis]" : "")).filter(Boolean).slice(-8));
  r.senden = await c.klickText(page, /(beantragen|senden|absenden|einreichen)$/); await page.waitForTimeout(2500);
  r.toast = await c.toasts(page); r.nach = await dialogText(page); await c.bild(page, "g3-urlaub-nach");
  r.kons = page.kons; await ctx.close(); return r;
}
export async function kannnicht(c) {
  const { page, ctx } = await login(c); const r = {};
  await c.tab(page, "plan"); await page.evaluate(() => { const b = document.querySelector('button[aria-label="Nächste Woche"]'); if (b) b.click(); }); await page.waitForTimeout(1500);
  c.setSchritt("bestaetigen"); await c.klickText(page, /Wochenplan bestätigen/); await page.waitForTimeout(2000);
  c.setSchritt("karte"); await page.evaluate(() => { const k = document.querySelector('[data-anker="ma-plan-karte"]'); if (k) k.click(); }); await page.waitForTimeout(1500);
  await c.bild(page, "g3-karte");
  r.blattKnoepfe = await page.evaluate(() => [...document.querySelectorAll("button")].filter((b) => b.getBoundingClientRect().width > 0).map((b) => (b.innerText || "").trim().slice(0, 40)).filter(Boolean).slice(-30));
  c.setSchritt("kannnicht"); r.klick = await c.klickText(page, /Kann nicht/);
  await frageOk(page, "Kind krank, kann nicht kommen").catch((e) => { r.frageFehler = String(e).slice(0, 120); });
  r.toast = await c.toasts(page); await c.bild(page, "g3-kannnicht-nach");
  r.kons = page.kons; await ctx.close(); return r;
}
export async function istzeit(c) {
  const { page, ctx } = await login(c); const r = {};
  await c.tab(page, "plan"); c.setSchritt("ist");
  await page.evaluate(() => { const k = [...document.querySelectorAll('[data-anker="ma-plan-karte"]')].find((x) => /20:00/.test(x.innerText)); if (k) k.click(); }); await page.waitForTimeout(1500);
  r.knoepfe = await page.evaluate(() => [...document.querySelectorAll("button")].filter((b) => b.getBoundingClientRect().width > 0).map((b) => (b.innerText || "").trim().slice(0, 40)).filter(Boolean).slice(-30));
  r.klick = await c.klickText(page, /Zeiten erfassen|Ist-Zeit|Ist erfassen|Arbeitszeit/); await page.waitForTimeout(1200);
  await c.bild(page, "g3-ist-form");
  r.felder = await page.evaluate(() => [...document.querySelectorAll("input")].filter((i) => i.getBoundingClientRect().width > 0).map((i) => i.type + ":" + (i.id || i.getAttribute("aria-label") || i.placeholder || "") + "=" + i.value));
  const zeit = []; for (const h of await page.$$("input[type=time]")) if (await h.isVisible()) zeit.push(h);
  if (zeit.length >= 2) { await zeit[0].fill("20:05"); await zeit[1].fill("04:40"); }
  r.speichern = await c.klickText(page, /speichern|Ist melden|Zeiten melden|übernehmen/); await page.waitForTimeout(2200);
  r.toast = await c.toasts(page); await c.bild(page, "g3-ist-nach");
  r.kons = page.kons; await ctx.close(); return r;
}
export async function passwort(c) {
  const { page, ctx } = await login(c); const r = {};
  await page.evaluate(() => { const b = document.querySelector('[data-anker="ma-kopf-menu"]'); if (b) b.click(); }); await page.waitForTimeout(800);
  await page.evaluate(() => { const b = document.querySelector('[data-anker="ma-avatar"]'); if (b) b.click(); }); await page.waitForTimeout(2200);
  c.setSchritt("profil"); await c.bild(page, "g3-profil");
  r.pwKnopf = await c.klickText(page, /Passwort/); await page.waitForTimeout(1200); await c.bild(page, "g3-pw");
  r.felder = await page.evaluate(() => [...document.querySelectorAll("input[type=password]")].filter((i) => i.getBoundingClientRect().width > 0).map((i) => i.id || i.getAttribute("aria-label") || i.placeholder || i.name));
  const pw = []; for (const h of await page.$$("input[type=password]")) if (await h.isVisible()) pw.push(h);
  for (const p of pw) await p.fill("NeuesPasswort-2026!");
  r.knoepfe = await page.evaluate(() => [...document.querySelectorAll("button")].filter((b) => b.getBoundingClientRect().width > 0).map((b) => (b.innerText || "").trim().slice(0, 40) + (b.disabled ? "[dis]" : "")).filter(Boolean).slice(-10));
  c.setSchritt("passwort"); r.speichern = await c.klickText(page, /Passwort (ändern|speichern)|^Speichern$|^Ändern$/); await page.waitForTimeout(2200);
  r.toast = await c.toasts(page); await c.bild(page, "g3-pw-nach");
  r.kons = page.kons; await ctx.close(); return r;
}
