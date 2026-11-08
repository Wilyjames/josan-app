// EXT-11 · 28.10.2026 — les trois défauts, à l'écran réel (390 × 844 tactile),
// avant et après :  node scripts/ext11/befunde-captures.mjs <phase> [--base …]
// ① modale Urlaub (bord droit des champs), ② toast d'erreur (Senden à vide,
// Passwort speichern à vide), ③ pad du LN (Unterschrift speichern visible ?).
import { mkdirSync } from "node:fs";
import { dirname, resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";
import { telefon, maOeffnen, warte } from "./lib.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const PHASE = process.argv[2] && !process.argv[2].startsWith("--") ? process.argv[2] : "apres";
const BASE = arg("--base", "http://localhost:5311");
const OUT = resolve(ICI, "../../docs/AUTOPILOT/EXT-11", PHASE);
mkdirSync(OUT, { recursive: true });

const { browser, ctx, abgefangen } = await telefon();
try {
  // ① + ② : la modale Urlaub, puis « Senden » à vide
  let page = await maOeffnen(ctx, BASE);
  await page.tap('[data-anker="ma-tab-antr"]'); await warte(800);
  await page.tap('[data-anker="ma-antrag-urlaub"]'); await warte(1000);
  const rand = await page.evaluate(() => { const m = [...document.querySelectorAll(".modal")].find((e) => e.getClientRects().length); const R = m.getBoundingClientRect();
    return { modal: Math.round(R.right), max: Math.round(Math.max(...[...m.children].map((c) => c.getBoundingClientRect().right))) }; });
  console.log(`① Urlaub-Modale: rechter Rand ${rand.modal}, breitestes Kind ${rand.max}`);
  await page.locator(".modal .m-actions button", { hasText: "Senden" }).tap(); await warte(700);
  const t1 = await page.evaluate(() => { const t = document.querySelector(".toast"); const a = document.querySelector(".modal .m-actions");
    if (!t) return null; const r = t.getBoundingClientRect(), q = a && a.getBoundingClientRect();
    return { text: t.textContent.slice(0, 60), top: Math.round(r.top), bottom: Math.round(r.bottom), deckt: !!q && r.bottom > q.top && r.top < q.bottom }; });
  console.log("② Senden leer (Toast):", JSON.stringify(t1));
  const f = await page.evaluate(() => { const e = document.querySelector('.modal [role="alert"]'); const a = document.querySelector(".modal>.m-actions"); if (!e) return null;
    const r = e.getBoundingClientRect(), q = a.getBoundingClientRect(); return { text: e.textContent.trim().slice(0, 40), top: Math.round(r.top), bottom: Math.round(r.bottom), knopfreihe: Math.round(q.top), verdeckt: r.bottom > q.top + 0.5 }; });
  console.log("④ Senden leer (Meldung in der Modale):", JSON.stringify(f));
  await page.screenshot({ path: join(OUT, "befund-1-2-urlaub-senden.png") });
  await page.close();
  // ② : Profil, « Passwort speichern » à vide
  page = await maOeffnen(ctx, BASE);
  await page.tap('[data-anker="ma-tab-profil"]'); await warte(1000);
  const pw = page.locator("button", { hasText: "Passwort speichern" }).first(); await pw.scrollIntoViewIfNeeded(); await pw.tap(); await warte(700);
  const t2 = await page.evaluate(() => { const t = document.querySelector(".toast"), b = document.querySelector(".tabbar"); if (!t) return null;
    const r = t.getBoundingClientRect(), q = b.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), tabbar: Math.round(q.top), deckt: r.bottom > q.top }; });
  console.log("② Passwort leer:", JSON.stringify(t2));
  await page.screenshot({ path: join(OUT, "befund-2-profil-passwort.png") });
  await page.close();
  // ③ : le pad du Leistungsnachweis (Bertil Bornemann, Sakra de la zone)
  page = await ctx.newPage();
  await page.goto(`${BASE}/?dev=ma&mid=bertil-bornemann`, { waitUntil: "domcontentloaded", timeout: 120000 });
  await page.waitForSelector('[data-anker="sakra-mappe-zu-oeffnen"]', { timeout: 120000 }); await warte(2000);
  await page.locator('[data-anker="sakra-mappe-zu-oeffnen"]').first().tap(); await warte(2500);
  const u = page.locator('[data-anker="dokument.pdf-ansicht.unterschreiben"]').first(); await u.scrollIntoViewIfNeeded(); await u.tap(); await warte(2500);
  await page.locator("button", { hasText: "Hier unterschreiben" }).first().tap(); await warte(1500);
  const c = page.locator("canvas.signatur-pad").first(); await c.scrollIntoViewIfNeeded(); await warte(300);
  const r = await c.boundingBox();
  const cdp = await ctx.newCDPSession(page);
  const pts = Array.from({ length: 12 }, (_, k) => ({ x: r.x + 20 + k * (r.width - 40) / 11, y: r.y + r.height / 2 + (k % 2 ? 20 : -20) }));
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [pts[0]] });
  for (const p of pts.slice(1)) { await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [p] }); await warte(16); }
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await warte(400);
  const pad = await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((e) => /Unterschrift speichern/.test(e.textContent));
    const q = b.getBoundingClientRect(); const hit = document.elementFromPoint(q.left + q.width / 2, Math.min(q.top + q.height / 2, innerHeight - 1));
    const l = b.closest(".dka-liste"); const cv = document.querySelector("canvas.signatur-pad");
    return { pad: `${cv.clientWidth}x${cv.clientHeight}`, knopf: Math.round(q.top), getroffen: !!hit && b.contains(hit), liste: l ? `${l.scrollHeight}/${l.clientHeight}` : "-" }; });
  console.log("③ LN-Pad:", JSON.stringify(pad));
  await page.screenshot({ path: join(OUT, "befund-3-ln-pad.png") });
  await page.close();
} finally { await browser.close(); }
console.log(`Netz: ${abgefangen.length} Anfragen nach außen abgefangen, keine durchgelassen`);
