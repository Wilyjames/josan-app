// Banc T2 lot 4 : Wochenplan, la question « Was löst eine Absage aus? » sous le statut d'une Schicht. Monde inventé.
import fs from "node:fs";
const { WURZEL, OUT, KARTE } = process.env;
const { bankStarten } = await import(WURZEL + "/scripts/planspiel-abnahme-1222/bank.mjs");
const bank = await bankStarten({ karte: KARTE, an: ["zwilling:folgen_vor_geste_1224"] });
const LINE = '[data-anker="zwilling.folgen"]', FRAGE = '[data-anker="zwilling.folgen.frage"]', bericht = [];
for (const [drole, breite, dunkel] of JSON.parse(process.env.LAEUFE)) {
  const s = await bank.sitzung({ drole, breite, dunkel, planspiel: false, skala: 2 }), name = `${breite}-${dunkel ? "dunkel" : "hell"}`;
  try {
    if (dunkel) await s.page.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
    await s.geh("/plan"); await s.ruhig(15000);
    const zahl = () => s.page.evaluate(() => Object.fromEntries(['.k2-day', '.st-sel', '[data-anker="wochenplan.karte"]', '[data-anker="zwilling.folgen.frage"]'].map((x) => [x, document.querySelectorAll(x).length])));
    console.error("[vor]", JSON.stringify(await zahl()));
    if (!(await zahl())['.k2-day']) { const k = s.page.locator('[data-anker="wochenplan.karte"]:visible'); if (await k.count()) { await k.first().scrollIntoViewIfNeeded(); await k.first().click({ timeout: 8000 }).catch(() => {}); } if (!(await zahl())['.k2-day']) await s.page.evaluate(() => { const e = document.querySelector('[data-anker="wochenplan.karte"]'); if (e) e.click(); }); await s.page.waitForTimeout(1200); console.error("[nach]", JSON.stringify(await zahl())); }
    const fragen = s.page.locator(FRAGE); await fragen.first().waitFor({ timeout: 25000 });
    const n = await fragen.count(), versuche = [], max = Math.min(n, Number(process.env.MAX || 6));
    const zeigen = async (sel) => { await s.page.evaluate((x) => { const e = document.querySelector(x); if (e) e.scrollIntoView({ block: "center" }); }, sel); await s.page.waitForTimeout(400); };
    await zeigen(FRAGE); await s.bild(`${OUT}/${name}-frage.png`);
    for (let i = 0; i < max; i++) {
      await s.page.locator(FRAGE).first().scrollIntoViewIfNeeded(); await s.page.locator(FRAGE).first().click(); const t0 = Date.now(); let art = null;
      while (Date.now() - t0 < 30000) { art = await s.page.evaluate((sel) => { const l = [...document.querySelectorAll(sel)].pop(); return l ? l.getAttribute("data-art") : null; }, LINE); if (art && art !== "rechnet") break; await s.page.waitForTimeout(300); }
      const text = await s.page.locator(LINE).last().innerText().catch(() => ""); versuche.push([i, art, text.replace(/\n/g, " / ").slice(0, 300)]);
      if (art === "folgen" || i === max - 1) {
        await zeigen(LINE); await s.bild(`${OUT}/${name}-zu.png`);
        if (art === "folgen") { await s.page.locator('[data-geste="folgen-ansehen"]').last().click(); await zeigen(LINE); await s.bild(`${OUT}/${name}-auf.png`); versuche.push(["auf", (await s.page.locator(LINE).last().innerText()).replace(/\n/g, " / ").slice(0, 900)]); }
        break;
      }
    }
    bericht.push({ name, n, versuche, konsole: s.konsole.slice(0, 6) });
  } catch (e) { bericht.push({ name, fehler: String((e && e.message) || e).slice(0, 400), konsole: s.konsole.slice(0, 6) }); await s.bild(`${OUT}/${name}-fehler.png`).catch(() => {}); }
  await s.zu();
}
fs.writeFileSync(`${OUT}/bericht.json`, JSON.stringify(bericht, null, 1));
await bank.zu(); process.exit(0);
