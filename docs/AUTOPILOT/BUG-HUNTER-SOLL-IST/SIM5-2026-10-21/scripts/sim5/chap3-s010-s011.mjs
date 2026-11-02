// ============================================================
//  SIM5-2026-10-21 · CHAPITRE 3 (S010, S011) — Verwaltung, /dokumente.
//
//  S010 : ouvre un type existant (150 SA Sakra) pour l'examiner, PUIS cree un
//  type neuf reserve au jeu, le corrige (renomme), verifie la persistance.
//  S011 : pour chacun des cinq p-sim5-m0X, la Verwaltung selectionne la
//  personne, trouve dans le radar « WER IST NICHT PLANBAR » le Prufungsschein
//  qui correspond a SA fonction (150 SA Sakra pour M01/M03/M05, 100 SI
//  Sicherungsposten pour M02/M04) et utilise « Dokument anfordern ».
//
//  Diagnostic prealable (_diag-chap3-dokumente.mjs) : confirme que les cinq
//  identites du jeu apparaissent bien dans ce radar (GESPERRT, 15 motifs
//  chacune), chaque motif portant son propre bouton « Dokument anfordern »
//  dans le MEME ordre que le texte des motifs (verifie : 15 motifs = 15
//  boutons pour Alice Muster).
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser, wiederholtPruefen, waehlen } from "./aides.mjs";
import { navigieren, refusGelesen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

const MA = [
  { id: "p-sim5-m01", nom: "Alice Muster", fn: "150 SA", type: "Prüfungsschein 150 SA Sakra" },
  { id: "p-sim5-m02", nom: "Benoit Muster", fn: "100 SI", type: "Prüfungsschein 100 SI Sicherungsposten" },
  { id: "p-sim5-m03", nom: "Cem Muster", fn: "150 SA", type: "Prüfungsschein 150 SA Sakra" },
  { id: "p-sim5-m04", nom: "Daria Muster", fn: "100 SI", type: "Prüfungsschein 100 SI Sicherungsposten" },
  { id: "p-sim5-m05", nom: "Elena Beispiel", fn: "150 SA", type: "Prüfungsschein 150 SA Sakra" },
];

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

async function attendreTypesPoses(page) {
  return wiederholtPruefen(async () => {
    const n = await page.locator('table.tbl.vw-tbl tbody tr[data-verwaltung-key]').count().catch(() => 0);
    return { ok: n > 0, n };
  }, { timeoutMs: 45000, taktMs: 1000 });
}

async function s010(page, r, dirPreuve) {
  const s010r = {};
  // --- lecture d'un type existant ---
  const rowExistant = page.locator('tr[data-verwaltung-key]', { hasText: "150 SA Sakra" }).first();
  s010r.type_existant_trouve = await rowExistant.count().then((n) => n > 0);
  if (s010r.type_existant_trouve) {
    s010r.type_existant_texte = await rowExistant.innerText().catch(() => null);
    await rowExistant.screenshot({ path: join(dirPreuve, "s010-type-existant.png") }).catch(() => {});
  }

  // --- creation d'un type neuf reserve au jeu ---
  const btnTyp = page.getByRole("button", { name: "＋ Typ" });
  s010r.bouton_plus_typ_visible = await btnTyp.count().then((n) => n > 0).catch(() => false);
  if (s010r.bouton_plus_typ_visible) {
    await btnTyp.click();
    await page.waitForTimeout(400);
    const nomInitial = "SIM5 — Pièce de jeu (exercice S010)";
    await page.locator('.fp-form label', { hasText: "Name" }).locator("input").fill(nomInitial);
    // une fonction cochee, pour verifier S010.N02 (condition par fonction, pas globale)
    const chk = page.locator('[data-testid^="dokumenttyp-funktion-"]').first();
    s010r.checkbox_fonction_trouvee = await chk.count().then((n) => n > 0);
    if (s010r.checkbox_fonction_trouvee) await chk.check().catch(() => {});
    await page.locator('.kf-item.blau .kf-lt-akt button.btn-prim').first().click();
    await page.waitForTimeout(1200);
    const ligneNeuve = page.locator('tr[data-verwaltung-key]', { hasText: nomInitial }).first();
    s010r.type_cree_visible = await ligneNeuve.count().then((n) => n > 0);
    if (s010r.type_cree_visible) {
      await ligneNeuve.screenshot({ path: join(dirPreuve, "s010-type-cree.png") }).catch(() => {});
      // --- correction (renommage) ---
      await ligneNeuve.locator("button.linkbtn").first().click(); // crayon ✎
      await page.waitForTimeout(400);
      const nomCorrige = "SIM5 — Pièce de jeu (corrigée S010)";
      const champNom = page.locator('.fp-form label', { hasText: "Name" }).locator("input");
      await champNom.fill(nomCorrige);
      await page.locator('.kf-item.blau .kf-lt-akt button.btn-prim').first().click();
      await page.waitForTimeout(1200);
      const ligneCorrigee = page.locator('tr[data-verwaltung-key]', { hasText: nomCorrige }).first();
      s010r.type_corrige_visible_avant_reload = await ligneCorrigee.count().then((n) => n > 0);
      await page.reload({ waitUntil: "domcontentloaded" });
      await navigieren(page, "/dokumente");
      await attendreTypesPoses(page);
      const ligneApresReload = page.locator('tr[data-verwaltung-key]', { hasText: nomCorrige }).first();
      s010r.type_corrige_persiste_apres_reload = await ligneApresReload.count().then((n) => n > 0);
      s010r.ancien_nom_disparu_apres_reload = await page.locator('tr[data-verwaltung-key]', { hasText: nomInitial }).count().then((n) => n === 0);
      await ligneApresReload.screenshot({ path: join(dirPreuve, "s010-type-corrige-apres-reload.png") }).catch(() => {});
    }
  }
  r.S010 = s010r;
}

async function s011Une(page, r, dirPreuve, ma) {
  const o = { ma: ma.id, nom: ma.nom, fn: ma.fn, type_vise: ma.type };
  try {
    const sel = await waehlen(page, "verwaltung.ma-wahl", ma.nom, { timeoutMs: 10000 });
    o.selection = sel;
    await page.waitForTimeout(1200);
    const radarLigne = page.locator(".vw-grid2 .kf-item.rot", { hasText: ma.nom }).first();
    o.radar_trouve = await radarLigne.count().then((n) => n > 0);
    if (!o.radar_trouve) { o.cause = "aucune ligne GESPERRT pour ce salarie dans le radar — rien a reclamer"; r[ma.id] = o; return; }
    const motifsTexte = await radarLigne.locator(".kf-item-g").first().innerText().catch(() => "");
    const motifs = motifsTexte.split("·").map((s) => s.trim()).filter(Boolean);
    o.motifs_lus = motifs;
    let idx = motifs.findIndex((m) => m.includes(ma.type));
    if (idx < 0) idx = 0; // repli : le premier motif, si le nom exact n'a pas ete retrouve tel quel
    o.index_vise = idx;
    o.motif_choisi = motifs[idx] || null;
    const boutons = radarLigne.locator('[data-anker="verwaltung.dokument-anfordern"]');
    o.nb_boutons = await boutons.count();
    const bouton = boutons.nth(idx);
    await bouton.scrollIntoViewIfNeeded().catch(() => {});
    await bouton.click();
    await page.waitForTimeout(500);
    const dialog = page.locator('.frage-bg[role="dialog"]').first();
    o.dialogue_ouvert = await dialog.count().then((n) => n > 0);
    if (o.dialogue_ouvert) {
      await dialog.locator("textarea.frage-voll").fill(`SIM5 chapitre 3 (S011) — Prüfungsschein attendu pour la fonction ${ma.fn}, demandé par la Verwaltung.`);
      await dialog.getByRole("button", { name: "Anforderung senden" }).click();
      await page.waitForTimeout(900);
      o.toast = await page.locator('[data-testid="toast"]').first().innerText().catch(() => null);
    }
  } catch (e) { o.erreur = e.message; }
  r[ma.id] = o;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const resultat = { quand: new Date().toISOString() };
  const c = await ouvrirCompte(browser, "p-rolle-verwaltung", { pfad: "/dokumente" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  const dirPreuve = dossierPreuve("S010-S011");
  try {
    resultat.build_servi = await lireBuild(c.page);
    resultat.nav = await navigieren(c.page, "/dokumente");
    resultat.attente_pose = await attendreTypesPoses(c.page);
    await s010(c.page, resultat, dirPreuve);
    resultat.S011 = {};
    for (const ma of MA) await s011Une(c.page, resultat.S011, dirPreuve, ma);
    resultat.refus_lu = await refusGelesen(c.page).catch(() => null);
    resultat.ecritures = ecritures;
  } catch (e) { resultat.erreur_fatale = e.message; }
  finally { off(); await fermerCompte(c); await browser.close().catch(() => {}); }
  const dirJ = dossierPreuve("chap3-journal");
  mkdirSync(dirJ, { recursive: true });
  const pfad = join(dirJ, `S010-S011-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(resultat, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(resultat, null, 2));
}
main().catch((e) => { console.error("chap3 S010-S011 : ECHEC FATAL", e); process.exit(2); });
