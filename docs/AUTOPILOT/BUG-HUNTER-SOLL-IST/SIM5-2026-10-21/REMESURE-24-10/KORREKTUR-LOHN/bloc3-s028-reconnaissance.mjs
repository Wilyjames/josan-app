// ============================================================
//  SIM5 · KORREKTUR-LOHN · BLOC 3 — S028, RECONNAISSANCE AVANT TOUT GESTE
//
//  MANDAT. le propriétaire, 25.10 : « Fait s028 tu as mon approbation.. u dois faire tt
//  ce que u as a faire / U as ma signature » et « u peux semer ds le staging
//  pour faire tes test ». C'est la seule raison pour laquelle j'ouvre ici un
//  compte qui n'est pas le mien : sans ce mot, mon cadre me l'interdit.
//
//  UN FAIT QU'IL N'AVAIT PAS QUAND IL A SIGNÉ, et que je dis avant d'agir :
//  à 09:03 ce matin, la ligne `sim5-kw45-deblocage` a rendu que la KW45 blanche
//  est le symptôme du défaut de persistance DÉJÀ DÉCLARÉ, et elle a ARRÊTÉ son
//  semis pour ne pas fabriquer un « faux vert ». Et ma propre mesure du bloc 2
//  montre que S028 ne suffirait pas : la chaîne est affecter → statuer →
//  constater → CONFIRMER, et 326 postes nommés portent ZÉRO confirmation.
//
//  DONC L'ORDRE PRUDENT, ET IL EST ENTIÈREMENT DANS CE QUI M'EST AUTORISÉ :
//  je RECONNAIS d'abord, je ne pose rien. Trois questions, trois mesures :
//   ① le « Nur Lesen » disparaît-il avec ce compte ? (sinon rien n'est posable
//      par personne de ma main, et la question du semis est close d'elle-même) ;
//   ② la ligne de poste vide offre-t-elle une prise pour NOMMER quelqu'un, et
//      mes cinq sujets sont-ils dans ses options ? ;
//   ③ le mur des qualifications se dit-il ICI, à l'affectation — et avec quels
//      mots ? Un refus motivé est une mesure, et c'est même la conduite que la
//      source prescrit (p.2 : « notez simplement le repère de l'étape et ce qui
//      bloque »).
//
//  JE N'ÉCRIS RIEN DANS CETTE PASSE. Aucun champ rempli, aucun Speichern. Un
//  observatoire compte toute requête d'écriture et le rendu doit afficher zéro
//  écriture de ma main. Si la reconnaissance dit que c'est posable, je décide
//  ENSUITE, et je le dirai avant de le faire.
//
//  JE PRÉVIENS S1 DANS CE FICHIER : j'ouvre p-rolle-einsatzleiter le 25.10 à
//  l'heure dite ci-dessous, sur ordre signé. Le refresh token tourne à chaque
//  chargement (porte-s3.mjs:63) : si une session S1 était vivante, elle devra
//  se reconnecter. Ma session est la plus courte possible.
//
//  Masquage : ni nom de tiers, ni Baustelle, ni montant.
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
const ecrituresVues = [];
const r = {};
try {
  const { page } = await ouvrirCompteS3(browser, COMPTE, {
    ligne: "S1", melde: (n) => abandonsGarde.push({ methode: n.methode, host: n.host, chemin: n.pfad }),
  });
  page.on("console", (m) => { if (m.type() === "error") journalPage.console_erreurs.push(m.text().slice(0, 300)); });
  page.on("requestfailed", (q) => journalPage.requetes_echouees.push({ methode: q.method(), url: q.url().split("?")[0], echec: (q.failure() || {}).errorText }));
  page.on("request", (q) => { if (["PATCH", "PUT", "DELETE"].includes(q.method()) && /\/rest\/v1\//.test(q.url())) ecrituresVues.push({ methode: q.method(), url: q.url().split("?")[0] }); });

  await ankommen(page, STAGING, "/plan/kw45-2026", { timeoutMs: 120000 });
  await page.waitForTimeout(12000);
  r.build_servi = await page.evaluate(() => { const s = [...document.scripts].map((x) => x.src).find((u) => /index-.*\.js$/.test(u || "")); return s ? s.split("/").pop() : null; });

  // ① Le « Nur Lesen » est-il encore là ?
  r.q1_droit_d_ecrire = await page.evaluate(() => {
    const bod = document.body.innerText || "";
    return {
      nur_lesen_present: bod.includes("Nur Lesen") || bod.includes("nur lesen"),
      mots_de_refus: ["Nur Lesen", "keine Berechtigung", "nicht berechtigt", "gesperrt", "Schreibrechte"].filter((m) => bod.includes(m)),
      cartes: document.querySelectorAll('[data-anker="wochenplan.karte"]').length,
      boutons_d_ecriture: [...document.querySelectorAll("button")].map((b) => ({ t: (b.textContent || "").trim().slice(0, 34), off: !!b.disabled }))
        .filter((b) => /Speichern|Neue|Schicht|Hinzu|Personal|Übernehmen/i.test(b.t)).slice(0, 12),
    };
  });

  // ② Monter un Kasten (clic d'affichage) et relever les prises des lignes de poste.
  if (r.q1_droit_d_ecrire.cartes) {
    await page.evaluate(() => { const c = document.querySelector('[data-anker="wochenplan.karte"]'); if (c) c.click(); });
    await page.waitForTimeout(6000);
    r.q2_prises_du_kasten = await page.evaluate((sujets) => {
      const k2 = [...document.querySelectorAll('[data-anker^="k2-"]')];
      const selects = [...document.querySelectorAll("select")];
      const avecSujet = selects.filter((s) => [...s.options].some((o) => sujets.includes(o.textContent.trim())));
      const fn = document.querySelector('[data-anker="k2-funktion"]');
      return {
        prises_k2: k2.length,
        ancres: [...new Set(k2.map((e) => e.getAttribute("data-anker")))],
        nb_selects_sur_la_page: selects.length,
        selects_proposant_un_de_mes_sujets: avecSujet.length,
        mes_sujets_proposes: [...new Set(avecSujet.flatMap((s) => [...s.options].map((o) => o.textContent.trim()).filter((t) => sujets.includes(t))))],
        k2_funktion: fn ? { desactive: !!fn.disabled, nb_options: fn.options ? fn.options.length : null, valeur: fn.value } : null,
        combien_k2_desactives: k2.filter((e) => e.disabled || e.readOnly).length,
      };
    }, SUJETS);
  }

  // ③ Le mur des qualifications se dit-il ici ?
  r.q3_mur_des_qualifications = await page.evaluate(() => {
    const bod = document.body.innerText || "";
    const mots = ["Prüfungsschein", "Qualifikation", "Zertifikat", "fehlt", "abgelaufen", "nicht qualifiziert", "darf nicht"];
    const trouves = mots.filter((m) => bod.includes(m));
    // le contexte de chaque mot, SANS nom : on coupe au mot et on garde 90 caractères
    const extraits = {};
    for (const m of trouves) {
      const i = bod.indexOf(m);
      extraits[m] = bod.slice(Math.max(0, i - 40), i + 90).replace(/\s+/g, " ");
    }
    return { mots_trouves: trouves, extraits, avertissements_de_carte: document.querySelectorAll(".wm-warn").length };
  });

  const resultat = {
    schema: "sim5-korrektur-lohn-bloc3-s028-reconnaissance-v1", ligne: "KORREKTUR-LOHN",
    konto_ouvert: COMPTE, konto_habituel: "p-rolle-lohn",
    mandat: "le propriétaire, 25.10 : « Fait s028 tu as mon approbation.. u dois faire tt ce que u as a faire / U as ma signature ». Sans ce mot je n'ouvre aucun compte qui n'est pas le mien",
    avis_a_S1: `j'ai ouvert ${COMPTE} le 25.10 (voir t0). Le refresh token Supabase tourne à chaque chargement (porte-s3.mjs:63) : si une session S1 était vivante sur ce compte, elle devra se reconnecter. Ma session a été la plus courte possible et n'a RIEN écrit`,
    niveau_preuve: "BROWSER_STAGING", staging: STAGING, t0: new Date().toISOString(),
    ce_que_cette_passe_fait: "une RECONNAISSANCE, sans aucune écriture : le droit d'écrire, les prises de la ligne de poste, et le mur des qualifications s'il se dit à l'affectation",
    ce_que_cette_passe_ne_fait_pas: "elle ne pose aucune Schicht, ne remplit aucun champ, ne clique aucun Speichern. La décision de semer vient APRÈS, en connaissance de ce qui est posable",
    le_fait_nouveau_que_je_signale: "à 09:03 ce matin la ligne sim5-kw45-deblocage a rendu que la KW45 blanche est le symptôme du défaut de persistance DÉJÀ DÉCLARÉ et a arrêté son semis pour ne pas fabriquer un faux vert ; et ma mesure du bloc 2 montre que S028 ne suffirait pas (326 postes nommés, 0 confirmation)",
    ...r,
    ecritures_reseau_de_ma_main: ecrituresVues, nb_ecritures: ecrituresVues.length,
    journal_page: journalPage, abandons_garde_reseau: abandonsGarde,
  };
  mkdirSync(SORTIE, { recursive: true });
  writeFileSync(`${SORTIE}/24-bloc3-s028-reconnaissance.json`, JSON.stringify(resultat, null, 1), "utf8");
  console.log("écrit:", `${SORTIE}/24-bloc3-s028-reconnaissance.json`);
  console.log(JSON.stringify(r, null, 1).slice(0, 6000));
  console.log("écritures PATCH/PUT/DELETE observées:", ecrituresVues.length);
  console.log("console erreurs:", journalPage.console_erreurs.length, "| requêtes échouées:", journalPage.requetes_echouees.length);
} finally { await browser.close().catch(() => {}); }
