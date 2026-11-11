// M1.ba-01 · gestes hors ligne puis reconnexion : « confirmer le planning » et « pointer » (Ist-Zeit). SW=1 (comme en prod).
const knopf = (page, text) => page.evaluate((text) => { const b = [...document.querySelectorAll("button")].filter((x) => x.getBoundingClientRect().width > 0 && (x.innerText || "").trim().includes(text)); if (!b.length) return null; b[0].scrollIntoView({ block: "center" }); const d = b[0].disabled; b[0].click(); return (b[0].innerText || "").trim().slice(0, 50) + (d ? "[DIS]" : ""); }, text);
const zeile = async (c, key) => { const z = await c.db.query("select value, version from public.app_state where key = $1", [key]); return z.rows[0] ? { version: z.rows[0].version, text: JSON.stringify(z.rows[0].value) } : null; };

export async function offlineBestaetigenIst(c) {
  const fremd = { "s:x-fremd|p:fremder kollege": { sid: "x-fremd", tag: "2026-11-09", person: { name: "Fremder Kollege", maId: "fremder-kollege" }, ort: null, quellen: {}, korrekturen: [], klaerungRef: null, ts: "2026-11-09T10:00:00Z" } };
  await c.db.query("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", ["state:zeitbefunde", JSON.stringify(fremd)]);
  const { page, ctx } = await c.kontext("ma"); c.setSchritt("login"); await c.anmelden(page, "mitarbeiter"); const r = {};
  await page.waitForTimeout(12000);
  const best0 = await zeile(c, "state:bestaetigungen"); r.bestVorher = best0 && best0.version;
  c.setSchritt("offline"); c.setOffline(true); await ctx.setOffline(true);
  // 1. confirmer la semaine prochaine
  await c.tab(page, "plan"); await page.evaluate(() => { const b = document.querySelector('button[aria-label="Nächste Woche"]'); if (b) b.click(); }); await page.waitForTimeout(1500);
  r.bestaetigen = await knopf(page, "Wochenplan bestätigen"); await page.waitForTimeout(2500);
  r.toastBest = await c.toasts(page); await c.bild(page, "g10-offline-bestaetigt");
  // 2. pointer la nuit de la semaine en cours
  await page.evaluate(() => { const b = document.querySelector('button[aria-label="Vorherige Woche"]'); if (b) b.click(); }); await page.waitForTimeout(1500);
  await page.evaluate(() => { const k = [...document.querySelectorAll('[data-anker="ma-plan-karte"]')].find((x) => /20:00/.test(x.innerText)); if (k) k.click(); }); await page.waitForTimeout(1500);
  r.ist = await knopf(page, "Zeiten erfassen"); await page.waitForTimeout(1200);
  const zeit = []; for (const h of await page.$$("input[type=time]")) if (await h.isVisible()) zeit.push(h);
  if (zeit.length >= 2) { await zeit[0].fill("20:15"); await zeit[1].fill("04:50"); }
  r.speichern = await knopf(page, "speichern"); await page.waitForTimeout(2500);
  r.toastIst = await c.toasts(page); await c.bild(page, "g10-offline-ist");
  // 3. reconnexion
  c.setSchritt("online"); c.setOffline(false); await ctx.setOffline(false);
  await page.waitForTimeout(10000); r.toastOnline = await c.toasts(page); await c.bild(page, "g10-online");
  const best1 = await zeile(c, "state:bestaetigungen"); r.bestNachher = best1 && best1.version;
  const ist = await zeile(c, "state:ist"); r.istHat = !!(ist && ist.text.includes("20:15"));
  const zb = await zeile(c, "state:zeitbefunde"); r.zeitbefunde = zb && { version: zb.version, fremderBleibt: zb.text.includes("x-fremd") };
  r.abgelehnt = /abgelehnt/i.test(JSON.stringify(r.toastOnline));
  c.setSchritt("reload"); await page.reload(); await page.waitForSelector(".maapp .macontent"); await page.waitForTimeout(3000);
  await c.tab(page, "plan"); await page.evaluate(() => { const b = document.querySelector('button[aria-label="Nächste Woche"]'); if (b) b.click(); }); await page.waitForTimeout(1500);
  r.nachReload = ((await c.texte(page)).match(/[^\n]*(bestätigt|Wochenplan bestätigen)[^\n]*/g) || []).slice(0, 3);
  r.kons = page.kons.filter((k) => !/ERR_INTERNET_DISCONNECTED/.test(k)); await ctx.close(); return r;
}
