// Z0 · 24.12.2026 — « Welche Kosten fehlen? » in der Lage der Geschäftsführung : die Zeile, aufgeklappt, und Bilder (1440 und 390, hell und dunkel). Erfundene Welt, nichts wird geschrieben.
//  KARTE=<cles.tsv> BANK_TMP=<dossier> [DIST=…] node scripts/z0-kosten-lage.mjs <sortie.json> <bild-dossier> [profil,…]
import fs from "node:fs";
import { bankStarten } from "./planspiel-abnahme-1222/bank.mjs";
const [aus, bilder, profile = "chefin,einsatzleiter"] = process.argv.slice(2), bank = await bankStarten({ karte: process.env.KARTE, dist: process.env.DIST, an: ["statistik:kosten_fehlen_1224", ...(process.env.AN || "").split(",").filter(Boolean)] }), z = [];
const lesen = (s) => s.page.evaluate(() => { const t = (n) => (n ? (n.innerText || "").replace(/\s+/g, " ").trim() : null), k = document.querySelector('[data-anker="lage.kosten-fehlen"]'); return { zeile: t(k), knoepfe: k ? k.querySelectorAll("button").length : 0, quer: document.documentElement.scrollWidth > window.innerWidth }; });
for (const drole of profile.split(",")) {
  const e = { p: drole };
  for (const [breite, dunkel] of drole === "chefin" ? [[1440, false], [1440, true], [390, false], [390, true]] : [[1440, false]]) {
    let s; const name = `${breite}${dunkel ? "-dunkel" : ""}`;
    try {
      s = await bank.sitzung({ drole, breite, hoehe: breite === 390 ? 844 : 1000, dunkel, planspiel: false }); await s.geh("/lage"); await s.ruhig(25000, 1500);
      if (dunkel) { await s.page.evaluate(() => { document.documentElement.dataset.theme = "dark"; }); await s.page.waitForTimeout(600); }
      const k = s.page.locator('[data-anker="lage.kosten-fehlen"]'); try { await k.waitFor({ timeout: 30000 }); } catch { /* nichts fehlt, oder ein anderes Profil */ }
      e[name] = await lesen(s);
      if (await k.count()) {
        await k.scrollIntoViewIfNeeded(); await s.page.evaluate(() => window.scrollBy(0, -120)); await s.page.waitForTimeout(300); await s.page.screenshot({ path: `${bilder}/kosten-lage-${name}-zu.png` });
        await k.locator('[data-geste="kosten-fehlen-ansehen"]').click(); await s.page.waitForTimeout(500); e[`${name}-auf`] = await lesen(s); await s.page.screenshot({ path: `${bilder}/kosten-lage-${name}-auf.png` });
        if (name === "1440") { const b = k.locator('[data-geste="kosten-fehlen-oeffnen"]').first(); if (await b.count()) { await b.click(); await s.page.waitForTimeout(2500); e.nachKlick = await s.page.evaluate(() => location.pathname + location.hash + " | " + ([...document.querySelectorAll("[data-anker*=kosten], [id*=kosten]")].map((n) => `${n.dataset.anker || n.id}@${Math.round(n.getBoundingClientRect().top)}`).slice(0, 8).join(" "))); await s.page.screenshot({ path: `${bilder}/nach-klick.png` }); } }
      }
    } catch (x) { e[name] = { fehler: String(x && x.message).slice(0, 200) }; }
    try { if (s) await s.zu(); } catch { /* fermé */ }
  }
  z.push(e); fs.writeFileSync(aus, JSON.stringify(z, null, 1));
}
await bank.zu?.(); process.exit(0);
