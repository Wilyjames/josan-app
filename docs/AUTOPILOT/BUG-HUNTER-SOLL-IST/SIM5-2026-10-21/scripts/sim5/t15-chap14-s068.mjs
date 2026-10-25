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
//   - LE QR N'EST PAS UNE PHOTO À DÉCHIFFRER : `matDeepLink`
//     (lib/qr.js:14) encode littéralement `<origin>/?mat=<id>&unit=<n>`,
//     et l'app relit ces deux paramètres au démarrage, côté bureau
//     (App.jsx:4170) ET côté salarié (App.jsx:19668). Ouvrir cette URL
//     dans le compte du salarié EST ce que fait un scan — la caméra ne
//     sert qu'à lire l'URL. Je le dis au lieu de laisser croire que
//     l'appareil photo a été exercé.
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
let artikelId = null;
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
    const form = page.locator('[data-anker="mat.inventar"] .fgrid').first();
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
    await form.locator('button:has-text("Speichern")').click();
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

  // ---------- l'id de l'article, pour fabriquer le lien du QR ----------
  await page.locator('button:has-text("QR-Verfolgung")').click();
  await page.waitForTimeout(1800);
  artikelId = await page.evaluate((nom) => {
    const el = [...document.querySelectorAll("[data-material-key]")]
      .find((e) => (e.innerText || "").includes(nom));
    if (el) return el.getAttribute("data-material-key");
    const b = [...document.querySelectorAll('[data-anker="material-ausgeben-direkt"]')]
      .map((x) => x.closest("[data-material-key]")).find(Boolean);
    return b ? b.getAttribute("data-material-key") : null;
  }, NOM);
  dire("artikel_id_trouve_dans_la_page", !!artikelId);

  // ---------- P02 : une unité suivie individuellement est retrouvée ----------
  const carte = page.locator("div,tr").filter({ hasText: NOM }).first();
  const texteCarte = await carte.innerText().catch(() => null);
  R.assertions.P02_einzel_qr = {
    mention_einzel_qr: !!texteCarte && /Einzel-QR aktiv/.test(texteCarte),
    mention_etiketten: !!texteCarte && /Etiketten/.test(texteCarte),
    extrait: texteCarte ? texteCarte.slice(0, 400) : null,
  };
  dire("P02_einzel_qr", { ...R.assertions.P02_einzel_qr, extrait: undefined });

  R.build_servi_fin = await buildServi(page);
} catch (e) {
  R.erreur_bureau = String(e && e.message || e);
  console.log("  ERREUR bureau :", R.erreur_bureau);
} finally {
  if (bureau) await fermerCompte(bureau).catch(() => {});
}

// ---------- P03 + N01/N02 : LE QR OUVRE-T-IL LE BON OBJET CHEZ LE SALARIÉ ? ----------
if (artikelId) {
  let c = null;
  try {
    c = await ouvrirCompte(browser, "p-sim5-m01", { pfad: `/?mat=${encodeURIComponent(artikelId)}&unit=1` });
    const p = c.page;
    await p.waitForLoadState("networkidle", { timeout: 60000 }).catch(() => {});
    await p.waitForTimeout(2500);
    const corps = await p.locator("body").innerText().catch(() => "");
    R.assertions.P03 = {
      url_ouverte: p.url(),
      article_nomme_a_l_ecran: corps.includes(NOM),
      onglet_material: /material/i.test(p.url()) || corps.includes("MATERIAL"),
    };
    dire("P03", R.assertions.P03);
    const panneau = p.locator("div").filter({ hasText: NOM }).last();
    if (await panneau.count()) await panneau.screenshot({ path: join(preuves, "S068-qr-chez-le-salarie.png") }).catch(() => {});
  } catch (e) {
    R.assertions.P03 = { erreur: String(e && e.message || e) };
    console.log("  ERREUR P03 :", String(e && e.message || e));
  } finally { if (c) await fermerCompte(c).catch(() => {}); }

  // N01/N02 : le stock n'a pas bougé et aucun mouvement n'est né du seul « scan »
  let b2 = null;
  try {
    b2 = await ouvrirCompte(browser, "p-rolle-material", { pfad: "/material" });
    const page = b2.page;
    await page.waitForLoadState("networkidle", { timeout: 60000 }).catch(() => {});
    await ouvrirBestand(page);
    await page.waitForTimeout(1000);
    const apres = await ligneArticle(page).innerText().catch(() => null);
    R.assertions.N01_N02 = {
      ligne_apres_scan: apres,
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
R.artikel_id_releve = artikelId ? "(relevé, gardé hors du rendu)" : null;
writeFileSync(new URL("./_t15-chap14-s068-resultat.json", import.meta.url), JSON.stringify({ ...R, artikelId }, null, 2));
console.log("  build servi (fin) :", R.build_servi_fin);
