// ============================================================
//  SIM5-2026-10-21 · CHAPITRE 13 (train Fahrgemeinschaft) — EXPLORATION.
//  Ouvre p-rolle-fahrgemeinschaft sur /fahrgemeinschaft, relève l'état réel
//  avant tout geste : Baustelle disponibles, véhicules (Fuhrpark, ch11),
//  séjours actifs (Unterkunft, ch12), vorschlaege déjà présents.
// ============================================================
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, nouveauGeste } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser } from "./aides.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

async function main() {
  const hotes = supabaseHosts();
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  nouveauGeste("kap13:explore");
  const out = {};
  try {
    const c = await ouvrirCompte(browser, "p-rolle-fahrgemeinschaft", { pfad: "/fahrgemeinschaft" });
    const ecritures = [];
    const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
    try {
      out.build_servi = await lireBuild(c.page);
      await c.page.locator('[data-anker="fg.reiter-fahrten"]').first().waitFor({ state: "visible", timeout: 30000 });
      await c.page.waitForTimeout(800);
      out.url_apres_chargement = c.page.url();
      out.pathname = await c.page.evaluate(() => location.pathname);
      out.titre_section = await c.page.locator('[data-anker="fg.vorschlaege"]').count();

      // Onglets visibles
      out.onglets = await c.page.evaluate(() => {
        const els = Array.from(document.querySelectorAll('[data-anker^="fg.reiter-"]'));
        return els.map((e) => ({ anker: e.getAttribute("data-anker"), texte: e.innerText.trim(), classe: e.className }));
      });

      // Baustelle select (JosanWahl) : options visibles
      const baustelleBtn = c.page.locator('[data-anker="fg.baustelle-wahl"] .jw-knopf, [data-anker="fg.baustelle-wahl"]').first();
      out.baustelle_wahl_present = await baustelleBtn.count();
      if (out.baustelle_wahl_present) {
        out.baustelle_wahl_texte = await baustelleBtn.innerText().catch(() => null);
        await baustelleBtn.click().catch(() => {});
        await c.page.waitForTimeout(500);
        out.baustelle_options = await c.page.evaluate(() => {
          const feuilles = Array.from(document.querySelectorAll('[data-anker="fg.baustelle-wahl.blatt"] [role="option"], [data-anker="fg.baustelle-wahl.blatt"] li, [data-anker="fg.baustelle-wahl.blatt"] button'));
          if (feuilles.length) return feuilles.map((e) => e.innerText.trim()).filter(Boolean);
          // repli : toute feuille ouverte visible
          const toutesFeuilles = Array.from(document.querySelectorAll('[class*="jw-blatt"]'));
          return toutesFeuilles.map((f) => f.innerText.trim()).filter(Boolean);
        });
        await c.page.keyboard.press("Escape").catch(() => {});
      }

      // Vorschläge déjà présents ?
      out.vorschlaege_cartes = await c.page.locator('[data-anker="fg.vorschlag"]').count();
      out.nicht_optimiert_hint = await c.page.locator('[data-anker="fg.szenarien-nicht-geprueft"]').count();

      await c.page.locator('[data-anker="fg.vorschlaege"]').screenshot({ path: join(dossierPreuve("S064"), "vorschlaege-etat-initial.png") }).catch((e) => { out.capture_vorschlaege_erreur = e.message; });

      // Onglet Fahrten : véhicules (Fuhrpark) et mitarbeiter disponibles
      await c.page.locator('[data-anker="fg.reiter-fahrten"]').click();
      await c.page.waitForTimeout(800);
      out.fahrten_existantes = await c.page.locator(".uk-karte .uk-kopf .uk-name").count();

      // Filtre AVANT de rendre : toute table de personnes se filtre sur les
      // employes du jeu avant lecture/capture (CONSIGNES-SIM5.md §7) --
      // jamais la liste entiere d'un selecteur qui porte des fiches reelles
      // du staging partage (incident trouve et corrige le 22.10, cf.
      // INCIDENT-TRAINFG-* dans BLANCS.jsonl).
      // Les vehicules (Fuhrpark) ne sont pas des personnes : le filtre §7
      // ne les concerne pas, seul le selecteur Fahrer porte des fiches de
      // personnes reelles du staging partage.
      const JEU_PERSONNES = new Set(["Alice Muster", "Benoit Muster", "Cem Muster", "Daria Muster", "Elena Beispiel", "— Fahrer —"]);
      async function josanWahlOptions(labelTexteExact, { filtrerPersonnes } = {}) {
        const label = c.page.locator("label", { hasText: labelTexteExact }).filter({ has: c.page.locator(".jw-knopf") }).first();
        const n = await label.count();
        if (!n) return { trouve: false };
        const knopf = label.locator(".jw-knopf").first();
        await knopf.click();
        await c.page.waitForTimeout(300);
        const toutes = await c.page.locator(".jw-blatt.jw-schwebt, .jw-blatt").first().locator("button.jw-zeile").evaluateAll(
          (els) => els.map((e) => ({ texte: e.querySelector(".jw-zeile-t")?.textContent?.trim(), valeur: e.getAttribute("data-wert"), gesperre: e.disabled })));
        await c.page.keyboard.press("Escape").catch(() => {});
        if (!filtrerPersonnes) return { trouve: true, total_options: toutes.length, options: toutes };
        const filtre = toutes.filter((o) => JEU_PERSONNES.has(o.texte));
        return { trouve: true, total_options: toutes.length, options: filtre };
      }
      out.fahrer_options = await josanWahlOptions("Fahrer", { filtrerPersonnes: true }).catch((e) => ({ trouve: false, erreur: e.message }));
      out.fahrzeuge_options = await josanWahlOptions("Fahrzeug").catch((e) => ({ trouve: false, erreur: e.message }));
      out.baustelle_datalist = await c.page.evaluate(() => {
        const dl = document.getElementById("fg-baustellen");
        return dl ? Array.from(dl.options).map((o) => o.value) : [];
      });
      await c.page.locator("section.sec").first().screenshot({ path: join(dossierPreuve("S065"), "fahrten-etat-initial.png") }).catch((e) => { out.capture_fahrten_erreur = e.message; });

      out.ecritures_de_chargement = ecritures;
    } finally {
      off();
      await fermerCompte(c);
    }
  } catch (e) {
    out.erreur = e.message;
  } finally {
    await browser.close().catch(() => {});
  }
  writeFileSync(join(dossierPreuve("S064"), "..", "kap13-explore-resultat.json"), JSON.stringify(out, null, 2));
  console.log(JSON.stringify(out, null, 2));
}

main().catch((e) => { console.error("kap13-explore.mjs :", e.message); process.exit(2); });
