// ============================================================
//  T15-B · CHAPITRE 21 — S103 (checklist de A), S105 (QM-Freigabe du modèle
//  de contrôle), S106 (support de la visite). S104 et S107 dépendent du
//  changement de plan de B et d'une visite jouée : traités dans le rendu.
//  Lecture seule : on ouvre les deux portes du Postfach de A
//  (`bau-postfach.checkliste`, `bau-postfach.kontrolle`) et on relève ce
//  qu'elles montrent. Aucun brouillon posé, aucune Freigabe donnée ou
//  retirée, aucun PDF produit.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, nouveauGeste } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";

const MOTS = ["A-Nummer", "A-U310-1", "Muster A", "Entwurf", "Baustellen-Postfach legen", "Version", "QM-Freigabe",
  "Freigabe", "Kontrolleur", "Umfang", "Schicht", "Besuch", "Noch zu ergänzen", "Kontrollbogen", "PDF",
  "Vorschau", "Unterschrift", "Rückgabe", "offene Punkte", "Personal"];

function mots(t) { const o = {}; for (const w of MOTS) o[w] = (t.match(new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi")) || []).length; return o; }

const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
const out = { chapitre: 21, quand: new Date().toISOString(), lot: "T15-B", portes: {} };
const dir = dossierPreuve("CH21");
try {
  for (const [konto, porte, etiquette] of [
    ["p-rolle-einsatzleiter", "bau-postfach.checkliste", "S103-checkliste-einsatzleitung"],
    ["p-rolle-qm", "bau-postfach.kontrolle", "S105-S106-kontrolle-qm"],
    ["p-rolle-qm", "bau-postfach.checkliste", "S103-checkliste-qm"],
  ]) {
    nouveauGeste(etiquette);
    const c = await ouvrirCompte(browser, konto, { pfad: "/postfach" });
    const rec = { konto, porte };
    try {
      await c.page.waitForTimeout(10000);
      const loc = c.page.locator(`[data-anker="${porte}"]`).first();
      rec.porte_presente = await loc.count().then((n) => n > 0).catch(() => false);
      if (rec.porte_presente) {
        rec.url_avant = c.page.url();
        await loc.click({ timeout: 9000 }).catch((e) => { rec.clic_echec = String(e.message).slice(0, 110); });
        await c.page.waitForTimeout(8000);
        rec.url_apres = c.page.url();
        const t = await c.page.locator("body").innerText().then((x) => x.replace(/\n{2,}/g, "\n")).catch(() => "");
        rec.mots = mots(t);
        rec.titre = await c.page.locator('[data-anker="schale-schirm-titel"]').innerText().catch(() => null);
        rec.boutons = await c.page.evaluate(() => Array.from(document.querySelectorAll("button,[role=button]"))
          .map((e) => ({ a: e.getAttribute("data-anker"), t: (e.innerText || "").trim().slice(0, 48), off: e.disabled === true || e.getAttribute("aria-disabled") === "true" }))
          .filter((b) => b.t && b.t.length > 1).slice(0, 40)).catch(() => []);
        rec.ancres = await c.page.evaluate(() => [...new Set(Array.from(document.querySelectorAll("[data-anker]"))
          .map((e) => e.getAttribute("data-anker")).filter((a) => a && /check|kontroll|freigab|version|bogen|qm/i.test(a)))]).catch(() => []);
        rec.refus = await c.page.evaluate(() => Array.from(document.querySelectorAll('.jg-err,[role="alert"]')).map((e) => (e.innerText || "").trim()).filter(Boolean).slice(0, 6)).catch(() => []);
        rec.extrait = t.slice(0, 2600);
        await c.page.screenshot({ path: join(dir, `${etiquette}.png`), fullPage: true }).catch(() => {});
      }
      out.portes[etiquette] = rec;
      console.log(`=== ${etiquette} (${konto}) porte=${rec.porte_presente} -> ${rec.url_apres} titre=${rec.titre}`);
      console.log(` mots: ${JSON.stringify(rec.mots)}`);
      console.log(` ancres: ${JSON.stringify(rec.ancres)}`);
      console.log(` boutons: ${JSON.stringify((rec.boutons || []).map((b) => b.t + (b.off ? "[off]" : "")))}`);
      if ((rec.refus || []).length) console.log(` refus: ${JSON.stringify(rec.refus)}`);
    } finally { await fermerCompte(c).catch(() => {}); }
  }
} catch (e) { out.echec = String((e && e.message) || e); console.log("ECHEC " + out.echec); }
finally { await browser.close().catch(() => {}); }
writeFileSync(join(dir, "chap21.json"), JSON.stringify(out, null, 2));
console.log("journal écrit");
