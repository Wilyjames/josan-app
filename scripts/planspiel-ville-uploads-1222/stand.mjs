// K4 · 22.12.2026 — « Beleg · Stand » (v2, concept 4.2) dans la gare de la ville, et les bâtiments vus par d'AUTRES profils que la direction. Données inventées.
// node scripts/planspiel-ville-uploads-1222/stand.mjs --karte <tsv> [--aus <dir>] [--dist <dir>] [--ohne] [--profile a,b]
import path from "node:path";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : d; }, OHNE = process.argv.includes("--ohne"), AUS = path.resolve(arg("aus", "/tmp/planspiel-abnahme/ville-uploads"));
const bank = await bankStarten({ karte: arg("karte"), an: OHNE ? [] : ["planspiel:ville_uploads_1222"], dist: arg("dist"), bauen: !arg("dist") }), aus = [];
if (!process.argv.includes("--nur-dossier")) await Promise.all([1440, 390].map(async (breite) => {
  const s = await bank.sitzung({ drole: "chefin", breite, skala: 2 }), z = { breite, klick: await s.klick("g4") }; aus.push(z);
  const e = await s.page.waitForSelector('[data-anker="v2.dossier.beleg"]', { timeout: 20000, state: "attached" }).catch(() => null); z.da = !!e;
  if (e) { await s.page.waitForFunction(() => { const x = document.querySelector('[data-anker="v2.dossier.beleg"]'); return x && !/werden gelesen/.test(x.innerText); }, null, { timeout: 20000 }).catch(() => {}); await e.scrollIntoViewIfNeeded(); await s.page.evaluate(() => document.querySelector('[data-anker="v2.dossier.beleg"]').scrollIntoView({ block: "start" })); await s.page.waitForTimeout(500);
    z.text = await s.page.evaluate(() => document.querySelector('[data-anker="v2.dossier.beleg"]').innerText.replace(/\s+/g, " ").slice(0, 1500)); z.breit = await s.page.evaluate(() => { const x = document.querySelector('[data-anker="v2.dossier.beleg"]'); return x.scrollWidth - x.clientWidth; }); await s.bild(path.join(AUS, `beleg-stand-${breite}.png`)); }
  await s.zu?.(); }));
// « Beleg · Stand » depuis le Dossier : le Zwilling de la ville, son bouton « Dossier », la partie « Ein Fall, zwei Baustellen »
await Promise.all([1440, 390].map(async (breite) => { const s = await bank.sitzung({ drole: "chefin", breite, skala: 2 }), z = { dossier: breite }; aus.push(z); s.page.setDefaultTimeout(90000); await s.page.emulateMedia({ reducedMotion: "reduce" });
  z.klick = await s.klick(arg("dossier", "zw.tuerme")); const k = await s.page.waitForSelector('[data-geste="planspiel-v2-dossier"]', { timeout: 60000 }).catch(() => null); z.knopf = !!k;
  if (!k) { z.ids = await s.page.evaluate(() => [...new Set([...document.querySelectorAll(".ps1215 [data-o]")].map((e) => e.dataset.o))].filter((i) => !/^(bau|bed|prof|g\d)/.test(i)).slice(0, 60)); await s.bild(path.join(AUS, `dossier-suche-${breite}.png`)); return; }
  await k.scrollIntoViewIfNeeded(); if (breite < 500) await k.tap(); else await k.click(); const e = await s.page.waitForSelector('[data-anker="v2.dossier.beleg"]', { timeout: 60000, state: "attached" }).catch(() => null); z.da = !!e; if (!e) { z.text = await s.page.evaluate(() => (document.querySelector(".pli") || document.body).innerText.replace(/\s+/g, " ").slice(0, 500)); await s.bild(path.join(AUS, `dossier-suche-${breite}.png`)); return; }
  await s.page.waitForFunction(() => !/werden gelesen/.test(document.querySelector('[data-anker="v2.dossier.beleg"]').innerText), null, { timeout: 60000 }).catch(() => {}); await s.page.evaluate(() => document.querySelector('[data-anker="v2.dossier.beleg"]').scrollIntoView({ block: "start" })); await s.page.waitForTimeout(500);
  z.text = await s.page.evaluate(() => document.querySelector('[data-anker="v2.dossier.beleg"]').innerText.replace(/\s+/g, " ").slice(0, 330)); z.zeilen = await s.page.$$eval('[data-anker="v2.dossier.beleg"] [data-beleg-stufe]', (l) => l.length); z.breit = await e.evaluate((x) => x.scrollWidth - x.clientWidth); await s.bild(path.join(AUS, `beleg-stand-dossier-${breite}.png`)); }));
for (const drole of arg("profile", "kraftstoff,material,verwaltung").split(",").filter(Boolean)) {
  const s = await bank.sitzung({ drole, breite: 1440 }); const z = { drole, griff: s.griff || null }; aus.push(z); if (s.griff) continue;
  z.klick = await s.klick(`bed.${drole}`); if (z.klick !== true) z.klick2 = await s.klick(`prof.${drole}`);
  z.da = await s.page.waitForSelector("[data-ville-uploads] .gb-plan", { timeout: 12000 }).then(() => true, () => false);
  z.text = await s.page.evaluate(() => { const e = document.querySelector("[data-ville-uploads]"); if (!e) return null; e.querySelectorAll("details").forEach((d) => { d.open = true; }); return [...e.querySelectorAll("h2,.gb-raum,.el-fuss")].map((x) => x.innerText.replace(/\s+/g, " ")).join(" | "); });
  z.http403 = s.http4.filter((x) => /^403/.test(x)).map((x) => x.slice(0, 60)); }
console.log(JSON.stringify(aus, null, 1)); await bank.zu(); process.exit(0);
