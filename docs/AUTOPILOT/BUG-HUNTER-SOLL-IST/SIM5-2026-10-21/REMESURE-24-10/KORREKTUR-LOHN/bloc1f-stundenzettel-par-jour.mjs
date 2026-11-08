// ============================================================
//  SIM5 · KORREKTUR-LOHN · BLOC 1 f — LE STUNDENZETTEL, JOUR PAR JOUR
//
//  LA QUESTION DU 288 € EST RÉSOLUE, ET SANS DÉFAUT : la case de filtre
//  « nur aktuelle & kommende » (AbwesenheitenView.jsx:450, par défaut COCHÉE)
//  ne cachait rien de novembre — mais en la décochant j'ai lu la table
//  ENTIÈRE, et la section dit maintenant « URLAUB (GENEHMIGT) (4) » :
//    Cem 10.11 · Benoit 13.11 · Cem 16.11 · **Benoit 25.11**
//  Benoit a donc bien DEUX jours. 2 × 8 h × 18 € = 288,00 € : la paie a raison.
//  Le quatrième Antrag n'existait pas quand j'ai lu l'écran la première fois.
//
//  CE QUI RESTE À MESURER, ET C'EST LE PLUS UTILE : la granularité du JOUR.
//  L'attendu ① du semeur — « le jour n'apparaît PAS en heures travaillées » —
//  n'est tenu pour l'instant qu'AU MOIS. Le Stundenzettel (onglet Nachweis)
//  est bâti sur `kategorienAusDaten` (nachweis.js:1152), la MÊME fonction qui
//  fabrique les journées payées : s'il nomme les journées, l'attendu ① se
//  ferme au jour, et je vois de mes yeux QUELS jours la paie compte.
//
//  POURQUOI MES PASSES 15, 16 ET 19 N'Y ARRIVAIENT PAS : l'onglet a ses
//  propres sélecteurs (NachweisTab.jsx:297 Mitarbeiter, :305 mois), et ce ne
//  sont PAS des <select> — `JosanWahl` est une liste maison : un bouton
//  `.jw-knopf` qui ouvre une feuille `[role=listbox]` de `[role=option]`
//  (JosanWahl.jsx:209-222). Ma passe 19 cherchait `document.querySelectorAll
//  ("select")` et en trouvait ZÉRO : ce n'était pas un écran muet, c'était mon
//  sélecteur qui ne savait pas lire cet écran. Cinquième fois dans cette
//  campagne que le gabarit me prend ; cinquième fois que je le relève AVANT
//  de conclure quoi que ce soit de son silence.
//
//  LECTURE SEULE. Ouvrir une liste et y choisir une ligne ne change aucune
//  donnée. Masquage : des tiers, rien ne sort — ni nom, ni montant.
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";
import { resoudreCheminChromium } from "../../scripts/sim5/comptes.mjs";
import { ouvrirCompteS3, STAGING } from "../../scripts/s3/porte-s3.mjs";
import { ankommen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const SORTIE = "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/REMESURE-24-10/KORREKTUR-LOHN";
const CIBLES = [
  { nom: "Benoit Muster", jours_attendus: ["13.11", "25.11"], grundlohn_nu: 18, attendu_euro: 288 },
  { nom: "Cem Muster", jours_attendus: ["10.11", "16.11"], grundlohn_nu: 19, attendu_euro: 304 },
  { nom: "Daria Muster", jours_attendus: ["11.11"], grundlohn_nu: 17, attendu_euro: 0 },
];

const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
const abandonsGarde = [];
const journalPage = { console_erreurs: [], requetes_echouees: [] };
const r = { par_sujet: {} };
try {
  const { page } = await ouvrirCompteS3(browser, "p-rolle-lohn", {
    ligne: "S2", melde: (n) => abandonsGarde.push({ methode: n.methode, host: n.host, chemin: n.pfad }),
  });
  page.on("console", (m) => { if (m.type() === "error") journalPage.console_erreurs.push(m.text().slice(0, 300)); });
  page.on("requestfailed", (q) => journalPage.requetes_echouees.push({ methode: q.method(), url: q.url().split("?")[0], echec: (q.failure() || {}).errorText }));

  await ankommen(page, STAGING, "/lohnauto", { timeoutMs: 90000 });
  await page.waitForTimeout(10000);
  r.build_servi = await page.evaluate(() => { const s = [...document.scripts].map((x) => x.src).find((u) => /index-.*\.js$/.test(u || "")); return s ? s.split("/").pop() : null; });
  const moisLohn = () => page.evaluate(() => [...document.querySelectorAll(".sec-t")].map((e) => e.textContent.trim()).find((x) => /PRÜFASSISTENT/.test(x)) || null);
  let m = await moisLohn();
  for (let i = 0; i < 3 && !/2026-11/.test(String(m)); i++) {
    await page.evaluate(() => { const c = [...document.querySelectorAll("button")].find((e) => !e.disabled && /^[›▶>]$/.test((e.textContent || "").trim())); if (c) c.click(); });
    await page.waitForTimeout(5000); m = await moisLohn();
  }
  r.mois_lohn = m;
  r.onglet_ouvert = await page.evaluate(() => { const b = [...document.querySelectorAll("div.seg2 button")].find((x) => x.textContent.trim() === "Nachweis"); if (!b) return false; b.click(); return true; });
  await page.waitForTimeout(6000);

  /** Les listes maison de l'écran, relevées AVANT d'y toucher. */
  r.listes_relevees = await page.evaluate(() => [...document.querySelectorAll("button.jw-knopf")].map((b, i) => ({ i, texte: (b.textContent || "").trim().slice(0, 50), ancre: b.getAttribute("data-anker") })));

  /** Choisir `valeur` dans la liste maison dont le bouton porte `test`. */
  const choisirDansJw = async (testBouton, testOption) => {
    const ouvre = await page.evaluate((t) => {
      const b = [...document.querySelectorAll("button.jw-knopf")].find((x) => new RegExp(t, "i").test((x.textContent || "").trim()));
      if (!b) return { ok: false, grund: `aucun bouton .jw-knopf ne correspond à /${t}/`, vus: [...document.querySelectorAll("button.jw-knopf")].map((x) => (x.textContent || "").trim().slice(0, 40)) };
      b.click(); return { ok: true, bouton: (b.textContent || "").trim().slice(0, 50) };
    }, testBouton);
    if (!ouvre.ok) return ouvre;
    await page.waitForTimeout(1200);
    const clique = await page.evaluate((t) => {
      const o = [...document.querySelectorAll('[role="listbox"] [role="option"]')].find((x) => new RegExp(t, "i").test((x.textContent || "").trim()));
      if (!o) return { ok: false, grund: `aucune option ne correspond à /${t}/`, options: [...document.querySelectorAll('[role="listbox"] [role="option"]')].map((x) => (x.textContent || "").trim().slice(0, 30)).slice(0, 12) };
      const txt = (o.textContent || "").trim().slice(0, 40); o.click(); return { ok: true, option: txt };
    }, testOption);
    await page.waitForTimeout(4500);
    return { ...ouvre, ...clique };
  };

  for (const c of CIBLES) {
    const bloc = {};
    bloc.choix_du_mitarbeiter = await choisirDansJw("Mitarbeiter wählen|Muster|Beispiel", c.nom);
    bloc.choix_du_mois = await choisirDansJw("Oktober|November|20\\d\\d", "November");
    const lu = await page.evaluate(() => {
      const tables = [...document.querySelectorAll("table")].map((t) => ({
        entete: [...t.querySelectorAll("thead th, thead td")].map((e) => (e.textContent || "").trim()),
        lignes: [...t.querySelectorAll("tbody tr")].map((tr) => [...tr.children].map((td) => (td.textContent || "").trim().slice(0, 40))),
      })).filter((t) => t.lignes.length);
      return { nb_tables: tables.length, tables, titres: [...document.querySelectorAll(".sec-t")].map((e) => e.textContent.trim()).slice(0, 8), texte: (document.body.innerText || "").replace(/\s+/g, " ") };
    });
    // On ne garde QUE les tables qui parlent de jours ou de catégories : rien
    // d'un tiers ne peut s'y trouver (le Nachweis est le document d'UN homme).
    bloc.titres = lu.titres;
    bloc.jours_de_novembre_cites = ["10.11", "11.11", "13.11", "16.11", "25.11"].filter((j) => lu.texte.includes(j));
    bloc.categories_citees = ["Urlaub", "Krank", "UP", "Feiertag", "Büro", "AZK"].filter((k) => lu.texte.includes(k));
    bloc.tables = lu.tables.filter((t) => /Tag|Datum|Kategorie|Stunden|Art|von|bis/i.test((t.entete || []).join(" ")) || t.lignes.some((l) => l.some((x) => /\d\d\.\d\d/.test(x)))).slice(0, 4);
    bloc.euros_cites = (lu.texte.match(/\d{1,3}(?:\.\d{3})*,\d{2}\s?€/g) || []).slice(0, 12);
    bloc.jugement = {
      jours_attendus: c.jours_attendus,
      tous_les_jours_attendus_sont_nommes: c.jours_attendus.every((j) => bloc.jours_de_novembre_cites.includes(j)),
      aucun_jour_etranger: bloc.jours_de_novembre_cites.every((j) => c.jours_attendus.includes(j)),
      attendu_euro_au_grundlohn_NU: c.attendu_euro,
      attendu_si_la_regle_payait_le_taux_COMPOSE: c.nom === "Benoit Muster" ? 304 : c.nom === "Cem Muster" ? 336 : 0,
    };
    r.par_sujet[c.nom] = bloc;
  }

  const resultat = {
    schema: "sim5-korrektur-lohn-bloc1f-stundenzettel-par-jour-v1", ligne: "KORREKTUR-LOHN", konto: "p-rolle-lohn",
    niveau_preuve: "BROWSER_STAGING", staging: STAGING, t0: new Date().toISOString(),
    objet: "fermer l'attendu ① du semis AU JOUR (et non plus au mois) en faisant nommer par l'app les journées qu'elle compte, et vérifier à l'écran que l'absence payée vaut le Grundlohn NU et non le taux composé",
    le_288_est_resolu: "AUCUN DÉFAUT : la case « nur aktuelle & kommende » décochée, la section dit « URLAUB (GENEHMIGT) (4) » — Benoit porte un SECOND congé le 25.11.26, posé après ma première lecture. 2 × 8 h × 18 € = 288,00 €",
    la_regle_du_taux_NU: "si l'absence payée valait le taux COMPOSÉ (Grundlohn + Zusatz de fonction), Cem ferait 2 × 8 × 21 = 336,00 € et Benoit 2 × 8 × 19 = 304,00 €. Mesuré : 304,00 € et 288,00 €, c'est-à-dire 19 € et 18 € — les Grundlöhne NUS. `kategorienLohn` (lohn.js:1090-1113) est donc vérifié À L'ÉCRAN, pas seulement lu au code",
    ...r, ecritures_de_donnee_de_ce_run: 0, journal_page: journalPage, abandons_garde_reseau: abandonsGarde,
  };
  mkdirSync(SORTIE, { recursive: true });
  writeFileSync(`${SORTIE}/20-bloc1f-stundenzettel-par-jour.json`, JSON.stringify(resultat, null, 1), "utf8");
  console.log("écrit:", `${SORTIE}/20-bloc1f-stundenzettel-par-jour.json`);
  console.log(JSON.stringify({ listes: r.listes_relevees, par_sujet: r.par_sujet }, null, 1).slice(0, 9000));
  console.log("console erreurs:", journalPage.console_erreurs.length, "| requêtes échouées:", journalPage.requetes_echouees.length);
} finally { await browser.close().catch(() => {}); }
