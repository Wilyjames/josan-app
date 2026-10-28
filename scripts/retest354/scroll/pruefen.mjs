// RETEST 3.5.4 scroll · Gegenprobe eines ROT-Befunds : Maus über jeder Liste, Rad in Rucken, Protokoll
// je Runde : Seite (scrollY/Höhe) und Liste (scrollTop/max). Hängt das Rad wirklich, oder ist die Liste nur lang ?
//   node scripts/retest354/scroll/pruefen.mjs <desktop|telefon> <menue> [reiter]
import { oeffnen } from "./tuer.mjs";
const [geraet, menue, reiter] = process.argv.slice(2);
const { browser, page } = await oeffnen("master", geraet);
await page.evaluate((id) => document.querySelector(`[data-anker="menue-eintrag-${id}"]`)?.click(), menue);
await page.waitForTimeout(3500);
if (reiter) { await page.evaluate((t) => { const b = document.querySelector(`[data-anker="${t}"]`) || [...document.querySelectorAll("button,[role=tab]")].filter((x) => !x.closest(".side")).find((x) => x.innerText.replace(/\s+\d+$/, "").trim() === t); b?.click(); }, reiter); await page.waitForTimeout(2500); }
const vp = page.viewportSize();
const n = await page.evaluate(() => { let i = 0; for (const el of document.querySelectorAll("body *")) { if (el.closest(".side,.mobbar")) continue; const cs = getComputedStyle(el);
  if (el.clientHeight >= 90 && /auto|scroll/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 8) el.dataset.pr = String(i++); } return i; });
for (let i = 0; i < n; i++) {
  await page.evaluate(() => { scrollTo(0, 0); for (const e of document.querySelectorAll("[data-pr]")) e.scrollTop = 0; });
  const p = await page.evaluate((i) => { const el = document.querySelector(`[data-pr="${i}"]`); const r0 = el.getBoundingClientRect(); if (r0.top > innerHeight - 160) scrollBy(0, r0.top - (innerHeight - 160));
    const r = el.getBoundingClientRect(); return { x: r.left + Math.min(r.width / 2, 200), y: (Math.max(r.top, 0) + Math.min(r.bottom, innerHeight - 60)) / 2, sel: el.tagName.toLowerCase() + "." + String(el.className).split(/\s+/).slice(0, 2).join("."), ob: getComputedStyle(el).overscrollBehaviorY }; }, i);
  const zust = () => page.evaluate((i) => { const el = document.querySelector(`[data-pr="${i}"]`); return { y: Math.round(scrollY + innerHeight), h: document.scrollingElement.scrollHeight, l: Math.round(el.scrollTop), lm: el.scrollHeight - el.clientHeight }; }, i);
  await page.mouse.move(Math.min(Math.max(p.x, 5), vp.width - 5), p.y);
  const spur = [];
  let z = await zust(); spur.push(z);
  for (let k = 0; k < 400; k++) {
    await page.mouse.wheel(0, 500); await page.waitForTimeout(k % 5 === 4 ? 250 : 40);
    if (k % 20 === 19) { z = await zust(); spur.push(z); if (z.y >= z.h - 4) break; }
  }
  z = await zust();
  const amListenEnde = z.l >= z.lm - 2, amSeitenEnde = z.y >= z.h - 4;
  console.log(`${i} ${p.sel} ob:${p.ob} → Liste ${z.l}/${z.lm}${amListenEnde ? " (Ende)" : ""} · Seite ${z.y}/${z.h}${amSeitenEnde ? " (Ende)" : ""} · ${amSeitenEnde ? "OK" : amListenEnde ? "HÄNGT nach Listenende" : "Liste noch nicht zu Ende"}`);
}
await page.evaluate(() => { scrollTo(0, 0); });
await page.mouse.move(Math.round(vp.width / 2), Math.round(vp.height / 2));
for (let k = 0; k < 400; k++) { await page.mouse.wheel(0, 500); await page.waitForTimeout(k % 5 === 4 ? 250 : 40); }
console.log("Maus Mitte → Seite", await page.evaluate(() => `${Math.round(scrollY + innerHeight)}/${document.scrollingElement.scrollHeight}`));
await browser.close();
