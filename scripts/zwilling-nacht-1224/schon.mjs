// ZWILLING-SMART-3 · 24.12.2026 — lot 2c, « Schon ausgefallen », dans l'app montée (monde inventé).
// La Krankmeldung du monde est accordée à l'écran des Anträge (la carte du lot 2 vient : on la ferme), puis on ATTEND que l'absence soit dans
// l'état, et on ouvre la Lage : la ligne dit « Schon ausgefallen … », « Ansehen » la liste, « Ersatzplan öffnen » rouvre la carte avec son plan.
//  KARTE=<cles.tsv> BANK_TMP=<dossier> AN=… node scripts/zwilling-nacht-1224/schon.mjs <dossier>
import fs from "node:fs";
import path from "node:path";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const [aus = "schon"] = process.argv.slice(2), z = {};
const bank = await bankStarten({ karte: process.env.KARTE, an: ["zwilling:nacht_probe_1224", "zwilling:schon_ausgefallen_1224", ...(process.env.AN || "").split(",").filter(Boolean)] });
const sag = (k, v) => { z[k] = v; fs.mkdirSync(aus, { recursive: true }); fs.writeFileSync(path.join(aus, "bericht.json"), JSON.stringify(z, null, 1)); };
const glatt = (t) => String(t || "").replace(/\s+/g, " ");
let erst = true;
for (const [breite, dunkel] of [[1440, false], [390, false], [1440, true], [390, true]]) {
  const name = `${breite}-${dunkel ? "dunkel" : "hell"}`, s = await bank.sitzung({ drole: process.env.DROLE || "einsatzleiter", breite, hoehe: 900, planspiel: false, skala: 2 });
  try {
    await s.geh("/plan"); await s.ruhig(15000, 900);
    if (erst) {   // une seule fois : l'absence est accordée, comme le fait le bureau
      erst = false; await s.geh("/antr"); await s.ruhig(15000, 900);
      const gen = s.page.locator("main").getByText("Krankmeldung (AU)").first().locator("xpath=ancestor::*[.//button[normalize-space()='Bestätigen']][1]").getByRole("button", { name: "Bestätigen", exact: true }).first();
      await gen.scrollIntoViewIfNeeded(); await gen.click(); await s.page.waitForTimeout(1500);
      const best = s.page.locator("[role=dialog] button, dialog[open] button").filter({ hasText: /Genehmigen|^Ja|Bestätigen/ }).first();
      if (await best.count()) { await best.click(); await s.page.waitForTimeout(400); }
      await s.ruhig(15000, 900);
      const blatt = s.page.locator('[data-anker="zwilling.ersatzplan-sofort"]').first();
      sag("karteNachGenehmigung", await blatt.waitFor({ timeout: 90000 }).then(async () => glatt(await blatt.innerText()).slice(0, 300), () => false));   // lot 2 : la carte vient encore, l'absence déjà enregistrée
      const sp = s.page.locator('[data-geste="ersatzplan-spaeter"]').first(); if (await sp.count()) await sp.click();
      await s.page.waitForTimeout(4000);
    }
    await s.geh("/lage"); await s.ruhig(15000, 900);
    if (dunkel) await s.page.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
    const zeile = s.page.locator('[data-anker="lage.ersatzplaene"]').first(); await zeile.waitFor({ timeout: 90000 });
    const da = await s.page.locator('[data-anker="lage.ersatzplaene-schon"]').first().waitFor({ timeout: 120000 }).then(() => true, () => false);
    await zeile.scrollIntoViewIfNeeded(); const o = { da, zu: glatt(await zeile.innerText()).slice(0, 500) }; await s.bild(path.join(aus, `${name}-schon-zu.png`));
    if (da) {
      await s.page.click('[data-geste="ersatzplaene-ansehen"]'); await s.page.waitForTimeout(300); await zeile.scrollIntoViewIfNeeded();
      o.liste = glatt(await s.page.locator('[data-anker="lage.ersatzplaene-schon-liste"]').first().innerText()); await s.bild(path.join(aus, `${name}-schon-offen.png`));
      const mark = s.schreiben.length; await s.page.locator('[data-geste="ersatzplan-oeffnen"]').first().click();
      const blatt = s.page.locator('[data-anker="zwilling.ersatzplan-sofort"]').first(); o.karte = await blatt.waitFor({ timeout: 90000 }).then(() => true, () => false);
      if (o.karte) { o.karteText = glatt(await blatt.innerText()).slice(0, 600); await s.bild(path.join(aus, `${name}-schon-karte.png`)); }
      o.geschrieben = s.schreiben.slice(mark).filter((x) => !/_lesen|kv_tabellen|app_state|verlauf_anhaengen/.test(x.pfad)).map((x) => x.pfad);
    }
    sag(name, o);
  } catch (e) { sag(`${name}-fehler`, String((e && e.message) || e).slice(0, 300)); }
  await s.zu();
}
await bank.zu(); process.exit(0);
