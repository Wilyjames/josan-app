// ============================================================
//  SIM5 · KORREKTUR-LOHN · ① CONTRE-ÉPREUVE À L'ÉCRAN (24.10.2026)
//
//  Consignes §0 : « écran → écart prouvé → contre-épreuve → … ». S2 a prouvé
//  les deux écarts à l'écran sur le build `index-Cj1OXjO1.js` ; AUCUN des
//  deux n'a encore reçu la contre-épreuve par un agent distinct (son RENDU le
//  dit lui-même, règle §8). Ce script est cette contre-épreuve : la MÊME
//  lecture, par un autre code, par une autre session, sur le compte transféré
//  `p-rolle-lohn` — et rien d'autre.
//
//  LECTURE SEULE, EXPRESSÉMENT : aucun `fill`, aucun `click` sur un champ de
//  saisie. Le seul clic est celui qui DÉPLIE la ligne `± Zusätze` (geste
//  d'affichage offert par l'écran), nécessaire pour voir OÙ vit la surcharge
//  individuelle — c'est le cœur de l'écart ②.
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";
import { resoudreCheminChromium } from "../../scripts/sim5/comptes.mjs";
import { ouvrirCompteS3, STAGING } from "../../scripts/s3/porte-s3.mjs";
import { ankommen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { lireLoehne, juger, attendreLoehne, deplierZusaetze, SOLL } from "./lire-loehne.mjs";

const SORTIE = "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/REMESURE-24-10/KORREKTUR-LOHN";

// `ligne: "S2"` et non « KORREKTUR-LOHN » : la garde de `porte-s3.mjs` ne
// connaît que les cinq lignes de MESURE, et `p-rolle-lohn` y est inscrit sous
// S2. Le compte m'a été TRANSFÉRÉ par la coordination (S2 a terminé et est
// archivée, son RENDU est poussé) ; je nomme donc la liste qui le contient
// sans toucher au fichier d'une autre ligne. Un seul compte est ouvert ici,
// et c'est le mien.
const LIGNE_GARDE = "S2";

const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
const abandonsGarde = [];
try {
  const { page } = await ouvrirCompteS3(browser, "p-rolle-lohn", {
    ligne: LIGNE_GARDE, melde: (n) => abandonsGarde.push({ methode: n.methode, host: n.host, chemin: n.pfad }),
  });
  const arr = await ankommen(page, STAGING, "/loehne", { timeoutMs: 90000 });
  const pose = await attendreLoehne(page);
  const avantDepliage = await lireLoehne(page, { etiquette: "contre-epreuve · avant dépliage des ± Zusätze" });
  const depliage = await deplierZusaetze(page);
  const lu = await lireLoehne(page, { etiquette: "contre-epreuve · ± Zusätze dépliés" });
  const verdict = juger(lu);

  const resultat = {
    schema: "sim5-korrektur-lohn-contre-epreuve-v1", ligne: "KORREKTUR-LOHN", konto: "p-rolle-lohn",
    niveau_preuve: "BROWSER_STAGING", staging: STAGING, t0: new Date().toISOString(),
    ordre: "contre-épreuve indépendante des deux écarts prouvés par S2 (build index-Cj1OXjO1.js) ; aucune écriture",
    arrivee: arr, ecran_pose: pose, depliage_zusaetze: depliage,
    soll_source: "paket/03-FIXTURE-5-MA.json#payment_parameters.function_bonus_sources + employees[].grundlohn_cents/function_bonus_cents",
    soll: SOLL,
    lecture_avant_depliage: avantDepliage,
    lecture: lu, verdict,
    ecart_1_catalogue_100SI: verdict.catalogue["100 SI"],
    ecart_2_elena_150SA: verdict.sujets["Elena Beispiel"],
    abandons_garde_reseau: abandonsGarde,
    mutations_metier_du_run: 0,
  };
  mkdirSync(SORTIE, { recursive: true });
  writeFileSync(`${SORTIE}/01-contre-epreuve.json`, JSON.stringify(resultat, null, 1), "utf8");
  console.log("écrit:", `${SORTIE}/01-contre-epreuve.json`);
  console.log(JSON.stringify({
    build_servi: lu.build_servi, chemin: lu.chemin, ecran_pose: pose.pose,
    verrou_lecture_seule: lu.verrou_lecture_seule, depliage,
    catalogue: verdict.catalogue,
    sujets: Object.fromEntries(Object.entries(verdict.sujets).map(([n, s]) => [n, { verdict: s.verdict, ecarts: s.ecarts, title: s.cellule_title, explicite: s.cellule_valeur_explicite, zusatz_ind: s.zusatz_individuel_lu }])),
  }, null, 1));
} finally {
  await browser.close().catch(() => {});
}
