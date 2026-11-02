// ============================================================
//  SIM5-2026-10-21 · RELAIS COMBINE (une seule connexion, einsatzleiter) :
//  1) build_servi + maison posee
//  2) chapitre 6 : cartographie de Baustelle G (TITRE_SITE)
//  3) geste SAP-Nr/Share-ID : cherche un MA REELLEMENT NOMME (gemeldet) sur
//     N'IMPORTE QUELLE Baustelle KW45 (A..G) ; si trouve, pose SAP-Nr+Share-ID
//     sur CE jour precis et releve apres rechargement ; si NON trouve, NE RIEN
//     INVENTER -- documente le blocage (plan deja ecrit dans
//     etat/S1-planung.json#CRENEAU_14_00h50_SAP-Nr_Share-ID_PREPARATION).
//  4) A15 : un geste de decision logement existe-t-il DANS #k2-detail (Kasten/
//     Schicht) ? (candidat de code : aucun -- UnterkunftBereich est un ECRAN
//     SEPARE, data-view="unterkunft", jamais ancre dans le Kasten).
//  5) A16 : le panel Mitarbeiter montre-t-il bestaetigt/pas-encore par Schicht
//     (badge/compteur/filtre) ? (candidat de code : OUI --
//     data-view="unbest", data-anker="einsatzleiter-unbest-board-lecture",
//     lignes data-anker="bestaetigung.zeile"/"bestaetigung.entschieden").
//  Ecrit UNE preuve JSON + captures, ferme, ne reste pas ouvert.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen, hausInDerSeite, waehlen, fuellen, journalEcrituresPoser } from "./aides.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

const TITRE_G = "Musterstadt G - essai fuhrpark";
// CONSIGNES §0 bis (9129ea56c) : avant tout geste qui ecrit, lire le nom du
// sujet -- seuls ces 5 noms sont permis ; sinon aucun clic, noter "hors jeu".
const NOMS_PERMIS = ["Alice Muster", "Benoit Muster", "Cem Muster", "Daria Muster", "Elena Beispiel"];

async function listerLignesAvecIndex(page) {
  return page.evaluate(() => Array.from(document.querySelectorAll('[data-anker="wochenplan.zeile"]'))
    .map((z, i) => ({ i, nom: (z.querySelector(".wm-zl-name")?.textContent || "").trim() })));
}

async function ouvrirDetail(page, i) {
  await page.locator('[data-anker="wochenplan.zeile"]').nth(i).click();
  return wiederholtPruefen(async () => ({ ok: (await page.locator("#k2-detail").count()) > 0 }), { timeoutMs: 8000, taktMs: 300 });
}

async function fermerDetail(page) {
  await page.locator("#k2-detail .k2-close").first().click({ timeout: 5000 }).catch(() => {});
  await page.waitForTimeout(250);
}

