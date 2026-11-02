// ============================================================
//  SIM5-2026-10-21 · CHAPITRE 2 · S009 — SEMER L'OBJET « KUNDE-MUSTER ».
//
//  Mesuré en direct (master, /stamm, onglet Kunden) : la liste des clients
//  du staging NE PORTE AUCUN « KUNDE-MUSTER » — l'objet que S009, puis les
//  chapitres 5, 9, 16-19 (LN/LNW) attendent n'existe pas encore. En tant que
//  semeur, priorité absolue au geste qui le CRÉE.
//
//  Choix assumés, faute de directive plus précise, et NOMMÉS comme tels :
//    - lnwTyp = FWD : seul type qui porte un gabarit (LNW_TYPEN_MIT_MUSTER),
//      déjà utilisé par d'autres clients « Musterkunde » de cette maison
//      (ex. « U310 Musterkunde FWD ») — cohérent avec A et C qui jouent le
//      gabarit numérique (fixture : « LNW digital de A », « LNW de C »).
//    - Périodizität : LAISSÉE VIDE (règle standard de la maison, 1-7 jours
//      puis ISO-semaine) — le code la documente explicitement comme « pas
//      une supposition sur le client », donc le choix le MOINS inventé.
//    - Les correspondances de code (Rollencodes) ne sont PAS inventées ici :
//      si le gabarit FWD ne les fournit pas déjà pour 150 SA / 100 SI, elles
//      restent « zu ergänzen » — un faux code plausible serait la faute que
//      cette campagne existe pour attraper (mémoire « un faux chiffre
//      plausible passe »), et S009.N02 demande justement un prérequis
//      manquant NOMMÉ, pas un document rendu arbitrairement complet.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser, schreibungenAbwarten } from "./aides.mjs";
import { navigieren, refusGelesen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const r = { konto: "p-rolle-master" };
  const c = await ouvrirCompte(browser, "p-rolle-master", { pfad: "/stamm" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  const dir = dossierPreuve("S009-COMMUN");
  try {
    r.build_servi = await c.page.evaluate(() => {
      const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
      const idx = s.find((x) => /index-.*\.js/.test(x || ""));
      return idx ? idx.replace(/^.*\//, "") : null;
    }).catch(() => null);
    await navigieren(c.page, "/stamm");
    await c.page.waitForTimeout(2000);
    await c.page.locator('[data-anker="kunden.schirm"], [data-anker="stammdaten.kunden"]').first().scrollIntoViewIfNeeded().catch(() => {});

    const avant = await c.page.locator('[data-anker="kunden.liste"] [data-anker="kunden.waehlen"]').evaluateAll((els) => els.map((e) => (e.textContent || "").trim()));
    r.clients_avant = avant.length;
    r.kunde_muster_deja_present_avant = avant.some((n) => /KUNDE-MUSTER/i.test(n));

    if (!r.kunde_muster_deja_present_avant) {
      const champ = c.page.locator('[data-anker="kunden.neu-name"]');
      await champ.click();
      await champ.fill("KUNDE-MUSTER");
      await c.page.waitForTimeout(300);
      await c.page.locator('[data-anker="kunden.neu-anlegen"]').click();
      await schreibungenAbwarten(c.page, { timeoutMs: 20000 }).catch(() => {});
      await c.page.waitForTimeout(1200);
      const refus1 = await refusGelesen(c.page).catch(() => null);
      r.refus_a_la_creation = refus1;
    }

    // Ouvrir / confirmer la fiche
    const bouton = c.page.locator('[data-anker="kunden.liste"] [data-anker="kunden.waehlen"]', { hasText: /KUNDE-MUSTER/i }).first();
    const trouve = await bouton.count();
    r.bouton_kunde_muster_trouve = trouve;
    if (trouve > 0) {
      await bouton.click();
      await c.page.waitForTimeout(1000);
      const fiche = c.page.locator('[data-anker="kunden.fiche"]').first();
      r.fiche_visible = await fiche.count().then((n) => n > 0);
      if (r.fiche_visible) {
        await fiche.scrollIntoViewIfNeeded().catch(() => {});
        await fiche.screenshot({ path: join(dir, "fiche-avant-reglage.png") }).catch(() => {});

        // --- lnwTyp = FWD ---
        const typeSel = c.page.locator('[data-anker="kunden.typ"]');
        r.lnw_typ_avant = await typeSel.evaluate((el) => el.value || null).catch(() => null);
        await typeSel.selectOption("FWD").catch((e) => { r.erreur_select_type = e.message; });
        await schreibungenAbwarten(c.page, { timeoutMs: 20000 }).catch(() => {});
        await c.page.waitForTimeout(1000);
        r.lnw_typ_apres = await typeSel.evaluate((el) => el.value || null).catch(() => null);

        // --- Périodicité : laissée vide (règle standard), juste relue ---
        r.periodizitaet_valeur = await c.page.locator('[data-anker="kunden.periode"]').evaluate((el) => el.value || null).catch(() => null);
        r.periode_quelle_texte = await c.page.locator('.kst-quelle').first().innerText({ timeout: 3000 }).catch(() => null);

        // --- Rollencodes : relevé SEUL, aucune valeur inventée ---
        const codes = await c.page.locator('[data-anker="kunden.codes"] tbody tr').evaluateAll((trs) => trs.map((tr) => {
          const cells = tr.querySelectorAll("td");
          return {
            fonction: (cells[0] && cells[0].textContent || "").replace(/\s+/g, " ").trim(),
            code: (cells[1] && cells[1].textContent || "").replace(/\s+/g, " ").trim(),
          };
        })).catch(() => []);
        r.rollencodes = codes;
        r.code_150_SA = codes.find((x) => /150\s*SA/.test(x.fonction)) || null;
        r.code_100_SI = codes.find((x) => /100\s*SI/.test(x.fonction)) || null;
        await c.page.locator('[data-anker="kunden.codes"]').first().screenshot({ path: join(dir, "rollencodes.png") }).catch(() => {});

        // Relecture après rechargement (persistance) :
        await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
        await c.page.waitForTimeout(3000);
        await navigieren(c.page, "/stamm");
        await c.page.waitForTimeout(2000);
        const apres = await c.page.locator('[data-anker="kunden.liste"] [data-anker="kunden.waehlen"]').evaluateAll((els) => els.map((e) => (e.textContent || "").trim()));
        r.clients_apres_reload = apres.length;
        r.kunde_muster_present_apres_reload = apres.some((n) => /KUNDE-MUSTER/i.test(n));
        const bouton2 = c.page.locator('[data-anker="kunden.liste"] [data-anker="kunden.waehlen"]', { hasText: /KUNDE-MUSTER/i }).first();
        if (await bouton2.count()) {
          await bouton2.click();
          await c.page.waitForTimeout(1000);
          r.lnw_typ_persiste = await c.page.locator('[data-anker="kunden.typ"]').first().evaluate((el) => el.value || null).catch(() => null);
          await c.page.locator('[data-anker="kunden.fiche"]').first().screenshot({ path: join(dir, "fiche-apres-reload.png") }).catch(() => {});
        }
      }
    }
    r.refus_lu_fin = await refusGelesen(c.page).catch(() => null);
    r.ecritures = ecritures;
  } catch (e) {
    r.erreur_en_cours_de_route = e.message;
  } finally {
    off();
    await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  const dirJ = dossierPreuve("chap2-journal");
  mkdirSync(dirJ, { recursive: true });
  const pfad = join(dirJ, `S009-CREATION-KUNDE-MUSTER-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
