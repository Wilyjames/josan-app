import fs from "node:fs";
import { bankStarten } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/bank.mjs"; import { weltUrsachen } from "/home/user/josan-app/scripts/zwilling-loest-1224/welt-ursachen.mjs";
const E = process.env, S = "/tmp/claude-0/s/419036702540/scratchpad", OUT = `${S}/dossier-bild`;
const bank = await bankStarten({ karte: S + "/karte-prod.tsv", dist: E.DIST, bauen: false, welt: weltUrsachen(), an: ["planspiel:fassung_1223", "planspiel:fassung_alle_profile_1223", "zwilling:loest_alles_1224", "zwilling:dossier_1225"] });
const s = await bank.sitzung({ drole: E.WER, breite: Number(E.BREITE || 1440), planspiel: false, skala: 2 }), p = s.page; await s.geh("/mein_zwilling"); await s.ruhig(9000);
for (const satz of E.SATZ.split(";")) {
  await p.evaluate(() => [...document.querySelectorAll('[data-geste="zn-alle-zeilen"]')].forEach((b) => b.offsetParent && b.click())); await p.waitForTimeout(800);
  const z = p.locator(".zn-zeile", { hasText: satz }).locator(".zn-zeile-text").first(); if (!(await z.count())) { console.log(satz, "FEHLT", (await p.locator(".zn-zeile-text strong").allInnerTexts()).join(" | ")); continue; } await z.evaluate((b) => b.click()); await p.waitForTimeout(3500);
  const b = p.locator("dialog.zn-blatt"), k = E.KNOPF ? b.locator(`[data-loesung="${E.KNOPF}"]`) : b.locator(".loes-ja").first(); console.log(satz, "→", await b.locator(".loes-haupt").first().innerText().then((x) => x.replace(/\n/g, " · "))); await k.click(); await p.waitForTimeout(6000);
  await b.screenshot({ path: `${OUT}/druck-${E.WER}-${satz.replace(/\W+/g, "_")}.png` }); console.log("   danach:", (await b.locator(".loes-ganz, .loes").first().innerText()).replace(/\n+/g, " · ").slice(0, 500));
  const r = b.locator('[data-loesen="zurueck"]').first(); if (await r.count()) { await r.click(); await p.waitForTimeout(5000); console.log("   zurück:", (await b.locator(".loes-ganz, .loes").first().innerText()).replace(/\n+/g, " · ").slice(0, 300)); }
  await p.keyboard.press("Escape"); await p.waitForTimeout(500); }
await s.zu(); await bank.zu(); process.exit(0);
