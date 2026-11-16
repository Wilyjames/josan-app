// ============================================================
//  SIM5 · KORREKTUR-LOHN · BLOC 1 e — QUELS JOURS, EXACTEMENT ?
//
//  CE QUI EST MESURÉ ET NE BOUGE PLUS :
//   · /abwesenheiten, « URLAUB (GENEHMIGT) (3) » : Cem 10.11 · Benoit 13.11 ·
//     Cem 16.11 — trois Anträge d'UN SEUL jour chacun.
//   · Les DEUX surfaces de paie, novembre, s'accordent entre elles :
//     Cem « 🏖 2 Urlaub » 304,00 € (= 16 h × 19 €, son Grundlohn NU) ;
//     Benoit « 🏖 2 Urlaub » 288,00 € (= 16 h × 18 €, le sien).
//
//  LE PROBLÈME : Cem a bien DEUX congés, mais Benoit n'en a qu'UN. La paie lui
//  en compte DEUX. Un jour de trop, 144,00 € de trop, sur un seul homme.
//
//  AVANT DE DÉCLARER QUOI QUE CE SOIT, je ferme les deux portes par lesquelles
//  mon propre relevé pourrait se tromper :
//
//   ① LE FILTRE DE L'ÉCRAN DES ABSENCES. `AbwesenheitenView.jsx:450` pose
//      `nurAktuelle = true` par défaut, et `Familie` (l.42) écarte alors les
//      lignes `status === "vorbei"` — AVANT de compter le titre (l.46). Le
//      « (3) » n'est donc PAS forcément le total. Je DÉCOCHE la case et je
//      relis la table ENTIÈRE, ligne par ligne, par ses `data-lbl`.
//      (Un Antrag passé ne peut pas payer novembre — mais je mesure au lieu
//      de le supposer : c'est exactement le genre de supposition qui m'a fait
//      déclarer un écart à retirer, hier.)
//
//   ② MON RELEVÉ PRÉCÉDENT ÉTAIT UNE FENÊTRE DE TEXTE autour d'un nom
//      (260 caractères avant, 420 après). Une quatrième ligne pouvait tomber
//      hors cadre. Ici je lis les `<tr>` de la table, pas un extrait.
//
//  ET JE DEMANDE À L'APP DE NOMMER LES JOURS. L'onglet Nachweis EST le
//  Stundenzettel : il est bâti sur `kategorienAusDaten`, la MÊME fonction qui
//  fabrique les journées payées (nachweis.js:1152). S'il nomme les deux jours
//  qu'il attribue à Benoit, la cause est tranchée sans une ligne de supposition.
//  Mes passes 15 et 16 lisaient cet onglet SANS avoir choisi personne : il a
//  son PROPRE sélecteur de Mitarbeiter (NachweisTab.jsx:297) et son propre
//  sélecteur de mois (l.305) — voilà pourquoi il ne citait aucun de mes sujets.
//
//  LECTURE SEULE. Décocher une case de FILTRE d'affichage et choisir dans deux
//  listes déroulantes ne change aucune donnée. Seuls mes sujets sont nommés.
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";
import { resoudreCheminChromium } from "../../scripts/sim5/comptes.mjs";
import { ouvrirCompteS3, STAGING } from "../../scripts/s3/porte-s3.mjs";
import { ankommen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { SUJETS } from "./lire-loehne.mjs";

const SORTIE = "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/REMESURE-24-10/KORREKTUR-LOHN";
const CIBLES = ["Benoit Muster", "Cem Muster"];
/** Un nom qui n'est pas des miens ne sort pas d'ici. */
const masque = (t) => {
  let s = String(t || "");
  // on ne masque qu'après avoir protégé les miens
  const garde = [];
  SUJETS.forEach((n, i) => { s = s.split(n).join(`\u0001${i}\u0001`); });
  s = s.replace(/\b[A-ZÄÖÜŞ][\wäöüßşğıç'’-]+(?:\s+[A-ZÄÖÜŞ][\wäöüßşğıç'’-]+){1,2}\b/g, (m) =>
    /^(MITARBEITER|VON|BIS|QUELLE|STATUS|URLAUB|KRANK|NICHT|STAGING|TEST|PDF|CSV)/i.test(m) ? m : "‹un tiers›");
  SUJETS.forEach((n, i) => { s = s.split(`\u0001${i}\u0001`).join(n); });
  void garde;
  return s;
};

