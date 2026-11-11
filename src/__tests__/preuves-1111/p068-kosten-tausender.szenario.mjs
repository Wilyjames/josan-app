// PARCOURS 068 — Kostenmodell › « Eigene Kosten erfassen » : un Betrag écrit à l'allemande.
export default async ({ page, db }) => {
  await page.locator('[data-anker="menue-eintrag-statkosten"]').first().evaluate((el) => el.click());
  await page.waitForTimeout(2500);
  const form = page.locator('[data-anker="statkosten"] .st-form');
  const aus = {};
  for (const [betrag, bez] of [["1.234,50", "P068 Tausender"], ["12abc", "P068 Buchstaben"], ["5,5", "P068 Komma"]]) {
    await form.locator("label", { hasText: "Freie Kategorie" }).locator("input").fill("Kat P068");
    await form.locator("label", { hasText: "Bezeichnung" }).last().locator("input").fill(bez);
    await form.locator("label", { hasText: "Betrag" }).locator("input").fill(betrag);
    await page.locator('[data-anker="statkosten"] button', { hasText: "Speichern" }).first().click();
    await page.waitForTimeout(1500);
  }
  const r = await db.query("select value from public.app_state where key = 'state:statistik'");
  const v = r.rows[0] ? (typeof r.rows[0].value === "string" ? JSON.parse(r.rows[0].value) : r.rows[0].value) : {};
  for (const k of v.eigeneKosten || []) if (String(k.bezeichnung).startsWith("P068")) aus[k.bezeichnung] = k.betrag;
  aus.liste = await page.evaluate(() => document.querySelector('[data-anker="statkosten"]').innerText.replace(/\s+/g, " ").match(/P068 Tausender [^ ]+ €/)?.[0] || null);
  return aus;
};
