// K4 · 22.12.2026 — « Beleg · Stand » (v2, concept 4.2) dans la gare de la ville, et les bâtiments vus par d'AUTRES profils que la direction. Données inventées.
// node scripts/planspiel-ville-uploads-1222/stand.mjs --karte <tsv> [--aus <dir>] [--dist <dir>] [--ohne] [--profile a,b]
import path from "node:path";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : d; }, OHNE = process.argv.includes("--ohne"), AUS = path.resolve(arg("aus", "/tmp/planspiel-abnahme/ville-uploads"));
const bank = await bankStarten({ karte: arg("karte"), an: OHNE ? [] : ["planspiel:ville_uploads_1222"], dist: arg("dist"), bauen: !arg("dist") }), aus = [];
await Promise.all([1440, 390].map(async (breite) => {
  const s = await bank.sitzung({ drole: "chefin", breite, skala: 2 }), z = { breite, klick: await s.klick("g4") }; aus.push(z);
  const e = await s.page.waitForSelector('[data-anker="v2.dossier.beleg"]', { timeout: 20000, state: "attached" }).catch(() => null); z.da = !!e;
  if (e) { await s.page.waitForFunction(() => { const x = document.querySelector('[data-anker="v2.dossier.beleg"]'); return x && !/werden gelesen/.test(x.innerText); }, null, { timeout: 20000 }).catch(() => {}); await e.scrollIntoViewIfNeeded(); await s.page.evaluate(() => document.querySelector('[data-anker="v2.dossier.beleg"]').scrollIntoView({ block: "start" })); await s.page.waitForTimeout(500);
    z.text = await s.page.evaluate(() => document.querySelector('[data-anker="v2.dossier.beleg"]').innerText.replace(/\s+/g, " ").slice(0, 1500)); z.breit = await s.page.evaluate(() => { const x = document.querySelector('[data-anker="v2.dossier.beleg"]'); return x.scrollWidth - x.clientWidth; }); await s.bild(path.join(AUS, `beleg-stand-${breite}.png`)); }
  await s.zu?.(); }));
for (const drole of arg("profile", "kraftstoff,material,verwaltung").split(",").filter(Boolean)) {
  const s = await bank.sitzung({ drole, breite: 1440 }); const z = { drole, griff: s.griff || null }; aus.push(z); if (s.griff) continue;
  z.klick = await s.klick(`bed.${drole}`); if (z.klick !== true) z.klick2 = await s.klick(`prof.${drole}`);
  z.da = await s.page.waitForSelector("[data-ville-uploads] .gb-plan", { timeout: 12000 }).then(() => true, () => false);
  z.text = await s.page.evaluate(() => { const e = document.querySelector("[data-ville-uploads]"); if (!e) return null; e.querySelectorAll("details").forEach((d) => { d.open = true; }); return [...e.querySelectorAll("h2,.gb-raum,.el-fuss")].map((x) => x.innerText.replace(/\s+/g, " ")).join(" | "); });
  z.http403 = s.http4.filter((x) => /^403/.test(x)).map((x) => x.slice(0, 60)); }
console.log(JSON.stringify(aus, null, 1)); await bank.zu(); process.exit(0);
