// ============================================================
//  08.11.2026 · MA-DESIGN-2b (C.rel-css N112, BLOQUANT sécurité) — Plan, feuille « Notfall » : le bouton « 112 » et la
//  croix « Schließen » (.mx-x) des feuilles de 2b répondent au DOIGT RÉEL, à 9 points sur 9.
//  Geste réel : page.touchscreen.tap (contexte tactile) au téléphone, page.mouse.click au bureau ; un écouteur en
//  capture note la cible du clic et l'arrête (ni navigation tel:, ni fermeture de la feuille entre deux points). Points : grille 3 × 3 — « 112 » : x à gauche/milieu/
//  droite (± 10 du bord), y au centre et à ± 20 ; croix : centre et ± 20 en x et en y (zone --mx-ziel de 44).
//  Croix vérifiée sur la feuille Notfall ET sur la feuille de la Schicht (BlattKopf).
//  App réelle sur le serveur de dev LOCAL (?dev=ma&welt=palette, MA-13, KW 46, lun. 10:00) — jamais prod.
//  `--mutant` : remet « 112 » en flex:1 (écrasé) et ôte la zone de la croix — la sonde DOIT voir rouge.
//  Usage : node scripts/css-mobil/ma-plan-notfall-112.mjs [url] [sortie.json] [--mutant]
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const args = process.argv.slice(2); const MUTANT = args.includes("--mutant"); const pos = args.filter((a) => !a.startsWith("--"));
const BASIS = pos[0] || "http://localhost:5179"; const AUS = pos[1] || "ma-plan-notfall-112.json";
const G = [[320, 568, true], [390, 844, true], [1440, 900, false]];
const MUT = ".maapp .mx-q-blatt .mx-sh-b > .mx-btn{flex:1 1 0%!important;min-height:0!important}.maapp .mx-q-blatt .mx-sh-h .mx-x::after{display:none!important}"
  + ".maapp .mx-sh-b > .mx-btn::after{display:none!important}";

const b = await chromium.launch(); const out = { mutant: MUTANT, tailles: {} }; let rot = 0;
for (const [w, h, touch] of G) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch, timezoneId: "Europe/Berlin" });
  const p = await ctx.newPage();
  await p.clock.setFixedTime(new Date("2026-11-09T10:00:00+01:00"));
  await p.goto(BASIS + "/?dev=ma&welt=palette&mid=ma-13"); await p.waitForSelector(".maapp", { timeout: 60000 }); await p.waitForTimeout(2500);
  await p.addStyleTag({ content: "*{scroll-behavior:auto!important;transition:none!important}" + (MUTANT ? MUT : "") });
  for (const x of await p.locator(".nbell-ruf-x").all()) await x.click().catch(() => {});
  await p.evaluate(() => { window.__ziel = []; window.__frei = true; document.addEventListener("click", (ev) => { if (window.__frei) return; window.__ziel.push(ev.target); ev.preventDefault(); ev.stopPropagation(); }, true); });
  await p.locator(".maapp nav button, .maapp .mx-side button").filter({ hasText: "Plan" }).first().click(); await p.waitForTimeout(1500);
  await p.evaluate(() => { window.__frei = false; });
  const tippe = async (x, y) => { if (touch) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y); await p.waitForTimeout(60); };
  const pruefe = async (sel, punkte) => {
    const r = await p.locator(sel).first().boundingBox(); if (!r) return [{ art: "fehlt", sel }];
    await p.evaluate((s) => { window.__el = document.querySelector(s); }, sel);
    const F = []; let ok = 0;
    for (const [dx, dy] of punkte(r)) {
      await p.evaluate(() => { window.__ziel = []; });
      await tippe(r.x + dx, r.y + dy);
      const t = await p.evaluate(() => { const z = window.__ziel[0]; const e = window.__el; return !!(z && e && (z === e || e.contains(z))); });
      if (t) ok++; else F.push([Math.round(dx - r.width / 2), Math.round(dy - r.height / 2)]);
    }
    return ok === 9 ? [] : [{ art: "daneben", sel, ok, von: 9, gr: [Math.round(r.width), Math.round(r.height)], punkte: F }];
  };
  const kreuz = (r) => { const cx = r.width / 2, cy = r.height / 2; return [-20, 0, 20].flatMap((ex) => [-20, 0, 20].map((ey) => [cx + ex, cy + ey])); };
  const knopf = (r) => { const cy = r.height / 2; return [10, r.width / 2, r.width - 10].flatMap((x) => [-20, 0, 20].map((ey) => [x, cy + ey])); };
  const R = [];
  // feuille Notfall (pied du Plan)
  const oeffne = async (sel, text) => { await p.evaluate(() => { window.__frei = true; }); const l = p.locator(sel); await (text ? l.filter({ hasText: text }) : l).first().evaluate((e) => e.click()); await p.evaluate(() => { window.__frei = false; }); await p.waitForTimeout(700); };
  await oeffne(".maapp .mx-pl-foot button", "Notfall");
  R.push(...await pruefe('.mx-q-blatt.on [data-anker="mitarbeiter-notfall"] a[href="tel:112"]', knopf));
  R.push(...await pruefe(".mx-q-blatt.on .mx-sh-h .mx-x", kreuz));
  await p.keyboard.press("Escape"); await p.waitForTimeout(500);
  // feuille de la Schicht (au téléphone : clic sur la carte ; au bureau le panneau est en place, pas de feuille)
  if (touch) {
    await oeffne('[data-anker="ma-plan-karte"]');
    R.push(...await pruefe(".mx-q-blatt.on .mx-sh-h .mx-x", kreuz));
  }
  out.tailles[`${w}x${h}`] = R; rot += R.length; await ctx.close();
}
await b.close(); out.rot = rot; writeFileSync(AUS, JSON.stringify(out, null, 1) + "\n");
console.log(`${MUTANT ? "MUTANT " : ""}ROUGE ${rot} · ` + Object.entries(out.tailles).map(([k, v]) => `${k}:${v.length}`).join(" "));
process.exit(MUTANT ? (rot > 0 ? 0 : 1) : (rot ? 1 : 0));
