// ============================================================
//  SIM5 · KORREKTUR-LOHN · ⑤quater — LA CAUSE DU BLANC, MESURÉE
//
//  La passe 07 a établi que mes cinq sujets n'ont AUCUNE ligne de Lohn en
//  octobre 2026 : le champ de recherche de l'écran rend 0 ligne pour chacun
//  des cinq noms, quand la table non filtrée en porte 16. Ce n'est donc pas
//  un défaut de balayage.
//
//  Mais « absent du Lohn » n'est pas encore une CAUSE, et les consignes §0
//  exigent que le blanc nomme la sienne — « objet pas encore créé, date pas
//  encore atteinte, droit manquant, écran introuvable, fonction non
//  livrée ». Deux causes restent possibles et elles ne se valent pas :
//   (a) les hommes n'ont AUCUNE Schicht : rien à payer, le Lohn a raison ;
//   (b) ils ont des Schichten qu'octobre ne voit pas (KW45 = novembre),
//       ou que le Lohn ne ramasse pas — et là ce serait un écart.
//  Je ne devine pas : je vais voir les Schichten avec MON compte, sur les
//  écrans de mon propre menu (`durchfuehrung`, `unbest`, `monat`), tous en
//  LECTURE SEULE, et je rapporte ce que l'écran dit.
//
//  Je joue aussi l'onglet « Mitarbeiter-Verlauf » : il dit si l'homme existe
//  pour le Lohn (donc que l'absence n'est pas une absence de FICHE).
//
//  LECTURE SEULE. Les seuls gestes : changer d'onglet, taper dans un champ
//  de RECHERCHE. Masquage : seuls mes cinq sujets sont nommés ; des autres,
//  un compte.
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";
import { resoudreCheminChromium } from "../../scripts/sim5/comptes.mjs";
import { ouvrirCompteS3, STAGING } from "../../scripts/s3/porte-s3.mjs";
import { ankommen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { SUJETS } from "./lire-loehne.mjs";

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

  /** Ce qu'un écran dit de mes cinq sujets, et de lui-même. On compte les
   *  lignes, on cite le mois affiché, et on ne nomme que mes sujets. */
  async function sonder(vue) {
    const arr = await ankommen(page, STAGING, `/${vue}`, { timeoutMs: 90000 });
    await page.waitForTimeout(7000);
    return {
      vue, arrivee: arr,
      ...(await page.evaluate((sujets) => {
        const txt = document.body.innerText || "";
        return {
          chemin: location.pathname,
          sections: [...document.querySelectorAll(".sec-t")].map((e) => e.textContent.trim()).slice(0, 10),
          // Le mois / la semaine que l'écran affiche : une mesure sans sa
          // période ne se compare à rien.
          periodes_vues: (txt.match(/\b(Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember)\s+20\d\d\b/g) || []).slice(0, 6)
            .concat((txt.match(/\bKW\s?\d{1,2}\b/g) || []).slice(0, 6)),
          nb_lignes_tbody: document.querySelectorAll("tbody tr").length,
          // Mes sujets, nommés, où qu'ils soient sur la page.
          mes_sujets_cites: sujets.filter((s) => txt.includes(s)),
          // Les phrases de vide / de blocage que l'écran porte lui-même.
          phrases_de_vide: [...document.querySelectorAll(".hint, .leer, .empty, tbody tr")]
            .map((e) => e.textContent.trim().replace(/\s+/g, " "))
            .filter((t) => /niemand|keine|kein |nichts|leer|nicht eingeplant|noch nicht/i.test(t))
            .filter((t) => !sujets.some(() => false))
            .map((t) => t.slice(0, 220)).slice(0, 6),
        };
      }, SUJETS)),
    };
  }

  // ---------- l'onglet « Mitarbeiter-Verlauf » : l'homme existe-t-il pour le Lohn ? ----------
  await ankommen(page, STAGING, "/lohnauto", { timeoutMs: 90000 });
  await page.waitForTimeout(9000);
  const verlauf = {};
  const okVerlauf = await page.evaluate(() => {
    const b = [...document.querySelectorAll("div.seg2 button")].find((x) => x.textContent.trim() === "Mitarbeiter-Verlauf");
    if (!b) return false; b.click(); return true;
  });
  if (okVerlauf) {
    await page.waitForTimeout(5500);
    for (const nom of SUJETS) {
      const sel = "div.plan-toolbar input.inp.search";
      if (await page.locator(sel).count()) { await page.fill(sel, nom); await page.waitForTimeout(3000); }
      verlauf[nom] = await page.evaluate((n) => {
        const txt = document.body.innerText || "";
        return {
          nomme_a_lecran: txt.includes(n),
          nb_lignes_tbody: document.querySelectorAll("tbody tr").length,
          lignes_le_nommant: [...document.querySelectorAll("tbody tr")].map((tr) => tr.textContent.trim().replace(/\s+/g, " ")).filter((t) => t.includes(n)).map((t) => t.slice(0, 240)).slice(0, 4),
        };
      }, nom);
    }
    await page.fill("div.plan-toolbar input.inp.search", "").catch(() => {});
  }

  // ---------- les écrans de mon menu où une Schicht se voit ----------
  const sondes = [];
  for (const v of ["durchfuehrung", "unbest", "monat"]) sondes.push(await sonder(v));

  const resultat = {
    schema: "sim5-korrektur-lohn-scenario15-cause-v1", ligne: "KORREKTUR-LOHN", konto: "p-rolle-lohn",
    niveau_preuve: "BROWSER_STAGING", staging: STAGING, t0: new Date().toISOString(),
    question: "pourquoi mes cinq sujets n'ont-ils AUCUNE ligne de Lohn en octobre 2026 ? (a) aucune Schicht du tout, ou (b) des Schichten que le Lohn ne ramasse pas",
    onglet_verlauf_atteint: okVerlauf, mitarbeiter_verlauf: verlauf,
    sondes_ecrans_de_mon_menu: sondes,
    ecritures_de_donnee_de_ce_run: 0,
    journal_page: journalPage, abandons_garde_reseau: abandonsGarde,
  };
  mkdirSync(SORTIE, { recursive: true });
  writeFileSync(`${SORTIE}/08-scenario15-cause-du-blanc.json`, JSON.stringify(resultat, null, 1), "utf8");
  console.log("écrit:", `${SORTIE}/08-scenario15-cause-du-blanc.json`);
  console.log(JSON.stringify({ onglet_verlauf_atteint: okVerlauf, verlauf, sondes: sondes.map((s) => ({ vue: s.vue, chemin: s.chemin, arrivee_ok: s.arrivee && s.arrivee.ok, ursache: s.arrivee && s.arrivee.ursache, grund: s.arrivee && s.arrivee.grund, sections: s.sections, periodes: s.periodes_vues, nb_lignes: s.nb_lignes_tbody, mes_sujets: s.mes_sujets_cites, vide: s.phrases_de_vide })) }, null, 1));
  console.log("console erreurs:", journalPage.console_erreurs.length, "| requêtes échouées:", journalPage.requetes_echouees.length);
} finally {
  await browser.close().catch(() => {});
}
