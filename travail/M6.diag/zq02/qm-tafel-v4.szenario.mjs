// DIAG zq02 — QM-Übersicht sous ln:postfach_tafel AUS puis AN (même monde, même session) : faits par règle.
const lesen = async (page) => page.evaluate(() => {
  const f = [...document.querySelectorAll('[data-anker="qm.fakt"]')];
  const regeln = {}; for (const e of f) { const r = e.getAttribute("data-regel") || "?"; regeln[r] = (regeln[r] || 0) + 1; }
  return { fakten: f.length, oeffnen: document.querySelectorAll('[data-anker="qm.fakt.oeffnen"]').length, regeln,
    texte: f.slice(0, 40).map((e) => (e.getAttribute("data-regel") || "") + " | " + (e.textContent || "").trim().slice(0, 90)) };
});
const hin = async (page) => { const el = page.locator('[data-anker="menue-eintrag-qmcockpit"]').first(); if (await el.count()) await el.evaluate((x) => x.click()); else await page.locator('[data-view="qmcockpit"]').first().evaluate((x) => x.click()); await page.waitForTimeout(5000); };
import fs from "node:fs";
const BASIS = fs.readFileSync("/tmp/claude-0/-home-user-josan-app/a00e3458-fd2c-53f8-a2ea-8f168069cfd4/scratchpad/tafel/basis.json", "utf8");
export default async ({ page, db }) => {
  await db.query("update public.app_config set value = $1::jsonb where key = 'read_from'", [BASIS]);
  await page.reload({ waitUntil: "load" }); await page.waitForTimeout(7000);
  await hin(page); const aus = await lesen(page);
  await db.query(`update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"ln:postfach_tafel":"an"}'::jsonb where key = 'read_from'`);
  await page.reload({ waitUntil: "load" }); await page.waitForTimeout(7000);
  await hin(page); const an = await lesen(page);
  return { aus, an };
};
