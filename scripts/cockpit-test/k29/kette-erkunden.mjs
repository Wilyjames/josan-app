// K3-COCKPIT-29 · Erkundung für die schreibende Kette (EL Wochenplan). Schritt 1: nur lesen.
//   node scripts/cockpit-test/k29/kette-erkunden.mjs [--anlegen KW] [--fotos dir]
import { chromium } from "playwright";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const { anmeldenVt2609ImFenster } = await import("../../v10/oeil/vt2609-anmeldung.mjs");
const FOTOS = arg("fotos", ""); const ANLEGEN = arg("anlegen", "");
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, locale: "de-DE", timezoneId: "Europe/Berlin", serviceWorkers: "block" });
const p = await ctx.newPage();
await p.goto("https://josan-app-staging.josan-cockpit.workers.dev/");
const r = await anmeldenVt2609ImFenster(p, { karte: { konto: "p-rolle-einsatzleiter@josan-test.invalid" }, sekunden: 90 });
console.log("lebt", r.lebt, r.zustand); await p.waitForTimeout(4000);
await p.locator("[data-anker='menue-eintrag-plan']").first().click(); await p.waitForTimeout(3000);
// Woche wählen wie ein Mensch : « › » bis die Kopfzeile « KW <n> » zeigt.
const kopf = () => p.evaluate(() => (document.body.innerText.match(/KW \d+ · [\d.]+-[\d.]+/) || [""])[0]);
console.log("Start", await kopf());
if (ANLEGEN) {
  for (let i = 0; i < 12 && !(await kopf()).startsWith("KW " + ANLEGEN + " "); i++) {
    await p.getByRole("button", { name: /^›$|Nächste Woche|nächste/i }).first().click().catch(async () => { await p.getByText("›", { exact: true }).first().click(); });
    await p.waitForTimeout(1500);
  }
  console.log("Jetzt", await kopf());
  const txt = await p.evaluate(() => (document.body.innerText.match(/\d+\/\d+ bestätigt[^\n]*/) || [""])[0]);
  const knoepfe = await p.evaluate(() => [...document.querySelectorAll("button")].filter((e) => e.offsetParent).map((e) => (e.getAttribute("data-anker") || "") + ":" + (e.innerText || e.getAttribute("aria-label") || "").trim().slice(0, 25)).slice(0, 60));
  console.log("Stand:", txt); console.log(knoepfe.join(" | "));
  if (FOTOS) await p.screenshot({ path: `${FOTOS}/kw${ANLEGEN}-vorher.png` });
  if (process.argv.includes("--plus")) {
    if (!/^0\/0 /.test(txt)) { console.log("Woche nicht leer — nichts angelegt"); process.exit(3); }
    await p.locator("button.btn-dark", { hasText: "Baustelle" }).first().click(); await p.waitForTimeout(3000);
    const felder = await p.evaluate(() => [...document.querySelectorAll("input,textarea,select")].filter((e) => e.offsetParent)
      .map((e) => `${e.tagName}[${e.getAttribute("data-anker") || ""}] ph="${e.placeholder || ""}" aria="${e.getAttribute("aria-label") || ""}" v="${String(e.value || "").slice(0, 20)}"`));
    console.log(felder.join("\n"));
    if (FOTOS) await p.screenshot({ path: `${FOTOS}/kw${ANLEGEN}-kasten.png` });
  }
}
await b.close();
