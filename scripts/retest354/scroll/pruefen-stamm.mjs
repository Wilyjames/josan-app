// RETEST 3.5.4 scroll · Gegenprobe Stammdaten (390 bzw. 1280) : ALLE RECHTE aufgeklappt, Maus in der Mitte,
// Rad in Rucken ohne Obergrenze bis zum Seitenende ; protokolliert, wann jede Sektion ihr Ende im Bild hatte.
//   node scripts/retest354/scroll/pruefen-stamm.mjs <telefon|desktop> [zu]   (zu = Gruppen nicht aufklappen)
import { oeffnen } from "./tuer.mjs";
const [geraet = "telefon", zu] = process.argv.slice(2);
const { browser, page } = await oeffnen("master", geraet);
await page.evaluate(() => document.querySelector('[data-anker="menue-eintrag-stamm"]')?.click());
await page.waitForSelector("section.sec[data-anker]", { timeout: 60000 });
await page.waitForTimeout(3000);
if (zu !== "zu") await page.evaluate(() => { for (const d of document.querySelectorAll("[data-anker='rechte.matrix'] details")) d.open = true; });
await page.waitForTimeout(1500);
const vp = page.viewportSize();
await page.evaluate(() => scrollTo(0, 0));
const gesehen = {};
const blick = () => page.evaluate(() => { const o = {}; for (const s of document.querySelectorAll("section.sec[data-anker]")) { const r = s.getBoundingClientRect(); if (r.bottom <= innerHeight + 1 && r.bottom >= 0) o[s.dataset.anker] = true; }
  // EXT-24, 28.10.2026 (Koordinator #33 6479014714) : Bewegung = Seite UND innere Listen. Eine innere Liste,
  // die noch scrollt (.fnl-liste bei 390), ist kein Stillstand — vorher meldete die Messung « STEHT ».
  let l = 0; for (const e of document.querySelectorAll("body *")) { const oy = getComputedStyle(e).overflowY; if ((oy === "auto" || oy === "scroll") && e.scrollTop) l += Math.round(e.scrollTop); }
  return { o, y: Math.round(scrollY + innerHeight), h: document.scrollingElement.scrollHeight, l }; });
let z = await blick(), still = 0, vorher = -1, k = 0;
for (; k < 4000 && still < 15; k++) {
  await page.mouse.move(Math.round(vp.width / 2), Math.round(vp.height / 2));
  await page.mouse.wheel(0, 500); await page.waitForTimeout(k % 5 === 4 ? 250 : 30);
  if (k % 10 === 9) { z = await blick(); Object.assign(gesehen, z.o); const sig = z.y + "|" + z.l; still = sig === vorher ? still + 1 : 0; vorher = sig; if (z.y >= z.h - 4) break; }
}
z = await blick(); Object.assign(gesehen, z.o);
const ids = await page.evaluate(() => [...document.querySelectorAll("section.sec[data-anker]")].map((s) => s.dataset.anker));
console.log(`${vp.width}x${vp.height} ${zu === "zu" ? "zugeklappt" : "aufgeklappt"} · ${k} Rucke · Seite ${z.y}/${z.h}${z.y >= z.h - 4 ? " (Ende)" : " (STEHT)"}`);
for (const id of ids) console.log(`  ${gesehen[id] ? "Ende gesehen" : "Ende NIE gesehen"} · ${id}`);
// was steht unter der Maus, wenn die Seite steht (nur Tags/Klassen/Zahlen, keine Inhalte)
const unter = await page.evaluate(([x, y]) => { const aus = []; for (let e = document.elementFromPoint(x, y); e && e !== document.documentElement; e = e.parentElement) {
  const cs = getComputedStyle(e); if (/auto|scroll|hidden|clip/.test(cs.overflowY) || e.dataset.anker) aus.push(`${e.tagName.toLowerCase()}.${String(e.className).trim().split(/\s+/).slice(0, 2).join(".")}${e.dataset.anker ? "[" + e.dataset.anker + "]" : ""} oy:${cs.overflowY} ob:${cs.overscrollBehaviorY} ${Math.round(e.scrollTop)}/${e.scrollHeight - e.clientHeight}`); }
  const de = document.scrollingElement; aus.push(`scrollingElement ${de.tagName} ${Math.round(de.scrollTop)}/${de.scrollHeight - de.clientHeight}`);
  const sec = [...document.querySelectorAll("section.sec[data-anker]")].find((s) => { const r = s.getBoundingClientRect(); return r.top <= y && r.bottom >= y; });
  aus.push("Sektion unter der Maus: " + (sec ? sec.dataset.anker : "—")); return aus; }, [Math.round(vp.width / 2), Math.round(vp.height / 2)]);
console.log(unter.join("\n"));
// Gegenprobe wie ein Mensch : Maus bleibt in der Mitte, 20 Rucke mit 800 ms Ruhe (kein Wheel-Latching)
const vorL = await page.evaluate(() => `${Math.round(scrollY + innerHeight)}/${document.scrollingElement.scrollHeight}`);
for (let i = 0; i < 20; i++) { await page.mouse.move(Math.round(vp.width / 2), Math.round(vp.height / 2)); await page.mouse.wheel(0, 300); await page.waitForTimeout(800); }
console.log(`Maus Mitte, langsam (20×300, 800 ms) → Seite ${vorL} → ${await page.evaluate(() => `${Math.round(scrollY + innerHeight)}/${document.scrollingElement.scrollHeight}`)}`);
// Gegenprobe : Maus an den Rand (x=8), weiterdrehen
await page.mouse.move(8, Math.round(vp.height / 2));
for (let i = 0; i < 200; i++) { await page.mouse.wheel(0, 500); await page.waitForTimeout(i % 5 === 4 ? 250 : 30); }
console.log("Maus am linken Rand → Seite", await page.evaluate(() => `${Math.round(scrollY + innerHeight)}/${document.scrollingElement.scrollHeight}`));
await browser.close();
