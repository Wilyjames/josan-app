// ============================================================
//  T15 · CHAPITRE 14 · S069 « Nous sortons le matériel pour A »
//  (PAR_MA : S069-M01…M05).
//
//  LU AVANT D'ÉCRIRE (MaterialAktionSheet.jsx l.272-350) :
//   - l'Ausgabe demande Baustelle (liste de l'Einsatzplanung), Menge,
//     Übergabeart (« direkt » ou « depot »), Empfänger, puis
//     « ✓ Ausgabe verbindlich buchen ».
//   - DEUX GARDES, et elles tombent toutes seules dans notre cas :
//     ① l'Empfänger est groupé en « Auf dieser Baustelle eingeplant » et
//        « Andere (Grund Pflicht) ». Nos cinq ne sont planifiés nulle
//        part (chapitre 7 : 0 Einsatz KW45), donc le MOTIF est exigé.
//     ② « depot » exige en plus une PHOTO du lieu de dépôt (l.169-171 :
//        le code lève « Foto des Ablageorts ist Pflicht »), et le bouton
//        se grise en NOMMANT ce qui manque (l.153 « Fehlt: Foto … »).
//     C'est exactement S069.P02 — on mesure le refus AVANT de fournir.
//   - Le bouton est `disabled` tant qu'il manque Baustelle, Menge,
//     Empfänger, le Grund ou la photo : on relève donc son état ET son
//     `title`, qui porte le motif.
//
//  PRUDENCE §7 : la liste des Empfänger porte tout le roster. Jamais
//  capturée. On choisit par le texte exact de nos cinq noms, et on ne
//  capture que la boîte de notre propre article et notre ligne
//  d'inventaire.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen } from "./aides.mjs";

const NOM = "T15 SIM5 — Artikel d'exercice";
const MENGE = "2";
const MOTIF = "T15 SIM5 — sortie d'exercice, hors planification";
// REPRISE CIBLÉE : seule S069-M03 est restée sans verdict — son clic sur
// « Ausgabe verbindlich buchen » a expiré au passage précédent, et le
// contrôle en lecture seule a confirmé 0 mouvement pour Cem Muster (les
// quatre autres en ont un chacun). Rien d'autre n'est rejoué : les quatre
// instances abouties ont leur preuve et ne se remesurent pas.
const MA = [
  { code: "M03", nom: "Cem Muster", art: "direkt" },
];

const R = {
  etape: "S069-M03 (reprise ciblée)", quand: new Date().toISOString(),
  build_servi_debut: null, build_servi_fin: null,
  bestand_avant: null, bestand_apres: null,
  instances: {}, journal: [], refus: [],
};
const dire = (k, v) => { R.journal.push({ [k]: v }); console.log(`  ${k} :`, JSON.stringify(v)); };
const buildServi = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("script[src]")].map((x) => x.src);
  return (s.map((u) => (u.match(/index-[A-Za-z0-9_-]+\.js/) || [])[0]).filter(Boolean))[0] || null;
});
const toastTexte = (page) => page.locator('[data-testid="toast"]').first().innerText().catch(() => null);
async function toastChange(page, avant, { timeoutMs = 15000 } = {}) {
  const r = await wiederholtPruefen(async () => {
    const t = await toastTexte(page);
    return { ok: t != null && t !== avant, valeur: t };
  }, { timeoutMs, taktMs: 400 });
  return r.valeur;
}
async function wahlParTexte(page, knopf, texteExact) {
  await knopf.click();
  const ligne = page.locator(`.jw-blatt button.jw-zeile:has-text("${texteExact}")`).first();
  const vu = await ligne.waitFor({ state: "visible", timeout: 8000 }).then(() => true).catch(() => false);
  if (!vu) { await page.keyboard.press("Escape").catch(() => {}); return false; }
  await ligne.click(); await page.waitForTimeout(300); return true;
}
const ligneArticle = (page) => page.locator("tr").filter({ hasText: NOM }).first();

/** La boîte se ferme par SON « × » (MaterialAktionSheet.jsx:203) : Échap ne
 *  la ferme pas, et une boîte restée ouverte fait échouer toutes les
 *  instances suivantes — c'est ce qui est arrivé à M02-M05 au premier jet. */
