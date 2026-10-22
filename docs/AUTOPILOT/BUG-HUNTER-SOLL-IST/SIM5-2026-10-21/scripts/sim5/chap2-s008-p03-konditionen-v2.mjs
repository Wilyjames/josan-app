// ============================================================
//  SIM5-2026-10-21 · S008.P03 — variante datée (V-RATE) : Grundlohn de M01
//  (Alice Muster) 20 -> 22 EUR, effectif au 2026-11-04.
//
//  CORRECTIF DE PARCOURS (22.10, reprise après-midi) : la tentative
//  précédente (chap2-s008-p03-konditionen-datee.mjs) cherchait un onglet
//  "Konditionen" sous /lohnauto — CE N'EST PAS LÀ. Lecture du code
//  (src/legacy/App.jsx:14280-14311, LohnSaetzeView) : KonditionenGueltigAb
//  est montée DIRECTEMENT sous le tableau des Stundenlöhne, SUR L'ÉCRAN
//  /loehne lui-même (vue "loehne", celle déjà utilisée pour S008.P01). Pas
//  d'onglet à cliquer : l'ancre kondition.schirm vit sur la même page.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen, journalEcrituresPoser } from "./aides.mjs";
import { navigieren, waehlen, refusGelesen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const r = { konto: "p-rolle-lohn", quand: new Date().toISOString(), instance: "S008.P03" };
  let c;
  try {
    c = await ouvrirCompte(browser, "p-rolle-lohn", { pfad: "/" });
    const ecritures = [];
    const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
    r.build_servi = await lireBuild(c.page);

    r.navigation = await navigieren(c.page, "/loehne").catch((e) => ({ erreur: e.message }));
    await wiederholtPruefen(async () => {
      const n = await c.page.locator("table").count().catch(() => 0);
      return { ok: n > 0 };
    }, { timeoutMs: 60000, taktMs: 1500 });

    const dir = dossierPreuve("S008-P03-konditionen-v2");

    const schirm = c.page.locator('[data-anker="kondition.schirm"]');
    await schirm.scrollIntoViewIfNeeded().catch(() => {});
    r.schirm_pose = await schirm.count().then((n) => n > 0).catch(() => false);
    r.schirm_visible = r.schirm_pose ? await schirm.isVisible().catch(() => false) : false;

    if (!r.schirm_pose) {
      await c.page.screenshot({ path: join(dir, "ecran-sans-schirm.png"), fullPage: true }).catch(() => {});
      r.texte_page = (await c.page.evaluate(() => (document.body.innerText || "").slice(0, 2000)).catch(() => "")).trim();
    } else {
      // ---- AVANT : lire les séries déjà existantes (historique visible) ----
      const serieToutAvant = await c.page.evaluate(() => {
        const items = Array.from(document.querySelectorAll('[data-anker="kondition.serie"]'));
        return items.map((li) => (li.innerText || "").replace(/\s+/g, " ").trim());
      });
      r.series_avant = serieToutAvant;
      await schirm.screenshot({ path: join(dir, "avant-geste.png") }).catch(() => {});

      // ---- Choisir Alice Muster (JosanWahl, via waehlen() comme demande) ----
      const choixMa = await waehlen(c.page, "kondition.mitarbeiter", "Alice Muster").catch((e) => ({ ok: false, grund: e.message }));
      r.choix_mitarbeiter = choixMa;
      await c.page.waitForTimeout(500);

      // ---- "Art" reste "grundlohn" (valeur par defaut) : ne pas toucher. ----
      const probeAvantRemplissage = await c.page.locator('[data-anker="kondition.probe"]').innerText({ timeout: 4000 }).catch(() => null);
      r.probe_avant_remplissage = probeAvantRemplissage;

      // ---- Betrag = 22 (GeduldigesFeld : remplir puis sortir du champ) ----
      const champBetrag = c.page.locator('[data-anker="kondition.betrag"] input, input[data-anker="kondition.betrag"]').first();
      r.champ_betrag_trouve = await champBetrag.count();
      if (r.champ_betrag_trouve) {
        await champBetrag.click();
        await champBetrag.fill("22");
        await champBetrag.press("Tab");
      }

      // ---- Gültig ab = 2026-11-04 ----
      const champDate = c.page.locator('[data-anker="kondition.gueltig-ab"] input, input[data-anker="kondition.gueltig-ab"]').first();
      r.champ_date_trouve = await champDate.count();
      if (r.champ_date_trouve) {
        await champDate.fill("2026-11-04");
        await champDate.press("Tab");
      }

      // ---- Notiz : motif de la saisie ----
      const champNotiz = c.page.locator('[data-anker="kondition.notiz"] input, input[data-anker="kondition.notiz"], [data-anker="kondition.notiz"] textarea').first();
      r.champ_notiz_trouve = await champNotiz.count();
      if (r.champ_notiz_trouve) {
        await champNotiz.fill("SIM5 S008.P03 (V-RATE, TRAIN LOHN 22.10) : Grundlohn Alice Muster 20->22 EUR au 04.11.2026, fixture 03-FIXTURE-5-MA.json");
        await champNotiz.press("Tab");
      }
      await c.page.waitForTimeout(600);

      const probeApresRemplissage = await c.page.locator('[data-anker="kondition.probe"]').innerText({ timeout: 4000 }).catch(() => null);
      r.probe_apres_remplissage_avant_sauvegarde = probeApresRemplissage;
      await schirm.screenshot({ path: join(dir, "brouillon-rempli.png") }).catch(() => {});

      const boutonSpeichern = c.page.locator('[data-anker="kondition.speichern"]');
      r.bouton_desactive = await boutonSpeichern.isDisabled().catch(() => null);
      r.bouton_title = await boutonSpeichern.getAttribute("title").catch(() => null);

      if (r.bouton_desactive === false) {
        await boutonSpeichern.click();
        await c.page.waitForTimeout(1800);
        r.ecriture_tentee = true;
      } else {
        r.ecriture_tentee = false;
      }
      await schirm.screenshot({ path: join(dir, "apres-tentative.png") }).catch(() => {});
      r.refus_apres_clic = await refusGelesen(c.page).catch(() => null);
      const toastApres = await c.page.locator('[data-testid="toast"]').innerText({ timeout: 3000 }).catch(() => null);
      r.toast_apres_clic = toastApres;

      // ---- APRÈS : rechargement COMPLET, relecture ----
      await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
      await navigieren(c.page, "/loehne").catch(() => {});
      await wiederholtPruefen(async () => {
        const n = await c.page.locator("table").count().catch(() => 0);
        return { ok: n > 0 };
      }, { timeoutMs: 60000, taktMs: 1500 });
      const schirm2 = c.page.locator('[data-anker="kondition.schirm"]');
      await schirm2.scrollIntoViewIfNeeded().catch(() => {});
      r.schirm_pose_apres_reload = await schirm2.count().then((n) => n > 0).catch(() => false);
      if (r.schirm_pose_apres_reload) {
        const serieToutApres = await c.page.evaluate(() => {
          const items = Array.from(document.querySelectorAll('[data-anker="kondition.serie"]'));
          return items.map((li) => (li.innerText || "").replace(/\s+/g, " ").trim());
        });
        r.series_apres_reload = serieToutApres;
        await schirm2.screenshot({ path: join(dir, "apres-reload.png") }).catch(() => {});

        // Ouvrir la série d'Alice Muster (Grundlohn) si présente, pour lire
        // l'historique complet (anciennes periodes + nouvelle), et vérifier
        // que les anciennes periodes restent lisibles (pas remplacées).
        const serieAlice = c.page.locator('[data-anker="kondition.serie"]', { hasText: "Alice Muster" }).first();
        if (await serieAlice.count()) {
          const boutonOuvrir = serieAlice.locator('[data-anker="kondition.serie-auf"]').first();
          await boutonOuvrir.click().catch(() => {});
          await c.page.waitForTimeout(500);
          const versions = await serieAlice.evaluate((el) => {
            const vs = Array.from(el.querySelectorAll('[data-anker="kondition.version"]'));
            return vs.map((v) => (v.innerText || "").replace(/\s+/g, " ").trim());
          }).catch(() => []);
          r.versions_alice_apres_reload = versions;
          await serieAlice.screenshot({ path: join(dir, "serie-alice-historique.png") }).catch(() => {});
        } else {
          r.versions_alice_apres_reload = null;
          r.serie_alice_absente = true;
        }

        // Relire la probe au jour choisi par defaut (aujourd'hui, AVANT le 04.11)
        // pour M01 Grundlohn : doit encore montrer la version ANCIENNE/Stammdaten,
        // pas la nouvelle 22€ (la date d'effet n'est pas encore atteinte).
        const choixMa2 = await waehlen(c.page, "kondition.mitarbeiter", "Alice Muster").catch((e) => ({ ok: false, grund: e.message }));
        r.choix_mitarbeiter_releture = choixMa2;
        await c.page.waitForTimeout(500);
        const probeAujourdhui = await c.page.locator('[data-anker="kondition.probe"]').innerText({ timeout: 4000 }).catch(() => null);
        r.probe_releture_aujourdhui = probeAujourdhui;
        await schirm2.screenshot({ path: join(dir, "probe-releture-aujourdhui.png") }).catch(() => {});

        // Et au jour d'effet (Stand am = 2026-11-04) : doit montrer 22€.
        const champStichtag = c.page.locator('[data-anker="kondition.stichtag"] input, input[data-testid="kge-stichtag"]').first();
        if (await champStichtag.count()) {
          await champStichtag.fill("2026-11-04").catch(() => {});
          await champStichtag.press("Tab").catch(() => {});
          await c.page.waitForTimeout(500);
          const probeAuJourEffet = await c.page.locator('[data-anker="kondition.probe"]').innerText({ timeout: 4000 }).catch(() => null);
          r.probe_au_jour_effet_04_11 = probeAuJourEffet;
          await schirm2.screenshot({ path: join(dir, "probe-au-jour-effet.png") }).catch(() => {});
        }
      }
    }

    r.ecritures = ecritures;
    off();

    writeFileSync(join(dir, "RESULTATS.json"), JSON.stringify(r, null, 2) + "\n");
    console.log("ECRIT:", join(dir, "RESULTATS.json"));
    console.log(JSON.stringify(r, null, 2));
  } catch (e) {
    r.erreur_en_cours_de_route = e.message;
    console.error("ECHEC:", e);
  } finally {
    if (c) await fermerCompte(c).catch(() => {});
  }
  await browser.close().catch(() => {});
}
main().catch((e) => { console.error("chap2-s008-p03-konditionen-v2 : ECHEC FATAL", e); process.exit(2); });
