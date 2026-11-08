// Sonde C.rel-dt — d-1 W3b : le texte de .std5 (chiffres) identique entre deux têtes v5, 5 MA × mois navigables.
import { chromium } from "playwright";
const [A, N] = process.argv.slice(2);
const MAS = (process.env.MAS || "dorian-hellmann,timon-neuber,fabian-nack,milan-alder,bertil-bornemann").split(",");
const b = await chromium.launch(); let diff = 0, n = 0;
async function lire(base, mid) {
  const p = await (await b.newContext({ viewport: { width: 1280, height: 900 }, timezoneId: "Europe/Berlin", locale: "de-DE" })).newPage();
  await p.goto(base + "/ma/stunden?dev=ma&mid=" + mid, { waitUntil: "domcontentloaded" }); await p.waitForSelector(".maapp [data-anker=ma-tabbar]", { timeout: 60000 }); await p.waitForTimeout(1500);
  const sp = p.getByText(/Später einrichten/); if (await sp.count()) { await sp.first().evaluate((e) => e.click()).catch(() => {}); await p.waitForTimeout(600); }
  await p.locator("[data-anker=ma-tabbar] button").filter({ hasText: /^\s*Stunden/ }).first().click().catch(() => {}); await p.waitForSelector(".std5", { timeout: 30000 }); await p.waitForTimeout(3000);
  const out = [];
  for (let i = 0; i < 8; i++) {
    out.push(await p.evaluate(() => document.querySelector(".std5").innerText.replace(/Aktualisiert[^\n]*/g, "").replace(/Resturlaub aus dem Vorjahr gilt bis 31\.03\. — /g, "").replace(/Übertrag aus dem Vorjahr verfällt am 31\.03\., wenn er bis dahin nicht genommen ist\. /g, "").replace(/\s+/g, " ")));
    const prev = p.locator(".std5 .s5-mnav button").first(); if (await prev.isDisabled().catch(() => true)) break; await prev.click(); await p.waitForTimeout(500);
  }
  await p.context().close(); return out;
}
for (const m of MAS) { const nz = (t) => t.replace(/Resturlaub aus dem Vorjahr gilt bis 31\.03\. — ?/g, "").replace(/Übertrag aus dem Vorjahr verfällt am 31\.03\., wenn er bis dahin nicht genommen ist\. ?/g, ""); const a = (await lire(A, m)).map(nz), z = (await lire(N, m)).map(nz); for (let i = 0; i < Math.max(a.length, z.length); i++) { n++; if (a[i] !== z[i]) { diff++; const k = [...(a[i] || "")].findIndex((c, j) => c !== (z[i] || "")[j]); console.log("DIFF", m, i, "\n A:", (a[i] || "").slice(Math.max(0, k - 80), k + 120), "\n N:", (z[i] || "").slice(Math.max(0, k - 80), k + 120)); } } console.log(m, a.length, "mois"); }
console.log("écrans", n, "différents", diff); await b.close();
