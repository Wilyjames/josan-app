// ============================================================
//  SIM5 · KORREKTUR-LOHN · S028 (2/n) — LA CARTE, AVEC LE BON SÉLECTEUR
//
//  Ma passe précédente a rendu « 0 carte d'exercice » : c'était MON sélecteur
//  de titre, pas le terrain. Le titre de la Baustelle vit dans
//  `section.wm-linie > .wm-band > [data-anker="wochenplan.zeile"] > b.wm-zl-name`
//  (App.jsx:6810-6814), et la carte n°0 montée disait d'ailleurs la vérité par
//  son `data-baustelle` : « Musterstadt A - déroulement nominal ».
//  Septième relevé de gabarit de la campagne — et toujours la même règle :
//  on ne conclut JAMAIS du silence d'un écran avant d'avoir relevé sa forme.
//
//  CETTE PASSE N'ÉCRIT RIEN. Elle rend la carte complète : chaque ligne de
//  plan (Baustelle), chaque carte (jour, heure), chaque poste (fonction,
//  nommé ou « offen »). Avec elle je saurai EXACTEMENT où poser chacun de mes
//  cinq sujets selon sa fonction, sans deviner une seule prise.
//
//  Masquage : Musterstadt A/B/C sont les objets d'EXERCICE et se nomment ;
//  toute autre Baustelle est « ‹une autre Baustelle› », et aucun tiers nommé.
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";
import { resoudreCheminChromium } from "../../scripts/sim5/comptes.mjs";
import { ouvrirCompteS3, STAGING } from "../../scripts/s3/porte-s3.mjs";
import { ankommen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { SUJETS, FONCTION_ACTIVE } from "./lire-loehne.mjs";

const SORTIE = "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/REMESURE-24-10/KORREKTUR-LOHN";
const COMPTE = "p-rolle-einsatzleiter";

const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
const abandonsGarde = [];
const journalPage = { console_erreurs: [], requetes_echouees: [] };
const ecritures = [];
const r = {};
try {
  const { page } = await ouvrirCompteS3(browser, COMPTE, {
    ligne: "S1", melde: (n) => abandonsGarde.push({ methode: n.methode, host: n.host, chemin: n.pfad }),
  });
  page.on("console", (m) => { if (m.type() === "error") journalPage.console_erreurs.push(m.text().slice(0, 200)); });
  page.on("requestfailed", (q) => journalPage.requetes_echouees.push({ methode: q.method(), url: q.url().split("?")[0], echec: (q.failure() || {}).errorText }));
  page.on("request", (q) => { if (["PATCH", "PUT", "DELETE"].includes(q.method()) && /\/rest\/v1\//.test(q.url())) ecritures.push({ methode: q.method(), url: q.url().split("?")[0] }); });

  await ankommen(page, STAGING, "/plan/kw45-2026", { timeoutMs: 120000 });
  await page.waitForTimeout(13000);
  r.build_servi = await page.evaluate(() => { const s = [...document.scripts].map((x) => x.src).find((u) => /index-.*\.js$/.test(u || "")); return s ? s.split("/").pop() : null; });

  r.carte_du_terrain = await page.evaluate(() => {
    const exercice = (t) => /Musterstadt/i.test(String(t || ""));
    const lignes = [...document.querySelectorAll("section.wm-linie")].map((sec, li) => {
      const nom = ((sec.querySelector("b.wm-zl-name") || {}).textContent || "").trim();
      const cartes = [...sec.querySelectorAll('[data-anker="wochenplan.karte"]')].map((c) => ({
        heure: ((c.querySelector(".wm-zeit") || {}).textContent || "").trim(),
        equipe_vide: !!c.querySelector(".wm-crew-leer"),
        postes: [...c.querySelectorAll('[data-anker="wochenplan.besetzung"] .wm-crow')].map((l) => ({
          fonction: ((l.querySelector(".wm-fn") || {}).textContent || "").trim(),
          occupant: ((l.querySelector("b") || {}).textContent || "").trim(),
          libre: ((l.querySelector("b") || {}).textContent || "").trim().toLowerCase() === "offen" || l.classList.contains("offen"),
        })),
        confirmations: ((c.querySelector(".wm-conf") || {}).textContent || "").trim(),
        lacunes: ((c.querySelector('[data-anker="wochenplan.luecken"]') || {}).textContent || "").trim(),
      }));
      return { li, baustelle: exercice(nom) ? nom : (nom ? "‹une autre Baustelle›" : "‹sans nom›"), est_exercice: exercice(nom), nb_cartes: cartes.length, cartes: exercice(nom) ? cartes : undefined };
    });
    const ex = lignes.filter((l) => l.est_exercice);
    return {
      nb_lignes_de_plan: lignes.length,
      nb_lignes_d_exercice: ex.length,
      lignes_d_exercice: ex,
      autres_lignes: { nombre: lignes.length - ex.length, cartes_au_total: lignes.filter((l) => !l.est_exercice).reduce((a, b) => a + b.nb_cartes, 0) },
      postes_libres_d_exercice: ex.reduce((a, l) => a + (l.cartes || []).reduce((x, c) => x + c.postes.filter((p) => p.libre).length, 0), 0),
    };
  });

  const resultat = {
    schema: "sim5-korrektur-lohn-s028-02-carte-reelle-v1", ligne: "KORREKTUR-LOHN",
    konto_ouvert: COMPTE, konto_habituel: "p-rolle-lohn",
    niveau_preuve: "BROWSER_STAGING", staging: STAGING, t0: new Date().toISOString(),
    ma_correction_de_selecteur: "ma passe précédente a rendu « 0 carte d'exercice » : c'était mon sélecteur de titre, pas le terrain. Le nom de la Baustelle vit dans `b.wm-zl-name` (App.jsx:6814). Septième relevé de gabarit de la campagne",
    fonctions_de_mes_sujets: FONCTION_ACTIVE, mes_sujets: SUJETS,
    ...r,
    requetes_d_ecriture_observees: ecritures.length,
    journal_page: journalPage, abandons_garde_reseau: abandonsGarde,
  };
  mkdirSync(SORTIE, { recursive: true });
  writeFileSync(`${SORTIE}/29-s028-02-carte-reelle.json`, JSON.stringify(resultat, null, 1), "utf8");
  console.log("écrit:", `${SORTIE}/29-s028-02-carte-reelle.json`);
  console.log(JSON.stringify(r.carte_du_terrain, null, 1).slice(0, 7000));
} finally { await browser.close().catch(() => {}); }
