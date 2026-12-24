// ZWILLING-SMART-3 · 24.12.2026 — DE BOUT EN BOUT : la Krankmeldung du monde inventé est accordée à l'écran des Anträge, la carte « Ersatzplan » vient seule,
// « Übernehmen » ouvre la feuille de l'app, « Ja » exécute, « Rückgängig » défait. Compte ce qui part avant le Ja.
//  KARTE=<cles.tsv> BANK_TMP=<dossier> DIST=<dist> AN=… node scripts/zwilling-nacht-1224/ja.mjs <dossier> [schritt]
import fs from "node:fs";
import path from "node:path";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const [aus = "ja", bis = "alles"] = process.argv.slice(2), z = {};
const bank = await bankStarten({ karte: process.env.KARTE, an: ["zwilling:nacht_probe_1224", ...(process.env.AN || "").split(",").filter(Boolean)], ...(process.env.DIST ? { dist: process.env.DIST } : {}) });
const s = await bank.sitzung({ drole: process.env.DROLE || "einsatzleiter", breite: 1440, hoehe: 900, planspiel: false, skala: 1 });
const sag = (k, v) => { z[k] = v; fs.mkdirSync(aus, { recursive: true }); fs.writeFileSync(path.join(aus, "bericht.json"), JSON.stringify(z, null, 1)); };
const knoepfe = () => s.page.evaluate(() => [...document.querySelectorAll("main button, [role=dialog] button, dialog[open] button")].filter((b) => b.getBoundingClientRect().width > 0).map((b) => (b.innerText || b.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim()).filter(Boolean).slice(0, 80));
try {
  await s.geh("/plan"); await s.ruhig(15000, 900);
  await s.geh("/antr"); await s.ruhig(15000, 900);
  sag("antr", { ort: await s.page.evaluate(() => location.pathname), knoepfe: await knoepfe(), text: (await s.page.locator("main").first().innerText()).replace(/\s+/g, " ").slice(0, 1500) });
  await s.bild(path.join(aus, "1-antraege.png"));
  if (bis === "schauen") throw new Error("nur schauen");
  const mark = s.schreiben.length;
  const karte = s.page.locator("main").getByText("Krank (Übung)").first();
  await karte.scrollIntoViewIfNeeded().catch(() => {});
  const gen = s.page.locator("main").getByText("Krankmeldung (AU)").first().locator("xpath=ancestor::*[.//button[normalize-space()='Bestätigen']][1]").getByRole("button", { name: "Bestätigen", exact: true }).first(); await gen.scrollIntoViewIfNeeded(); await gen.click(); await s.page.waitForTimeout(600);
  await s.page.waitForTimeout(1500); sag("nachKlick", { alle: await s.page.evaluate(() => [...document.querySelectorAll("button")].filter((b) => b.getBoundingClientRect().width > 0 && !b.closest("nav, main")).map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean).slice(0, 30)), offen: (await s.page.locator("main").innerText()).replace(/\s+/g, " ").match(/OFFEN \(\d+\)/g) }); await s.bild(path.join(aus, "2-genehmigen.png"));
  const best = s.page.locator('[role=dialog] button, dialog[open] button').filter({ hasText: /Genehmigen|^Ja|Bestätigen/ }).first();
  if (await best.count()) { await best.click(); await s.page.waitForTimeout(400); }
  await s.ruhig(15000, 900);
  const blatt = s.page.locator('[data-anker="zwilling.ersatzplan-sofort"]').first();
  sag("karte", await blatt.waitFor({ timeout: 90000 }).then(() => true, () => false));
  if (z.karte) { sag("karteText", (await blatt.innerText()).replace(/\s+/g, " ")); await s.bild(path.join(aus, "3-ersatzplan.png")); }
  sag("vorJa", s.schreiben.slice(mark).map((x) => x.pfad.replace("/rest/v1/", "") + (/msgs|notif/.test(x.body) ? " [" + (/"key":"([^"]+)"/.exec(x.body) || /p_key":"([^"]+)"/.exec(x.body) || ["", "?"])[1] + "]" : "")));
  if (z.karte && bis !== "karte") {
    const m2 = s.schreiben.length;
    await s.page.locator('[data-geste="ersatzplan-uebernehmen"]').click();
    const dlg = s.page.locator("dialog[open]").first(); sag("blatt", await dlg.waitFor({ timeout: 30000 }).then(() => true, () => false));
    if (z.blatt) { await s.ruhig(8000, 600); sag("blattText", (await dlg.innerText()).replace(/\s+/g, " ").slice(0, 1500)); await s.bild(path.join(aus, "4-blatt.png"));
      sag("zwischenUebernehmenUndJa", s.schreiben.slice(m2).map((x) => x.pfad.replace("/rest/v1/", "")));
      for (let i = 0; i < 4; i++) { const w = dlg.getByRole("button", { name: "Weglassen", exact: true }); if ((await w.count()) < 2) break; await w.last().click(); await s.page.waitForTimeout(200); }   // seul le premier pas (Ersatz) part : « Plan senden » ne se défait pas
      sag("vorJaText", (await dlg.innerText()).replace(/\s+/g, " ").slice(0, 900)); const m3 = s.schreiben.length, ja = dlg.getByRole("button", { name: /^Ja/ }).first();
      if (await ja.count()) { await ja.click(); await s.page.waitForTimeout(1500); await s.ruhig(20000, 900); sag("nachJaText", (await dlg.innerText().catch(() => "")).replace(/\s+/g, " ").slice(0, 1200)); await s.bild(path.join(aus, "5-nach-ja.png"));
        sag("nachJa", s.schreiben.slice(m3).map((x) => x.pfad.replace("/rest/v1/", "")));
        const rk = s.page.getByRole("button", { name: /Rückgängig/ }).first();
        if (await rk.count()) { const m4 = s.schreiben.length; await rk.click(); await s.page.waitForTimeout(1500); await s.ruhig(20000, 900); sag("nachRueckText", (await s.page.locator("dialog[open]").first().innerText().catch(() => "")).replace(/\s+/g, " ").slice(0, 800)); await s.bild(path.join(aus, "6-rueckgaengig.png")); sag("nachRueck", s.schreiben.slice(m4).map((x) => x.pfad.replace("/rest/v1/", ""))); }
      }
    }
  }
} catch (e) { sag("fehler", String((e && e.message) || e).slice(0, 400)); await s.bild(path.join(aus, "fehler.png")).catch(() => {}); }
sag("konsole", s.konsole.slice(0, 8));
await s.zu(); await bank.zu(); process.exit(0);
