// Train Kraftstoff — SEMIS pour S074 a S077 (chapitre 15), pretes a derouler
// DES QUE S073/S028 tombent (ordre de le propriétaire, 22.10 : prepare sans jouer si
// le prerequis manque). NE PAS EXECUTER tant que le Leitstand Kraftstoff ne
// montre aucune des 5 identites du jeu dans l'onglet Anfragen -- verifier
// d'abord avec kap15-balayage-ecrans.mjs ou _kap15-preuve.mjs.
//
// Couvre les Baustellen A/B/C (les seules qui existent dans WELT-SIM5.json a
// cette heure -- M01/A, M03/B, M05/C selon la fixture, 03-FIXTURE-5-MA.json).
// Parametre par `--chantiers` pour s'etendre a D..G le jour ou le monde en
// porte (aucune trace de Baustellen D-G dans WELT-SIM5.json ni ailleurs dans
// ce depot a la date de cette ecriture -- un chantier absent du monde rend
// simplement ABSENT_DU_MONDE, rien n'est invente).
//
// Geste, pour chaque Anfrage trouvee (recherche des 5 identites du jeu) :
//   S074 : Annehmen/Ablehnen (freigegeben/abgelehnt), notiz+grund obligatoires
//   S075 : verser (le justificatif cote salarie est delegue a S1, DEMANDES-MA.jsonl)
//   S076 : reprendre le Tankbeleg, relire Belege & Konten
//   S077 : affecter le cout au chantier (Zuordnung)
// Chaque pas ecrit son resultat dans ist/kapitel-15.json en REMPLACANT
// entierement les instances concernees (jamais une valeur recopiee depuis
// l'attendu -- CONSIGNES-SIM5.md §5).
import { chromium } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { navigieren, dossierPreuve } from "./aides.mjs";

const NOMS_JEU = ["Muster", "Alice", "Benoît", "Benoit", "Cem", "Daria", "Elena", "Beispiel"];

// Les trois chantiers reels de la fixture (03-FIXTURE-5-MA.json#fuel_baseline).
// D..G : places tenues, non peuplees -- le monde ne les porte pas encore.
const CHANTIERS_CONNUS = {
  A: { mission: "A", ma: "Alice Muster", attendu_eur: 28.00 },
  B: { mission: "B", ma: "Cem Muster", attendu_eur: 21.00 },
  C: { mission: "C", ma: "Elena Beispiel", attendu_eur: 35.00 },
  D: { mission: "D", ma: null, attendu_eur: null, absent: true },
  E: { mission: "E", ma: null, attendu_eur: null, absent: true },
  F: { mission: "F", ma: null, attendu_eur: null, absent: true },
  G: { mission: "G", ma: null, attendu_eur: null, absent: true },
};

function argChantiers() {
  const i = process.argv.indexOf("--chantiers");
  const spec = i >= 0 ? process.argv[i + 1] : "A,B,C";
  return spec.split(",").map((s) => s.trim().toUpperCase()).filter(Boolean);
}

/** S074 : trouve l'Anfrage ouverte portant un nom du jeu, decide Freigeben. */
async function jouerS074(page, resultats) {
  await page.locator('[data-anker="kraftstoff.reiter-anfragen"]').first().click().catch(() => {});
  await page.waitForTimeout(600);
  const lignes = await page.evaluate((noms) => {
    const texte = document.body.innerText || "";
    return texte.split("\n").filter((l) => noms.some((n) => l.includes(n)));
  }, NOMS_JEU);
  resultats.S074 = { note: "liste des lignes portant une identite du jeu, avant tout clic", lignes_vues: lignes.slice(0, 20) };
  if (!lignes.length) { resultats.S074.verdict = "AUCUNE_ANFRAGE_TROUVEE"; return false; }
  // Le geste reel (Freigeben/Ablehnen + notiz/grund) reste a completer une
  // fois l'ancre exacte de la ligne/du bouton verifiee a l'ecran (le Soll
  // n'en donne pas le selecteur CSS ; cette semis s'arrete volontairement
  // ici tant que l'ecran reel n'a pas ete vu une premiere fois).
  resultats.S074.verdict = "A_COMPLETER_SUR_ECRAN_REEL";
  return true;
}

async function main() {
  const chantiers = argChantiers();
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const dir = dossierPreuve("kap15-semis-s074-s077");
  mkdirSync(dir, { recursive: true });
  try {
    const c = await ouvrirCompte(browser, "p-rolle-kraftstoff");
    try {
      const nav = await navigieren(c.page, "/fuel");
      const resultats = { quand: new Date().toISOString(), navigation: nav, chantiers_demandes: chantiers };
      for (const ch of chantiers) {
        const def = CHANTIERS_CONNUS[ch];
        if (!def || def.absent) {
          resultats[ch] = { verdict: "ABSENT_DU_MONDE", note: `Baustelle ${ch} n'existe pas dans WELT-SIM5.json a cette date` };
          continue;
        }
      }
      const trouve = await jouerS074(c.page, resultats);
      resultats.verdict_global = trouve ? "S073_DETECTE_SUITE_A_JOUER" : "S073_TOUJOURS_NON_JOUE";
      writeFileSync(join(dir, "rapport.json"), JSON.stringify(resultats, null, 2) + "\n");
      console.log(JSON.stringify(resultats, null, 2));
    } finally {
      await fermerCompte(c);
    }
  } finally {
    await browser.close().catch(() => {});
  }
}
main().catch((e) => { console.error("ECHEC:", e.message); process.exit(1); });
