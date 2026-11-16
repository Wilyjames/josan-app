// ============================================================
//  SIM5 · KORREKTUR-LOHN · BLOC 1 c — 152 € D'UN CÔTÉ, 304 € DE L'AUTRE
//
//  CE QUI EST DÉJÀ PROUVÉ À L'ÉCRAN (passes 15 et 16) :
//   · /abwesenheiten, section « URLAUB (GENEHMIGT) (3) » : Cem Muster porte
//     DEUX congés approuvés en novembre — 10.11.26 et 16.11.26, chacun d'un
//     seul jour, tous deux des jours ouvrés (mardi, lundi).
//   · /loehne : Cem = 19 €/h. Donc 8 h × 19 € = 152 € pour UN jour,
//     304 € pour DEUX. Le taux est LU, pas divisé depuis un total.
//   · /lohnauto novembre, onglet Mitarbeiter-Verlauf : ABW. BEZ. = 304,00 €.
//   · /lohnauto novembre, onglet Lohn-Monat (passe 15) : Brutto = 152,00 €.
//
//  DEUX SURFACES DE PAIE, LA MÊME DONNÉE, UN FACTEUR DEUX. Avant d'appeler
//  cela un écart, j'élimine ce que ma passe 15 pouvait avoir mal lu — j'ai
//  déjà déclaré un écart qui n'en était pas, le 24.10, et je ne recommence pas :
//
//   ① Le relevé de la passe 15 ne gardait que les `td[data-lbl]`. Si la
//      colonne « ABW. BEZ. » existe dans Lohn-Monat SANS `data-lbl`, elle a
//      été jetée en silence. Ici je lis l'EN-TÊTE et TOUTES les cellules.
//   ② Je relis la ligne APRÈS un rechargement complet, mois reposé.
//   ③ Je déplie la ligne : le détail dit QUELS jours la surface compte.
//   ④ Je pose le sélecteur PROPRE du Mitarbeiter-Verlauf sur novembre — dans
//      la passe 16 il affichait encore « ‹ Oktober 2026 › » pendant que sa
//      table listait « November 2026 ». Les deux surfaces doivent être
//      interrogées sur le MÊME mois, sinon je compare deux questions.
//   ⑤ Je relève le bandeau du Prüfassistent : s'il signale lui-même l'écart,
//      ce n'est pas moi qui le découvre, et cela se dit.
//
//  LECTURE SEULE. Aucune écriture. Masquage : seul Cem Muster est nommé.
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";
import { resoudreCheminChromium } from "../../scripts/sim5/comptes.mjs";
import { ouvrirCompteS3, STAGING } from "../../scripts/s3/porte-s3.mjs";
import { ankommen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const SORTIE = "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/REMESURE-24-10/KORREKTUR-LOHN";
const LIGNE_GARDE = "S2";
const SUJET = "Cem Muster";
const TEMOIN = "Daria Muster";

const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
const abandonsGarde = [];
const journalPage = { console_erreurs: [], requetes_echouees: [] };
const essais = [];
try {
  const { page } = await ouvrirCompteS3(browser, "p-rolle-lohn", {
    ligne: LIGNE_GARDE, melde: (n) => abandonsGarde.push({ methode: n.methode, host: n.host, chemin: n.pfad }),
  });
  page.on("console", (m) => { if (m.type() === "error") journalPage.console_erreurs.push(m.text().slice(0, 300)); });
  page.on("requestfailed", (r) => journalPage.requetes_echouees.push({ methode: r.method(), url: r.url().split("?")[0], echec: (r.failure() || {}).errorText }));

  const moisLohn = () => page.evaluate(() => [...document.querySelectorAll(".sec-t")].map((e) => e.textContent.trim()).find((x) => /PRÜFASSISTENT/.test(x)) || null);
  const allerEnNovembre = async () => {
    let m = await moisLohn();
    for (let i = 0; i < 3 && !/2026-11/.test(String(m)); i++) {
      await page.evaluate(() => { const c = [...document.querySelectorAll("button")].find((e) => !e.disabled && /^[›▶>]$/.test((e.textContent || "").trim())); if (c) c.click(); });
      await page.waitForTimeout(5000);
      m = await moisLohn();
    }
    return m;
  };
  /** La ligne Lohn-Monat d'un homme : en-tête + TOUTES les cellules, avec et
   *  sans `data-lbl`, plus le détail déplié. */
  const lireLigneLohnMonat = (nom) => page.evaluate((n) => {
    document.querySelectorAll("[data-b1c]").forEach((e) => e.removeAttribute("data-b1c"));
    const tr = [...document.querySelectorAll('[data-anker="lohn.monat-zeile"]')].find((x) => (x.textContent || "").includes(n));
    if (!tr) return { ok: false, grund: `aucune ligne « ${n} »` };
    tr.setAttribute("data-b1c", "1");
    const tbl = tr.closest("table");
    const entete = tbl ? [...tbl.querySelectorAll("thead th, thead td")].map((e) => (e.textContent || "").trim()) : [];
    const cellules = [...tr.children].map((td, i) => ({ i, lbl: td.getAttribute("data-lbl"), texte: (td.textContent || "").trim().replace(/\s+/g, " ").slice(0, 60) }));
    return { ok: true, entete, nb_colonnes_entete: entete.length, nb_cellules_ligne: cellules.length, cellules, chevron: /▴/.test(tr.textContent || "") ? "ouvert" : "ferme" };
  }, nom);
  const lireDetail = () => page.evaluate(() => {
    const tr = document.querySelector('[data-b1c="1"]');
    if (!tr) return { ok: false, grund: "ligne perdue" };
    const det = []; let cur = tr.nextElementSibling;
    while (cur && cur.classList.contains("lm-det")) {
      det.push([...cur.children].map((td) => ({ lbl: td.getAttribute("data-lbl"), texte: (td.textContent || "").trim().replace(/\s+/g, " ").slice(0, 90) })));
      cur = cur.nextElementSibling;
    }
    return { ok: true, chevron: /▴/.test(tr.textContent || "") ? "ouvert" : "ferme", nb_detail: det.length, detail: det, texte_de_la_ligne: (tr.textContent || "").replace(/\s+/g, " ").slice(0, 400) };
  });
  const chercher = async (nom) => {
    const sel = "div.plan-toolbar input.inp.search";
    if (await page.locator(sel).count()) { await page.fill(sel, nom); await page.waitForTimeout(4000); return true; }
    return false;
  };

  // ── ESSAI 1 : Lohn-Monat novembre, première arrivée.
  await ankommen(page, STAGING, "/lohnauto", { timeoutMs: 90000 });
  await page.waitForTimeout(10000);
  const build = await page.evaluate(() => { const s = [...document.scripts].map((x) => x.src).find((u) => /index-.*\.js$/.test(u || "")); return s ? s.split("/").pop() : null; });
  const mois1 = await allerEnNovembre();
  const e1 = { essai: "1 · Lohn-Monat novembre, première arrivée", mois: mois1 };
  if (/2026-11/.test(String(mois1))) {
    await chercher(SUJET);
    e1.ligne = await lireLigneLohnMonat(SUJET);
    if (e1.ligne.ok && e1.ligne.chevron === "ferme") { await page.click('[data-b1c="1"]').catch(() => {}); await page.waitForTimeout(3000); }
    e1.detail = await lireDetail();
    e1.bandeau_pruefassistent = await page.evaluate(() => {
      const sec = [...document.querySelectorAll("section, div")].find((s) => /PRÜFASSISTENT/.test((s.querySelector(".sec-t") || {}).textContent || ""));
      return sec ? (sec.innerText || "").replace(/\s+/g, " ").slice(0, 1200) : null;
    });
  }
  essais.push(e1);

  // ── ESSAI 2 : le MÊME relevé après rechargement complet.
  await ankommen(page, STAGING, "/lohnauto", { timeoutMs: 90000 });
  await page.waitForTimeout(10000);
  const mois2 = await allerEnNovembre();
  const e2 = { essai: "2 · Lohn-Monat novembre, après rechargement complet", mois: mois2 };
  if (/2026-11/.test(String(mois2))) {
    await chercher(SUJET);
    e2.ligne = await lireLigneLohnMonat(SUJET);
    if (e2.ligne.ok && e2.ligne.chevron === "ferme") { await page.click('[data-b1c="1"]').catch(() => {}); await page.waitForTimeout(3000); }
    e2.detail = await lireDetail();
    // Le témoin : Daria, dont le 0 € est expliqué par « kein Vertrag ».
    await chercher(TEMOIN);
    e2.ligne_temoin = await lireLigneLohnMonat(TEMOIN);
  }
  essais.push(e2);

  // ── ESSAI 3 : le Mitarbeiter-Verlauf, son PROPRE sélecteur posé sur novembre.
  const e3 = { essai: "3 · Mitarbeiter-Verlauf, son propre sélecteur sur novembre" };
  const ouvert = await page.evaluate(() => { const b = [...document.querySelectorAll("div.seg2 button")].find((x) => x.textContent.trim() === "Mitarbeiter-Verlauf"); if (!b) return false; b.click(); return true; });
  e3.onglet_ouvert = ouvert;
  if (ouvert) {
    await page.waitForTimeout(6000);
    await chercher(SUJET);
    e3.selecteur_avant = await page.evaluate(() => (document.body.innerText.match(/‹\s*(\w+\s+20\d\d)\s*›/) || [])[1] || null);
    // La flèche › DU VERLAUF : celle qui encadre son propre mois.
    for (let i = 0; i < 3; i++) {
      const m = await page.evaluate(() => (document.body.innerText.match(/‹\s*(\w+\s+20\d\d)\s*›/) || [])[1] || null);
      if (/November/.test(String(m))) break;
      const clic = await page.evaluate(() => {
        const cands = [...document.querySelectorAll("button")].filter((e) => !e.disabled && /^[›▶>]$/.test((e.textContent || "").trim()));
        const c = cands[cands.length - 1]; if (!c) return false; c.click(); return true;
      });
      if (!clic) break;
      await page.waitForTimeout(4500);
    }
    e3.selecteur_apres = await page.evaluate(() => (document.body.innerText.match(/‹\s*(\w+\s+20\d\d)\s*›/) || [])[1] || null);
    e3.table_zeitraum = await page.evaluate(() => {
      const t = [...document.querySelectorAll("table")].find((x) => /ABW\.?\s*BEZ/i.test(x.innerText || ""));
      if (!t) return null;
      return {
        entete: [...t.querySelectorAll("thead th, thead td")].map((e) => (e.textContent || "").trim()),
        lignes: [...t.querySelectorAll("tbody tr")].map((tr) => [...tr.children].map((td) => (td.textContent || "").trim().slice(0, 40))),
      };
    });
    e3.monats_detail = await page.evaluate(() => {
      const s = [...document.querySelectorAll(".sec-t")].map((e) => e.textContent.trim()).find((x) => /MONATS-DETAIL/.test(x)) || null;
      const bod = document.body.innerText || "";
      return { titre: s, jours_cites: ["10.11", "16.11", "2026-11-10", "2026-11-16"].filter((j) => bod.includes(j)), urlaub_cite: bod.includes("Urlaub") };
    });
  }
  essais.push(e3);

  const resultat = {
    schema: "sim5-korrektur-lohn-bloc1c-152-contre-304-v1", ligne: "KORREKTUR-LOHN", konto: "p-rolle-lohn",
    niveau_preuve: "BROWSER_STAGING", staging: STAGING, t0: new Date().toISOString(), build_servi: build,
    question: "Deux surfaces de paie, le même mois, le même homme, les mêmes deux congés approuvés : Mitarbeiter-Verlauf dit ABW. BEZ. 304,00 € ; Lohn-Monat dit Brutto 152,00 €. Laquelle a raison, et la différence est-elle un écart ou mon mauvais relevé ?",
    acquis_a_l_ecran: {
      urlaub_approuves_de_cem: ["10.11.26 – 10.11.26 (telefonisch erfasst)", "16.11.26 – 16.11.26 (vom Mitarbeiter beantragt)"],
      jours_ouvres: "10.11.2026 mardi, 16.11.2026 lundi — aucun n'est écarté par le filtre Werktage (nachweis.js:1170)",
      grundlohn_lu_a_l_ecran: "Cem 19 €/h ; Daria 17 €/h et « — kein Vertrag — »",
      arithmetique: "8 h × 19 € = 152,00 € (un jour) · 16 h × 19 € = 304,00 € (deux jours)",
    },
    sources_de_code: ["src/modules/lohn/components/LohnBereich.jsx:420-435 — kategorienJeMaFuer(monat), la carte que Lohn-Monat reçoit", "src/modules/lohn/nachweis.js:1152-1180 kategorienAusDaten — une journée par jour ouvré, par Antrag genehmigt", "src/modules/lohn/nachweis.js:1251 kategorienVerlauf — l'autre implémentation, celle des surfaces Verlauf", "src/lib/vertrag.js:39 krankBezahlt = istVollzeit — pourquoi Daria ne touche rien"],
    essais, ecritures_de_donnee_de_ce_run: 0, journal_page: journalPage, abandons_garde_reseau: abandonsGarde,
  };
  mkdirSync(SORTIE, { recursive: true });
  writeFileSync(`${SORTIE}/17-bloc1c-cem-152-contre-304.json`, JSON.stringify(resultat, null, 1), "utf8");
  console.log("écrit:", `${SORTIE}/17-bloc1c-cem-152-contre-304.json`);
  console.log(JSON.stringify(essais, null, 1).slice(0, 9000));
  console.log("console erreurs:", journalPage.console_erreurs.length, "| requêtes échouées:", journalPage.requetes_echouees.length);
} finally {
  await browser.close().catch(() => {});
}
