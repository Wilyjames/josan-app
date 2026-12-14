// Z1 · L7 (13.12.2026) — captures de la clé zwilling:grenzen_l7_1213 sur le banc local gf-l-lib (PGlite, DONNÉES INVENTÉES).
// Clés : les 1007 « an » de la prod (--keys, séparées par des virgules) + les clés de pose 2 nécessaires + la clé L7.
// Usage : node scripts/zero-pr-1111/l7-grenzen-captures.mjs --keys <fichier> --out <dossier>
import fs from "node:fs";
import path from "node:path";
import { banc, arg, warten } from "./gf-l-lib.mjs";

const KEYS = fs.readFileSync(arg("keys"), "utf8").split(/[,\n]/).map((s) => s.trim()).filter(Boolean);
const OUT = arg("out", "/tmp/l7-cap");
const EXTRA = ["zwilling:was_waere_ueberall_1213", "zwilling:q2_konzept_1213", "zwilling:messung_alles_1213", "zwilling:grenzen_l7_1213"];
const BREITEN = [[390, 844], [1440, 900], [2560, 1080]];
fs.mkdirSync(OUT, { recursive: true });

const B = await banc({ vorDemStart: async (db) => {
  const rf = Object.fromEntries([...KEYS, ...EXTRA].map((k) => [k, "an"]));
  await db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(rf)]);
} });
const bericht = [];
try {
  for (const [w, hgt] of BREITEN) {
    const S = await B.sitzung("master", { viewport: { width: w, height: hgt }, mobil: w < 600 });
    const fehler = []; S.page.on("console", (m) => { if (m.type() === "error") fehler.push(m.text().slice(0, 200)); });
    for (const v of ["notation", "verlauf", "speicher", "lohnmonat"]) {
      let da = await S.oeffnen(v);
      if (!da) da = await S.page.evaluate((v) => { const b = document.querySelector(`[data-view="${v}"]`); if (b) b.click(); return !!b; }, v);
      await S.ruhe(20000);
      const knopf = S.page.locator('[data-geste="was-waere-inline"]').first();
      const hatKnopf = await knopf.count() > 0;
      if (hatKnopf) { await knopf.scrollIntoViewIfNeeded().catch(() => {}); await knopf.click().catch(() => {}); await S.ruhe(8000); }
      const panel = S.page.locator(".zww, [data-anker*='was-waere'], [aria-label*='Was wäre']").first();
      if (await panel.count()) await panel.scrollIntoViewIfNeeded().catch(() => {});
      else { const bandEl = S.page.locator(".zmb, .zp-band, [data-anker*='zwilling.band']").first(); if (await bandEl.count()) await bandEl.scrollIntoViewIfNeeded().catch(() => {}); }
      await warten(300);
      const datei = path.join(OUT, `l7-${v}-${w}.png`);
      await S.page.screenshot({ path: datei });
      const ueberlauf = await S.page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
      const ohneStd = await S.page.locator("[data-ohne-stundenwert]").count();
      bericht.push({ view: v, breite: w, menu: da, wasWaereKnopf: hatKnopf, ohneStundenwert: ohneStd, ueberlauf, datei });
    }
    bericht.push({ breite: w, konsolenfehler: fehler });
    await S.ctx.close();
  }
} finally { await B.zu(); }
fs.writeFileSync(path.join(OUT, "bericht.json"), JSON.stringify(bericht, null, 1));
console.log(JSON.stringify(bericht, null, 1));
