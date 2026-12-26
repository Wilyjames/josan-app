// Banc T2 lot 13 : « Material ausgeben », monde inventé. Un besoin du plan est posé (1 Rottenwarngerät jeudi à Musterstadt Gbf) ; le stock en a 1 au Lager.
import fs from "node:fs";
const { WURZEL, OUT, KARTE } = process.env;
const { bankStarten } = await import(WURZEL + "/scripts/planspiel-abnahme-1222/bank.mjs");
async function weltFertig(db) {
  const zeile = JSON.stringify([[3, "Rottenwarngerät (Übung)", "1", "", "", "pa-m3", "", "", "Stück"]]);
  const r = await db.query("update public.plan_bloecke set material = coalesce(material, '[]'::jsonb) || $1::jsonb where source_key = $2 returning material", [zeile, "plan:21.12-27.12.26:b0"]);
  console.error("[welt] besoin posé :", r.rows.length, JSON.stringify(r.rows[0] && r.rows[0].material).slice(0, 300));
}
const bank = await bankStarten({ karte: KARTE, an: ["zwilling:folgen_vor_geste_1224"], weltFertig });
const LINE = '[data-anker="zwilling.folgen"][data-geste="material_ausgabe"]', bericht = [];
for (const [drole, breite, dunkel] of JSON.parse(process.env.LAEUFE)) {
  const s = await bank.sitzung({ drole, breite, dunkel, planspiel: false, skala: 2 }), name = `${breite}-${dunkel ? "dunkel" : "hell"}`, schritte = [];
  try {
    await s.geh("/plan"); await s.ruhig(15000);
    await s.page.goto(new URL("/?mat=pa-m3", s.page.url()).href); await s.page.waitForTimeout(1500); await s.ruhig(20000);
    if (dunkel) await s.page.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
    const start = s.page.locator('[data-anker="material.ausgabe-starten"]').first(); await start.waitFor({ timeout: 30000 }); await start.click(); await s.page.waitForTimeout(400);
    const wahl = s.page.locator('[data-anker="material.ausgabe.baustelle"]').first(); schritte.push(["wahl", await wahl.evaluate((e) => e.tagName)]);
    if ((await wahl.evaluate((e) => e.tagName)) === "SELECT") await wahl.selectOption({ label: process.env.ZIEL || "Probeheim Strecke" });
    else { await wahl.click(); await s.page.waitForTimeout(300); await s.page.locator("[role=option]", { hasText: process.env.ZIEL || "Probeheim Strecke" }).first().click(); }
    await s.page.locator('[data-anker="material.ausgabe.menge"]').first().fill(process.env.MENGE || "1"); const t0 = Date.now(); let art = null;
    while (Date.now() - t0 < 30000) { art = await s.page.evaluate((sel) => { const e = document.querySelector(sel); return e ? e.getAttribute("data-art") : null; }, LINE); if (art) break; await s.page.waitForTimeout(300); }
    const zeigen = async () => { await s.page.evaluate((sel) => { const e = document.querySelector(sel); if (e) e.scrollIntoView({ block: "center" }); }, LINE); await s.page.waitForTimeout(400); };
    await zeigen(); await s.bild(`${OUT}/${name}-zu.png`);
    schritte.push(["zeile", art, Date.now() - t0, (await s.page.locator(LINE).first().innerText().catch(() => "")).replace(/\n/g, " / ")]);
    if (art === "folgen") { await s.page.locator(`${LINE} [data-geste="folgen-ansehen"]`).first().click(); await zeigen(); await s.bild(`${OUT}/${name}-auf.png`); schritte.push(["auf", (await s.page.locator(LINE).first().innerText()).replace(/\n/g, " / ").slice(0, 600)]); }
    bericht.push({ name, schritte, konsole: s.konsole.slice(0, 5) });
  } catch (e) { bericht.push({ name, schritte, fehler: String((e && e.message) || e).slice(0, 400) }); await s.bild(`${OUT}/${name}-fehler.png`).catch(() => {}); }
  await s.zu();
}
fs.writeFileSync(`${OUT}/bericht.json`, JSON.stringify(bericht, null, 1));
process.exit(0);
