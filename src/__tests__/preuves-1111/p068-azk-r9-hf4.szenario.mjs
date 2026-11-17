// R9 · HF4 (17.11.2026, M6.DIAG) — le parcours 068 (Lohn › Nachweis › AZK-Korrektur, « Stunden (±) ») sur le build
// de hf/1118, la clé read_from["zahlfeld:illisible_zurueck"] posée selon R9_SCHALTER (« an » par défaut ; « aus » = témoin).
// Deux cas, et l'EMPREINTE de toute la base (chaque table de public : nombre de lignes + md5) :
//   A · champ vide au focus, frappe « 7:30 » (illisible), blur ;
//   B · champ à « 2 » (lisible, déjà au parent), on revient, frappe « 2:30 » (illisible), blur.
// Après chaque blur : la valeur du champ, aria-invalid, le bouton. Aucun clic sur le bouton.
// Puis une fenêtre TÉMOIN de même durée, sans geste : ce qui y bouge est le bruit de fond de l'app.
export default async ({ page, db }) => {
  const schalter = process.env.R9_SCHALTER === "aus" ? null : "an";
  await db.query(schalter
    ? `update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"zahlfeld:illisible_zurueck":"an"}'::jsonb where key = 'read_from'`
    : `update public.app_config set value = coalesce(value, '{}'::jsonb) - 'zahlfeld:illisible_zurueck' where key = 'read_from'`);
  const karte = (await db.query("select value ->> 'zahlfeld:illisible_zurueck' v from public.app_config where key = 'read_from'")).rows[0];
  await page.reload({ waitUntil: "load" }); await page.waitForTimeout(6000);

  await page.locator('[data-anker="menue-eintrag-lohnauto"]').first().evaluate((el) => el.click());
  await page.waitForTimeout(2500);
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
  const grund = panel.locator("input").nth(1);
  await grund.fill("R9 HF4 Sonde");          // le motif rempli : le bouton ne dépend plus que du champ

  const tabellen = (await db.query(`select table_name t from information_schema.tables
    where table_schema = 'public' and table_type = 'BASE TABLE' order by 1`)).rows.map((r) => r.t);
  const abdruck = async () => {
    const m = {};
    for (const t of tabellen) {
      const r = (await db.query(`select count(*)::int n, md5(coalesce(string_agg(x::text, '|' order by x::text), '')) h from public."${t}" x`)).rows[0];
      m[t] = `${r.n}:${r.h}`;
    }
    const st = (await db.query("select key, md5(value::text) h from public.app_state order by key")).rows;
    for (const r of st) m["app_state|" + r.key] = r.h;
    return m;
  };
  const diff = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => a[k] !== b[k]).sort();
  const zustand = async () => ({ feld: await feld.inputValue(), ungueltig: await feld.getAttribute("aria-invalid"), knopfAus: await knopf.isDisabled() });

  // A · vide au focus
  const a0 = await abdruck(); const tA = Date.now();
  await feld.click(); await feld.pressSequentially("7:30", { delay: 30 });
  await grund.click();                        // le blur de « Stunden (±) »
  await page.waitForTimeout(2500);
  const A = await zustand();
  const a1 = await abdruck(); const dauerA = Date.now() - tA;
  await page.waitForTimeout(dauerA);
  const a2 = await abdruck();

  // B · « 2 » au focus
  await feld.click(); await feld.fill("2"); await grund.click(); await page.waitForTimeout(800);
  const B0 = await zustand();
  const b0 = await abdruck(); const tB = Date.now();
  await feld.click(); await feld.press("End"); await feld.pressSequentially(":30", { delay: 30 });
  await grund.click();
  await page.waitForTimeout(2500);
  const B = await zustand();
  const b1 = await abdruck(); const dauerB = Date.now() - tB;
  await page.waitForTimeout(dauerB);
  const b2 = await abdruck();

  const azk = (await db.query("select value from public.app_state where key = 'state:azkkorrektur'")).rows
    .map((r) => (typeof r.value === "string" ? JSON.parse(r.value) : r.value)).flat().filter(Boolean);
  return { schalter: karte && karte.v, A, B0, B, tabellen: tabellen.length,
    geaendertA: diff(a0, a1), bruitA: diff(a1, a2), geaendertB: diff(b0, b1), bruitB: diff(b1, b2),
    azkZeilen: Array.isArray(azk) ? azk.length : null };
};
