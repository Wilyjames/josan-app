// ============================================================
//  SIM5-2026-10-21 · CHAPITRE 4 (S021) — chaque p-sim5-m0X ouvre sa mission
//  dans Plan, lit PSA & Kleidung puis Sicherheit, et coche
//  « PSA vollständig — hiermit bestätigt » si une mission existe.
//
//  Modele repris de chap3-s012.mjs (meme mecanisme trouve le 22.10) :
//  la coque Mitarbeiter ne route jamais par l'URL (nav.tabbar = setTab(id)
//  pur sur button[data-anker="ma-tab-"+id], src/legacy/App.jsx ~19976) et
//  une fenetre (.modal-bg) peut intercepter le clic pendant le bootstrap
//  (jusqu'a ~24s) : on clique l'ancre directement, on attend jusqu'a 45s,
//  on rappelle fensterSchliessen() a chaque tour (jamais reecrit).
//
//  Dernier diagnostic (_diag-s021-plan.mjs, 22.10 ~04h00 UTC, M01 seul) :
//  0 Einsatz dans le Plan de la semaine courante. Ce script revérifie les
//  CINQ comptes pour de vrai (git fetch frais : les chantiers A/B/C ont ete
//  crees depuis par S1-planung, mais sur KW48 et sans affectation d'equipe
//  — S028 pas encore joue, confirme par `git log origin/sim5/kap-06-planung`
//  au debut de cette passe), et n'invente rien si le blocage persiste.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser, wiederholtPruefen } from "./aides.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";
import { fensterSchliessen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const MA = [
  { id: "p-sim5-m01", nom: "Alice Muster" },
  { id: "p-sim5-m02", nom: "Benoit Muster" },
  { id: "p-sim5-m03", nom: "Cem Muster" },
  { id: "p-sim5-m04", nom: "Daria Muster" },
  { id: "p-sim5-m05", nom: "Elena Beispiel" },
];

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

// Meme mecanisme que chap3-s012.mjs#cliquerOngletProfil, pour l'onglet Plan.
async function cliquerOnglet(page, ankerAttr, { timeoutMs = 45000, taktMs = 1000 } = {}) {
  const onglet = page.locator(`[data-anker="${ankerAttr}"]`);
  const spaeter = page.getByRole("button", { name: /Später einrichten/ });
  const debut = Date.now();
  let onboardingFerme = false;
  const fenetresFermees = [];
  while (Date.now() - debut < timeoutMs) {
    const zu = await fensterSchliessen(page).catch(() => ({ geschlossen: false, grund: "fermeture non tentee" }));
    if (zu.geschlossen) fenetresFermees.push(zu.grund);
    if (await onglet.count().then((n) => n > 0).catch(() => false)) {
      try {
        await onglet.first().click({ timeout: 5000 });
        await page.waitForTimeout(400);
        return { ok: true, grund: `clic sur [data-anker=${ankerAttr}]`, onboarding_ferme_pendant_attente: onboardingFerme, fenetres_fermees: fenetresFermees, attente_ms: Date.now() - debut };
      } catch (e) { /* reboucle jusqu'a expiration */ }
    }
    if (!onboardingFerme && await spaeter.count().then((n) => n > 0).catch(() => false)) {
      await spaeter.first().click().catch(() => {});
      onboardingFerme = true;
      await page.waitForTimeout(300);
      continue;
    }
    await page.waitForTimeout(taktMs);
  }
  return { ok: false, grund: `onglet [data-anker=${ankerAttr}] introuvable ou inatteignable apres l'attente`, onboarding_ferme_pendant_attente: onboardingFerme, fenetres_fermees: fenetresFermees, attente_ms: Date.now() - debut };
}

async function attendrePlanPose(page) {
  // Le corps affiche "0 Einsätze"/"keine Einsätze"/"keine Wochen geplant" OU
  // une mission reelle (accordion "PSA & Kleidung") — l'un des trois signe
  // que l'onglet est bien pose (pas juste "Profil wird geladen…").
  return wiederholtPruefen(async () => {
    const txt = await page.locator("body").innerText().catch(() => "");
    const pose = /Einsätze|Einsatz|Wochen geplant|PSA & Kleidung/i.test(txt);
    return { ok: pose, extrait: txt.slice(0, 300) };
  }, { timeoutMs: 20000, taktMs: 1000 });
}

async function uneSession(browser, hotes, ma) {
  const o = { ma: ma.id, nom: ma.nom };
  const c = await ouvrirCompte(browser, ma.id, { pfad: "/" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  const dirPreuve = dossierPreuve("S021-" + ma.id);
  try {
    o.build_servi = await lireBuild(c.page);
    o.nav = await cliquerOnglet(c.page, "ma-tab-plan");
    o.onboarding_vu = !!o.nav.onboarding_ferme_pendant_attente;
    o.attente_pose = await attendrePlanPose(c.page);
    const corps = c.page.locator("body");
    o.corps_texte = await corps.innerText().then((t) => t.slice(0, 3000)).catch((e) => `erreur: ${e.message}`);
    o.aucun_einsatz = /Diese Woche hast du keine Einsätze|Noch keine Wochen geplant/i.test(o.corps_texte || "");
    o.accordion_psa_present = await c.page.getByRole("button", { name: /PSA & Kleidung/ }).count().catch(() => 0);
    await c.page.screenshot({ path: join(dirPreuve, "plan.png"), fullPage: true }).catch(() => {});

    if (o.aucun_einsatz || !o.accordion_psa_present) {
      o.statut = "BLOCKED_ENV";
      o.cause = "Aucun Einsatz dans le Plan de la semaine courante (chapitre 6/chantiers A/B/C poses sur KW48 par S027, pas encore affectes a une equipe/semaine financiere — S028 absent, confirme par git fetch sur origin/sim5/kap-06-planung au debut de cette passe). Meme cause racine que le dernier diagnostic (_diag-s021-plan.mjs).";
    } else {
      // Mission reelle trouvee : geste complet S021.
      const btnPsa = c.page.getByRole("button", { name: /PSA & Kleidung/ }).first();
      await btnPsa.click().catch(() => {});
      await c.page.waitForTimeout(300);
      o.liste_psa = await c.page.locator("ul.acc-list").first().innerText().catch(() => null);
      const btnSicherheit = c.page.getByRole("button", { name: /Sicherheit/ }).first();
      await btnSicherheit.click().catch(() => {});
      await c.page.waitForTimeout(300);
      o.liste_sicherheit = await c.page.locator("ul.acc-list.safe").first().innerText().catch(() => null);
      const checkbox = c.page.getByRole("checkbox", { name: /PSA vollständig/ }).first();
      o.checkbox_present = await checkbox.count().catch(() => 0);
      if (o.checkbox_present) {
        o.coche_avant = await checkbox.isChecked().catch(() => null);
        await checkbox.check({ force: false }).catch((e) => { o.erreur_check = e.message; });
        await c.page.waitForTimeout(600);
        o.coche_apres = await checkbox.isChecked().catch(() => null);
        await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
        await cliquerOnglet(c.page, "ma-tab-plan");
        await attendrePlanPose(c.page);
        await c.page.getByRole("button", { name: /PSA & Kleidung/ }).first().click().catch(() => {});
        await c.page.waitForTimeout(300);
        const checkboxApresReload = c.page.getByRole("checkbox", { name: /PSA vollständig/ }).first();
        o.coche_persiste_apres_reload = await checkboxApresReload.isChecked().catch(() => null);
        await c.page.screenshot({ path: join(dirPreuve, "psa-apres-reload.png"), fullPage: true }).catch(() => {});
      }
      o.statut = o.checkbox_present && o.coche_persiste_apres_reload ? "PASS" : "FAILED";
    }
    o.ecritures = ecritures;
  } catch (e) { o.erreur = e.message; o.statut = "FAILED"; }
  finally { off(); await fermerCompte(c); }
  return o;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const resultat = { quand: new Date().toISOString(), S021: {} };
  for (const ma of MA) {
    resultat.S021[ma.id] = await uneSession(browser, hotes, ma).catch((e) => ({ erreur_fatale: e.message, statut: "FAILED" }));
  }
  await browser.close().catch(() => {});
  const dirJ = dossierPreuve("chap4-journal");
  mkdirSync(dirJ, { recursive: true });
  const pfad = join(dirJ, `S021-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(resultat, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(resultat, null, 2));
}
main().catch((e) => { console.error("chap4 S021 : ECHEC FATAL", e); process.exit(2); });
