// PARCOURS 068 — Lohn (automatisch) › Nachweis › AZK-Korrektur (Hand) : « 7:30 » (heures:minutes) dans « Stunden (±) ».
export default async ({ page, db }) => {
  await page.locator('[data-anker="menue-eintrag-lohnauto"]').first().evaluate((el) => el.click());
  await page.waitForTimeout(2500);
  // nav du 11.11 (HOTFIX-NAV) : le menu ouvre le Lohn-Monat ; « Lohn (automatisch) » est une tuile
  if (!(await page.getByRole("button", { name: "Nachweis", exact: true }).count()))
    { await page.getByRole("button", { name: /^Lohn \(automatisch\)/ }).first().click(); await page.waitForTimeout(2500); }
  await page.getByRole("button", { name: "Nachweis", exact: true }).first().click();
  await page.waitForTimeout(2000);
  await page.getByText("— Mitarbeiter wählen —").first().click(); await page.waitForTimeout(500);
  await page.getByRole("option", { name: /Bertil/ }).first().click();
  await page.waitForTimeout(2500);
  const panel = page.locator(".ln-panel", { hasText: "AZK-Korrektur (Hand)" });
  const knopf = page.locator('[data-anker="lohn-nachweis-azk-korrektur"]');
  const feld = panel.locator("input").first();
  await feld.click(); await feld.pressSequentially("7:30", { delay: 30 });
  await panel.locator("input").nth(1).fill("P068 Stunden-Doppelpunkt");
  const vorher = { feld: await feld.inputValue(), ungueltig: await feld.getAttribute("aria-invalid"), knopfAus: await knopf.isDisabled() };
  if (!vorher.knopfAus) { await knopf.click(); await page.waitForTimeout(1500); }
  const r = await db.query("select value from public.app_state where key = 'state:azkkorrektur'");
  const gebucht = [];
  for (const row of r.rows) { const v = typeof row.value === "string" ? JSON.parse(row.value) : row.value; if (Array.isArray(v)) for (const z of v) if (z && z.grund === "P068 Stunden-Doppelpunkt") gebucht.push(z.stunden); }
  return { vorher, gebucht };
};
