// ============================================================
//  09.11.2026 · MA-DESIGN-2c (A 00:35Z, audit de parité) — « Deine Lage » (horizons Heute / 7 / 30 Tage, dimensions)
//  revient dans Heute palette (MaLage.jsx), carte repliée. MA-13 (réel) et MA-2 (vide), 412 et 1440, clair et sombre :
//  la carte est là, repliée, s'ouvre au clic, montre trois horizons ; rien ne déborde de la page.
//  Serveur de dev LOCAL — jamais staging ni prod.
//  Usage : node scripts/css-mobil/ma-heute-lage.mjs [url] [sortie.json] [--mutant]
//   --mutant : MaHeuteTor servi sans la carte (prop lageKarte renommée dans le module compilé, Heute d'avant) → rouge.
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const pos = process.argv.slice(2).filter((a) => !a.startsWith("--")); const MUTANT = process.argv.includes("--mutant");
const BASIS = pos[0] || "http://localhost:5173"; const AUS = pos[1] || "ma-heute-lage.json";
const b = await chromium.launch(); const out = { mutant: MUTANT, faelle: {} }; let rot = 0;
for (const mid of ["ma-13", "ma-2"]) for (const w of [412, 1440]) for (const thema of ["hell", "dunkel"]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 }, timezoneId: "Europe/Berlin" });
  if (MUTANT) await p.route(/\/src\/modules\/ma-design\/MaHeuteTor\.jsx/, async (r) => { const res = await r.fetch(); const t = await res.text();
    await r.fulfill({ response: res, body: t.replace(/lageKarte:/g, "lageKarteWeg:") }); });
  await p.clock.setFixedTime(new Date("2026-11-09T07:30:00+01:00"));
  await p.goto(BASIS + "/ma/plan?dev=ma&welt=palette&mid=" + mid); await p.waitForSelector('[data-anker="ma-tabbar"]', { timeout: 120000 }); await p.waitForTimeout(2500);
  if (thema === "dunkel") await p.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  await p.locator('[data-anker="ma-tab-heute"]').first().click(); await p.waitForSelector('[data-anker="ma-heute"]', { timeout: 30000 }); await p.waitForTimeout(2000);
  const k = p.locator('[data-anker="ma-heute"] [data-anker="start.ma.mehr"]'); const da = await k.count();
  let r = { karte: false };
  if (da) {
    const zu = await k.evaluate((e) => !e.open); await k.locator("summary").click(); await p.waitForTimeout(400);
    r = await k.evaluate((e, zu) => { const q = e.getBoundingClientRect(); const s = document.querySelector('[data-anker="ma-heute"]').getBoundingClientRect();
      return { karte: true, palette: e.classList.contains("mx-card"), zuErst: zu, offen: e.open, horizonte: e.querySelectorAll('[data-anker="lage-ma-horizont"]').length,
        drin: q.left >= s.left - 0.5 && q.right <= s.right + 0.5, gekappt: e.scrollWidth > e.clientWidth + 1 }; }, zu);
  }
  const fehler = [];
  if (!r.karte) fehler.push("« Deine Lage » absente de Heute");
  else { if (!r.palette) fehler.push("sans habit palette"); if (!r.zuErst) fehler.push("pas repliée d'abord"); if (!r.offen) fehler.push("ne s'ouvre pas");
    if (r.horizonte !== 3) fehler.push(`horizons ${r.horizonte}`); if (!r.drin || r.gekappt) fehler.push("hors page ou coupée"); }
  out.faelle[`${mid}-${w}-${thema}`] = { ...r, fehler }; rot += fehler.length; await p.close();
}
await b.close(); out.rot = rot;
writeFileSync(AUS, JSON.stringify(out, null, 1) + "\n"); console.log(JSON.stringify({ mutant: MUTANT, rot, a: out.faelle["ma-13-412-hell"] })); process.exit(0);
