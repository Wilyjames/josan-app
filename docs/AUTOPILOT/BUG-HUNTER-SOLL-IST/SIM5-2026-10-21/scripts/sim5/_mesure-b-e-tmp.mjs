// ============================================================
//  SIM5-2026-10-21 · Mesure (b)/(e) ABW-PLAN-CHAMPS-PERDUS-01 apres STAGING
//  POSE (train 2, index-6_SYAMZ3.js) : (b) une saisie du Wochenplan n'est
//  plus perdue sans un mot ; (e) l'ecriture de la semaine tient sous 8 s.
//  Geste : rouvrir Baustelle D (fixture SIM5, pas une donnee de contrat) sur
//  KW45 sous p-rolle-einsatzleiter, editer kasten-pnr (AUCUN sujet/MA nomme
//  -- la regle "sujets du jeu seulement" ne s'applique qu'aux gestes qui
//  nomment une personne), mesurer la requete plan_woche_schreiben.
//  Piege releve par S1-bureau : le premier chargement reste sur "WIRD
//  GELADEN" tant que le rechargement Service Worker n'est pas fait -- on
//  recharge une fois explicitement avant toute mesure.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen, hausInDerSeite, waehlen, fuellen, journalEcrituresPoser } from "./aides.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

const TITRE_D = "Musterstadt D - essai reseau";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const dir = dossierPreuve("MESURE-B-E-ABW-PLAN-CHAMPS-PERDUS-01");
  const out = { quand_debut: new Date().toISOString() };
  const c = await ouvrirCompte(browser, "p-rolle-einsatzleiter", { pfad: "/plan" });
  const lignesEcriture = [];
  let offJournal = null;
  try {
    const hotes = supabaseHosts();
    offJournal = journalEcrituresPoser(c.context, lignesEcriture, { hoteStagingSupabase: hotes.staging });

    // Recharge une fois (piege Service Worker / WIRD GELADEN releve par S1-bureau).
    await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
    const posee = await wiederholtPruefen(async () => {
      const h = await c.page.evaluate(hausInDerSeite);
      return { ok: h.haus, ...h };
    }, { timeoutMs: 90000, taktMs: 1000 });
    out.maison_posee_apres_reload = posee;
    if (!posee.ok) throw new Error("la maison ne s'est pas posee apres le rechargement");

    out.build_servi = await c.page.evaluate(() => {
      const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
      const idx = s.find((x) => /index-.*\.js/.test(x || ""));
      return idx ? idx.replace(/^.*\//, "") : null;
    }).catch(() => null);
    out.bundle_attendu_train2 = "index-6_SYAMZ3.js";
    out.bundle_correspond = out.build_servi === out.bundle_attendu_train2;

    await c.page.locator(".wp").first().waitFor({ state: "visible", timeout: 30000 });
    await waehlen(c.page, ".wp", ["KW", "45"], { timeoutMs: 8000 });
    await c.page.waitForTimeout(800);
    await c.page.locator('[data-anker="wochenplan.zeile"]').first().waitFor({ state: "attached", timeout: 15000 });

    const lignes = await c.page.evaluate((titre) => Array.from(document.querySelectorAll('[data-anker="wochenplan.zeile"]'))
      .map((z, i) => ({ i, nom: (z.querySelector(".wm-zl-name")?.textContent || "").trim() }))
      .filter((l) => l.nom === titre), TITRE_D);
    out.lignes_D_trouvees = lignes.length;
    if (!lignes.length) throw new Error("aucune ligne Baustelle D trouvee sur KW45");

    await c.page.locator('[data-anker="wochenplan.zeile"]').nth(lignes[0].i).click();
    const ouvert = await wiederholtPruefen(async () => ({ ok: (await c.page.locator("#k2-detail").count()) > 0 }), { timeoutMs: 8000, taktMs: 300 });
    if (!ouvert.ok) throw new Error("k2-detail ne s'ouvre pas sur la ligne D choisie");
    out.bi_cible = await c.page.locator('#k2-detail [data-anker="kasten.duplizieren"]').first().getAttribute("data-id").catch(() => null);

    const pnrAvant = await c.page.locator('[data-anker="kasten-pnr"]').first().inputValue().catch(() => null);
    out.pnr_avant = pnrAvant;
    const nouvelleValeur = `${pnrAvant || "SIM-D"}-mesure-${Date.now()}`;

    const t0 = Date.now();
    const nAvant = lignesEcriture.length;
    const fp = await fuellen(c.page, "kasten-pnr", nouvelleValeur, { timeoutMs: 8000 }).catch((e) => ({ ok: false, grund: e.message }));
    out.fuellen_pnr = fp;

    const attendu = await wiederholtPruefen(async () => {
      const nouvelles = lignesEcriture.slice(nAvant).filter((l) => l.chemin.includes("plan_woche_schreiben"));
      return { ok: nouvelles.length > 0, nouvelles };
    }, { timeoutMs: 9000, taktMs: 250 }).catch((e) => ({ ok: false, grund: e.message }));
    const elapsed_ms = Date.now() - t0;
    const texteApresEcriture = await c.page.evaluate(() => document.body.innerText).catch(() => "");
    out.mesure_e_delai = {
      requete_plan_woche_schreiben_vue: !!attendu.ok,
      requetes: attendu.nouvelles || [],
      elapsed_ms_jusqu_a_la_reponse: attendu.ok ? elapsed_ms : null,
      sous_8s: attendu.ok ? elapsed_ms < 8000 : null,
    };
    out.mesure_b_mot_persistant = {
      mot_persistant_kv_kopie_misslungen_present: /kv_kopie_misslungen|nur zur H(ä|ae)lfte gespeichert|Zwischenspeicher ist nicht durchgegangen/i.test(texteApresEcriture),
    };

    await c.page.screenshot({ path: join(dir, "kasten-D-apres-saisie.png") }).catch(() => {});
    const pnrApresImmediat = await c.page.locator('[data-anker="kasten-pnr"]').first().inputValue().catch(() => null);
    out.pnr_apres_saisie_immediate = pnrApresImmediat;
    await c.page.locator("#k2-detail .k2-close").first().click({ timeout: 5000 }).catch(() => {});
    await c.page.waitForTimeout(400);

    // Relecture par rechargement complet -- jamais faire confiance a la valeur juste apres la saisie.
    await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
    await wiederholtPruefen(async () => { const h = await c.page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 90000, taktMs: 1000 });
    await waehlen(c.page, ".wp", ["KW", "45"], { timeoutMs: 8000 }).catch(() => {});
    await c.page.waitForTimeout(1000);
    const lignesApres = await c.page.evaluate((titre) => Array.from(document.querySelectorAll('[data-anker="wochenplan.zeile"]'))
      .map((z, i) => ({ i, nom: (z.querySelector(".wm-zl-name")?.textContent || "").trim() }))
      .filter((l) => l.nom === titre), TITRE_D);
    if (lignesApres.length) {
      await c.page.locator('[data-anker="wochenplan.zeile"]').nth(lignesApres[0].i).click();
      const o2 = await wiederholtPruefen(async () => ({ ok: (await c.page.locator("#k2-detail").count()) > 0 }), { timeoutMs: 8000, taktMs: 300 });
      if (o2.ok) {
        out.pnr_apres_reload = await c.page.locator('[data-anker="kasten-pnr"]').first().inputValue().catch(() => null);
        out.tient_apres_reload = out.pnr_apres_reload === nouvelleValeur;
        await c.page.screenshot({ path: join(dir, "kasten-D-apres-reload.png") }).catch(() => {});
        await c.page.locator("#k2-detail .k2-close").first().click({ timeout: 5000 }).catch(() => {});
      }
    } else { out.erreur_relecture = "ligne D non retrouvee apres reload"; }

    out.quand_fin = new Date().toISOString();
  } catch (e) {
    out.erreur_fatale = e.message;
    await c.page.screenshot({ path: join(dir, "echec.png"), fullPage: true }).catch(() => {});
  } finally {
    if (offJournal) offJournal();
    await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  mkdirSync(dir, { recursive: true });
  const pfad = join(dir, `mesure-b-e-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(out, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(out, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
