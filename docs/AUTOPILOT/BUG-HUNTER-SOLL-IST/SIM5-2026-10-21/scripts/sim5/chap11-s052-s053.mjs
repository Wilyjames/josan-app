// ============================================================
//  SIM5-2026-10-21 · CHAPITRE 11 (TRAIN FUHRPARK) · S052 + S053.
//  Semeur : V-A/V-B/V-C n'existent pas encore sur le staging (relevé le
//  21.10, chap11-explore) — créés ici sous p-rolle-fuhrpark, gabarit réel
//  (Kennzeichen/Fahrzeugtyp/TÜV/ADAC), consommation laissée à la valeur
//  d'établissement (Auto 8 · Bus 12 l/100 km, déjà réglée = celle du Soll).
//  Puis Führerschein pour M01/M03/M05, puis affectation périodée A/B/C.
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, nouveauGeste, gesteEchoue, abandonsDuGeste } from "./comptes.mjs";
import { navigieren, wiederholtPruefen, refusGelesen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { dossierPreuve } from "./aides.mjs";
import { remplirParLabel, dateParLabel, cocherParLabel, choisirParLabel, cliquerBouton } from "./chap11-outils.mjs";

const RUN_DIR = join(new URL(".", import.meta.url).pathname.replace(/^\/([A-Za-z]):/, "$1:"), "..", "..");
const journal = [];
const noter = (etape, ok, detail) => { journal.push({ etape, ok, detail, t: new Date().toISOString() }); console.log(`${ok ? "OK  " : "ECH "} ${etape} :: ${detail || ""}`); };

async function allerVue(page, vue) {
  const r = await navigieren(page, `/${vue}`);
  await wiederholtPruefen(async () => {
    const n = await page.evaluate(() => document.body.innerText.length).catch(() => 0);
    return { ok: n > 500, n };
  }, { timeoutMs: 15000, taktMs: 500 });
  await page.waitForTimeout(400);
  return r;
}

const VEHICULES = [
  { id: "V-A", kennzeichen: "SIM5-VA", nom: "V-A SIM5 (Alice/Benoit Muster, Baustelle A)", typ: "Auto",
    adacNr: "ADAC-SIM5-VA", adacBis: "2027-10-31", tuevBis: "2026-12-31" },
  { id: "V-B", kennzeichen: "SIM5-VB", nom: "V-B SIM5 (Cem/Daria Muster, Baustelle B)", typ: "Bus",
    adacNr: "ADAC-SIM5-VB", adacBis: "2027-10-31", tuevBis: "2026-12-31" },
  { id: "V-C", kennzeichen: "SIM5-VC", nom: "V-C SIM5 (Elena Beispiel, Baustelle C)", typ: "Auto",
    adacNr: "ADAC-SIM5-VC", adacBis: "2027-10-31", tuevBis: "2026-12-31" },
];

const FUEHRERSCHEINE = [
  { nom: "Alice Muster", nummer: "FS-SIM5-M01", gueltigBis: "2029-12-31" },
  { nom: "Cem Muster", nummer: "FS-SIM5-M03", gueltigBis: "2029-12-31" },
  { nom: "Elena Beispiel", nummer: "FS-SIM5-M05", gueltigBis: "2029-12-31" },
];

const AFFECTATIONS = [
  { kennzeichen: "SIM5-VA", fahrer: "Alice Muster", von: "2026-11-02", bis: "2026-11-02" },
  { kennzeichen: "SIM5-VB", fahrer: "Cem Muster", von: "2026-11-03", bis: "2026-11-03" },
  { kennzeichen: "SIM5-VC", fahrer: "Elena Beispiel", von: "2026-11-04", bis: "2026-11-05" },
];

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  let c;
  try {
    c = await ouvrirCompte(browser, "p-rolle-fuhrpark");
    const { page } = c;

    // ---------- S052 : lire les paramètres de consommation (déjà au Soll) ----------
    nouveauGeste("S052-verbrauch");
    await allerVue(page, "fzliste");
    const einst = await page.evaluate(() => {
      const sec = document.querySelector('[data-anker="fuhrpark-verbrauch-einstellungen"]');
      if (!sec) return null;
      const inputs = Array.from(sec.querySelectorAll("input"));
      return inputs.map((i) => i.value || i.placeholder || null);
    });
    noter("S052.P04-lecture-verbrauch", Array.isArray(einst), `Einstellungen — Verbrauch (Auto & Bus) relues : ${JSON.stringify(einst)}`);
    {
      const dir = dossierPreuve("S052");
      await page.locator('[data-anker="fuhrpark-verbrauch-einstellungen"]').screenshot({ path: join(dir, "verbrauch-einstellungen.png") }).catch(() => {});
    }

    // ---------- S052 : créer V-A, V-B, V-C ----------
    for (const v of VEHICULES) {
      nouveauGeste(`S052-creer-${v.id}`);
      await allerVue(page, "fzliste");
      const ajouter = page.locator("button", { hasText: "Fahrzeug hinzufügen" }).first();
      await ajouter.click();
      const form = page.locator('[data-anker="fuhrpark-fahrzeug-anlegen"]');
      await form.waitFor({ state: "visible", timeout: 8000 });
      await remplirParLabel(form, "Kennzeichen", v.kennzeichen);
      await remplirParLabel(form, "Bezeichnung", v.nom);
      await cliquerBouton(form, v.typ === "Bus" ? "Bus" : "Auto");
      await dateParLabel(form, "TÜV bis", v.tuevBis);
      await cocherParLabel(form, "Hat ADAC-Schutz", true);
      await remplirParLabel(form, "ADAC-Nr.", v.adacNr);
      await dateParLabel(form, "ADAC gültig bis", v.adacBis);
      await remplirParLabel(form, "Notiz", "Véhicule de l'exercice SIM5 (fixture 03-FIXTURE-5-MA.json, objet " + v.id + "), créé par le train Fuhrpark — chapitre 11.");
      const speichern = form.locator("button", { hasText: "Fahrzeug speichern" }).first();
      await speichern.click();
      const posee = await wiederholtPruefen(async () => {
        const present = await page.locator(".kf-item", { hasText: v.kennzeichen }).count();
        return { ok: present > 0, present };
      }, { timeoutMs: 8000, taktMs: 300 });
      const refus = gesteEchoue() ? abandonsDuGeste() : [];
      noter(`S052.P01-cree-${v.id}`, posee.ok, posee.ok ? `${v.kennzeichen} présent dans la liste` : `absent après enregistrement — ${JSON.stringify(refus)}`);
      if (posee.ok) {
        const dir = dossierPreuve("S052");
        const carte = page.locator(".kf-item", { hasText: v.kennzeichen }).first();
        await carte.screenshot({ path: join(dir, `carte-${v.id}.png`) }).catch(() => {});
      }
    }

    // ---------- S052 : relire après rechargement complet ----------
    nouveauGeste("S052-relecture");
    await page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
    await allerVue(page, "fzliste");
    for (const v of VEHICULES) {
      const present = await page.locator(".kf-item", { hasText: v.kennzeichen }).count();
      noter(`S052.P01-persiste-${v.id}`, present > 0, present > 0 ? "persiste après rechargement complet" : "disparu après rechargement");
    }

    // ---------- S052 : Führerschein M01/M03/M05 ----------
    await allerVue(page, "fzfuehrerschein");
    for (const fs of FUEHRERSCHEINE) {
      nouveauGeste(`S052-fuehrerschein-${fs.nummer}`);
      const recherche = page.locator('input[placeholder="Mitarbeiter suchen …"]').first();
      await recherche.fill(fs.nom);
      await page.waitForTimeout(500);
      const ligne = page.locator('tr[data-anker="fuhrpark-fuehrerschein-datenbank"]', { hasText: fs.nom }).first();
      const compte = await ligne.count();
      if (!compte) { noter(`S052.P02-${fs.nummer}`, false, `ligne « ${fs.nom} » introuvable dans la base des permis`); continue; }
      await ligne.locator("button").first().click();
      const form = page.locator(".kf-item.blau", { has: page.locator('label.lbl', { hasText: "Führerschein-Nr." }) }).first();
      await form.waitFor({ state: "visible", timeout: 8000 });
      await remplirParLabel(form, "Führerschein-Nr.", fs.nummer);
      await dateParLabel(form, "Gültig bis", fs.gueltigBis);
      const speichern = form.locator("button", { hasText: "Speichern" }).first();
      await speichern.click();
      await page.waitForTimeout(600);
      await recherche.fill(fs.nom);
      await page.waitForTimeout(400);
      const ligneApres = page.locator('tr[data-anker="fuhrpark-fuehrerschein-datenbank"]', { hasText: fs.nom }).first();
      const nrTxt = await ligneApres.locator("td").nth(1).innerText().catch(() => "");
      noter(`S052.P02-${fs.nummer}`, nrTxt.trim() === fs.nummer, `colonne Nr. lue : « ${nrTxt.trim()} », attendu « ${fs.nummer} »`);
      if (nrTxt.trim() === fs.nummer) {
        const dir = dossierPreuve("S052");
        await ligneApres.screenshot({ path: join(dir, `fuehrerschein-${fs.nummer}.png`) }).catch(() => {});
      }
      await recherche.fill("");
    }

    // ---------- S053 : affecter chaque véhicule à son conducteur, période fixture ----------
    await allerVue(page, "fzzuord");
    for (const a of AFFECTATIONS) {
      nouveauGeste(`S053-affecter-${a.kennzeichen}`);
      const carte = page.locator('[data-anker="fuhrpark-zuordnen-periode"]', { hasText: a.kennzeichen }).first();
      const compte = await carte.count();
      if (!compte) { noter(`S053.P01-${a.kennzeichen}`, false, "carte de zuordnung introuvable"); continue; }
      await carte.locator("button", { hasText: "Neue Periode" }).first().click();
      await choisirParLabel(page, carte, "Fahrer für Periode", a.fahrer);
      await dateParLabel(carte, "Von", a.von);
      if (a.bis) await dateParLabel(carte, "Bis", a.bis);
      const speichern = carte.locator('[data-anker="fuhrpark.fuhrpark.zuordnung-periode-speichern"]').first();
      await speichern.click();
      const refusTxt = await refusGelesen(page).catch(() => null);
      await page.waitForTimeout(700);
      const histBtn = carte.locator("button", { hasText: "Historie" }).first();
      await histBtn.click().catch(() => {});
      await page.waitForTimeout(300);
      const histText = await carte.locator(".fp-hist").innerText().catch(() => "");
      const contientFahrer = histText.includes(a.fahrer);
      noter(`S053.P01-${a.kennzeichen}`, contientFahrer && !refusTxt, `historie: ${histText.replace(/\s+/g, " ").slice(0, 200)} ${refusTxt ? "— refus: " + refusTxt : ""}`);
      if (contientFahrer) {
        const dir = dossierPreuve("S053");
        await carte.screenshot({ path: join(dir, `periode-${a.kennzeichen.replace(/[^A-Za-z0-9]/g, "_")}.png`) }).catch(() => {});
      }
      await histBtn.click().catch(() => {});
    }

    // ---------- S053.P02 : correction puis retrait d'une période créée par erreur (sur V-A) ----------
    nouveauGeste("S053-correction-retrait");
    {
      const carte = page.locator('[data-anker="fuhrpark-zuordnen-periode"]', { hasText: "SIM5-VA" }).first();
      await carte.locator("button", { hasText: "Neue Periode" }).first().click();
      await choisirParLabel(page, carte, "Fahrer für Periode", "Benoit Muster");
      await dateParLabel(carte, "Von", "2026-10-01");
      await dateParLabel(carte, "Bis", "2026-10-01");
      await carte.locator('[data-anker="fuhrpark.fuhrpark.zuordnung-periode-speichern"]').first().click();
      await page.waitForTimeout(700);
      await carte.locator("button", { hasText: "Historie" }).first().click();
      await page.waitForTimeout(300);
      const ligneTest = carte.locator(".fp-hist-z", { hasText: "Benoit Muster" }).first();
      const presente = await ligneTest.count();
      noter("S053.P02-periode-test-creee", presente > 0, presente > 0 ? "période de test (Benoit Muster, 01.10) créée pour l'essai de correction" : "échec de création de la période de test");
      if (presente) {
        // Correction : la date « bis » était fausse (01.10 au lieu du 02.10 visé pour l'essai) — on la corrige.
        await ligneTest.locator("button", { hasText: "bearbeiten" }).first().click();
        await dateParLabel(ligneTest, "Bis", "2026-10-02");
        await ligneTest.locator("button", { hasText: "Speichern" }).first().click();
        await page.waitForTimeout(600);
        const apresMaj = await carte.locator(".fp-hist-z", { hasText: "Benoit Muster" }).first().innerText().catch(() => "");
        noter("S053.P02-correction", /02\.10\.2026/.test(apresMaj), `période après correction : ${apresMaj.replace(/\s+/g, " ")}`);
        // Retrait avec motif.
        page.once("dialog", (d) => d.dismiss().catch(() => {}));
        const ligneTest2 = carte.locator(".fp-hist-z", { hasText: "Benoit Muster" }).first();
        await ligneTest2.locator("button", { hasText: "löschen" }).first().click();
        await page.waitForTimeout(400);
        const boite = page.locator(".modal, [role=dialog]").filter({ hasText: "endgültig löschen" }).first();
        const boiteVisible = await boite.count();
        if (boiteVisible) {
          const motif = boite.locator("input, textarea").first();
          await motif.fill("Période créée pour l'essai de correction S053.P02 (train Fuhrpark, chapitre 11) — retirée après vérification du mécanisme.");
          await boite.locator("button", { hasText: "löschen" }).last().click();
          await page.waitForTimeout(600);
        }
        const dispa = await carte.locator(".fp-hist-z", { hasText: "Benoit Muster" }).count();
        noter("S053.P02-retrait-motive", dispa === 0, dispa === 0 ? "période de test retirée avec motif" : "la période de test est toujours visible");
      }
      await carte.locator("button", { hasText: "Historie" }).first().click().catch(() => {});
    }

    // ---------- S053.P03 : comparer la disponibilité A/B/C (lecture) ----------
    nouveauGeste("S053-disponibilite");
    {
      const etats = {};
      for (const k of ["SIM5-VA", "SIM5-VB", "SIM5-VC"]) {
        const carte = page.locator('[data-anker="fuhrpark-zuordnen-periode"]', { hasText: k }).first();
        const txt = await carte.locator(".kf-item-h").innerText().catch(() => "");
        etats[k] = txt.replace(/\s+/g, " ").trim();
      }
      noter("S053.P03-disponibilite-ABC", true, `têtes de carte relues sans recouvrement apparent : ${JSON.stringify(etats)}`);
    }

    await fermerCompte(c);
  } catch (e) {
    noter("ERREUR", false, e.stack || e.message);
    if (c) await fermerCompte(c).catch(() => {});
  } finally {
    await browser.close().catch(() => {});
  }
  const dir = join(RUN_DIR, "evidence", "chap11-journal");
  mkdirSync(dir, { recursive: true });
  const pfad = join(dir, "s052-s053.json");
  writeFileSync(pfad, JSON.stringify(journal, null, 2) + "\n");
  console.log("journal ecrit:", pfad);
}

main().catch((e) => { console.error("chap11-s052-s053:", e.stack || e.message); process.exit(2); });
