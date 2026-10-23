// ============================================================
//  SIM5-2026-10-21 · CRENEAU 23.10 03h13 UTC — V3, apres une LECON tiree
//  de mon propre essai corrige (03h13) : le gemeldet "Alice Muster" a
//  ete accepte localement (rn.ok=true, aucun toast de refus) mais a
//  disparu apres rechargement -- MAIS je n'ai attendu QUE ~750ms entre
//  la saisie et le rechargement, SANS verifier qu'une requete reseau de
//  sauvegarde ait seulement ete tentee. Meme lecon que ce soir sur
//  Baustelle G (persistance differee) : un signal immediat n'est pas
//  une preuve. Cette version ATTEND ACTIVEMENT (wiederholtPruefen,
//  comme _mesure-b-e-tmp.mjs deja prouve) une requete reseau liee a
//  cette ecriture AVANT de fermer/recharger. Si AUCUNE requete
//  n'apparait meme apres attente genereuse : c'est une preuve bien plus
//  solide d'un refus sans motif (ecart reel). Si une requete apparait
//  et que la valeur persiste au reload : succes normal.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser, wiederholtPruefen, hausInDerSeite, waehlen } from "./aides.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

const NOM = "Alice Muster";
const HEURES_VOULUES = "08:00-16:30";
const BI_CIBLE = 0; // Musterstadt A - déroulement nominal, Lundi (confirme en cartographie 03h12).
const ZEILE_CIBLE = 0; // funktion "150 SA" deja posee, gemeldet vide.

async function selectionnerKW45(page) { await waehlen(page, ".wp", ["KW", "45"], { timeoutMs: 8000 }); await page.waitForTimeout(800); }

async function listerLignes(page) {
  return page.evaluate(() => Array.from(document.querySelectorAll('[data-anker="wochenplan.zeile"]'))
    .map((z, i) => ({ i, nom: (z.querySelector(".wm-zl-name")?.textContent || "").trim() })));
}

async function ouvrirParIndex(page, i) {
  await page.locator('[data-anker="wochenplan.zeile"]').nth(i).click();
  return wiederholtPruefen(async () => ({ ok: (await page.locator("#k2-detail").count()) > 0 }), { timeoutMs: 8000, taktMs: 300 });
}

async function fermerDetail(page) {
  await page.locator("#k2-detail .k2-close").first().click({ timeout: 5000 }).catch(() => {});
  await page.waitForTimeout(250);
}

async function lireEtatKasten(page) {
  return page.evaluate(() => {
    const bi = document.querySelector('#k2-detail [data-anker="kasten.duplizieren"]')?.getAttribute("data-id") || null;
    const jours = Array.from(document.querySelectorAll("#k2-detail .k2-days .daychip.on")).map((d) => d.textContent.trim());
    const uhrzeit = document.querySelector('#k2-detail [data-anker="kasten-uhrzeit"]')?.value || "";
    const funktions = Array.from(document.querySelectorAll('#k2-detail [data-anker="k2-funktion"]')).map((s) => ({
      zeile: s.getAttribute("data-zeile"), valeur: s.value || "",
    }));
    const gemeldets = Array.from(document.querySelectorAll('#k2-detail [data-anker="k2-gemeldet"] [data-anker="k2-gemeldet-feld"]')).map((s) => ({
      zeile: s.closest('[data-anker="k2-gemeldet"]')?.getAttribute("data-zeile"), valeur: (s.value || "").trim(),
    }));
    return { bi: bi != null ? Number(bi) : null, jours, uhrzeit, nPersonnes: funktions.length, funktions, gemeldets };
  });
}