async function lireDetailComplet(page) {
  return page.evaluate(() => {
    const jours = Array.from(document.querySelectorAll("#k2-detail .k2-days .daychip.on")).map((d) => d.textContent.trim());
    const gemeldetInputs = Array.from(document.querySelectorAll('#k2-detail [data-anker="k2-gemeldet"]')).map((s) => ({
      tag: s.getAttribute("data-tag"), valeur: (s.value || "").trim(),
    }));
    const anchorsUnterkunft = Array.from(document.querySelectorAll("#k2-detail [data-anker]"))
      .map((e) => e.getAttribute("data-anker")).filter((a) => /unterkunft|logement/i.test(a || ""));
    const texteUnterkunft = /unterkunft|logement/i.test(document.querySelector("#k2-detail")?.innerText || "");
    const bi = document.querySelector('#k2-detail [data-anker="kasten.duplizieren"]')?.getAttribute("data-id") || null;
    return { bi, jours, gemeldetInputs, anchorsUnterkunft, texteUnterkunft_present_dans_innerText: texteUnterkunft };
  });
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const dir = dossierPreuve("RELAIS-COMBINE");
  const out = { quand_debut: new Date().toISOString() };
  const c = await ouvrirCompte(browser, "p-rolle-einsatzleiter", { pfad: "/plan" });
  const lignesEcriture = [];
  let offJournal = null;
  try {
    const hotes = supabaseHosts();
    offJournal = journalEcrituresPoser(c.context, lignesEcriture, { hoteStagingSupabase: hotes.staging });
    const posee = await wiederholtPruefen(async () => {
      const h = await c.page.evaluate(hausInDerSeite);
      return { ok: h.haus || h.profilwahl || h.formular, ...h };
    }, { timeoutMs: 90000, taktMs: 1000 });
    out.maison_posee = posee;
    if (!posee.haus) throw new Error(`la maison ne s'est pas posee sur /plan (ok=${posee.ok})`);

    out.build_servi = await c.page.evaluate(() => {
      const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
      const idx = s.find((x) => /index-.*\.js/.test(x || ""));
      return idx ? idx.replace(/^.*\//, "") : null;
    }).catch(() => null);

    await c.page.locator(".wp").first().waitFor({ state: "visible", timeout: 30000 });
    await waehlen(c.page, ".wp", ["KW", "45"], { timeoutMs: 8000 });
    await c.page.waitForTimeout(800);
    await c.page.locator('[data-anker="wochenplan.zeile"]').first().waitFor({ state: "attached", timeout: 15000 });
    const lignes = await listerLignesAvecIndex(c.page);
    out.n_lignes_total = lignes.length;

    // --- 2) Chapitre 6 : cartographie de G ---
    out.cartographie_G = { details: [] };
    const cibleG = lignes.filter((l) => l.nom === TITRE_G);
    out.cartographie_G.n_lignes_titre = cibleG.length;
    for (const l of cibleG) {
      const ouvert = await ouvrirDetail(c.page, l.i);
      if (!ouvert.ok) { out.cartographie_G.details.push({ i: l.i, erreur: "k2-detail ne s'ouvre pas" }); continue; }
      const det = await lireDetailComplet(c.page);
      out.cartographie_G.details.push({ i: l.i, ...det });
      await fermerDetail(c.page);
    }

    // --- 3) geste SAP-Nr/Share-ID : chercher un MA nomme sur A..G ---
    out.recherche_ma_nomme = { candidats_examines: [], ma_trouve: null };
    const cibles = lignes.filter((l) => /Musterstadt [A-G]( -|$)/.test(l.nom));
    for (const l of cibles) {
      const ouvert = await ouvrirDetail(c.page, l.i);
      if (!ouvert.ok) { out.recherche_ma_nomme.candidats_examines.push({ nom: l.nom, i: l.i, erreur: "k2-detail ne s'ouvre pas" }); continue; }
      const det = await lireDetailComplet(c.page);
      const nommes = (det.gemeldetInputs || []).filter((g) => g.valeur && !/^unbekannt$/i.test(g.valeur));
      const horsJeu = nommes.filter((g) => !NOMS_PERMIS.includes(g.valeur));
      const permis = nommes.filter((g) => NOMS_PERMIS.includes(g.valeur));
      out.recherche_ma_nomme.candidats_examines.push({ nom: l.nom, i: l.i, bi: det.bi, jours: det.jours, gemeldetInputs: det.gemeldetInputs, hors_jeu_detectes: horsJeu.map((g) => g.valeur) });
      if (horsJeu.length) {
        // regle neuve §0 bis : nom hors de la liste permise -- aucun clic, on note et on continue la recherche.
        (out.recherche_ma_nomme.hors_jeu_notes ||= []).push({ baustelle: l.nom, i: l.i, noms: horsJeu.map((g) => g.valeur) });
      }
      if (permis.length && !out.recherche_ma_nomme.ma_trouve) {
        out.recherche_ma_nomme.ma_trouve = { baustelle: l.nom, i: l.i, bi: det.bi, tag: permis[0].tag, nom_ma: permis[0].valeur };
        // on reste sur CE detail ouvert pour poser le geste ci-dessous
        out.recherche_ma_nomme._detail_reste_ouvert_sur_i = l.i;
        break;
      }
      await fermerDetail(c.page);
    }

    if (out.recherche_ma_nomme.ma_trouve) {
      const sap = "SAP-SIM5-TEST-01";
      const shareId = "SHARE-SIM5-TEST-01";
      const t0 = Date.now();
      const nAvant = lignesEcriture.length;
      const fSap = await fuellen(c.page, "kasten-sap", sap, { timeoutMs: 8000 }).catch((e) => ({ ok: false, grund: e.message }));
      const fShare = await fuellen(c.page, "kasten-shareid", shareId, { timeoutMs: 8000 }).catch((e) => ({ ok: false, grund: e.message }));
      out.geste_sap_share = { valeurs_posees: { sap, shareId }, fSap, fShare };

      // (b)/(e), ajout coordinateur ~20h46, SEULEMENT si train 2 pose : le
      // champ ecrit passe par le MEME schreibFile/plan_woche_schreiben que
      // tout le Wochenplan (App.jsx ~2375-2388, setDay -> saveT.current) --
      // on mesure donc (e) le delai jusqu'a la reponse plan_woche_schreiben
      // (< 8 s attendu), et (b) la presence d'un mot persistant
      // (« kv_kopie_misslungen » / « nur zur Haelfte gespeichert »,
      // ROUTAGE.jsonl ABW-PLAN-CHAMPS-PERDUS-01) au lieu d'une perte muette.
      const attendu = await wiederholtPruefen(async () => {
        const nouvelles = lignesEcriture.slice(nAvant).filter((l) => l.chemin.includes("plan_woche_schreiben"));
        return { ok: nouvelles.length > 0, nouvelles };
      }, { timeoutMs: 9000, taktMs: 250 }).catch((e) => ({ ok: false, grund: e.message }));
      const elapsed_ms = Date.now() - t0;
      const texteApresEcriture = await c.page.evaluate(() => document.body.innerText).catch(() => "");
      out.mesure_b_e_ABW_PLAN_CHAMPS_PERDUS_01 = {
        requete_plan_woche_schreiben_vue: !!attendu.ok,
        requetes: attendu.nouvelles || [],
        elapsed_ms_jusqu_a_la_reponse: attendu.ok ? elapsed_ms : null,
        sous_8s: attendu.ok ? elapsed_ms < 8000 : null,
        mot_persistant_kv_kopie_misslungen_present: /kv_kopie_misslungen|nur zur H(ä|ae)lfte gespeichert|Zwischenspeicher ist nicht durchgegangen/i.test(texteApresEcriture),
      };
      await fermerDetail(c.page);
      // rechargement + relecture independante
      await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
      await wiederholtPruefen(async () => { const h = await c.page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 90000, taktMs: 1000 });
      await waehlen(c.page, ".wp", ["KW", "45"], { timeoutMs: 8000 }).catch(() => {});
      await c.page.waitForTimeout(800);
      const lignesApres = await listerLignesAvecIndex(c.page);
      const relig = lignesApres.find((l) => l.nom === out.recherche_ma_nomme.ma_trouve.baustelle);
      if (relig) {
        const o2 = await ouvrirDetail(c.page, relig.i);
        if (o2.ok) {
          const sapApres = await c.page.locator('[data-anker="kasten-sap"]').first().inputValue().catch(() => null);
          const shareApres = await c.page.locator('[data-anker="kasten-shareid"]').first().inputValue().catch(() => null);
          out.geste_sap_share.apres_reload = { sap: sapApres, shareId: shareApres, tient: sapApres === sap && shareApres === shareId };
          await c.page.screenshot({ path: join(dir, "sap-share-apres-reload.png"), fullPage: false }).catch(() => {});
          await fermerDetail(c.page);
        } else { out.geste_sap_share.apres_reload = { erreur: "k2-detail ne s'ouvre pas apres reload" }; }
      } else { out.geste_sap_share.apres_reload = { erreur: "ligne non retrouvee apres reload" }; }
    } else {
      out.geste_sap_share = {
        statut: "BLOQUE_SANS_INVENTION",
        raison: "aucun MA reellement nomme (gemeldet, valeur != 'unbekannt'/vide) trouve sur aucune Baustelle KW45 A..G -- dokumentRegel reste a auch_fehlend (S028 bloque), conforme au plan ecrit dans etat/S1-planung.json#CRENEAU_14_00h50_SAP-Nr_Share-ID_PREPARATION point 3.",
      };
      out.mesure_b_e_ABW_PLAN_CHAMPS_PERDUS_01 = {
        statut: "NON_MESURE",
        raison: "pas d'ecriture SAP-Nr/Share-ID jouee (aucun MA nomme) -- je n'ajoute pas une ecriture de substitution sur une Baustelle fixture (A..G) sans motif pour ne pas alterer des valeurs assumees deja posees ; a rejouer avec le meme geste des qu'un MA est nomme.",
      };
    }

    // --- 4) A15 : geste logement dans #k2-detail ? ---
    // On rouvre un detail quelconque (A si present) pour l'inspection, independamment du resultat ci-dessus.
    const ligneA = lignes.find((l) => /Musterstadt A( -|$)/.test(l.nom));
    out.A15 = { ecran: "wochenplan.kasten-detail" };
    if (ligneA) {
      const o3 = await ouvrirDetail(c.page, ligneA.i);
      if (o3.ok) {
        const det = await lireDetailComplet(c.page);
        out.A15.anchorsUnterkunft_dans_k2detail = det.anchorsUnterkunft;
        out.A15.texte_unterkunft_present = det.texteUnterkunft_present_dans_innerText;
        out.A15.gesture_absente = det.anchorsUnterkunft.length === 0;
        await c.page.screenshot({ path: join(dir, "A15-k2-detail-A.png"), fullPage: false }).catch(() => {});
        await fermerDetail(c.page);
      } else { out.A15.erreur = "k2-detail (A) ne s'ouvre pas pour l'inspection A15"; }
    } else { out.A15.erreur = "Baustelle A introuvable sur KW45 pour l'inspection A15"; }

    // écran séparé Unterkunft (candidat de code : UnterkunftBereich, data-view="unterkunft")
    const menuBtn = c.page.locator('[data-anker="menue-oeffnen"]').first();
    await menuBtn.click({ timeout: 5000 }).catch(() => {});
    await c.page.waitForTimeout(300);
    const unterkunftBtn = c.page.locator('button[data-view="unterkunft"]').first();
    out.A15.ecran_separe_unterkunft_present_dans_menu = await unterkunftBtn.count();
    if (await unterkunftBtn.count()) {
      await unterkunftBtn.click({ timeout: 5000 }).catch(() => {});
      await c.page.waitForTimeout(800);
      out.A15.ecran_separe_unterkunft_url = await c.page.evaluate(() => location.pathname).catch(() => null);
      await c.page.screenshot({ path: join(dir, "A15-ecran-unterkunft-separe.png"), fullPage: false }).catch(() => {});
    }

    // --- 5) A16 : panel Mitarbeiter bestaetigt/pas-encore ---
    out.A16 = { ecran: "unbest (Bestätigungen)" };
    const menuBtn2 = c.page.locator('[data-anker="menue-oeffnen"]').first();
    await menuBtn2.click({ timeout: 5000 }).catch(() => {});
    await c.page.waitForTimeout(300);
    const unbestBtn = c.page.locator('button[data-view="unbest"]').first();
    out.A16.entree_menu_unbest_presente = await unbestBtn.count();
    if (await unbestBtn.count()) {
      await unbestBtn.click({ timeout: 5000 }).catch(() => {});
      await c.page.waitForTimeout(800);
      out.A16.url = await c.page.evaluate(() => location.pathname).catch(() => null);
      out.A16.board_lecture_present = await c.page.locator('[data-anker="einsatzleiter-unbest-board-lecture"]').count();
      out.A16.n_lignes_bestaetigung_zeile = await c.page.locator('[data-anker="bestaetigung.zeile"]').count();
      out.A16.n_lignes_entschieden = await c.page.locator('[data-anker="bestaetigung.entschieden"]').count();
      out.A16.badge_menu_unbest_texte = await unbestBtn.locator("i.badge").first().textContent().catch(() => null);
      await c.page.screenshot({ path: join(dir, "A16-ecran-unbest.png"), fullPage: false }).catch(() => {});
    }

    out.quand_fin = new Date().toISOString();
  } catch (e) {
    out.erreur_fatale = e.message;
    await c.page.screenshot({ path: join(dir, "echec-relais-combine.png"), fullPage: true }).catch(() => {});
  } finally {
    if (offJournal) offJournal();
    await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  mkdirSync(dir, { recursive: true });
  const pfad = join(dir, `relais-combine-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(out, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(out, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
