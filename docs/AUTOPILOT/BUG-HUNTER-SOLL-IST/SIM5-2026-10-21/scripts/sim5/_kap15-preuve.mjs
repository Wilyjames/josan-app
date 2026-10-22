// Preuve d'ecran pour le chapitre 15 (train Kraftstoff) : confirme l'etat du
// Leitstand Kraftstoff AVANT de jouer S074-S077, lit le build_servi, et pose
// UNE capture restreinte (barre d'onglets seule, aucun nom de personne).
import { chromium } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { navigieren, dossierPreuve } from "./aides.mjs";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  try {
    const c = await ouvrirCompte(browser, "p-rolle-kraftstoff");
    try {
      const nav = await navigieren(c.page, "/fuel");
      await c.page.locator('[data-anker="kraftstoff.leitstand"]').first().waitFor({ state: "visible", timeout: 30000 });
      await c.page.waitForTimeout(1200);
      const buildServi = await c.page.evaluate(() => {
        const s = Array.from(document.querySelectorAll('script[src*="/assets/index-"]'))[0];
        return s ? s.src.split("/").pop() : null;
      }).catch(() => null);
      const texte = await c.page.evaluate(() => document.body.innerText).catch(() => "");
      const lignes = texte.split("\n");
      const noms = ["Muster", "Alice", "Benoît", "Benoit", "Cem", "Daria", "Elena", "Beispiel"];
      const hits = lignes.filter((l) => noms.some((n) => l.includes(n)));
      const tabCountLigne = lignes.find((l) => /ANFRAGEN\s*—\s*FREIGABE/.test(l)) || null;
      const dir = dossierPreuve("S074-S077-bloque");
      // Capture restreinte : la seule barre d'onglets ks-ansicht (libelles, aucun nom).
      const capture = join(dir, "ks-ansicht-onglets.png");
      await c.page.locator(".ks-ansicht").first().screenshot({ path: capture }).catch(() => null);
      const rapport = {
        quand: new Date().toISOString(),
        compte: "p-rolle-kraftstoff",
        ecran: "/fuel (Leitstand, ancre kraftstoff.leitstand)",
        build_servi: buildServi,
        navigation: nav,
        ligne_compteur_anfragen: tabCountLigne,
        recherche_noms_jeu: noms,
        occurrences_noms_jeu_trouvees: hits.length,
        conclusion: hits.length === 0
          ? "Aucune des 5 identites du jeu (Muster/Beispiel) n'apparait dans les Anfragen Kraftstoff actuellement affichees : S073 (creation de la demande par le salarie) n'a pas encore ete joue."
          : `Des occurrences ont ete trouvees : ${hits.join(" | ")}`,
        capture,
      };
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, "rapport.json"), JSON.stringify(rapport, null, 2) + "\n");
      console.log(JSON.stringify(rapport, null, 2));
    } finally {
      await fermerCompte(c);
    }
  } finally {
    await browser.close().catch(() => {});
  }
}
main().catch((e) => { console.error("ECHEC:", e.message); process.exit(1); });
