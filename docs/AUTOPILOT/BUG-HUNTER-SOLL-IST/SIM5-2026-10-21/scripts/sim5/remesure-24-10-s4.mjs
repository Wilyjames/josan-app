// ============================================================
//  SIM5-2026-10-21 · S4 · RE-MESURE DU 24.10 — p-rolle-fuhrpark, p-rolle-material.
//  Lecture seule autant que possible ; une seule écriture volontaire
//  (test X04, Kfz-Kosten datée 2026-09, pour prouver le refus de mois clos).
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  ouvrirCompte, fermerCompte, resoudreCheminChromium,
} from "./comptes.mjs";

const ICI = fileURLToPath(new URL(".", import.meta.url));
const RUN_DIR = join(ICI, "..", "..");
const OUT_DIR = join(RUN_DIR, "RUN", "REMESURE-24-10", "S4");
const EV_DIR = join(RUN_DIR, "evidence", "REMESURE-24-10-S4");
mkdirSync(OUT_DIR, { recursive: true });
mkdirSync(EV_DIR, { recursive: true });

const resultats = { quand: new Date().toISOString(), build_servi: null, material: {}, fuhrpark: {} };

async function buildServi(page) {
  try {
    return await page.evaluate(() => {
      const s = [...document.scripts].map((x) => x.src).find((u) => /assets\/index-.*\.js/.test(u));
      return s ? s.split("/").pop() : null;
    });
  } catch { return null; }
}

async function captureFull(page, nom) {
  const p = join(EV_DIR, `${nom}.png`);
  try { await page.screenshot({ path: p, fullPage: false }); } catch {}
  return p;
}

async function texteDeLaPage(page) {
  try { return await page.evaluate(() => document.body.innerText); } catch { return ""; }
}

/** Attend la maison posée (barre latérale) jusqu'à `timeoutMs`, par pas de
 *  500 ms — jamais la seule disparition de « WIRD GELADEN » (HARNAIS-NOTES.md). */
async function attendreMaison(page, { timeoutMs = 60000, taktMs = 500 } = {}) {
  const { hausInDerSeite, wiederholtPruefen } = await import("../../../../../../scripts/v10/lauf4/ecran/seite.mjs");
  return wiederholtPruefen(async () => {
    const h = await page.evaluate(hausInDerSeite).catch(() => ({ haus: false }));
    return { ok: h.haus, ...h };
  }, { timeoutMs, taktMs });
}

/** Attend que le PANNEAU DE CONTENU ait fini de charger (pas seulement la
 *  maison/barre latérale) : « Wird geladen » disparu du corps de page. */
async function attendreContenu(page, { timeoutMs = 40000, taktMs = 1000 } = {}) {
  const depart = Date.now();
  let dernier = null;
  while (Date.now() - depart < timeoutMs) {
    dernier = await page.evaluate(() => document.body.innerText).catch(() => "");
    if (!/Wird geladen/i.test(dernier)) return { ok: true, texte: dernier };
    await new Promise((r) => setTimeout(r, taktMs));
  }
  return { ok: false, texte: dernier, grund: "« Wird geladen » toujours affiché après le budget" };
}

async function listerCommandesIcones(page) {
  try {
    return await page.evaluate(() => [...document.querySelectorAll("button, a")]
      .map((b) => ({
        texte: (b.innerText || "").trim().slice(0, 40),
        titre: b.getAttribute("title") || b.getAttribute("aria-label") || "",
        anker: b.getAttribute("data-anker") || b.getAttribute("data-testid") || "",
      }))
      .filter((x) => /export|download|herunterlad|csv|xlsx|xls|pdf/i.test(x.texte + " " + x.titre + " " + x.anker)));
  } catch { return []; }
}

async function mesureMaterial(browser) {
  const r = {};
  const { context, page, konto } = await ouvrirCompte(browser, "p-rolle-material", { pfad: "/material" });
  try {
    r.maison = await attendreMaison(page);
    r.contenu = await attendreContenu(page);
    r.build_servi = await buildServi(page);
    r.texte_defaut = (await texteDeLaPage(page)).slice(0, 10000);
    await captureFull(page, "material-defaut");

    // Onglets réels de la coque (data-anker^="mat-")
    r.onglets = await page.evaluate(() => [...document.querySelectorAll('[data-anker^="mat-volet-"]')]
      .map((e) => ({ anker: e.getAttribute("data-anker"), texte: (e.innerText || "").trim() })));

    // Lager-Abgleich (clause 555, 7e onglet)
    const abgleich = page.locator('[data-anker="mat-volet-abgleich"]').first();
    if (await abgleich.count().catch(() => 0)) {
      await abgleich.click().catch(() => {});
      await page.waitForTimeout(2000);
      r.lager_abgleich_texte = (await texteDeLaPage(page)).slice(0, 10000);
      await captureFull(page, "material-lager-abgleich");
    } else {
      r.lager_abgleich_texte = null;
      r.lager_abgleich_absent = true;
    }

    // Retour à l'onglet par défaut (Bestand & Radar) pour lire l'inventaire
    const bestand = page.locator('[data-anker="mat-volet-bestand"], [data-anker="mat-volet-radar"]').first();
    if (await bestand.count().catch(() => 0)) { await bestand.click().catch(() => {}); await page.waitForTimeout(1500); }
    r.inventaire_lignes = await page.evaluate(() => [...document.querySelectorAll("tr")]
      .map((tr) => (tr.innerText || "").replace(/\s+/g, " ").trim())
      .filter((t) => t && /MAT-DUR|Stück|m\b/.test(t)));
    await captureFull(page, "material-inventaire");

    r.commandes_export_candidates = await listerCommandesIcones(page);
  } catch (e) { r.erreur = e.message; }
  finally { await fermerCompte({ context, konto }); }
  return r;
}

