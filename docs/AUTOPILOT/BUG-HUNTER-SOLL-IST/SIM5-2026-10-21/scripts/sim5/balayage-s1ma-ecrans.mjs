// ============================================================
//  SIM5-2026-10-21 · S1-MA · BALAYAGE large (mission de le propriétaire, relayee par
//  la coordination : "chaque module, chaque profil touche") — lecture seule,
//  pour UN compte a la fois, de chaque onglet accessible a un salarie
//  (Heute, Plan, Stunden, Chat, Material, Anträge, Profil) + le Tutorial.
//
//  Ce n'est PAS une mesure d'instance du contrat (celles-la ont deja leurs
//  propres scripts nommes) : c'est un releve d'ecran generique qui cherche
//  des blancs (ecran vide, spinner bloque, erreur console) a rapprocher du
//  Soll par une passe suivante qui lirait le texte source en detail. Chaque
//  onglet est capture en PNG (element visible) + son innerText tronque.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser } from "./aides.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";
import { fensterSchliessen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const COMPTE = process.argv[2] || "p-sim5-m01";
const ONGLETS = ["heute", "plan", "stunden", "chat", "material", "antr", "profil"];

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
  while (Date.now() - debut < timeoutMs) {
    await fensterSchliessen(page).catch(() => {});
    if (await onglet.count().then((n) => n > 0).catch(() => false)) {
      try { await onglet.first().click({ timeout: 5000 }); await page.waitForTimeout(600); return { ok: true, attente_ms: Date.now() - debut }; }
      catch { /* reboucle */ }
    }
    if (await spaeter.count().then((n) => n > 0).catch(() => false)) { await spaeter.first().click().catch(() => {}); await page.waitForTimeout(300); continue; }
    await page.waitForTimeout(taktMs);
  }
  return { ok: false, attente_ms: Date.now() - debut };
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const r = { quand: new Date().toISOString(), compte: COMPTE, onglets: {} };
  const erreursConsole = [];
  const c = await ouvrirCompte(browser, COMPTE, { pfad: "/" });
  c.page.on("console", (msg) => { if (msg.type() === "error") erreursConsole.push({ onglet: r._onglet_courant, texte: msg.text().slice(0, 300) }); });
  c.page.on("pageerror", (err) => erreursConsole.push({ onglet: r._onglet_courant, texte: "pageerror: " + err.message.slice(0, 300) }));
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  const dir = dossierPreuve("balayage-" + COMPTE);
  try {
    r.build_servi = await lireBuild(c.page);
    for (const id of ONGLETS) {
      r._onglet_courant = id;
      const o = {};
      o.nav = await cliquerOnglet(c.page, "ma-tab-" + id);
      await c.page.waitForTimeout(1200);
      o.corps_texte = await c.page.locator(".macontent").first().innerText().then((t) => t.slice(0, 1800)).catch((e) => `erreur: ${e.message}`);
      o.spinner_present = /Wird geladen/i.test(o.corps_texte || "");
      o.semble_vide = (o.corps_texte || "").trim().length < 15;
      // Capture bornee au seul conteneur ".macontent" -- JAMAIS de repli
      // fullPage ici : un balayage generique de tout le menu MA pourrait
      // sinon figer un ecran listant des personnes hors des 5 comptes de
      // jeu (bandeau, modale, navigation). Si la capture bornee echoue, on
      // note l'echec sans capturer la page entiere (cf. Fuhrpark ef13bd6e7,
      // risque plausible non confirme sur cette ligne 71).
      await c.page.locator(".macontent").first().screenshot({ path: join(dir, `${id}.png`) }).catch((e) => {
        o.capture_echec = e.message;
      });
      r.onglets[id] = o;
    }
    // Tutorial : bouton d'icone en tete d'ecran, ouvre une couche d'aide —
    // lecture seule (on vérifie juste qu'il s'ouvre et se referme, pas le
    // contenu pedagogique complet).
    r._onglet_courant = "tutorial";
    const tutBtn = c.page.locator('[data-anker="ma-tutorial"]');
    r.tutorial = { bouton_present: await tutBtn.count().then((n) => n > 0).catch(() => false) };
    if (r.tutorial.bouton_present) {
      await tutBtn.first().click().catch(() => {});
      await c.page.waitForTimeout(1200);
      r.tutorial.couche_ouverte_texte = await c.page.locator(".modal, .modal-bg, [role=dialog]").first().innerText().then((t) => t.slice(0, 600)).catch(() => null);
      await c.page.screenshot({ path: join(dir, "tutorial.png"), fullPage: false }).catch(() => {});
      await c.page.keyboard.press("Escape").catch(() => {});
    }
    r.erreurs_console = erreursConsole;
    r.ecritures = ecritures;
  } catch (e) { r.erreur_fatale = e.message; }
  finally { delete r._onglet_courant; off(); await fermerCompte(c); await browser.close().catch(() => {}); }

  const dirJ = dossierPreuve("balayage-journal");
  mkdirSync(dirJ, { recursive: true });
  const pfad = join(dirJ, `${COMPTE}-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("balayage : ECHEC FATAL", e); process.exit(2); });
