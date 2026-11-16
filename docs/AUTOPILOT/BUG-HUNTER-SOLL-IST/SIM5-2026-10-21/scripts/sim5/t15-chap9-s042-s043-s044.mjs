// ============================================================
//  T15 · CHAPITRE 9 · S042 (le salarié signale sa maladie, auto-service),
//  S043 (Verwaltung enregistre par téléphone) et S044 (Einsatzleitung /
//  Geschäftsführung enregistrent par téléphone, décision immédiate selon
//  profil) — lu dans App.jsx (darfEntscheiden/telErfassen/openAU, lignes
//  13202-13373 et 13516-13631) AVANT d'écrire ce script, pas deviné :
//    - darfEntscheiden("krank") = einsatzleiter/chefin/teamleiter/master
//      (PAS verwaltung) → Krankmeldung telefonisch = sofort pour ces rôles.
//    - darfEntscheiden("urlaub") = chefin/teamleiter/master/lohn (PAS
//      einsatzleiter, PAS verwaltung) → Urlaub telefonisch reste « eingereicht »
//      pour Einsatzleitung ET Verwaltung.
//    - Une pièce jointe (AU) verrouille Bestätigen/Ablehnen/Genehmigen tant
//      qu'elle n'a pas été ouverte (`locked=a.fileId&&!seenAU.has(a.id)`,
//      bouton « 📎 zuerst öffnen ») — c'est le mécanisme même de S042.P02.
//  Dates toutes en décembre 2026, jamais réutilisées par un autre script du
//  jour (chapitre 8 : novembre 2026), pour écarter toute collision avec le
//  garde anti-doublon (abwesenheitUeberschneidung).
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

function toastDe(page) {
  return page.locator('[data-testid="toast"]').first().innerText().catch(() => null);
}

async function attendre(page, selecteur, timeoutMs = 20000) {
  return wiederholtPruefen(async () => ({ ok: (await page.locator(selecteur).count()) > 0 }), { timeoutMs, taktMs: 600 });
}

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

// ---------------------------------------------------------------
//  S042 — auto-service Krankmeldung (Mitarbeiter → Anträge → Krankmeldung),
//  AU-Bescheinigung jointe (petit PDF d'exercice, aucune donnée réelle).
// ---------------------------------------------------------------
async function s042UneInstance(browser, { konto, id, von, bis, anmerkung, cheminAU }) {
  const o = { id };
  const c = await ouvrirCompte(browser, konto, { pfad: "/ma/antr" });
  try {
    o.build_servi = await lireBuild(c.page);
    await attendre(c.page, '[data-testid="antrag-krank"]');
    await c.page.locator('[data-testid="antrag-krank"]').click();
    const modal = c.page.locator(".modal");
    await modal.waitFor({ state: "visible", timeout: 8000 });
    // Même bug de sélecteur que S038 (div:has(label) ne matche rien) :
    // on cible les deux input[type=date] par rang (Krank von, Bis).
    const inputsDate = modal.locator('input[type="date"]');
    await inputsDate.nth(0).fill(von);
    await inputsDate.nth(1).fill(bis);
    if (cheminAU) {
      await modal.locator('input[type="file"]').first().setInputFiles(cheminAU).catch((e) => { o.au_erreur = e.message; });
      o.au_nom_affiche = await modal.locator("span", { hasText: /pdf|png|jpg/i }).first().innerText().catch(() => null);
    }
    await modal.locator("textarea").first().fill(anmerkung);
    await modal.locator("button.btn-prim", { hasText: "Senden" }).click();
    await wiederholtPruefen(async () => ({ ok: (await c.page.locator(".modal").count()) === 0 }), { timeoutMs: 10000, taktMs: 400 });
    o.modal_fermee_apres_envoi = await c.page.locator(".modal").count().then((n) => n === 0);
    await c.page.waitForTimeout(800);
    const pageTexte = (await c.page.locator("body").innerText().catch(() => "")).replace(/\s+/g, " ");
    o.eingereicht_visible = /eingereicht/i.test(pageTexte);
  } catch (e) {
    o.erreur = e.message;
  } finally {
    await fermerCompte(c);
  }
  return o;
}

