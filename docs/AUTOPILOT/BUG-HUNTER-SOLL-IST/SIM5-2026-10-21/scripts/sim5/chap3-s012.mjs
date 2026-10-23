// ============================================================
//  SIM5-2026-10-21 · CHAPITRE 3 (S012) — chaque p-sim5-m0X depose son
//  Nachweis (Profil -> Meine Nachweise), reprenant le type Prufungsschein
//  demande par la Verwaltung en S011 (meme bezeichnung, pour la continuite
//  S013/S014).
//
//  « MEINE NACHWEISE » n'a pas d'ancre data-anker/testid dans src/legacy/
//  App.jsx (MaProfil, verifie par lecture directe). L'icone de sa Sec, 🎓,
//  est en revanche un texte INVARIANT par la langue (emoji, pas un mot) et
//  unique sur cette page (🛡 distingue « Meine Unterweisungen » juste apres) —
//  c'est donc l'ancre retenue ici, a defaut de data-anker reel.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser, wiederholtPruefen } from "./aides.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";
import { fensterSchliessen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const MA = [
  { id: "p-sim5-m01", nom: "Alice Muster", type: "Prüfungsschein 150 SA Sakra" },
  { id: "p-sim5-m02", nom: "Benoit Muster", type: "Prüfungsschein 100 SI Sicherungsposten" },
  { id: "p-sim5-m03", nom: "Cem Muster", type: "Prüfungsschein 150 SA Sakra" },
  { id: "p-sim5-m04", nom: "Daria Muster", type: "Prüfungsschein 100 SI Sicherungsposten" },
  { id: "p-sim5-m05", nom: "Elena Beispiel", type: "Prüfungsschein 150 SA Sakra" },
];
const ABLAUF = "2027-11-02"; // paket/03-FIXTURE-5-MA.json: document_metadata[].valid_until

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

async function attendreProfilPose(page) {
  return wiederholtPruefen(async () => {
    const n = await page.locator('section.sec:has(span.sec-n:text("🎓"))').count().catch(() => 0);
    return { ok: n > 0, n };
  }, { timeoutMs: 45000, taktMs: 1000 });
}

// Correctif 22.10 (S1-MA, chapitre 3/S012), DEUX causes empilees :
//
// 1. La coque Mitarbeiter ne route JAMAIS par l'URL — nav.tabbar est fait de
//    boutons button[data-anker="ma-tab-"+id] qui font setTab(id) en React pur
//    (src/legacy/App.jsx, ~l.19976-19980), sans history.pushState ni
//    popstate. navigieren(page, "/profil") (ecrit pour les ecrans routes par
//    chemin, scripts/v10/lauf4/ecran/seite.mjs#geheInDerSeite) ne pouvait
//    donc jamais poser cet ecran ici. L'ancre [data-anker="ma-tab-profil"]
//    est invariante par langue (id du tableau de tuiles, pas son libelle
//    tt()) — cf la regle "ancre par ancre, pas par mot" de ce depot.
// 2. REMESURE le 22.10 (_diag-s012-profil-v2.mjs, p-sim5-m01, sous charge) :
//    apres une connexion FRAICHE, nav.tabbar lui-meme met jusqu'a ~24 s a se
//    poser (corps affiche juste « Profil wird geladen … » avant ça, que la
//    cible initiale soit « / » ou « /profil »). Chercher l'onglet une seule
//    fois (count() immediat) le manque donc systematiquement : ce n'est pas
//    le clic qui manquait, c'est l'attente avant de le chercher. L'onboarding
//    (« Später einrichten ») peut lui aussi n'apparaitre qu'a ce moment-la,
//    pas avant — il faut le re-verifier PENDANT l'attente, pas une seule fois
//    au debut.
// 3. REMESURE encore le 22.10, meme script, 4 comptes sur 5 (M02/M03/M04/M05) :
//    une fois l'onglet trouve ET stable, le clic echoue quand meme 30-64 s
//    avec « <div class="modal-bg fl-bg"> intercepts pointer events » — PAS
//    la carte d'onboarding (onboarding_vu=false dans les 4 cas), une AUTRE
//    fenetre par-dessus l'ecran. fensterSchliessen() (seite.mjs) existe deja
//    pour exactement ce cas (le ferme par son « × », jamais une boite de
//    question) et navigieren() l'appelait avant de router — perdu en retirant
//    navigieren() ici. On le rappelle donc a chaque tour, avant de chercher
//    l'onglet.
async function cliquerOngletProfil(page, { timeoutMs = 45000, taktMs = 1000 } = {}) {
  const onglet = page.locator('[data-anker="ma-tab-profil"]');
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
        return { ok: true, grund: "clic sur [data-anker=ma-tab-profil]", onboarding_ferme_pendant_attente: onboardingFerme, fenetres_fermees: fenetresFermees, attente_ms: Date.now() - debut };
      } catch (e) {
        // Fenetre reapparue entre la fermeture et le clic (ou boite de
        // question qui ne se ferme pas) : on reboucle plutot que d'abandonner
        // tout de suite, jusqu'a l'expiration de timeoutMs.
      }
    }
    if (!onboardingFerme && await spaeter.count().then((n) => n > 0).catch(() => false)) {
      await spaeter.first().click().catch(() => {});
      onboardingFerme = true;
      await page.waitForTimeout(300);
      continue;
    }
    await page.waitForTimeout(taktMs);
  }
  return { ok: false, grund: "onglet [data-anker=ma-tab-profil] introuvable ou inatteignable apres l'attente", onboarding_ferme_pendant_attente: onboardingFerme, fenetres_fermees: fenetresFermees, attente_ms: Date.now() - debut };
}

