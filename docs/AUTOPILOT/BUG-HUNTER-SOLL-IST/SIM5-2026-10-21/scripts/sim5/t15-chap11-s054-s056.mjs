// ============================================================
//  T15 · CHAPITRE 11 · S054 « Le conducteur reprend la remise et la
//  restitution » + S056 « Une panne de B est déclarée puis suivie ».
//  Lu AVANT d'écrire :
//   - FahrzeugProtokollSheet.jsx (Übernahme/Rückgabe, km/zustand/signature,
//     art choisi par letztesProtokoll — pas par un menu) ; self-service MA
//     (App.jsx MaFahrzeugPanel ~l.20401-20550, anker
//     "fuhrpark-qr-selfservice-ma", onglet /ma/profil) : maVorgabe fixe le
//     Mitarbeiter sur SOI-MÊME, rolle=null (seul le conducteur courant
//     signe sa Rückgabe — décision le propriétaire Q58).
//   - panneMelden (App.jsx ~l.20424-20451) : boîte frage() à UN SEUL champ
//     texte (Pflicht, multi-lignes) — AUCUNE option de pièce jointe pour
//     le salarié qui signale. Le Fuhrpark peut en ajouter une ENSUITE en
//     éditant l'Ereignis (bouton ✎, "📎 Datei anhängen").
//   - Cycle Panne (logic.js PANNE_STATUS, FuhrparkBereich.jsx ~l.1826-1854) :
//     gemeldet → (Kosten €, bouton "Kosten schätzen") → geschaetzt →
//     (bouton "Rechnung an die Leitung senden") → an_leitung → (bouton
//     "Erledigt") → erledigt. Les QUATRE pas se jouent depuis le MÊME
//     écran fuhrpark/fzereignis — aucun second rôle « Leitung » distinct
//     à faire agir pour obtenir un passage d'état.
//   - Papier-Protokoll hochladen (fuhrpark-protokoll-papier-hochladen)
//     ouvre FahrzeugPostfach (magasin "Fahrzeugpostfach"/fzpostfach),
//     JAMAIS fp.protokolle — deux magasins distincts, c'est la distinction
//     même de N01/N02 du Wortlaut.
//  Véhicule : BE-FP1 A (id ci-dessous), déjà affecté à Benoit Muster via
//  S053 (Führerschein posé, Zuordnung sofort confirmée).
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const VEHICULE_ID = "8e4a0901-513f-4454-b242-e0d4b8abd35a"; // BE-FP1 A · BE-FP1 Prüfwagen
const AUTRE_VEHICULE_KENNZEICHEN_INDICE = 1; // 2e véhicule de la liste, pour le Papier-Protokoll (distinct de BE-FP1 A)