// ---------------------------------------------------------------
//  Trouver une ligne /antr de façon SÛRE : nom + type + date exacte dans le
//  texte — leçon du chapitre 8 (Benoit) où name+typ seul a fait décider sur
//  la ligne d'une AUTRE session. `.first()` reste nécessaire côté Playwright
//  mais ne matche plus qu'UNE ligne une fois la date ajoutée au filtre.
// ---------------------------------------------------------------
function trouverLigneSure(page, { nom, typ, von }) {
  return page.locator(`[data-anker="teamleiter-antrag-urlaub"][data-typ="${typ}"]`, { hasText: nom }).filter({ hasText: von }).first();
}

// ---------------------------------------------------------------
//  S043/S044 — saisie téléphonique bureau, mêmes gestes, rôle différent.
// ---------------------------------------------------------------
async function josanWahlParLabel(page, labelTexte, cibleTexte, { timeoutMs = 8000 } = {}) {
  const label = page.locator("label", { hasText: labelTexte }).first();
  const knopf = label.locator(".jw-knopf").first();
  await knopf.waitFor({ state: "visible", timeout: timeoutMs });
  await knopf.click();
  await page.waitForTimeout(250);
  const id = await knopf.getAttribute("aria-controls");
  if (!id) return { ok: false, grund: `aria-controls absent après clic sur « ${labelTexte} »` };
  const blatt = page.locator(`[id="${id}"]`);
  const ouverte = await blatt.first().waitFor({ state: "visible", timeout: timeoutMs }).then(() => true).catch(() => false);
  if (!ouverte) return { ok: false, grund: `la feuille de « ${labelTexte} » ne s'est pas ouverte` };
  const option = blatt.locator('[role="option"]', { hasText: cibleTexte }).first();
  const trouve = await option.count().then((n) => n > 0);
  if (!trouve) { await knopf.click().catch(() => {}); return { ok: false, grund: `option « ${cibleTexte} » introuvable sous « ${labelTexte} »` }; }
  await option.click();
  return { ok: true };
}

