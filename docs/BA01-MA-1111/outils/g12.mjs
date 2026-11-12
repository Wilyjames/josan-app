// M1.ba-01 · cas terrain 1 et 3 (liste M1 00:41Z) : Schicht de nuit à cheval sur minuit, plusieurs Schichten le même jour.
// L'horloge du navigateur est figée (Playwright clock) : que montre Heute, et à quel jour va le « Ich bin vor Ort » ?
const heldText = (page) => page.evaluate(() => { const h = document.querySelector('[data-anker="heute.held"], .mx-held, .mx-hero, .mx-today'); return (h || document.querySelector(".macontent") || document.body).innerText.replace(/\s+/g, " ").slice(0, 420); });
async function lauf(c, iso, label) {
  const { page, ctx } = await c.kontext("ma"); const r = { uhr: iso };
  await page.clock.install({ time: new Date(iso) });
  c.setSchritt("login-" + label); await c.anmelden(page, "mitarbeiter"); await page.waitForTimeout(2500);
  r.tabs = await page.evaluate(() => [...document.querySelectorAll('[data-anker^="ma-tab-"]')].map((t) => t.getAttribute("data-anker")));
  await c.tab(page, "heute");
  r.held = await heldText(page);
  r.checkinKnopf = await page.evaluate(() => { const b = document.querySelector('[data-anker="heute.checkin"]'); return b ? (b.innerText.trim() + (b.disabled ? " [dis " + (b.title || "") + "]" : "")) : null; });
  const vorher = c.log.length;
  c.setSchritt("checkin-" + label);
  await page.evaluate(() => { const b = document.querySelector('[data-anker="heute.checkin"]'); if (b && !b.disabled) b.click(); }); await page.waitForTimeout(2500);
  r.toast = await c.toasts(page);
  r.schreibt = c.log.slice(vorher).filter((l) => l.m !== "GET").map((l) => l.s + " " + l.u.replace(/\?.*/, "").slice(0, 50) + " " + (l.q || "").slice(0, 160));
  r.nachher = await page.evaluate(() => { const b = document.querySelector('[data-anker="heute.checkin.ok"]'); return b ? b.innerText.trim() : null; });
  await c.bild(page, "g12-" + label);
  // Plan : la Schicht de nuit, côté Ist
  await c.tab(page, "plan"); await page.waitForTimeout(1500);
  r.planKarten = await page.evaluate(() => [...document.querySelectorAll('[data-anker="ma-plan-karte"]')].filter((k) => k.getBoundingClientRect().width > 0).map((k) => k.innerText.replace(/\s+/g, " ").slice(0, 80)));
  r.kons = page.kons; await ctx.close(); return r;
}
export async function nacht(c) {
  return {
    vorher: await lauf(c, "2026-11-10T19:50:00+01:00", "1950"),
    abends: await lauf(c, "2026-11-10T23:30:00+01:00", "2330"),
    nachts: await lauf(c, "2026-11-11T02:30:00+01:00", "0230"),
  };
}
