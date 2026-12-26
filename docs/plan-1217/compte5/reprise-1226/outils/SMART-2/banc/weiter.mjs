// Banc T2 lot 3 : Fuhrpark, un véhicule passe en Werkstatt ; la ligne du Zwilling au-dessus de « Fahrzeug speichern ». Monde inventé.
import fs from "node:fs";
const { WURZEL, OUT, KARTE } = process.env;
const { bankStarten } = await import(WURZEL + "/scripts/planspiel-abnahme-1222/bank.mjs");
const bank = await bankStarten({ karte: KARTE, an: ["zwilling:folgen_vor_geste_1224"] });
const LINE = '[data-anker="zwilling.folgen"]', bericht = [];
for (const [drole, breite, dunkel] of JSON.parse(process.env.LAEUFE)) {
  const s = await bank.sitzung({ drole, breite, dunkel, planspiel: false, skala: 2 }), name = `${breite}-${dunkel ? "dunkel" : "hell"}`;
  try {
    if (dunkel) await s.page.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
    await s.geh("/plan"); await s.ruhig(15000);                      // l'app dépose la semaine lue
    if (breite <= 414) { await s.page.locator("button", { hasText: "Mehr" }).last().click().catch(() => {}); await s.page.waitForTimeout(500); }
    await s.page.locator("nav").getByText("Fuhrpark", { exact: true }).first().click(); await s.page.waitForTimeout(600); await s.ruhig(15000);
    console.error("[ort]", await s.page.evaluate(() => location.pathname));
    const knoepfe = s.page.locator('[data-anker="fp.fahrzeug-bearbeiten"]'); await knoepfe.first().waitFor({ timeout: 25000 });
    const n = await knoepfe.count(), versuche = [];
    for (let i = 0; i < Math.min(n, Number(process.env.MAX || 8)); i++) {
      await knoepfe.nth(i).scrollIntoViewIfNeeded(); await knoepfe.nth(i).click(); await s.page.waitForTimeout(500);
      const feld = s.page.locator("label.lbl", { hasText: /^Status/ }).first(); await feld.scrollIntoViewIfNeeded();
      await feld.locator("button, [role=combobox]").first().click(); await s.page.waitForTimeout(300);
      await s.page.locator("[role=option]", { hasText: /Werkstatt/ }).first().click(); await s.page.waitForTimeout(200); const t0 = Date.now(); let art = null;
      while (Date.now() - t0 < 25000) { art = await s.page.evaluate((sel) => { const e = document.querySelector(sel); return e ? e.getAttribute("data-art") : null; }, LINE); if (art && art !== "rechnet") break; await s.page.waitForTimeout(300); }
      const text = await s.page.locator(LINE).first().innerText().catch(() => ""); versuche.push([i, art, text.replace(/\n/g, " / ").slice(0, 300)]);
      if (art === "folgen" || i === Math.min(n, Number(process.env.MAX || 8)) - 1) {
        const zeigen = async () => { await s.page.evaluate((sel) => { const e = document.querySelector(sel); if (e) e.scrollIntoView({ block: "center" }); }, LINE); await s.page.waitForTimeout(400); };
        await zeigen(); await s.bild(`${OUT}/${name}-zu.png`);
        const wk = s.page.locator('[data-geste="folgen-weitergeben"]').first();
        if (await wk.count()) { versuche.push(["knopf", await wk.innerText()]); const vor = await s.page.evaluate(() => document.body.innerText); await wk.click(); await s.page.waitForTimeout(1500);
          if ((await wk.innerText()) === "Geben" || /Geben$/.test(await wk.innerText())) { await zeigen(); await s.bild(`${OUT}/${name}-frist.png`); versuche.push(["frist", await s.page.locator('[data-anker="zwilling.folgen.frist"]').innerText()]); await s.page.locator('[data-anker="zwilling.folgen.frist"] input[type="date"]').first().fill("2026-12-28"); await s.page.waitForTimeout(300); await wk.click(); }
          const t1 = Date.now(); let txt = ""; const neuT = new Set();
          while (Date.now() - t1 < 15000) { txt = await wk.innerText().catch(() => ""); for (const z of (await s.page.evaluate(() => document.body.innerText)).split("\n")) if (z.trim() && !vor.includes(z.trim())) neuT.add(z.trim().slice(0, 200)); if (/Bei der/.test(txt) || (neuT.size && Date.now() - t1 > 3000)) break; await s.page.waitForTimeout(300); }
          const toast = await s.page.evaluate(() => [...document.querySelectorAll('[role="status"],[role="alert"],.toast,.toasts *')].map((e) => e.innerText).filter((t) => /Einsatzleitung|Aufgabe|Profil|nicht/.test(t || "")).slice(0, 3));
          versuche.push(["danach", txt, [...neuT]]); await zeigen(); await s.bild(`${OUT}/${name}-gegeben.png`); }
        if (art === "folgen") { await s.page.locator('[data-geste="folgen-ansehen"]').first().click(); await zeigen(); await s.bild(`${OUT}/${name}-auf.png`); versuche.push(["auf", (await s.page.locator(LINE).first().innerText()).replace(/\n/g, " / ").slice(0, 900)]); }
        break;
      }
      await s.page.getByRole("button", { name: "Abbrechen" }).first().click().catch(() => {}); await s.page.waitForTimeout(300);
    }
    bericht.push({ name, n, versuche, konsole: s.konsole.slice(0, 6) });
  } catch (e) { bericht.push({ name, fehler: String((e && e.message) || e).slice(0, 400), konsole: s.konsole.slice(0, 6) }); await s.bild(`${OUT}/${name}-fehler.png`).catch(() => {}); }
  await s.zu();
}
fs.writeFileSync(`${OUT}/bericht.json`, JSON.stringify(bericht, null, 1));
await bank.zu(); process.exit(0);
