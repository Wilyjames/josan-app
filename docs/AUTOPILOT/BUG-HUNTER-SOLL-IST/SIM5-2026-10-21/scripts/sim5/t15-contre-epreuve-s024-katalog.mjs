// ============================================================
//  T15 · CONTRE-ÉPREUVE S024 — le premier passage (t15-chap5-s023-s026.mjs)
//  a vu 4 des 5 prix du Kundenkatalog disparaître après rechargement (seul
//  le code 100 a tenu — 150/200/225/250 vides). Cinq champs remplis en
//  rafale (fill+blur Playwright, quelques centaines de ms d'écart) ont tous
//  écrit sur /rest/v1/app_state en PATCH — un document UNIQUE, pas une ligne
//  par code. Hypothèse : chaque écriture part avec un instantané LOCAL
//  (closure React) pris AVANT que les écritures précédentes n'aient confirmé
//  côté serveur — la dernière réponse à revenir écrase les autres avec un
//  instantané qui ne les connaît pas (ni la frappe rapide d'un clavier, ni
//  l'instrument de mesure n'explique une PERTE de données si l'app attend
//  chaque écriture avant la suivante).
//
//  CETTE CONTRE-ÉPREUVE : même geste, mais une écriture à la fois, chacune
//  ATTENDUE (réponse HTTP reçue) avant de remplir le champ suivant. Si les
//  cinq tiennent après rechargement : la perte initiale vient de la RAFALE
//  (plusieurs PATCH concurrents), pas d'un défaut qui perdrait une saisie
//  isolée — à documenter comme writes concurrents fragiles, pas comme un
//  X-candidat de perte de saisie unitaire.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen, journalEcrituresPoser } from "./aides.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

const KUNDE = "KUNDE-MUSTER";
const KATALOG = { "100": "55", "150": "41", "200": "46", "225": "36", "250": "61" };

async function attendreEtage1(page) {
  return wiederholtPruefen(async () => {
    const n = await page.locator('[data-anker="projekte"]').count().catch(() => 0);
    return { ok: n > 0 };
  }, { timeoutMs: 30000, taktMs: 800 });
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const resultat = { quand: new Date().toISOString() };
  try {
    const hotes = supabaseHosts();
    const c = await ouvrirCompte(browser, "p-rolle-projektmanager", { pfad: "/projekte" });
    const ecritures = [];
    const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
    try {
      await attendreEtage1(c.page);
      const conteneur = c.page.locator('[data-anker="pm-projekt-bearbeiten"]');
      await conteneur.locator("input[placeholder]").first().fill(KUNDE);
      await wiederholtPruefen(async () => {
        const n = await conteneur.locator("table").count().catch(() => 0);
        return { ok: n > 0 };
      }, { timeoutMs: 8000, taktMs: 400 });

      for (const [code, prix] of Object.entries(KATALOG)) {
        const el = c.page.locator(`[data-anker="projekte.preiskatalog.${KUNDE}.${code}"] input`);
        const avant = ecritures.length;
        await el.fill(prix);
        await el.blur();
        // Attendre QUE cette écriture précise soit confirmée (une réponse
        // PATCH /app_state de plus dans le journal) avant le champ suivant.
        await wiederholtPruefen(async () => ({ ok: ecritures.length > avant }), { timeoutMs: 10000, taktMs: 150 });
        // Une petite marge : le PATCH peut être confirmé côté réseau avant
        // que l'état local (React Query) ne soit reposé — une marge courte
        // évite de lire une valeur transitoire au prochain blur.
        await c.page.waitForTimeout(300);
      }
      resultat.capture_avant_reload = join(dossierPreuve("S024-contre-epreuve"), "katalog-sequentiel.png");
      await conteneur.screenshot({ path: resultat.capture_avant_reload }).catch(() => {});

      await c.page.reload({ waitUntil: "domcontentloaded" });
      await attendreEtage1(c.page);
      const conteneur2 = c.page.locator('[data-anker="pm-projekt-bearbeiten"]');
      await conteneur2.locator("input[placeholder]").first().fill(KUNDE);
      await wiederholtPruefen(async () => {
        const n = await conteneur2.locator("table").count().catch(() => 0);
        return { ok: n > 0 };
      }, { timeoutMs: 8000, taktMs: 400 });
      const releve = {};
      for (const code of Object.keys(KATALOG)) {
        const el = c.page.locator(`[data-anker="projekte.preiskatalog.${KUNDE}.${code}"] input`);
        releve[code] = await el.inputValue().catch(() => null);
      }
      resultat.apres_reload = releve;
      resultat.capture_apres_reload = join(dossierPreuve("S024-contre-epreuve"), "katalog-apres-reload.png");
      await conteneur2.screenshot({ path: resultat.capture_apres_reload }).catch(() => {});
      resultat.tous_persistes = Object.entries(KATALOG).every(([c2, v]) => releve[c2] === v);
    } finally {
      off();
      resultat.ecritures_patch_app_state = ecritures.filter((e) => e.methode === "PATCH" && e.chemin === "/rest/v1/app_state").length;
      await fermerCompte(c);
    }
  } finally {
    await browser.close().catch(() => {});
  }
  writeFileSync(join(dossierPreuve("S024-contre-epreuve"), `RESULTAT-${new Date().toISOString().replace(/[:.]/g, "-")}.json`), JSON.stringify(resultat, null, 2) + "\n");
  console.log(JSON.stringify(resultat, null, 2));
}
main();
