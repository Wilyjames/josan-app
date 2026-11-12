// ============================================================
//  SIM5 · KORREKTUR-LOHN · BLOC 3 b — MES SUJETS SONT-ILS OFFERTS À L'AFFECTATION ?
//
//  ACQUIS DU BLOC 3 : avec p-rolle-einsatzleiter, le « Nur Lesen » disparaît,
//  les boutons « ＋ Schicht » sont actifs, AUCUN champ `k2-*` n'est désactivé
//  (contre 7 avec mon compte), `k2-funktion` est vivant avec 20 options, et le
//  mot « Prüfungsschein » n'apparaît PAS sur KW45 — le mur des qualifications
//  ne se dresse pas à l'affectation de cette semaine.
//
//  CE QUI DÉCIDE MAINTENANT, et personne ne l'a mesuré jusqu'ici : la cellule
//  de nom est un `NamensWahl` (ancres `k2-gemeldet` / `k2-abgerechnet`,
//  App.jsx:10846 et 10856) dont les entrées viennent de
//  `maEintraegeFuer(pd.funktion)` — donc **filtrées par la fonction de la
//  ligne** — et dont chaque choix passe par une porte, `pruefe =
//  zellePruefen(bi, pi, d, "gemeldet", wert)`.
//
//  DEUX QUESTIONS, ET LA RÉPONSE DÉCIDE DE TOUT LE RESTE :
//   ① un de mes cinq sujets est-il OFFERT dans la liste d'une ligne dont la
//      fonction est la sienne (100 SI ou 150 SA, et KW45 réclame justement
//      « 150 SA · Name fehlt » et « 100 SI · Name fehlt ») ?
//   ② la liste porte-t-elle, à côté de son nom, une marque de refus ou
//      d'avertissement — Zertifikat abgelaufen, ArbZG, double affectation ?
//
//  OUVRIR UNE LISTE N'EST PAS ÉCRIRE. Je ne choisis rien, je ne valide rien :
//  je relève ce que la liste CONTIENT, puis je la referme par Échap.
//  L'observatoire compte les PATCH/PUT/DELETE et le rendu doit les montrer.
//
//  Masquage : des autres entrées de la liste, un NOMBRE et rien d'autre.
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";
import { resoudreCheminChromium } from "../../scripts/sim5/comptes.mjs";
import { ouvrirCompteS3, STAGING } from "../../scripts/s3/porte-s3.mjs";
import { ankommen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { SUJETS } from "./lire-loehne.mjs";

const SORTIE = "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/REMESURE-24-10/KORREKTUR-LOHN";
const COMPTE = "p-rolle-einsatzleiter";

const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
const abandonsGarde = [];
const journalPage = { console_erreurs: [], requetes_echouees: [] };
const ecritures = [];
const r = { cartes_examinees: [] };
try {
  const { page } = await ouvrirCompteS3(browser, COMPTE, {
    ligne: "S1", melde: (n) => abandonsGarde.push({ methode: n.methode, host: n.host, chemin: n.pfad }),
  });
  page.on("console", (m) => { if (m.type() === "error") journalPage.console_erreurs.push(m.text().slice(0, 300)); });
  page.on("requestfailed", (q) => journalPage.requetes_echouees.push({ methode: q.method(), url: q.url().split("?")[0], echec: (q.failure() || {}).errorText }));
  page.on("request", (q) => { if (["PATCH", "PUT", "DELETE"].includes(q.method()) && /\/rest\/v1\//.test(q.url())) ecritures.push({ methode: q.method(), url: q.url().split("?")[0] }); });

  await ankommen(page, STAGING, "/plan/kw45-2026", { timeoutMs: 120000 });
  await page.waitForTimeout(12000);
  r.build_servi = await page.evaluate(() => { const s = [...document.scripts].map((x) => x.src).find((u) => /index-.*\.js$/.test(u || "")); return s ? s.split("/").pop() : null; });

  // Parcourir les premières cartes jusqu'à en trouver une dont une ligne
  // porte 100 SI ou 150 SA — les fonctions de mes sujets.
  const nbCartes = await page.evaluate(() => document.querySelectorAll('[data-anker="wochenplan.karte"]').length);
  r.nb_cartes = nbCartes;
  for (let i = 0; i < Math.min(nbCartes, 6) && !r.liste_relevee; i++) {
    const monte = await page.evaluate((idx) => {
      document.querySelectorAll('[data-b3]').forEach((e) => e.removeAttribute("data-b3"));
      const c = [...document.querySelectorAll('[data-anker="wochenplan.karte"]')][idx];
      if (!c) return { ok: false };
      c.setAttribute("data-b3", "1"); c.click(); return { ok: true };
    }, i);
    if (!monte.ok) continue;
    await page.waitForTimeout(5500);
    const etat = await page.evaluate(() => {
      const fns = [...document.querySelectorAll('[data-anker="k2-funktion"]')].map((s, j) => ({ j, valeur: s.value, tag: s.getAttribute("data-tag"), zeile: s.getAttribute("data-zeile") }));
      const prises = [...document.querySelectorAll('[data-anker="k2-gemeldet"]')].map((e, j) => ({ j, tag: e.getAttribute("data-tag"), zeile: e.getAttribute("data-zeile"), tagName: e.tagName.toLowerCase(), classe: (e.className || "").slice(0, 40) }));
      return { fonctions_des_lignes: fns, prises_de_nom: prises };
    });
    r.cartes_examinees.push({ carte: i, ...etat });
    // La ligne qui réclame une de MES fonctions
    const cible = (etat.fonctions_des_lignes || []).findIndex((f) => ["100 SI", "150 SA"].includes(String(f.valeur).trim()));
    if (cible < 0) continue;
    // Ouvrir la liste de noms de CETTE ligne — un clic d'OUVERTURE, pas un choix.
    // NamensWahl.jsx:224-234 : la liste s'ouvre au FOCUS du champ
    // `${anker}-feld` (role=combobox), pas par un bouton. Je focalise, je lis,
    // je referme — je ne TAPE rien : taper filtrerait la liste et je veux la
    // voir telle que l'app la propose.
    const ouvre = await page.evaluate((idx) => {
      const champs = [...document.querySelectorAll('[data-anker="k2-gemeldet-feld"]')];
      const ch = champs[idx];
      if (!ch) return { ok: false, grund: `aucun champ k2-gemeldet-feld à l'index ${idx}`, nb_champs: champs.length };
      ch.focus();
      return { ok: true, valeur_actuelle: ch.value, place_holder: ch.getAttribute("placeholder"), desactive: !!ch.disabled, lecture_seule: !!ch.readOnly };
    }, cible);
    if (!ouvre.ok) { r.echec_ouverture = ouvre; continue; }
    await page.waitForTimeout(2500);
    r.liste_relevee = await page.evaluate((sujets) => {
      const feuille = document.querySelector('[data-anker="k2-gemeldet-liste"]') || document.querySelector("ul.nwahl-liste");
      if (!feuille) return { ouverte: false, grund: "aucune liste `k2-gemeldet-liste` ouverte après le focus" };
      const lignes = [...feuille.querySelectorAll('li[role="option"], li.nwahl-zeile')];
      const textes = lignes.map((l) => (l.innerText || l.textContent || "").replace(/\s+/g, " ").trim());
      const miens = textes.filter((t) => sujets.some((s) => t.includes(s)));
      return {
        ouverte: true, nb_entrees: lignes.length,
        mes_sujets_offerts: miens,
        nb_autres_entrees: lignes.length - miens.length,
        marques_sur_mes_sujets: lignes.filter((l) => sujets.some((s) => (l.innerText || "").includes(s))).map((l) => ({
          entree: (l.innerText || "").replace(/\s+/g, " ").trim().slice(0, 160),
          classe_fremd: l.classList.contains("nwahl-fremd"),
          art: l.getAttribute("data-art"),
          marque: (l.querySelector('[data-anker="k2-gemeldet-marke"]') || {}).textContent || null,
          motif_de_la_marque: (l.querySelector('[data-anker="k2-gemeldet-marke"]') || {}).getAttribute ? l.querySelector('[data-anker="k2-gemeldet-marke"]').getAttribute("data-grund") : null,
          infobulle: l.getAttribute("title"),
          porte_un_avertissement: /⚠|abgelaufen|Zert|ArbZG|Doppel|gesperrt|nicht/.test(l.innerText || ""),
        })),
        refus_de_la_porte: (document.querySelector('[data-anker="k2-gemeldet-refus"]') || {}).textContent || null,
        combien_marques_fremd_en_tout: lignes.filter((l) => l.classList.contains("nwahl-fremd")).length,
        vocabulaire_de_refus_dans_la_liste: ["abgelaufen", "Zert", "ArbZG", "gesperrt", "nicht qualifiziert", "Prüfungsschein", "nicht für diese Funktion"].filter((m) => (feuille.innerText || "").includes(m)),
      };
    }, SUJETS);
    r.ligne_ciblee = { index: cible, fonction: etat.fonctions_des_lignes[cible] };
    await page.keyboard.press("Escape").catch(() => {});
    await page.waitForTimeout(800);
  }

  const resultat = {
    schema: "sim5-korrektur-lohn-bloc3b-sujets-offerts-v1", ligne: "KORREKTUR-LOHN",
    konto_ouvert: COMPTE, konto_habituel: "p-rolle-lohn",
    mandat: "le propriétaire, 25.10 : « Fait s028 tu as mon approbation.. u as ma signature »",
    niveau_preuve: "BROWSER_STAGING", staging: STAGING, t0: new Date().toISOString(),
    question: "un de mes cinq sujets est-il OFFERT à l'affectation sur une ligne dont la fonction est la sienne, et la liste porte-t-elle une marque de refus à côté de son nom ?",
    ce_que_cette_passe_fait: "elle OUVRE une liste de noms et relève ce qu'elle contient, puis la referme par Échap. Aucun choix, aucune validation, aucune écriture",
    source_de_la_liste: "App.jsx:10846 — <NamensWahl anker=\"k2-gemeldet\" eintraege={maEintraegeFuer(pd.funktion)} pruefe={zellePruefen(...)} /> : les entrées sont filtrées par la FONCTION de la ligne, et chaque choix passe par une porte",
    ...r,
    ecritures_reseau_de_ma_main: ecritures, nb_ecritures: ecritures.length,
    journal_page: journalPage, abandons_garde_reseau: abandonsGarde,
  };
  mkdirSync(SORTIE, { recursive: true });
  writeFileSync(`${SORTIE}/25-bloc3b-mes-sujets-sont-ils-offerts.json`, JSON.stringify(resultat, null, 1), "utf8");
  console.log("écrit:", `${SORTIE}/25-bloc3b-mes-sujets-sont-ils-offerts.json`);
  console.log(JSON.stringify({ nb_cartes: r.nb_cartes, ligne_ciblee: r.ligne_ciblee, liste: r.liste_relevee, echec: r.echec_ouverture, cartes: r.cartes_examinees.slice(0, 2) }, null, 1).slice(0, 6000));
  console.log("écritures PATCH/PUT/DELETE:", ecritures.length);
  console.log("console erreurs:", journalPage.console_erreurs.length, "| requêtes échouées:", journalPage.requetes_echouees.length);
} finally { await browser.close().catch(() => {}); }
