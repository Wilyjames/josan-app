// RETEST 3.5.2 · Zeiterfassung · Stehen die VT2609-Testkonten (m01–m15) HEUTE im Plan, und ist einer Sakra?
// chefin, nur lesen (Cockpit « heute » + Wochenplan-Text). Ausgabe: nur Testwelt-Namen.
import fs from "node:fs";
import { oeffnen, geh } from "../lohn/gemeinsam.mjs";
const NAMEN = JSON.parse(fs.readFileSync("src/__tests__/vt2609/welt/datensatz.json", "utf8")).mitarbeiter.map((m) => [m.id, m.name]);
const { browser, page } = await oeffnen("chefin");
geh(page, "Cockpit"); await page.waitForTimeout(4000);
const cockpit = await page.evaluate((namen) => {
  const t = document.querySelector("main.main").innerText;
  const chips = [...document.querySelectorAll(".sakra-chip")].map((c) => { let p = c.parentElement; for (let i = 0; i < 3 && p && !/\d\d:\d\d/.test(p.innerText); i++) p = p.parentElement; return (p ? p.innerText : "").replace(/\s+/g, " ").slice(0, 120); });
  return { heuteTreffer: namen.filter(([, n]) => t.includes(n)).map(([id]) => id), sakraZeilen: [...new Set(chips)], sakraVt: namen.filter(([, n]) => chips.some((c) => c.includes(n))).map(([id]) => id) };
}, NAMEN);
console.log("cockpit", JSON.stringify({ heuteTreffer: cockpit.heuteTreffer, sakraVt: cockpit.sakraVt, sakraZeilenAnzahl: cockpit.sakraZeilen.length }));
geh(page, "Wochenplan"); await page.waitForTimeout(5000);
const wp = await page.evaluate((namen) => { const t = document.querySelector("main.main").innerText; return { kopf: t.slice(0, 200).replace(/\s+/g, " "), treffer: namen.filter(([, n]) => t.includes(n)).map(([id]) => id) }; }, NAMEN);
console.log("wochenplan", JSON.stringify(wp));
await browser.close();
