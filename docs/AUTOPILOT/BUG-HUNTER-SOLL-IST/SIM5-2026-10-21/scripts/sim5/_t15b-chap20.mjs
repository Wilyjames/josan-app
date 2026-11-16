// ============================================================
//  T15-B · CHAPITRE 20 — S098 « Nous ouvrons le dossier du chantier »
//  (entrée du contrat : « Chaque profil de bureau → Baustellen-Postfach →
//  A puis B et C »).
//
//  On lit : (1) la LISTE COMPLÈTE des chantiers que le Postfach propose —
//  c'est elle qui dit si B et C existent dans le monde mesuré ; (2) pour
//  chaque chantier proposé, les portes du contrat (Akte, Checkliste,
//  Kontrolle vorbereiten) et les catégories rattachées. Lecture seule :
//  aucune pièce ajoutée, aucun bouton d'écriture cliqué (S098.P03 est donc
//  observé en PRÉSENCE/ABSENCE d'affordance, pas en écriture réelle — dit
//  comme tel dans le rendu).
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, nouveauGeste, abandonsDuGeste } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";

const PROFILS = ["p-rolle-einsatzleiter", "p-rolle-verwaltung", "p-rolle-statistiker"];
const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
const out = { chapitre: 20, instance: "S098", quand: new Date().toISOString(), lot: "T15-B", profils: {} };
try {
  for (const konto of PROFILS) {
    nouveauGeste(`S098-${konto}`);
    const dir = dossierPreuve("S098");
    const c = await ouvrirCompte(browser, konto, { pfad: "/postfach" });
    try {
      await c.page.waitForTimeout(9000);
      const rec = {};
      rec.build_servi = await c.page.evaluate(() => {
        const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
        const i = s.find((x) => /index-.*\.js/.test(x || "")); return i ? i.replace(/^.*\//, "") : null;
      }).catch(() => null);
      // Le sélecteur de chantier : son texte, puis on l'ouvre et on relève TOUT.
      const sel = c.page.locator('[data-anker="bau-postfach"]').first();
      rec.selecteur_present = await sel.count().then((n) => n > 0).catch(() => false);
      if (rec.selecteur_present) {
        rec.selecteur_texte = await sel.innerText().then((t) => t.replace(/\n{2,}/g, "\n").slice(0, 1200)).catch(() => null);
        // Ouvrir : <details>/<summary> ou bouton ▾
        await c.page.evaluate(() => {
          const e = document.querySelector('[data-anker="bau-postfach"]');
          if (!e) return;
          const d = e.closest("details") || e.querySelector("details");
          if (d) d.open = true;
          const s = e.querySelector("summary"); if (s) s.click();
        }).catch(() => {});
        await c.page.waitForTimeout(2500);
        rec.chantiers_proposes = await c.page.evaluate(() => {
          const e = document.querySelector('[data-anker="bau-postfach"]');
          if (!e) return [];
          const noeuds = Array.from(e.querySelectorAll("option,li,button,a,[role=option]"));
          const vus = noeuds.map((n) => (n.innerText || n.textContent || "").trim()).filter((t) => t && t.length < 160);
          return [...new Set(vus)].slice(0, 60);
        }).catch(() => []);
      }
      const texte = await c.page.locator("body").innerText().catch(() => "");
      rec.mots = {};
      for (const w of ["Muster A", "Muster B", "Muster C", "Musterstadt", "SIM-A", "SIM-B", "SIM-C", "U310", "VT2609"]) rec.mots[w] = (texte.match(new RegExp(w, "gi")) || []).length;
      for (const p of ["Akte", "Checkliste", "Kontrolle vorbereiten", "LEISTUNGSNACHWEISE", "KRAFTSTOFF", "MATERIAL", "FOTOS", "EREIGNISSE", "KOMMUNIKATION", "RECHNUNG"]) rec[`porte_${p.replace(/[^A-Za-z]/g, "_")}`] = texte.includes(p);
      rec.ancres_postfach = await c.page.evaluate(() => [...new Set(Array.from(document.querySelectorAll("[data-anker]"))
        .map((e) => e.getAttribute("data-anker")).filter((a) => a && /postfach|akte|checkliste|kontrolle/i.test(a)))]).catch(() => []);
      await c.page.screenshot({ path: join(dir, `${konto}-postfach.png`) }).catch(() => {});
      rec.abandons = abandonsDuGeste().length;
      out.profils[konto] = rec;
      console.log(`=== ${konto} build=${rec.build_servi}`);
      console.log(` selecteur: ${JSON.stringify(rec.selecteur_texte)}`);
      console.log(` chantiers proposes: ${JSON.stringify(rec.chantiers_proposes)}`);
      console.log(` mots: ${JSON.stringify(rec.mots)}`);
      console.log(` portes: ${Object.entries(rec).filter(([k]) => k.startsWith("porte_")).map(([k, v]) => k.replace("porte_", "") + "=" + v).join(" ")}`);
    } finally { await fermerCompte(c).catch(() => {}); }
  }
} catch (e) { out.echec = String((e && e.message) || e); console.log("ECHEC " + out.echec); }
finally { await browser.close().catch(() => {}); }
writeFileSync(join(dossierPreuve("S098"), "chap20.json"), JSON.stringify(out, null, 2));
console.log("journal écrit");
