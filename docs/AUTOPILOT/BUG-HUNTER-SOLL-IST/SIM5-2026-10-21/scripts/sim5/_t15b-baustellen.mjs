// T15-B · QUELLES BAUSTELLEN EXISTENT ? (lecture seule) — le sélecteur du
// Baustellen-Postfach et le sélecteur de la Wochenbilanz, pour ne pas
// conclure l'absence de B et C sur un seul écran.
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, nouveauGeste } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";

const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
const out = { quand: new Date().toISOString(), sujet: "inventaire des Baustellen vues à l'écran", ecrans: {} };
try {
  nouveauGeste("T15B-baustellen");
  const c = await ouvrirCompte(browser, "p-rolle-einsatzleiter", { pfad: "/postfach" });
  try {
    await c.page.waitForTimeout(9000);
    // Toutes les listes déroulantes de l'écran, avec leurs options.
    out.ecrans.postfach = await c.page.evaluate(() => Array.from(document.querySelectorAll("select")).map((s) => ({
      ancre: s.getAttribute("data-anker"), nom: s.name || null,
      options: Array.from(s.options).map((o) => (o.textContent || "").trim()).slice(0, 40),
    }))).catch(() => []);
    await c.page.screenshot({ path: join(dossierPreuve("T15B-baustellen"), "postfach.png") }).catch(() => {});
    // Wochenbilanz : une autre vue qui nomme les chantiers de la semaine.
    await c.page.goto("https://josan-app-staging.josan-cockpit.workers.dev/bilanz", { waitUntil: "domcontentloaded", timeout: 90000 }).catch(() => {});
    await c.page.waitForTimeout(9000);
    const t = await c.page.locator("body").innerText().catch(() => "");
    out.ecrans.bilanz_mots = {};
    for (const w of ["Musterstadt", "Muster A", "Muster B", "Muster C", "SIM-A", "SIM-B", "SIM-C", "U310", "VT2609"]) {
      out.ecrans.bilanz_mots[w] = (t.match(new RegExp(w, "gi")) || []).length;
    }
    out.ecrans.bilanz_selects = await c.page.evaluate(() => Array.from(document.querySelectorAll("select")).map((s) => ({
      ancre: s.getAttribute("data-anker"), options: Array.from(s.options).map((o) => (o.textContent || "").trim()).slice(0, 40),
    }))).catch(() => []);
    await c.page.screenshot({ path: join(dossierPreuve("T15B-baustellen"), "bilanz.png") }).catch(() => {});
  } finally { await fermerCompte(c).catch(() => {}); }
} catch (e) { out.echec = String((e && e.message) || e); }
finally { await browser.close().catch(() => {}); }
writeFileSync(join(dossierPreuve("T15B-baustellen"), "inventaire.json"), JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2).slice(0, 4000));
