import fs from "node:fs";
async function login(c, rolle = "mitarbeiter") { const { page, ctx } = await c.kontext(rolle); c.setSchritt("login-" + rolle); await c.anmelden(page, rolle); return { page, ctx }; }
const knopf = (page, re) => page.evaluate((src) => { const rx = new RegExp(src); const b = [...document.querySelectorAll("button, a")].filter((x) => x.getBoundingClientRect().width > 0 && rx.test((x.innerText || x.getAttribute("aria-label") || "").trim())); if (!b.length) return null; b[0].scrollIntoView({ block: "center" }); b[0].click(); return (b[0].innerText || "").trim().slice(0, 50) + (b[0].disabled ? "[DIS " + (b[0].title || "") + "]" : ""); }, re.source);

export async function lnfoto(c) {
  const { page, ctx } = await login(c); const r = {};
  const pdf = c.SORTIE + "/ln.pdf"; fs.writeFileSync(pdf, "%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj 2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj 3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 10 10]>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF");
  await c.tab(page, "plan"); c.setSchritt("ln");
  const fc = page.waitForEvent("filechooser", { timeout: 6000 }).catch(() => null);
  r.klick = await page.evaluate(() => { const b = [...document.querySelectorAll('[data-anker="mitarbeiter-ln"]')].find((x) => x.getBoundingClientRect().width > 0); if (!b) return null; b.click(); return b.innerText.trim(); });
  const ch = await fc; r.dateiwahl = !!ch;
  if (ch) await ch.setFiles(pdf);
  else { const inp = await page.$('input[type=file]'); if (inp) { await inp.setInputFiles(pdf); r.direkt = true; } }
  await page.waitForTimeout(3500); r.toast = await c.toasts(page); await c.bild(page, "g6-ln-nach");
  r.nach = ((await c.texte(page)).match(/LN[^\n]{0,40}/g) || []).slice(0, 6);
  c.setSchritt("ln-reload"); await page.reload(); await page.waitForSelector(".maapp .macontent"); await page.waitForTimeout(2500); await c.tab(page, "plan");
  r.nachReload = ((await c.texte(page)).match(/LN[^\n]{0,40}/g) || []).slice(0, 6);
  r.kons = page.kons; await ctx.close(); return r;
}
export async function teamleiter(c) {
  const { page, ctx } = await login(c); const r = {};
  await c.tab(page, "plan"); await page.evaluate(() => { const k = document.querySelector('[data-anker="ma-plan-karte"]'); if (k) k.click(); }); await page.waitForTimeout(1500);
  r.tel = await page.evaluate(() => [...document.querySelectorAll('a[href^="tel:"]')].filter((a) => a.getBoundingClientRect().width > 0).map((a) => (a.innerText || a.getAttribute("aria-label") || "").trim().slice(0, 40) + " → " + a.getAttribute("href")));
  r.sakraZeile = ((await c.texte(page)).match(/[^\n]*Sakra[^\n]*/g) || []).slice(0, 4);
  c.setSchritt("chat"); r.chatKlick = await knopf(page, /^Chat$/); await page.waitForTimeout(2500);
  await c.bild(page, "g6-chat");
  r.fil = ((await c.texte(page)).match(/[^\n]*(Fabian|Privat|Nachricht)[^\n]*/g) || []).slice(0, 6);
  const feld = await page.$("textarea, input[placeholder*=Nachricht]");
  if (feld) { await feld.fill("Bin 10 Minuten später, Stau auf der A5"); c.setSchritt("senden"); r.senden = await knopf(page, /^(Senden|Absenden)$|senden/i); if (!r.senden) { await feld.press("Enter"); r.senden = "Enter"; } await page.waitForTimeout(2500); }
  r.feld = !!feld; r.toast = await c.toasts(page); await c.bild(page, "g6-chat-nach");
  r.gesendet = ((await c.texte(page)).match(/[^\n]*Stau auf der A5[^\n]*/g) || []).length;
  r.kons = page.kons; await ctx.close(); return r;
}
export async function problem(c) {
  const { page, ctx } = await login(c); const r = {};
  await c.tab(page, "plan"); await page.evaluate(() => { const k = document.querySelector('[data-anker="ma-plan-karte"]'); if (k) k.click(); }); await page.waitForTimeout(1500);
  c.setSchritt("problem"); r.klick = await knopf(page, /Problem auf dieser Baustelle melden/); await page.waitForTimeout(1200);
  await c.bild(page, "g6-problem");
  const t = await page.$("textarea"); if (t) await t.fill("Zufahrt gesperrt, wir warten am Tor");
  r.jetzt = await knopf(page, /^Jetzt melden$/); await page.waitForTimeout(2500); r.toast = await c.toasts(page);
  r.kons = page.kons; await ctx.close(); return r;
}
