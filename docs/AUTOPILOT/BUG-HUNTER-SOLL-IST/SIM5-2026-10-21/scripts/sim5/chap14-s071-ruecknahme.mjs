// ============================================================
//  SIM5-2026-10-21 · S071-M0x (DEMANDES-MA.jsonl, train material) —
//  Mitarbeiter -> Material -> « NOCH BEI MIR » -> carte -> « ↩ Zurückbringen
//  (ins Lager) » -> MaMaterialSheet modus="zurueck" : Baustelle (JosanWahl),
//  Menge, Foto (Pflicht), Zustand (Pflicht), Notiz (optionnel), puis
//  « ✓ Zur Prüfung senden ». Mécanisme lu dans MaterialMaBereich.jsx
//  (lignes 392-438 pour la carte, 641-680 pour le formulaire).
//
//  Le stock ne bouge PAS a l'ecriture (hint de l'ecran : « Der
//  Lagerbestand wird erst nach der Freigabe durch den Material-Manager
//  aktualisiert ») -- la preuve attendue est « zur Prüfung eingereicht »
//  (pending > 0 sur la carte), pas un comptage Verfuegbar.
//
//  Usage : node chap14-s071-ruecknahme.mjs <compte> [menge]
//  menge par defaut = retour COMPLET (toute la quantite affichee).
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdtempSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser } from "./aides.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";
import { fensterSchliessen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const COMPTE = process.argv[2] || "p-sim5-m01";
const MENGE_FORCEE = process.argv[3] || null;

// PNG 1x1 blanc valide (en-tete + IHDR + IDAT + IEND minimal) -- suffit pour
// un champ `input[type=file][accept=image/*]`, aucune lecture de pixel reelle.
const PNG_1PX_BASE64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

async function cliquerOnglet(page, ankerAttr, { timeoutMs = 45000, taktMs = 1000 } = {}) {
  const onglet = page.locator(`[data-anker="${ankerAttr}"]`);
  const debut = Date.now();
  while (Date.now() - debut < timeoutMs) {
    await fensterSchliessen(page).catch(() => {});
    if (await onglet.count().then((n) => n > 0).catch(() => false)) {
      try { await onglet.first().click({ timeout: 5000 }); await page.waitForTimeout(500); return { ok: true, attente_ms: Date.now() - debut }; }
      catch { /* reboucle */ }
    }
    await page.waitForTimeout(taktMs);
  }
  return { ok: false, attente_ms: Date.now() - debut };
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const r = { quand: new Date().toISOString(), compte: COMPTE };
  const c = await ouvrirCompte(browser, COMPTE, { pfad: "/" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  const dir = dossierPreuve("S071-" + COMPTE);
  try {
    r.build_servi = await lireBuild(c.page);
    r.nav = await cliquerOnglet(c.page, "ma-tab-material");
    if (!r.nav.ok) throw new Error("navigation vers l'onglet Material refusee (timeout)");

    let dernierTexte = null, squelettePresent = true;
    for (let i = 0; i < 20 && squelettePresent; i++) {
      await c.page.waitForTimeout(1000);
      squelettePresent = await c.page.locator(".skel-karte").count().then((n) => n > 0).catch(() => false);
      dernierTexte = await c.page.locator(".macontent").first().innerText().catch(() => null);
    }
    r.texte_avant = (dernierTexte || "").slice(0, 2000);

    const carte = c.page.locator("section.ma-mat-open article.ma-mat-card").first();
    r.carte_presente = await carte.count().then((n) => n > 0).catch(() => false);
    if (!r.carte_presente) {
      r.conclusion = "Section NOCH BEI MIR vide -- rien ecrit, discordance deja notee (S070-M0x/S071-M0x/S068.P03).";
      r.ecritures = ecritures;
      writeFileSync(join(dir, `mesure-${new Date().toISOString().replace(/[:.]/g, "-")}.json`), JSON.stringify(r, null, 2) + "\n");
      console.log(JSON.stringify(r, null, 2));
      return;
    }
    await carte.screenshot({ path: join(dir, "carte-avant-geste.png") }).catch(() => {});

    const boutonRetour = carte.getByRole("button", { name: /Ins Lager zurückbringen/ });
    await boutonRetour.click();
    const modal = c.page.locator(".modal-bg .modal").first();
    await modal.waitFor({ state: "visible", timeout: 8000 });

    // S1B remesure 24.10, build index-Biw7pYda.js : le premier clic n'ouvre
    // plus directement le formulaire de retour -- il ouvre une modale
    // intermediaire (QR-code + "Im Lager"/"Du hast draussen" + un second
    // bouton "Zuruckbringen (ins Lager)") qu'il faut cliquer a son tour pour
    // atteindre le vrai formulaire (Baustelle/Menge/Foto/Zustand/Notiz).
    // Confirme par diagnostic (_diag-s071-modal.mjs, _diag-s071-modal2.mjs) :
    // AUCUN input[type=file] sur la premiere modale, deux apres le second
    // clic. Geste en plus, pas un ecart -- simple derive de selecteur du
    // script par rapport a un build plus ancien.
    r.modale_intermediaire = false;
    const boutonInterne = modal.getByRole("button", { name: /Zurückbringen \(ins Lager\)/ });
    if (await boutonInterne.count().then((n) => n > 0).catch(() => false)) {
      r.modale_intermediaire = true;
      await boutonInterne.click();
      await c.page.waitForTimeout(800);
    }

    if (MENGE_FORCEE) {
      await modal.locator('label:has-text("Menge") input[type=number]').fill(String(MENGE_FORCEE));
    }

    const tmp = mkdtempSync(join(tmpdir(), "sim5-s071-"));
    const fotoPath = join(tmp, "retour.png");
    writeFileSync(fotoPath, Buffer.from(PNG_1PX_BASE64, "base64"));
    await modal.locator('input[type=file]').setInputFiles(fotoPath);

    await modal.screenshot({ path: join(dir, "formulaire-rempli.png") }).catch(() => {});

    const boutonEnvoyer = modal.getByRole("button", { name: "✓ Zur Prüfung senden" });
    await boutonEnvoyer.click();
    await c.page.waitForTimeout(1500);
    r.toast = await c.page.locator('[data-testid="toast"]').first().innerText().catch(() => null);
    r.toast_typ = await c.page.locator('[data-testid="toast"]').first().getAttribute("data-typ").catch(() => null);
    await c.page.screenshot({ path: join(dir, "apres-envoi.png") }).catch(() => {});

    await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
    await cliquerOnglet(c.page, "ma-tab-material", { timeoutMs: 45000 });
    await c.page.waitForTimeout(3000);
    r.texte_apres_reload = await c.page.locator(".macontent").first().innerText().then((t) => t.slice(0, 2000)).catch(() => null);
    r.pending_visible_apres_reload = /zur Prüfung eingereicht/i.test(r.texte_apres_reload || "");
    await c.page.locator(".macontent").first().screenshot({ path: join(dir, "apres-reload.png") }).catch(() => {});
    r.ecritures = ecritures;
  } catch (e) { r.erreur_fatale = e.message; r.ecritures = ecritures; }
  finally { off(); await fermerCompte(c); await browser.close().catch(() => {}); }

  const pfad = join(dir, `mesure-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
