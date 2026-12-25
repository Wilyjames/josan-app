// S2 25.12.2026 : Stammdaten › Kunden, « Neue Aufträge: gesperrt » mit Grund, bei 1440 und 390. Erfundene Welt. KARTE=… DIST=… AUS=… node scripts/wily-tafel-1225/kunde-sperre-schirm.mjs
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const bank = await bankStarten({ karte: process.env.KARTE, dist: process.env.DIST }), AUS = process.env.AUS, KUNDE = "Sonstige";
for (const [drole, breite] of [["chefin", 1440], ["chefin", 390], ["verwaltung", 1440]]) {
  const s = await bank.sitzung({ drole, breite, planspiel: false, skala: 2 }), p = s.page, bild = (n) => s.bild(`${AUS}/kunde-${drole}-${breite}-${n}.png`);
  try {
    await s.geh("/stamm"); await p.waitForTimeout(2500); await p.getByRole("button", { name: "Kunden", exact: true }).or(p.getByRole("tab", { name: "Kunden", exact: true })).first().click({ timeout: 9000 }); await p.waitForTimeout(1200);
    await p.locator(".kst-name", { hasText: KUNDE }).first().click(); await p.waitForTimeout(600); const wahl = p.locator('[data-testid="kst-sperre"]'); await wahl.scrollIntoViewIfNeeded(); await bild("1");
    console.log(drole, breite, "sichtbar:", await wahl.count(), "gesperrt möglich:", await wahl.first().isEnabled(), (await wahl.first().evaluate((e) => e.tagName)));
    if (await wahl.first().isEnabled()) { if ((await wahl.first().evaluate((e) => e.tagName)) === "SELECT") await wahl.first().selectOption("zu"); else { await wahl.first().click(); await p.waitForTimeout(400); await p.getByRole("option", { name: "gesperrt" }).first().click(); }
      await p.waitForTimeout(2500); await s.ruhig(); await bild("2"); const db = (await bank.db.query("select (value::jsonb)->'kundenStammdaten' as k from public.app_state where key = 'app:stammdaten'")).rows[0]; console.log("  gespeichert:", JSON.stringify(((db && db.k) || []).filter((k) => k.name === KUNDE))); }
    console.log("  breiter als der Schirm:", await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), "Fehler:", s.konsole.slice(0, 3));
  } catch (e) { console.log(drole, breite, "✗", String(e.message).slice(0, 300)); await bild("x"); } await s.zu();
}
await bank.zu();
