import fs from "node:fs";
async function login(c, rolle = "mitarbeiter") { const { page, ctx } = await c.kontext(rolle); c.setSchritt("login-" + rolle); await c.anmelden(page, rolle); return { page, ctx }; }
const knopf = (page, text) => page.evaluate((text) => { const b = [...document.querySelectorAll("button")].filter((x) => x.getBoundingClientRect().width > 0 && (x.innerText || "").trim() === text); if (!b.length) return null; b[0].scrollIntoView({ block: "center" }); const d = b[0].disabled ? "[DIS " + (b[0].title || "") + "]" : ""; b[0].click(); return text + d; }, text);
const knoepfe = (page) => page.evaluate(() => [...document.querySelectorAll("button")].filter((b) => b.getBoundingClientRect().width > 0).map((b) => (b.innerText || "").trim().replace(/\s+/g, " ").slice(0, 40) + (b.disabled ? "[dis]" : "")).filter(Boolean));
const zuAntr = async (c, page) => { await c.tab(page, "chat"); await page.evaluate(() => { const b = document.querySelector('[data-anker="ma-team-b1.antraege-voll"]'); if (b) b.click(); }); await page.waitForTimeout(1200); };

export async function istzeit(c) {
  const { page, ctx } = await login(c); const r = {};
  await c.tab(page, "plan"); c.setSchritt("ist");
  await page.evaluate(() => { const k = [...document.querySelectorAll('[data-anker="ma-plan-karte"]')].find((x) => /20:00/.test(x.innerText)); if (k) k.click(); }); await page.waitForTimeout(1500);
  r.klick = await knopf(page, "Zeiten erfassen"); await page.waitForTimeout(1200); await c.bild(page, "g4-ist-form");
  r.felder = await page.evaluate(() => [...document.querySelectorAll("input")].filter((i) => i.getBoundingClientRect().width > 0).map((i) => i.type + ":" + (i.id || i.getAttribute("aria-label") || i.placeholder || "") + "=" + i.value));
  const zeit = []; for (const h of await page.$$("input[type=time]")) if (await h.isVisible()) zeit.push(h);
  if (zeit.length >= 2) { await zeit[0].fill("20:05"); await zeit[1].fill("04:40"); }
  r.knoepfeNach = (await knoepfe(page)).slice(-12);
  r.speichern = await page.evaluate(() => { const b = [...document.querySelectorAll("button")].filter((x) => x.getBoundingClientRect().width > 0 && /speichern|melden|übernehmen/i.test(x.innerText || "") && !/Problem|Notfall/.test(x.innerText)); if (!b.length) return null; b[0].click(); return b[0].innerText.trim() + (b[0].disabled ? "[dis " + b[0].title + "]" : ""); });
  await page.waitForTimeout(2200); r.toast = await c.toasts(page); await c.bild(page, "g4-ist-nach");
  c.setSchritt("ist-reload"); await page.reload(); await page.waitForSelector(".maapp .macontent"); await page.waitForTimeout(2500); await c.tab(page, "plan");
  r.nachReload = ((await c.texte(page)).match(/Ist[^\n]{0,40}/g) || []).slice(0, 6);
  r.kons = page.kons; await ctx.close(); return r;
}
export async function passwort(c) {
  const { page, ctx } = await login(c); const r = {};
  await page.evaluate(() => { const b = document.querySelector('[data-anker="ma-kopf-menu"]'); if (b) b.click(); }); await page.waitForTimeout(800);
  await page.evaluate(() => { const b = document.querySelector('[data-anker="ma-avatar"]'); if (b) b.click(); }); await page.waitForTimeout(2200);
  r.neu = await knopf(page, "Neues Passwort"); await page.waitForTimeout(1000);
  for (const h of await page.$$("input[type=password]")) if (await h.isVisible()) await h.fill("NeuesPasswort-2026!");
  c.setSchritt("passwort"); r.speichern = await knopf(page, "Passwort speichern"); await page.waitForTimeout(2500);
  r.toast = await c.toasts(page); await c.bild(page, "g4-pw-nach");
  r.texte = ((await c.texte(page)).match(/[^\n]*(Passwort|passwort)[^\n]*/g) || []).slice(0, 8);
  await ctx.close();
  // nouvelle connexion avec le nouveau mot de passe
  const k = (await import("/home/user/josan-app/scripts/r33/boot-bank/welt.mjs")).KONTEN.find((x) => x.drole === "mitarbeiter");
  const { page: p2, ctx: c2 } = await c.kontext("ma2"); c.setSchritt("relogin");
  await p2.goto(c.APP + "/"); await p2.waitForSelector("input[type=email]"); await p2.click("[data-welt=mitarbeiter]").catch(() => {});
  await p2.fill("input[type=email]", k.email); await p2.fill("input[type=password]", "NeuesPasswort-2026!");
  await p2.evaluate(() => document.querySelector("form button[type=submit]").click());
  r.reloginOk = await p2.waitForSelector(".maapp .macontent", { timeout: 15000 }).then(() => true).catch(() => false);
  r.reloginText = r.reloginOk ? null : ((await c.texte(p2)).match(/[^\n]*(falsch|ungültig|Fehler|nicht)[^\n]*/) || [null])[0];
  r.kons = page.kons; await c2.close(); return r;
}
export async function tankbeleg(c) {
  const { page, ctx } = await login(c); const r = {};
  fs.writeFileSync(c.SORTIE + "/beleg.jpg", Buffer.from("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AKp//2Q==", "base64"));
  await c.tab(page, "tank"); c.setSchritt("tank"); await c.bild(page, "g4-tank");
  r.knoepfe = (await knoepfe(page)).slice(8, 40);
  r.klick = await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => x.getBoundingClientRect().width > 0 && /Beleg (hochladen|einreichen|fotografieren)|Tankbeleg/i.test(x.innerText || "")); if (!b) return null; b.click(); return b.innerText.trim().slice(0, 60); });
  await page.waitForTimeout(1500); await c.bild(page, "g4-tank-form");
  r.form = await page.evaluate(() => { const d = [...document.querySelectorAll("[role=dialog], .mx-sheet.on, .modal")].filter((x) => x.getBoundingClientRect().height > 40).pop(); return d ? d.innerText.replace(/\s+/g, " ").slice(0, 600) : null; });
  r.inputs = await page.evaluate(() => [...document.querySelectorAll("input, select, textarea")].filter((i) => i.type === "file" || i.getBoundingClientRect().width > 0).map((i) => i.type + ":" + (i.id || i.name || i.getAttribute("aria-label") || i.placeholder || "")));
  r.kons = page.kons; await ctx.close(); return r;
}
export async function offlinekrank(c) {
  const { page, ctx } = await login(c); const r = {};
  c.setSchritt("offline"); c.setOffline(true); await ctx.setOffline(true);
  await zuAntr(c, page);
  r.klick = await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /^Krankmeldung/.test((x.innerText || "").trim())); if (!b) return null; b.click(); return true; }); await page.waitForTimeout(1200);
  await page.fill("#wf-von", "2026-11-19").catch(() => {}); await page.fill("#wf-bis", "2026-11-19").catch(() => {});
  r.senden = await knopf(page, "Krankmeldung senden"); await page.waitForTimeout(3000);
  r.toastOffline = await c.toasts(page); await c.bild(page, "g4-offline-krank");
  r.textOffline = ((await c.texte(page)).match(/[^\n]*(offline|Netz|nicht gesendet|gespeichert|warte|Verbindung)[^\n]*/gi) || []).slice(0, 6);
  c.setSchritt("online"); c.setOffline(false); await ctx.setOffline(false); await page.evaluate(() => window.dispatchEvent(new Event("online")));
  await page.waitForTimeout(6000); r.toastOnline = await c.toasts(page);
  r.textOnline = ((await c.texte(page)).match(/[^\n]*(offline|Netz|nicht gesendet|übertragen|warte|Verbindung)[^\n]*/gi) || []).slice(0, 6);
  await c.bild(page, "g4-online");
  r.kons = page.kons; await ctx.close(); return r;
}
export async function verwaltungSieht(c) {
  const r = {};
  // le MA dépose une Krankmeldung ; la Verwaltung la voit-elle ?
  const { page, ctx } = await login(c); c.setSchritt("ma-krank");
  await zuAntr(c, page); await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /^Krankmeldung/.test((x.innerText || "").trim())); if (b) b.click(); }); await page.waitForTimeout(1200);
  await page.fill("#wf-von", "2026-11-24"); await page.fill("#wf-bis", "2026-11-25"); r.senden = await knopf(page, "Krankmeldung senden"); await page.waitForTimeout(2500); await ctx.close();
  const v = await login(c, "verwaltung"); c.setSchritt("verwaltung"); await v.page.waitForTimeout(2000);
  await v.page.goto(c.APP + "/antraege").catch(() => {}); await v.page.waitForTimeout(3500);
  const t = await c.texte(v.page); r.verwaltungHat = /24\.11/.test(t) && /Krank/i.test(t); r.auszug = (t.match(/[^\n]*24\.11[^\n]*/g) || []).slice(0, 4);
  await c.bild(v.page, "g4-verwaltung"); r.kons = v.page.kons; await v.ctx.close(); return r;
}
