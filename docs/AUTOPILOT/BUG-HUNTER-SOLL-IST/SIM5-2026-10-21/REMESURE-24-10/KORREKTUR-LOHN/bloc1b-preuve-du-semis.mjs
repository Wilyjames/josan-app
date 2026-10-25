// ============================================================
//  SIM5 · KORREKTUR-LOHN · BLOC 1 b — JE PROUVE LE SEMIS AVANT DE LE JUGER
//
//  La passe 15 a rendu les agrégats de novembre. Je ne peux RIEN en conclure
//  encore, et c'est la leçon de mes deux erreurs du 24.10 :
//
//   · Daria Muster rend 0,00 € partout. Le semeur demande « AUCUN montant
//     ajouté à BASE » : un 0 €. Mais un semis JAMAIS EN TERRE rend AUSSI 0 €.
//     Déclarer l'attendu tenu sans avoir vu l'Antrag, ce serait l'essai à vide
//     de ma preuve O3 v1 — un test nul qui se lit comme un succès.
//   · Cem Muster rend Brutto 152,00 € avec Einsätze 0 et Grundlohn 0,00 €.
//     J'ai pensé « 8 h × 19 € = un jour d'Urlaub ». C'est une DIVISION, pas
//     une mesure : mon propre gabarit donne 21 €/h à M03, et « Cem Muster
//     (M03) » est la numérotation DU SEMEUR, pas la mienne. Et l'onglet
//     Nachweis de novembre ne cite que « Büro » et « AZK » — pas « Urlaub ».
//
//  CE QUE LE CODE DIT, AVEC SES SOURCES (lu, pas supposé) :
//   · `nachweis.js:1175-1180` — une absence ne devient journée payée que si
//     `a.status === "genehmigt"` ET `gleicherName(a.name, ma.name)`. Un Antrag
//     seulement DÉPOSÉ ne paie rien, et c'est juste.
//   · `lohn.js:1097` `kategorienLohn` — Grundlohn NU, jamais de Zuschlag :
//     l'argent d'une absence payée entre au Brutto sans passer par la colonne
//     Grundlohn (`logic.js:272`). La forme « Einsätze 0 / Grundlohn 0 / Brutto
//     non nul » est donc ATTENDUE pour une absence payée — ET pour du Büro.
//     Elle ne départage pas les deux : il faut la journée, pas l'agrégat.
//   · `nachweis.js:1209` — les surfaces de paie chantier n'envoient JAMAIS
//     `buero`. Si le 152 € vient du Büro, il vient d'ailleurs que de là.
//
//  DONC QUATRE RELEVÉS, dans cet ordre, et aucun verdict avant les quatre :
//   A · /abwesenheiten — les deux Anträge existent-ils, et avec quel STATUT ?
//   B · /loehne — le Grundlohn de Cem et de Daria, lu, pas divisé.
//   C · /lohnauto novembre, onglet « Mitarbeiter-Verlauf » — les JOURNÉES.
//   D · /lohnauto novembre, onglet « Nachweis », RECHERCHE REMPLIE. La passe
//       15 l'a lu après avoir VIDÉ la recherche, et comptait des `tbody tr`
//       sur un écran en cartes : son relevé Nachweis est à jeter.
//
//  LECTURE SEULE. Aucune écriture. Masquage : seuls mes sujets sont nommés.
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";
import { resoudreCheminChromium } from "../../scripts/sim5/comptes.mjs";
import { ouvrirCompteS3, STAGING } from "../../scripts/s3/porte-s3.mjs";
import { ankommen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const SORTIE = "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/REMESURE-24-10/KORREKTUR-LOHN";
const LIGNE_GARDE = "S2";
const CIBLES = [
  { nom: "Cem Muster", semis: "INC-B-LEAVE", type: "Urlaub", jour: "2026-11-10" },
  { nom: "Daria Muster", semis: "INC-B-SICK", type: "Krank", jour: "2026-11-11" },
];
/** Le texte autour d'un nom, sans compter une seule ligne de tableau. */
const AUTOUR = (nom, texte, avant = 260, apres = 420) => {
  const i = texte.indexOf(nom);
  if (i < 0) return null;
  return texte.slice(Math.max(0, i - avant), i + nom.length + apres).replace(/\s+/g, " ").trim();
};

const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
const abandonsGarde = [];
const journalPage = { console_erreurs: [], requetes_echouees: [] };
const releves = {};
try {
  const { page } = await ouvrirCompteS3(browser, "p-rolle-lohn", {
    ligne: LIGNE_GARDE, melde: (n) => abandonsGarde.push({ methode: n.methode, host: n.host, chemin: n.pfad }),
  });
  page.on("console", (m) => { if (m.type() === "error") journalPage.console_erreurs.push(m.text().slice(0, 300)); });
  page.on("requestfailed", (r) => journalPage.requetes_echouees.push({ methode: r.method(), url: r.url().split("?")[0], echec: (r.failure() || {}).errorText }));
  const lireBuild = () => page.evaluate(() => { const s = [...document.scripts].map((x) => x.src).find((u) => /index-.*\.js$/.test(u || "")); return s ? s.split("/").pop() : null; });

  // ─────────────────────────────────────────────────────────────
  //  A · LE SEMIS EXISTE-T-IL ? /abwesenheiten est dans MON rôle
  //      (`roles.js:354` : la ligne `lohn` porte « abwesenheiten »).
  // ─────────────────────────────────────────────────────────────
  const arrA = await ankommen(page, STAGING, "/abwesenheiten", { timeoutMs: 90000 });
  await page.waitForTimeout(9000);
  releves.build_servi = await lireBuild();
  releves.A_abwesenheiten = await page.evaluate((cibles) => {
    const cont = document.querySelector('[data-anker="abwesenheiten"]');
    const txt = (cont || document.body).innerText || "";
    const bod = document.body.innerText || "";
    const compte = (re) => (bod.match(re) || []).length;
    const out = { arrive_sur_l_ecran: !!cont, volets: [...document.querySelectorAll('[data-anker^="abw-volet-"]')].map((b) => ({ ancre: b.getAttribute("data-anker"), texte: b.textContent.trim(), actif: b.getAttribute("aria-selected") === "true" || b.className.includes("on") })), sections: [...document.querySelectorAll(".sec-t")].map((e) => e.textContent.trim()).slice(0, 10), vocabulaire: ["Urlaub", "Krank", "genehmigt", "offen", "abgelehnt", "Genommen", "Urlaubskonto", "Resturlaub"].filter((m) => bod.includes(m)), occurrences_genehmigt: compte(/genehmigt/gi), occurrences_urlaub: compte(/Urlaub/g), par_sujet: {} };
    for (const c of cibles) out.par_sujet[c.nom] = { cite_dans_l_ecran: txt.includes(c.nom) || bod.includes(c.nom), jour_cite: bod.includes(c.jour) || bod.includes(c.jour.split("-").reverse().join(".")) };
    return out;
  }, CIBLES);
  // Le texte autour de chaque nom, extrait côté Node pour garder le masquage.
  {
    const bod = await page.evaluate(() => document.body.innerText || "");
    for (const c of CIBLES) releves.A_abwesenheiten.par_sujet[c.nom].contexte = AUTOUR(c.nom, bod);
    // L'autre volet : la Zeiterfassung, « c'est là qu'un jour sans constat se voit » (App.jsx:5866).
    const ok = await page.evaluate(() => { const b = document.querySelector('[data-anker="abw-volet-zeit"]'); if (!b) return false; b.click(); return true; });
    if (ok) {
      await page.waitForTimeout(6000);
      const z = await page.evaluate(() => document.body.innerText || "");
      releves.A_zeiterfassung = {
        ouvert: true,
        vocabulaire: ["Urlaub", "Krank", "Abwesenheit", "Lohnfortzahlung", "Kein Constat", "ohne Constat"].filter((m) => z.includes(m)),
        par_sujet: Object.fromEntries(CIBLES.map((c) => [c.nom, { cite: z.includes(c.nom), contexte: AUTOUR(c.nom, z, 150, 400) }])),
      };
    } else {
      releves.A_zeiterfassung = { ouvert: false, grund: "volet `abw-volet-zeit` absent" };
    }
  }

  // ─────────────────────────────────────────────────────────────
  //  B · LE GRUNDLOHN, LU. Pas divisé depuis un total.
  // ─────────────────────────────────────────────────────────────
  await ankommen(page, STAGING, "/loehne", { timeoutMs: 90000 });
  await page.waitForTimeout(9000);
  releves.B_grundlohn = await page.evaluate((cibles) => {
    const out = { tables: document.querySelectorAll("table.tbl.loehne").length, par_sujet: {} };
    for (const c of cibles) {
      const tr = [...document.querySelectorAll("table.tbl.loehne tr")].find((x) => (x.textContent || "").includes(c.nom));
      if (!tr) { out.par_sujet[c.nom] = { trouve: false }; continue; }
      const champs = [...tr.querySelectorAll("input")].map((i) => ({ titre: i.getAttribute("title") || i.getAttribute("placeholder") || null, valeur: i.value }));
      out.par_sujet[c.nom] = { trouve: true, cellules: [...tr.children].map((td) => (td.textContent || "").trim().slice(0, 40)).filter(Boolean).slice(0, 8), champs: champs.slice(0, 8) };
    }
    return out;
  }, CIBLES);

  // ─────────────────────────────────────────────────────────────
  //  C + D · /lohnauto, NOVEMBRE. Mitarbeiter-Verlauf puis Nachweis,
  //          la recherche REMPLIE pour chaque sujet.
  // ─────────────────────────────────────────────────────────────
  await ankommen(page, STAGING, "/lohnauto", { timeoutMs: 90000 });
  await page.waitForTimeout(10000);
  const moisAffiche = () => page.evaluate(() => [...document.querySelectorAll(".sec-t")].map((e) => e.textContent.trim()).find((x) => /PRÜFASSISTENT/.test(x)) || null);
  let mois = await moisAffiche();
  const nav = [{ etape: "arrivee", mois }];
  for (let i = 0; i < 3 && !/2026-11/.test(String(mois)); i++) {
    await page.evaluate(() => { const c = [...document.querySelectorAll("button")].find((e) => !e.disabled && /^[›▶>]$/.test((e.textContent || "").trim())); if (c) c.click(); });
    await page.waitForTimeout(5000);
    mois = await moisAffiche();
    nav.push({ etape: `clic ${i + 1}`, mois });
  }
  releves.navigation = nav;
  releves.en_novembre = /2026-11/.test(String(mois));

  const onglets = await page.evaluate(() => [...document.querySelectorAll("div.seg2 button")].map((b) => b.textContent.trim()));
  releves.onglets_vus = onglets;

  if (releves.en_novembre) {
    for (const nomOnglet of ["Mitarbeiter-Verlauf", "Nachweis"]) {
      const clic = await page.evaluate((n) => { const b = [...document.querySelectorAll("div.seg2 button")].find((x) => x.textContent.trim() === n); if (!b) return false; b.click(); return true; }, nomOnglet);
      if (!clic) { releves[`onglet_${nomOnglet}`] = { ouvert: false, grund: "onglet absent de div.seg2" }; continue; }
      await page.waitForTimeout(6000);
      const bloc = { ouvert: true, sections: await page.evaluate(() => [...document.querySelectorAll(".sec-t")].map((e) => e.textContent.trim()).slice(0, 8)), par_sujet: {} };
      for (const c of CIBLES) {
        const sel = "div.plan-toolbar input.inp.search";
        if (await page.locator(sel).count()) { await page.fill(sel, c.nom); await page.waitForTimeout(4000); }
        const bod = await page.evaluate(() => document.body.innerText || "");
        bloc.par_sujet[c.nom] = {
          recherche_remplie: true,
          sujet_cite: bod.includes(c.nom),
          jour_du_semis_cite: bod.includes(c.jour) || bod.includes("10.11") || bod.includes("11.11"),
          jour_exact_cite: bod.includes(c.jour),
          categories_citees: ["Urlaub", "Krank", "UP", "Feiertag", "Büro", "Lohnfortzahlung", "AZK"].filter((m) => bod.includes(m)),
          montant_negatif_visible: /-\s?\d+[.,]\d{2}\s?€/.test(bod),
          contexte: AUTOUR(c.nom, bod, 200, 700),
        };
        if (await page.locator(sel).count()) await page.fill(sel, "").catch(() => {});
      }
      releves[`onglet_${nomOnglet}`] = bloc;
    }
  }

  const resultat = {
    schema: "sim5-korrektur-lohn-bloc1b-preuve-du-semis-v1", ligne: "KORREKTUR-LOHN", konto: "p-rolle-lohn",
    niveau_preuve: "BROWSER_STAGING", staging: STAGING, t0: new Date().toISOString(),
    pourquoi: "La passe 15 a rendu des agrégats indécidables : 0 € chez Daria se lit pareil si le semis n'a jamais été en terre, et 152 € chez Cem n'est pas une journée d'Urlaub tant que la journée n'est pas vue. Je prouve le semis AVANT de juger.",
    sources_de_code: ["src/modules/lohn/nachweis.js:1175-1180 — genehmigt + gleicherName, sinon rien", "src/lib/lohn.js:1097 kategorienLohn — Grundlohn NU", "src/modules/lohn/logic.js:272 — les absences payées entrent au Brutto", "src/modules/lohn/nachweis.js:1209 — les surfaces chantier n'envoient jamais `buero`", "src/lib/roles.js:354 — la ligne `lohn` porte `abwesenheiten`, pas `urlaubverw`"],
    semis_a_verifier: CIBLES, arrivee_abwesenheiten: arrA, ...releves,
    ecritures_de_donnee_de_ce_run: 0, journal_page: journalPage, abandons_garde_reseau: abandonsGarde,
  };
  mkdirSync(SORTIE, { recursive: true });
  writeFileSync(`${SORTIE}/16-bloc1b-preuve-du-semis.json`, JSON.stringify(resultat, null, 1), "utf8");
  console.log("écrit:", `${SORTIE}/16-bloc1b-preuve-du-semis.json`);
  console.log(JSON.stringify(releves, null, 1).slice(0, 6000));
  console.log("console erreurs:", journalPage.console_erreurs.length, "| requêtes échouées:", journalPage.requetes_echouees.length);
} finally {
  await browser.close().catch(() => {});
}
