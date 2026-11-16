// ============================================================
//  SIM5 · KORREKTUR-LOHN · ⑦bis LE DÉPLIAGE, AVEC ASSERTION
//
//  La passe 12 a rendu « 0 ligne de détail » sur 16 lignes d'agrégat. Je ne
//  l'inscris PAS comme un constat : dans cette campagne je me suis déjà
//  trompé trois fois de sélecteur, et « 0 » est exactement la forme qu'un
//  instrument fautif renvoie. Et je n'ai en réalité JAMAIS réussi à déplier
//  une ligne du Lohn-Monat : à la passe 07 mes cinq sujets étaient absents,
//  donc le dépliage n'a jamais été exercé une seule fois.
//
//  Cette passe-ci ne lit rien avant d'avoir PROUVÉ que le dépliage marche :
//  on compte les `tr.lm-det` avant, on clique, on recompte, et on exige une
//  augmentation. Si elle ne vient pas, on essaie les autres cibles plausibles
//  (la cellule du nom, le chevron) et on rapporte CE QUI A MARCHÉ. Un verdict
//  sur la ligne ③ ne sort d'ici que si une ligne de détail a été lue pour de
//  vrai.
//
//  MASQUAGE identique : aucun nom, aucune Baustelle, aucun euro individuel —
//  seulement des libellés de Wirkung, des comptes, et pour les Zuschläge un
//  booléen vide/non-vide.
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

  const compterDet = () => page.evaluate(() => document.querySelectorAll("tr.lm-det").length);
  const etat0 = await page.evaluate(() => ({
    nb_agregat: document.querySelectorAll('[data-anker="lohn.monat-zeile"]').length,
    nb_det: document.querySelectorAll("tr.lm-det").length,
    // Le chevron ▾/▴ est le témoin du pliage : s'il n'est sur aucune ligne,
    // c'est que ces lignes ne se déplient pas du tout.
    chevrons: document.body.innerText.match(/[▾▴]/g) ? document.body.innerText.match(/[▾▴]/g).length : 0,
    classes_premiere_ligne: (() => { const tr = document.querySelector('[data-anker="lohn.monat-zeile"]'); return tr ? tr.className : null; })(),
    cellules_premiere_ligne: (() => { const tr = document.querySelector('[data-anker="lohn.monat-zeile"]'); return tr ? [...tr.children].map((td) => td.getAttribute("data-lbl") || td.className || "?") : null; })(),
  }));

  /** Trois cibles de clic plausibles, essayées dans l'ordre, chacune VALIDÉE
   *  par une augmentation du nombre de `tr.lm-det`. */
  const essais = [];
  let methodeQuiMarche = null;
  for (const cible of ["la rangée entière", "la cellule du nom (td.b)", "le chevron en fin de rangée"]) {
    const avant = await compterDet();
    const pose = await page.evaluate((c) => {
      document.querySelectorAll("[data-s15c]").forEach((e) => e.removeAttribute("data-s15c"));
      const tr = document.querySelector('[data-anker="lohn.monat-zeile"]');
      if (!tr) return false;
      let el = tr;
      if (c === "la cellule du nom (td.b)") el = tr.querySelector("td.b") || tr;
      if (c === "le chevron en fin de rangée") el = tr.children[tr.children.length - 1] || tr;
      el.setAttribute("data-s15c", "1"); return true;
    }, cible);
    if (!pose) { essais.push({ cible, ok: false, grund: "aucune ligne d'agrégat" }); break; }
    await page.click('[data-s15c="1"]').catch(() => {});
    await page.waitForTimeout(2200);
    const apres = await compterDet();
    essais.push({ cible, det_avant: avant, det_apres: apres, ok: apres > avant });
    if (apres > avant) { methodeQuiMarche = cible; break; }
  }

  // Si une méthode marche, on déplie TOUT avec elle, puis on agrège.
  let agregat = null;
  if (methodeQuiMarche) {
    const n = etat0.nb_agregat;
    for (let i = 0; i < n; i++) {
      await page.evaluate(({ k, c }) => {
        document.querySelectorAll("[data-s15c]").forEach((e) => e.removeAttribute("data-s15c"));
        const tr = document.querySelectorAll('[data-anker="lohn.monat-zeile"]')[k];
        if (!tr || /▴/.test(tr.textContent || "")) return;
        let el = tr;
        if (c === "la cellule du nom (td.b)") el = tr.querySelector("td.b") || tr;
        if (c === "le chevron en fin de rangée") el = tr.children[tr.children.length - 1] || tr;
        el.setAttribute("data-s15c", "1");
      }, { k: i, c: methodeQuiMarche });
      if (await page.locator('[data-s15c="1"]').count()) { await page.click('[data-s15c="1"]').catch(() => {}); await page.waitForTimeout(700); }
    }
    await page.waitForTimeout(3000);
    agregat = await page.evaluate(() => {
      const det = [...document.querySelectorAll("tr.lm-det")];
      const parLibelle = {}; let sansLibelle = 0, total = 0;
      const exemplesDeForme = [];
      for (const tr of det) {
        const cells = {};
        for (const td of tr.children) { const l = td.getAttribute("data-lbl"); if (l) cells[l] = (td.textContent || "").trim().replace(/\s+/g, " "); }
        const kDatum = Object.keys(cells).find((k) => /Datum/.test(k));
        if (!kDatum) continue;
        total++;
        const seg = cells[kDatum].split("·").map((x) => x.trim());
        const lib = seg.length >= 3 ? seg.slice(2).join(" · ") : "";
        const kZus = Object.keys(cells).find((k) => /Zuschl/.test(k));
        const zusVide = kZus ? (cells[kZus] === "–" || cells[kZus] === "-" || cells[kZus] === "") : null;
        // Un seul exemple de FORME (les clés, pas les valeurs) pour prouver
        // que la lecture par data-lbl a bien attrapé les bonnes colonnes.
        if (exemplesDeForme.length === 0) exemplesDeForme.push(Object.keys(cells));
        if (!lib) { sansLibelle++; continue; }
        const e = parLibelle[lib] || (parLibelle[lib] = { lignes: 0, zuschlaege_vides: 0, zuschlaege_non_vides: 0 });
        e.lignes++;
        if (zusVide === true) e.zuschlaege_vides++; else if (zusVide === false) e.zuschlaege_non_vides++;
      }
      return { nb_lignes_de_detail: total, lignes_sans_libelle_de_wirkung: sansLibelle, par_libelle: parLibelle, colonnes_vues: exemplesDeForme[0] || null };
    });
  }

  const ab = agregat && Object.entries(agregat.par_libelle).find(([k]) => /Ausfall/i.test(k) && /bezahlt/i.test(k) && !/unbezahlt/i.test(k));
  const verdict = !methodeQuiMarche
    ? "INCONCLUANT — aucune des trois cibles de clic n'a fait apparaître une ligne de détail. Je ne conclus RIEN sur la ligne ③ : c'est mon instrument qui n'a pas su déplier, ou ces lignes ne se déplient pas, et je n'ai pas de quoi départager. À reprendre avec le gabarit réel sous les yeux."
    : !ab
      ? `MESURÉ, ET AUCUNE INSTANCE : ${agregat.nb_lignes_de_detail} lignes de détail lues (dépliage validé par « ${methodeQuiMarche} »), aucune ne porte un libellé « Ausfall · bezahlt ». La branche n'a donc pas d'instance en octobre — c'est un BLANC, pas une conformité, et il se ferme par un semis, hors de mon compte.`
      : (ab[1].zuschlaege_non_vides === 0
        ? `CONFORME À LA DÉCISION — les ${ab[1].lignes} ligne(s) « ${ab[0]} » ont TOUTES une colonne Zuschläge vide.`
        : `ÉCART — ${ab[1].zuschlaege_non_vides} ligne(s) « ${ab[0]} » portent des Zuschläge, alors que la décision du 25.10 dit « SANS Zuschläge ».`);

  const resultat = {
    schema: "sim5-korrektur-lohn-ligne3-reelle-v2", ligne: "KORREKTUR-LOHN", konto: "p-rolle-lohn",
    niveau_preuve: "BROWSER_STAGING", staging: STAGING, t0: new Date().toISOString(), build_servi: build,
    pourquoi_cette_passe: "la passe 12 a rendu « 0 ligne de détail » sur 16 lignes d'agrégat ; je ne l'inscris pas comme un constat sans avoir PROUVÉ que le dépliage fonctionne — trois erreurs de sélecteur dans cette campagne, et « 0 » est la forme qu'un instrument fautif renvoie",
    arrivee: arr, etat_initial: etat0, essais_de_depliage: essais, methode_de_depliage_qui_marche: methodeQuiMarche,
    agregat_des_lignes_de_detail: agregat,
    verdict_zuschlaege_ausfall_bezahlt: verdict,
    ecritures_de_donnee_de_ce_run: 0,
    journal_page: journalPage, abandons_garde_reseau: abandonsGarde,
  };
  mkdirSync(SORTIE, { recursive: true });
  writeFileSync(`${SORTIE}/13-ligne3-depliage-assertion.json`, JSON.stringify(resultat, null, 1), "utf8");
  console.log("écrit:", `${SORTIE}/13-ligne3-depliage-assertion.json`);
  console.log(JSON.stringify({ build, etat0, essais, methodeQuiMarche, agregat, verdict }, null, 1));
  console.log("console erreurs:", journalPage.console_erreurs.length, "| requêtes échouées:", journalPage.requetes_echouees.length);
} finally {
  await browser.close().catch(() => {});
}