async function namensWahlChoisir(page, { kasten, zeile }, nom, { timeoutMs = 8000 } = {}) {
  const conteneur = page.locator(`#k2-detail [data-anker="k2-gemeldet"][data-kasten="${kasten}"][data-zeile="${zeile}"]`).first();
  const feld = conteneur.locator('[data-anker="k2-gemeldet-feld"]');
  await feld.waitFor({ state: "visible", timeout: timeoutMs });
  await feld.click();
  await feld.press("Control+A").catch(() => {});
  await feld.press("Delete").catch(() => {});
  await feld.type(nom, { delay: 45 });
  const liste = conteneur.locator('[data-anker="k2-gemeldet-zeile"]');
  const trouve = await wiederholtPruefen(async () => {
    const n = await liste.count();
    for (let i = 0; i < n; i++) { const t = (await liste.nth(i).innerText().catch(() => "")).trim(); if (t.startsWith(nom)) return { ok: true, i }; }
    return { ok: false };
  }, { timeoutMs: 5000, taktMs: 200 });
  if (!trouve.ok) return { ok: false, grund: `« ${nom} » absent de la liste NamensWahl`, texte_liste: await liste.allTextContents().catch(() => []) };
  await liste.nth(trouve.i).click({ timeout: timeoutMs });
  await feld.blur().catch(() => {});
  const relu = await feld.inputValue().catch(() => null);
  return { ok: relu === nom, valeur_relue: relu };
}

async function captureCadree(page, chemin) {
  const box = await page.locator("#k2-detail").boundingBox().catch(() => null);
  if (box) await page.screenshot({ path: chemin, clip: box }).catch(() => {});
  else await page.screenshot({ path: chemin, fullPage: false }).catch(() => {});
}

