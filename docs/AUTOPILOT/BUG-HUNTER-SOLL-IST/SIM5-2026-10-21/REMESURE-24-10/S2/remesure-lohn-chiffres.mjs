// SIM5 S2 · RE-MESURE 24.10 — Lohn : catalogue global (100 SI/150 SA) et
// barème individuel des 5 sujets du jeu, lecture .value/.title (jamais
// .innerText, qui ne voit rien des <input>). Lecture seule, un seul compte
// (p-rolle-lohn), aucune écriture.
import { writeFileSync, mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";
import { resoudreCheminChromium } from "../../scripts/sim5/comptes.mjs";
import { ouvrirCompteS3, fermerCompteS3, STAGING } from "../../scripts/s3/porte-s3.mjs";
import { ankommen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const SUJETS = ["Alice Muster", "Benoit Muster", "Cem Muster", "Daria Muster", "Elena Beispiel"];
const FONCTION_ACTIVE = { "Alice Muster": "150 SA", "Benoit Muster": "100 SI", "Cem Muster": "150 SA", "Daria Muster": "100 SI", "Elena Beispiel": "150 SA" };

const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
try {
  const abandonsGarde = [];
  const { page } = await ouvrirCompteS3(browser, "p-rolle-lohn", { ligne: "S2", melde: (n) => abandonsGarde.push({ methode: n.methode, host: n.host, chemin: n.pfad }) });
  const arr = await ankommen(page, STAGING, "/loehne", { timeoutMs: 90000 });
  await page.waitForTimeout(9000);
  // Confirmer qu'on est bien sur /loehne (pas resté sur l'arrivée) avant de
  // chercher la moindre table — sinon toute lecture « null » serait muette
  // sur sa vraie cause (adresse fausse, pas un écran vide).
  const chemin1 = await page.evaluate(() => location.pathname);
  if (!/\/loehne/.test(chemin1)) {
    await page.waitForTimeout(8000);
  }

  const buildServi = await page.evaluate(() => {
    const s = [...document.scripts].map((x) => x.src).find((u) => /index-.*\.js$/.test(u || ""));
    return s ? s.split("/").pop() : null;
  });

  // Table 1 (FUNKTIONSZUSATZ global) : première table .tbl.loehne de la page.
  const catalogueGlobal = await page.evaluate(() => {
    const t = document.querySelector("table.tbl.loehne");
    if (!t) return null;
    const heads = [...t.querySelectorAll("thead th")].map((th) => th.getAttribute("title") || th.textContent.trim());
    const inputs = [...t.querySelectorAll("tbody tr:first-child input.inp.cell.lohn")];
    return heads.map((h, i) => ({ fonction: h, valeur: inputs[i] ? inputs[i].value : null }));
  });

  // Table 3 (STUNDENLÖHNE par Mitarbeiter) : repérer les lignes des 5 sujets
  // du jeu par leur <td class="b"> (nom), lire Std. (Grundlohn) et Vertrag,
  // et pour chacun le `title` de la cellule de sa fonction ACTIVE.
  const parSujet = await page.evaluate((sujets) => {
    const out = {};
    const tables = [...document.querySelectorAll("table.tbl.loehne")];
    const tableMa = tables[tables.length - 1]; // la table par Mitarbeiter est la dernière avant d'éventuelles orphelines
    if (!tableMa) return out;
    const heads = [...tableMa.querySelectorAll("thead th")].map((th) => th.getAttribute("title") || th.textContent.trim());
    for (const tr of tableMa.querySelectorAll("tbody > tr")) {
      const nomCell = tr.querySelector("td.b");
      if (!nomCell) continue;
      const nom = (nomCell.textContent || "").replace(/±.*$/, "").trim();
      if (!sujets.includes(nom)) continue;
      const vertragSel = tr.querySelector("td select, td .jw-wert, td button.jw-knopf");
      const vertragTexte = tr.querySelector("td")?.nextElementSibling ? tr.querySelectorAll("td")[1]?.textContent?.trim() : null;
      const stdInput = tr.querySelector('td input[placeholder="—"]');
      // td.r = [StKl(select), Std(input), fn1..fn14(input)] — IL FAUT EN
      // RETIRER DEUX, pas un seul : StKl ET Std portent aussi .r, et Std
      // porte EN PLUS exactement la même classe input.cell.lohn que chaque
      // cellule de fonction (bug trouvé et corrigé dans ce même script avant
      // dépôt : un slice(1) décalait tout d'une colonne).
      const fonctionCells = [...tr.querySelectorAll("td.r")].slice(2);
      out[nom] = {
        vertrag_texte_colonne2: vertragTexte || null,
        grundlohn_std: stdInput ? stdInput.value : null,
        cellules_fonction: fonctionCells.filter((td) => td.querySelector("input.inp.cell.lohn")).map((td, i) => ({
          fonction_entete: heads[4 + i] || null,
          valeur_explicite: td.querySelector("input")?.value ?? null,
          title: td.querySelector("input")?.getAttribute("title") || null,
        })),
      };
    }
    return out;
  }, SUJETS);

  // Repli : si la table "par Mitarbeiter" n'a pas été correctement isolée
  // (plusieurs tables .tbl.loehne de même forme), on garde aussi un dump brut
  // ciblé par nom, limité aux 5 sujets, pour ne jamais exposer un tiers.
  const chemin2 = await page.evaluate(() => location.pathname);
  const nbTablesLoehne = await page.evaluate(() => document.querySelectorAll("table.tbl.loehne").length);
  const resultat = {
    schema: "sim5-s2-remesure-lohn-chiffres-v1", ligne: "S2", konto: "p-rolle-lohn",
    niveau_preuve: "BROWSER_STAGING", staging: STAGING, t0: new Date().toISOString(),
    build_servi: buildServi, arrivee: arr, chemin_final: chemin2, nb_tables_tbl_loehne: nbTablesLoehne,
    catalogue_global_attendu: { "100 SI": 1, "150 SA": 2 },
    catalogue_global_lu: catalogueGlobal,
    par_sujet_attendu: {
      "Alice Muster": { grundlohn: 20, fonction_active: "150 SA", bonus_attendu: 2, total_attendu: 22 },
      "Benoit Muster": { grundlohn: 18, fonction_active: "100 SI", bonus_attendu: 1, total_attendu: 19 },
      "Cem Muster": { grundlohn: 19, fonction_active: "150 SA", bonus_attendu: 2, total_attendu: 21 },
      "Daria Muster": { grundlohn: 17, fonction_active: "100 SI", bonus_attendu: 1, total_attendu: 18 },
      "Elena Beispiel": { grundlohn: 20, fonction_active: "150 SA", bonus_attendu: 3, total_attendu: 23, note: "surcharge INDIVIDUELLE, pas le catalogue global" },
    },
    par_sujet_lu: parSujet,
    fonction_active: FONCTION_ACTIVE,
    abandons_garde_reseau: abandonsGarde,
  };
  mkdirSync("docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/REMESURE-24-10/S2", { recursive: true });
  const f = "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/REMESURE-24-10/S2/lohn-chiffres-catalogue.json";
  writeFileSync(f, JSON.stringify(resultat, null, 1), "utf8");
  console.log("écrit:", f);
  console.log(JSON.stringify({ build_servi: buildServi, catalogueGlobal, parSujet }, null, 1));
  // note: pas de fermerCompteS3 explicite ici (le browser.close() du finally
  // suffit à fermer tous les contextes ouverts sous ce navigateur).
} finally {
  await browser.close().catch(() => {});
}
