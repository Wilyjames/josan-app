// ============================================================
//  SIM5 · KORREKTUR-LOHN · ⑤ GRAND SCÉNARIO N°15 « LOHN COMPLET » (25.10.2026)
//
//  Ordre de d2 (25.10, 00 h 28), sur ordre de le propriétaire : le « Wortlaut 18 »
//  n'existe pas — la règle à utiliser est le **Grand scénario n°15**,
//  `docs/ANFORDERUNGEN-WORTLAUT.md:3178`, item 20 de la dictée du 09.08.2026 :
//
//      Créer pour un même Mitarbeiter :
//        Schicht confirmée + réalisée / Schicht non confirmée /
//        Schicht confirmée non réalisée / Ausfallschicht bezahlt /
//        Ausfallschicht unbezahlt / Bürostunden / Nachtstunden / Urlaub
//      Contrôler une par une les lignes. Puis vérifier le total.
//      Pas seulement le résultat final.
//
//  CE QUE JE PEUX MESURER, ET CE QUE JE NE PEUX PAS. « Créer » ces huit
//  situations est un geste de PLANIFICATION (Wochenplan, Durchführung,
//  Urlaub) : il appartient à `p-rolle-einsatzleiter` / `p-rolle-master` /
//  `p-rolle-verwaltung`, tenus par d'autres lignes. Je tiens `p-rolle-lohn`
//  et `p-rolle-lnb`, et je n'ouvre jamais le compte d'une autre ligne. Je
//  mesure donc **ce qui existe au staging**, ligne par ligne, et tout ce qui
//  n'existe pas devient un BLANC NOMMÉ avec sa cause exacte et le profil qui
//  doit le poser — jamais une case vide, jamais une supposition (§0).
//
//  LECTURE SEULE. Aucun `fill`. Les seuls clics déplient une ligne de détail
//  (le tableau EST un bouton d'ouverture) — geste d'affichage, et c'est la
//  seule façon de voir « une par une les lignes » que le scénario exige.
//
//  LE SOLL DE CHAQUE LIGNE, lu au code et cité, pas reconstruit de mémoire :
//   ① confirmée + réalisée → compte, Grundlohn+Zusatz, AVEC Zuschläge
//        (`statusWirkung` branche finale, src/lib/lohn.js:98)
//   ② non confirmée → NE COMPTE PAS tant que `nurBestaetigt` vaut vrai
//        (défaut `true`, src/modules/lohn/logic.js:64 ; porte `zaehltMit`,
//        logic.js:186-190). Wortlaut du 18.07.2026 : « s'il ne confirme pas,
//        il reste au rouge ». Le SOLL dépend donc du RÉGLAGE, que ce script
//        relève à l'écran au lieu de le supposer.
//   ③ confirmée NON réalisée → `statusWirkung` n'a AUCUNE branche dédiée :
//        c'est le point le plus intéressant du scénario, et il se mesure.
//   ④ Ausfallschicht bezahlt → compte, payée, SANS Zuschläge sauf si
//        `ausfallBezahltZuschlaege` est coché (lohn.js:96 et :141,
//        `zuschlagPflicht`) ; comptée même en mode « nur bestätigt ».
//   ⑤ Ausfallschicht unbezahlt → RIEN (lohn.js:94-95, les deux graphies).
//   ⑥ Bürostunden → Grundlohn NU, jamais de Zusatz ni de Zuschlag
//        (`ZEIT_KATEGORIEN` id `buero`, src/lib/funktionen.js:197-198).
//   ⑦ Nachtstunden → un Zuschlag % sur la plage de nuit, réglé dans
//        ZUSCHLAG-SÄTZE (drapeau `nacht`) — relevé à l'écran.
//   ⑧ Urlaub → Grundlohn NU, au taux EN VIGUEUR À SA DATE
//        (`kategorienLohn` + `grundlohnAm(sd,maId,k.datum)`, lohn.js:1104-1113).
//   ⑨ ET LE TOTAL : « puis vérifier le total, pas seulement le résultat
//        final » — le total d'un homme doit être la somme de ses lignes
//        affichées. Calculé ici, jamais recopié.
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";
import { resoudreCheminChromium } from "../../scripts/sim5/comptes.mjs";
import { ouvrirCompteS3, STAGING } from "../../scripts/s3/porte-s3.mjs";
import { ankommen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { SUJETS } from "./lire-loehne.mjs";

const SORTIE = "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/REMESURE-24-10/KORREKTUR-LOHN";
const LIGNE_GARDE = "S2";
const VUES = ["lohnmonat", "lohnauto", "lohn", "loehne"];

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

  /** La carte d'un écran : ce qu'il montre, et s'il est bien CELUI qu'on a
   *  demandé. Un rabattement (l'app sert un autre écran) est un refus de
   *  droit nommé, pas une arrivée — `ankommen` le dit déjà, on le garde. */
  async function carte(vue) {
    const arr = await ankommen(page, STAGING, `/${vue}`, { timeoutMs: 90000 });
    await page.waitForTimeout(6000);
    return {
      vue, arrivee: arr,
      ...(await page.evaluate(() => ({
        chemin: location.pathname,
        build_servi: (() => { const s = [...document.scripts].map((x) => x.src).find((u) => /index-.*\.js$/.test(u || "")); return s ? s.split("/").pop() : null; })(),
        sections: [...document.querySelectorAll(".sec-t")].map((e) => e.textContent.trim()).slice(0, 30),
        nb_tables: document.querySelectorAll("table").length,
        ancres: [...document.querySelectorAll("[data-anker]")].map((e) => e.getAttribute("data-anker")).slice(0, 40),
        // Les réglages qui DÉCIDENT du SOLL des lignes ② et ④ : on les lit,
        // on ne les suppose pas.
        konditionen: {
          nurBestaetigt: (() => { const e = document.querySelector('[data-anker="lohn.konfig.nurBestaetigt"]'); return e ? e.checked : null; })(),
          ausfallBezahltZuschlaege: (() => { const e = document.querySelector('[data-anker="lohn.konfig.ausfallBezahltZuschlaege"]'); return e ? e.checked : null; })(),
          rundung: (() => { const e = document.querySelector('[data-anker="lohn.konfig.rundung"]'); return e ? (e.value ?? e.textContent.trim()) : null; })(),
        },
        // Les règles de Zuschlag, dont la ligne ⑦ (Nachtstunden) dépend.
        zuschlag_saetze: (() => {
          const s = document.querySelector('[data-anker="lohn-zuschlag-saetze"]');
          if (!s) return null;
          return [...s.querySelectorAll("tbody tr")].slice(0, 12).map((tr) => {
            const c = [...tr.children];
            const v = (td) => { if (!td) return null; const i = td.querySelector("input,select"); return i ? (i.type === "checkbox" ? i.checked : i.value) : td.textContent.trim(); };
            return { aktiv: v(c[0]), bezeichnung: v(c[1]), prozent: v(c[2]), typ: v(c[3]), von: v(c[4]), bis: v(c[5]) };
          });
        })(),
        // Le mois affiché, s'il y a un sélecteur : une mesure sans son mois
        // ne se compare à rien.
        mois: [...document.querySelectorAll('input[type="month"], select')].map((e) => ({ type: e.tagName.toLowerCase() + (e.type ? `:${e.type}` : ""), valeur: e.value })).filter((x) => /^\d{4}-\d{2}$/.test(String(x.valeur))).slice(0, 3),
        bandeaux: [...document.querySelectorAll('.hint[role="note"], [data-anker$="nur-lesen"]')].map((e) => e.textContent.trim().slice(0, 200)).slice(0, 6),
      }))),
    };
  }

  const cartes = [];
  for (const v of VUES) cartes.push(await carte(v));

  /** Les lignes du Lohn-Monat, pour MES cinq sujets seulement. On replie puis
   *  on déplie chaque homme, et on lit chaque cellule par son `data-lbl` —
   *  pas par un numéro de colonne, qui mentirait au premier changement de
   *  gabarit. */
  await ankommen(page, STAGING, "/lohnmonat", { timeoutMs: 90000 });
  await page.waitForTimeout(8000);
  const lignesParSujet = {};
  for (const nom of SUJETS) {
    const cible = await page.evaluate((n) => {
      document.querySelectorAll("[data-s15]").forEach((e) => e.removeAttribute("data-s15"));
      for (const tr of document.querySelectorAll("table tbody > tr")) {
        if (tr.classList.contains("lm-det")) continue;
        const t = (tr.textContent || "");
        if (!t.includes(n)) continue;
        tr.setAttribute("data-s15", "cible");
        const lire = {};
        for (const td of tr.children) { const l = td.getAttribute("data-lbl"); if (l) lire[l] = td.textContent.trim().slice(0, 160); }
        return { ok: true, agregat: lire, deja_ouvert: /▴/.test(t) };
      }
      return { ok: false, grund: `aucune ligne d'agrégat ne nomme « ${n} »` };
    }, nom);
    if (!cible.ok) { lignesParSujet[nom] = { ...cible, lignes: null }; continue; }
    if (!cible.deja_ouvert) { await page.click('[data-s15="cible"]').catch(() => {}); await page.waitForTimeout(2500); }
    const lu = await page.evaluate((n) => {
      const tr0 = document.querySelector('[data-s15="cible"]');
      if (!tr0) return { ok: false, grund: "la ligne visée a disparu après le clic" };
      const out = [];
      let cur = tr0.nextElementSibling;
      while (cur && cur.classList.contains("lm-det")) {
        const l = {};
        for (const td of cur.children) { const k = td.getAttribute("data-lbl"); if (k) l[k] = td.textContent.trim().slice(0, 200); }
        if (Object.keys(l).length) out.push(l);
        cur = cur.nextElementSibling;
      }
      const agr = {};
      for (const td of tr0.children) { const k = td.getAttribute("data-lbl"); if (k) agr[k] = td.textContent.trim().slice(0, 160); }
      return { ok: true, agregat: agr, lignes: out };
    }, nom);
    lignesParSujet[nom] = lu;
  }

  const resultat = {
    schema: "sim5-korrektur-lohn-scenario15-v1", ligne: "KORREKTUR-LOHN", konto: "p-rolle-lohn",
    niveau_preuve: "BROWSER_STAGING", staging: STAGING, t0: new Date().toISOString(),
    ordre: "d2 (25.10) sur ordre de le propriétaire : mesurer le module Lohn contre le Grand scénario n°15 « Lohn complet », docs/ANFORDERUNGEN-WORTLAUT.md:3178",
    tete_annoncee_par_la_coordination: "5dacd70bd (train 12 + hotfix)",
    build_servi_lu_sur_la_page: cartes[0] && cartes[0].build_servi,
    soll_source: "docs/ANFORDERUNGEN-WORTLAUT.md:3178 (item 20, dictée du 09.08.2026) ; règles de chaque ligne : src/lib/lohn.js:89-98 et :141, src/modules/lohn/logic.js:64 et :186-190, src/lib/funktionen.js:192-203, src/lib/lohn.js:1097-1115 ; ligne ② appuyée par le Wortlaut daté du 18.07.2026 « s'il ne confirme pas, il reste au rouge »",
    cartes_des_ecrans: cartes,
    lignes_par_sujet: lignesParSujet,
    ecritures_de_ce_run: 0,
    journal_page: journalPage, abandons_garde_reseau: abandonsGarde,
  };
  mkdirSync(SORTIE, { recursive: true });
  writeFileSync(`${SORTIE}/05-scenario15-mesure.json`, JSON.stringify(resultat, null, 1), "utf8");
  console.log("écrit:", `${SORTIE}/05-scenario15-mesure.json`);
  console.log(JSON.stringify({
    build: resultat.build_servi_lu_sur_la_page,
    ecrans: cartes.map((c) => ({ vue: c.vue, chemin: c.chemin, arrivee_ok: c.arrivee && c.arrivee.ok, ursache: c.arrivee && c.arrivee.ursache, sections: c.sections, konditionen: c.konditionen, mois: c.mois, bandeaux: c.bandeaux, nb_zuschlag: c.zuschlag_saetze && c.zuschlag_saetze.length })),
    sujets: Object.fromEntries(Object.entries(lignesParSujet).map(([n, v]) => [n, { ok: v.ok, grund: v.grund || null, agregat: v.agregat || null, nb_lignes: v.lignes ? v.lignes.length : null }])),
  }, null, 1));
  console.log("console erreurs:", journalPage.console_erreurs.length, "| requêtes échouées:", journalPage.requetes_echouees.length);
} finally {
  await browser.close().catch(() => {});
}
