// ============================================================
//  SIM5 · KORREKTUR-LOHN · ⑧ JE VÉRIFIE MON PROPRE ÉCART DÉCLARÉ
//
//  J'ai promu `ABW-LOHN-MONAT-ZWEI-SCHIRME-OKTOBER-01` au rang de défaut
//  CONFIRMÉ et je l'ai déclaré pour le train. Une chose vue à la passe 13
//  m'oblige à y revenir AVANT que le train agisse dessus : les 16 lignes
//  d'agrégat du Lohn-Monat ne produisent aucune ligne de détail, et le code
//  dit `{offen && A.rows.map(...)}` — une ligne dont `A.rows` est VIDE
//  s'ouvre sans rien montrer.
//
//  D'OÙ UNE EXPLICATION QUE JE N'AVAIS PAS ENVISAGÉE, et qui ferait tomber
//  mon écart : si ces 16 lignes n'ont AUCUN Einsatz — si ce sont des lignes de
//  pure RETENUE (un Vorschuss, une Abzug) sans heure travaillée — alors les
//  deux écrans ne comptent pas la même chose, et aucun ne ment :
//    · l'onglet Lohn-Monat liste qui a une LIGNE DE PAIE, retenues comprises ;
//    · `/monat` liste qui a des HEURES comptées (`wirk.zaehlt`).
//  Zéro homme avec des heures et seize hommes avec une retenue est alors
//  parfaitement cohérent — et c'est exactement l'« écart de périmètre, pas un
//  bug » que `scope_rule` de la fixture prévoit, celui dont j'avais LEVÉ la
//  réserve.
//
//  LA MESURE QUI TRANCHE : les colonnes chiffrées des 16 lignes. Si
//  « Einsätze » vaut 0 partout et que « Brutto € » est nul pendant que
//  « Abzüge » ne l'est pas, mon écart tombe et je le retire. Si au contraire
//  ces lignes portent des Einsätze et du Brutto, alors `/monat` à 0 reste
//  inexplicable et l'écart tient.
//
//  Je mesure AUSSI le chevron : a-t-il basculé ▾→▴ après mon clic ? Cela
//  départage « mon clic n'a rien fait » de « la ligne s'est ouverte sur du
//  vide » — la question laissée ouverte par la passe 13.
//
//  MASQUAGE : je ne lis QUE des nombres et des libellés de colonne. Aucun
//  nom, aucune Baustelle. Les montants sont des chiffres de tiers : je les
//  réduis à ce qui répond à la question — zéro ou non zéro — et je ne garde
//  aucune valeur en euros.
//
//  LECTURE SEULE.
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";
import { resoudreCheminChromium } from "../../scripts/sim5/comptes.mjs";
import { ouvrirCompteS3, STAGING } from "../../scripts/s3/porte-s3.mjs";
import { ankommen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const SORTIE = "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/REMESURE-24-10/KORREKTUR-LOHN";
const LIGNE_GARDE = "S2";

const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
const abandonsGarde = [];
const journalPage = { console_erreurs: [], requetes_echouees: [] };
try {
  const { page } = await ouvrirCompteS3(browser, "p-rolle-lohn", {
    ligne: LIGNE_GARDE, melde: (n) => abandonsGarde.push({ methode: n.methode, host: n.host, chemin: n.pfad }),
  });
  page.on("console", (m) => { if (m.type() === "error") journalPage.console_erreurs.push(m.text().slice(0, 300)); });
  page.on("requestfailed", (r) => journalPage.requetes_echouees.push({ methode: r.method(), url: r.url().split("?")[0], echec: (r.failure() || {}).errorText }));

  const arr = await ankommen(page, STAGING, "/lohnauto", { timeoutMs: 90000 });
  await page.waitForTimeout(10000);
  const build = await page.evaluate(() => { const s = [...document.scripts].map((x) => x.src).find((u) => /index-.*\.js$/.test(u || "")); return s ? s.split("/").pop() : null; });

  // Les 16 lignes, réduites à des booléens « zéro ou non » par colonne.
  const lignes = await page.evaluate(() => {
    const zero = (s) => {
      const t = (s || "").replace(/\s/g, "");
      if (t === "" || t === "–" || t === "-" || t === "—") return "vide";
      return /^0+([.,]0+)?(€|h)?$/.test(t.replace(/[€h]/g, "")) ? "zero" : "non_zero";
    };
    return [...document.querySelectorAll('[data-anker="lohn.monat-zeile"]')].map((tr) => {
      const c = {};
      for (const td of tr.children) { const l = td.getAttribute("data-lbl"); if (l) c[l] = zero(td.textContent); }
      return { ...c, chevron: /▴/.test(tr.textContent || "") ? "ouvert" : (/▾/.test(tr.textContent || "") ? "ferme" : "aucun") };
    });
  });

  // Le chevron bascule-t-il ? On clique la première ligne et on relit SON chevron.
  const avant = lignes[0] && lignes[0].chevron;
  await page.evaluate(() => { const tr = document.querySelector('[data-anker="lohn.monat-zeile"]'); if (tr) tr.setAttribute("data-s15c", "1"); });
  await page.click('[data-s15c="1"]').catch(() => {});
  await page.waitForTimeout(2500);
  const apres = await page.evaluate(() => {
    const tr = document.querySelector('[data-anker="lohn.monat-zeile"]');
    return { chevron: tr ? (/▴/.test(tr.textContent || "") ? "ouvert" : (/▾/.test(tr.textContent || "") ? "ferme" : "aucun")) : null, nb_det: document.querySelectorAll("tr.lm-det").length };
  });

  // L'agrégat des 16 lignes, par colonne.
  const parColonne = {};
  for (const l of lignes) for (const [k, v] of Object.entries(l)) {
    if (k === "chevron") continue;
    const e = parColonne[k] || (parColonne[k] = {});
    e[v] = (e[v] || 0) + 1;
  }

  const eins = parColonne["Einsätze"] || {};
  const brutto = parColonne["Brutto €"] || {};
  const abz = parColonne["Abzüge"] || {};
  const toutesSansEinsatz = (eins.non_zero || 0) === 0;
  const toutesSansBrutto = (brutto.non_zero || 0) === 0;
  const avecAbzuege = (abz.non_zero || 0) > 0;

  const verdict = toutesSansEinsatz && toutesSansBrutto && avecAbzuege
    ? "MON ÉCART TOMBE — JE LE RETIRE. Aucune des 16 lignes ne porte d'Einsatz ni de Brutto, et certaines portent des Abzüge : ce sont des lignes de pure RETENUE, sans heure travaillée. Les deux écrans ne comptent donc pas la même chose — l'onglet Lohn-Monat liste qui a une LIGNE DE PAIE (retenues comprises), /monat liste qui a des HEURES comptées (wirk.zaehlt). « 0 homme avec des heures » et « 16 hommes avec une retenue » sont cohérents. C'est l'écart de PÉRIMÈTRE que scope_rule prévoit, et j'avais levé cette réserve à tort."
    : toutesSansEinsatz
      ? "MON ÉCART EST À RE-QUALIFIER : aucune ligne ne porte d'Einsatz, donc /monat à 0 n'est plus en contradiction avec les 16 lignes — mais le tableau des colonnes ne montre pas la retenue que j'attendais. À relire colonne par colonne avant toute déclaration."
      : "MON ÉCART TIENT : des lignes portent des Einsätze et/ou du Brutto en octobre, alors que /monat rend « MITARBEITER (0) ». La contradiction reste entière.";

  const resultat = {
    schema: "sim5-korrektur-lohn-verifier-ecart-v1", ligne: "KORREKTUR-LOHN", konto: "p-rolle-lohn",
    niveau_preuve: "BROWSER_STAGING", staging: STAGING, t0: new Date().toISOString(), build_servi: build,
    pourquoi: "je vérifie MON écart déclaré (ABW-LOHN-MONAT-ZWEI-SCHIRME-OKTOBER-01) avant que le train agisse dessus : la passe 13 a montré que les lignes d'agrégat ne produisent aucun détail, et `{offen && A.rows.map(...)}` signifie qu'une ligne sans Einsatz s'ouvre sur du vide",
    arrivee: arr,
    chevron_premiere_ligne: { avant, apres: apres.chevron, det_apres: apres.nb_det },
    lecture_par_colonne_des_16_lignes: parColonne,
    verdict,
    masquage: "aucun nom, aucune Baustelle, aucun montant : chaque cellule est réduite à « vide » / « zero » / « non_zero »",
    ecritures_de_donnee_de_ce_run: 0,
    journal_page: journalPage, abandons_garde_reseau: abandonsGarde,
  };
  mkdirSync(SORTIE, { recursive: true });
  writeFileSync(`${SORTIE}/14-verifier-ecart-declare.json`, JSON.stringify(resultat, null, 1), "utf8");
  console.log("écrit:", `${SORTIE}/14-verifier-ecart-declare.json`);
  console.log(JSON.stringify({ build, chevron: resultat.chevron_premiere_ligne, parColonne, verdict }, null, 1));
  console.log("console erreurs:", journalPage.console_erreurs.length, "| requêtes échouées:", journalPage.requetes_echouees.length);
} finally {
  await browser.close().catch(() => {});
}
