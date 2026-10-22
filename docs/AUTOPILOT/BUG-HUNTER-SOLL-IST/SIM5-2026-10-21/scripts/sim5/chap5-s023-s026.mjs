// ============================================================
//  TRAIN LN · CHAPITRE 5 (S023-S026) · p-rolle-projektmanager · /projekte
//
//  S023 : crée SIM-A / SIM-B / SIM-C, même client KUNDE-MUSTER, Budget+Soll.
//  S024 : Kundenkatalog (Preiskatalog je Kunde) + Preis par projet (A/B/C),
//         fixture : A M01=50/M02=40, B M03=45/M04=35, C M05=60 EUR/h —
//         codes réels 150 SA (M01/M03/M05) et 100 SI (M02/M04), déjà établis
//         par S009 (ist/kapitel-02.json). Le catalogue client est PAR CODE
//         (un seul client, FUNKTIONEN entières) : il ne peut PAS porter trois
//         valeurs différentes pour un même code 150 SA. Les trois valeurs
//         distinctes par chantier ne peuvent exister qu'au niveau du PROJET
//         (Preis €/h de la table Soll, qui remplace le défaut du Kundenkatalog
//         pour CE projet) — relevé à l'écran, pas supposé.
//  S025 : Machbarkeit prüfen sur SIM-C.
//  S026 : Soll/Ist de C relus ; Nachtrag-Kandidaten (vide tant que les faits
//         terrain de l'étape 96 ne sont pas joués).
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser, hausInDerSeite, schreibungenAbwarten } from "./aides.mjs";
import { navigieren, refusGelesen, waehlen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

async function attendreMaison(page) {
  const deadline = Date.now() + 90000;
  let h = await page.evaluate(hausInDerSeite).catch(() => ({}));
  while (!h.haus && !h.profilwahl && !h.formular && Date.now() < deadline) {
    await page.waitForTimeout(500);
    h = await page.evaluate(hausInDerSeite).catch(() => ({}));
  }
  return h;
}
async function buildServi(page) {
  return page.evaluate(() => {
    const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
    const idx = s.find((x) => /index-.*\.js/.test(x || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

async function listeProjets(page) {
  return page.locator('[data-anker="projekte.projekt"]').evaluateAll((els) => els.map((e) => (e.textContent || "").replace(/\s+/g, " ").trim()));
}

async function creerProjet(page, { titel, kunde, budget }) {
  // Ouvrir le formulaire (interrupteur, texte exact "Neues Projekt") —
  // c'est un VRAI TOGGLE (setNeuOffen(!neuOffen)) : s'il est déjà ouvert
  // (laissé ainsi par un geste précédent), le cliquer de nouveau le
  // REFERME, et la feuille n'apparaît jamais. On ne clique que si fermée.
  let feuille = page.locator('[data-anker="pm-projekt-anlegen"]');
  if (!(await feuille.count())) {
    const toggle = page.locator("button", { hasText: "➕" }).filter({ hasText: "Neues Projekt" }).first();
    await toggle.click();
    await page.waitForTimeout(400);
  }
  await feuille.waitFor({ state: "visible", timeout: 8000 });
  await feuille.locator("label", { hasText: "Titel (Maßnahme)" }).locator("input").fill(titel);
  await feuille.locator("label", { hasText: /^Kunde$/ }).locator("input").fill(kunde);
  await page.waitForTimeout(150);
  await feuille.locator("label", { hasText: "Budget" }).locator("input").fill(String(budget));
  await page.waitForTimeout(150);
  await feuille.locator("button", { hasText: "Anlegen" }).click();
  // Sous charge (CPU Supabase actuelle, mesure du 22.10) une écriture peut
  // rester en vol plusieurs secondes : un délai FIXE risque de la couper en
  // rechargeant la page avant qu'elle n'ait atteint le serveur. On attend le
  // retour à zéro de `window.__josanInFlight` (schreibungenAbwarten), pas un
  // chrono arbitraire.
  const fin = await schreibungenAbwarten(page, { timeoutMs: 30000 }).catch((e) => ({ ok: false, grund: e.message }));
  await page.waitForTimeout(800);
  return fin;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const r = { konto: "p-rolle-projektmanager" };
  const c = await ouvrirCompte(browser, "p-rolle-projektmanager", { pfad: "/projekte" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  const dir = dossierPreuve("S023-S026-COMMUN");
  try {
    r.maison = await attendreMaison(c.page);
    r.build_servi = await buildServi(c.page);
    await navigieren(c.page, "/projekte");
    await c.page.waitForTimeout(1500);

    // ---------- S023 : créer SIM-A / SIM-B / SIM-C ----------
    r.projets_avant = await listeProjets(c.page);
    r.sim_deja_presents_avant = r.projets_avant.filter((p) => /SIM-[ABC]/.test(p));

    const specs = [
      { titel: "SIM-A", budget: 24000 },
      { titel: "SIM-B", budget: 21000 },
      { titel: "SIM-C", budget: 35000 },
    ];
    r.creations = [];
    for (const spec of specs) {
      const avant = await listeProjets(c.page);
      const dejaLa = avant.some((p) => p.includes(spec.titel));
      if (dejaLa) { r.creations.push({ titel: spec.titel, deja_present: true }); continue; }
      const refusAvant = await refusGelesen(c.page).catch(() => null);
      await creerProjet(c.page, { titel: spec.titel, kunde: "KUNDE-MUSTER", budget: spec.budget });
      const refusApres = await refusGelesen(c.page).catch(() => null);
      const apres = await listeProjets(c.page);
      const creeTrouve = apres.some((p) => p.includes(spec.titel) && /KUNDE-MUSTER/.test(p));
      // ⚠ Reload immédiat après CHAQUE création : la mesure du 22.10 (ce même
      // train) a vu les 13 projets préexistants (VT2609-B01..B07, BE-PM…)
      // disparaître totalement entre deux passes de ce script (0 au lieu de
      // 13, confirmé par un contexte neuf, un compte neuf, aucune suppression
      // appelée par ce script) — PROJEKTE_KEY est un seul blob (sGet/sSet,
      // src/modules/projekte/repository.js), sérialisé par `sSeriell` dans
      // CETTE session seulement, jamais entre sessions : un lecteur-écrivain
      // concurrent d'une AUTRE session (autre agent de la campagne, même
      // staging) peut réécrire le tableau entier sur une lecture périmée et
      // perdre les ajouts d'autrui. On vérifie donc APRÈS CHAQUE geste, pas
      // seulement à la fin, pour dater précisément une éventuelle perte.
      await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
      await attendreMaison(c.page);
      await navigieren(c.page, "/projekte");
      await c.page.waitForTimeout(1500);
      const apresReload = await listeProjets(c.page);
      r.creations.push({
        titel: spec.titel, deja_present: false, refus_avant: refusAvant, refus_apres: refusApres,
        trouve_avant_reload: creeTrouve, nb_projets_avant_ce_geste: avant.length,
        nb_projets_apres_reload: apresReload.length, trouve_apres_reload: apresReload.some((p) => p.includes(spec.titel)),
      });
      writeFileSync(join(dossierPreuve("chap5-journal"), "_en-cours.json"), JSON.stringify(r, null, 2) + "\n");
    }
    // Filet : sous la charge actuelle (lecture/écriture instables, voir note
    // plus haut), une création peut ne pas avoir pris. On relit l'état réel
    // et on retente UNE fois, pour chaque SIM-X manquant seulement.
    let courante = await listeProjets(c.page);
    for (const spec of specs) {
      if (courante.some((p) => p.includes(spec.titel))) continue;
      const refusAvant2 = await refusGelesen(c.page).catch(() => null);
      await creerProjet(c.page, { titel: spec.titel, kunde: "KUNDE-MUSTER", budget: spec.budget });
      await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
      await attendreMaison(c.page);
      await navigieren(c.page, "/projekte");
      await c.page.waitForTimeout(1500);
      courante = await listeProjets(c.page);
      r.creations.push({ titel: spec.titel, nouvelle_tentative: true, refus_avant: refusAvant2, trouve_apres_reload: courante.some((p) => p.includes(spec.titel)) });
    }
    await c.page.screenshot({ path: join(dir, "s023-liste-apres-creation.png") }).catch(() => {});

    // N01 : la création ne crée pas de Schichten — relevé sur CHAQUE carte créée
    // (le texte « N Schichten » est déjà visible dans la carte elle-même).
    r.projets_apres_creation = await listeProjets(c.page);
    r.s023_n01_schichten_des_sim = r.projets_apres_creation
      .filter((p) => /SIM-[ABC]/.test(p))
      .map((p) => ({ carte: p.slice(0, 60), schichten: (/(\d+) Schichten/.exec(p) || [null, null])[1] }));

    // Ouvrir chaque SIM-X, régler Budget/Soll (SOLL h) et Preis €/h par code —
    // relevé après rechargement (persistance).
    r.par_projet = {};
    const FUNKT = [
      { titel: "SIM-A", codes: { "150 SA": "50", "100 SI": "40" } },
      { titel: "SIM-B", codes: { "150 SA": "45", "100 SI": "35" } },
      { titel: "SIM-C", codes: { "150 SA": "60" } },
    ];
    for (const spec of FUNKT) {
      // Revenir à LA LISTE avant de chercher la carte suivante : ouvrir un
      // projet bascule l'écran en vue « étage 2 », où [data-anker=
      // "projekte.projekt"] n'existe plus — chercher la carte suivante sans
      // revenir d'abord la rendrait introuvable à tort (pas un écart Josan).
      const retour = c.page.locator('[data-anker="projekte.zurueck"]');
      if (await retour.count()) { await retour.click(); await c.page.waitForTimeout(800); }
      const carte = c.page.locator('[data-anker="projekte.projekt"]', { hasText: spec.titel }).first();
      const n = await carte.count();
      const pr = { ouvert: n > 0 };
      if (n > 0) {
        await carte.click();
        await c.page.waitForTimeout(1200);
        pr.titre_ouvert = await c.page.locator('[data-anker="projekte.titel"]').innerText({ timeout: 5000 }).catch(() => null);
        // Soll : heures par code (ex. 150 SA = 8h, juste pour avoir un Soll non vide)
        const sollSection = c.page.locator('[data-anker="projekte.soll"]').locator("xpath=ancestor::section").first();
        for (const [code, prix] of Object.entries(spec.codes)) {
          const col = sollSection.locator("thead th", { hasText: code });
          const idx = await col.evaluate((el) => Array.from(el.parentElement.children).indexOf(el)).catch(() => -1);
          if (idx >= 0) {
            const sollInput = sollSection.locator("tbody tr").nth(0).locator("td").nth(idx).locator("input");
            await sollInput.fill("8").catch(() => {});
            await sollInput.blur().catch(() => {});
            await c.page.waitForTimeout(400);
            const preisInput = sollSection.locator("tbody tr").nth(1).locator("td").nth(idx).locator("input");
            await preisInput.fill(prix).catch(() => {});
            await preisInput.blur().catch(() => {});
            await c.page.waitForTimeout(400);
          }
        }
        await c.page.screenshot({ path: join(dir, `s024-${spec.titel}-avant-reload.png`) }).catch(() => {});
        // Relecture après rechargement complet
        await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
        await attendreMaison(c.page);
        await navigieren(c.page, "/projekte");
        await c.page.waitForTimeout(1500);
        const carte2 = c.page.locator('[data-anker="projekte.projekt"]', { hasText: spec.titel }).first();
        if (await carte2.count()) {
          await carte2.click();
          await c.page.waitForTimeout(1200);
          const sollSection2 = c.page.locator('[data-anker="projekte.soll"]').locator("xpath=ancestor::section").first();
          pr.releve_apres_reload = {};
          for (const [code] of Object.entries(spec.codes)) {
            const col = sollSection2.locator("thead th", { hasText: code });
            const idx = await col.evaluate((el) => Array.from(el.parentElement.children).indexOf(el)).catch(() => -1);
            if (idx >= 0) {
              const sollVal = await sollSection2.locator("tbody tr").nth(0).locator("td").nth(idx).locator("input").inputValue().catch(() => null);
              const preisVal = await sollSection2.locator("tbody tr").nth(1).locator("td").nth(idx).locator("input").inputValue().catch(() => null);
              pr.releve_apres_reload[code] = { soll_h: sollVal, preis: preisVal };
            }
          }
          await c.page.screenshot({ path: join(dir, `s024-${spec.titel}-apres-reload.png`) }).catch(() => {});
          // S026 (sur SIM-C seulement) : Nachtrag-Kandidaten + budget/soll lisibles
          if (spec.titel === "SIM-C") {
            pr.budget_meta = await c.page.locator(".kf-item-z").first().innerText({ timeout: 4000 }).catch(() => null);
            const kandSection = c.page.locator('[data-anker="projekte.nachtrag-kandidaten"]');
            pr.nachtrag_kandidaten_titre = await kandSection.innerText({ timeout: 4000 }).catch(() => null);
            pr.nachtrag_rien_au_dessus_du_soll = await c.page.locator("text=Nichts über dem Soll").count();
            await c.page.locator('[data-anker="projekte.nachtrag-kandidaten"]').scrollIntoViewIfNeeded().catch(() => {});
            await c.page.screenshot({ path: join(dir, "s026-nachtrag-kandidaten.png") }).catch(() => {});

            // S025 : Machbarkeit prüfen sur C
            const mbk = c.page.locator('[data-anker="machbarkeit.anfrage"]');
            pr.machbarkeit_formulaire_present = await mbk.count();
            if (await mbk.count()) {
              await mbk.locator("label", { hasText: "Baustelle" }).locator("input").fill("SIM-C Musterstadt");
              await mbk.locator("label", { hasText: "Uhrzeit" }).locator("input").fill("08:00-16:30");
              const heute = new Date(); const dans14 = new Date(heute.getTime() + 14 * 86400000);
              const iso = (d) => d.toISOString().slice(0, 10).split("-").reverse().join(".");
              await mbk.locator("label", { hasText: "von" }).locator("input").fill(iso(heute)).catch(() => {});
              await mbk.locator("label", { hasText: "bis" }).locator("input").fill(iso(dans14)).catch(() => {});
              // La fonction (JosanWahl) : pas d'ancre data-anker posée sur ce
              // champ precis dans la source (grep negatif) — relevé seul, pas
              // deviné. On lance l'examen SANS fonction choisie : c'est une
              // mesure réelle de ce que l'écran fait dans ce cas (texte
              // attendu : « Zeitraum, Funktionen ... fehlen »), pas un échec
              // de ce script.
              pr.fonction_select_present = await mbk.locator(".mbk-funktion").count().catch(() => 0);
              await c.page.locator('[data-anker="machbarkeit.pruefen"]').click().catch((e) => { pr.machbarkeit_clic_erreur = e.message; });
              await c.page.waitForTimeout(2500);
              pr.machbarkeit_simulation_presente = await c.page.locator('[data-anker="machbarkeit.simulation"]').count();
              pr.machbarkeit_stand_texte = await c.page.locator('[data-anker="machbarkeit.stand"]').innerText({ timeout: 4000 }).catch(() => null);
              pr.machbarkeit_tableau_present = await c.page.locator('[data-anker="machbarkeit.tabelle"]').count();
              await c.page.locator('[data-anker="machbarkeit.panel"]').scrollIntoViewIfNeeded().catch(() => {});
              await c.page.screenshot({ path: join(dir, "s025-machbarkeit-c.png") }).catch(() => {});
            }
          }
        }
      }
      r.par_projet[spec.titel] = pr;
    }

    r.refus_lu_fin = await refusGelesen(c.page).catch(() => null);
    r.ecritures = ecritures;
  } catch (e) {
    r.erreur_en_cours_de_route = e.message;
    r.stack = e.stack;
  } finally {
    off();
    await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  const dirJ = dossierPreuve("chap5-journal");
  const pfad = join(dirJ, `S023-S026-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2).slice(0, 6000));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
