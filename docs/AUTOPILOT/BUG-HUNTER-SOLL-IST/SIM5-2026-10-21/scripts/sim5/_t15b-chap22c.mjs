// T15-B · CH22/S111 — l'Audit-Mappe, et l'état « rouvrir » d'un dossier.
// Lecture seule.
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, nouveauGeste } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";

const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
const out = { chapitre: 22, sujet: "S111 : Audit-Mappe et reouverture", quand: new Date().toISOString() };
const dir = dossierPreuve("CH22-QM");
try {
  nouveauGeste("S111");
  const c = await ouvrirCompte(browser, "p-rolle-qm", { pfad: "/" });
  try {
    await c.page.waitForTimeout(9000);
    await c.page.locator('[data-anker="menue-eintrag-auditmappe"]').first().click({ timeout: 9000 }).catch((e) => { out.clic = String(e.message).slice(0, 110); });
    await c.page.waitForTimeout(9000);
    out.url = c.page.url();
    const t = await c.page.locator("body").innerText().then((x) => x.replace(/\n{2,}/g, "\n")).catch(() => "");
    out.mots = {};
    for (const w of ["Audit", "Mappe", "Abweichung", "Maßnahme", "Nachweis", "Export", "PDF", "Zeitraum", "wiedereröff", "geschlossen", "Keine", "leer"]) {
      out.mots[w] = (t.match(new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi")) || []).length;
    }
    out.ancres = await c.page.evaluate(() => [...new Set(Array.from(document.querySelectorAll("[data-anker]"))
      .map((e) => e.getAttribute("data-anker")).filter((a) => a && /audit|mappe|export|nachweis/i.test(a)))]).catch(() => []);
    out.boutons = await c.page.evaluate(() => Array.from(document.querySelectorAll("button,[role=button]"))
      .map((e) => ({ a: e.getAttribute("data-anker"), t: (e.innerText || "").trim().slice(0, 46), off: e.disabled === true }))
      .filter((b) => b.t && /audit|export|pdf|mappe|erzeug|zusammen|wieder/i.test(b.t)).slice(0, 20)).catch(() => []);
    const i = Math.max(t.indexOf("AUDIT"), t.indexOf("Audit-Mappe"), 0);
    out.extrait = t.slice(i, i + 1600);
    await c.page.screenshot({ path: join(dir, "S111-audit-mappe.png"), fullPage: true }).catch(() => {});
  } finally { await fermerCompte(c).catch(() => {}); }
} catch (e) { out.echec = String((e && e.message) || e); console.log("ECHEC " + out.echec); }
finally { await browser.close().catch(() => {}); }
writeFileSync(join(dir, "chap22-s111.json"), JSON.stringify(out, null, 2));
console.log("url:", out.url);
console.log("mots:", JSON.stringify(out.mots));
console.log("ancres:", JSON.stringify(out.ancres));
console.log("boutons:", JSON.stringify((out.boutons || []).map((b) => b.t + (b.off ? "[off]" : ""))));
console.log("extrait:\n" + String(out.extrait || "").slice(0, 1200));
