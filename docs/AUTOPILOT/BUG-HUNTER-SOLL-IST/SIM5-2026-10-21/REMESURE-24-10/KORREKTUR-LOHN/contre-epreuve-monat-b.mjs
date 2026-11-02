// ============================================================
//  SIM5 · KORREKTUR-LOHN · ⑥bis LE BON LEVIER POUR H2
//
//  Ma passe 10 a confirmé l'écart (`/monat` rend 0 Mitarbeiter dans QUATRE
//  états, quand l'onglet Lohn-Monat en rend 16 pour le même octobre et que
//  KW40-KW43 portent 84+35+27+27 Schichten terminées). Mais j'y ai écrit que
//  le chargement paresseux était « écarté », et C'ÉTAIT TROP FORT : j'avais
//  chargé les semaines en visitant `/durchfuehrung`, qui a sa propre lecture.
//  Rien ne dit qu'il remplit `data.weeks`, le tableau legacy que
//  `allEinsaetze` parcourt (`src/lib/woche.js:948`).
//
//  L'écran qui PORTE `data.weeks`, c'est le Wochenplan (`updateWeek`,
//  `saveWeekDebounced`, et son propre message « Diese Woche ist nicht mehr
//  geladen »). C'est donc lui qu'il faut visiter avant de revenir à `/monat`.
//
//  Et je resserre l'autre bout : `allEinsaetze` porte BIEN `monday`
//  (woche.js:948) et `MonatView` construit bien `dayDate(e.monday, e.tag)`
//  (App.jsx:12554) — la faute du n°33, « filtrer sur un champ qui n'existe
//  pas », documentée juste sous cette fonction, n'est donc PAS celle-ci. Il
//  reste trois candidats, et cet essai en tranche un.
//
//  LECTURE SEULE. Naviguer et changer de mode, rien d'autre.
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

  const lireMonat = () => page.evaluate(() => {
    const sec = [...document.querySelectorAll(".sec-t")].map((e) => e.textContent.trim());
    const t = sec.find((x) => /MITARBEITER/.test(x)) || null;
    const m = t && t.match(/\((\d+)\)/);
    return {
      titre_mitarbeiter: t, nb_mitarbeiter: m ? Number(m[1]) : null,
      mode_actif: (() => { const b = [...document.querySelectorAll("div.seg2 button")].find((x) => x.classList.contains("on")); return b ? b.textContent.trim() : null; })(),
      abschluss: sec.find((x) => /MONATSABSCHLUSS/.test(x)) || null,
      autres_sections: sec.filter((x) => !/MITARBEITER|MONATSABSCHLUSS/.test(x)).slice(0, 6),
    };
  });
  const gesamt = async () => {
    await page.evaluate(() => { const b = [...document.querySelectorAll("div.seg2 button")].find((x) => /Gesamt/i.test(x.textContent)); if (b) b.click(); });
    await page.waitForTimeout(4500);
    return lireMonat();
  };

  const etapes = [];
  // Témoin : page fraîche, sans avoir visité le Wochenplan.
  await ankommen(page, STAGING, "/monat", { timeoutMs: 90000 });
  await page.waitForTimeout(7000);
  etapes.push({ etape: "témoin — /monat sans Wochenplan visité", ...(await lireMonat()) });

  // Le bon levier : le Wochenplan, qui remplit `data.weeks`.
  const plans = [];
  for (const kw of ["kw40-2026", "kw41-2026", "kw42-2026", "kw43-2026"]) {
    const a = await ankommen(page, STAGING, `/plan/${kw}`, { timeoutMs: 90000 });
    await page.waitForTimeout(6000);
    plans.push({
      kw, arrivee_ok: a && a.ok, ursache: a && a.ursache, grund: a && a.grund,
      ...(await page.evaluate(() => ({
        chemin: location.pathname,
        kw_affichee: ((document.body.innerText || "").match(/\bKW\s?\d{1,2}\b/g) || []).slice(0, 3),
        // Le Wochenplan a-t-il vraiment des blocs à l'écran ? Sinon « visité »
        // ne veut pas dire « chargé ».
        nb_blocs: document.querySelectorAll("[class*='blk'], [class*='bloc'], .pl-zelle, table tbody tr").length,
        phrase_non_chargee: [...document.querySelectorAll(".hint, .toast, [class*='toast']")].map((e) => e.textContent.trim()).filter((t) => /nicht mehr geladen|nicht geladen/i.test(t)).slice(0, 2),
      }))),
    });
  }
  await ankommen(page, STAGING, "/monat", { timeoutMs: 90000 });
  await page.waitForTimeout(7000);
  etapes.push({ etape: "après Wochenplan KW40→KW43 visités — /monat, mode par défaut", ...(await lireMonat()) });
  etapes.push({ etape: "après Wochenplan visités — mode « Gesamt »", ...(await gesamt()) });

  const nT = etapes[0].nb_mitarbeiter, nA = etapes[1].nb_mitarbeiter, nG = etapes[2].nb_mitarbeiter;
  const monte = (nA != null && nT != null && nA > nT) || (nG != null && nT != null && nG > nT);
  const verdict = monte
    ? `H2 RETENUE — CAUSE ÉTABLIE. Le compte de /monat passe de ${nT} à ${Math.max(nA ?? 0, nG ?? 0)} après la seule VISITE du Wochenplan. /monat calcule donc un MOIS sur les semaines présentes dans data.weeks (allEinsaetze, src/lib/woche.js:948, lu par App.jsx:12554), et non sur une lecture du mois : son chiffre dépend de ce que l'utilisateur a consulté avant. L'onglet Lohn-Monat, lui, rend ses 16 lignes sans rien visiter. Deux écrans du même profil, deux vérités sur le même mois.`
    : `H2 ÉCARTÉE POUR DE BON, cette fois avec le bon levier : même après avoir visité le Wochenplan de KW40 à KW43, /monat reste à ${nA}. Ce n'est donc ni le filtre de mois (mode « Gesamt »), ni les semaines non chargées. L'écart reste CONFIRMÉ et sa cause reste à établir — elle est dans ce qui rend data.weeks ou dans le filtre e.wirk.zaehlt, pas dans l'absence de visite.`;

  const resultat = {
    schema: "sim5-korrektur-lohn-contre-epreuve-monat-v2", ligne: "KORREKTUR-LOHN", konto: "p-rolle-lohn",
    niveau_preuve: "BROWSER_STAGING", staging: STAGING, t0: new Date().toISOString(),
    ecart_sous_contre_epreuve: "ABW-LOHN-MONAT-ZWEI-SCHIRME-OKTOBER-01",
    correction_de_ma_passe_10: "j'y avais écrit que le chargement paresseux était « écarté » alors que j'avais chargé les semaines par /durchfuehrung, qui a sa propre lecture et ne remplit pas forcément data.weeks. Le bon levier est le Wochenplan. Cette passe le joue.",
    wochenplan_visites: plans, etapes,
    comptes: { temoin: nT, apres_wochenplan: nA, apres_wochenplan_gesamt: nG },
    verdict,
    ecritures_de_donnee_de_ce_run: 0,
    journal_page: journalPage, abandons_garde_reseau: abandonsGarde,
  };
  mkdirSync(SORTIE, { recursive: true });
  writeFileSync(`${SORTIE}/11-contre-epreuve-monat-wochenplan.json`, JSON.stringify(resultat, null, 1), "utf8");
  console.log("écrit:", `${SORTIE}/11-contre-epreuve-monat-wochenplan.json`);
  console.log(JSON.stringify({ plans: plans.map((p) => ({ kw: p.kw, chemin: p.chemin, ok: p.arrivee_ok, ursache: p.ursache, kw_affichee: p.kw_affichee, nb_blocs: p.nb_blocs, non_chargee: p.phrase_non_chargee })), etapes, comptes: resultat.comptes, verdict }, null, 1));
  console.log("console erreurs:", journalPage.console_erreurs.length, "| requêtes échouées:", journalPage.requetes_echouees.length);
} finally {
  await browser.close().catch(() => {});
}
