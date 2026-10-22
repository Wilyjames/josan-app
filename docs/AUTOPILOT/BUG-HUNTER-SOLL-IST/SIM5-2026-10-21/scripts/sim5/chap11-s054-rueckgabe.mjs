import { writeFileSync, mkdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, nouveauGeste } from "./comptes.mjs";
import { navigieren, wiederholtPruefen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { dossierPreuve } from "./aides.mjs";
import { remplirParLabel, signer } from "./chap11-outils.mjs";

const RUN_DIR = join(new URL(".", import.meta.url).pathname.replace(/^\/([A-Za-z]):/, "$1:"), "..", "..");
const pfadJournal = join(RUN_DIR, "evidence", "chap11-journal", "s054.json");
const journal = [];
const noter = (etape, ok, detail) => { journal.push({ etape, ok, detail, t: new Date().toISOString() }); console.log(`${ok ? "OK  " : "ECH "} ${etape} :: ${detail || ""}`); };

async function allerVue(page, vue) {
  await navigieren(page, `/${vue}`);
  await wiederholtPruefen(async () => ({ ok: (await page.evaluate(() => document.body.innerText.length)) > 500 }), { timeoutMs: 15000, taktMs: 500 });
  await page.waitForTimeout(600);
  await wiederholtPruefen(async () => ({ ok: (await page.locator(".modal-bg").count()) === 0 }), { timeoutMs: 6000, taktMs: 300 }).catch(() => {});
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const c = await ouvrirCompte(browser, "p-rolle-fuhrpark");
  const { page } = c;
  try {
    nouveauGeste("S054-rueckgabe-VA-bis");
    await allerVue(page, "fzprotokoll");
    const carte = page.locator(".kf-item", { hasText: "SIM5-VA" }).filter({ has: page.locator("button", { hasText: "Protokoll unterschreiben" }) }).first();
    await carte.waitFor({ state: "visible", timeout: 15000 });
    await carte.locator("button", { hasText: "Protokoll unterschreiben" }).first().click();
    const modal = page.locator(".modal.ma-mat-sheet").first();
    await modal.waitFor({ state: "visible", timeout: 10000 });
    const artActif = await modal.locator(".seg2 button.on").innerText().catch(() => "");
    noter("S054-sheet-art-par-defaut", true, `art proposé par défaut (letztesProtokoll) : « ${artActif.trim()} »`);
    if (!/Rückgabe/.test(artActif)) {
      await modal.locator("button", { hasText: "Rückgabe" }).first().click();
      await page.waitForTimeout(300);
    }
    // BUG DE MESURE (deux essais précédents) : le champ Mitarbeiter n'est PAS
    // pré-rempli par maVorgabe quand le sheet s'ouvre depuis le bouton Fuhrpark
    // (maVorgabe=null ici) — vide, « Mitarbeiter ist Pflicht » refuse l'envoi
    // en silence pour l'écran (aucun .fp-form-fehler trouvé après coup, le
    // volet restant simplement ouvert). Rempli ici, comme à l'Übernahme.
    const maField = modal.locator('label.lbl', { hasText: "Mitarbeiter" }).locator("input").first();
    if (await maField.count()) await maField.fill("Alice Muster");
    await remplirParLabel(modal, "Kilometerstand", "145");
    await remplirParLabel(modal, "Zustand des Fahrzeugs", "Fahrzeug zurückgegeben, keine neuen Schäden (SIM5 chapitre 11).");
    const canvas = modal.locator("canvas").first();
    await signer(page, canvas);
    await page.waitForTimeout(500);
    const signe = await modal.locator(".signatur-fuss .fns").innerText().catch(() => "");
    noter("S054-signature-VA-rueckgabe", /unterschrieben/.test(signe), `état de la signature : « ${signe.trim()} »`);
    const bouton = modal.locator("button", { hasText: "Rückgabe verbindlich unterschreiben" }).first();
    console.log("bouton count", await bouton.count(), "visible?", await bouton.isVisible().catch(() => "erreur"));
    await bouton.click({ timeout: 10000, force: true }).catch(async (e) => {
      console.log("clic normal echoue:", e.message);
      await bouton.dispatchEvent("click").catch((e2) => console.log("dispatchEvent echoue aussi:", e2.message));
    });
    const r = await wiederholtPruefen(async () => ({ ok: (await modal.count()) === 0 }), { timeoutMs: 15000, taktMs: 500 });
    noter("S054.P04-rueckgabe-VA", r.ok, r.ok ? "Rückgabe signée et enregistrée (Alice Muster, 145 km)" : "le volet ne s'est pas refermé dans le délai observé");

    // relecture finale, nos 3 véhicules
    await allerVue(page, "fzprotokoll");
    const lignesVA = page.locator("tr", { hasText: "SIM5-VA" });
    await lignesVA.first().waitFor({ state: "visible", timeout: 15000 }).catch(() => {});
    const texteVA = await lignesVA.allInnerTexts();
    const lignesVC = await page.locator("tr", { hasText: "SIM5-VC" }).count();
    noter("S054.P05-protokolle-relus", texteVA.some((t) => /Rückgabe/.test(t)), `SIM5-VA : ${JSON.stringify(texteVA.map((t) => t.replace(/\s+/g, " ")))} · SIM5-VC lignes=${lignesVC}`);
    if (texteVA.some((t) => /Rückgabe/.test(t))) {
      const dir = dossierPreuve("S054");
      const ligneRG = page.locator("tr", { hasText: "SIM5-VA" }).filter({ hasText: "Rückgabe" }).first();
      await ligneRG.screenshot({ path: join(dir, "protokoll-rueckgabe-VA.png") }).catch(() => {});
    }
    await fermerCompte(c);
  } catch (e) {
    noter("ERREUR", false, e.stack || e.message);
    await fermerCompte(c).catch(() => {});
  } finally {
    await browser.close().catch(() => {});
  }
  mkdirSync(join(RUN_DIR, "evidence", "chap11-journal"), { recursive: true });
  const avantJ = existsSync(pfadJournal) ? JSON.parse(readFileSync(pfadJournal, "utf8")) : [];
  writeFileSync(pfadJournal, JSON.stringify([...avantJ, ...journal], null, 2) + "\n");
  console.log("journal ecrit:", pfadJournal);
}
main().catch((e) => { console.error(e.stack || e.message); process.exit(2); });
