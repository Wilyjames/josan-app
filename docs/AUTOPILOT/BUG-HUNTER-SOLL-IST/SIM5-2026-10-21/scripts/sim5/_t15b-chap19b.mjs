// T15-B · CH19 — le contenu réel de « Projekte & Nachträge » : quels projets
// existent, et qu'offre un projet ouvert ? Lecture seule (on ouvre, on lit ;
// aucun Nachtrag créé, aucun statut soumis, aucun PDF produit).
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, nouveauGeste } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";

const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
const out = { chapitre: 19, sujet: "contenu de Projekte & Nachtraege", quand: new Date().toISOString() };
const dir = dossierPreuve("S096-S097");
try {
  nouveauGeste("S096-contenu");
  const c = await ouvrirCompte(browser, "p-rolle-projektmanager", { pfad: "/projekte" });
  try {
    await c.page.waitForTimeout(10000);
    out.projets = await c.page.evaluate(() => Array.from(document.querySelectorAll('[data-anker="projekte.projekt"]'))
      .map((e) => (e.innerText || "").replace(/\n{2,}/g, " | ").trim().slice(0, 300))).catch(() => []);
    // Le contenu principal, sans le menu de gauche.
    out.contenu = await c.page.evaluate(() => {
      const cand = ["main", "[role=main]", ".schirm", ".inhalt", "#inhalt"];
      for (const s of cand) { const e = document.querySelector(s); if (e && (e.innerText || "").length > 200) return e.innerText.replace(/\n{2,}/g, "\n").slice(0, 3000); }
      return null;
    }).catch(() => null);
    await c.page.screenshot({ path: join(dir, "pm-projekte-contenu.png"), fullPage: true }).catch(() => {});
    // Ouvrir le premier projet, s'il y en a un.
    const p1 = c.page.locator('[data-anker="projekte.projekt"]').first();
    if (await p1.count().then((n) => n > 0).catch(() => false)) {
      await p1.click({ timeout: 8000 }).catch(() => {});
      await c.page.waitForTimeout(7000);
      out.projet_ouvert = {
        url: c.page.url(),
        texte: await c.page.locator("body").innerText().then((t) => t.replace(/\n{2,}/g, "\n")).catch(() => ""),
      };
      const t = out.projet_ouvert.texte || "";
      out.projet_ouvert.mots = {};
      for (const w of ["Nachtrag", "Nachträge", "Kandidat", "frei erfassen", "für den Kunden", "PDF", "einreichen", "Status", "Bearbeiten"]) {
        out.projet_ouvert.mots[w] = (t.match(new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi")) || []).length;
      }
      out.projet_ouvert.ancres = await c.page.evaluate(() => [...new Set(Array.from(document.querySelectorAll("[data-anker]"))
        .map((e) => e.getAttribute("data-anker")).filter((a) => a && /nachtrag|kandidat|pdf|projekt/i.test(a)))]).catch(() => []);
      out.projet_ouvert.texte = t.slice(0, 2500);
      await c.page.screenshot({ path: join(dir, "pm-projet-ouvert.png"), fullPage: true }).catch(() => {});
    }
  } finally { await fermerCompte(c).catch(() => {}); }
} catch (e) { out.echec = String((e && e.message) || e); console.log("ECHEC " + out.echec); }
finally { await browser.close().catch(() => {}); }
writeFileSync(join(dir, "chap19-projekte.json"), JSON.stringify(out, null, 2));
console.log("projets:", JSON.stringify(out.projets, null, 1));
console.log("contenu (1200):\n" + String(out.contenu || "").slice(0, 1200));
if (out.projet_ouvert) { console.log("--- projet ouvert:", out.projet_ouvert.url); console.log("mots:", JSON.stringify(out.projet_ouvert.mots)); console.log("ancres:", JSON.stringify(out.projet_ouvert.ancres)); }
