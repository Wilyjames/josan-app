// Sonde C.rel-dt — d-1 : mois clos (octobre simulé clos) et porte « Urlaub beantragen ».
import { chromium } from "playwright";
const [ZU, OFFEN, AUS] = process.argv.slice(2);
const b = await chromium.launch();
const ouvrir = async (base) => { const p = await (await b.newContext({ viewport: { width: 375, height: 667 }, timezoneId: "Europe/Berlin" })).newPage();
  await p.goto(base + "/ma/stunden?dev=ma&mid=bertil-bornemann", { waitUntil: "domcontentloaded" }); await p.waitForSelector(".maapp [data-anker=ma-tabbar]", { timeout: 60000 }); await p.waitForTimeout(1500);
  const sp = p.getByText(/Später einrichten/); if (await sp.count()) { await sp.first().evaluate((e) => e.click()); await p.waitForTimeout(800); }
  await p.locator("[data-anker=ma-tabbar] button").filter({ hasText: /^\s*Stunden/ }).first().click(); await p.waitForSelector("[data-anker=mitarbeiter-stunden]"); await p.waitForTimeout(2500); return p; };
for (const [nom, base] of [["octobre CLOS", ZU], ["octobre ouvert", OFFEN]]) {
  const p = await ouvrir(base);
  const nov = await p.locator(".s5-mnav span").textContent();
  await p.locator(".s5-mnav button").first().evaluate((e) => e.click()); await p.waitForTimeout(500);
  const okt = await p.locator(".s5-mnav span").textContent();
  await p.locator(".s5-seg button").filter({ hasText: /^Monat$/ }).evaluate((e) => e.click()); await p.waitForTimeout(300);
  const monate = await p.evaluate(() => [...document.querySelectorAll("[data-anker=mitarbeiter-stunden-verlauf] .s5-row")].map((r) => r.textContent.replace(/\s+/g, " ")));
  await p.locator(".s5-seg button").filter({ hasText: /^Tag$/ }).evaluate((e) => e.click()); await p.waitForTimeout(300);
  await p.locator("[data-testid=ma-stunden-tag-zeile]").first().evaluate((e) => e.click()); await p.waitForTimeout(500);
  const blatt = await p.evaluate(() => { const n = document.querySelector("[data-testid=ma-stunden-tagblatt]"); return n ? { zu: !!n.querySelector("[data-testid=ma-stunden-monat-zu]"), knoepfe: [...n.querySelectorAll(".s5-btn")].map((x) => x.textContent), info: [...n.querySelectorAll(".s5-info")].map((x) => x.textContent.slice(0, 70)) } : "absent"; });
  if (nom.includes("CLOS")) await p.screenshot({ path: `${AUS}/375-octobre-clos-feuille.png` });
  await p.keyboard.press("Escape"); await p.waitForTimeout(300);
  console.log(nom, JSON.stringify({ nov, okt, monate, blatt }));
  // porte Urlaub
  const modals0 = await p.locator(".modal-bg").count();
  await p.locator("[data-testid=ma-stunden-urlaub-beantragen]").evaluate((e) => e.click()); await p.waitForTimeout(1200);
  console.log("  Urlaub beantragen →", p.url().replace(/^https?:\/\/[^/]+/, ""), "| boîtes ouvertes:", modals0, "→", await p.locator(".modal-bg").count(), "| onglet Anträge actif:", await p.evaluate(() => !!document.querySelector("[data-anker=ma-tabbar] .on, [data-anker=ma-tabbar] [aria-current=page]") && (document.querySelector("[data-anker=ma-tabbar] .on, [data-anker=ma-tabbar] [aria-current=page]").textContent.trim())));
  await p.context().close();
}
await b.close();
