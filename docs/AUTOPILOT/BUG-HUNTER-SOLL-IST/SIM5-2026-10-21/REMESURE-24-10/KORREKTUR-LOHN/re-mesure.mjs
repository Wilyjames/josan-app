// ============================================================
//  SIM5 · KORREKTUR-LOHN · ③ RE-MESURE À L'ÉCRAN APRÈS LE GESTE (24.10.2026)
//
//  Consignes §0 : « … → correctif → vert → écran à nouveau ». Le geste de
//  `geste-correctif.mjs` a déjà été relu champ par champ par rechargement ;
//  ceci est la re-mesure du RÉSULTAT MÉTIER, sur une session neuve et une
//  page fraîche : les cinq sujets du jeu, leur taux et SA COMPOSITION telle
//  que l'écran la dit, contre le SOLL de la fixture. C'est la mesure que S2
//  avait rendue FAILED sur M02, M04 et M05 — rejouée à l'identique.
//
//  LECTURE SEULE. Le seul clic est le dépliage des « ± Zusätze » (affichage).
// ============================================================
import { writeFileSync, mkdirSync, readFileSync, existsSync } from "node:fs";
import { chromium } from "@playwright/test";
import { resoudreCheminChromium } from "../../scripts/sim5/comptes.mjs";
import { ouvrirCompteS3, STAGING } from "../../scripts/s3/porte-s3.mjs";
import { ankommen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { lireLoehne, juger, attendreLoehne, deplierZusaetze, SOLL } from "./lire-loehne.mjs";

const SORTIE = "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/REMESURE-24-10/KORREKTUR-LOHN";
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
  const depliage = await deplierZusaetze(page);
  const lu = await lireLoehne(page, { etiquette: "re-mesure après le geste correctif" });
  const verdict = juger(lu);

  // L'AVANT vient du fichier de la contre-épreuve, pas d'une recopie à la
  // main : une preuve avant/après qui se recopie finit par mentir.
  const avantF = `${SORTIE}/01-contre-epreuve.json`;
  const avant = existsSync(avantF) ? JSON.parse(readFileSync(avantF, "utf8")) : null;
  const avantVerdict = avant ? avant.verdict : null;
  const tableau = {};
  for (const nom of Object.keys(SOLL.par_sujet)) {
    const a = avantVerdict && avantVerdict.sujets[nom], b = verdict.sujets[nom];
    tableau[nom] = {
      avant: a ? { title: a.cellule_title, verdict: a.verdict, ecarts: a.ecarts } : null,
      apres: { title: b.cellule_title, verdict: b.verdict, ecarts: b.ecarts },
    };
  }
  const catalogueAvantApres = {};
  for (const fn of Object.keys(SOLL.catalogue_global)) {
    catalogueAvantApres[fn] = {
      avant: avantVerdict ? avantVerdict.catalogue[fn] : null, apres: verdict.catalogue[fn],
    };
  }
  const tousPass = Object.values(verdict.sujets).every((s) => s.verdict === "PASS")
    && Object.values(verdict.catalogue).every((c) => c.verdict === "PASS");

  const resultat = {
    schema: "sim5-korrektur-lohn-re-mesure-v1", ligne: "KORREKTUR-LOHN", konto: "p-rolle-lohn",
    niveau_preuve: "BROWSER_STAGING", staging: STAGING, t0: new Date().toISOString(),
    arrivee: arr, ecran_pose: pose, depliage_zusaetze: depliage,
    soll_source: "paket/03-FIXTURE-5-MA.json#payment_parameters.function_bonus_sources", soll: SOLL,
    lecture: lu, verdict,
    avant_apres_catalogue: catalogueAvantApres, avant_apres_sujets: tableau,
    verdict_global: tousPass ? "PASS — les 5 sujets et les 2 colonnes du SOLL sont conformes à l'écran" : "FAILED — il reste un écart",
    abandons_garde_reseau: abandonsGarde,
    ecritures_de_ce_run: 0,
  };
  mkdirSync(SORTIE, { recursive: true });
  writeFileSync(`${SORTIE}/03-re-mesure.json`, JSON.stringify(resultat, null, 1), "utf8");
  console.log("écrit:", `${SORTIE}/03-re-mesure.json`);
  console.log(JSON.stringify({
    build_servi: lu.build_servi, chemin: lu.chemin, verrou_lecture_seule: lu.verrou_lecture_seule,
    catalogue: catalogueAvantApres, sujets: tableau, verdict_global: resultat.verdict_global,
  }, null, 1));
} finally {
  await browser.close().catch(() => {});
}
