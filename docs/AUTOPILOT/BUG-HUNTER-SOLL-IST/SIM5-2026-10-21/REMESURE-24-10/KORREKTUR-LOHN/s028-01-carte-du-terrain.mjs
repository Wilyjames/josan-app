// ============================================================
//  SIM5 · KORREKTUR-LOHN · S028 (1/n) — LA CARTE DU TERRAIN, AVANT D'ÉCRIRE
//
//  ORDRE. le propriétaire, 25.10, confirmé une seconde fois par d2 (verbatim relayé :
//  « Oui il doit faire le s028 au staging ») : poser S028 sur STAGING, puis
//  semer les huit situations sur un MÊME Mitarbeiter, puis jouer les lignes une
//  par une contre la règle gravée de la ligne ③. Staging uniquement, chaque
//  écriture consignée, poussée après chaque bloc.
//
//  LE SOLL DE S028, LU À LA SOURCE (paket/02-SOLL-144-ETAPES.json, page 11) —
//  je ne l'invente pas, et ses sujets sont précisément MES CINQ :
//   ACTION : « Choisissez chaque salarié et sa fonction, dont la Sakra si
//     nécessaire. Complétez les besoins matériels et mit Auto. Vérifiez les
//     alertes de qualification, formation, absence, disponibilité et
//     chevauchement. Sur B, repérez le salarié de réserve avant de lui confier
//     une mission. »   ui_entry : « Wochenplan → Baustelle → personnes et
//     détail de Schicht »
//   P01 la bonne personne et la bonne fonction sur chaque journée
//   P02 matériel et mit Auto conservés comme besoins/affectations
//   P03 les alertes lisibles et leur origine vérifiable
//   P04 la réserve de B repérée AVANT attribution
//   N01 une cellule du plan ne confirme PAS livraison matérielle
//   N02 elle ne réserve NI logement NI réponse salarié
//
//  CETTE PASSE N'ÉCRIT RIEN. Elle dresse la carte : quelles cartes de KW45
//  portent Musterstadt A / B / C, quel jour, quelles lignes de poste avec
//  quelle fonction, et laquelle attend un nom. Sans cette carte, écrire serait
//  deviner — et j'ai déjà payé une fois aujourd'hui le prix d'un sélecteur
//  qui devine (une ligne de poste supprimée, réparée et consignée).
//
//  RÈGLE DE FER DÉSORMAIS : prise NOMMÉE uniquement. Aucun `closest()`, aucun
//  « premier bouton trouvé », aucun focus sur un champ de nom hors du geste
//  délibéré d'affectation. Le bouton 🗑 `kasten.person-loeschen` ne doit JAMAIS
//  entrer dans un sélecteur de cette ligne de mesure.
//
//  Masquage : Musterstadt A/B/C sont les objets d'EXERCICE et se nomment ;
//  toute autre Baustelle et tout tiers sont réduits à une étiquette.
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

  // ① Les lignes/Baustellen de la semaine, par leur sommaire (`wp-l-…`) et
  //    par les en-têtes de carte. Lecture pure.
  r.inventaire = await page.evaluate(() => {
    const exercice = (t) => /Musterstadt|Muster/i.test(String(t || ""));
    const etiquette = (t) => (exercice(t) ? String(t).trim().slice(0, 40) : (String(t || "").trim() ? "‹une autre Baustelle›" : ""));
    const cartes = [...document.querySelectorAll('[data-anker="wochenplan.karte"]')];
    const parBaustelle = {};
    const liste = cartes.map((c, i) => {
      // le titre vit sur les prises k2 de la carte quand elle est montée ;
      // sinon dans l'en-tête de la ligne du plan. On prend ce qui est là.
      const entete = c.closest("[id^=wp-l-]") || c.parentElement;
      const titreBrut = (entete && entete.querySelector(".wp-l-t, .wm-linie, h3, .sec-t") || {}).textContent || "";
      const t = etiquette(titreBrut);
      parBaustelle[t || "‹sans titre›"] = (parBaustelle[t || "‹sans titre›"] || 0) + 1;
      return {
        i,
        baustelle: t || null,
        est_exercice: exercice(titreBrut),
        heure: ((c.querySelector(".wm-zeit") || {}).textContent || "").trim(),
        equipe_vide: !!c.querySelector(".wm-crew-leer"),
        postes: [...c.querySelectorAll('[data-anker="wochenplan.besetzung"] .wm-crow')].map((l) => ({
          fonction: ((l.querySelector(".wm-fn") || {}).textContent || "").trim(),
          nom_ou_offen: ((l.querySelector("b") || {}).textContent || "").trim(),
        })),
        confirmations: ((c.querySelector(".wm-conf") || {}).textContent || "").trim(),
        nb_lacunes: ((c.querySelector('[data-anker="wochenplan.luecken"]') || {}).textContent || "").trim(),
      };
    });
    return {
      nb_cartes: cartes.length,
      cartes_par_baustelle: parBaustelle,
      cartes_d_exercice: liste.filter((x) => x.est_exercice),
      nb_cartes_d_exercice: liste.filter((x) => x.est_exercice).length,
      echantillon_des_autres: liste.filter((x) => !x.est_exercice).slice(0, 4),
      sommaire_des_lignes: [...document.querySelectorAll("[id^=wp-l-]")].map((e) => etiquette((e.querySelector(".wp-l-t, h3") || {}).textContent || e.id.replace("wp-l-", ""))).slice(0, 20),
    };
  });

  // ② La carte n°0 montée : le détail des lignes de poste, avec leur jour et
  //    leur fonction — la prise exacte dont j'aurai besoin pour écrire.
  await page.evaluate(() => { const c = document.querySelector('[data-anker="wochenplan.karte"]'); if (c) c.click(); });
  await page.waitForTimeout(6500);
  r.detail_carte_0 = await page.evaluate((info) => {
    const { sujets } = info;
    const champs = [...document.querySelectorAll('[data-anker="k2-gemeldet-feld"]')];
    const fns = [...document.querySelectorAll('[data-anker="k2-funktion"]')];
    return {
      lignes: fns.map((s) => ({
        fonction: s.value, zeile: s.getAttribute("data-zeile"),
        tag: String(s.getAttribute("data-tag")).slice(0, 15),
        baustelle: /Musterstadt|Muster/i.test(s.getAttribute("data-baustelle") || "") ? s.getAttribute("data-baustelle") : (s.getAttribute("data-baustelle") ? "‹une autre Baustelle›" : null),
      })),
      champs_de_nom: champs.map((e) => {
        const enveloppe = e.closest('[data-anker="k2-gemeldet"]');
        return {
          valeur: e.value, vide: !String(e.value || "").trim(),
          zeile: enveloppe ? enveloppe.getAttribute("data-zeile") : null,
          tag: enveloppe ? String(enveloppe.getAttribute("data-tag")).slice(0, 15) : null,
          desactive: !!e.disabled,
        };
      }),
      // P02 : les prises du matériel et de « mit Auto »
      prises_materiel: [...document.querySelectorAll('[data-anker^="k2-material"], [data-anker="wochenplan.material"], [data-anker="wochenplan.material.name"]')].map((e) => e.getAttribute("data-anker")),
      cases_du_kasten: [...document.querySelectorAll(".k2-marke input[type=checkbox]")].map((e) => ({ ancre: e.getAttribute("data-anker"), cochee: e.checked, etiquette: ((e.closest("label") || {}).textContent || "").trim().slice(0, 40) })),
      // P03 : les alertes présentes
      alertes: { wm_warn: document.querySelectorAll(".wm-warn").length, chips_rouges: document.querySelectorAll(".wchip.red").length, chips_ambre: document.querySelectorAll(".wchip.amber").length },
      mes_sujets_cites_sur_l_ecran: sujets.filter((s) => (document.body.innerText || "").includes(s)),
    };
  }, { sujets: SUJETS });

  const resultat = {
    schema: "sim5-korrektur-lohn-s028-01-carte-du-terrain-v1", ligne: "KORREKTUR-LOHN",
    konto_ouvert: COMPTE, konto_habituel: "p-rolle-lohn",
    ordre: "le propriétaire, 25.10, confirmé une 2e fois via d2 : « Oui il doit faire le s028 au staging ». Staging uniquement, chaque écriture consignée, poussée après chaque bloc",
    niveau_preuve: "BROWSER_STAGING", staging: STAGING, t0: new Date().toISOString(),
    soll_de_S028_lu_a_la_source: {
      fichier: "docs/.../SIM5-2026-10-21/paket/02-SOLL-144-ETAPES.json",
      page_source: 11,
      action: "Choisissez chaque salarié et sa fonction, dont la Sakra si nécessaire. Complétez les besoins matériels et mit Auto. Vérifiez les alertes de qualification, formation, absence, disponibilité et chevauchement. Sur B, repérez le salarié de réserve avant de lui confier une mission.",
      ui_entry: "Wochenplan → Baustelle → personnes et détail de Schicht",
      assertions: { "P01": "la bonne personne et la bonne fonction sur chaque journée", "P02": "matériel et mit Auto conservés comme besoins/affectations", "P03": "les alertes lisibles et leur origine vérifiable", "P04": "la réserve de B repérée AVANT attribution", "N01": "une cellule du plan ne confirme PAS livraison matérielle", "N02": "elle ne réserve NI logement NI réponse salarié" },
      sujets: ["M01", "M02", "M03", "M04", "M05"],
    },
    fonctions_de_mes_sujets: FONCTION_ACTIVE,
    cette_passe_n_ecrit_rien: "elle dresse la carte du terrain. Écrire sans elle serait deviner — et j'ai déjà payé aujourd'hui le prix d'un sélecteur qui devine",
    regle_de_fer: "prise NOMMÉE uniquement ; aucun closest(), aucun « premier bouton trouvé » ; le bouton 🗑 `kasten.person-loeschen` n'entre dans aucun sélecteur de cette ligne",
    ...r,
    requetes_d_ecriture_observees: ecritures.length,
    journal_page: journalPage, abandons_garde_reseau: abandonsGarde,
  };
  mkdirSync(SORTIE, { recursive: true });
  writeFileSync(`${SORTIE}/28-s028-01-carte-du-terrain.json`, JSON.stringify(resultat, null, 1), "utf8");
  console.log("écrit:", `${SORTIE}/28-s028-01-carte-du-terrain.json`);
  console.log(JSON.stringify(r, null, 1).slice(0, 7000));
} finally { await browser.close().catch(() => {}); }
