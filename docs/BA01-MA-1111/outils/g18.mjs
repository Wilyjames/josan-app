// M1.ba-01 · express 2 (12.11) : (1) Meine Vorschüsse dit ce qui est retenu et quand ; (2) Stunden dit les heures en attente de constat.
// Vorschuss inventé injecté dans state:sonstige_antraege (300 € « genehmigt », 226,81 € coupés en 11.2026, reste dû le 15.12.2026).
export async function express2(c) {
  const r = {};
  const z = (await c.db.query("select value from public.app_state where key = 'state:sonstige_antraege'")).rows[0];
  const S = z ? (typeof z.value === "string" ? JSON.parse(z.value) : z.value) : {};
  const v = { id: "v-ba01", typ: "vorschuss", mitarbeiterId: "dorian-hellmann", name: "Dorian Hellmann", betrag: 300, grund: "Miete (erfunden)", status: "genehmigt",
    abzuege: [{ monat: "2026-11", betrag: 226.81 }], abzugFaellig: "2026-12-15", createdAt: "2026-11-02T08:00:00Z", entschiedenAm: "2026-11-03T08:00:00Z" };
  const neu = { ...(S || {}), antraege: [...((S && S.antraege) || []), v] };
  await c.db.query("insert into public.app_state (key, value, version) values ('state:sonstige_antraege', $1, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [JSON.stringify(neu)]);
  const { page, ctx } = await c.kontext("ma"); c.setSchritt("login"); await c.anmelden(page, "mitarbeiter");
  // (2) Stunden
  c.setSchritt("stunden"); await c.tab(page, "stunden"); await page.waitForTimeout(1500);
  r.kopf = await page.evaluate(() => { const k = document.querySelector('[data-anker="ma-stunden-kopf"]'); const s = k && k.parentElement; return s ? s.innerText.replace(/\s+/g, " ").slice(0, 260) : null; });
  r.konstat = await page.evaluate(() => { const x = document.querySelector('[data-testid="ma-stunden-konstat"]'); return x ? x.innerText.trim() : null; });
  r.zeilen = await page.evaluate(() => [...document.querySelectorAll('[data-testid="ma-stunden-tag-zeile"]')].map((x) => x.innerText.replace(/\s+/g, " ").slice(0, 90)));
  await c.bild(page, "g18-stunden");
  // (1) Vorschüsse
  c.setSchritt("vorschuss"); await c.tab(page, "chat"); await page.waitForTimeout(800);
  await page.evaluate(() => { const b = document.querySelector('[data-anker="ma-team-b1.antraege-voll"]') || [...document.querySelectorAll("button")].find((x) => /Anträge\s*&\s*Belege/.test(x.innerText || "")); if (b) b.click(); }); await page.waitForTimeout(1300);
  r.antrKnoepfe = await page.evaluate(() => [...document.querySelectorAll("button, a")].filter((b) => b.getBoundingClientRect().width > 0).map((b) => (b.innerText || "").trim().replace(/\s+/g, " ").slice(0, 40)).filter(Boolean).slice(-25));
  r.vKlick = await page.evaluate(() => { const b = document.querySelector(".antr-vorschuss") || [...document.querySelectorAll("button")].find((x) => x.getBoundingClientRect().width > 0 && /^Vorschuss\s/.test((x.innerText || "").trim())); if (!b) return null; b.click(); return (b.innerText || "").trim().slice(0, 30); });
  await page.waitForTimeout(1800);
  r.abzug = await page.evaluate(() => { const x = document.querySelector('[data-testid="ma-vorschuss-abzug"]'); return x ? x.innerText.trim() : null; });
  r.karte = await page.evaluate(() => { const x = document.querySelector('[data-testid="ma-vorschuss-abzug"]'); const k = x && x.closest(".kf-item"); return k ? k.innerText.replace(/\s+/g, " ").slice(0, 200) : null; });
  await c.bild(page, "g18-vorschuss");
  r.kons = page.kons; await ctx.close(); return r;
}
