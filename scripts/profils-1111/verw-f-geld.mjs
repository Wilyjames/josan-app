#!/usr/bin/env node
// M2.p-verw-f — CE QUE LE RÔLE NE DOIT PAS VOIR : chaque entrée de menu, puis chaque onglet interne,
// texte de <main> passé au crible (montants €, paie, Stundenlohn, Verdienst, Brutto/Netto). Rien n'est saisi.
//   node verw-f-geld.mjs <rolle> <breite> <sortie.json>
import fs from "node:fs";
import { sitzung, ruhe } from "./verw-f-lib.mjs";
const [rolle, breite, sortie] = process.argv.slice(2);
const s = await sitzung(rolle, Number(breite));
const { page, reqs } = s;
const MUSTER = /(\d[\d.,]*\s?€|€\s?\d|Stundenlohn|Lohnabrechnung|Verdienst|Brutto|Netto|Gehalt|Lohnsumme|Lohnkosten|Personalkosten|€\/h)/gi;
const views = await page.evaluate(() => [...new Set([...document.querySelectorAll("nav.side-nav [data-view]")].map((e) => e.getAttribute("data-view")))]);
const funde = [];
const pruefen = async (wo) => {
  const t = await page.evaluate(() => (document.querySelector("main") || document.body).innerText);
  const zeilen = t.split("\n").filter((z) => { MUSTER.lastIndex = 0; return MUSTER.test(z); }).map((z) => z.trim().slice(0, 140));
  if (zeilen.length) funde.push({ wo, n: zeilen.length, zeilen: [...new Set(zeilen)].slice(0, 8) });
};
for (const v of views) {
  await page.evaluate((v) => document.querySelector(`nav.side-nav [data-view="${v}"]`).click(), v);
  await page.waitForTimeout(500); await ruhe(page, reqs, 7000, 800);
  await pruefen(v);
  const tabs = await page.evaluate(() => [...document.querySelectorAll("main [role=tab], main .tabs button, main .seg button, main .subtabs button, main .pill-tabs button")].map((b) => (b.innerText || "").trim().split("\n")[0]).filter(Boolean).slice(0, 20));
  for (const tab of [...new Set(tabs)]) {
    const ok = await page.evaluate((tab) => { const b = [...document.querySelectorAll("main [role=tab], main .tabs button, main .seg button, main .subtabs button, main .pill-tabs button")].find((x) => (x.innerText || "").trim().split("\n")[0] === tab); if (!b || b.disabled) return false; b.click(); return true; }, tab);
    if (!ok) continue;
    await page.waitForTimeout(400); await ruhe(page, reqs, 5000, 700);
    await pruefen(`${v} › ${tab}`);
  }
}
fs.writeFileSync(sortie, JSON.stringify({ rolle, breite: Number(breite), wann: new Date().toISOString(), views, funde }, null, 1));
console.log(funde.map((f) => `${f.wo} (${f.n}) : ${f.zeilen.slice(0, 4).join(" ‖ ")}`).join("\n"));
await s.zu();
