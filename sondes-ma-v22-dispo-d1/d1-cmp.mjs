// Sonde C.rel-dt — d-1 : chiffres de l'ancien écran (prod d844b54b3) contre Stunden v5 (211f890f5), mêmes données démo.
import { chromium } from "playwright";
import fs from "node:fs";
const [ALT, NEU, AUS] = process.argv.slice(2);
const MAS = ["dorian-hellmann", "timon-neuber", "fabian-nack", "milan-alder", "bertil-bornemann"];
const b = await chromium.launch();
const ouvrir = async (base, mid) => {
  const p = await (await b.newContext({ viewport: { width: 1280, height: 900 }, timezoneId: "Europe/Berlin", locale: "de-DE" })).newPage();
  await p.goto(base + "/ma/stunden?dev=ma&mid=" + mid, { waitUntil: "domcontentloaded" });
  await p.waitForSelector(".maapp [data-anker=ma-tabbar]", { timeout: 60000 }); await p.waitForTimeout(1500);
  const sp = p.getByText(/Später einrichten/); if (await sp.count()) { await sp.first().evaluate((e) => e.click()).catch(() => {}); await p.waitForTimeout(800); }
  await p.locator("[data-anker=ma-tabbar] button, [data-anker=ma-tabbar] a").filter({ hasText: /^\s*Stunden/ }).first().click().catch(() => {});
  await p.waitForSelector("[data-anker=mitarbeiter-stunden]", { timeout: 20000 }); await p.waitForTimeout(2500);
  return p;
};
const txt = (s) => String(s || "").replace(/\s+/g, " ").trim();
const res = {};
for (const mid of MAS) {
  // ANCIEN
  let p = await ouvrir(ALT, mid);
  const alt = {};
  alt.hero = await p.evaluate(() => ({ v: document.querySelector(".geld-hero .gh-v")?.textContent, m: document.querySelector(".geld-hero .gh-m")?.textContent, k: document.querySelector("[data-anker=ma-stunden-kopf]")?.textContent }));
  const seg = async (l) => { await p.locator(".seg2 button").filter({ hasText: new RegExp("^" + l + "$") }).click(); await p.waitForTimeout(300);
    return p.evaluate(() => [...document.querySelectorAll("[data-anker=mitarbeiter-stunden] .drow")].map((r) => r.textContent.replace(/\s+/g, " ").trim())); };
  alt.tag = await seg("Tag"); alt.woche = await seg("Woche"); alt.monat = await seg("Monat");
  alt.urlaub = await p.evaluate(() => { const secs = [...document.querySelectorAll("[data-anker=mitarbeiter-stunden] .drow")]; return secs.map((r) => r.textContent.replace(/\s+/g, " ").trim()).filter((t) => /Urlaub|Genommen|Übertrag|Resturlaub|Stundenkonto/.test(t)); });
  await p.screenshot({ path: `${AUS}/alt-${mid}.png`, fullPage: true }); await p.context().close();
  // NOUVEAU
  p = await ouvrir(NEU, mid);
  const neu = {};
  neu.hero = await p.evaluate(() => ({ v: document.querySelector(".s5-hero h2")?.textContent, m: document.querySelector(".s5-hero .s5-meta")?.textContent, k: document.querySelector(".s5-mnav span")?.textContent }));
  const seg5 = async (l) => { await p.locator(".s5-seg button").filter({ hasText: new RegExp("^" + l + "$") }).click(); await p.waitForTimeout(300);
    return p.evaluate(() => [...document.querySelectorAll("[data-anker=mitarbeiter-stunden-verlauf] .s5-row")].map((r) => r.textContent.replace(/\s+/g, " ").trim() + (r.dataset.quelle ? " [" + r.dataset.quelle + "]" : ""))); };
  neu.tag = await seg5("Tag"); neu.woche = await seg5("Woche"); neu.monat = await seg5("Monat");
  neu.urlaub = await p.evaluate(() => [...document.querySelectorAll("[data-anker=mitarbeiter-stunden-urlaub] .s5-ur")].map((r) => r.textContent.replace(/\s+/g, " ").trim()));
  neu.kpi = await p.evaluate(() => [...document.querySelectorAll(".s5-kpi")].map((r) => r.textContent.replace(/\s+/g, " ").trim()));
  // mois précédent via la navigation
  await p.locator(".s5-mnav button").first().click().catch(() => {}); await p.waitForTimeout(500);
  neu.vormonat = await p.evaluate(() => ({ k: document.querySelector(".s5-mnav span")?.textContent, v: document.querySelector(".s5-hero h2")?.textContent, m: document.querySelector(".s5-hero .s5-meta")?.textContent }));
  await p.screenshot({ path: `${AUS}/neu-${mid}.png`, fullPage: true }); await p.context().close();
  res[mid] = { alt, neu };
  console.log("=====", mid); console.log(" ALT", JSON.stringify(alt)); console.log(" NEU", JSON.stringify(neu));
}
fs.writeFileSync(`${AUS}/cmp.json`, JSON.stringify(res, null, 1)); await b.close();
