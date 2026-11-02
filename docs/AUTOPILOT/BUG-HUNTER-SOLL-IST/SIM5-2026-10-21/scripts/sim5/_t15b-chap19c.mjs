// T15-B · CH19 — OUVRIR le projet SIM-C et mesurer ce qu'il propose :
// Nachtrag-Kandidaten, « Nachtrag frei erfassen », actions de statut,
// PDF (für den Kunden). Lecture seule : on ouvre et on lit, on ne crée
// aucun Nachtrag, on ne soumet aucun statut, on ne produit aucun PDF.
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, nouveauGeste } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";

const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
const out = { chapitre: 19, sujet: "projet SIM-C ouvert", quand: new Date().toISOString() };
const dir = dossierPreuve("S096-S097");
try {
  nouveauGeste("S096-simc");
  const c = await ouvrirCompte(browser, "p-rolle-projektmanager", { pfad: "/projekte" });
  try {
    await c.page.waitForTimeout(10000);
    // Repérer les projets SIM-* et leur rang, puis ouvrir le premier SIM-C.
    out.sim = await c.page.evaluate(() => Array.from(document.querySelectorAll('[data-anker="projekte.projekt"]'))
      .map((e, i) => ({ i, t: (e.innerText || "").split("\n").slice(0, 3).join(" ").trim() }))
      .filter((x) => /SIM-[ABC]/.test(x.t))).catch(() => []);
    const cible = (out.sim.find((x) => /SIM-C/.test(x.t)) || {}).i;
    out.rang_simc = cible;
    if (cible !== undefined) {
      const el = c.page.locator('[data-anker="projekte.projekt"]').nth(cible);
      await el.scrollIntoViewIfNeeded().catch(() => {});
      await el.click({ timeout: 8000 }).catch((e) => { out.clic_echec = String(e.message).slice(0, 120); });
      await c.page.waitForTimeout(8000);
      const t = await c.page.locator("body").innerText().then((x) => x.replace(/\n{2,}/g, "\n")).catch(() => "");
      out.url = c.page.url();
      out.mots = {};
      for (const w of ["SIM-C", "Nachtrag", "Nachträge", "Kandidat", "frei erfassen", "für den Kunden", "PDF",
                       "einreichen", "eingereicht", "entschieden", "abgerechnet", "Bearbeiten", "Budget", "Soll", "Ist"]) {
        out.mots[w] = (t.match(new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi")) || []).length;
      }
      out.ancres = await c.page.evaluate(() => [...new Set(Array.from(document.querySelectorAll("[data-anker]"))
        .map((e) => e.getAttribute("data-anker")).filter((a) => a && /nachtrag|kandidat|pdf|projekt|status/i.test(a)))]).catch(() => []);
      // Le panneau du projet ouvert : son texte propre, sans le menu.
      out.panneau = await c.page.evaluate(() => {
        const n = Array.from(document.querySelectorAll("[data-anker]")).find((e) => /projekt/i.test(e.getAttribute("data-anker") || "") && (e.innerText || "").includes("SIM-C"));
        return n ? n.innerText.replace(/\n{2,}/g, "\n").slice(0, 2500) : null;
      }).catch(() => null);
      out.boutons = await c.page.evaluate(() => Array.from(document.querySelectorAll("button,[role=button]"))
        .map((e) => ({ a: e.getAttribute("data-anker"), t: (e.innerText || "").trim().slice(0, 50), off: e.disabled === true }))
        .filter((b) => b.t && /nachtrag|pdf|kandidat|erfass|einreich|status|kunde/i.test(b.t)).slice(0, 25)).catch(() => []);
      await c.page.screenshot({ path: join(dir, "pm-simc.png"), fullPage: true }).catch(() => {});
    }
  } finally { await fermerCompte(c).catch(() => {}); }
} catch (e) { out.echec = String((e && e.message) || e); console.log("ECHEC " + out.echec); }
finally { await browser.close().catch(() => {}); }
writeFileSync(join(dir, "chap19-simc.json"), JSON.stringify(out, null, 2));
console.log("SIM-* trouvés:", JSON.stringify(out.sim, null, 1));
console.log("rang SIM-C:", out.rang_simc, "url:", out.url);
console.log("mots:", JSON.stringify(out.mots));
console.log("ancres:", JSON.stringify(out.ancres));
console.log("boutons:", JSON.stringify(out.boutons, null, 1));
console.log("panneau:\n" + String(out.panneau || "").slice(0, 1500));
