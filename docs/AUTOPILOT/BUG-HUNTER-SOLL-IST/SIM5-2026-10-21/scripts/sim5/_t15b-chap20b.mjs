// ============================================================
//  T15-B · CHAPITRE 20 — S098, la part MESURABLE : le chantier A.
//  S098.P02 : « Akte et les liens ouvrent l'objet précis attendu » → on
//  clique Akte (navigation, pas écriture) et on relève où l'on arrive.
//  S098.P03 / S098.N01 : « l'ajout est possible dans la catégorie
//  autorisée ; les lecteurs consultent seulement selon leurs droits » et
//  « la vue agrégée n'accorde pas une écriture générale » → on relève, SANS
//  CLIQUER, les affordances d'écriture offertes à chaque profil sur le même
//  écran. Trois profils aux droits volontairement différents :
//  Einsatzleitung (métier du plan), Verwaltung (son territoire), Statistiker
//  (la rentabilité sans les noms — le lecteur le plus restreint).
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, nouveauGeste } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";

const PROFILS = ["p-rolle-einsatzleiter", "p-rolle-verwaltung", "p-rolle-statistiker"];
const RX_ECRITURE = /hinzuf|erfass|hochlad|anleg|neu|＋|\+ |speicher|zuordn|bearbeit|löschen|loeschen/i;

const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
const out = { chapitre: 20, instance: "S098", quand: new Date().toISOString(), lot: "T15-B", profils: {} };
const dir = dossierPreuve("S098");
try {
  for (const konto of PROFILS) {
    nouveauGeste(`S098-${konto}`);
    const c = await ouvrirCompte(browser, konto, { pfad: "/postfach" });
    const rec = {};
    try {
      await c.page.waitForTimeout(10000);
      // Les affordances d'écriture offertes sur la vue agrégée, sans cliquer.
      rec.affordances_ecriture = await c.page.evaluate(() => Array.from(document.querySelectorAll("button,[role=button],a"))
        .map((e) => ({ a: e.getAttribute("data-anker"), t: (e.innerText || "").trim().slice(0, 44), off: e.disabled === true || e.getAttribute("aria-disabled") === "true" }))
        .filter((b) => b.t)).catch(() => []);
      rec.affordances_ecriture = rec.affordances_ecriture.filter((b) => RX_ECRITURE.test(b.t)).slice(0, 30);
      // Les trois portes du contrat.
      for (const a of ["bau-postfach.akte", "bau-postfach.checkliste", "bau-postfach.kontrolle"]) {
        rec[a] = await c.page.locator(`[data-anker="${a}"]`).first().count().then((n) => n > 0).catch(() => false);
      }
      // S098.P02 : cliquer Akte et dire où l'on arrive.
      const akte = c.page.locator('[data-anker="bau-postfach.akte"]').first();
      if (await akte.count().then((n) => n > 0).catch(() => false)) {
        const avant = c.page.url();
        await akte.click({ timeout: 8000 }).catch((e) => { rec.akte_clic_echec = String(e.message).slice(0, 110); });
        await c.page.waitForTimeout(6000);
        const t = await c.page.locator("body").innerText().catch(() => "");
        rec.akte = { url_avant: avant, url_apres: c.page.url(),
          cite_A: (t.match(/Muster A/gi) || []).length, cite_U310: (t.match(/U310/gi) || []).length,
          titre_ecran: await c.page.locator('[data-anker="schale-schirm-titel"]').innerText().catch(() => null),
          extrait: t.replace(/\n{2,}/g, "\n").slice(0, 1200) };
        await c.page.screenshot({ path: join(dir, `${konto}-akte.png`), fullPage: true }).catch(() => {});
      }
      out.profils[konto] = rec;
      console.log(`=== ${konto}`);
      console.log(` portes: akte=${rec["bau-postfach.akte"]} checkliste=${rec["bau-postfach.checkliste"]} kontrolle=${rec["bau-postfach.kontrolle"]}`);
      console.log(` akte -> ${rec.akte ? rec.akte.url_apres + " | titre=" + rec.akte.titre_ecran + " | Muster A x" + rec.akte.cite_A : "n/a"}`);
      console.log(` ecriture (${rec.affordances_ecriture.length}): ${JSON.stringify(rec.affordances_ecriture.map((b) => b.t + (b.off ? "[off]" : "")))}`);
    } finally { await fermerCompte(c).catch(() => {}); }
  }
} catch (e) { out.echec = String((e && e.message) || e); console.log("ECHEC " + out.echec); }
finally { await browser.close().catch(() => {}); }
writeFileSync(join(dir, "chap20-akte-droits.json"), JSON.stringify(out, null, 2));
console.log("journal écrit");
