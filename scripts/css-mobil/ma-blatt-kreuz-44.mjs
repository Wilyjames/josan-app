// ============================================================
//  08.11.2026 · MA-DESIGN-2b (jeton A 13:27Z, M20) — la croix « Schließen » des feuilles de 1b est une cible de 44 :
//  la feuille de Heute (une ligne du jour → Sheet, data-anker heute.panel) et le menu du kopf (MaKopfTor → la même
//  Sheet ; < 1024 px seulement, la coque le cache au-delà). La croix (.mx-ib0, 38 px visibles) porte la zone invisible --mx-ziel (::after, coque L531, par le générateur).
//  Au doigt : elementFromPoint aux 8 points du carré de ±21,5 px autour du centre (dans l'écran) doit tomber sur la croix,
//  puis un VRAI clic au coin (+21, +21) doit fermer la feuille. App réelle sur le serveur de dev LOCAL
//  (?dev=ma&welt=palette, MA-13, lun. 10:00) — jamais prod. 320 / 390 / 1440.
//  `--mutant` : la zone retirée (.mx-ib0::after{display:none}) — la sonde DOIT voir rouge.
//  Usage : node scripts/css-mobil/ma-blatt-kreuz-44.mjs [url] [sortie.json] [--mutant]
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const args = process.argv.slice(2); const MUTANT = args.includes("--mutant"); const pos = args.filter((a) => !a.startsWith("--"));
const BASIS = pos[0] || "http://localhost:5179"; const AUS = pos[1] || "ma-blatt-kreuz-44.json";
const G = [[320, 568], [390, 844], [1440, 900]];
const X = '.maapp [data-anker="heute.panel"] [data-anker="heute.panel.schliessen"]';

const punkte = (sel) => {
  const x = document.querySelector(sel); if (!x) return { fehlt: true };
  const r = x.getBoundingClientRect(); const cx = r.left + r.width / 2; const cy = r.top + r.height / 2; const d = 21.5;
  const R = [];
  for (const [dx, dy] of [[-d, -d], [0, -d], [d, -d], [-d, 0], [d, 0], [-d, d], [0, d], [d, d]]) {
    const px = cx + dx; const py = cy + dy;
    if (px < 0 || py < 0 || px >= innerWidth || py >= innerHeight) continue;   // hors de l'écran : aucun doigt n'y va
    const e = document.elementFromPoint(px, py);
    if (!e || !(e === x || x.contains(e))) R.push({ dx, dy, trifft: e ? (e.className || e.tagName).toString().slice(0, 40) : null });
  }
  return { gr: [Math.round(r.width), Math.round(r.height)], R };
};

const b = await chromium.launch(); const out = { mutant: MUTANT, tailles: {} }; let rot = 0;
for (const [w, h] of G) {
  const p = await b.newPage({ viewport: { width: w, height: h }, timezoneId: "Europe/Berlin" });
  await p.clock.setFixedTime(new Date("2026-11-09T10:00:00+01:00"));
  await p.goto(BASIS + "/?dev=ma&welt=palette&mid=ma-13"); await p.waitForSelector(".maapp", { timeout: 60000 }); await p.waitForTimeout(2500);
  if (MUTANT) await p.addStyleTag({ content: ".maapp .mx-ib0::after{display:none!important}" });
  const toast = p.locator(".nbell-ruf-x"); if (await toast.count()) await toast.first().click().catch(() => {});
  await p.locator(".maapp nav button, .maapp .mx-side button").filter({ hasText: "Heute" }).first().click();
  await p.waitForSelector('.maapp [data-anker="start.ma.woche"]', { timeout: 30000 }); await p.waitForTimeout(800);
  const t = { blaetter: [], befund: {} };
  const oeffner = {
    heute: p.locator('.maapp .mx-row[aria-haspopup="dialog"]').filter({ visible: true }).first(),
    menu: p.locator('.maapp [data-anker="ma-kopf-menu"]').filter({ visible: true }).first(),
  };
  for (const [name, o] of Object.entries(oeffner)) {
    // ≥ 1024 px la coque cache le bouton Menü (ma-app.js L1198 : .mx-top .mx-avb{display:none}) : pas de menu à sonder
    if (!(await o.count())) { if (name === "menu" && w >= 1024) t.befund[name] = { desktop: "kein Menü ≥ 1024 (coque L1198)" }; else { t.befund[name] = { fehlt: "öffner" }; rot++; } continue; }
    await o.scrollIntoViewIfNeeded(); await o.click(); await p.waitForSelector(X, { timeout: 10000 }); await p.waitForTimeout(500);
    const m = await p.evaluate(punkte, X);
    const box = await p.locator(X).boundingBox();
    await p.mouse.click(box.x + box.width / 2 + 21, box.y + box.height / 2 + 21); await p.waitForTimeout(600);
    m.zu = (await p.locator(X).count()) === 0;
    if (!m.zu) { m.R = m.R || []; m.R.push({ art: "nicht-zu" }); await p.keyboard.press("Escape").catch(() => {}); const x = p.locator(X); if (await x.count()) await x.click({ force: true }).catch(() => {}); await p.waitForTimeout(400); }
    t.befund[name] = m; t.blaetter.push(name); rot += m.fehlt ? 1 : m.R.length;
  }
  out.tailles[`${w}x${h}`] = t; await p.close();
}
await b.close(); out.rot = rot; writeFileSync(AUS, JSON.stringify(out, null, 1) + "\n");
