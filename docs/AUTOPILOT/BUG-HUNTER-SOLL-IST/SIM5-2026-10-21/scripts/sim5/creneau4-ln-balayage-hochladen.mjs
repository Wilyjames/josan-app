// ============================================================
//  TRAIN LN · créneau n°4 (relais sans horloge, apres "Lohn : creneau
//  rendu") — UNE SEULE connexion p-rolle-lnb : build_servi d'abord, puis
//  le balayage general (ordre 5) + le geste "LN selbst hochladen"
//  (data-anker lnb-ln-hochladen, LnManagementView.jsx) qui NE depend PAS
//  de personnel affecte (S028 toujours bloque, verifie par git avant
//  d'ouvrir — pas rejoue ici).
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, hausInDerSeite } from "./aides.mjs";

// MAJ 22.10 23h5x (reel, via sim5/kampagne) : train 2 pose (SUITE VERTE
// cc61e6dc6, 23h36 reel) -- build attendu desormais index-6_SYAMZ3.js.
const BUILD_ATTENDU = "index-6_SYAMZ3.js";

async function buildServi(page) {
  return page.evaluate(() => {
    const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
    const idx = s.find((x) => /index-.*\.js/.test(x || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

async function attendreMaison(page, timeoutMs = 90000) {
  const deadline = Date.now() + timeoutMs;
  let h = await page.evaluate(hausInDerSeite).catch(() => ({}));
  while (!h.haus && !h.profilwahl && !h.formular && Date.now() < deadline) {
    await page.waitForTimeout(1000);
    h = await page.evaluate(hausInDerSeite).catch(() => ({}));
  }
  return h;
}

async function visiter(page, dir, ecrans) {
  const out = {};
  for (const ec of ecrans) {
    const lien = page.locator("nav a, nav button, aside a, aside button", { hasText: ec.lien }).first();
    const present = await lien.count();
    const entree = { present };
    if (present) {
      await lien.click();
      await page.waitForTimeout(2000);
      const deadline = Date.now() + 20000;
      while ((await page.locator(".skel-karte, [aria-busy='true']").count()) > 0 && Date.now() < deadline) {
        await page.waitForTimeout(1000);
      }
      await page.waitForTimeout(500);
      entree.texte = await page.locator("main, #root, body").first().innerText({ timeout: 5000 }).catch(() => null);
      if (ec.lien === "Leistungsnachweise") {
        entree.hochladen_bouton = await page.locator('[data-anker="lnb-ln-hochladen"]').count();
        if (entree.hochladen_bouton > 0) {
          entree.hochladen_visible = await page.locator('[data-anker="lnb-ln-hochladen"]').first().isVisible().catch(() => false);
          entree.hochladen_enabled = await page.locator('[data-anker="lnb-ln-hochladen"]').first().isEnabled().catch(() => false);
        }
        entree.kasten_count = await page.locator('[class*="kasten"], [data-testid*="kasten"]').count().catch(() => 0);
      }
      await page.screenshot({ path: join(dir, `${ec.fichier}.png`), fullPage: true }).catch(() => {});
    }
    out[ec.lien] = entree;
    console.log(`  -- ${ec.lien} : present=${present}${entree.hochladen_bouton !== undefined ? ", hochladen=" + entree.hochladen_bouton : ""}`);
  }
  return out;
}

async function main() {
  const t0 = new Date().toISOString();
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const out = { konto: "p-rolle-lnb", creneau: "relais n4 (LN+Statistik)", ouverture_reelle_utc: t0 };
  const dir = dossierPreuve("CRENEAU4-LN-BALAYAGE");
  let c;
  try {
    c = await ouvrirCompte(browser, "p-rolle-lnb", { pfad: "/" });
    out.maison = await attendreMaison(c.page, 90000);
    out.build_servi = await buildServi(c.page);
    console.log("build_servi =", out.build_servi, "(attendu", BUILD_ATTENDU + ")");
    if (out.build_servi !== BUILD_ATTENDU) {
      out.arret_immediat = `build_servi (${out.build_servi}) != attendu (${BUILD_ATTENDU}) — AUCUNE mesure jouee, conforme a la consigne.`;
      console.log("ARRET:", out.arret_immediat);
    } else {
      await c.page.waitForTimeout(1500);
      out.liens_disponibles = await c.page.locator("nav a, nav button, aside a, aside button").evaluateAll((els) =>
        els.map((e) => (e.textContent || "").replace(/\s+/g, " ").trim()).filter(Boolean));
      await c.page.screenshot({ path: join(dir, "00-atterrissage.png"), fullPage: true }).catch(() => {});
      out.ecrans = await visiter(c.page, dir, [
        { lien: "Leistungsnachweise", fichier: "leistungsnachweise" },
        { lien: "Wochen-Übersicht", fichier: "wochen-uebersicht" },
        { lien: "Wochenbilanz", fichier: "wochenbilanz" },
        { lien: "Baustellen-Postfach", fichier: "baustellen-postfach" },
        { lien: "Datencenter", fichier: "datencenter" },
        { lien: "Mitteilungen", fichier: "mitteilungen" },
        { lien: "Meine Aufgaben", fichier: "meine-aufgaben" },
        { lien: "Speicher", fichier: "speicher" },
        { lien: "Abweichungen & Maßnahmen", fichier: "abweichungen" },
      ]);
    }
  } catch (e) { out.erreur = e.message; out.stack = e.stack; }
  finally {
    if (c) await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  out.fermeture_reelle_utc = new Date().toISOString();
  const pfad = join(dir, `releve-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(out, null, 2) + "\n");
  console.log("ECRIT:", pfad);
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
