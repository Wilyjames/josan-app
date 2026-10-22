// ============================================================
//  SIM5-2026-10-21 · CHAPITRE 6 · S029 (jour de B) et S030 (aides de
//  preparation), LA PART QUI NE DEPEND PAS D'UNE AFFECTATION NOMMEE.
//
//  S028 reste bloque (BLANC-S1-chap3-005, decision 22.10 13h50) : aucun nom
//  ne peut etre pose. Ce script ne touche donc JAMAIS un champ NamensWahl ni
//  un bouton "einplanen"/"uebernehmen" (N01 : calculer une proposition ne
//  l'execute pas -- on reste cote lecture pour tout ce qui engagerait un
//  salarie).
//
//  S029, sur B/Di (jour choisi AU HASARD DES CINQ pour eviter le Mo deja
//  touche par S028) :
//   - horaire (kasten-uhrzeit) : lu, change, releu apres reload, RESTAURE a
//     sa valeur d'origine, releu apres reload -- le noyau financier (jours
//     Mo-Ve, 08:00-16:30) n'est donc PAS altere au final.
//   - toggle du jour Samedi (daychip, hors noyau fixture) : ajout,
//     desactivation, reprise, puis RESTAURE a off (etat d'origine) -- quatre
//     bascules, chacune reluee apres reload complet.
//
//  S030, sur le MEME Kasten, LECTURE SEULE :
//   - Planungsassistent (plan-assistent-knopf) sur un jour de B : ouvert,
//     les trois sections (Vorschlaege/Kandidaten/Warum) lues par texte
//     structure (jamais une capture d'ecran : la liste des candidats cite
//     les VRAIS salaries importes du staging, CONSIGNES-SIM5.md §7).
//     Aucun bouton d'engagement (-uebernehmen-/-einplanen-) n'est clique.
//   - Entfernungs-Matrix (DistanzKorrektur, rendue en ligne au bureau) :
//     ouverte, une ligne QUELCONQUE prise au hasard dans la liste NON
//     filtree (donc SANS rapport avec Musterstadt/M01-M05, pour ne jamais
//     toucher un cout de la fixture) est corrigee avec un motif, releue
//     apres sauvegarde, puis RESTAUREE a sa valeur d'origine avec son propre
//     motif -- preuve du mecanisme de correction manuelle sans effet de bord
//     sur le monde de jeu.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser, wiederholtPruefen, hausInDerSeite, waehlen, schreibungenAbwarten } from "./aides.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

const SITE = "B";
const JOUR = "Di";
const DAYS_S = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];

async function selectionnerKW45(page) { await waehlen(page, ".wp", ["KW", "45"], { timeoutMs: 8000 }); await page.waitForTimeout(800); }

