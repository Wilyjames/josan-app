// Banc T2 : Unterkunft › Verträge, la ligne sous « Vertrag beenden » (seulement quand une Schicht perd son lit). Monde inventé.
import fs from "node:fs";
const { WURZEL, OUT, KARTE } = process.env;
const { bankStarten } = await import(WURZEL + "/scripts/planspiel-abnahme-1222/bank.mjs");
const bank = await bankStarten({ karte: KARTE, an: ["zwilling:folgen_vor_geste_1224"] });
const LINE = '[data-anker="zwilling.folgen"]', bericht = [];
for (const [drole, breite, dunkel] of JSON.parse(process.env.LAEUFE)) {
  const s = await bank.sitzung({ drole, breite, dunkel, planspiel: false, skala: 2 }), name = `${breite}-${dunkel ? "dunkel" : "hell"}`;
  try {
    if (dunkel) await s.page.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
    await s.geh("/plan"); await s.ruhig(15000);
    if (breite <= 414) { await s.page.locator("button", { hasText: "Mehr" }).last().click().catch(() => {}); await s.page.waitForTimeout(500); }
    { const l = s.page.locator("nav :visible").filter({ hasText: /^Unterkunft$/ }).last(); await l.scrollIntoViewIfNeeded(); await l.click(); } await s.page.waitForTimeout(800); await s.ruhig(15000);
    const ort1 = await s.page.evaluate(() => location.pathname);
    await s.page.getByText(/^Verträge/).first().click({ timeout: 8000 }).catch((e) => console.error("[tab]", e.message.slice(0, 120)));
    await s.page.waitForTimeout(800); await s.ruhig(15000);
    const als = s.page.getByRole("button", { name: /Als Vertrag übernehmen/ }); const na = await als.count();
    for (let i = 0; i < Math.min(na, 3); i++) { await als.first().scrollIntoViewIfNeeded(); await als.first().click(); await s.page.waitForTimeout(900);
      const sp = s.page.getByRole("button", { name: /^(Vertrag speichern|Speichern|Übernehmen|Anlegen)/ }).last(); if (await sp.count()) { await sp.click().catch(() => {}); await s.page.waitForTimeout(900); } }
    await s.ruhig(10000);
    const beenden = await s.page.getByRole("button", { name: /Vertrag beenden/ }).count();
    const t0 = Date.now(); let n = 0;
    while (Date.now() - t0 < 40000) { n = await s.page.locator(LINE).count(); if (n) break; await s.page.waitForTimeout(500); }
    const text = n ? (await s.page.locator(LINE).first().innerText()).replace(/\n/g, " / ") : "";
    if (n) { await s.page.evaluate((sel) => document.querySelector(sel).scrollIntoView({ block: "center" }), LINE); await s.page.waitForTimeout(400); }
    await s.bild(`${OUT}/${name}-zu.png`);
    if (n) { await s.page.locator('[data-geste="folgen-ansehen"]').first().click(); await s.page.waitForTimeout(400); await s.bild(`${OUT}/${name}-auf.png`); }
    bericht.push({ name, na, ort1, ort: await s.page.evaluate(() => location.pathname), beenden, n, text, konsole: s.konsole.slice(0, 6) });
  } catch (e) { bericht.push({ name, fehler: String((e && e.message) || e).slice(0, 400) }); await s.bild(`${OUT}/${name}-fehler.png`).catch(() => {}); }
  await s.zu();
}
fs.writeFileSync(`${OUT}/bericht.json`, JSON.stringify(bericht, null, 1));
await bank.zu(); process.exit(0);
