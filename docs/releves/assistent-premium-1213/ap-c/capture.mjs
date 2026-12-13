import fs from "node:fs";
import { banc, warten } from "/home/user/josan-app/scripts/zero-pr-1111/gf-l-lib.mjs";
const OUT = process.env.OUT;
const MODUS = process.env.MODUS; // aus | an
const CSS = (await import("/home/user/josan-app/src/modules/assistent/premium/teil-verlauf.js")).default;
const keys = fs.readFileSync("/tmp/claude-0/s/654911214641/scratchpad/prodkeys.txt", "utf8").split(/[,\n]/).map((s) => s.trim()).filter(Boolean);
if (keys.length !== 1007) throw new Error("clés: " + keys.length);
const an = Object.fromEntries(keys.map((k) => [k, "an"]));
if (MODUS === "an") an["josan:assistent_premium_1213"] = "an"; else delete an["josan:assistent_premium_1213"];
const B = await banc({ vorDemStart: async (db) => {
  await db.query("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify(an)]);
} });
const GR = [["390", { width: 390, height: 844 }, true], ["1440", { width: 1440, height: 1080 }, false], ["2560", { width: 2560, height: 1080 }, false]];
async function stil(page) { if (MODUS !== "an") return; await page.addStyleTag({ content: CSS }); await page.evaluate(() => { document.body.dataset.ap = "1213"; }); }
async function reiter(page, t) { await page.locator(".ja-reit", { hasText: t }).first().click(); await warten(500); }
for (const [n, viewport, mobil] of GR) {
  const { page, ruhe, oeffnen } = await B.sitzung("chefin", { viewport, mobil });
  await stil(page);
  const ok = await oeffnen("assistent"); if (!ok) { await page.evaluate(() => { const b = document.querySelector('[data-view="assistent"]'); if (b) b.click(); }); }
  await ruhe(15000); await page.waitForSelector(".ja-reit", { timeout: 30000 });
  await reiter(page, "Verlauf");
  await page.screenshot({ path: `${OUT}/${MODUS}-verlauf-leer-${n}.png` });
  await reiter(page, "Unterhaltung");
  for (const q of ["Wer fehlt heute?", "Wie viele Stunden hat das Team diese Woche geplant?", "Welche Kontrollen sind überfällig und wer ist zuständig für die nächste Rückgabe der Fahrzeuge?"]) {
    await page.fill("#assistent-eingabe", q); await page.click('[data-anker="assistent.fragen"]'); await ruhe(8000);
  }
  await reiter(page, "Verlauf");
  await page.screenshot({ path: `${OUT}/${MODUS}-verlauf-${n}.png` });
  const ueber = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  console.log(n, "débordement horizontal:", ueber);
  await page.context().close();
  // Wochenplan : la coquille « Frage an Josan »
  const s2 = await B.sitzung("chefin", { viewport, mobil });
  await stil(s2.page);
  await s2.ctx.route(/AssistentFrage-[^/]*\.js/, async (r) => { await warten(60000).catch(() => {}); r.continue().catch(() => {}); });
  await s2.oeffnen("plan"); await s2.ruhe(15000);
  const feld = s2.page.locator('[data-anker="assistent.feld"]').first();
  const falte = s2.page.locator('details[data-falte="frage"]>summary');
  if (await falte.count()) { await falte.first().click(); await warten(800); }
  if (await feld.count() && await feld.isVisible()) {
    await feld.scrollIntoViewIfNeeded(); await feld.hover(); await warten(700);
    await feld.screenshot({ path: `${OUT}/${MODUS}-plan-frage-laedt-${n}.png` });
    console.log(n, "spaet attr:", await feld.getAttribute("data-ap-spaet"));
  } else console.log(n, "coquille introuvable");
  await s2.ctx.close();
}
await B.zu();
