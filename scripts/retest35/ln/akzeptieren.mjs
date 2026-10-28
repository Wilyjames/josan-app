// Schritt L4 · lnb (1280) akzeptiert den Vorschlag der Box mit der RETEST35-Einreichung (KW40, VT2609-B05 Darmstadt, 01.10.26)
// und misst, wann der Knopf reagiert (Text „Wird bestätigt …“ / disabled).
import { oeffnen, shot, text, warte } from "./lib.mjs";
const { browser, page } = await oeffnen("lnb", { breite: 1280 });
await page.getByText("Leistungsnachweise").filter({ visible: true }).first().click(); await warte(2000);
for (let i = 0; i < 4; i++) { await page.getByText("‹", { exact: true }).filter({ visible: true }).first().click(); await warte(1500); }
await warte(1500);
const ein = page.locator('[data-anker="lnb-box-einreichung"]').filter({ hasText: "RETEST35" });
if ((await ein.count()) !== 1) { console.log("ABBRUCH: RETEST35-Einreichung nicht eindeutig:", await ein.count()); await browser.close(); process.exit(2); }
// der Knopf derselben Box
const knopfHandle = await ein.first().evaluateHandle((e) => { let b = e; for (let i = 0; i < 10 && b; i++) { b = b.parentElement; const k = b && b.querySelector('[data-anker="lnb-box-akzeptieren"]'); if (k) return k; } return null; });
const knopf = knopfHandle.asElement();
if (!knopf) { console.log("ABBRUCH: kein Akzeptieren-Knopf in der Box"); await browser.close(); process.exit(2); }
await knopf.evaluate((k) => k.scrollIntoView({ block: "center" })); await warte(500);
console.log("VORHER", JSON.stringify(await knopf.evaluate((k) => ({ t: k.innerText, dis: k.disabled }))));
// Beobachter im Fenster: jede Änderung von Text/disabled mit Zeitstempel relativ zum Klick
await knopf.evaluate((k) => {
  window.__l4 = []; const t0 = { v: 0 }; window.__l4t0 = t0;
  k.addEventListener("click", () => { t0.v = performance.now(); }, { capture: true, once: true });
  const lies = () => window.__l4.push({ ms: Math.round(performance.now() - (t0.v || performance.now())), t: k.innerText, dis: k.disabled, busy: k.getAttribute("aria-busy"), drin: document.contains(k) });
  new MutationObserver(lies).observe(k, { childList: true, characterData: true, subtree: true, attributes: true });
  const box = k.closest("[data-id]") || k.parentElement.parentElement;
  new MutationObserver(() => { if (!document.contains(k)) lies(); }).observe(document.body, { childList: true, subtree: true });
});
await knopf.click({ noWaitAfter: true });
await warte(150);
console.log("SHOT", await shot(page, "06-lnb-1280-akzeptieren-150ms"));
let toast = "";
for (let i = 0; i < 60; i++) { await warte(500); toast = (await page.locator(".toast, [class*=toast]").allInnerTexts().catch(() => [])).join(" | ") || toast; const l = await page.evaluate(() => window.__l4); if (l.length && (l[l.length - 1].drin === false || /Vorschlag akzeptieren/.test(l[l.length - 1].t))) break; }
await warte(1500);
const log = await page.evaluate(() => window.__l4);
console.log("VERLAUF", JSON.stringify(log.filter((x, i, a) => !i || x.t !== a[i - 1].t || x.dis !== a[i - 1].dis || x.drin !== a[i - 1].drin)));
console.log("TOAST", toast);
console.log("RETEST35-Einreichungen noch auf der Tafel:", await ein.count());
console.log("SHOT", await shot(page, "07-lnb-1280-nach-akzeptieren"));
const t = await text(page); const i = t.indexOf("ZU PRÜFEN"); console.log("KOPF", t.slice(Math.max(0, i - 120), i + 60).replace(/\n+/g, " ⏎ "));
await browser.close();
