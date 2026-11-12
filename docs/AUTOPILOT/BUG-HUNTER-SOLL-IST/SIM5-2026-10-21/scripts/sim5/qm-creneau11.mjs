// SIM5-2026-10-21 · TRAIN QM · CRÉNEAU 11 (relais, après « Unterkunft :
// créneau rendu »). UNE SEULE CONNEXION. Ordre : (1) build_servi en premier,
// s'arrêter si différent d'index-Bm9QYjqY.js ; (2) Soll du chapitre 21-22
// (reprise rapide : postfach/Checkliste sur A/B/C, abweichungen) ; (3) clause
// 244 (déjà prouvée en code — confirmation écran si le temps le permet) ;
// (4) ordre de le propriétaire 21h05 : âge des demandes Urlaub/Tankanfragen visible
// pour qm + geste « Nachfassen » — à VÉRIFIER, probablement absent (A14-like,
// pas encore construit par O6, droits "antr"/"fuel" eux-mêmes en cours
// d'octroi). Une 503/429/requête pendante -> BLOCKED_ENV avec preuve, on
// rend le créneau, pas d'insistance.
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { hausInDerSeite, navigieren, dossierPreuve } from "./aides.mjs";
import { join } from "node:path";

const BUILD_ATTENDU = "index-Bm9QYjqY.js";
const texte = async (page) => (await page.locator("body").innerText()).replace(/\s+/g, " ").trim();
const attendre = async (page, timeoutMs = 45000) => {
  let h = await page.evaluate(hausInDerSeite);
  const fin = Date.now() + timeoutMs;
  while (!h.haus && !h.formular && Date.now() < fin) { await page.waitForTimeout(1000); h = await page.evaluate(hausInDerSeite); }
  return h;
};

(async () => {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  let c;
  const out = { horodatage_debut_utc: new Date().toISOString() };
  const dir = dossierPreuve("CRENEAU-11-QM");
  try {
    c = await ouvrirCompte(browser, "p-rolle-qm", { pfad: "/qmcockpit" });
    const h0 = await attendre(c.page, 60000);
    out.arrive = !!(h0.haus || h0.formular);
    const buildVu = await c.page.evaluate(() => {
      const s = Array.from(document.querySelectorAll('script[src]')).map((e) => e.getAttribute("src") || "");
      return s.find((x) => /index-.*\.js/.test(x)) || null;
    });
    out.build_servi_vu = buildVu;
    out.build_conforme = buildVu ? buildVu.includes(BUILD_ATTENDU) : null;
    await c.page.screenshot({ path: join(dir, "0-qmcockpit.png"), fullPage: true }).catch(() => {});
    if (!out.arrive) {
      out.ARRET = "Le socle n'a pas chargé (haus/formular jamais vrai) — BLOCKED_ENV, créneau rendu sans autre essai.";
      console.log(JSON.stringify(out, null, 2));
      return;
    }
    if (buildVu && !out.build_conforme) {
      out.ARRET = `build_servi vu (${buildVu}) ne correspond pas à ${BUILD_ATTENDU} : arrêt, à relire par la coordination avant de traiter quoi que ce soit comme acquis.`;
      console.log(JSON.stringify(out, null, 2));
      return;
    }

    // --- Soll chapitre 21 : Checkliste sur A/B/C (S028 a-t-il avancé ?) ---
    const navPostfach = await navigieren(c.page, "/postfach");
    out.nav_postfach = navPostfach;
    await attendre(c.page, 30000);
    await c.page.waitForTimeout(1000);
    const champ = c.page.locator('input[placeholder*="Baustelle"]').first();
    await champ.fill("KUNDE-MUSTER").catch(() => {});
    await c.page.waitForTimeout(800);
    const checklisteBtn = c.page.locator('[data-anker="bau-postfach.checkliste"]').first();
    const checklisteVisible = await checklisteBtn.count().then((n) => n > 0).catch(() => false);
    out.checkliste_bouton_present = checklisteVisible;
    if (checklisteVisible) {
      await checklisteBtn.click().catch(() => {});
      await c.page.waitForTimeout(1500);
      out.checkliste_extrait = (await texte(c.page)).slice(0, 500);
      await c.page.screenshot({ path: join(dir, "1-checkliste-tentative.png"), fullPage: true }).catch(() => {});
    }

    // --- Soll chapitre 22 : registre Abweichungen (S108 joué ?) ---
    const navAbw = await navigieren(c.page, "/abweichungen");
    out.nav_abweichungen = navAbw;
    await attendre(c.page, 30000);
    await c.page.waitForTimeout(1200);
    out.abweichungen_extrait = (await texte(c.page)).slice(0, 500);
    await c.page.screenshot({ path: join(dir, "2-abweichungen.png"), fullPage: true }).catch(() => {});

    // --- Ordre le propriétaire 21h05 : âge/Nachfassen sur Tankanfragen (/fuel, deja autorise a qm) ---
    const navFuel = await navigieren(c.page, "/fuel");
    out.nav_fuel = navFuel;
    await attendre(c.page, 30000);
    await c.page.waitForTimeout(1200);
    out.fuel_extrait = (await texte(c.page)).slice(0, 500);
    out.fuel_sonde_age_nachfassen = await c.page.evaluate(() => {
      const t = (document.body.innerText || "").toLowerCase();
      return {
        mentionne_alter_age: /\balter\b|seit \d+\s*(h|std|tage|jours)/.test(t),
        bouton_nachfassen_present: !!document.querySelector('[data-anker*="nachfassen"], [data-testid*="nachfassen"]')
          || Array.from(document.querySelectorAll("button")).some((b) => /nachfassen/i.test(b.textContent || "")),
      };
    }).catch((e) => ({ erreur: e.message }));
    await c.page.screenshot({ path: join(dir, "3-fuel.png"), fullPage: true }).catch(() => {});

    // --- Ordre le propriétaire 21h05 : acces Urlaub (/antr, PAS dans l'allow qm actuel - a confirmer) ---
    const navAntr = await navigieren(c.page, "/antr");
    out.nav_antr = navAntr;
    await attendre(c.page, 20000);
    await c.page.waitForTimeout(1000);
    out.antr_url_finale = await c.page.evaluate(() => location.pathname);
    out.antr_extrait = (await texte(c.page)).slice(0, 300);
    await c.page.screenshot({ path: join(dir, "4-antr-tentative.png"), fullPage: true }).catch(() => {});

    out.horodatage_fin_utc = new Date().toISOString();
    console.log(JSON.stringify(out, null, 2));
  } finally {
    if (c) await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
})().catch((e) => { console.error("ERREUR:", e.message); process.exit(1); });
