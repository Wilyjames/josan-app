// M1.ba-01 · Ist-Zeit avec un monde de banc qui porte la clé state:zeitbefunde (comme la prod) : l'écriture passe-t-elle « en part » ?
const knopf = (page, text) => page.evaluate((text) => { const b = [...document.querySelectorAll("button")].filter((x) => x.getBoundingClientRect().width > 0 && (x.innerText || "").trim() === text); if (!b.length) return null; b[0].click(); return text; }, text);
export async function istMitSchluessel(c) {
  const r = {};
  const fremd = { "s:x-fremd|p:fremder kollege": { sid: "x-fremd", tag: "2026-11-09", person: { name: "Fremder Kollege", maId: "fremder-kollege" }, ort: null, quellen: {}, korrekturen: [], klaerungRef: null, ts: "2026-11-09T10:00:00Z" } };
  await c.db.query("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", ["state:zeitbefunde", JSON.stringify(fremd)]);
  const { page, ctx } = await c.kontext("ma"); c.setSchritt("login"); await c.anmelden(page, "mitarbeiter");
  await c.tab(page, "plan"); c.setSchritt("ist");
  await page.evaluate(() => { const k = [...document.querySelectorAll('[data-anker="ma-plan-karte"]')].find((x) => /20:00/.test(x.innerText)); if (k) k.click(); }); await page.waitForTimeout(1500);
  r.klick = await knopf(page, "Zeiten erfassen"); await page.waitForTimeout(1200);
  const zeit = []; for (const h of await page.$$("input[type=time]")) if (await h.isVisible()) zeit.push(h);
  if (zeit.length >= 2) { await zeit[0].fill("20:10"); await zeit[1].fill("04:45"); }
  r.speichern = await knopf(page, "speichern"); await page.waitForTimeout(2500);
  r.toast = await c.toasts(page);
  const z = await c.db.query("select value, version from public.app_state where key = 'state:zeitbefunde'");
  const v = z.rows[0] && (typeof z.rows[0].value === "string" ? JSON.parse(z.rows[0].value) : z.rows[0].value);
  r.zeitbefundeVersion = z.rows[0] && z.rows[0].version;
  r.schluessel = v ? Object.keys(v) : null;
  r.fremderBleibt = !!(v && v["s:x-fremd|p:fremder kollege"]);
  r.eigeneQuelle = v ? Object.values(v).filter((e) => e && e.person && /hellmann/i.test(e.person.name || "")).map((e) => e.quellen) : null;
  const ist = await c.db.query("select value from public.app_state where key = 'state:ist'");
  r.istHat = ist.rows[0] ? JSON.stringify(ist.rows[0].value).includes("20:10") : false;
  r.kons = page.kons; await ctx.close(); return r;
}
