// ============================================================
//  T15-B · CHAPITRE 22, côté QM — S109-M01..M05 (« Le QM évalue et demande
//  l'explication »), S110 (« La mesure est réalisée puis vérifiée »),
//  S111 (« Nous rouvrons le cas et préparons l'Audit Mappe »).
//  Lecture seule : on ouvre Abweichungen & Maßnahmen, l'Audit-Mappe et la
//  QM-Übersicht, on relève les dossiers existants et les gestes offerts
//  (Bewerten, Sofortmaßnahme, Ursachen festhalten, Erklärung anfordern,
//  réouverture). Aucun dossier créé, évalué ou rouvert.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, nouveauGeste } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";

const MOTS = ["Abweichung", "Maßnahme", "Bewerten", "Sofortmaßnahme", "Ursachen", "Erklärung anfordern",
  "Erklärung", "Schweregrad", "wiedereröffn", "Audit", "Mappe", "QM-Freigabe", "verifiz", "geprüft", "Keine"];
const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
const out = { chapitre: 22, cote: "QM", quand: new Date().toISOString(), lot: "T15-B", ecrans: {} };
const dir = dossierPreuve("CH22-QM");
try {
  nouveauGeste("CH22-QM");
  const c = await ouvrirCompte(browser, "p-rolle-qm", { pfad: "/" });
  try {
    await c.page.waitForTimeout(9000);
    for (const [anc, nom] of [["menue-eintrag-abweichungen", "abweichungen"], ["menue-eintrag-qmcockpit", "qm-uebersicht"]]) {
      const loc = c.page.locator(`[data-anker="${anc}"]`).first();
      if (!await loc.count().then((n) => n > 0).catch(() => false)) { out.ecrans[nom] = { entree_absente: true }; continue; }
      await loc.click({ timeout: 9000 }).catch(() => {});
      await c.page.waitForTimeout(8000);
      const t = await c.page.locator("body").innerText().then((x) => x.replace(/\n{2,}/g, "\n")).catch(() => "");
      const rec = { url: c.page.url(), mots: {} };
      for (const w of MOTS) rec.mots[w] = (t.match(new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi")) || []).length;
      rec.ancres = await c.page.evaluate(() => [...new Set(Array.from(document.querySelectorAll("[data-anker]"))
        .map((e) => e.getAttribute("data-anker")).filter((a) => a && /abw|massn|maßn|qm|audit|bewert|ursach|erkl/i.test(a)))]).catch(() => []);
      rec.boutons = await c.page.evaluate(() => Array.from(document.querySelectorAll("button,[role=button]"))
        .map((e) => ({ a: e.getAttribute("data-anker"), t: (e.innerText || "").trim().slice(0, 46), off: e.disabled === true }))
        .filter((b) => b.t && /bewert|sofort|ursach|erkl|abweich|massn|maßn|audit|neu|anleg|öffn|oeffn|verifi/i.test(b.t)).slice(0, 25)).catch(() => []);
      // Le contenu propre, sans le menu de gauche.
      const i = Math.max(t.indexOf("ABWEICHUNGEN"), t.indexOf("Abweichungen & Maßnahmen"), t.indexOf("QM"), 0);
      rec.extrait = t.slice(i, i + 1800);
      await c.page.screenshot({ path: join(dir, `${nom}.png`), fullPage: true }).catch(() => {});
      out.ecrans[nom] = rec;
      console.log(`\n=== ${nom} -> ${rec.url}`);
      console.log(` mots: ${JSON.stringify(rec.mots)}`);
      console.log(` ancres: ${JSON.stringify(rec.ancres)}`);
      console.log(` boutons: ${JSON.stringify(rec.boutons.map((b) => b.t + (b.off ? "[off]" : "")))}`);
    }
    // L'Audit-Mappe, nommée dans le menu QUALITÄT (S111).
    const am = await c.page.evaluate(() => {
      const e = Array.from(document.querySelectorAll("[data-anker]")).find((x) => /audit/i.test(x.getAttribute("data-anker") || "") || /Audit-Mappe/i.test(x.innerText || ""));
      return e ? e.getAttribute("data-anker") : null;
    }).catch(() => null);
    out.audit_mappe_entree = am;
    if (am) {
      await c.page.locator(`[data-anker="${am}"]`).first().click({ timeout: 9000 }).catch(() => {});
      await c.page.waitForTimeout(8000);
      const t = await c.page.locator("body").innerText().then((x) => x.replace(/\n{2,}/g, "\n")).catch(() => "");
      out.audit_mappe = { url: c.page.url(), mots: {} };
      for (const w of MOTS) out.audit_mappe.mots[w] = (t.match(new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi")) || []).length;
      const i = Math.max(t.indexOf("AUDIT"), t.indexOf("Audit"), 0);
      out.audit_mappe.extrait = t.slice(i, i + 1500);
      await c.page.screenshot({ path: join(dir, "audit-mappe.png"), fullPage: true }).catch(() => {});
      console.log(`\n=== audit-mappe -> ${out.audit_mappe.url}`);
      console.log(` mots: ${JSON.stringify(out.audit_mappe.mots)}`);
    }
  } finally { await fermerCompte(c).catch(() => {}); }
} catch (e) { out.echec = String((e && e.message) || e); console.log("ECHEC " + out.echec); }
finally { await browser.close().catch(() => {}); }
writeFileSync(join(dir, "chap22-qm.json"), JSON.stringify(out, null, 2));
console.log("journal écrit");
