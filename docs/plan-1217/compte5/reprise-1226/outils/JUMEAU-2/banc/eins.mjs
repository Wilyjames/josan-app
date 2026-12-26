import fs from "node:fs";
import { bankStarten } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/bank.mjs"; import { weltUrsachen } from "/home/user/josan-app/scripts/zwilling-loest-1224/welt-ursachen.mjs";
const E = process.env, S = "/tmp/claude-0/s/419036702540/scratchpad", OUT = `${S}/sechs`; fs.mkdirSync(OUT, { recursive: true });
const bank = await bankStarten({ karte: S + "/karte-prod.tsv", dist: E.DIST, bauen: false, welt: weltUrsachen(), an: ["planspiel:fassung_1223", "planspiel:fassung_alle_profile_1223", "zwilling:loest_alles_1224", "zwilling:dossier_1225"] });
const W = [["unterkunft", "kein Haus gebucht|Bedarf", "bett"]];
for (const [wer, satz, art] of W) for (const breite of [1440, 390]) { try {
  const s = await bank.sitzung({ drole: wer, breite, planspiel: false, skala: 2 }), p = s.page; await s.geh("/mein_zwilling"); await s.ruhig(8000); await p.evaluate(() => [...document.querySelectorAll('[data-geste="zn-alle-zeilen"]')].forEach((b) => b.offsetParent && b.click())); await p.waitForTimeout(600);
  const z = p.locator(".zn-zeile", { hasText: new RegExp(satz) }).locator(".zn-zeile-text").first(); if (!(await z.count())) { console.log(wer, breite, "FEHLT:", (await p.locator(".zn-zeile-text strong").allInnerTexts()).join(" | ").slice(0, 300)); await s.zu(); continue; }
  await z.evaluate((b) => b.click()); await p.waitForTimeout(4000); const b = p.locator("dialog.zn-blatt"); await b.screenshot({ path: `${OUT}/${art}-${breite}.png` });
  const k = b.locator("[data-dossier]"); console.log(wer, breite, (await b.locator("strong").first().innerText()), "→", (await b.locator(".loes-haupt").first().innerText().catch(() => "KEINE")).replace(/\n/g, " · "), "| quer:", await p.evaluate(() => document.documentElement.scrollWidth - innerWidth));
  if (breite === 1440 && (await k.count())) { await k.first().click(); await p.waitForTimeout(9000); console.log("   Dossier:", (await p.evaluate(() => { const d = JSON.parse(sessionStorage.getItem("josan-dossier-1225") || "null"); return d ? [d.d.art, d.d.titel, d.d.dinge.length, d.d.loesungen.map((x) => (x.beste ? "★" : "") + x.knopf).join(" / "), JSON.stringify(d.d.frist)].join(" | ") : "KEINS"; }))); await p.screenshot({ path: `${OUT}/${art}-stadt.png` }); }
  await s.zu(); } catch (e) { console.log(wer, breite, "FEHLER", e.message.slice(0, 200)); } }
await bank.zu(); process.exit(0);
