// Banc T2 lot 9 : Wochenplan, l'heure d'une Schicht changée ; la ligne apparaît seulement s'il y a une suite. Monde inventé.
import fs from "node:fs";
const { WURZEL, OUT, KARTE } = process.env;
const { bankStarten } = await import(WURZEL + "/scripts/planspiel-abnahme-1222/bank.mjs");
const bank = await bankStarten({ karte: KARTE, an: ["zwilling:folgen_vor_geste_1224"] });
const LINE = '[data-anker="zwilling.folgen"][data-geste="schicht_zeit"]', FELD = '[data-anker="kasten-uhrzeit"]', bericht = [];
for (const [drole, breite, dunkel] of JSON.parse(process.env.LAEUFE)) {
  const s = await bank.sitzung({ drole, breite, dunkel, planspiel: false, skala: 2 }), name = `${breite}-${dunkel ? "dunkel" : "hell"}`;
  try {
    if (dunkel) await s.page.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
    await s.geh("/plan"); await s.ruhig(15000);
    const karten = s.page.locator('[data-anker="wochenplan.karte"]'), n = await karten.count(), versuche = [], neu = process.env.NEU || "22:00-06:00";
    const ab = Number(process.env.AB || 0), max = Math.min(n, ab + Number(process.env.MAX || 6)); let fertig = false;
    for (let i = ab; i < max && !fertig; i++) {
      await s.page.evaluate((k) => { const e = document.querySelectorAll('[data-anker="wochenplan.karte"]')[k]; if (e) e.click(); }, i); await s.page.waitForTimeout(1200);
      const f = s.page.locator(FELD).first(); if (!(await f.count())) { versuche.push([i, "kein Feld"]); continue; }
      const alt = await f.inputValue().catch(() => ""), titel = await s.page.evaluate((k) => (document.querySelectorAll('[data-anker="wochenplan.karte"]')[k] || {}).innerText || "", i);
      if (await f.isDisabled().catch(() => true)) { versuche.push([i, "gesperrt", alt]); continue; }
      await f.scrollIntoViewIfNeeded(); await f.fill(neu); await f.blur(); const t0 = Date.now(); let da = 0;
      while (Date.now() - t0 < 14000) { da = await s.page.locator(LINE).count(); if (da) break; await s.page.waitForTimeout(400); }
      const text = da ? (await s.page.locator(LINE).first().innerText()).replace(/\n/g, " / ") : "";
      versuche.push([i, titel.replace(/\n/g, " ").slice(0, 60), alt, da ? text.slice(0, 400) : "keine Zeile"]);
      if (da) {
        const zeigen = async () => { await s.page.evaluate((sel) => { const e = document.querySelector(sel); if (e) e.scrollIntoView({ block: "center" }); }, LINE); await s.page.waitForTimeout(400); };
        if (breite <= 414) { await s.page.evaluate(() => history.back()); await s.page.waitForTimeout(1200); }
        versuche.push(["lage", await s.page.evaluate((sel) => { const r = (e) => { if (!e) return null; const b = e.getBoundingClientRect(), c = getComputedStyle(e); return [Math.round(b.top), Math.round(b.bottom), Math.round(b.height), c.display, c.visibility, c.zIndex, c.position]; }; const band = document.querySelector('[data-anker="plan-wirkung"]'), z = document.querySelector(sel), k = z && z.querySelector('[data-geste="folgen-ansehen"]'); const o = k ? document.elementFromPoint(k.getBoundingClientRect().left + 5, k.getBoundingClientRect().top + 5) : null; return { vh: innerHeight, band: r(band), zeile: r(z), knopf: r(k), darueber: o ? (o.className || o.tagName).toString().slice(0, 80) : null, offen: band && band.hasAttribute("data-offen") }; }, LINE)]);
        await s.page.waitForTimeout(400); await s.bild(`${OUT}/${name}-zu.png`);
        await s.page.locator(`${LINE} [data-geste="folgen-ansehen"]`).first().click({ timeout: 5000 }).catch((e) => versuche.push(["ansehen", String(e.message).slice(0, 80)])); await s.page.waitForTimeout(500); await s.bild(`${OUT}/${name}-auf.png`);
        await s.page.locator('[data-anker="plan-wirkung"]').first().screenshot({ path: `${OUT}/${name}-band.png` }).catch(() => {});
        versuche.push(["imBand", await s.page.locator('[data-anker="plan-wirkung"] [data-anker="zwilling.folgen"]').count(), await s.page.locator('[data-anker="zwilling.folgen"][data-geste="schicht_zeit"]').count()]);
        await s.page.locator('[data-anker="plan-wirkung.rueckgaengig"]').first().click({ timeout: 5000 }).catch(async () => { await s.page.evaluate(() => { const b = document.querySelector('[data-anker="plan-wirkung.rueckgaengig"]'); if (b) b.click(); }); }); await s.page.waitForTimeout(1500);
        versuche.push(["zurueck", await s.page.locator(FELD).first().inputValue().catch(() => "?"), await s.page.locator(LINE).count()]);
        fertig = true;
      } else { await f.fill(alt); await f.blur(); await s.page.waitForTimeout(600); }
    }
    bericht.push({ name, n, versuche, konsole: s.konsole.slice(0, 4) });
  } catch (e) { bericht.push({ name, fehler: String((e && e.message) || e).slice(0, 400) }); await s.bild(`${OUT}/${name}-fehler.png`).catch(() => {}); }
  await s.zu();
}
fs.writeFileSync(`${OUT}/bericht.json`, JSON.stringify(bericht, null, 1));
await bank.zu(); process.exit(0);
