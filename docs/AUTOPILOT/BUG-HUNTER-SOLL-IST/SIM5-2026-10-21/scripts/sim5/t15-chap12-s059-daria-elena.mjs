// ============================================================
//  T15 · CHAPITRE 12 · S059 — reprise ciblée pour Daria (M04) et Elena
//  (M05) seules : les trois premières (Alice, Benoit, Cem) ont réussi
//  dans la passe précédente ; Daria (toast null, aucune ligne confirmée)
//  et Elena (timeout sur le bouton Speichern) restent incertaines — très
//  probablement un ralentissement du rendu à mesure que la liste des
//  occupations s'allonge (le même « lag » React déjà vu au chapitre 11),
//  pas un défaut de l'appli. Attentes généreuses, une personne à la
//  fois, avant de conclure.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen } from "./aides.mjs";

const NOM_LOGEMENT = "T15 SIM5 25.10 — Logement d'exercice";
const MA = [
  { compte: "p-sim5-m04", nom: "Daria Muster" },
  { compte: "p-sim5-m05", nom: "Elena Beispiel" },
];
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
  const resultat = { quand: new Date().toISOString(), von: VON, bis: BIS, einquartierements: [] };

  const c = await ouvrirCompte(browser, "p-rolle-unterkunft", { pfad: "/unterkunft" });
  try {
    await attendrePageChargee(c.page);
    await c.page.waitForTimeout(4000);
    await c.page.locator('[data-anker="unterkunft.seg-haeuser"]').click();
    await c.page.locator('[data-anker="unterkunft.haeuser"]').first().waitFor({ state: "attached", timeout: 15000 });
    const carte = c.page.locator('[data-anker="unterkunft.haeuser.karte"]', { hasText: NOM_LOGEMENT }).first();
    await carte.waitFor({ state: "attached", timeout: 15000 });

    for (const m of MA) {
      try {
        // Nom déjà présent ? (rejeu accidentel d'un geste déjà réussi)
        const dejaLa = await carte.locator("td", { hasText: m.nom }).count().then((n) => n > 0);
        if (dejaLa) { resultat.einquartierements.push({ compte: m.compte, nom: m.nom, deja_present: true }); continue; }

        await carte.locator('[data-anker="unterkunft.haeuser.karte.einquartieren"]').click();
        await c.page.waitForTimeout(600);
        const champNom = carte.locator('.fgrid input[list="uk-manames"]');
        await champNom.waitFor({ state: "visible", timeout: 10000 });
        await champNom.fill(m.nom);
        const biogrid = carte.locator(".fgrid").filter({ hasText: "Bett (optional)" });
        const champsDateBeleg = biogrid.locator('input[type="date"]');
        await champsDateBeleg.nth(0).fill(VON);
        await c.page.waitForTimeout(200);
        await champsDateBeleg.nth(1).fill(BIS);
        await c.page.waitForTimeout(500);
        const avant = await toastTexte(c.page);
        const bouton = carte.locator('[data-anker="unterkunft.haeuser.belegen.speichern"]');
        await bouton.waitFor({ state: "visible", timeout: 10000 });
        await bouton.click();
        const toastRes = await toastChange(c.page, avant);
        await c.page.waitForTimeout(1000);
        const dejaLaApres = await carte.locator("td", { hasText: m.nom }).count().then((n) => n > 0);
        resultat.einquartierements.push({ compte: m.compte, nom: m.nom, toast: toastRes, ligne_presente_apres: dejaLaApres });
      } catch (e) {
        resultat.einquartierements.push({ compte: m.compte, nom: m.nom, erreur: e.message });
      }
    }
    resultat.carte_texte_final = await carte.innerText().catch(() => null);
  } catch (e) { resultat.erreur = e.message; }
  finally { await fermerCompte(c); await browser.close().catch(() => {}); }

  const dirJ = dossierPreuve("chap12-journal");
  const pfad = join(dirJ, `S059-daria-elena-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(resultat, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(resultat, null, 2));
}
main().catch((e) => { console.error("t15-chap12-s059-daria-elena : ECHEC FATAL", e); process.exit(2); });
