// ============================================================
//  LOT ABW-FUHRPARK-03 · L'ÉCRAN, AVANT ET APRÈS — repris mot pour mot de
//  `chap11-s054-mein-fahrzeug.mjs` (ligne S4, 22.10 ; rejoué par S1B le
//  25.10), avec DEUX seules différences, toutes deux imposées par le brief :
//    1. les comptes sont RESTREINTS à M01 et M03 — jamais M04/M05 ;
//    2. le relevé nomme aussi ce que la règle réparée doit rendre visible
//       (`grund` lu depuis le texte : « bei mir » = le miroir ou l'acte).
//  Rien d'autre ne change : même ancre `fuhrpark-qr-selfservice-ma`, même
//  attente de pose, même capture d'élément, même journal.
//
//  LE SECRET NE PASSE PAS PAR ICI. La connexion est celle de la maison
//  (`comptes.mjs` → `scripts/v10/oeil/vt2609-anmeldung.mjs`) : le mot de
//  passe est lu DANS la porte, depuis l'environnement, et ne traverse ni un
//  argument, ni un `page.evaluate`, ni ce journal.
//
//  --marque <mot> range la preuve sous `S054-<mot>-<compte>/` : « avant »
//  et « apres » cohabitent sans s'écraser.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync, existsSync, statSync } from "node:fs";
import { join, normalize, sep } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser } from "./aides.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";
import { fensterSchliessen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

// ------------------------------------------------------------
//  « L'ÉCRAN APRÈS », SANS DÉPLOYER — ET SANS CHANGER DE MONDE.
//
//  Le correctif ne peut pas être publié depuis ce conteneur (le staging se
//  déploie par la coordination, avec des clefs que ce lot n'a pas, et la
//  production est interdite). Mais le re-jeu doit se faire sur la MÊME
//  origine, avec la MÊME session et les MÊMES données : changer pour
//  localhost, ce serait changer d'origine, donc de localStorage, donc de
//  session — et mesurer autre chose.
//
//  `--dist <dossier>` sert donc le build LOCAL à l'adresse du staging : tout
//  chemin qui existe sous `dist/` est rendu depuis le disque, et TOUT LE
//  RESTE repart au réseau (`route.fallback()`), y compris chaque requête
//  vers Supabase, qui retombe sur la garde du jeu réel posée par
//  `ouvrirCompte`. Le navigateur voit donc le code corrigé et les données
//  réelles du staging, et rien n'est écrit nulle part.
// ------------------------------------------------------------
const STAGING = "https://josan-app-staging.josan-cockpit.workers.dev";

/** Le fichier de `dist/` qui répond à ce chemin, ou null. Le chemin est
 *  normalisé et vérifié SOUS la racine : une adresse qui remonte
 *  (`/../../etc/passwd`) ne sert rien. */
function ausDist(dist, pfad) {
  const rein = decodeURIComponent(String(pfad || "/")).split("?")[0].split("#")[0];
  const kandidat = normalize(join(dist, rein === "/" ? "index.html" : rein));
  if (!kandidat.startsWith(normalize(dist) + sep)) return null;
  try { return existsSync(kandidat) && statSync(kandidat).isFile() ? kandidat : null; } catch { return null; }
}

/** Pose le routage du build local SUR l'origine du staging. Rendu APRÈS la
 *  garde réseau, il passe donc en premier et lui repasse la main pour tout
 *  ce qu'il ne sert pas. */
async function distPoser(context, dist, servis) {
  await context.route(`${STAGING}/**`, async (route) => {
    const u = new URL(route.request().url());
    const datei = ausDist(dist, u.pathname);
    if (!datei) return route.fallback();
    servis.push(u.pathname);
    await route.fulfill({ path: datei });
  });
}

const MA = [
  { id: "p-sim5-m01", nom: "Alice Muster", role_fixture: "conductrice SIM5-VA (Übernahme signée, 100 km, 21.10)" },
  { id: "p-sim5-m03", nom: "Cem Muster", role_fixture: "conducteur SIM5-VB (protocole PAPIER déposé)" },
];

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

async function cliquerOnglet(page, ankerAttr, { timeoutMs = 45000, taktMs = 1000 } = {}) {
  const onglet = page.locator(`[data-anker="${ankerAttr}"]`);
  const spaeter = page.getByRole("button", { name: /Später einrichten/ });
  const debut = Date.now();
  let onboardingFerme = false;
  while (Date.now() - debut < timeoutMs) {
    await fensterSchliessen(page).catch(() => {});
    if (await onglet.count().then((n) => n > 0).catch(() => false)) {
      try { await onglet.first().click({ timeout: 5000 }); await page.waitForTimeout(400); return { ok: true, onboarding_ferme_pendant_attente: onboardingFerme, attente_ms: Date.now() - debut }; }
      catch { /* reboucle */ }
    }
    if (!onboardingFerme && await spaeter.count().then((n) => n > 0).catch(() => false)) { await spaeter.first().click().catch(() => {}); onboardingFerme = true; await page.waitForTimeout(300); continue; }
    await page.waitForTimeout(taktMs);
  }
  return { ok: false, attente_ms: Date.now() - debut };
}

async function uneSession(browser, hotes, ma, marque, dist) {
  const o = { ma: ma.id, nom: ma.nom, role_fixture: ma.role_fixture, build_local: dist || null };
  const c = await ouvrirCompte(browser, ma.id, { pfad: "/" });
  const ecritures = [];
  const servis = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  if (dist) {
    await distPoser(c.context, dist, servis);
    // Le premier chargement a déjà eu lieu dans `ouvrirCompte` : on recharge
    // pour que la page naisse, cette fois, du build local.
    await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
  }
  const dirPreuve = dossierPreuve(`S054-${marque}-${ma.id}`);
  try {
    o.build_servi = await lireBuild(c.page);
    o.nav = await cliquerOnglet(c.page, "ma-tab-profil");
    const debut = Date.now();
    const secFz = c.page.locator('[data-anker="fuhrpark-qr-selfservice-ma"]');
    let pose = false;
    while (Date.now() - debut < 45000) {
      await fensterSchliessen(c.page).catch(() => {});
      if (await secFz.count().then((n) => n > 0).catch(() => false)) { pose = true; break; }
      await c.page.waitForTimeout(1000);
    }
    o.section_posee = pose;
    o.attente_section_ms = Date.now() - debut;
    if (pose) {
      o.section_texte = await secFz.first().innerText().catch((e) => `erreur: ${e.message}`);
      o.vehicule_affiche = /bei mir/i.test(o.section_texte || "");
      o.bouton_rueckgabe_protokoll = await secFz.getByRole("button", { name: /Rückgabe \/ Protokoll/ }).count().catch(() => 0);
      o.aucun_vehicule_affiche = /kein Fahrzeug zugeordnet/i.test(o.section_texte || "");
      o.piece_papier_annoncee = /Übergabeprotokoll/i.test(o.section_texte || "");
      await secFz.first().screenshot({ path: join(dirPreuve, "mein-fahrzeug.png") }).catch(() => {});
    } else {
      o.corps_texte = await c.page.locator("body").innerText().then((t) => t.slice(0, 2000)).catch(() => null);
      await c.page.screenshot({ path: join(dirPreuve, "profil-sans-section.png"), fullPage: true }).catch(() => {});
    }
    o.ecritures = ecritures;
    if (dist) o.fichiers_servis_du_build_local = servis.length;
  } catch (e) { o.erreur = e.message; }
  finally { off(); await fermerCompte(c); }
  return o;
}

async function main() {
  const args = process.argv.slice(2);
  const lire = (n, d = null) => { const k = args.indexOf(`--${n}`); return k >= 0 && args[k + 1] && !args[k + 1].startsWith("--") ? args[k + 1] : d; };
  const marque = String(lire("marque", "mesure")).replace(/[^A-Za-z0-9_-]/g, "_");
  const dist = lire("dist");
  if (dist && !existsSync(join(dist, "index.html")))
    throw new Error(`--dist ${dist} : pas de index.html — on ne mesure pas un build qui n'est pas là`);
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const resultat = { quand: new Date().toISOString(), marque, ecart: "ABW-FUHRPARK-03", build_local: dist || null, S054: {} };
  for (const ma of MA) {
    resultat.S054[ma.id] = await uneSession(browser, hotes, ma, marque, dist).catch((e) => ({ erreur_fatale: e.message }));
  }
  await browser.close().catch(() => {});
  const dirJ = dossierPreuve("lot-abw-fuhrpark-03-journal");
  mkdirSync(dirJ, { recursive: true });
  const pfad = join(dirJ, `S054-${marque}-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(resultat, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  for (const [k, v] of Object.entries(resultat.S054)) {
    console.log(`${k} : build=${v.build_servi} servis=${v.fichiers_servis_du_build_local ?? "-"} vehicule_affiche=${v.vehicule_affiche} bouton_rueckgabe=${v.bouton_rueckgabe_protokoll} aucun_vehicule=${v.aucun_vehicule_affiche} piece_papier=${v.piece_papier_annoncee}${v.erreur ? " erreur=" + v.erreur : ""}`);
  }
}
main().catch((e) => { console.error("lot ABW-FUHRPARK-03 : ECHEC FATAL", e); process.exit(2); });
