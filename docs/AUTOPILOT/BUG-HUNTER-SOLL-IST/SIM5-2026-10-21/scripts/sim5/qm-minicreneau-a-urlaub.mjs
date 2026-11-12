// SIM5-2026-10-21 · TRAIN QM · MINI-CRÉNEAU (a), après « STAGING POSÉ
// index-6_SYAMZ3.js » (train 2, cc61e6dc6, kampagne d98a18abd). UNE SEULE
// CONNEXION, 10 min max, LECTURE SEULE (aucun clic qui écrit). Ordre :
// (1) recharger une fois avant tout contrôle (le Service Worker peut
// servir l'ancien bundle jusqu'à 4 min) ; (2) build_servi EXACT =
// index-6_SYAMZ3.js, sinon arrêt propre ; (3) Urlaub lisible sous qm
// (droit nouveau de le propriétaire) ; (4) Tankanfragen = juste noter l'état
// (connu : écran sans la file, train 3), pas de creusage.
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { hausInDerSeite, navigieren, dossierPreuve } from "./aides.mjs";
import { join } from "node:path";

const BUILD_ATTENDU = "index-6_SYAMZ3.js";
const texte = async (page) => (await page.locator("body").innerText()).replace(/\s+/g, " ").trim();
const attendre = async (page, timeoutMs = 45000) => {
  let h = await page.evaluate(hausInDerSeite);
  const fin = Date.now() + timeoutMs;
  while (!h.haus && !h.formular && Date.now() < fin) { await page.waitForTimeout(1000); h = await page.evaluate(hausInDerSeite); }
  return h;
};
const buildVuSurPage = async (page) => page.evaluate(() => {
  const s = Array.from(document.querySelectorAll('script[src]')).map((e) => e.getAttribute("src") || "");
  return s.find((x) => /index-.*\.js/.test(x)) || null;
});

(async () => {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  let c;
  const out = { horodatage_debut_utc: new Date().toISOString() };
  const dir = dossierPreuve("MINICRENEAU-A-QM");
  try {
    c = await ouvrirCompte(browser, "p-rolle-qm", { pfad: "/qmcockpit" });
    const h0 = await attendre(c.page, 60000);
    out.premier_chargement_arrive = !!(h0.haus || h0.formular);
    out.build_vu_avant_reload = await buildVuSurPage(c.page);

    // Recharge une fois (garde Service Worker ~4 min)
    await c.page.reload({ waitUntil: "load" }).catch(() => {});
    const h1 = await attendre(c.page, 60000);
    out.arrive_apres_reload = !!(h1.haus || h1.formular);
    const buildVu = await buildVuSurPage(c.page);
    out.build_servi_vu = buildVu;
    out.build_conforme = buildVu ? buildVu.includes(BUILD_ATTENDU) : null;
    await c.page.screenshot({ path: join(dir, "0-apres-reload.png"), fullPage: true }).catch(() => {});

    if (!out.arrive_apres_reload) {
      out.ARRET = "Le socle n'a pas fini de charger après rechargement (haus/formular jamais vrai) — BLOCKED_ENV, créneau rendu sans autre essai.";
      console.log(JSON.stringify(out, null, 2));
      return;
    }
    if (buildVu && !out.build_conforme) {
      out.ARRET = `build_servi vu (${buildVu}) ne correspond pas à ${BUILD_ATTENDU} : arrêt, rien traité comme acquis sur ce build.`;
      console.log(JSON.stringify(out, null, 2));
      return;
    }

    // --- Urlaub : /antr, lecture seule ---
    const navAntr = await navigieren(c.page, "/antr");
    out.nav_antr = navAntr;
    await attendre(c.page, 30000);
    await c.page.waitForTimeout(1200);
    out.antr_url_finale = await c.page.evaluate(() => location.pathname);
    out.antr_extrait = (await texte(c.page)).slice(0, 700);
    out.antr_refus_detecte = /nicht freigegeben|pas freigegeben|Diese Ansicht/i.test(out.antr_extrait);
    await c.page.screenshot({ path: join(dir, "1-urlaub-antr.png"), fullPage: true }).catch(() => {});

    // --- Tankanfragen : /fuel, juste noter l'etat connu (pas de creusage) ---
    const navFuel = await navigieren(c.page, "/fuel");
    out.nav_fuel = navFuel;
    await attendre(c.page, 30000);
    await c.page.waitForTimeout(1000);
    out.fuel_url_finale = await c.page.evaluate(() => location.pathname);
    out.fuel_extrait = (await texte(c.page)).slice(0, 400);
    await c.page.screenshot({ path: join(dir, "2-tankanfragen-fuel.png"), fullPage: true }).catch(() => {});

    out.horodatage_fin_utc = new Date().toISOString();
    console.log(JSON.stringify(out, null, 2));
  } finally {
    if (c) await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
})().catch((e) => { console.error("ERREUR:", e.message); process.exit(1); });