async function trouverLigne(page, { jourAttendu, siteAttendu }) {
  const lignes = await page.evaluate(() => Array.from(document.querySelectorAll('[data-anker="wochenplan.zeile"]'))
    .map((z) => (z.querySelector(".wm-zl-name")?.textContent || "").trim()));
  for (let i = 0; i < lignes.length; i++) {
    if (!lignes[i].includes(`Musterstadt ${siteAttendu} -`)) continue;
    const ligne = page.locator('[data-anker="wochenplan.zeile"]').nth(i);
    await ligne.click();
    await wiederholtPruefen(async () => ({ ok: (await page.locator("#k2-detail").count()) > 0 }), { timeoutMs: 8000, taktMs: 300 });
    const jours = await page.locator("#k2-detail .k2-days .daychip.on").allTextContents().catch(() => []);
    if (jours.includes(jourAttendu)) {
      const bi = await page.locator('#k2-detail [data-anker="kasten.duplizieren"]').first().getAttribute("data-id").catch(() => null);
      return { index: i, bi: bi != null ? Number(bi) : null };
    }
    await page.locator("#k2-detail .k2-close").first().click({ timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(200);
  }
  return { index: -1, bi: null };
}

async function rouvrir(page, { site, jour }) {
  await selectionnerKW45(page);
  return trouverLigne(page, { jourAttendu: jour, siteAttendu: site });
}

async function reload(page) {
  await page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
  await wiederholtPruefen(async () => { const h = await page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 90000, taktMs: 500 });
}

// B a ses cinq jours Mo-Ve actifs (ouverts) : seuls les jours `on` rendent un
// .k2-day, DANS L'ORDRE Mo,Di,Mi,Do,Fr -- Di est donc le bloc d'INDEX 1.
// (Le libelle .k2-dn passe par tt() : comparer un texte traduit est fragile,
// l'index d'un jour TOUJOURS actif sur B ne l'est pas.)
const INDEX_JOUR = { Mo: 0, Di: 1, Mi: 2, Do: 3, Fr: 4 };

async function blocDuJour(page, labelJour) {
  const idx = INDEX_JOUR[labelJour];
  const blocs = page.locator("#k2-detail .k2-day");
  const n = await blocs.count();
  if (idx == null || idx >= n) return null;
  return blocs.nth(idx);
}

async function uhrzeitDuJour(page, labelJour) {
  const bloc = await blocDuJour(page, labelJour);
  return bloc ? bloc.locator('[data-anker="kasten-uhrzeit"]') : null;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const dir = dossierPreuve("S029-S030-sans-nom");
  const out = { konto: "p-rolle-einsatzleiter", quand: new Date().toISOString(), site: SITE, jour: JOUR, s029: {}, s030: {} };
  const c = await ouvrirCompte(browser, "p-rolle-einsatzleiter", { pfad: "/plan" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  try {
    await wiederholtPruefen(async () => { const h = await c.page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 90000, taktMs: 500 });
    out.build_servi = await c.page.evaluate(() => {
      const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
      const idx = s.find((x) => /index-.*\.js/.test(x || ""));
      return idx ? idx.replace(/^.*\//, "") : null;
    }).catch(() => null);

    // ---------------------------------------------------------------
    // S029.P01/P04 (partiel) — horaire du jour, modifie puis RESTAURE.
    // ---------------------------------------------------------------
    {
      const r = {};
      let { bi } = await rouvrir(c.page, { site: SITE, jour: JOUR });
      r.bi = bi;
      if (bi == null) { r.erreur = "Kasten B introuvable sur Di"; out.s029.horaire = r; }
      else {
        const champ = await uhrzeitDuJour(c.page, JOUR);
        r.avant = champ ? await champ.inputValue().catch(() => null) : null;
        const nouvelle = "08:00-16:45";
        if (champ && r.avant !== nouvelle) {
          await champ.click(); await champ.press("Control+A").catch(() => {}); await champ.type(nouvelle, { delay: 20 }); await champ.blur();
          await schreibungenAbwarten(c.page, { timeoutMs: 15000 }).catch(() => {});
          await c.page.waitForTimeout(1200);
          r.juste_apres = await champ.inputValue().catch(() => null);
          await c.page.screenshot({ path: join(dir, "s029-horaire-juste-apres.png"), fullPage: false }).catch(() => {});
          await c.page.locator("#k2-detail .k2-close").first().click({ timeout: 5000 }).catch(() => {});
          await reload(c.page);
          ({ bi } = await rouvrir(c.page, { site: SITE, jour: JOUR }));
          const champ2 = await uhrzeitDuJour(c.page, JOUR);
          r.apres_reload = champ2 ? await champ2.inputValue().catch(() => null) : null;
          await c.page.screenshot({ path: join(dir, "s029-horaire-apres-reload.png"), fullPage: false }).catch(() => {});
          // Restauration.
          const champ3 = await uhrzeitDuJour(c.page, JOUR);
          if (champ3 && r.apres_reload === nouvelle) {
            await champ3.click(); await champ3.press("Control+A").catch(() => {}); await champ3.type(r.avant || "08:00-16:30", { delay: 20 }); await champ3.blur();
            await schreibungenAbwarten(c.page, { timeoutMs: 15000 }).catch(() => {});
            await c.page.waitForTimeout(1200);
            r.restaure_juste_apres = await champ3.inputValue().catch(() => null);
          }
          await c.page.locator("#k2-detail .k2-close").first().click({ timeout: 5000 }).catch(() => {});
          await reload(c.page);
          ({ bi } = await rouvrir(c.page, { site: SITE, jour: JOUR }));
          const champ4 = await uhrzeitDuJour(c.page, JOUR);
          r.apres_restauration_reload = champ4 ? await champ4.inputValue().catch(() => null) : null;
          r.restauration_ok = r.apres_restauration_reload === r.avant;
        } else { r.saute = "deja a la valeur de test, ou champ introuvable"; }
      }
      out.s029.horaire = r;
    }

    // ---------------------------------------------------------------
    // S029.P02 — bascule Samedi (hors noyau fixture Mo-Ve) : ajout,
    // desactivation, reprise, puis restauration a OFF.
    // ---------------------------------------------------------------
    {
      const r = { sequence: [] };
      let { bi } = await rouvrir(c.page, { site: SITE, jour: JOUR });
      const clicToggleEtRelire = async (label) => {
        const chip = c.page.locator("#k2-detail .k2-days .daychip", { hasText: "Sa" }).first();
        await chip.click({ timeout: 5000 });
        await schreibungenAbwarten(c.page, { timeoutMs: 15000 }).catch(() => {});
        await c.page.waitForTimeout(800);
        const on = (await chip.getAttribute("class"))?.includes(" on") || false;
        await c.page.locator("#k2-detail .k2-close").first().click({ timeout: 5000 }).catch(() => {});
        await reload(c.page);
        ({ bi } = await rouvrir(c.page, { site: SITE, jour: JOUR }));
        const chip2 = c.page.locator("#k2-detail .k2-days .daychip", { hasText: "Sa" }).first();
        const onApresReload = (await chip2.getAttribute("class").catch(() => ""))?.includes(" on") || false;
        r.sequence.push({ etape: label, on_juste_apres: on, on_apres_reload: onApresReload });
      };
      if (bi != null) {
        const chipInit = c.page.locator("#k2-detail .k2-days .daychip", { hasText: "Sa" }).first();
        r.etat_initial_on = (await chipInit.getAttribute("class").catch(() => ""))?.includes(" on") || false;
        await clicToggleEtRelire("ajout");
        await clicToggleEtRelire("desactivation");
        await clicToggleEtRelire("reprise");
        // Restauration a l'etat initial si besoin.
        const dernier = r.sequence[r.sequence.length - 1];
        if (dernier.on_apres_reload !== r.etat_initial_on) await clicToggleEtRelire("restauration");
        r.etat_final_on = r.sequence[r.sequence.length - 1].on_apres_reload;
        r.restauration_ok = r.etat_final_on === r.etat_initial_on;
      } else r.erreur = "Kasten B introuvable";
      await c.page.locator("#k2-detail .k2-close").first().click({ timeout: 5000 }).catch(() => {});
      out.s029.bascule_samedi = r;
    }

    // ---------------------------------------------------------------
    // S030 — Planungsassistent (lecture seule, aucun engagement).
    // ---------------------------------------------------------------
    {
      const r = {};
      const { bi } = await rouvrir(c.page, { site: SITE, jour: JOUR });
      r.bi = bi;
      if (bi != null) {
        const blocJour = await blocDuJour(c.page, JOUR);
        const bouton = blocJour ? blocJour.locator('[data-anker="plan-assistent-knopf"]') : null;
        if (bouton && (await bouton.count())) {
          r.bouton_texte = await bouton.innerText().catch(() => null);
          await bouton.click({ timeout: 8000 });
          const panneau = c.page.locator('[data-anker="w4-assistent"]');
          const posee = await wiederholtPruefen(async () => ({ ok: (await panneau.count()) > 0 }), { timeoutMs: 8000, taktMs: 300 });
          r.panneau_pose = posee.ok;
          if (posee.ok) {
            r.fakten = await c.page.locator('[data-anker="w4-assistent-fakten"]').innerText().catch(() => null);
            r.vorschlaege_leer = (await c.page.locator('[data-anker="w4-vorschlaege-leer"]').count()) > 0;
            r.n_vorschlaege = await c.page.locator('[data-anker="w4-vorschlaege"] [data-anker^="w4-vorschlag-"][data-anker*="-"]').count().catch(() => null);
            r.kandidaten_leer = (await c.page.locator('[data-anker="w4-kandidaten-leer"]').count()) > 0;
            r.kandidaten_gesperres_present = (await c.page.locator('[data-anker="w4-kandidaten-gesperrt"]').count()) > 0;
            // N02 : aucune distance affichee ne doit porter "0 km" (une distance
            // non calculee n'affiche RIEN, pas un zero -- lu sur le texte brut du
            // panneau, jamais une capture (les candidats sont les VRAIS salaries
            // importes, CONSIGNES-SIM5.md §7)).
            const texteKandidaten = await c.page.locator('[data-anker="w4-kandidaten"]').innerText().catch(() => "");
            r.contient_0km = /\b0([.,]0)?\s*km\b/i.test(texteKandidaten || "");
            r.contient_km_estime = /~\s*km|km\s*~/i.test(texteKandidaten || "");
            r.longueur_texte_kandidaten = (texteKandidaten || "").length;
            // Sections Kandidaten/Warum (tabs) -- ouvertes en lecture, aucun clic
            // d'engagement.
            const ongletKandidaten = c.page.locator('[data-anker^="w4-sektion-"]', { hasText: "Kandidat" }).first();
            if (await ongletKandidaten.count()) { await ongletKandidaten.click({ timeout: 4000 }).catch(() => {}); await c.page.waitForTimeout(400); }
            const ongletWarum = c.page.locator('[data-anker^="w4-sektion-"]', { hasText: /Warum|Pourquoi/i }).first();
            if (await ongletWarum.count()) {
              await ongletWarum.click({ timeout: 4000 }).catch(() => {});
              await c.page.waitForTimeout(400);
              r.warum_texte_longueur = (await c.page.locator('[data-anker="w4-warum"]').innerText().catch(() => "")).length;
            }
            r.n_boutons_engagement_vus_mais_non_cliques =
              (await c.page.locator('[data-anker^="w4-vorschlag-uebernehmen-"], [data-anker^="w4-kandidat-einplanen-"]').count().catch(() => 0));
            await c.page.locator('[data-anker="w4-assistent-schliessen"]').click({ timeout: 4000 }).catch(() => {});
          }
        } else r.erreur = "bouton plan-assistent-knopf introuvable pour ce jour";
      } else r.erreur = "Kasten B introuvable";
      await c.page.locator("#k2-detail .k2-close").first().click({ timeout: 5000 }).catch(() => {});
      out.s030.planungsassistent = r;
    }

    // ---------------------------------------------------------------
    // S030.P02/N02 — Entfernungs-Matrix (DistanzKorrektur), une ligne prise
    // au hasard dans la liste NON filtree, corrigee puis RESTAUREE.
    // ---------------------------------------------------------------
    {
      const r = {};
      const toggle = c.page.locator('[data-anker="distanz.korrektur-auf"]');
      if (await toggle.count()) {
        await toggle.click({ timeout: 5000 });
        const lignes = c.page.locator('[data-anker="distanz.strecke"]');
        await wiederholtPruefen(async () => ({ ok: (await lignes.count()) > 0 }), { timeoutMs: 6000, taktMs: 400 }).catch(() => {});
        const n = await lignes.count();
        r.n_lignes_visibles = n;
        if (n > 0) {
          // Au hasard parmi les lignes DEJA calculees (km!=null), pour verifier
          // un avant/apres numerique propre -- jamais une ligne Musterstadt/M0x.
          let idx = -1;
          for (let i = 0; i < n && idx < 0; i++) {
            const t = await lignes.nth(i).innerText().catch(() => "");
            if (!/Musterstadt|M0[1-5]/i.test(t) && /\d/.test(t)) idx = i;
          }
          if (idx >= 0) {
            const ligne = lignes.nth(idx);
            const avantTexte = await ligne.innerText().catch(() => "");
            r.ligne_texte_avant = avantTexte.replace(/\n/g, " | ");
            const boutonCorriger = ligne.locator('[data-anker="distanz.strecke-korrigieren"]');
            if (await boutonCorriger.count()) {
              const mKm = avantTexte.match(/([\d.,]+)\s*km/);
              const kmAvant = mKm ? mKm[1] : null;
              await boutonCorriger.click({ timeout: 5000 });
              const champKm = ligne.locator('[data-anker="distanz.km"]');
              const champGrund = ligne.locator('[data-anker="distanz.grund"]');
              await champKm.waitFor({ state: "visible", timeout: 5000 });
              const kmEssai = "42.0";
              await champKm.click(); await champKm.press("Control+A").catch(() => {}); await champKm.type(kmEssai, { delay: 20 });
              await champGrund.click(); await champGrund.type("SIM5 S1-planung -- essai de correction manuelle, restauration prevue dans le meme script", { delay: 5 });
              await c.page.locator('[data-anker="distanz.speichern"]').click({ timeout: 5000 });
              await c.page.waitForTimeout(1200);
              const apresTexte = await ligne.innerText().catch(() => "");
              r.ligne_texte_juste_apres = apresTexte.replace(/\n/g, " | ");
              await c.page.screenshot({ path: join(dir, "s030-distanz-correction.png") }).catch(() => {});
              // Relecture apres rechargement complet.
              await reload(c.page);
              await c.page.locator('[data-anker="distanz.korrektur-auf"]').click({ timeout: 5000 }).catch(() => {});
              await c.page.waitForTimeout(500);
              const lignesApres = c.page.locator('[data-anker="distanz.strecke"]');
              let ligneApresReload = null;
              const n2 = await lignesApres.count();
              for (let i = 0; i < n2; i++) { const t = await lignesApres.nth(i).innerText().catch(() => ""); if (t.includes(kmEssai)) { ligneApresReload = lignesApres.nth(i); break; } }
              r.persistance_apres_reload = !!ligneApresReload;
              // Restauration a la valeur d'origine, si on connait kmAvant.
              if (ligneApresReload && kmAvant) {
                const boutonCorriger2 = ligneApresReload.locator('[data-anker="distanz.strecke-korrigieren"]');
                await boutonCorriger2.click({ timeout: 5000 }).catch(() => {});
                const champKm2 = ligneApresReload.locator('[data-anker="distanz.km"]');
                const champGrund2 = ligneApresReload.locator('[data-anker="distanz.grund"]');
                if (await champKm2.count()) {
                  await champKm2.click(); await champKm2.press("Control+A").catch(() => {}); await champKm2.type(kmAvant, { delay: 20 });
                  await champGrund2.click(); await champGrund2.type("SIM5 S1-planung -- restauration de la valeur d'origine apres essai", { delay: 5 });
                  await c.page.locator('[data-anker="distanz.speichern"]').click({ timeout: 5000 }).catch(() => {});
                  await c.page.waitForTimeout(1200);
                  r.restauration_tentee = true;
                  r.km_restaure = kmAvant;
                }
              } else r.restauration_tentee = false;
            } else r.erreur = "bouton distanz.strecke-korrigieren introuvable sur la ligne choisie";
          } else r.erreur = "aucune ligne hors Musterstadt/M0x avec un km visible trouvee dans les " + n + " premieres lignes";
        }
      } else r.erreur = "panneau Entfernungs-Matrix (distanz.korrektur-auf) introuvable sur /plan";
      out.s030.distanz_korrektur = r;
    }

    out.ecritures = ecritures;
  } catch (e) {
    out.erreur_en_cours_de_route = e.message;
    out.pile = e.stack;
  } finally {
    off();
    await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  const pfad = join(dir, `S029-S030-sans-nom-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  mkdirSync(dir, { recursive: true });
  writeFileSync(pfad, JSON.stringify(out, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(out, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
