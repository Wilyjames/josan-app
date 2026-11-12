// ============================================================
//  SIM5-2026-10-21 · LOT 0 · POINT B (DERNIER TIRET) — L'ESSAI DE FUMÉE.
//
//  Ouvre, un par un (un seul Chrome, un seul contexte à la fois — RAM), les
//  comptes de rôle demandés sur le staging EN LIGNE, avec la garde du jeu
//  réel posée, et dit si chacun montre son profil (maison posée après
//  connexion). Capture l'en-tête (clip restreint, PAS une liste de
//  personnes) et relève le texte de la maison. Journalise toute écriture
//  QUI AURAIT ÉTÉ nécessaire (aucune n'est attendue : ouvrir un profil ne
//  doit rien écrire d'autre que ce que l'app fait d'elle-même au chargement)
//  et tout refus lu à l'écran (.jg-err / role=alert).
//
//  Usage :
//    node fumee.mjs                          (les 15 p-rolle-*)
//    node fumee.mjs --konten master,chefin    (court-noms, sans p-rolle-)
//    node fumee.mjs --visible                (Chrome visible, pour relire au vol)
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, COMPTES_ROLLE, STAGING, nouveauGeste, gesteEchoue, abandonsDuGeste, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, hausInDerSeite, refusGelesen, journalEcrituresPoser } from "./aides.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

const RUN_DIR = join(new URL(".", import.meta.url).pathname.replace(/^\/([A-Za-z]):/, "$1:"), "..", "..");

async function essaiCompte(browser, konto, hoteSupabaseStaging) {
  nouveauGeste(`fumee:${konto}`);
  const ecritures = [];
  let c;
  try {
    c = await ouvrirCompte(browser, konto);
  } catch (e) {
    return { konto, ok: false, cause: "connexion", grund: e.message };
  }
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hoteSupabaseStaging });
  try {
    await c.page.waitForLoadState("domcontentloaded", { timeout: 90000 }).catch(() => {});
    // La maison : attend jusqu'à 90 s (premier chargement d'un paquet), comme
    // seite.mjs#ankommen ; on relit directement l'état, le compte est déjà
    // sur la bonne page après la porte de connexion.
    const deadline = Date.now() + 90000;
    let h = await c.page.evaluate(hausInDerSeite).catch(() => ({}));
    while (!h.haus && !h.profilwahl && !h.formular && Date.now() < deadline) {
      await c.page.waitForTimeout(500);
      h = await c.page.evaluate(hausInDerSeite).catch(() => ({}));
    }
    if (h.formular) return { konto, ok: false, cause: "session", grund: "formulaire de connexion à l'écran : la session ne tient pas" };
    if (!h.haus && !h.profilwahl) return { konto, ok: false, cause: "ecran", grund: `la maison ne s'est pas posée (chargement : ${h.laedt ? "oui" : "non"})` };
    if (h.profilwahl && !h.haus) {
      if (h.tiles !== 1) return { konto, ok: false, cause: "profils", grund: `« Profil wählen » offre ${h.tiles} tuile(s) : à choisir nommément (profilChoisir), pas dans l'essai de fumée générique` };
      await c.page.locator("button.pw-tile").first().click();
      await c.page.waitForTimeout(1500);
    }
    const dir = dossierPreuve(`fumee-${konto}`);
    const capture = join(dir, "en-tete.png");
    await c.page.screenshot({ path: capture, clip: { x: 0, y: 0, width: 375, height: 160 } }).catch(() => {});
    const texte = await c.page.evaluate(() => (document.querySelector(".side-nav, .maapp, nav.tabbar, body") || document.body).innerText.slice(0, 400)).catch(() => "");
    const refus = await refusGelesen(c.page).catch(() => null);
    return {
      konto, ok: true, grund: "profil ouvert, maison posée",
      capture, texte_releve: texte.replace(/\s+/g, " ").trim().slice(0, 300),
      refus_lu: refus || null, ecritures_de_chargement: ecritures,
      gesteEchoue: gesteEchoue(), abandons_garde: abandonsDuGeste(),
    };
  } finally {
    off();
    if (c) await fermerCompte(c).catch(() => {});
  }
}

async function main(argv) {
  const arg = (n, d = null) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[i + 1] : d; };
  const flag = (n) => argv.includes(`--${n}`);
  const spec = arg("konten");
  // GARDE DE LIGNE (coordination du 21.10 ~12 h 30, PERIMETRES-SIM5.md) :
  // « l'essai de fumee se joue PAR LIGNE, sur ses seuls comptes ; personne ne
  // verifie les comptes d'une autre ligne, ni vite fait, ni juste pour voir. »
  // Ce script ouvrait les QUINZE profils quand on l'appelait sans argument, et
  // deux sessions s'y sont fait prendre le meme jour : le defaut par defaut
  // etait de sortir de son perimetre. Il faut desormais nommer ses comptes.
  // `--alle-quinze` reste possible, mais il faut l'ecrire exprès.
  if (!spec && !flag("alle-quinze")) {
    console.error("fumee.mjs : nomme tes comptes — « --konten master,chefin,… » (PERIMETRES-SIM5.md : ta ligne, tes comptes, et aucun autre).");
    console.error("            Les quinze profils d'un coup ne sont plus le defaut : « --alle-quinze » si la coordination te le demande nommement.");
    return 2;
  }
  const konten = spec
    ? spec.split(",").map((s) => s.trim()).filter(Boolean).map((s) => (s.startsWith("p-rolle-") || s.startsWith("p-sim5-") ? s : `p-rolle-${s}`))
    : [...COMPTES_ROLLE];
  const hotes = supabaseHosts();
  console.log(`essai de fumée · ${konten.length} compte(s) · staging ${STAGING} · Supabase staging ${hotes.staging.slice(0, 6)}…`);
  // Cloud K9 (mesure du 21.10, lot 0) : `channel: "chrome"` suppose un Google
  // Chrome systeme absent de ce conteneur ; `resoudreCheminChromium()` trouve
  // le binaire Chromium deja installe sous PLAYWRIGHT_BROWSERS_PATH. `undefined`
  // laisse Playwright choisir seul (poste avec un vrai Chrome, ex. le propriétaire).
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: !flag("visible"), executablePath } : { headless: !flag("visible"), channel: "chrome" });
  const resultats = [];
  try {
    for (const k of konten) {
      console.log(`  ouverture : ${k}…`);
      const r = await essaiCompte(browser, k, hotes.staging);
      resultats.push(r);
      console.log(`  ${r.ok ? "ok   " : "ÉCHEC"} ${k} : ${r.grund}${r.ok && r.ecritures_de_chargement?.length ? ` (${r.ecritures_de_chargement.length} écriture(s) au chargement)` : ""}`);
    }
  } finally { await browser.close().catch(() => {}); }
  const dir = join(RUN_DIR, "evidence", "fumee");
  mkdirSync(dir, { recursive: true });
  const rapport = join(dir, `RESULTATS-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(rapport, JSON.stringify({ quand: new Date().toISOString(), staging: STAGING, resultats }, null, 2) + "\n");
  const ok = resultats.filter((r) => r.ok).length;
  console.log(`${ok}/${resultats.length} profil(s) ouvert(s). Rapport : ${rapport}`);
  return ok === resultats.length ? 0 : 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).then((c) => process.exit(c)).catch((e) => { console.error(`fumee.mjs : ${e.message}`); process.exit(2); });
}
