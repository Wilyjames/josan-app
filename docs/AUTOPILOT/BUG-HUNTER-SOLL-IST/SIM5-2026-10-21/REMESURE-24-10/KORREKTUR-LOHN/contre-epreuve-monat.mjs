// ============================================================
//  SIM5 · KORREKTUR-LOHN · ⑥ CONTRE-ÉPREUVE DE L'ÉCART CANDIDAT
//  « DEUX ÉCRANS, DEUX VÉRITÉS SUR LE MÊME MOIS » (25.10.2026)
//
//  Ordre de le propriétaire relayé par d2 (« Lance tt ») : jouer la contre-épreuve du
//  scénario n°15 là où elle est jouable. Elle l'est ici, entièrement dans mon
//  périmètre et en lecture seule.
//
//  L'ÉCART CANDIDAT (ECARTS.jsonl, mesuré le 25.10) : l'onglet « Lohn-Monat »
//  de `/lohnauto` affiche 16 lignes de Mitarbeiter pour Oktober 2026, pendant
//  que `/monat` affiche « MITARBEITER (0) — STUNDEN & VERDIENST / Keine
//  Daten » pour ce même mois, et que `/durchfuehrung/kw43-2026` compte 27
//  Schichten terminées dedans.
//
//  CE QUE LA LECTURE DU CODE A CHANGÉ À LA QUESTION — et pourquoi la
//  contre-épreuve ne ressemble plus du tout à « relire le filtre » :
//   · j'avais réservé l'écart au motif d'un possible écart de PÉRIMÈTRE
//     (`scope_rule` de la fixture). Or `MonatView` (App.jsx:12580) fixe son
//     mois `mk` au mois courant, et la section « MONATSABSCHLUSS — Oktober
//     2026 » que j'ai lue reçoit précisément `monat={mk}` (l.12696) : le mois
//     affiché EST octobre. Le filtre de mois est donc hors de cause ;
//   · `MonatView` tire ses Einsätze de `allEinsaetze(data)` (l.12554) — les
//     semaines CHARGÉES dans l'état React, pas une requête de mois. Un écran
//     qui calcule un MOIS à partir des seules semaines déjà chargées
//     sous-compte par construction.
//  D'où un essai qui tranche, en trois temps, au lieu d'un verdict :
//   ① page fraîche → `/monat` : combien de Mitarbeiter ?
//   ② bouton « Gesamt » (mode `quartal`, l.12583 : plus aucun filtre de
//      mois) : si le compte reste à 0, ce n'est pas le mois ;
//   ③ charger des semaines en les VISITANT (`/durchfuehrung/kwNN-2026`), puis
//      revenir à `/monat` : si le compte MONTE, la cause est nommée — le mois
//      se calcule sur ce qui est chargé, et deux écrans du même profil
//      donnent deux chiffres selon ce que l'on a visité avant.
//
//  ET DANS LA MÊME CONNEXION, puisqu'elle est payée : S028 a-t-elle été posée
//  depuis cette nuit ? Si KW45 porte enfin des Schichten, les huit lignes du
//  scénario n°15 redeviennent mesurables et je le verrai tout de suite.
//
//  LECTURE SEULE. Les seuls gestes : naviguer, changer de mode, taper dans un
//  champ de RECHERCHE. Aucune écriture. Masquage : seuls mes cinq sujets sont
//  nommés ; des autres, un compte.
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

  /** L'état de l'écran `/monat` : son mode, son mois, et le compte que porte
   *  le titre de sa section (« MITARBEITER (n) »), lu dans le titre lui-même
   *  et non recompté par moi. */
  const lireMonat = () => page.evaluate(() => {
    const sec = [...document.querySelectorAll(".sec-t")].map((e) => e.textContent.trim());
    const t = sec.find((x) => /MITARBEITER/.test(x)) || null;
    const m = t && t.match(/\((\d+)\)/);
    const txt = document.body.innerText || "";
    return {
      sections: sec.slice(0, 8),
      titre_mitarbeiter: t,
      nb_mitarbeiter: m ? Number(m[1]) : null,
      mode_actif: (() => { const b = [...document.querySelectorAll("div.seg2 button")].find((x) => x.classList.contains("on")); return b ? b.textContent.trim() : null; })(),
      modes_offerts: [...document.querySelectorAll("div.seg2 button")].map((b) => b.textContent.trim()),
      abschluss: (sec.find((x) => /MONATSABSCHLUSS/.test(x)) || null),
      mois_cites: (txt.match(/\b(Juli|August|September|Oktober|November|Dezember)\s+20\d\d\b/g) || []).slice(0, 6),
      phrases_de_vide: [...document.querySelectorAll(".hint, .leer, .empty")].map((e) => e.textContent.trim()).filter((x) => /Keine Daten|Keine Status/i.test(x)).slice(0, 4),
    };
  });

  const etapes = [];

  // ① Page fraîche → /monat
  const a1 = await ankommen(page, STAGING, "/monat", { timeoutMs: 90000 });
  await page.waitForTimeout(7000);
  etapes.push({ etape: "① page fraîche, /monat, mode par défaut", arrivee: a1, ...(await lireMonat()) });

  // ② Mode « Gesamt » : plus aucun filtre de mois (App.jsx:12583)
  const bascule = await page.evaluate(() => {
    const b = [...document.querySelectorAll("div.seg2 button")].find((x) => /Gesamt/i.test(x.textContent));
    if (!b) return { ok: false, grund: "bouton « Gesamt » introuvable" };
    b.click(); return { ok: true };
  });
  await page.waitForTimeout(5000);
  etapes.push({ etape: "② mode « Gesamt » (aucun filtre de mois)", bascule, ...(await lireMonat()) });

  // ③ Charger des semaines en les visitant, puis revenir à /monat
  const semainesVisitees = [];
  for (const kw of ["kw40-2026", "kw41-2026", "kw42-2026", "kw43-2026", "kw44-2026"]) {
    const a = await ankommen(page, STAGING, `/durchfuehrung/${kw}`, { timeoutMs: 90000 });
    await page.waitForTimeout(4500);
    semainesVisitees.push({ kw, arrivee_ok: a && a.ok, beendete: await page.evaluate(() => { const s = [...document.querySelectorAll(".sec-t")].find((e) => /BEENDETE/.test(e.textContent)); return s ? s.textContent.trim() : null; }) });
  }
  const a3 = await ankommen(page, STAGING, "/monat", { timeoutMs: 90000 });
  await page.waitForTimeout(7000);
  etapes.push({ etape: "③ après avoir VISITÉ KW40→KW44, retour /monat (mode par défaut)", arrivee: a3, semaines_visitees: semainesVisitees, ...(await lireMonat()) });
  const bascule2 = await page.evaluate(() => {
    const b = [...document.querySelectorAll("div.seg2 button")].find((x) => /Gesamt/i.test(x.textContent));
    if (!b) return { ok: false }; b.click(); return { ok: true };
  });
  await page.waitForTimeout(5000);
  etapes.push({ etape: "③bis après visite des semaines, mode « Gesamt »", bascule: bascule2, ...(await lireMonat()) });

  // ---------- L'AUTRE ÉCRAN, pour la comparaison à périmètre nommé ----------
  await ankommen(page, STAGING, "/lohnauto", { timeoutMs: 90000 });
  await page.waitForTimeout(9000);
  const lohnMonat = await page.evaluate((sujets) => {
    const lignes = [...document.querySelectorAll('[data-anker="lohn.monat-zeile"]')];
    const nomDe = (tr) => { const b = tr.querySelector("td.b") || tr.children[0]; return b ? ([...b.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).filter(Boolean).join(" ").trim() || (b.textContent || "").trim().split("\n")[0].trim()) : ""; };
    const tous = lignes.map(nomDe);
    return {
      build_servi: (() => { const s = [...document.scripts].map((x) => x.src).find((u) => /index-.*\.js$/.test(u || "")); return s ? s.split("/").pop() : null; })(),
      sections: [...document.querySelectorAll(".sec-t")].map((e) => e.textContent.trim()),
      nb_lignes: lignes.length,
      nb_tiers: tous.filter((n) => !sujets.some((s) => n.includes(s))).length,
      mes_sujets: tous.filter((n) => sujets.some((s) => n.includes(s))),
    };
  }, SUJETS);

  // ---------- S028 a-t-elle été posée depuis cette nuit ? ----------
  const s028 = [];
  for (const kw of ["kw45-2026", "kw46-2026"]) {
    const a = await ankommen(page, STAGING, `/unbest/${kw}`, { timeoutMs: 90000 });
    await page.waitForTimeout(5000);
    s028.push({
      kw, arrivee_ok: a && a.ok,
      ...(await page.evaluate((sujets) => {
        const txt = document.body.innerText || "";
        return {
          sections: [...document.querySelectorAll(".sec-t")].map((e) => e.textContent.trim()).slice(0, 6),
          phrases_de_vide: [...document.querySelectorAll(".hint, .leer, .empty")].map((e) => e.textContent.trim()).filter((x) => /Keine Schichten|Keine offenen|Noch nichts/i.test(x)).slice(0, 4),
          mes_sujets_cites: sujets.filter((s) => txt.includes(s)),
        };
      }, SUJETS)),
    });
  }

  const n1 = etapes[0].nb_mitarbeiter, n2 = etapes[1].nb_mitarbeiter, n3 = etapes[2].nb_mitarbeiter, n4 = etapes[3].nb_mitarbeiter;
  const monteApresVisite = (n3 != null && n1 != null && n3 > n1) || (n4 != null && n2 != null && n4 > n2);
  const verdict = monteApresVisite
    ? "ÉCART CONFIRMÉ, ET SA CAUSE EST NOMMÉE : le compte de /monat MONTE après la simple VISITE de semaines. L'écran calcule donc un MOIS à partir des seules semaines chargées dans l'état React (allEinsaetze(data), App.jsx:12554), pas d'une lecture du mois. Deux écrans du même profil rendent deux chiffres pour le même mois selon ce que l'on a consulté avant — ce n'est pas un écart de périmètre au sens de scope_rule, c'est une source incomplète."
    : (n2 === 0 && n1 === 0
      ? "ÉCART CONFIRMÉ MAIS CAUSE NON ÉTABLIE : /monat reste à 0 même en mode « Gesamt » (aucun filtre de mois) ET après visite des semaines, alors que l'onglet Lohn-Monat porte ses lignes et que les semaines visitées portent des Schichten terminées. Le filtre de mois et le chargement paresseux sont tous deux écartés ; la cause reste à trouver."
      : "À RELIRE : les comptes ne se comportent pas comme les deux hypothèses le prévoyaient, voir les quatre étapes.");

  const resultat = {
    schema: "sim5-korrektur-lohn-contre-epreuve-monat-v1", ligne: "KORREKTUR-LOHN", konto: "p-rolle-lohn",
    niveau_preuve: "BROWSER_STAGING", staging: STAGING, t0: new Date().toISOString(),
    ordre: "le propriétaire via d2, 25.10 ~07h55 UTC (« Lance tt ») : jouer la contre-épreuve du scénario n°15 là où elle est jouable",
    ecart_sous_contre_epreuve: "ABW-LOHN-MONAT-ZWEI-SCHIRME-OKTOBER-01",
    build_servi: lohnMonat.build_servi,
    hypotheses_testees: {
      H1_filtre_de_mois: "écartée par lecture de code AVANT l'essai : MonatView fixe mk au mois courant (App.jsx:12580) et la section MONATSABSCHLUSS reçoit monat={mk} — le mois lu à l'écran EST octobre ; l'essai la re-écarte par le mode « Gesamt », qui retire tout filtre de mois (l.12583)",
      H2_source_incomplete: "MonatView tire ses Einsätze de allEinsaetze(data) — les semaines CHARGÉES dans l'état React (App.jsx:12554) — et non d'une requête de mois ; testée en VISITANT KW40→KW44 avant de revenir",
    },
    etapes, comptes: { etape1_fraiche: n1, etape2_gesamt: n2, etape3_apres_visite: n3, etape4_apres_visite_gesamt: n4 },
    autre_ecran_lohn_monat: lohnMonat,
    verdict,
    s028_re_verifiee: s028,
    ecritures_de_donnee_de_ce_run: 0,
    journal_page: journalPage, abandons_garde_reseau: abandonsGarde,
  };
  mkdirSync(SORTIE, { recursive: true });
  writeFileSync(`${SORTIE}/10-contre-epreuve-monat.json`, JSON.stringify(resultat, null, 1), "utf8");
  console.log("écrit:", `${SORTIE}/10-contre-epreuve-monat.json`);
  console.log(JSON.stringify({
    build: lohnMonat.build_servi,
    etapes: etapes.map((e) => ({ etape: e.etape, mode: e.mode_actif, titre: e.titre_mitarbeiter, n: e.nb_mitarbeiter, abschluss: e.abschluss, mois: e.mois_cites, vide: e.phrases_de_vide, semaines: e.semaines_visitees })),
    comptes: resultat.comptes,
    lohn_monat: { nb_lignes: lohnMonat.nb_lignes, mes_sujets: lohnMonat.mes_sujets, sections: lohnMonat.sections },
    verdict,
    s028: s028.map((x) => ({ kw: x.kw, sections: x.sections, vide: x.phrases_de_vide, mes_sujets: x.mes_sujets_cites })),
  }, null, 1));
  console.log("console erreurs:", journalPage.console_erreurs.length, "| requêtes échouées:", journalPage.requetes_echouees.length);
} finally {
  await browser.close().catch(() => {});
}
