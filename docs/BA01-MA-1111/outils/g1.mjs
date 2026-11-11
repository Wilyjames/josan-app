export async function bestaetigen(c) {
  const { page, ctx } = await c.kontext("ma"); c.setSchritt("login"); await c.anmelden(page, "mitarbeiter");
  const r = { schritte: [] };
  c.setSchritt("heute"); r.heuteTxt = (await c.texte(page)).match(/Schichten? bestätigen[^\n]*\n[^\n]*/)?.[0];
  await c.tab(page, "plan"); c.setSchritt("plan");
  // aller à la semaine qui a des Schichten offenes
  for (let i = 0; i < 4; i++) {
    const t = await c.texte(page);
    if (/warten? auf deine Antwort|Wochenplan bestätigen/.test(t)) break;
    await page.evaluate(() => document.querySelector('button[aria-label="Nächste Woche"]')?.click()); await page.waitForTimeout(1500);
  }
  await c.bild(page, "g1-plan-vor");
  const t0 = await c.texte(page); r.kopf = (t0.match(/KW \d+[^\n]*\n[^\n]*/) || [""])[0]; r.wartet = (t0.match(/\d+ Schichte?n? warte[^\n]*/) || [""])[0];
  c.setSchritt("bestaetigen");
  r.knopf = await c.klickText(page, /Wochenplan bestätigen|Ganze Woche bestätigen/);
  await page.waitForTimeout(2500); r.toastNach = await c.toasts(page); await c.bild(page, "g1-plan-nach");
  const t1 = await c.texte(page); r.wartetNach = (t1.match(/\d+ Schichte?n? warte[^\n]*/) || ["(keine Bande)"])[0];
  c.setSchritt("reload"); await page.reload({ waitUntil: "domcontentloaded" }); await page.waitForSelector(".maapp .macontent", { timeout: 90000 }); await page.waitForTimeout(2500);
  await c.tab(page, "plan");
  for (let i = 0; i < 4; i++) { const t = await c.texte(page); if (r.kopf && t.includes(r.kopf.split("\n")[0])) break; await page.evaluate(() => document.querySelector('button[aria-label="Nächste Woche"]')?.click()); await page.waitForTimeout(1500); }
  const t2 = await c.texte(page); r.nachReload = (t2.match(/\d+ Schichte?n? warte[^\n]*/) || ["(keine Bande)"])[0]; r.bestaetigtTexte = (t2.match(/Ist bestätigt|Bestätigt/g) || []).length;
  await c.bild(page, "g1-plan-reload");
  r.kons = page.kons; await ctx.close(); return r;
}