async function mesureFuhrpark(browser) {
  const r = {};
  const { context, page, konto } = await ouvrirCompte(browser, "p-rolle-fuhrpark", { pfad: "/fzliste" });
  try {
    r.maison = await attendreMaison(page);
    r.contenu = await attendreContenu(page);
    r.build_servi = await buildServi(page);
    r.fzliste_texte = (await texteDeLaPage(page)).slice(0, 10000);
    await captureFull(page, "fzliste");
    r.fzliste_vehicules = await page.evaluate(() => [...document.querySelectorAll("tr")]
      .map((tr) => (tr.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean));
    r.fzliste_commandes_export = await listerCommandesIcones(page);

    // --- fzkosten : X04 (mois clos 2026-09) ---
    const { navigieren } = await import("../../../../../../scripts/v10/lauf4/ecran/seite.mjs");
    const navK = await navigieren(page, "/fzkosten");
    r.nav_fzkosten = navK;
    await attendreMaison(page, { timeoutMs: 30000 });
    r.fzkosten_contenu = await attendreContenu(page);
    r.fzkosten_texte_avant = (await texteDeLaPage(page)).slice(0, 10000);
    await captureFull(page, "fzkosten-avant");
    r.fzkosten_commandes_export = await listerCommandesIcones(page);

    const ouvrirForm = page.locator("button", { hasText: "Kfz-Kosten" }).first();
    if (await ouvrirForm.count().catch(() => 0)) {
      await ouvrirForm.click().catch(() => {});
      await page.waitForTimeout(800);
      const conteneur = page.locator('[data-anker="fuhrpark-kfzkosten-erfassen"]').first();
      if (await conteneur.count().catch(() => 0)) {
        const betrag = conteneur.locator("input[type=number]").first();
        const datumInp = conteneur.locator("input").last();
        await betrag.fill("12.00").catch(() => {});
        // Le champ Datum (DatumFeld) : on tente un input direct, type date ou texte.
        const datumCandidats = conteneur.locator("input[type=date], input[type=text]");
        const nDatum = await datumCandidats.count().catch(() => 0);
        let datumRempli = false;
        for (let i = 0; i < nDatum; i++) {
          const el = datumCandidats.nth(i);
          const type = await el.getAttribute("type").catch(() => null);
          if (type === "date") { await el.fill("2026-09-15").catch(() => {}); datumRempli = true; break; }
        }
        if (!datumRempli && nDatum) { await datumCandidats.last().fill("2026-09-15").catch(() => {}); datumRempli = true; }
        r.x04_datum_rempli = datumRempli;
        await captureFull(page, "fzkosten-x04-formulaire-rempli");
        const speichern = conteneur.locator("button", { hasText: "Speichern" }).first();
        if (await speichern.count().catch(() => 0)) {
          await speichern.click().catch(() => {});
          await page.waitForTimeout(2500);
          const { toastsHolen } = await import("../../../../../../scripts/v10/lauf4/ecran/seite.mjs");
          r.x04_toasts = await toastsHolen(page).catch((e) => ({ erreur: e.message }));
          await captureFull(page, "fzkosten-x04-apres-speichern");
        } else { r.x04_bouton_speichern_absent = true; }
      } else { r.x04_conteneur_absent = true; }
    } else { r.x04_bouton_ouvrir_absent = true; }
    r.fzkosten_texte_apres = (await texteDeLaPage(page)).slice(0, 10000);

    // --- fzfahrten ---
    const navF = await navigieren(page, "/fzfahrten");
    r.nav_fzfahrten = navF;
    await attendreMaison(page, { timeoutMs: 30000 });
    await attendreContenu(page);
    r.fzfahrten_texte = (await texteDeLaPage(page)).slice(0, 10000);
    await captureFull(page, "fzfahrten");
    r.fzfahrten_commandes_export = await listerCommandesIcones(page);

    // --- datencenter ---
    const navD = await navigieren(page, "/datencenter");
    r.nav_datencenter = navD;
    await attendreMaison(page, { timeoutMs: 30000 });
    await attendreContenu(page);
    r.datencenter_texte = (await texteDeLaPage(page)).slice(0, 10000);
    await captureFull(page, "datencenter-depuis-fuhrpark");
  } catch (e) { r.erreur = e.message; }
  finally { await fermerCompte({ context, konto }); }
  return r;
}

(async () => {
  const { chromium } = await import("@playwright/test");
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  try {
    resultats.material = await mesureMaterial(browser);
    resultats.fuhrpark = await mesureFuhrpark(browser);
  } finally { await browser.close().catch(() => {}); }
  const out = join(OUT_DIR, `remesure-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(out, JSON.stringify(resultats, null, 2));
  console.log("ÉCRIT:", out);
  console.log("EXIT=0");
})().catch((e) => { console.error("remesure-24-10-s4.mjs :", e.message); console.log("EXIT=1"); process.exit(1); });
