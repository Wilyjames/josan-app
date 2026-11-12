// ============================================================
//  SIM5 · KORREKTUR-LOHN · BLOC 1 — LE SEMIS QU'ON M'AVAIT LAISSÉ
//
//  Découverte du 25.10 en préparant la pose de S028 : S1-bureau a semé le
//  22.10, SUR MA DEMANDE INDIRECTE, deux absences approuvées et persistées, et
//  m'a laissé la liste de ce que « le train Lohn » doit vérifier — avec cette
//  note : « Vérifier au prochain passage si le train Lohn a consommé
//  ist/semis-absences.json ». Personne ne l'a fait. C'est moi, le train Lohn.
//  Source : origin/sim5-remesure-s1, ist/semis-absences.json.
//
//  LES DEUX SEMIS, APPROUVÉS (GENEHMIGT) ET RELUS APRÈS RECHARGEMENT :
//   · INC-B-LEAVE — Cem Muster (M03), **Urlaub**, 2026-11-10
//   · INC-B-SICK  — Daria Muster (M04), **Krankmeldung**, 2026-11-11
//
//  C'est la **ligne ⑧ (Urlaub)** du Grand scénario n°15, déjà en terre — et
//  elle ne demande NI S028 NI aucun compte qui ne soit le mien. Le reste du
//  scénario attend la planification ; celle-ci est mesurable tout de suite.
//
//  CE QUE LE SEMEUR ME DEMANDE DE VÉRIFIER, mot pour mot :
//   M03 · ① le 2026-11-10 n'apparaît PAS en heures travaillées ; ② le solde
//   Urlaubskonto affiche un jour de moins (Genommen) ; ③ aucune ligne de Lohn
//   ne porte de montant NÉGATIF ce jour-là (un congé retire des jours de
//   droit, pas de l'argent).
//   M04 · ① le 2026-11-11 n'apparaît PAS en heures travaillées normales ;
//   ② aucun montant n'est ajouté à BASE ; ③ si la Lohnfortzahlung est
//   modélisée, elle doit apparaître pour M04 ce jour-là.
//
//  LE MOIS. Les semis sont en NOVEMBRE ; l'écran s'ouvre sur octobre. La barre
//  des mois du Lohn offre TOUJOURS le mois suivant (décision 43,
//  LohnBereich.jsx:327-352), donc novembre est joignable. Je ne devine pas son
//  gabarit : je relève d'abord la barre telle qu'elle est, je clique, et
//  j'EXIGE que le mois affiché ait changé avant de lire un seul chiffre —
//  c'est la leçon de mes quatre erreurs de sélecteur de cette campagne.
//
//  LECTURE SEULE. Changer de mois, changer d'onglet, déplier une ligne.
//  Masquage : seuls mes cinq sujets sont nommés ; des autres, un compte.
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";
import { resoudreCheminChromium } from "../../scripts/sim5/comptes.mjs";
import { ouvrirCompteS3, STAGING } from "../../scripts/s3/porte-s3.mjs";
import { ankommen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { SUJETS } from "./lire-loehne.mjs";

const SORTIE = "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/REMESURE-24-10/KORREKTUR-LOHN";
const LIGNE_GARDE = "S2";
const CIBLES = ["Cem Muster", "Daria Muster"];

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

  /** Le mois que l'écran annonce, lu dans les titres de section. */
  const moisAffiche = () => page.evaluate(() => {
    const sec = [...document.querySelectorAll(".sec-t")].map((e) => e.textContent.trim());
    return {
      pruefassistent: sec.find((x) => /PRÜFASSISTENT/.test(x)) || null,
      abschluss: sec.find((x) => /MONATSABSCHLUSS/.test(x)) || null,
      toutes: sec.slice(0, 6),
    };
  });

  // ① La barre des mois, relevée AVANT d'y toucher — je ne devine pas son gabarit.
  const barre = await page.evaluate(() => {
    const cands = [...document.querySelectorAll("button, a, [role=button], select, input")];
    return cands.map((e, i) => ({
      i, tag: e.tagName.toLowerCase(), type: e.getAttribute("type"),
      texte: (e.textContent || "").trim().slice(0, 40), valeur: e.value !== undefined ? String(e.value).slice(0, 20) : null,
      titre: e.getAttribute("title"), aria: e.getAttribute("aria-label"), desactive: !!e.disabled,
      classe: (e.className || "").toString().slice(0, 60),
    })).filter((x) => /[‹›◀▶<>]/.test(x.texte) || /20\d\d-\d\d/.test(x.texte + " " + (x.valeur || "") + " " + (x.titre || "") + " " + (x.aria || "")) || /Monat|Nov|Okt/i.test(x.texte + " " + (x.titre || "") + " " + (x.aria || "")));
  });

  const avantMois = await moisAffiche();

  // ② Aller en novembre, et EXIGER que le mois ait changé.
  const nav = [];
  let enNovembre = /November 2026|2026-11/.test(JSON.stringify(avantMois));
  for (let essai = 0; essai < 3 && !enNovembre; essai++) {
    const clic = await page.evaluate(() => {
      document.querySelectorAll("[data-b1]").forEach((e) => e.removeAttribute("data-b1"));
      const c = [...document.querySelectorAll("button, a, [role=button]")]
        .find((e) => !e.disabled && /^[›▶>]$/.test((e.textContent || "").trim()));
      if (!c) return { ok: false, grund: "aucune flèche « › » active trouvée" };
      c.setAttribute("data-b1", "1");
      return { ok: true, titre: c.getAttribute("title"), aria: c.getAttribute("aria-label") };
    });
    if (!clic.ok) { nav.push({ essai: essai + 1, ...clic }); break; }
    await page.click('[data-b1="1"]').catch(() => {});
    await page.waitForTimeout(5000);
    const apres = await moisAffiche();
    enNovembre = /November 2026|2026-11/.test(JSON.stringify(apres));
    nav.push({ essai: essai + 1, fleche: clic, mois_apres: apres, en_novembre: enNovembre });
  }

  // ③ Les deux sujets du semis, en novembre, dépliés avec assertion.
  const parSujet = {};
  if (enNovembre) {
    for (const nom of CIBLES) {
      const sel = "div.plan-toolbar input.inp.search";
      if (await page.locator(sel).count()) { await page.fill(sel, nom); await page.waitForTimeout(3500); }
      const vise = await page.evaluate((n) => {
        document.querySelectorAll("[data-b1r]").forEach((e) => e.removeAttribute("data-b1r"));
        const tr = [...document.querySelectorAll('[data-anker="lohn.monat-zeile"]')].find((x) => (x.textContent || "").includes(n));
        if (!tr) return { ok: false, grund: `aucune ligne « ${n} » en novembre` };
        tr.setAttribute("data-b1r", "1");
        const agr = {};
        for (const td of tr.children) { const l = td.getAttribute("data-lbl"); if (l) agr[l] = (td.textContent || "").trim().replace(/\s+/g, " ").slice(0, 120); }
        return { ok: true, agregat: agr, chevron_avant: /▴/.test(tr.textContent || "") ? "ouvert" : "ferme", det_avant: document.querySelectorAll("tr.lm-det").length };
      }, nom);
      if (!vise.ok) { parSujet[nom] = vise; continue; }
      if (vise.chevron_avant === "ferme") { await page.click('[data-b1r="1"]').catch(() => {}); await page.waitForTimeout(2500); }
      parSujet[nom] = await page.evaluate((n) => {
        const tr = document.querySelector('[data-b1r="1"]');
        if (!tr) return { ok: false, grund: "ligne perdue après le clic" };
        const agr = {};
        for (const td of tr.children) { const l = td.getAttribute("data-lbl"); if (l) agr[l] = (td.textContent || "").trim().replace(/\s+/g, " ").slice(0, 120); }
        const det = []; let cur = tr.nextElementSibling;
        while (cur && cur.classList.contains("lm-det")) {
          const l = {};
          for (const td of cur.children) { const k = td.getAttribute("data-lbl"); if (k) l[k] = (td.textContent || "").trim().replace(/\s+/g, " ").slice(0, 200); }
          if (Object.keys(l).length) det.push(l);
          cur = cur.nextElementSibling;
        }
        return { ok: true, agregat: agr, chevron_apres: /▴/.test(tr.textContent || "") ? "ouvert" : "ferme", lignes_de_detail: det, nb_detail: det.length };
      }, nom);
    }
    await page.fill("div.plan-toolbar input.inp.search", "").catch(() => {});
  }

  // ④ L'onglet Nachweis en novembre : c'est là que les CATÉGORIES (Urlaub,
  //    Krank, UP, Büro) se lisent par homme — le Stundenzettel.
  let nachweis = null;
  if (enNovembre) {
    const ok = await page.evaluate(() => { const b = [...document.querySelectorAll("div.seg2 button")].find((x) => x.textContent.trim() === "Nachweis"); if (!b) return false; b.click(); return true; });
    if (ok) {
      await page.waitForTimeout(6000);
      nachweis = await page.evaluate((sujets) => {
        const txt = document.body.innerText || "";
        return {
          sections: [...document.querySelectorAll(".sec-t")].map((e) => e.textContent.trim()).slice(0, 6),
          mes_sujets_cites: sujets.filter((s) => txt.includes(s)),
          // Le vocabulaire des catégories, pour savoir si l'Urlaub est nommé.
          categories_citees: ["Urlaub", "Krank", "UP", "Feiertag", "Büro", "Lohnfortzahlung", "AZK"].filter((c) => txt.includes(c)),
          nb_lignes: document.querySelectorAll("tbody tr").length,
        };
      }, SUJETS);
    }
  }

  const resultat = {
    schema: "sim5-korrektur-lohn-bloc1-semis-absences-v1", ligne: "KORREKTUR-LOHN", konto: "p-rolle-lohn",
    niveau_preuve: "BROWSER_STAGING", staging: STAGING, t0: new Date().toISOString(), build_servi: build,
    ordre: "le propriétaire, 25.10 : « u peux semer ds le staging pour faire tes test » + « u as ma signature ». Bloc 1 = le semis DÉJÀ EN TERRE, qui ne demande aucun compte d'une autre ligne",
    source_du_semis: "origin/sim5-remesure-s1 — docs/.../ist/semis-absences.json (S1-bureau, 22.10), explicitement laissé « à vérifier par le train Lohn » et jamais consommé",
    semis_a_verifier: {
      "INC-B-LEAVE": { sujet: "Cem Muster (M03)", type: "Urlaub", jour: "2026-11-10", attendus: ["le jour n'apparaît PAS en heures travaillées", "le solde Urlaubskonto affiche un jour de moins (Genommen)", "aucune ligne de Lohn négative ce jour-là"] },
      "INC-B-SICK": { sujet: "Daria Muster (M04)", type: "Krankmeldung", jour: "2026-11-11", attendus: ["le jour n'apparaît PAS en heures travaillées normales", "aucun montant ajouté à BASE", "si la Lohnfortzahlung est modélisée, elle apparaît pour M04 ce jour-là"] },
    },
    arrivee: arr, barre_des_mois_relevee: barre, mois_a_l_arrivee: avantMois,
    navigation_vers_novembre: nav, en_novembre: enNovembre,
    par_sujet_novembre: parSujet, onglet_nachweis_novembre: nachweis,
    ecritures_de_donnee_de_ce_run: 0,
    journal_page: journalPage, abandons_garde_reseau: abandonsGarde,
  };
  mkdirSync(SORTIE, { recursive: true });
  writeFileSync(`${SORTIE}/15-bloc1-semis-absences.json`, JSON.stringify(resultat, null, 1), "utf8");
  console.log("écrit:", `${SORTIE}/15-bloc1-semis-absences.json`);
  console.log(JSON.stringify({ build, mois_arrivee: avantMois, barre: barre.slice(0, 10), nav, enNovembre, parSujet, nachweis }, null, 1));
  console.log("console erreurs:", journalPage.console_erreurs.length, "| requêtes échouées:", journalPage.requetes_echouees.length);
} finally {
  await browser.close().catch(() => {});
}
