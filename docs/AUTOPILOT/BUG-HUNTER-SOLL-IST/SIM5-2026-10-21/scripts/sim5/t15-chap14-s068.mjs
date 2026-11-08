// ============================================================
//  T15 · CHAPITRE 14 · S068 « Nous préparons le catalogue et le suivi »
//  (COMMUN, 1 instance).
//
//  LU AVANT D'ÉCRIRE (jamais deviné) :
//   - /material rend sept volets ; l'inventaire vit dans « Bestand &
//     Radar » (ancre mat-volet-bestand, section « INVENTAR —
//     LAGERBESTAND (34) »). « + Artikel » ouvre un formulaire de dix
//     champs (name, kategorie, gruppe, einheit, bestand, mindest,
//     preis, standort, lager, qrAnzahl) → « Speichern ».
//   - COMMENT P03 SE MESURE SANS CAMÉRA, PAR UNE PORTE DE L'APP :
//     `QrCode` n'écrit la valeur nulle part en texte — elle n'existe que
//     dans la matrice SVG, donc elle n'est pas lisible par un
//     instrument. Mais l'écran de scan du salarié
//     (MaterialScan.jsx:130) offre LUI-MÊME « Oder Code manuell
//     eingeben (steht unter dem QR, z. B. M-AB12CD) » puis « Öffnen ».
//     Et ce code court est affiché en clair sous le QR côté bureau
//     (MaterialVerfolgung.jsx:1625). On relève donc le code au bureau et
//     on l'ouvre par cette porte chez le salarié. LA CAMÉRA ELLE-MÊME
//     N'EST PAS EXERCÉE : le relevé le dit, il ne le cache pas.
//   - N01/N02 se mesurent dans le même geste : après avoir « scanné »,
//     le stock doit être INCHANGÉ et aucun mouvement ne doit naître.
//
//  PRUDENCE §7 : ce module porte 125 mouvements et 34 articles réels.
//  Aucune capture de liste, aucune capture pleine page — seulement la
//  ligne de NOTRE article et le panneau de l'article chez le salarié.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen } from "./aides.mjs";

const NOM = "T15 SIM5 — Artikel d'exercice";
const EINHEIT = "Stück";
const BESTAND = "20";
const MINDEST = "2";
const PREIS = "12.50";
const STANDORT = "Lager T15";
const QR_ANZAHL = "3";

const R = {
  etape: "S068", quand: new Date().toISOString(),
  build_servi_debut: null, build_servi_fin: null,
  assertions: {}, journal: [], refus: [],
};
const dire = (k, v) => { R.journal.push({ [k]: v }); console.log(`  ${k} :`, JSON.stringify(v)); };
const buildServi = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("script[src]")].map((x) => x.src);
  return (s.map((u) => (u.match(/index-[A-Za-z0-9_-]+\.js/) || [])[0]).filter(Boolean))[0] || null;
});
const toastTexte = (page) => page.locator('[data-testid="toast"]').first().innerText().catch(() => null);
async function toastChange(page, avant, { timeoutMs = 12000 } = {}) {
  const r = await wiederholtPruefen(async () => {
    const t = await toastTexte(page);
    return { ok: t != null && t !== avant, valeur: t };
  }, { timeoutMs, taktMs: 400 });
  return r.valeur;
}
const ligneArticle = (page) => page.locator("tr").filter({ hasText: NOM }).first();

async function ouvrirBestand(page) {
  await page.locator('[data-anker="mat-volet-bestand"]').click();
  await page.locator('[data-anker="mat.inventar"]').first().waitFor({ state: "visible", timeout: 20000 });
}

