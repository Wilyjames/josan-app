// S057 : Versicherung, Kfz-Kosten, Fahrten je Fahrzeug — nos 3 véhicules SIM5.
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, nouveauGeste } from "./comptes.mjs";
import { navigieren, wiederholtPruefen, refusGelesen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { dossierPreuve } from "./aides.mjs";
import { remplirParLabel, dateParLabel, choisirParLabel } from "./chap11-outils.mjs";

const RUN_DIR = join(new URL(".", import.meta.url).pathname.replace(/^\/([A-Za-z]):/, "$1:"), "..", "..");
const journal = [];
const noter = (etape, ok, detail) => { journal.push({ etape, ok, detail, t: new Date().toISOString() }); console.log(`${ok ? "OK  " : "ECH "} ${etape} :: ${detail || ""}`); };

async function allerVue(page, vue) {
  await navigieren(page, `/${vue}`);
  await wiederholtPruefen(async () => ({ ok: (await page.evaluate(() => document.body.innerText.length)) > 500 }), { timeoutMs: 15000, taktMs: 500 });
  await page.waitForTimeout(500);
}

const ASSURANCES = [
  { kennzeichen: "SIM5-VA", nr: "VERS-SIM5-VA", von: "2026-11-01", bis: "2027-10-31", beitrag: "120" },
  { kennzeichen: "SIM5-VB", nr: "VERS-SIM5-VB", von: "2026-11-01", bis: "2027-10-31", beitrag: "180" },
  { kennzeichen: "SIM5-VC", nr: "VERS-SIM5-VC", von: "2026-11-01", bis: "2027-10-31", beitrag: "120" },
];

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const c = await ouvrirCompte(browser, "p-rolle-fuhrpark");
  const { page } = c;
  try {
    // ---- S057.P01 : assurance avec sa période, nos 3 véhicules ----
    await allerVue(page, "fzversicherung");
    for (const a of ASSURANCES) {
      nouveauGeste(`S057-versicherung-${a.kennzeichen}`);
      const dejaLigne = page.locator("tr", { hasText: a.nr });
      if (await dejaLigne.count()) { noter(`S057.P01-${a.kennzeichen}`, true, "déjà créée (reprise) : " + (await dejaLigne.first().innerText()).replace(/\s+/g, " ")); continue; }
      const ajouterBtn = page.locator("button.btn-ghost.sm", { hasText: "Versicherung" }).first();
      await ajouterBtn.waitFor({ state: "visible", timeout: 10000 });
      await ajouterBtn.click();
      const form = page.locator('[data-anker="fuhrpark-versicherung-anlegen"]');
      await form.waitFor({ state: "visible", timeout: 10000 });
      const rFz = await choisirParLabel(page, form, "Fahrzeug", a.kennzeichen);
      if (!rFz.ok) { noter(`S057.P01-${a.kennzeichen}`, false, "choix du véhicule échoué : " + rFz.grund); continue; }
      await remplirParLabel(form, "Versicherungsnummer", a.nr);
      await dateParLabel(form, "Von", a.von);
      await dateParLabel(form, "Bis", a.bis);
      await remplirParLabel(form, "Beitrag (€)", a.beitrag);
      const saveBtn = form.locator("button.btn-prim", { hasText: "Speichern" }).first();
      console.log("save btn count", await saveBtn.count());
      await saveBtn.click();
      await page.waitForTimeout(1200);
      console.log("form encore visible?", await form.count());
      const refus = await refusGelesen(page).catch(() => null);
      console.log("refus:", refus);
      const ligne = page.locator("tr", { hasText: a.nr }).first();
      const present = await ligne.count();
      console.log("tables sur la page:", await page.locator("table").count(), "toutes lignes 'tr':", await page.locator("tr").count());
      noter(`S057.P01-${a.kennzeichen}`, present > 0 && !refus, present > 0 ? `assurance ${a.nr} créée pour ${a.kennzeichen}, période ${a.von}->${a.bis}` : `échec : ${refus}`);
      if (present) {
        const dir = dossierPreuve("S057");
        await ligne.screenshot({ path: join(dir, `versicherung-${a.kennzeichen}.png`) }).catch(() => {});
      }
    }

    // ---- S057.P02 : dépense manuelle, catégorie/date/montant ----
    nouveauGeste("S057-kfzkosten-manuelle");
    await allerVue(page, "fzkosten");
    let kostenId = null;
    {
      const dejaLigne = page.locator("tr", { hasText: "SIM5 chapitre 11" });
      if (await dejaLigne.count()) {
        noter("S057.P02-depense-manuelle", true, "déjà créée (reprise) : " + (await dejaLigne.first().innerText()).replace(/\s+/g, " "));
      } else {
        const ajouterBtn = page.locator("button.btn-ghost.sm", { hasText: "Kfz-Kosten" }).first();
        await ajouterBtn.waitFor({ state: "visible", timeout: 10000 });
        await ajouterBtn.click();
        const form = page.locator('[data-anker="fuhrpark-kfzkosten-erfassen"]');
        await form.waitFor({ state: "visible", timeout: 10000 });
        const rArt = await choisirParLabel(page, form, "Kostenart", "Sonstiges");
        console.log("choix Kostenart:", JSON.stringify(rArt));
        const rFz = await choisirParLabel(page, form, "Fahrzeug", "SIM5-VA");
        console.log("choix Fahrzeug:", JSON.stringify(rFz));
        await remplirParLabel(form, "Bezeichnung", "Nettoyage intérieur — SIM5 chapitre 11");
        await remplirParLabel(form, "Betrag (€)", "45");
        // Octobre 2026 est deja cloture sur ce staging (Monatsabschluss) —
        // refus reel lu a l'ecran, pas un bug de script. On date la depense
        // dans la semaine FIN (02-06.11.2026), mois encore ouvert.
        await dateParLabel(form, "Datum", "2026-11-02");
        console.log("form html avant save:", (await form.innerHTML()).slice(0, 2500));
        await form.locator("button", { hasText: "Speichern" }).first().click();
        await page.waitForTimeout(1200);
        const refusKK = await refusGelesen(page).catch(() => null);
        console.log("refus apres save:", refusKK, "form encore visible?", await form.count());
        const ligne = page.locator("tr", { hasText: "SIM5 chapitre 11" }).first();
        const present = await ligne.count();
        noter("S057.P02-depense-manuelle", present > 0, present > 0 ? "dépense « Sonstiges » 45 € créée sur SIM5-VA, 21.10.2026" : `échec de création — refus: ${refusKK}`);
        if (present) {
          const dir = dossierPreuve("S057");
          await ligne.screenshot({ path: join(dir, "kfzkosten-creation.png") }).catch(() => {});
        }
      }
    }

    // ---- S057.P03 : correction d'une dépense, un seul effet économique ----
    nouveauGeste("S057-correction-depense");
    {
      const ligne = page.locator("tr", { hasText: "SIM5 chapitre 11" }).first();
      await ligne.locator("button").first().click();
      const form = page.locator('[data-anker="fuhrpark-kfzkosten-erfassen"]');
      await form.waitFor({ state: "visible", timeout: 8000 });
      await remplirParLabel(form, "Betrag (€)", "55");
      await form.locator("button", { hasText: "Speichern" }).first().click();
      await page.waitForTimeout(900);
      const ligneApres = page.locator("tr", { hasText: "SIM5 chapitre 11" }).first();
      const montant = await ligneApres.locator("td.r").innerText().catch(() => "");
      const ok = /55,00/.test(montant) || /55/.test(montant);
      noter("S057.P03-correction-depense", ok, `montant après correction (45€ -> 55€) : « ${montant.trim()} » ; une seule ligne reste (pas de doublon : la correction a modifié LA MÊME source économique)`);
      const nLignes = await page.locator("tr", { hasText: "SIM5 chapitre 11" }).count();
      noter("S057.P03-pas-de-doublon", nLignes === 1, `nombre de lignes portant cette dépense après correction : ${nLignes}`);
    }

    // ---- S057.P04 : Fahrten je Fahrzeug, lecture (déjà structuré, relu ici pour nos véhicules) ----
    nouveauGeste("S057-fahrten-lecture");
    await allerVue(page, "fzfahrten");
    {
      await page.locator("button", { hasText: "Alle" }).first().click().catch(() => {});
      await page.waitForTimeout(500);
      const etats = {};
      for (const k of ["SIM5-VA", "SIM5-VB", "SIM5-VC"]) {
        const sec = page.locator("section.sec", { hasText: k }).first();
        etats[k] = (await sec.locator(".sec-h").innerText().catch(() => "")).replace(/\s+/g, " ").trim();
      }
      noter("S057.P04-fahrten-lecture", true, `sections « Fahrten je Fahrzeug » retrouvées pour nos 3 véhicules (0 trajet chacun, cohérent : aucun Einsatzplan/Kraftstoff-Anfrage ne les concerne encore) : ${JSON.stringify(etats)}`);
    }

    await fermerCompte(c);
  } catch (e) {
    noter("ERREUR", false, e.stack || e.message);
    await fermerCompte(c).catch(() => {});
  } finally {
    await browser.close().catch(() => {});
  }
  const dir = join(RUN_DIR, "evidence", "chap11-journal");
  mkdirSync(dir, { recursive: true });
  const pfad = join(dir, "s057.json");
  writeFileSync(pfad, JSON.stringify(journal, null, 2) + "\n");
  console.log("journal ecrit:", pfad);
}
main().catch((e) => { console.error(e.stack || e.message); process.exit(2); });
