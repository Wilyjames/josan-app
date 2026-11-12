// ============================================================
//  08.11.2026 · MA-DESIGN-2b (inventaire MA, A 10:09Z) — STUNDEN « Urlaub beantragen » OUVRE LE VRAI ANTRAG.
//  App réelle sur le serveur de dev LOCAL (?dev=ma&welt=palette, MA-13) — jamais prod. Onglet Stunden, le bouton
//  [data-anker=ma-stunden-urlaub] doit être actif ; un clic doit ouvrir AntragModal typ="urlaub" (App.jsx, .modal dont
//  l'en-tête dit « Urlaub »). Rien n'est envoyé : la sonde ferme sans valider. Tailles 390 et 1280.
//  Usage : node scripts/css-mobil/ma-stunden-urlaub.mjs [url] [sortie.json]
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const BASIS = process.argv[2] || "http://localhost:5179"; const AUS = process.argv[3] || "ma-stunden-urlaub.json";
const b = await chromium.launch(); const out = { tailles: {} }; let rot = 0;
for (const w of [390, 1280]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 }, timezoneId: "Europe/Berlin" });
  await p.clock.setFixedTime(new Date("2026-11-09T10:00:00+01:00"));
  await p.goto(BASIS + "/?dev=ma&welt=palette&mid=ma-13"); await p.waitForSelector(".maapp", { timeout: 60000 }); await p.waitForTimeout(2500);
  await p.locator(".maapp nav button, .maapp nav a, .maapp [role=tab], .maapp .mx-side button").filter({ hasText: "Stunden" }).first().click(); await p.waitForTimeout(2000);
  const k = p.locator('[data-anker="ma-stunden-urlaub"]');
  const da = await k.count(); const aktiv = da ? await k.isEnabled() : false;
  let modal = null;
  if (aktiv) { await k.scrollIntoViewIfNeeded(); await k.click(); await p.waitForTimeout(800);
    modal = await p.evaluate(() => { const m = document.querySelector(".modal"); return m ? ((m.querySelector(".modal-h") || m).textContent || "").trim().slice(0, 80) : null; }); }
  const ok = !!(da && aktiv && modal && /Urlaub/.test(modal)); if (!ok) rot++;
  out.tailles[String(w)] = { knopf: !!da, aktiv, modal, ok }; await p.close();
}
await b.close(); out.rot = rot; writeFileSync(AUS, JSON.stringify(out, null, 1) + "\n");
console.log(`ROUGE ${rot} · ` + Object.entries(out.tailles).map(([k, v]) => `${k}:${v.ok ? "ok" : "rot"} «${v.modal}»`).join(" "));
process.exit(rot ? 1 : 0);
