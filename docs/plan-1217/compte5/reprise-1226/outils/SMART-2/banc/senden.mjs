// Banc T2 lot 7 : Wochenplan, la carte du meilleur plan porte les suites de « Plan senden ». Monde inventé.
import fs from "node:fs";
const { WURZEL, OUT, KARTE } = process.env;
const { bankStarten } = await import(WURZEL + "/scripts/planspiel-abnahme-1222/bank.mjs");
async function weltFertig(db) {   // le plan n'est pas encore parti : les marques d'envoi sont vidées (monde inventé)
  const r = await db.query("select key from public.app_state where key like 'state:wa%'"); console.error("[wa]", r.rows.map((x) => x.key).join(","));
  await db.query("update public.app_state set value = $1, version = version + 1 where key = 'state:wa'", [JSON.stringify({})]);
}
const bank = await bankStarten({ weltFertig, karte: KARTE, an: ["zwilling:folgen_vor_geste_1224", "planung:bester_plan_vor_senden_1224", "planspiel:fassung_geste_1223"] });
const CARD = '[data-anker="plan.bester-plan"]', LINE = `${CARD} [data-anker="zwilling.folgen"]`, bericht = [];
for (const [drole, breite, dunkel] of JSON.parse(process.env.LAEUFE)) {
  const s = await bank.sitzung({ drole, breite, dunkel, planspiel: false, skala: 2 }), name = `${breite}-${dunkel ? "dunkel" : "hell"}`;
  try {
    if (dunkel) await s.page.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
    await s.geh("/plan"); await s.ruhig(15000);
    await s.page.locator(CARD).first().waitFor({ state: "attached", timeout: 60000 });
    const zeigen = async () => { await s.page.evaluate((sel) => { const e = document.querySelector(sel); if (e) e.scrollIntoView({ block: "center" }); }, CARD); await s.page.waitForTimeout(500); };
    const zeigen2 = async () => { await s.page.evaluate((sel) => { const e = document.querySelector(sel); if (e) e.scrollIntoView({ block: "end" }); }, CARD); await s.page.waitForTimeout(500); };
    await (breite <= 414 ? zeigen2() : zeigen()); await s.bild(`${OUT}/${name}-zu.png`); await s.page.locator(CARD).first().screenshot({ path: `${OUT}/${name}-karte.png` }).catch(() => {});
    const info = await s.page.evaluate(([c, l]) => { const k = document.querySelector(c), z = document.querySelector(l), alt = [...document.querySelectorAll('[data-anker="zwilling.impakt"][data-geste="plan_senden"]')];
      return { art: k && k.getAttribute("data-art"), karte: k ? k.innerText.replace(/\n/g, " / ") : null, zeile: z ? z.innerText : null, karten: document.querySelectorAll(c).length, alt: alt.map((e) => getComputedStyle(e).display) }; }, [CARD, LINE]);
    const an = s.page.locator('[data-geste="bester-plan-ansehen"]').first();
    if (await an.count()) { await an.click(); await zeigen(); await s.bild(`${OUT}/${name}-auf.png`); info.auf = (await s.page.locator(CARD).first().innerText()).replace(/\n/g, " / ").slice(-700); }
    bericht.push({ name, ...info, konsole: s.konsole.slice(0, 4) });
  } catch (e) { bericht.push({ name, fehler: String((e && e.message) || e).slice(0, 400) }); await s.bild(`${OUT}/${name}-fehler.png`).catch(() => {}); }
  await s.zu();
}
fs.writeFileSync(`${OUT}/bericht.json`, JSON.stringify(bericht, null, 1));
await bank.zu(); process.exit(0);
