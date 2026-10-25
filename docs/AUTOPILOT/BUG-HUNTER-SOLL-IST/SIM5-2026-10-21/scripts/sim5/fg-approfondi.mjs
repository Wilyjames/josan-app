// ============================================================
//  SIM5-2026-10-21 · train Fahrgemeinschaft · APPROFONDISSEMENT.
//  Lecture SEULE : relit en detail les ecrans operationnellement utiles au
//  chapitre 13 (fzliste, fzzuord, fahrgemeinschaft x2 onglets, plan sur la
//  KW45 reelle de la fixture) maintenant que le train Fuhrpark a cree les
//  vehicules SIM5-VA/VB/VC et que S1-planung a repose A/B/C sur KW45.
// ============================================================
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, nouveauGeste } from "./comptes.mjs";
import { dossierPreuve, hausInDerSeite, wiederholtPruefen, refusGelesen, navigieren } from "./aides.mjs";

async function contenuApres(page, marqueur = "Link kopieren") {
  const t = await page.evaluate(() => { const m = document.querySelector("main.main"); return m ? m.innerText : document.body.innerText; }).catch(() => "");
  const i = t.indexOf(marqueur);
  return (i >= 0 ? t.slice(i + marqueur.length) : t).trim().split("\n").map((s) => s.trim()).filter(Boolean);
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  nouveauGeste("fg:approfondi");
  const out = {};
  try {
    const c = await ouvrirCompte(browser, "p-rolle-fahrgemeinschaft", { pfad: "/" });
    try {
      out.build_servi = await c.page.evaluate(() => {
        const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
        const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
        return idx ? idx.replace(/^.*\//, "") : null;
      }).catch(() => null);
      await wiederholtPruefen(async () => {
        const h = await c.page.evaluate(hausInDerSeite).catch(() => ({}));
        return { ok: !!h.haus, ...h };
      }, { timeoutMs: 90000, taktMs: 1000 });

      // 1) Fahrzeugliste — vehicules (pas des personnes, lecture complete permise)
      const nFz = await navigieren(c.page, "/fzliste", { haltenMs: 2500 });
      out.fzliste_nav = nFz;
      out.fzliste_contenu = await contenuApres(c.page);
      await c.page.screenshot({ path: join(dossierPreuve("fg-balayage"), "fzliste-complet.png"), fullPage: false }).catch(() => {});

      // 2) Auto <-> Mitarbeiter — affectations vehicule/salarie, deja vu par Fuhrpark
      //    (noms des 5 salaries du jeu uniquement attendus, jamais une fiche hors jeu)
      const nFzz = await navigieren(c.page, "/fzzuord", { haltenMs: 2500 });
      out.fzzuord_nav = nFzz;
      out.fzzuord_contenu = await contenuApres(c.page);
      await c.page.screenshot({ path: join(dossierPreuve("fg-balayage"), "fzzuord-complet.png"), fullPage: false }).catch(() => {});

      // 3) Fahrgemeinschaft — Vorschlaege : le selecteur Baustelle porte-t-il
      //    desormais Musterstadt A/B/C ?
      const nFg = await navigieren(c.page, "/fahrgemeinschaft", { haltenMs: 2500 });
      out.fahrgemeinschaft_nav = nFg;
      const baustelleBtn = c.page.locator('[data-anker="fg.baustelle-wahl"] .jw-knopf, [data-anker="fg.baustelle-wahl"]').first();
      out.fg_baustelle_wahl_present = await baustelleBtn.count();
      if (out.fg_baustelle_wahl_present) {
        await baustelleBtn.click().catch(() => {});
        await c.page.waitForTimeout(600);
        out.fg_baustelle_options = await c.page.evaluate(() => {
          const feuilles = Array.from(document.querySelectorAll('[data-anker="fg.baustelle-wahl.blatt"] [role="option"], [data-anker="fg.baustelle-wahl.blatt"] li, [data-anker="fg.baustelle-wahl.blatt"] button'));
          if (feuilles.length) return feuilles.map((e) => e.innerText.trim()).filter(Boolean);
          const toutesFeuilles = Array.from(document.querySelectorAll('[class*="jw-blatt"]'));
          return toutesFeuilles.map((f) => f.innerText.trim()).filter(Boolean);
        });
        await c.page.keyboard.press("Escape").catch(() => {});
      }
      await c.page.screenshot({ path: join(dossierPreuve("S064"), "vorschlaege-reprise.png"), fullPage: false }).catch(() => {});

      // 4) Onglet Fahrten : vehicule JosanWahl
      await c.page.locator('[data-anker="fg.reiter-fahrten"]').click().catch(() => {});
      await c.page.waitForTimeout(800);
      async function josanWahlOptions(labelTexteExact) {
        const label = c.page.locator("label", { hasText: labelTexteExact }).filter({ has: c.page.locator(".jw-knopf") }).first();
        const n = await label.count();
        if (!n) return { trouve: false };
        const knopf = label.locator(".jw-knopf").first();
        await knopf.click();
        await c.page.waitForTimeout(300);
        const toutes = await c.page.locator(".jw-blatt.jw-schwebt, .jw-blatt").first().locator("button.jw-zeile").evaluateAll(
          (els) => els.map((e) => ({ texte: e.querySelector(".jw-zeile-t")?.textContent?.trim(), valeur: e.getAttribute("data-wert"), gesperre: e.disabled })));
        await c.page.keyboard.press("Escape").catch(() => {});
        // Filtre AVANT de rendre : toute table de personnes se filtre sur les
        // 5 employes du jeu avant lecture/capture (CONSIGNES-SIM5.md §7) —
        // jamais la liste entiere d'un selecteur qui porte des fiches reelles.
        const JEU = new Set(["Alice Muster", "Benoit Muster", "Cem Muster", "Daria Muster", "Elena Beispiel", "— Fahrer —", "— Fahrzeug —", "Privatauto"]);
        const filtre = toutes.filter((o) => JEU.has(o.texte));
        return { trouve: true, total_options: toutes.length, options: filtre };
      }
      out.fg_fahrer_options = await josanWahlOptions("Fahrer").catch((e) => ({ trouve: false, erreur: e.message }));
      out.fg_fahrzeuge_options = await josanWahlOptions("Fahrzeug").catch((e) => ({ trouve: false, erreur: e.message }));
      out.fg_baustelle_datalist = await c.page.evaluate(() => {
        const dl = document.getElementById("fg-baustellen");
        return dl ? Array.from(dl.options).map((o) => o.value) : [];
      });
      await c.page.screenshot({ path: join(dossierPreuve("S065"), "fahrten-reprise.png"), fullPage: false }).catch(() => {});

      // 5) Wochenplan sur la KW45 reelle de la fixture (02.11-06.11.2026)
      const nPlan = await navigieren(c.page, "/plan/kw45-2026", { haltenMs: 2500 });
      out.plan_kw45_nav = nPlan;
      out.plan_kw45_refus = await refusGelesen(c.page).catch(() => null);
      out.plan_kw45_pathname = await c.page.evaluate(() => location.pathname);
      out.plan_kw45_entete = await c.page.evaluate(() => {
        const m = document.querySelector("main.main");
        return m ? m.innerText.slice(0, 300) : "";
      }).catch(() => "");
      await c.page.screenshot({ path: join(dossierPreuve("fg-balayage"), "plan-kw45.png"), fullPage: false }).catch(() => {});
    } finally {
      await fermerCompte(c);
    }
  } catch (e) {
    out.erreur = e.message;
  } finally {
    await browser.close().catch(() => {});
  }
  writeFileSync(join(dossierPreuve("fg-balayage"), "approfondi-resultat.json"), JSON.stringify(out, null, 2));
  console.log(JSON.stringify(out, null, 2));
}

main().catch((e) => { console.error("fg-approfondi.mjs :", e.message); process.exit(2); });
