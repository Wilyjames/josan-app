#!/usr/bin/env node
// M2.p-verw-f — TOUR : chaque entrée de menu ([data-view]) du rôle, à une taille ; mesure CSS (verw-f-lib),
// 4xx, erreurs console, lien profond et rechargement. Rien n'est saisi.
//   node verw-f-tour.mjs <rolle> <breite> <sortie.json> [--tief]
import fs from "node:fs";
import { sitzung, ruhe, cssMessen, APP } from "./verw-f-lib.mjs";
const [rolle, breite, sortie] = process.argv.slice(2);
const TIEF = process.argv.includes("--tief");
const s = await sitzung(rolle, Number(breite));
const { page, reqs } = s;
const views = await page.evaluate(() => [...new Set([...document.querySelectorAll("nav.side-nav [data-view]")].map((e) => e.getAttribute("data-view")))].map((v) => ({ v, t: (document.querySelector(`nav.side-nav [data-view="${v}"]`).getAttribute("aria-label") || "").trim(), z: document.querySelector(`nav.side-nav [data-view="${v}"]`).getAttribute("data-zentrale") || "" })));
const aus = { rolle, breite: Number(breite), wann: new Date().toISOString(), views: [] };
for (const { v, t, z } of views) {
  const r0 = reqs.length, k0 = s.konsole.length, f0 = s.fehler.length;
  const t0 = Date.now();
  await page.evaluate((v) => document.querySelector(`nav.side-nav [data-view="${v}"]`).click(), v);
  await page.waitForTimeout(500); await ruhe(page, reqs, 7000, 800);
  const ms = Date.now() - t0;
  const m = await cssMessen(page).catch((e) => ({ fehler: String(e) }));
  const e = { v, t, z, ms, pfad: m.pfad, css: m, req: reqs.length - r0, bad: reqs.slice(r0).filter((x) => x.st >= 400).map((x) => `${x.st} ${x.m} ${x.p} | ${x.body.slice(0, 140)}`).slice(0, 6), konsole: s.konsole.slice(k0, k0 + 4), fehler: s.fehler.slice(f0, f0 + 4) };
  // onglets internes de l'écran (boutons de type onglet) — texte seulement, pour l'inventaire
  e.tabs = await page.evaluate(() => [...document.querySelectorAll("main [role=tab], main .tabs button, main .seg button, main .tab, main .subtabs button, main .pill-tabs button")].map((b) => (b.innerText || "").trim().split("\n")[0]).filter(Boolean).slice(0, 30));
  e.knoepfe = await page.evaluate(() => [...document.querySelectorAll("main button, main a[href], main select, main input, main textarea")].filter((b) => b.getBoundingClientRect().width > 0).length);
  if (TIEF) {
    // lien profond + rechargement
    await page.goto(APP + v, { waitUntil: "domcontentloaded" }); await page.waitForTimeout(1500); await ruhe(page, reqs, 6000, 800);
    e.tief = await page.evaluate(() => location.pathname);
    await page.reload({ waitUntil: "domcontentloaded" }); await page.waitForTimeout(1500); await ruhe(page, reqs, 6000, 800);
    e.neu = await page.evaluate(() => location.pathname);
    await page.waitForSelector("nav.side-nav [data-view]", { timeout: 30000 }).catch(() => {});
  }
  aus.views.push(e);
  console.error(`${rolle} ${breite} ${v} → ${m.pfad} ${ms} ms overflow=${m.ueberlauf} hors=${m.horsN} <16=${m.kleinN} kontr=${m.kontrN} z32=${m.ziele32N} bad=${e.bad.length}${TIEF ? ` tief=${e.tief} neu=${e.neu}` : ""}`);
}
aus.fremd = [...new Set(s.fremd)].slice(0, 10); aus.fremdN = s.fremd.length;
fs.writeFileSync(sortie, JSON.stringify(aus));
await s.zu();