function toastDe(page) { return page.locator('[data-testid="toast"]').first().innerText().catch(() => null); }
async function attendrePageChargee(page) {
  await wiederholtPruefen(async () => {
    const t = await page.locator("body").innerText().catch(() => "");
    return { ok: !/wird geladen/i.test(t) };
  }, { timeoutMs: 30000, taktMs: 800 });
}
async function signer(page) {
  const pad = page.locator(".signatur-pad").first();
  await pad.waitFor({ state: "visible", timeout: 8000 });
  const b = await pad.boundingBox();
  await page.mouse.move(b.x + 10, b.y + b.height / 2);
  await page.mouse.down();
  for (let i = 0; i <= 10; i++) await page.mouse.move(b.x + 10 + i * (b.width - 20) / 10, b.y + b.height / 2 + (i % 2 ? 15 : -15));
  await page.mouse.up();
}
async function remplirProtokoll(page, { km, zustand, uebernahme }) {
  const modal = page.locator(".modal.ma-mat-sheet");
  await modal.waitFor({ state: "visible", timeout: 10000 });
  const art = await modal.locator(".seg2 button.on").innerText().catch(() => null);
  await modal.locator('input[type="number"]').first().fill(String(km));
  await modal.locator("textarea").first().fill(zustand);
  if (uebernahme) {
    const checks = modal.locator('input[type="checkbox"]');
    const n = await checks.count();
    for (let i = 0; i < n; i++) await checks.nth(i).check();
  }
  await signer(page);
  await page.waitForTimeout(300);
  const btn = modal.getByRole("button", { name: /verbindlich unterschreiben/ });
  const disabled = await btn.isDisabled().catch(() => null);
  await btn.click();
  await page.waitForTimeout(1200);
  return { art, bouton_desactive: disabled, toast: await toastDe(page) };
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const resultat = { quand: new Date().toISOString() };

  // ---------- A) Côté Mitarbeiter (Benoit) : Übernahme → Panne → Rückgabe ----------
  {
    const c = await ouvrirCompte(browser, "p-sim5-m02", { pfad: "/ma/profil" });
    try {
      await attendrePageChargee(c.page);
      await c.page.waitForTimeout(2000);
      const panneau = c.page.locator('[data-anker="fuhrpark-qr-selfservice-ma"]');
      await panneau.first().waitFor({ state: "attached", timeout: 15000 });
      resultat.meins_present_avant = await panneau.getByText("bei mir").count().then((n) => n > 0);

      const btnProtokoll = panneau.getByRole("button", { name: /Rückgabe \/ Protokoll/ });
      resultat.btn_protokoll_present = await btnProtokoll.count().then((n) => n > 0);
      await btnProtokoll.click();
      resultat.uebernahme = await remplirProtokoll(c.page, { km: 48213, zustand: "T15 SIM5 25.10 — S054, sauber, keine neuen Schäden (exercice)", uebernahme: true });

      // ---- Panne (S056), vehicule encore "bei mir" ----
      const btnPanne = panneau.getByRole("button", { name: /Panne melden/ });
      await btnPanne.click();
      await c.page.waitForTimeout(400);
      const boite = c.page.locator(".modal.frage-box", { hasText: "Panne melden" });
      resultat.panne_boite_visible = await boite.count().then((n) => n > 0);
      resultat.panne_champ_fichier_present = await boite.locator('input[type="file"]').count(); // 0 attendu : AUCUNE pièce jointe côté salarié
      if (resultat.panne_boite_visible) {
        await boite.locator("textarea, input.frage-voll").first().fill("T15 SIM5 25.10 — S056, panne simulée (exercice) : pare-brise fissuré après un caillou sur la route du chantier");
        await boite.getByRole("button", { name: /^Melden$/ }).click();
        await c.page.waitForTimeout(1000);
        resultat.panne_toast = await toastDe(c.page);
      }

      // ---- Rückgabe (second passage du protocole, après la mission) ----
      await btnProtokoll.click();
      resultat.rueckgabe = await remplirProtokoll(c.page, { km: 48260, zustand: "T15 SIM5 25.10 — S054, restitution après la mission (exercice)", uebernahme: false });
      await c.page.waitForTimeout(1000);
      resultat.meins_present_apres = await panneau.getByText("bei mir").count().then((n) => n > 0);
      resultat.hint_libre_apres = await panneau.getByText("Aktuell ist dir kein Fahrzeug zugeordnet").count().then((n) => n > 0);
    } catch (e) { resultat.erreur_ma = e.message; }
    finally { await fermerCompte(c); }
  }

  // ---------- B) Côté Fuhrpark : relecture, Papier-Protokoll, cycle Panne ----------
  {
    const c = await ouvrirCompte(browser, "p-rolle-fuhrpark", { pfad: "/fuhrpark" });
    try {
      await attendrePageChargee(c.page);
      await c.page.waitForTimeout(4000); // toast périmé de la première ouverture (voir S053)

      // ---- B1) Protokolle relus (P01/P02/P04/P05) ----
      await c.page.locator('[data-anker="menue-eintrag-fzprotokoll"]').click();
      await c.page.locator('[data-anker="fp.protokolle"]').first().waitFor({ state: "attached", timeout: 15000 });
      const lignesBenoit = c.page.locator('[data-fuhrpark-key]', { hasText: "Benoit Muster" });
      resultat.nb_lignes_protokoll_benoit = await lignesBenoit.count();
      resultat.lignes_protokoll_benoit_texte = await lignesBenoit.allInnerTexts().catch(() => []);

      // ---- B2) Papier-Protokoll hochladen sur un AUTRE véhicule (distinct) ----
      await c.page.locator('[data-anker="menue-eintrag-fzzuord"]').click(); // juste pour lire un autre id depuis la zuordnung
      await c.page.locator('[data-anker="fzzuord"]').first().waitFor({ state: "attached", timeout: 15000 });
      const autreCarteId = await c.page.locator('[data-anker="fuhrpark-zuordnen-periode"]').nth(AUTRE_VEHICULE_KENNZEICHEN_INDICE).getAttribute("data-id");
      resultat.autre_vehicule_id = autreCarteId;
      await c.page.locator('[data-anker="menue-eintrag-fzprotokoll"]').click();
      await c.page.locator('[data-anker="fp.uebergabe"]').first().waitFor({ state: "attached", timeout: 15000 });
      const nbProtokolleAvantPapier = await c.page.locator('[data-fuhrpark-key]').count();
      const btnPapier = c.page.locator(`[data-anker="fuhrpark-protokoll-papier-hochladen"][data-id="${autreCarteId}"]`);
      resultat.btn_papier_present = await btnPapier.count().then((n) => n > 0);
      if (resultat.btn_papier_present) {
        const dirEx = dossierPreuve("S056-exercice");
        const cheminPapier = join(dirEx, "papier-protokoll-exercice.pdf");
        writeFileSync(cheminPapier, Buffer.from("%PDF-1.4\n% SIM5 chapitre 11 S054 — scan d'exercice, aucune donnee reelle\n%%EOF\n"));
        await btnPapier.click();
        await c.page.waitForTimeout(500);
        const inputFichier = c.page.locator('input[type="file"]').last();
        await inputFichier.setInputFiles(cheminPapier).catch((e) => { resultat.papier_erreur = e.message; });
        await c.page.waitForTimeout(1000);
        resultat.papier_toast = await toastDe(c.page);
      }
      resultat.nb_protokolle_apres_papier = await c.page.locator('[data-fuhrpark-key]').count();
      resultat.papier_na_pas_cree_de_protokoll = resultat.nb_protokolle_apres_papier === nbProtokolleAvantPapier;

      // ---- B3) Fahrzeugpostfach : le papier doit s'y trouver (support distinct) ----
      await c.page.locator('[data-anker="menue-eintrag-fzpostfach"]').click();
      await c.page.waitForTimeout(500);
      resultat.postfach_a_le_fichier = await c.page.locator('[data-anker="fuhrpark-postfach-oeffnen"]', { hasText: "papier-protokoll-exercice" }).count().then((n) => n > 0);

      // ---- B4) Cycle Panne (S056.P02-P04) ----
      await c.page.locator('[data-anker="menue-eintrag-fzereignis"]').click();
      await c.page.locator('[data-anker="fzereignis"]').first().waitFor({ state: "attached", timeout: 15000 });
      const evt = c.page.locator('[data-anker="fuhrpark-panne-erledigt"]', { hasText: "Benoit Muster" }).filter({ hasText: "S056" }).first();
      resultat.evt_trouve = await evt.count().then((n) => n > 0);
      resultat.evt_sans_piece_au_depart = await evt.locator("button", { hasText: "Anhang" }).count().then((n) => n === 0);
      resultat.evt_statut_gemeldet = await evt.locator(".kf-chip", { hasText: "gemeldet" }).count().then((n) => n > 0) || await evt.innerText().then((t) => /vom Mitarbeiter gemeldet/.test(t)).catch(() => false);
      if (resultat.evt_trouve) {
        await evt.locator('input.inp.w-betrag').fill("180");
        await evt.locator('[data-anker="fuhrpark-panne-schaetzen"]').click();
        await c.page.waitForTimeout(800);
        resultat.apres_schaetzen = await evt.innerText().catch(() => null);

        await evt.locator('[data-anker="fuhrpark-panne-leitung"]').click();
        await c.page.waitForTimeout(800);
        resultat.apres_leitung = await evt.innerText().catch(() => null);

        await evt.getByRole("button", { name: /^Erledigt$/ }).click();
        await c.page.waitForTimeout(800);
        resultat.apres_erledigt = await evt.innerText().catch(() => null);

        // ---- B5) Le Fuhrpark attache ENSUITE la pièce (le salarié ne le pouvait pas) ----
        await evt.locator("button", { hasText: "✎" }).click();
        await c.page.waitForTimeout(400);
        const formEdit = c.page.locator('[data-anker="fuhrpark-ereignis-anlegen"]');
        resultat.form_edit_ouvert = await formEdit.count().then((n) => n > 0);
        if (resultat.form_edit_ouvert) {
          const dirEx = dossierPreuve("S056-exercice");
          const cheminPiece = join(dirEx, "panne-piece-exercice.jpg");
          writeFileSync(cheminPiece, Buffer.from([0xff, 0xd8, 0xff, 0xd9])); // JPEG minimal valide (SOI+EOI)
          await formEdit.locator('button', { hasText: "Datei anhängen" }).click();
          await formEdit.locator('input[type="file"]').setInputFiles(cheminPiece).catch((e) => { resultat.piece_erreur = e.message; });
          await c.page.waitForTimeout(600);
          await formEdit.locator("button", { hasText: "Speichern" }).click();
          await c.page.waitForTimeout(800);
          resultat.evt_avec_piece_apres = await evt.locator("button", { hasText: "Anhang" }).count().then((n) => n > 0);
        }
      }

      // ---- B6) Kfz-Kosten : AUCUNE entrée créée automatiquement par la Panne (N01/N02) ----
      await c.page.locator('[data-anker="menue-eintrag-fzkosten"]').click();
      await c.page.waitForTimeout(500);
      resultat.nb_kfzkosten = await c.page.locator('[data-anker^="fzkosten"], table.tbl tbody tr').count().catch(() => null);
      const bodyKosten = (await c.page.locator("body").innerText().catch(() => ""));
      resultat.kfzkosten_mentionne_180_benoit = /Benoit Muster/.test(bodyKosten) && /180/.test(bodyKosten);
    } catch (e) { resultat.erreur_fuhrpark = e.message; }
    finally { await fermerCompte(c); }
  }

  await browser.close().catch(() => {});
  const dirJ = dossierPreuve("chap11-journal");
  const pfad = join(dirJ, `S054-S056-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(resultat, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(resultat, null, 2));
}
main().catch((e) => { console.error("t15-chap11-s054-s056 : ECHEC FATAL", e); process.exit(2); });
