// ============================================================
//  SIM5-2026-10-21 · TRAIN MATERIAL · CHAPITRE 14 (S068, S069-M0x, S072).
//
//  Compte joué : p-rolle-material (le seul prêté à ce train). S070/S071
//  (gestes Mitarbeiter, comptes p-sim5-m0x) restent à S1 : voir
//  DEMANDES-MA.jsonl, écrites séparément par ecrire-demandes-ma.mjs.
//
//  ⚠ LOT 555 (EN LIGNE depuis le 21.10 18h52, build index-DDW1eYaE.js,
//  f7c4044bd) : lu avant d'écrire ce script (CONSIGNES-SIM5.md §0 ter).
//
//  ⚠ FIXTURE RÉELLE (03-FIXTURE-5-MA.json, bloc "material") : l'article
//  durable MAT-DUR-01, stock initial 10, sorties M01=3 M02=1 M03=1 M04=1
//  M05=1 (total 7, reste 3 au Lager). Ces chiffres sont REJOUÉS ici — rien
//  n'est inventé, c'est le chiffre de la fixture, de bout en bout.
//
//  ⚠ CORRECTION DE PLANIFICATION TROUVÉE À L'ÉCRAN : les chantiers A/B/C de
//  la fixture (SIM-A/SIM-B/SIM-C) ne sont PAS encore des Baustellen de
//  l'Einsatzplanung sur ce staging (aucune ne porte ce nom ni "Musterstadt"
//  dans la liste réelle de la semaine courante KW43 19-25.10.26) — elles
//  dépendent de chapitres de mise en place du plan (hors de mon train, hors
//  de mon compte). Le compte `material` ne crée pas de Baustelle (ce n'est
//  pas son domaine : Einsatzplanung appartient à Disposition/Teamleiter).
//  SUBSTITUTION ASSUMÉE ET NOMMÉE, sur des Baustellen RÉELLES et actives de
//  la semaine courante (gabarit réel, aucune valeur inventée) :
//    A -> "VT2609-B04 Saarbrücken"   (M01, M02)
//    B -> "VT2609-B05 Darmstadt"     (M03, M04)
//    C -> "VT2609-B06 Nürnberg"      (M05)
//
//  ⚠ VIE PRIVÉE (CONSIGNES-SIM5.md §7) : la liste "Wer nimmt es mit ?" porte
//  ~120 fiches réelles. On SÉLECTIONNE directement nos 5 identités par leur
//  nom exact, JAMAIS une capture ni un relevé de la liste ouverte.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser, schreibungenAbwarten } from "./aides.mjs";
import { navigieren, refusGelesen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

const NOMS = { M01: "Alice Muster", M02: "Benoit Muster", M03: "Cem Muster", M04: "Daria Muster", M05: "Elena Beispiel" };
const SITE = { M01: "VT2609-B04 Saarbrücken", M02: "VT2609-B04 Saarbrücken",
  M03: "VT2609-B05 Darmstadt", M04: "VT2609-B05 Darmstadt", M05: "VT2609-B06 Nürnberg" };
const ISSUES = { M01: 3, M02: 1, M03: 1, M04: 1, M05: 1 }; // fixture 03-FIXTURE-5-MA.json: material.issues

const ARTIKEL_NOM = "MAT-DUR-01";
const PROBE_NOM = "MAT-DUR-01-EINHEIT-PROBE";

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

/** Choisir une option dans une JosanWahl (JAMAIS selectOption — clause de
 *  campagne) : `wrapper` est le `.lbl` ou tout ancêtre contenant le `.jw-knopf`. */
async function waehlenDans(page, wrapperLocator, optionText, { exact = false } = {}) {
  const knopf = wrapperLocator.locator(".jw-knopf").first();
  await knopf.click();
  await page.waitForTimeout(250);
  const opt = page.locator('[role="listbox"] [role="option"]', { hasText: optionText }).first();
  await opt.waitFor({ state: "visible", timeout: 5000 });
  const texte = (await opt.innerText()).trim();
  if (exact && texte !== optionText) throw new Error(`option « ${optionText} » : correspondance partielle trouvée (« ${texte} »)`);
  await opt.click();
  await page.waitForTimeout(200);
}

async function inventarLigne(page, nom) {
  return page.locator('[data-anker="mat.inventar"] table tbody tr', { hasText: nom }).first();
}

async function verfuegbarDe(page, nom) {
  const ligne = await inventarLigne(page, nom);
  const n = await ligne.count();
  if (!n) return null;
  const cols = await ligne.locator("td").allInnerTexts();
  // Colonnes : Artikel, Kategorie, Gruppe, Gesamt, Draußen, Defekt, Verfügbar, Mindest, Wert, Standort, (actions)
  return { gesamt: cols[3], draussen: cols[4], defekt: cols[5], verfuegbar: cols[6] };
}

async function creerArtikel(page, { name, einheit, bestand, mindest, qrAnzahl, standort }) {
  await page.locator('button:has-text("+ Artikel")').click();
  await page.waitForTimeout(400);
  const form = page.locator(".kf-item.blau .fp-form");
  await form.locator('label:has-text("Bezeichnung") input').fill(name);
  await form.locator('label', { hasText: /^Einheit$/ }).locator("input").fill(einheit);
  await form.locator('label:has-text("Gesamtbestand") input').fill(String(bestand));
  if (mindest != null) await form.locator('label:has-text("Mindestbestand") input').fill(String(mindest));
  if (standort != null) await form.locator('label:has-text("Standort im Lager") input').fill(standort);
  if (qrAnzahl != null) await form.locator('label:has-text("Anzahl Einzel-QR") input').fill(String(qrAnzahl));
  await page.locator('button:has-text("Speichern")').click();
  const ecrit = await schreibungenAbwarten(page, { timeoutMs: 30000 });
  await page.waitForTimeout(600);
  return ecrit;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const R = { quand: new Date().toISOString() };
  const c = await ouvrirCompte(browser, "p-rolle-material", { pfad: "/material" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  // Capture des corps de requête d'écriture vers le domaine material (storage),
  // pour en extraire l'id généré côté client de l'article PROBE (aucune donnée
  // personnelle — seulement des champs d'article : nom, unité, stock).
  const corpsEcritures = [];
  c.page.on("request", (req) => {
    const m = req.method();
    if (m !== "POST" && m !== "PATCH" && m !== "PUT") return;
    const pd = req.postData();
    if (pd && pd.includes(ARTIKEL_NOM)) corpsEcritures.push(pd);
  });
  try {
    R.build_servi = await lireBuild(c.page);
    R.navigation = await navigieren(c.page, "/material");
    await c.page.locator('[data-anker="mat-volet-bestand"]').click();
    await c.page.waitForTimeout(1000);

    // ============================================================
    // S068 — catalogue, unité suivie, QR, Bestandslage avant sortie.
    // ============================================================
    const s068 = { id: "S068" };
    s068.inventaire_avant = await c.page.locator('[data-anker="mat.inventar"] table tbody tr').count();
    s068.creation_artikel = await creerArtikel(c.page, {
      name: ARTIKEL_NOM, einheit: "Stück", bestand: 10, mindest: 2, standort: "Lager (SIM5 ch.14)",
    });
    s068.inventaire_apres = await c.page.locator('[data-anker="mat.inventar"] table tbody tr').count();
    s068.ligne_mat_dur_01 = await verfuegbarDe(c.page, ARTIKEL_NOM);
    const dirS068 = dossierPreuve("S068");
    await (await inventarLigne(c.page, ARTIKEL_NOM)).scrollIntoViewIfNeeded().catch(() => {});
    await (await inventarLigne(c.page, ARTIKEL_NOM)).screenshot({ path: join(dirS068, "ligne-mat-dur-01-apres-creation.png") }).catch(() => {});
    // Relecture après rechargement complet (persistance réelle, pas le DOM courant).
    await c.page.reload({ waitUntil: "domcontentloaded" });
    await navigieren(c.page, "/material");
    await c.page.locator('[data-anker="mat-volet-bestand"]').click();
    await c.page.waitForTimeout(1200);
    s068.ligne_apres_reload = await verfuegbarDe(c.page, ARTIKEL_NOM);
    s068.persistance_confirmee = !!s068.ligne_apres_reload && s068.ligne_apres_reload.gesamt.includes("10");

    // Article-sonde à unité individuelle (qrAnzahl=1) : S068.P02.
    s068.creation_probe = await creerArtikel(c.page, {
      name: PROBE_NOM, einheit: "Stück", bestand: 1, mindest: 0, qrAnzahl: 1,
      standort: "Lager (SIM5 ch.14, sonde unité)",
    });
    await c.page.waitForTimeout(600);
    // Extraire l'id généré côté client depuis le corps de la dernière écriture
    // (storage.set : { key, value: JSON texte } — on cherche l'entrée PROBE_NOM).
    let probeId = null;
    for (const corps of corpsEcritures) {
      try {
        const obj = JSON.parse(corps);
        const valeur = typeof obj.value === "string" ? JSON.parse(obj.value) : obj.value;
        const inv = valeur && (valeur.inventar || (valeur.S && valeur.S.inventar));
        const trouve = Array.isArray(inv) ? inv.find((a) => a && a.name === PROBE_NOM) : null;
        if (trouve && trouve.id) probeId = trouve.id;
      } catch { /* corps non JSON direct : ignoré */ }
    }
    s068.probe_id_capture = !!probeId;
    if (probeId) {
      // Ouvrir l'onglet QR-Verfolgung, lire la carte de l'article-sonde (badge Einzel-QR).
      await c.page.getByRole("button", { name: /QR-Verfolgung/ }).click();
      await c.page.waitForTimeout(1200);
      await c.page.locator('button', { hasText: /^📦 Artikel$/ }).first().click();
      await c.page.waitForTimeout(1000);
      const carteProbe = c.page.locator(".mat-qr-karte", { hasText: PROBE_NOM }).first();
      s068.probe_carte_trouvee = await carteProbe.count();
      s068.probe_badge_einzel_qr = await carteProbe.locator(".kf-chip.orange", { hasText: "Einzel-QR aktiv" }).count();
      await carteProbe.screenshot({ path: join(dirS068, "carte-probe-einzel-qr.png") }).catch(() => {});
      // Ouverture DIRECTE de l'unité n°1 par son lien profond (ce que fait un
      // scan de QR) — sous CE compte (material), pas sous un compte salarié
      // (hors de mon périmètre, délégué). matDeepLink(id, undefined, 1).
      const origin = new URL(c.page.url()).origin;
      const lienUnite = `${origin}/?mat=${encodeURIComponent(probeId)}&unit=1`;
      await c.page.goto(lienUnite, { waitUntil: "domcontentloaded" });
      await c.page.waitForTimeout(1500);
      const sheet = c.page.locator(".mat-aktion-sheet");
      s068.sheet_ouvert_par_lien = await sheet.count();
      s068.sheet_titre = await sheet.locator(".modal-h b").innerText({ timeout: 4000 }).catch(() => null);
      s068.sheet_montre_einheit_1 = /Einheit\s*1/.test(s068.sheet_titre || "");
      await sheet.screenshot({ path: join(dirS068, "unite-1-ouverte-par-lien.png") }).catch(() => {});
      await c.page.locator(".m-x").first().click().catch(() => {});
    }
    s068.refus = await refusGelesen(c.page).catch(() => null);

    // ============================================================
    // S069-M01..M05 — Ausgabe réelle, chiffres de la fixture.
    // ============================================================
    const s069 = {};
    // Revenir sur l'écran Material propre (sans deep-link résiduel).
    await navigieren(c.page, "/material");
    await c.page.locator('[data-anker="mat-volet-bestand"]').click();
    await c.page.waitForTimeout(800);
    let verfuegableAvantGlobal = await verfuegbarDe(c.page, ARTIKEL_NOM);
    s069._verfuegable_avant_toute_sortie = verfuegableAvantGlobal;
    let cumulSorti = 0;
    for (const ma of ["M01", "M02", "M03", "M04", "M05"]) {
      const inst = { id: `S069-${ma}`, destinataire: NOMS[ma], site: SITE[ma], quantite: ISSUES[ma] };
      const dir = dossierPreuve(`S069-${ma}`);
      try {
        const avant = await verfuegbarDe(c.page, ARTIKEL_NOM);
        inst.verfuegbar_avant = avant;
        // Ouvrir QR-Verfolgung > Artikel > carte MAT-DUR-01 > Ausgeben/Zurücknehmen.
        await c.page.getByRole("button", { name: /QR-Verfolgung/ }).click();
        await c.page.waitForTimeout(1000);
        await c.page.locator('button', { hasText: /^📦 Artikel$/ }).first().click();
        await c.page.waitForTimeout(800);
        const carte = c.page.locator(".mat-qr-karte", { hasText: ARTIKEL_NOM }).first();
        await carte.locator('[data-anker="material-ausgeben-direkt"]').click();
        await c.page.waitForTimeout(500);
        await c.page.getByRole("button", { name: /Materialausgabe starten/ }).click();
        await c.page.waitForTimeout(400);
        const form = c.page.locator(".mat-aktion-sheet .fp-form");
        // Baustelle (substitution assumée et nommée, voir en-tête du fichier).
        await waehlenDans(c.page, form.locator('label:has-text("Baustelle")').first(), SITE[ma]);
        // Menge.
        await form.locator('label:has-text("Menge") input').fill(String(ISSUES[ma]));
        // Übergabeart : "depot" une seule fois (M02), pour éprouver la photo
        // exigée (S069.P02) ; "direkt" pour les autres.
        const depot = ma === "M02";
        if (depot) await waehlenDans(c.page, form.locator('label:has-text("Übergabeart")').first(), "Am Ausgabeort ablegen");
        // Empfänger — sélection DIRECTE par nom exact, aucune lecture/capture
        // de la liste complète (vie privée : ~120 fiches réelles dedans).
        await waehlenDans(c.page, form.locator('label:has-text("Wer nimmt es mit")').first(), NOMS[ma], { exact: false });
        // Grund (obligatoire : nos 5 identités ne sont pas "eingeplant" sur
        // ces Baustellen réelles de substitution).
        const grundLabel = c.page.locator('.mat-aktion-sheet .fp-form label:has-text("Warum NICHT ein Eingeplanter")');
        if (await grundLabel.count()) {
          await grundLabel.locator("input").fill("SIM5 ch.14 — Baustelle réelle de substitution (A/B/C fixture pas encore posées en Einsatzplanung)");
        }
        inst.grund_exige_et_rempli = await grundLabel.count() > 0;
        if (depot) {
          const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==", "base64");
          await c.page.locator('.mat-aktion-sheet .fp-form input[type=file]').setInputFiles({ name: "depot.png", mimeType: "image/png", buffer: png });
          inst.photo_deposee = true;
        }
        await c.page.screenshot({ path: join(dir, "formulaire-rempli.png") }).catch(() => {});
        const boutonBuchen = c.page.locator('.mat-aktion-sheet .fp-form button:has-text("Ausgabe verbindlich buchen")');
        inst.bouton_actif_avant_clic = await boutonBuchen.isEnabled().catch(() => null);
        inst.sperrgrund_avant_clic = await c.page.locator(".mat-aktion-sheet .warnrow b").innerText({ timeout: 1000 }).catch(() => null);
        await boutonBuchen.click();
        const ecrit = await schreibungenAbwarten(c.page, { timeoutMs: 30000 });
        inst.ecriture = ecrit;
        await c.page.waitForTimeout(800);
        inst.refus = await refusGelesen(c.page).catch(() => null);
        // Relecture : retour sur Bestand & Radar, mouvement + disponible.
        await navigieren(c.page, "/material");
        await c.page.locator('[data-anker="mat-volet-bestand"]').click();
        await c.page.waitForTimeout(800);
        const apres = await verfuegbarDe(c.page, ARTIKEL_NOM);
        inst.verfuegbar_apres = apres;
        cumulSorti += ISSUES[ma];
        inst.delta_attendu = ISSUES[ma];
        inst.delta_observe = avant && apres ? (Number(String(avant.verfuegbar).replace(/\D/g, "")) - Number(String(apres.verfuegbar).replace(/\D/g, ""))) : null;
        inst.delta_conforme = inst.delta_observe === inst.delta_attendu;
        await (await inventarLigne(c.page, ARTIKEL_NOM)).screenshot({ path: join(dir, "ligne-apres-ausgabe.png") }).catch(() => {});
      } catch (e) {
        inst.erreur_en_cours_de_route = e.message;
      }
      s069[ma] = inst;
    }
    s069._cumul_sorti_attendu = 7;
    s069._cumul_sorti_joue = cumulSorti;

    // ============================================================
    // S072 — complément C, données radar, comparaison A/B/C.
    // ============================================================
    const s072 = { id: "S072" };
    const dirS072 = dossierPreuve("S072");
    // Complément à C (M05, site C) : +2 unités supplémentaires, motif nommé.
    await navigieren(c.page, "/material");
    await c.page.locator('[data-anker="mat-volet-bestand"]').click();
    await c.page.waitForTimeout(700);
    s072.verfuegbar_avant_complement = await verfuegbarDe(c.page, ARTIKEL_NOM);
    try {
      await c.page.getByRole("button", { name: /QR-Verfolgung/ }).click();
      await c.page.waitForTimeout(900);
      await c.page.locator('button', { hasText: /^📦 Artikel$/ }).first().click();
      await c.page.waitForTimeout(700);
      const carte = c.page.locator(".mat-qr-karte", { hasText: ARTIKEL_NOM }).first();
      await carte.locator('[data-anker="material-ausgeben-direkt"]').click();
      await c.page.waitForTimeout(400);
      await c.page.getByRole("button", { name: /Materialausgabe starten/ }).click();
      await c.page.waitForTimeout(400);
      const form = c.page.locator(".mat-aktion-sheet .fp-form");
      await waehlenDans(c.page, form.locator('label:has-text("Baustelle")').first(), SITE.M05);
      await form.locator('label:has-text("Menge") input').fill("2");
      await waehlenDans(c.page, form.locator('label:has-text("Wer nimmt es mit")').first(), NOMS.M05, { exact: false });
      const grundLabel = c.page.locator('.mat-aktion-sheet .fp-form label:has-text("Warum NICHT ein Eingeplanter")');
      if (await grundLabel.count()) await grundLabel.locator("input").fill("SIM5 ch.14 — complément C (S072)");
      await c.page.locator('.mat-aktion-sheet .fp-form button:has-text("Ausgabe verbindlich buchen")').click();
      s072.ecriture_complement = await schreibungenAbwarten(c.page, { timeoutMs: 30000 });
      await c.page.waitForTimeout(700);
    } catch (e) { s072.erreur_complement = e.message; }
    await navigieren(c.page, "/material");
    await c.page.locator('[data-anker="mat-volet-bestand"]').click();
    await c.page.waitForTimeout(800);
    s072.verfuegbar_apres_complement = await verfuegbarDe(c.page, ARTIKEL_NOM);

    // Données de location/consommation : onglet "Material-Lage mit Verbrauch".
    await c.page.locator('[data-anker="mat-volet-verbrauch"]').click().catch((e) => { s072.onglet_verbrauch_erreur = e.message; });
    await c.page.waitForTimeout(1000);
    s072.onglet_verbrauch_pose = await c.page.locator("body").innerText({ timeout: 4000 }).then((t) => t.length > 200).catch(() => false);
    await c.page.screenshot({ path: join(dirS072, "onglet-verbrauch.png") }).catch(() => {});

    // Radar (Nachbestell-Radar + Vorschläge) : lire, et agir sur une proposition réelle si présente.
    await c.page.locator('[data-anker="mat-volet-bestand"]').click().catch(() => {});
    await c.page.waitForTimeout(700);
    s072.nachbestell_radar_lignes = await c.page.locator('[data-anker="mat.nachbestellen"] .warnrow').count().catch(() => 0);
    await c.page.locator('[data-anker="mat.nachbestellen"]').screenshot({ path: join(dirS072, "nachbestell-radar.png") }).catch(() => {});
    await c.page.getByRole("button", { name: /QR-Verfolgung/ }).click().catch(() => {});
    await c.page.waitForTimeout(900);
    const vorschlaegeTab = c.page.locator("button", { hasText: /Vorschläge/ });
    if (await vorschlaegeTab.count()) {
      await vorschlaegeTab.first().click();
      await c.page.waitForTimeout(900);
      const items = c.page.locator('[data-anker="material-vorschlaege-radar"]');
      s072.vorschlaege_count = await items.count();
      await c.page.screenshot({ path: join(dirS072, "vorschlaege-radar.png") }).catch(() => {});
      if (await items.count()) {
        const premier = items.first();
        const refuser = premier.getByRole("button", { name: /Ablehnen|Verwerfen|✕/ });
        if (await refuser.count()) {
          await refuser.first().click().catch(() => {});
          await c.page.waitForTimeout(500);
          const motifChamp = c.page.locator('input[placeholder*="rund" i]').first();
          if (await motifChamp.count()) {
            await motifChamp.fill("SIM5 ch.14 — motif corrigé (S072.P03)");
            s072.vorschlag_motif_ecrit = true;
          }
          await c.page.screenshot({ path: join(dirS072, "vorschlag-refus-motif.png") }).catch(() => {});
        }
      }
    } else { s072.vorschlaege_tab_absent = true; }

    // Journal : mouvements A/B/C connus.
    const journalTab = c.page.locator("button", { hasText: /^📜? ?Journal$|Journal/ });
    if (await journalTab.count()) {
      await journalTab.first().click();
      await c.page.waitForTimeout(900);
      const lignesJournal = await c.page.locator('[data-anker="material.journal.liste"] tbody tr').evaluateAll(
        (rows) => rows.slice(0, 20).map((tr) => tr.innerText.replace(/\s+/g, " ").trim()));
      s072.journal_contient_nos_sites = ["Saarbrücken", "Darmstadt", "Nürnberg"].map((s) => ({ site: s, present: lignesJournal.some((l) => l.includes(s)) }));
      await c.page.screenshot({ path: join(dirS072, "journal.png") }).catch(() => {});
    }
    s072.refus = await refusGelesen(c.page).catch(() => null);

    R.s068 = s068; R.s069 = s069; R.s072 = s072;
    R.ecritures = ecritures;
  } catch (e) {
    R.erreur_fatale = e.message; R.stack = e.stack;
  } finally {
    off();
    await fermerCompte(c).catch(() => {});
  }
  await browser.close().catch(() => {});
  const dirJ = dossierPreuve("chap14-journal");
  mkdirSync(dirJ, { recursive: true });
  const pfad = join(dirJ, `RESULTATS-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(R, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify({ build_servi: R.build_servi, s068_ok: !R.erreur_fatale, erreur_fatale: R.erreur_fatale }, null, 2));
}
main().catch((e) => { console.error("chap14-material : ECHEC FATAL", e); process.exit(2); });
