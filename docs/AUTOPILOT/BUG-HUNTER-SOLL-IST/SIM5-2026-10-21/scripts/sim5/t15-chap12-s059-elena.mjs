// ============================================================
//  T15 · CHAPITRE 12 · S059 — dernière reprise, Elena (M05) seule.
//  Session FRAÎCHE (nouvel onglet, pas de session navigateur réutilisée
//  depuis les essais précédents) pour écarter un état accumulé côté
//  page comme cause du blocage répété sur le bouton Speichern.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen } from "./aides.mjs";

const NOM_LOGEMENT = "T15 SIM5 25.10 — Logement d'exercice";
const VON = "2026-11-01", BIS = "2026-11-15";

function toastTexte(page) { return page.locator('[data-testid="toast"]').first().innerText().catch(() => null); }
async function toastChange(page, avant, { timeoutMs = 12000, taktMs = 500 } = {}) {
  const r = await wiederholtPruefen(async () => {
    const t = await toastTexte(page);
    return { ok: t != null && t !== avant, valeur: t };
  }, { timeoutMs, taktMs });
  return r.valeur;
}
async function attendrePageChargee(page) {
  await wiederholtPruefen(async () => {
    const t = await page.locator("body").innerText().catch(() => "");
    return { ok: !/wird geladen/i.test(t) };
  }, { timeoutMs: 30000, taktMs: 800 });
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const resultat = { quand: new Date().toISOString(), von: VON, bis: BIS };
  const c = await ouvrirCompte(browser, "p-rolle-unterkunft", { pfad: "/unterkunft" });
  try {
    await attendrePageChargee(c.page);
    await c.page.waitForTimeout(4000);
    await c.page.locator('[data-anker="unterkunft.seg-haeuser"]').click();
    await c.page.locator('[data-anker="unterkunft.haeuser"]').first().waitFor({ state: "attached", timeout: 15000 });
    const carte = c.page.locator('[data-anker="unterkunft.haeuser.karte"]', { hasText: NOM_LOGEMENT }).first();
    await carte.waitFor({ state: "attached", timeout: 15000 });
    await carte.scrollIntoViewIfNeeded();

    const dejaLa = await carte.locator("td", { hasText: "Elena Beispiel" }).count().then((n) => n > 0);
    resultat.deja_present_avant = dejaLa;
    if (!dejaLa) {
      const boutonOuvrir = carte.locator('[data-anker="unterkunft.haeuser.karte.einquartieren"]');
      await boutonOuvrir.scrollIntoViewIfNeeded();
      await boutonOuvrir.click();
      await c.page.waitForTimeout(1000);
      const champNom = carte.locator('.fgrid input[list="uk-manames"]');
      await champNom.waitFor({ state: "visible", timeout: 10000 });
      resultat.formulaire_ouvert = true;
      await champNom.fill("Elena Beispiel");
      const biogrid = carte.locator(".fgrid").filter({ hasText: "Bett (optional)" });
      const champsDateBeleg = biogrid.locator('input[type="date"]');
      resultat.nb_champs_date = await champsDateBeleg.count();
      await champsDateBeleg.nth(0).fill(VON);
      await c.page.waitForTimeout(300);
      await champsDateBeleg.nth(1).fill(BIS);
      await c.page.waitForTimeout(800);
      const bouton = carte.locator('[data-anker="unterkunft.haeuser.belegen.speichern"]');
      resultat.bouton_present_dans_dom = await bouton.count();
      await bouton.scrollIntoViewIfNeeded();
      const avant = await toastTexte(c.page);
      await bouton.click({ timeout: 15000 });
      resultat.toast = await toastChange(c.page, avant);
      await c.page.waitForTimeout(1200);
    }
    resultat.ligne_presente_apres = await carte.locator("td", { hasText: "Elena Beispiel" }).count().then((n) => n > 0);
  } catch (e) { resultat.erreur = e.message; }
  finally { await fermerCompte(c); await browser.close().catch(() => {}); }

  const dirJ = dossierPreuve("chap12-journal");
  const pfad = join(dirJ, `S059-elena-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(resultat, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(resultat, null, 2));
}
main().catch((e) => { console.error("t15-chap12-s059-elena : ECHEC FATAL", e); process.exit(2); });