async function telefonischErfassen(page, { nom, typ, von, bis, notiz }) {
  const o = {};
  await navigieren(page, "/antr");
  const sec = page.locator('[data-anker="verwaltung-abwesenheit-telefonisch"]');
  await sec.first().waitFor({ state: "attached", timeout: 20000 });
  const bouton = sec.getByRole("button", { name: /Abwesenheit erfassen/ });
  if (await bouton.count()) await bouton.click();
  await page.waitForTimeout(400);
  o.choix_nom = await josanWahlParLabel(page, "Mitarbeiter", nom);
  const labelArt = typ === "krank" ? "Krankmeldung" : "Urlaub";
  o.choix_art = await josanWahlParLabel(page, "Art", labelArt);
  await sec.locator("label", { hasText: "von" }).locator('input[type="date"]').fill(von);
  await sec.locator("label", { hasText: "bis" }).locator('input[type="date"]').fill(bis || von);
  await sec.locator(".tel-notiz input").fill(notiz);
  await page.waitForTimeout(300);
  await sec.getByRole("button", { name: /Erfassen/ }).click();
  await page.waitForTimeout(1500);
  o.toast = await toastDe(page);
  // Statut lu IMMÉDIATEMENT après Erfassen, sans aucun clic de décision —
  // c'est la preuve même de « sofort » vs « en attente ».
  const ligne = trouverLigneSure(page, { nom, typ, von });
  o.ligne_trouvee = await ligne.count().then((n) => n > 0);
  o.statut_immediat = await ligne.innerText().catch(() => null);
  return o;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const resultat = { quand: new Date().toISOString() };
  const dirAU = dossierPreuve("S042-AU");
  const cheminAU = join(dirAU, "au-exercice.pdf");
  writeFileSync(cheminAU, Buffer.from("%PDF-1.4\n% SIM5 chapitre 9 — AU d'exercice, aucune donnee reelle\n%%EOF\n"));

  try {
    // ---- S042 : auto-service Krankmeldung, M01/M03/M04/M05 (liste ordonnée,
    // M02 hors périmètre de cette passe — voir LISTE-ORDONNEE-PAR-CHAPITRE.md) ----
    resultat.S042 = {};
    const casS042 = [
      { konto: "p-sim5-m01", id: "M01", von: "2026-12-01", bis: "2026-12-02", anmerkung: "T15 SIM5 25.10 — S042, AU jointe, cas complet (décision + AU-gate testés)", cheminAU },
      { konto: "p-sim5-m03", id: "M03", von: "2026-12-03", bis: "2026-12-03", anmerkung: "T15 SIM5 25.10 — S042", cheminAU: null },
      { konto: "p-sim5-m04", id: "M04", von: "2026-12-04", bis: "2026-12-04", anmerkung: "T15 SIM5 25.10 — S042", cheminAU: null },
      { konto: "p-sim5-m05", id: "M05", von: "2026-12-05", bis: "2026-12-05", anmerkung: "T15 SIM5 25.10 — S042", cheminAU: null },
    ];
    for (const cas of casS042) resultat.S042[cas.id] = await s042UneInstance(browser, cas);

    // ---- Décision sur S042-M01 (AU jointe) : vérifie le verrou AU AVANT/APRÈS
    // ouverture, puis Bestätigen — chefin (habilitée pour krank ET urlaub). ----
    {
      const o = {};
      const c = await ouvrirCompte(browser, "p-rolle-chefin", { pfad: "/antr" });
      try {
        await navigieren(c.page, "/antr");
        await c.page.locator('[data-anker="antr"]').first().waitFor({ state: "attached", timeout: 20000 });
        const ligne = trouverLigneSure(c.page, { nom: "Alice Muster", typ: "krank", von: "2026-12-01" });
        o.ligne_trouvee = await ligne.count().then((n) => n > 0);
        if (o.ligne_trouvee) {
          const btnBestaetigen = ligne.getByRole("button", { name: /^Bestätigen$/ });
          o.verrou_avant_ouverture = await btnBestaetigen.isDisabled().catch((e) => "ERR:" + e.message);
          o.mention_zuerst_oeffnen_avant = await ligne.locator("span", { hasText: "zuerst öffnen" }).count().then((n) => n > 0);
          o.panneau_auswirkungen_visible = await ligne.locator('[data-anker="einsatzleiter-antr-krank-decider"]').count().then((n) => n > 0);
          await ligne.locator("button.linkbtn", { hasText: "AU-Bescheinigung herunterladen" }).click().catch((e) => { o.ouverture_au_erreur = e.message; });
          await c.page.waitForTimeout(500);
          o.verrou_apres_ouverture = await btnBestaetigen.isDisabled().catch((e) => "ERR:" + e.message);
          if (!o.verrou_apres_ouverture) {
            await btnBestaetigen.click();
            await c.page.waitForTimeout(1200);
            o.toast_bestaetigen = await toastDe(c.page);
          }
          await c.page.reload({ waitUntil: "domcontentloaded" });
          await navigieren(c.page, "/antr");
          await c.page.locator('[data-anker="antr"]').first().waitFor({ state: "attached", timeout: 20000 });
          o.statut_apres_reload = await trouverLigneSure(c.page, { nom: "Alice Muster", typ: "krank", von: "2026-12-01" }).innerText().catch(() => null);
        }
      } catch (e) { o.erreur = e.message; }
      finally { await fermerCompte(c); }
      resultat.S042_decision_chefin = o;
    }

    // ---- S043 : Verwaltung, jamais sofort (ni krank ni urlaub) — deux cas,
    // un de chaque type, sujets distincts de S042. ----
    resultat.S043 = {};
    {
      const c = await ouvrirCompte(browser, "p-rolle-verwaltung", { pfad: "/antr" });
      try {
        resultat.S043.krank_benoit = await telefonischErfassen(c.page, { nom: "Benoit Muster", typ: "krank", von: "2026-12-06", bis: "2026-12-06", notiz: "T15 SIM5 S043 — contre-épreuve : Verwaltung ne décide jamais, même Krankmeldung" });
        resultat.S043.urlaub_cem = await telefonischErfassen(c.page, { nom: "Cem Muster", typ: "urlaub", von: "2026-12-07", bis: "2026-12-07", notiz: "T15 SIM5 S043" });
      } catch (e) { resultat.S043.erreur_fatale = e.message; }
      finally { await fermerCompte(c); }
    }
    // ---- P03 : le responsable REPREND la même ligne (pas de doublon) ----
    {
      const o = {};
      const c = await ouvrirCompte(browser, "p-rolle-chefin", { pfad: "/antr" });
      try {
        await navigieren(c.page, "/antr");
        await c.page.locator('[data-anker="antr"]').first().waitFor({ state: "attached", timeout: 20000 });
        const ligne = trouverLigneSure(c.page, { nom: "Benoit Muster", typ: "krank", von: "2026-12-06" });
        o.ligne_trouvee = await ligne.count().then((n) => n > 0);
        o.nb_lignes_benoit_krank_12_06 = await c.page.locator('[data-anker="teamleiter-antrag-urlaub"][data-typ="krank"]', { hasText: "Benoit Muster" }).filter({ hasText: "2026-12-06" }).count();
        if (o.ligne_trouvee) {
          await ligne.getByRole("button", { name: /^Bestätigen$/ }).click();
          await c.page.waitForTimeout(1200);
          o.toast = await toastDe(c.page);
        }
        await c.page.reload({ waitUntil: "domcontentloaded" });
        await navigieren(c.page, "/antr");
        await c.page.locator('[data-anker="antr"]').first().waitFor({ state: "attached", timeout: 20000 });
        o.statut_apres_reload = await trouverLigneSure(c.page, { nom: "Benoit Muster", typ: "krank", von: "2026-12-06" }).innerText().catch(() => null);
        o.nb_lignes_apres_reload = await c.page.locator('[data-anker="teamleiter-antrag-urlaub"][data-typ="krank"]', { hasText: "Benoit Muster" }).filter({ hasText: "2026-12-06" }).count();
      } catch (e) { o.erreur = e.message; }
      finally { await fermerCompte(c); }
      resultat.S043_reprise_chefin = o;
    }

    // ---- S044 : Einsatzleitung — krank=sofort, urlaub=en attente. ----
    resultat.S044 = {};
    {
      const c = await ouvrirCompte(browser, "p-rolle-einsatzleiter", { pfad: "/antr" });
      try {
        resultat.S044.einsatzleiter_krank_daria = await telefonischErfassen(c.page, { nom: "Daria Muster", typ: "krank", von: "2026-12-08", bis: "2026-12-08", notiz: "T15 SIM5 S044 — Einsatzleitung, krank = sofort attendu" });
        resultat.S044.einsatzleiter_urlaub_elena = await telefonischErfassen(c.page, { nom: "Elena Beispiel", typ: "urlaub", von: "2026-12-09", bis: "2026-12-09", notiz: "T15 SIM5 S044 — Einsatzleitung, urlaub = en attente attendu" });
      } catch (e) { resultat.S044.erreur_fatale_einsatzleiter = e.message; }
      finally { await fermerCompte(c); }
    }
    // ---- S044.P03 : GF/Teamleiter — les deux types sofort. ----
    {
      const c = await ouvrirCompte(browser, "p-rolle-teamleiter", { pfad: "/antr" });
      try {
        resultat.S044.teamleiter_krank_alice = await telefonischErfassen(c.page, { nom: "Alice Muster", typ: "krank", von: "2026-12-10", bis: "2026-12-10", notiz: "T15 SIM5 S044.P03 — Teamleiter, krank" });
        resultat.S044.teamleiter_urlaub_alice = await telefonischErfassen(c.page, { nom: "Alice Muster", typ: "urlaub", von: "2026-12-11", bis: "2026-12-11", notiz: "T15 SIM5 S044.P03 — Teamleiter, urlaub" });
      } catch (e) { resultat.S044.erreur_fatale_teamleiter = e.message; }
      finally { await fermerCompte(c); }
    }
  } finally {
    await browser.close().catch(() => {});
  }

  const dirJ = dossierPreuve("chap9-journal");
  const pfad = join(dirJ, `S042-S043-S044-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(resultat, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(resultat, null, 2));
}
main().catch((e) => { console.error("t15-chap9-s042-s043-s044 : ECHEC FATAL", e); process.exit(2); });