const browser = await chromium.launch({ executablePath: resoudreCheminChromium(), headless: true });
let bureau = null;
const preuves = dossierPreuve("S068");
let codeCourt = null;
try {
  bureau = await ouvrirCompte(browser, "p-rolle-material", { pfad: "/material" });
  const page = bureau.page;
  await page.waitForLoadState("networkidle", { timeout: 60000 }).catch(() => {});
  R.build_servi_debut = await buildServi(page);
  console.log("  build servi (début) :", R.build_servi_debut);
  await ouvrirBestand(page);

  const dejaLa = await ligneArticle(page).count();
  dire("article_deja_present", dejaLa > 0);

  if (!dejaLa) {
    await page.locator('button:has-text("+ Artikel")').first().click();
    await page.waitForTimeout(600);
    const bloc = page.locator('[data-anker="mat.inventar"] .kf-item.blau').first();
    await bloc.waitFor({ state: "visible", timeout: 20000 });
    const form = bloc.locator(".fp-form").first();
    const txt = form.locator('input.inp:not([type="number"])');
    await txt.nth(0).fill(NOM);                 // Name
    await txt.nth(1).fill("T15-EXERCICE");      // Gruppe
    await txt.nth(2).fill(EINHEIT);             // Einheit
    await txt.nth(3).fill(STANDORT);            // Standort
    const nums = form.locator('input[type="number"]');
    await nums.nth(0).fill(BESTAND);
    await nums.nth(1).fill(MINDEST);
    await nums.nth(2).fill(PREIS);
    await nums.nth(3).fill(QR_ANZAHL);
    dire("champs_texte_formulaire", await txt.count());
    dire("champs_nombre_formulaire", await nums.count());
    const av = await toastTexte(page);
    // « Speichern » vit DANS .kf-item.blau mais HORS de .fp-form (App.jsx:15897).
    await bloc.locator('button:has-text("Speichern")').click();
    dire("toast_apres_speichern", await toastChange(page, av));
  }

  // ---------- P01 : l'article conserve unité / stock / coût, APRÈS rechargement ----------
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForLoadState("networkidle", { timeout: 45000 }).catch(() => {});
  await ouvrirBestand(page);
  await page.waitForTimeout(1000);
  const lg = ligneArticle(page);
  const relu = await lg.innerText().catch(() => null);
  R.assertions.ligne_relue = relu;
  dire("ligne_relue", relu);
  await lg.screenshot({ path: join(preuves, "S068-ligne-article.png") }).catch(() => {});
  R.assertions.P01 = {
    nom: !!relu && relu.includes(NOM),
    einheit: !!relu && relu.includes(EINHEIT),
    bestand: !!relu && /\b20\b/.test(relu),
    preis: !!relu && /12[.,]50/.test(relu),
  };

  // ---------- P04 : la Bestandslage est LUE avant toute sortie ----------
  R.assertions.P04_bestand_lu_avant_sortie = R.assertions.P01.bestand;

  // ---------- le CODE COURT de l'article, affiché sous son QR ----------
  await page.locator('button:has-text("QR-Verfolgung")').click();
  await page.waitForTimeout(2000);
  // La grille des QR vit sous un ONGLET INTERNE de QR-Verfolgung
  // (MaterialVerfolgung.jsx:811, TABS → « 📦 Artikel »), pas sous celui
  // par défaut (« 📊 Übersicht »). Puis on RESTREINT par la recherche :
  // la grille porte tout l'inventaire réel, et on ne veut que le nôtre.
  await page.locator('button:has-text("Artikel")').filter({ hasNotText: "+" }).last().click();
  await page.waitForTimeout(1200);
  const recherche = page.locator('input.search').first();
  if (await recherche.count()) { await recherche.fill(NOM); await page.waitForTimeout(1200); }
  dire("nb_cartes_apres_recherche", await page.locator('.kf-item.mat-qr-karte').count());
  const carteQr = page.locator('.kf-item.mat-qr-karte').filter({ hasText: NOM }).first();
  const carteVue = await carteQr.waitFor({ state: "visible", timeout: 20000 }).then(() => true).catch(() => false);
  dire("carte_qr_trouvee", carteVue);
  const texteCarte = carteVue ? await carteQr.innerText().catch(() => null) : null;
  R.assertions.carte_qr_texte = texteCarte;
  if (carteVue) await carteQr.screenshot({ path: join(preuves, "S068-carte-qr-bureau.png") }).catch(() => {});
  // le code court est de la forme M-XXXXXX, écrit sous le QR
  codeCourt = texteCarte ? ((texteCarte.match(/\bM-[A-Z0-9]{4,10}\b/) || [])[0] || null) : null;
  dire("code_court_releve", codeCourt);

  // ---------- P02 : une unité suivie individuellement est retrouvée ----------
  //  `qrEinheiten` (logic.js:888) : `qrAnzahl` PRIME sur le switch de
  //  catégorie et plafonne au Bestand — qrAnzahl 3 sur bestand 20 doit
  //  donner trois unités Nr. 1-3. Le code d'une unité est
  //  `M-XXXXXX-00N` (matEinheitCode, logic.js:740) et `scanArtikel`
  //  résout article ET numéro d'unité. On ouvre donc l'unité n°2 par la
  //  porte de scan du bureau, et on relit ce que la fiche nomme.
  const nbEtiquettes = texteCarte ? ((texteCarte.match(/(\d+)\s+Etiketten/) || [])[1] || null) : null;
  R.assertions.P02_unites = {
    chip_einzel_qr_categorie: !!texteCarte && /Einzel-QR aktiv/.test(texteCarte),
    nb_etiquettes_annonce: nbEtiquettes,
    mention_plage: !!texteCarte && /Nr\.\s*1[–-]3/.test(texteCarte),
  };
  dire("P02_unites_annonce", R.assertions.P02_unites);

  if (codeCourt) {
    const codeUnite = `${codeCourt}-002`;
    await page.locator('[data-anker="material-qr-scannen"]').first().click();
    await page.waitForTimeout(1500);
    const modalB = page.locator('.modal-bg').first();
    const champB = modalB.locator('input[placeholder="M-XXXXXX"]').first();
    const laB = await champB.waitFor({ state: "visible", timeout: 15000 }).then(() => true).catch(() => false);
    if (laB) {
      await champB.fill(codeUnite);
      await modalB.locator('button:has-text("Öffnen")').first().click();
      await page.waitForTimeout(3000);
    }
    const corpsB = await page.locator("body").innerText().catch(() => "");
    R.assertions.P02_unites.code_unite_demande = codeUnite;
    R.assertions.P02_unites.champ_present = laB;
    R.assertions.P02_unites.unite_nommee_a_l_ecran = corpsB.includes(codeUnite);
    R.assertions.P02_unites.article_nomme_a_l_ecran = corpsB.includes(NOM);
    dire("P02_unite_ouverte", {
      code: codeUnite, champ: laB,
      unite_nommee: R.assertions.P02_unites.unite_nommee_a_l_ecran,
      article_nomme: R.assertions.P02_unites.article_nomme_a_l_ecran,
    });
    // §7 : `.modal-bg` couvre TOUTE la fenêtre — le capturer revient à une
    // capture plein écran. On vise la BOÎTE elle-même, pas son fond.
    const fiche = page.locator('.modal-bg .modal, .modal-bg > div').filter({ hasText: codeUnite }).first();
    if (await fiche.count()) await fiche.screenshot({ path: join(preuves, "S068-unite-002-ouverte.png") }).catch(() => {});
  }

  R.build_servi_fin = await buildServi(page);
} catch (e) {
  R.erreur_bureau = String(e && e.message || e);
  console.log("  ERREUR bureau :", R.erreur_bureau);
} finally {
  if (bureau) await fermerCompte(bureau).catch(() => {});
}

