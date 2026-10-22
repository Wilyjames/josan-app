// S056 cote Fuhrpark (demande coordinateur, 22.10 ~15h50) : le volet Fuhrpark
// du cycle « panne de B » (ouvrir l'evenement, estimer, envoyer a la direction,
// cloturer), teste en creant directement l'Ereignis depuis p-rolle-fuhrpark
// (bouton "+ Ereignis" de fzereignis, EREIGNIS_TYPEN includes "panne") — PAS
// le vrai S056 (qui commence par un signalement salarie, hors perimetre) :
// mecanisme Fuhrpark isole, clairement note comme tel.
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, nouveauGeste } from "./comptes.mjs";
import { navigieren, wiederholtPruefen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { dossierPreuve } from "./aides.mjs";
import { choisirParLabel } from "./chap11-outils.mjs";

const RUN_DIR = join(new URL(".", import.meta.url).pathname.replace(/^\/([A-Za-z]):/, "$1:"), "..", "..");
const pfadJournal = join(RUN_DIR, "evidence", "chap11-journal", "s056-fuhrpark-panne.json");
const journal = [];
const noter = (etape, ok, detail) => { journal.push({ etape, ok, detail, t: new Date().toISOString() }); console.log(`${ok ? "OK  " : "ECH "} ${etape} :: ${detail || ""}`); };

async function allerVue(page, vue) {
  await navigieren(page, `/${vue}`);
  const r1 = await wiederholtPruefen(async () => {
    const t = await page.evaluate(() => document.body.innerText);
    return { ok: t.length > 500 && !/Wird geladen/i.test(t) };
  }, { timeoutMs: 60000, taktMs: 1000 });
  if (!r1.ok) {
    await page.reload({ waitUntil: "domcontentloaded", timeout: 90000 }).catch(() => {});
    await wiederholtPruefen(async () => {
      const t = await page.evaluate(() => document.body.innerText);
      return { ok: t.length > 500 && !/Wird geladen/i.test(t) };
    }, { timeoutMs: 60000, taktMs: 1000 });
  }
  await page.waitForTimeout(500);
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const c = await ouvrirCompte(browser, "p-rolle-fuhrpark");
  const { page } = c;
  try {
    const build_servi = await page.evaluate(() => {
      const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.src);
      const idx = s.find((x) => /index-.*\.js/.test(x || ""));
      return idx ? idx.split("/").pop() : null;
    });
    noter("build_servi", true, build_servi);

    await allerVue(page, "fzereignis");
    const dir = dossierPreuve("s056-fuhrpark-panne");
    await page.screenshot({ path: join(dir, "00-avant-clic.png"), fullPage: true }).catch(() => {});
    const texteAvant = await page.evaluate(() => document.body.innerText).catch(() => "");
    noter("etat-avant-creer", true, texteAvant.slice(0, 1000));

    // ---- Creer l'Ereignis "panne" pour SIM5-VB ----
    nouveauGeste("S056-fuhrpark-panne-creer");
    const btnEreignis = page.locator('[data-anker="fzereignis"] button', { hasText: "Ereignis" }).first();
    const btnCount = await btnEreignis.count();
    noter("bouton-ereignis-trouve", btnCount > 0, `count=${btnCount}`);
    await btnEreignis.click({ timeout: 15000 });
    const form = page.locator('[data-anker="fuhrpark-ereignis-anlegen"]').first();
    await form.waitFor({ state: "visible", timeout: 8000 });
    // Fahrzeug et Ereignistyp sont des JosanWahl (pas des <select> natifs) : choisirParLabel (= waehlen()).
    const fzChoix = await choisirParLabel(page, form, "Fahrzeug", "SIM5-VB");
    noter("choisir-fahrzeug-VB", fzChoix.ok, fzChoix.ok ? fzChoix.texte : fzChoix.grund);
    const typChoix = await choisirParLabel(page, form, "Ereignistyp", "Panne");
    noter("choisir-typ-panne", typChoix.ok, typChoix.ok ? typChoix.texte : typChoix.grund);
    const beschreibung = form.locator("label.lbl", { hasText: "Beschreibung" }).locator("textarea").first();
    await beschreibung.fill("SIM5 chapitre 11 — panne de test (demande coordinateur 22.10, cote Fuhrpark, mecanisme isole hors signalement salarie).");
    await form.locator("button", { hasText: "Speichern" }).first().click();
    const ferme = await wiederholtPruefen(async () => ({ ok: (await form.count()) === 0 }), { timeoutMs: 8000, taktMs: 300 });
    noter("creer-panne-VB", ferme.ok, ferme.ok ? "formulaire ferme sans refus" : "formulaire toujours ouvert apres Speichern");

    // Relecture AVANT rechargement
    const carteAvant = page.locator('[data-anker="fuhrpark-panne-erledigt"]', { hasText: "SIM5-VB" }).first();
    const presenteAvant = await carteAvant.count();
    noter("relecture-avant-reload", presenteAvant > 0, presenteAvant > 0 ? "ligne visible immediatement" : "ligne ABSENTE immediatement (possible ecart de rafraichissement, famille ABW-FUHRPARK-01)");

    // Rechargement complet, relecture froide
    await allerVue(page, "fzereignis");
    const carteApres = page.locator('[data-anker="fuhrpark-panne-erledigt"]', { hasText: "SIM5-VB" }).first();
    const presenteApres = await carteApres.count();
    noter("relecture-apres-reload", presenteApres > 0, presenteApres > 0 ? "ligne persistante confirmee" : "ligne ABSENTE apres rechargement complet — PERTE REELLE");
    if (presenteApres) await carteApres.screenshot({ path: join(dir, "01-cree.png") }).catch(() => {});

    if (presenteApres) {
      // ---- Estimer les couts ----
      nouveauGeste("S056-fuhrpark-panne-estimer");
      const champKosten = carteApres.locator('input[type="number"]').first();
      await champKosten.fill("180");
      await carteApres.locator('[data-anker="fuhrpark-panne-schaetzen"]').first().click();
      const r2 = await wiederholtPruefen(async () => {
        const t = (await carteApres.innerText()).toLowerCase();
        return { ok: /geschätzt|rechnung anhängen/.test(t) };
      }, { timeoutMs: 8000, taktMs: 300 });
      noter("estimer-couts", r2.ok, r2.ok ? "statut passe a geschaetzt (180 EUR)" : "statut inchange apres estimation");
      await carteApres.screenshot({ path: join(dir, "02-estime.png") }).catch(() => {});

      // Rechargement, relecture froide de l'estimation
      await allerVue(page, "fzereignis");
      const carteR2 = page.locator('[data-anker="fuhrpark-panne-erledigt"]', { hasText: "SIM5-VB" }).first();
      const texteR2 = (await carteR2.innerText().catch(() => "")).toLowerCase();
      noter("estimer-persiste-apres-reload", /geschätzt|rechnung anhängen|180/.test(texteR2), texteR2.slice(0, 200));

      // ---- Envoyer a la direction ----
      nouveauGeste("S056-fuhrpark-panne-direction");
      const btnDirection = carteR2.locator('[data-anker="fuhrpark-panne-leitung"]').first();
      if (await btnDirection.count()) {
        await btnDirection.click();
        const r3 = await wiederholtPruefen(async () => {
          const t = (await carteR2.innerText()).toLowerCase();
          return { ok: /erledigt/.test(t) || !/rechnung an die leitung senden/.test(t) };
        }, { timeoutMs: 8000, taktMs: 300 });
        noter("envoyer-direction", r3.ok, r3.ok ? "statut avance (an_leitung)" : "bouton toujours present apres clic");
      } else {
        noter("envoyer-direction", false, "bouton introuvable sur la carte relue");
      }

      // Rechargement, relecture froide finale
      await allerVue(page, "fzereignis");
      const carteR3 = page.locator('[data-anker="fuhrpark-panne-erledigt"]', { hasText: "SIM5-VB" }).first();
      const texteR3 = (await carteR3.innerText().catch(() => "")).toLowerCase();
      noter("direction-persiste-apres-reload", /erledigt|rechnung ansehen/.test(texteR3), texteR3.slice(0, 200));
      await carteR3.screenshot({ path: join(dir, "03-direction.png") }).catch(() => {});
    }
  } finally {
    writeFileSync(pfadJournal, JSON.stringify({ journal }, null, 2));
    await fermerCompte(c);
    await browser.close();
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