async function fermerLaBoite(page) {
  const x = page.locator('.modal-bg button.m-x[aria-label="Schließen"]').first();
  if (await x.count()) await x.click().catch(() => {});
  await page.waitForTimeout(900);
  const reste = await page.locator('.modal-bg').count();
  if (reste) { await page.keyboard.press("Escape").catch(() => {}); await page.waitForTimeout(600); }
  return (await page.locator('.modal-bg').count()) === 0;
}

async function ouvrirBestand(page) {
  await page.locator('[data-anker="mat-volet-bestand"]').click();
  await page.locator('[data-anker="mat.inventar"]').first().waitFor({ state: "visible", timeout: 20000 });
}
async function ouvrirCarteArticle(page) {
  await page.locator('button:has-text("QR-Verfolgung")').click();
  await page.waitForTimeout(1800);
  await page.locator('button:has-text("Artikel")').filter({ hasNotText: "+" }).last().click();
  await page.waitForTimeout(1000);
  const recherche = page.locator('input.search').first();
  if (await recherche.count()) { await recherche.fill(NOM); await page.waitForTimeout(1200); }
  return page.locator('.kf-item.mat-qr-karte').filter({ hasText: NOM }).first();
}

// une petite image réelle (PNG 1×1), écrite à la volée — jamais une photo du staging
const PNG_1x1 = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64");