function clean(x) { return (x || "").toString().trim(); }

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const dir = dossierPreuve("M01-SCHICHT");
  const out = { quand_debut: new Date().toISOString(), nom: NOM, heures_voulues: HEURES_VOULUES };
  const ecritures = [];
  const erreursConsole = [];

  const c = await ouvrirCompte(browser, "p-rolle-einsatzleiter", { pfad: "/plan" });
  c.page.on("console", (msg) => { if (msg.type() === "error") erreursConsole.push({ horodatage: new Date().toISOString(), texte: msg.text().slice(0, 500) }); });
  c.page.on("pageerror", (err) => { erreursConsole.push({ horodatage: new Date().toISOString(), texte: String(err).slice(0, 500) }); });
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });

  try {
    await wiederholtPruefen(async () => { const h = await c.page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 90000, taktMs: 500 });
    out.build_servi = await c.page.evaluate(() => {
      const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
      const idx = s.find((x) => /index-.*\.js/.test(x || ""));
      return idx ? idx.replace(/^.*\//, "") : null;
    }).catch(() => null);

    await selectionnerKW45(c.page);
    const lignes = await listerLignes(c.page);
    const ligne = lignes.find((l) => l.nom === "Musterstadt A - déroulement nominal");
    if (!ligne) throw new Error("ligne 'Musterstadt A - déroulement nominal' introuvable");
    await ouvrirParIndex(c.page, ligne.i);

    out.etat_avant_geste = await lireEtatKasten(c.page);
    if (out.etat_avant_geste.bi !== BI_CIBLE) throw new Error(`bi relu (${out.etat_avant_geste.bi}) != bi attendu (${BI_CIBLE}) -- rien joue`);
    if (out.etat_avant_geste.jours[0] !== "Mo") throw new Error(`jour relu (${out.etat_avant_geste.jours.join(",")}) != Mo attendu -- rien joue`);

    const ligneZeile0 = (out.etat_avant_geste.gemeldets || []).find((g) => g.zeile === "0");
    if (ligneZeile0 && clean(ligneZeile0.valeur) && clean(ligneZeile0.valeur) !== NOM) {
      out.statut = "NON_EXERCE";
      out.raison = `zeile=0 porte deja une autre valeur gemeldet (« ${ligneZeile0.valeur} ») -- je ne l'ecrase pas. Rien joue.`;
    } else if (clean(ligneZeile0?.valeur) === NOM) {
      out.statut = "DEJA_EN_PLACE";
      out.raison = "zeile=0 porte deja « Alice Muster » (geste precedent a tenu). Rien a refaire.";
    } else {
      const t0 = Date.now();
      const nAvant = ecritures.length;
      const rn = await namensWahlChoisir(c.page, { kasten: BI_CIBLE, zeile: ZEILE_CIBLE }, NOM);
      out.geste = { nom: rn };

      // --- ATTENTE ACTIVE d'une requete reseau liee a cette ecriture (lecon de 03h13). ---
      const attendu = await wiederholtPruefen(async () => {
        const nouvelles = ecritures.slice(nAvant).filter((l) => /plan_woche_schreiben|app_state/.test(l.chemin));
        return { ok: nouvelles.length > 0, nouvelles };
      }, { timeoutMs: 12000, taktMs: 300 }).catch((e) => ({ ok: false, grund: e.message }));
      out.attente_ecriture_reseau = { vue: !!attendu.ok, elapsed_ms: Date.now() - t0, requetes: attendu.nouvelles || attendu.grund || null };
      // Marge supplementaire : laisser le reseau se vider completement avant de fermer.
      await c.page.waitForTimeout(2000);

      out.toasts = await c.page.locator('[data-testid="toast"]').allTextContents().catch(() => []);
      await captureCadree(c.page, join(dir, "apres-geste-v3.png"));
      out.kasten_juste_apres = await lireEtatKasten(c.page);

      await fermerDetail(c.page);

      await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
      await wiederholtPruefen(async () => { const h = await c.page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 90000, taktMs: 500 });
      await selectionnerKW45(c.page);
      const lignesApres = await listerLignes(c.page);
      const ligneApres = lignesApres.find((l) => l.nom === "Musterstadt A - déroulement nominal");
      if (ligneApres) {
        await ouvrirParIndex(c.page, ligneApres.i);
        out.kasten_apres_reload = await lireEtatKasten(c.page);
        await captureCadree(c.page, join(dir, "apres-reload-v3.png"));
        await fermerDetail(c.page);
      } else {
        out.kasten_apres_reload = { erreur: "ligne introuvable apres reload" };
      }

      const gemeldetApresReload = (out.kasten_apres_reload?.gemeldets || []).find((g) => g.zeile === "0")?.valeur || null;
      const uhrzeitApresReload = out.kasten_apres_reload?.uhrzeit || null;
      const autreZeileIntacte = (out.kasten_apres_reload?.gemeldets || []).find((g) => g.zeile === "1")?.valeur || "";
      out.schicht_apparait = gemeldetApresReload === NOM;
      out.heures_correctes = (uhrzeitApresReload || "").replace(/\s+/g, "") === HEURES_VOULUES.replace(/\s+/g, "");
      out.autre_ligne_non_touchee = autreZeileIntacte === "";

      if (out.schicht_apparait && out.heures_correctes && out.autre_ligne_non_touchee) {
        out.statut = "EXERCE";
      } else if (!out.attente_ecriture_reseau.vue) {
        out.statut = "ECART_REFUS_SANS_MOTIF_SUSPECTE";
        out.raison = "aucune requete reseau de sauvegarde vue meme apres attente active (12s) + marge (2s) ; valeur acceptee localement (pas de toast de refus) mais absente apres rechargement complet -- refus sans motif visible.";
      } else {
        out.statut = "ECART_ECRITURE_VUE_MAIS_NON_PERSISTANTE";
        out.raison = "une requete reseau a bien ete vue, mais la valeur n'a pas tenu au rechargement -- a documenter avec le detail des requetes.";
      }

      // Constat Bestaetigung, sans y toucher (seulement si la Schicht a tenu).
      if (out.schicht_apparait) {
        await c.page.locator('[data-anker="menue-oeffnen"]').first().click({ timeout: 5000 }).catch(() => {});
        await c.page.waitForTimeout(300);
        await c.page.locator('button[data-view="unbest"]').first().click({ timeout: 5000 }).catch(() => {});
        await c.page.waitForTimeout(800);
        await selectionnerKW45(c.page);
        const ligneUnbest = c.page.locator(".ub-row", { hasText: NOM });
        out.bestaetigung_constat = {
          apparait_dans_wer_hat_nicht_bestaetigt: (await ligneUnbest.count().catch(() => 0)) > 0,
          note: "constat seul -- aucun geste de confirmation joue.",
        };
        await c.page.screenshot({ path: join(dir, "unbest-constat-v3.png"), fullPage: false, clip: { x: 0, y: 0, width: 700, height: 400 } }).catch(() => {});
      }
    }

    out.ecritures = ecritures;
    out.erreurs_console = erreursConsole;
    out.quand_fin = new Date().toISOString();
  } catch (e) {
    out.erreur_fatale = e.message;
    out.pile = e.stack;
    await c.page.screenshot({ path: join(dir, "echec-v3.png"), fullPage: true }).catch(() => {});
  } finally {
    off();
    await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  mkdirSync(dir, { recursive: true });
  const pfad = join(dir, `m01-schicht-v3-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(out, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(out, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