// ---------- P03 + N01/N02 : LE CODE DU QR OUVRE-T-IL LE BON OBJET ? ----------
if (codeCourt) {
  let c = null;
  try {
    c = await ouvrirCompte(browser, "p-sim5-m01", { pfad: "/ma/material" });
    const p = c.page;
    await p.waitForLoadState("networkidle", { timeout: 60000 }).catch(() => {});
    await p.locator('[data-anker="ma-material-scan"]').first().click();
    await p.waitForTimeout(1500);
    // Le geste se borne AU MODAL : hors de lui, « Öffnen » tombe sur un
    // bouton de la page qui vit derrière (mesuré : le QR-preview d'un
    // autre article), et le fond du modal intercepte le clic.
    const modal = p.locator('.modal-bg').first();
    const champ = modal.locator('input[placeholder="M-XXXXXX"]').first();
    const laChamp = await champ.waitFor({ state: "visible", timeout: 15000 }).then(() => true).catch(() => false);
    dire("champ_code_manuel_present", laChamp);
    if (laChamp) {
      await champ.fill(codeCourt);
      await modal.locator('button:has-text("Öffnen")').first().click();
      await p.waitForTimeout(3000);
    }
    const corps = await p.locator("body").innerText().catch(() => "");
    R.assertions.P03 = {
      porte_utilisee: "saisie manuelle du code sous le QR (MaterialScan.jsx:130) — la caméra n'est PAS exercée",
      champ_present: laChamp,
      article_nomme_a_l_ecran: corps.includes(NOM),
    };
    dire("P03", R.assertions.P03);
    const fiche = p.locator("div").filter({ hasText: NOM }).last();
    if (await fiche.count()) await fiche.screenshot({ path: join(preuves, "S068-code-ouvre-chez-le-salarie.png") }).catch(() => {});
  } catch (e) {
    R.assertions.P03 = { erreur: String(e && e.message || e) };
    console.log("  ERREUR P03 :", String(e && e.message || e));
  } finally { if (c) await fermerCompte(c).catch(() => {}); }

  // N01/N02 : ouvrir n'est ni remettre ni sortir — le stock doit être intact
  let b2 = null;
  try {
    b2 = await ouvrirCompte(browser, "p-rolle-material", { pfad: "/material" });
    const page = b2.page;
    await page.waitForLoadState("networkidle", { timeout: 60000 }).catch(() => {});
    await ouvrirBestand(page);
    await page.waitForTimeout(1200);
    const apres = await ligneArticle(page).innerText().catch(() => null);
    R.assertions.N01_N02 = {
      ligne_apres_ouverture: apres,
      stock_inchange: !!apres && /\b20\b/.test(apres),
      identique_mot_pour_mot: apres === R.assertions.ligne_relue,
    };
    dire("N01_N02", { stock_inchange: R.assertions.N01_N02.stock_inchange, identique: R.assertions.N01_N02.identique_mot_pour_mot });
    R.build_servi_fin = await buildServi(page);
  } catch (e) {
    R.assertions.N01_N02 = { erreur: String(e && e.message || e) };
  } finally { if (b2) await fermerCompte(b2).catch(() => {}); }
}

await browser.close().catch(() => {});
writeFileSync(new URL("./_t15-chap14-s068-resultat.json", import.meta.url), JSON.stringify({ ...R, codeCourt }, null, 2));
console.log("  build servi (fin) :", R.build_servi_fin);