const browser = await chromium.launch({ executablePath: resoudreCheminChromium(), headless: true });
let bureau = null;
const preuves = dossierPreuve("S069");
try {
  bureau = await ouvrirCompte(browser, "p-rolle-material", { pfad: "/material" });
  const page = bureau.page;
  await page.waitForLoadState("networkidle", { timeout: 60000 }).catch(() => {});
  R.build_servi_debut = await buildServi(page);
  console.log("  build servi (début) :", R.build_servi_debut);

  await ouvrirBestand(page);
  await page.waitForTimeout(1000);
  R.bestand_avant = await ligneArticle(page).innerText().catch(() => null);
  dire("bestand_avant", R.bestand_avant);

  for (const m of MA) {
    const o = { nom: m.nom, uebergabeart: m.art };
    try {
      const carte = await ouvrirCarteArticle(page);
      await carte.locator('[data-anker="material-ausgeben-direkt"]').click();
      await page.waitForTimeout(1500);
      const boite = page.locator('.modal-bg').first();
      await boite.waitFor({ state: "visible", timeout: 15000 });
      // « Materialausgabe starten » si la boîte s'ouvre sur son menu
      const demarrer = boite.locator('button:has-text("Materialausgabe starten")');
      if (await demarrer.count()) { await demarrer.first().click(); await page.waitForTimeout(1000); }

      const knopfs = boite.locator("button.jw-knopf");
      // ① Baustelle — on relève ce que l'Einsatzplanung offre, sans le deviner
      await knopfs.nth(0).click();
      const opts = page.locator('.jw-blatt button.jw-zeile');
      const n = await opts.count();
      let baustelle = null;
      for (let i = 0; i < n; i++) {
        const t = (await opts.nth(i).innerText().catch(() => "")).trim();
        if (t && !/wählen|^—/i.test(t)) { baustelle = t; break; }
      }
      if (baustelle) await opts.filter({ hasText: baustelle }).first().click();
      else await page.keyboard.press("Escape").catch(() => {});
      await page.waitForTimeout(400);
      o.baustelle_choisie = baustelle;
      o.nb_baustellen_offertes = n;

      // ② Menge
      await boite.locator('input[type="number"]').first().fill(MENGE);
      // ③ Übergabeart
      o.uebergabeart_posee = await wahlParTexte(page, knopfs.nth(1),
        m.art === "depot" ? "Am Ausgabeort ablegen" : "Direkt an Mitarbeiter");
      // ④ Empfänger
      o.empfaenger_pose = await wahlParTexte(page, knopfs.nth(2), m.nom);

      const bouton = boite.locator('button:has-text("Ausgabe verbindlich buchen")').first();
      // ---------- P02 : LE REFUS AVANT DE FOURNIR ----------
      o.garde_avant = {
        bouton_desactive: await bouton.isDisabled().catch(() => null),
        motif_affiche: await bouton.getAttribute("title").catch(() => null),
      };
      dire(`${m.code}_garde_avant`, o.garde_avant);

      // ⑤ le motif, exigé parce que nos cinq ne sont planifiés nulle part.
      //    Visé PAR SON LIBELLÉ : un `.last()` sur les champs texte tombait
      //    sur un autre champ, et la garde continuait — à juste titre — de
      //    réclamer le motif.
      const motifLabel = boite.locator('label').filter({ hasText: "Warum NICHT ein Eingeplanter" }).first();
      o.champ_motif_present = await motifLabel.count() > 0;
      if (o.champ_motif_present) { await motifLabel.locator("input").first().fill(MOTIF); await page.waitForTimeout(600); }
      o.garde_apres_motif = {
        bouton_desactive: await bouton.isDisabled().catch(() => null),
        motif_affiche: await bouton.getAttribute("title").catch(() => null),
      };
      dire(`${m.code}_garde_apres_motif`, o.garde_apres_motif);

      // ⑥ la photo, exigée seulement pour « depot »
      if (m.art === "depot") {
        const fichier = boite.locator('input[type="file"]').first();
        o.champ_photo_present = await fichier.count() > 0;
        if (o.champ_photo_present) {
          await fichier.setInputFiles({ name: "ablageort-exercice.png", mimeType: "image/png", buffer: PNG_1x1 });
          await page.waitForTimeout(1500);
        }
        o.garde_apres_photo = {
          bouton_desactive: await bouton.isDisabled().catch(() => null),
          motif_affiche: await bouton.getAttribute("title").catch(() => null),
        };
        dire(`${m.code}_garde_apres_photo`, o.garde_apres_photo);
        const boiteInt = boite.locator(".modal-b").first();
        if (await boiteInt.count()) await boiteInt.screenshot({ path: join(preuves, `S069-${m.code}-boite-depot.png`) }).catch(() => {});
      }

      // ---------- P01 : la sortie est bookée ----------
      // Le toast ne se juge plus par CHANGEMENT : au passage précédent celui
      // de M02 portait le MÊME texte que celui de M01 (« ✓ Ausgegeben an
      // ( FSG ) Mannheim Bf · 2 »), donc rien n'avait « changé » et
      // l'instrument a conclu à tort qu'aucun toast n'était venu. Le fait
      // qui tranche est le MOUVEMENT au journal, relu plus bas.
      const av = await toastTexte(page);
      const encoreDesactive = await bouton.isDisabled().catch(() => null);
      o.bouton_desactive_au_moment_du_clic = encoreDesactive;
      if (!encoreDesactive) {
        await bouton.click();
        o.toast = await toastChange(page, av);
      } else {
        o.toast = null;
        R.refus.push({ instance: `S069-${m.code}`, raison: o.garde_apres_photo || o.garde_apres_motif });
      }
      dire(`${m.code}_toast`, o.toast);
      await fermerLaBoite(page);
    } catch (e) {
      o.erreur = String(e && e.message || e);
      console.log(`  ERREUR ${m.code} :`, o.erreur);
      await fermerLaBoite(page);
    }
    R.instances[`S069-${m.code}`] = o;
  }

  // ---------- P03 / P04 : le mouvement et le disponible, relus après rechargement ----------
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForLoadState("networkidle", { timeout: 45000 }).catch(() => {});
  await ouvrirBestand(page);
  await page.waitForTimeout(1200);
  R.bestand_apres = await ligneArticle(page).innerText().catch(() => null);
  dire("bestand_apres", R.bestand_apres);
  await ligneArticle(page).screenshot({ path: join(preuves, "S069-ligne-apres-M03.png") }).catch(() => {});

  R.build_servi_fin = await buildServi(page);
} catch (e) {
  R.erreur = String(e && e.message || e);
  console.log("  ERREUR :", R.erreur);
} finally {
  if (bureau) await fermerCompte(bureau).catch(() => {});
  await browser.close().catch(() => {});
  writeFileSync(new URL("./_t15-chap14-s069-m03-resultat.json", import.meta.url), JSON.stringify(R, null, 2));
  console.log("  build servi (fin) :", R.build_servi_fin);
}