const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
const abandonsGarde = [];
const journalPage = { console_erreurs: [], requetes_echouees: [] };
const r = {};
try {
  const { page } = await ouvrirCompteS3(browser, "p-rolle-lohn", {
    ligne: "S2", melde: (n) => abandonsGarde.push({ methode: n.methode, host: n.host, chemin: n.pfad }),
  });
  page.on("console", (m) => { if (m.type() === "error") journalPage.console_erreurs.push(m.text().slice(0, 300)); });
  page.on("requestfailed", (q) => journalPage.requetes_echouees.push({ methode: q.method(), url: q.url().split("?")[0], echec: (q.failure() || {}).errorText }));

  // ─────────────────────────────────────────────
  //  ① LA TABLE ENTIÈRE DES ABSENCES, FILTRE DÉCOCHÉ
  // ─────────────────────────────────────────────
  await ankommen(page, STAGING, "/abwesenheiten", { timeoutMs: 90000 });
  await page.waitForTimeout(9000);
  r.build_servi = await page.evaluate(() => { const s = [...document.scripts].map((x) => x.src).find((u) => /index-.*\.js$/.test(u || "")); return s ? s.split("/").pop() : null; });
  const lireFamilles = () => page.evaluate(() => {
    const out = [];
    for (const sec of document.querySelectorAll("section.sec")) {
      const t = (sec.querySelector(".sec-t") || {}).textContent || "";
      if (!/URLAUB|KRANK|NICHT VERFÜGBAR/.test(t)) continue;
      const lignes = [...sec.querySelectorAll("table.tbl tbody tr")].map((tr) => {
        const o = {};
        for (const td of tr.children) { const l = td.getAttribute("data-lbl"); o[l || `c${td.cellIndex}`] = (td.textContent || "").trim(); }
        return o;
      });
      out.push({ titre: t.trim(), nb_lignes_lues: lignes.length, lignes });
    }
    return out;
  });
  r.familles_filtre_ACTIF = await lireFamilles();
  const casePosee = await page.evaluate(() => {
    const cont = document.querySelector('[data-anker="abwesenheiten"]') || document;
    const c = [...cont.querySelectorAll('input[type="checkbox"]')].find((x) => x.checked);
    if (!c) return { ok: false, grund: "aucune case cochée trouvée dans le conteneur" };
    const etiquette = (c.closest("label") || {}).textContent || null;
    c.click();
    return { ok: true, etiquette: etiquette ? etiquette.trim().slice(0, 80) : null, apres: c.checked };
  });
  r.case_nurAktuelle = casePosee;
  await page.waitForTimeout(4000);
  r.familles_filtre_DECOCHE = await lireFamilles();

  // ─────────────────────────────────────────────
  //  ② LE STUNDENZETTEL NOMME SES JOURS
  // ─────────────────────────────────────────────
  await ankommen(page, STAGING, "/lohnauto", { timeoutMs: 90000 });
  await page.waitForTimeout(10000);
  const moisLohn = () => page.evaluate(() => [...document.querySelectorAll(".sec-t")].map((e) => e.textContent.trim()).find((x) => /PRÜFASSISTENT/.test(x)) || null);
  let m = await moisLohn();
  for (let i = 0; i < 3 && !/2026-11/.test(String(m)); i++) {
    await page.evaluate(() => { const c = [...document.querySelectorAll("button")].find((e) => !e.disabled && /^[›▶>]$/.test((e.textContent || "").trim())); if (c) c.click(); });
    await page.waitForTimeout(5000); m = await moisLohn();
  }
  r.mois_lohn = m;
  const ouvert = await page.evaluate(() => { const b = [...document.querySelectorAll("div.seg2 button")].find((x) => x.textContent.trim() === "Nachweis"); if (!b) return false; b.click(); return true; });
  r.onglet_nachweis_ouvert = ouvert;
  r.nachweis = {};
  if (ouvert) {
    await page.waitForTimeout(6000);
    r.selects_du_nachweis = await page.evaluate(() => [...document.querySelectorAll("select")].map((s, i) => ({ i, classe: (s.className || "").slice(0, 30), nb_options: s.options.length, premieres: [...s.options].slice(0, 4).map((o) => o.textContent.trim().slice(0, 30)), valeur: s.value })));
    for (const nom of CIBLES) {
      const choix = await page.evaluate((n) => {
        const s = [...document.querySelectorAll("select")].find((x) => [...x.options].some((o) => o.textContent.trim() === n));
        if (!s) return { ok: false, grund: `aucun select ne propose « ${n} »` };
        const o = [...s.options].find((x) => x.textContent.trim() === n);
        s.value = o.value;
        s.dispatchEvent(new Event("change", { bubbles: true }));
        return { ok: true, valeur_posee: s.value };
      }, nom);
      if (!choix.ok) { r.nachweis[nom] = choix; continue; }
      await page.waitForTimeout(5000);
      // le mois DU NACHWEIS, posé sur novembre par son propre select
      const moisChoisi = await page.evaluate(() => {
        const s = [...document.querySelectorAll("select")].find((x) => [...x.options].some((o) => /November|Oktober|2026-1/.test(o.textContent)));
        if (!s) return { ok: false, grund: "aucun select de mois" };
        const o = [...s.options].find((x) => /November/.test(x.textContent));
        if (!o) return { ok: false, grund: "novembre absent de la liste des mois", options: [...s.options].map((x) => x.textContent.trim()) };
        s.value = o.value; s.dispatchEvent(new Event("change", { bubbles: true }));
        return { ok: true, mois: o.textContent.trim() };
      });
      await page.waitForTimeout(5000);
      const lu = await page.evaluate(() => {
        const tables = [...document.querySelectorAll("table")].map((t) => ({
          entete: [...t.querySelectorAll("thead th, thead td")].map((e) => (e.textContent || "").trim()),
          lignes: [...t.querySelectorAll("tbody tr")].map((tr) => [...tr.children].map((td) => (td.textContent || "").trim().slice(0, 40))),
        })).filter((t) => t.lignes.length);
        return { nb_tables: tables.length, tables: tables.slice(0, 6), texte: (document.body.innerText || "").replace(/\s+/g, " ") };
      });
      const jours = ["10.11", "13.11", "16.11", "11.11", "2026-11-10", "2026-11-13", "2026-11-16"].filter((j) => lu.texte.includes(j));
      r.nachweis[nom] = {
        mois_du_nachweis: moisChoisi,
        jours_du_mois_cites: jours,
        categories_citees: ["Urlaub", "Krank", "UP", "Feiertag", "Büro", "AZK"].filter((c) => lu.texte.includes(c)),
        nb_tables: lu.nb_tables,
        tables: lu.tables.map((t) => ({ entete: t.entete, lignes: t.lignes.map((l) => l.map(masque)) })),
      };
    }
  }

  const resultat = {
    schema: "sim5-korrektur-lohn-bloc1e-quels-jours-v1", ligne: "KORREKTUR-LOHN", konto: "p-rolle-lohn",
    niveau_preuve: "BROWSER_STAGING", staging: STAGING, t0: new Date().toISOString(),
    question: "La paie compte DEUX jours d'Urlaub à Benoit Muster (288,00 € = 16 h × 18 €) là où l'écran des absences ne lui en connaît QU'UN (13.11.26). Quels deux jours la paie croit-elle ? Et la table des absences en cache-t-elle un, derrière son filtre `nurAktuelle` ?",
    sources_de_code: ["src/modules/abwesenheit/components/AbwesenheitenView.jsx:450 — nurAktuelle = true par défaut", ":42 — Familie écarte `status === \"vorbei\"` AVANT de compter", ":46 — le titre affiche `sichtbar.length`, donc le total FILTRÉ", "src/modules/lohn/components/NachweisTab.jsx:297 et :305 — le Nachweis a SES propres sélecteurs de Mitarbeiter et de mois", "src/modules/lohn/nachweis.js:1152-1180 — kategorienAusDaten, la source commune du Stundenzettel et des journées payées"],
    ...r, ecritures_de_donnee_de_ce_run: 0, journal_page: journalPage, abandons_garde_reseau: abandonsGarde,
  };
  mkdirSync(SORTIE, { recursive: true });
  writeFileSync(`${SORTIE}/19-bloc1e-quels-jours.json`, JSON.stringify(resultat, null, 1), "utf8");
  console.log("écrit:", `${SORTIE}/19-bloc1e-quels-jours.json`);
  console.log(JSON.stringify({ case: r.case_nurAktuelle, actif: r.familles_filtre_ACTIF, decoche: r.familles_filtre_DECOCHE }, null, 1).slice(0, 4000));
  console.log("--- NACHWEIS ---");
  console.log(JSON.stringify(r.nachweis, null, 1).slice(0, 5000));
  console.log("console erreurs:", journalPage.console_erreurs.length, "| requêtes échouées:", journalPage.requetes_echouees.length);
} finally { await browser.close().catch(() => {}); }