async function uneSession(browser, hotes, ma) {
  const o = { ma: ma.id, nom: ma.nom, type: ma.type };
  // "/profil" n'est pas une route reelle de la coque Mitarbeiter (aucun
  // routage par URL, cf plus haut) : atterrir sur "/" est equivalent et plus
  // honnete sur ce que fait vraiment ce premier chargement.
  const c = await ouvrirCompte(browser, ma.id, { pfad: "/" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  try {
    o.build_servi = await lireBuild(c.page);
    // Diagnostic du 21.10 (« Willkommen, <Prenom> ! ») + remesure du 22.10
    // (nav.tabbar met jusqu'a ~24 s a se poser apres une connexion fraiche) :
    // cliquerOngletProfil() attend l'un OU l'autre et ferme l'onboarding des
    // qu'il apparait, sans borne de temps fixe devinee a l'avance.
    o.nav = await cliquerOngletProfil(c.page);
    o.onboarding_vu = !!o.nav.onboarding_ferme_pendant_attente;
    o.attente_pose = await attendreProfilPose(c.page);
    const secNachweise = c.page.locator('section.sec:has(span.sec-n:text("🎓"))').first();
    o.avant = await secNachweise.innerText().catch(() => null);
    await secNachweise.locator('input.inp[placeholder^="Bezeichnung"]').fill(ma.type);
    // DatumFeld : input[type=date] natif sous le calque.
    await secNachweise.locator('input[type="date"]').fill(ABLAUF);
    await secNachweise.getByRole("button", { name: "Speichern" }).click();
    await c.page.waitForTimeout(1500);
    o.toast = await c.page.locator('[data-testid="toast"]').first().innerText().catch(() => null);
    o.apres_sans_reload = await secNachweise.innerText().catch(() => null);
    o.ligne_visible_sans_reload = (o.apres_sans_reload || "").includes(ma.type);
    // Relecture apres rechargement complet — jamais confiance dans le DOM courant.
    await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
    o.nav_apres_reload = await cliquerOngletProfil(c.page);
    await attendreProfilPose(c.page);
    const secApresReload = c.page.locator('section.sec:has(span.sec-n:text("🎓"))').first();
    o.apres_reload = await secApresReload.innerText().catch(() => null);
    o.ligne_persiste_apres_reload = (o.apres_reload || "").includes(ma.type);
    await secApresReload.screenshot({ path: join(dossierPreuve("S012-" + ma.id), "meine-nachweise-apres-reload.png") }).catch(() => {});
    // Lecture de "Meine Unterweisungen & Schulungen" (vide a ce stade — S018 s'y appuiera plus tard).
    const secUw = c.page.locator('section.sec:has(span.sec-n:text("🛡"))').first();
    o.unterweisungen_texte = await secUw.innerText().catch(() => null);
    o.ecritures = ecritures;
  } catch (e) { o.erreur = e.message; }
  finally { off(); await fermerCompte(c); }
  return o;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const resultat = { quand: new Date().toISOString(), S012: {} };
  for (const ma of MA) {
    resultat.S012[ma.id] = await uneSession(browser, hotes, ma).catch((e) => ({ erreur_fatale: e.message }));
  }
  await browser.close().catch(() => {});
  const dirJ = dossierPreuve("chap3-journal");
  mkdirSync(dirJ, { recursive: true });
  const pfad = join(dirJ, `S012-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(resultat, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(resultat, null, 2));
}
main().catch((e) => { console.error("chap3 S012 : ECHEC FATAL", e); process.exit(2); });
