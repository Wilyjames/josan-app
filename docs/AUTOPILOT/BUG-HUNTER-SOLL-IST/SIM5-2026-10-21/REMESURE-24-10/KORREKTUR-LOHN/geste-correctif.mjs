// ============================================================
//  SIM5 · KORREKTUR-LOHN · ② LE GESTE, PAR L'ÉCRAN ET RIEN D'AUTRE (24.10.2026)
//
//  Les deux écarts portent sur de la DONNÉE D'EXERCICE, pas sur le SOLL
//  (`paket/03-FIXTURE-5-MA.json#payment_parameters.function_bonus_sources`
//  dit, mot pour mot : « global 150 SA +2 EUR et 100 SI +1 EUR ; M05
//  surcharge individuelle 150 SA +3 EUR ; aucun taux explicite de fonction ne
//  doit masquer cette composition »). Ils se corrigent donc par le geste
//  métier normal du profil Lohn, à l'écran `/loehne`, exactement comme un
//  Lohn-Manager le ferait : AUCUN SQL, aucune écriture directe au magasin,
//  aucune bascule globale, aucun autre champ que les deux nommés ici.
//
//  TROIS CHAMPS, UN PAR UN, CHACUN RELU PAR RECHARGEMENT :
//   ① catalogue FUNKTIONSZUSATZ, colonne « 100 SI » : 0 → 1
//   ②a Elena Beispiel, cellule de taux FIXE « 150 SA » : 3 → vide
//   ②b Elena Beispiel, ligne « ± Zusätze », colonne « 150 SA » : vide → 3
//
//  POURQUOI UN PAR UN, ET UN RECHARGEMENT ENTRE CHAQUE. `setZusatz` /
//  `setLohnSatz` / `setMaZusatz` (App.jsx l.14039-14049) construisent tous
//  leur écriture sur le `sd` du DERNIER RENDU, puis `setStammdaten` dépose un
//  INSTANTANÉ ENTIER par `letzteSchreibfolge`, qui remplace ce qui attend par
//  la valeur la plus récente. Deux saisies rapprochées issues du même rendu
//  périmé se marchent donc dessus, et la seconde efface la première EN
//  SILENCE — c'est la famille d'`ABW-PLAN-CHAMPS-PERDUS-01` (consignes,
//  22.10 12 h 40), et c'est la cause la plus probable de l'état trouvé
//  aujourd'hui (« 150 SA passé à +2, 100 SI resté à 0 » : la moitié d'une
//  correction, exactement la signature de ce défaut). Je ne la reproduis pas :
//  un champ, une écriture, un rechargement, une relecture.
//
//  ET LA RELECTURE EST LE JUGE. Une écriture confirmée qui ne persiste pas
//  n'est PAS un fait d'environnement (consignes, 22.10 12 h 40) : si un champ
//  revient à sa valeur d'avant après rechargement, le geste n'a pas corrigé
//  une donnée — il a DÉMONTRÉ un défaut de code, et ce script le dit.
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";
import { resoudreCheminChromium } from "../../scripts/sim5/comptes.mjs";
import { ouvrirCompteS3, STAGING } from "../../scripts/s3/porte-s3.mjs";
import { ankommen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { lireLoehne, juger, attendreLoehne, SOLL } from "./lire-loehne.mjs";

const SORTIE = "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/REMESURE-24-10/KORREKTUR-LOHN";
const LIGNE_GARDE = "S2";   // voir contre-epreuve.mjs : p-rolle-lohn, transféré de S2, et aucun autre compte
const SUJET = "Elena Beispiel";

/** Pose un attribut repère sur l'input VISÉ et rend ce qu'il porte AVANT le
 *  geste. Repérer par le DOM (et pas par un n-ième `nth-child` écrit à la
 *  main) rend la preuve vérifiable : le fichier dit l'en-tête de la colonne
 *  touchée, pas seulement son numéro. L'attribut n'est pas une donnée de
 *  l'app : il vit dans la page, jamais dans le magasin. */
async function viser(page, cible) {
  return await page.evaluate((c) => {
    document.querySelectorAll("[data-korrektur-lohn]").forEach((e) => e.removeAttribute("data-korrektur-lohn"));
    const tables = [...document.querySelectorAll("table.tbl.loehne")];
    const ent = (t) => [...t.querySelectorAll("thead th")].map((th) => th.getAttribute("title") || th.textContent.trim());
    let input = null, entete = null, contexte = null;
    if (c.quoi === "catalogue") {
      const t = tables[0];
      if (!t) return { ok: false, grund: "table du catalogue introuvable" };
      const h = ent(t); const i = h.indexOf(c.fonction);
      if (i < 0) return { ok: false, grund: `colonne « ${c.fonction} » absente du catalogue (${h.join(" | ")})` };
      input = [...t.querySelectorAll("tbody tr:first-child input.inp.cell.lohn")][i];
      entete = h[i]; contexte = "FUNKTIONSZUSATZ (€/h) — Ausgangswert, 1re table .tbl.loehne";
    } else {
      const t = tables[tables.length - 1];
      if (!t) return { ok: false, grund: "table par Mitarbeiter introuvable" };
      const h = ent(t); const i = h.indexOf(c.fonction);
      if (i < 0) return { ok: false, grund: `colonne « ${c.fonction} » absente de la table par Mitarbeiter` };
      const lignes = [...t.querySelectorAll("tbody > tr")];
      const k = lignes.findIndex((tr) => {
        const b = tr.querySelector("td.b"); if (!b) return false;
        return [...b.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join(" ").trim() === c.sujet;
      });
      if (k < 0) return { ok: false, grund: `ligne « ${c.sujet} » introuvable` };
      if (c.quoi === "taux_fixe") {
        input = lignes[k].children[i] && lignes[k].children[i].querySelector("input");
        contexte = `STUNDENLÖHNE — ${c.sujet}, cellule de TAUX FIXE de la fonction`;
      } else {
        const det = lignes[k + 1];
        if (!det || !det.classList.contains("lm-det")) return { ok: false, grund: "la ligne « ± Zusätze » du sujet n'est pas dépliée" };
        // La ligne dépliée commence par le libellé (colSpan 5) : la colonne de
        // fonction d'indice i de l'en-tête y est en position i - 3.
        input = det.children[i - 3] && det.children[i - 3].querySelector("input");
        contexte = `STUNDENLÖHNE — ${c.sujet}, ligne « ± Zusätze dieses Mitarbeiters (€/h) »`;
      }
      entete = h[i];
    }
    if (!input) return { ok: false, grund: "l'input visé est introuvable à cette position" };
    if (input.disabled) return { ok: false, grund: "l'input visé est DÉSACTIVÉ (droit d'écriture absent sur cet écran)" };
    input.setAttribute("data-korrektur-lohn", "cible");
    return { ok: true, entete, contexte, valeur_avant: input.value, title_avant: input.getAttribute("title"), placeholder_avant: input.getAttribute("placeholder") };
  }, cible);
}

/** Déplie la ligne « ± Zusätze » du SEUL sujet visé (le bouton de SA ligne,
 *  App.jsx l.14158) — pas celui qui déplie les 126 Mitarbeiter de la maison.
 *  Geste d'affichage : il n'écrit rien. */
async function deplierSujet(page, sujet) {
  const r = await page.evaluate((s) => {
    const t = [...document.querySelectorAll("table.tbl.loehne")].pop();
    for (const tr of t.querySelectorAll("tbody > tr")) {
      const b = tr.querySelector("td.b"); if (!b) continue;
      const nom = [...b.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join(" ").trim();
      if (nom !== s) continue;
      const btn = b.querySelector("button.linkbtn");
      if (!btn) return { ok: false, grund: "bouton « ± Zusätze » absent de la ligne du sujet" };
      btn.setAttribute("data-korrektur-deplier", "1");
      return { ok: true, titre_bouton: btn.getAttribute("title"), texte_bouton: btn.textContent.trim() };
    }
    return { ok: false, grund: `ligne « ${s} » introuvable` };
  }, sujet);
  if (!r.ok) return r;
  await page.click('[data-korrektur-deplier="1"]');
  await page.waitForTimeout(1200);
  const depliee = await page.evaluate((s) => {
    const t = [...document.querySelectorAll("table.tbl.loehne")].pop();
    const lignes = [...t.querySelectorAll("tbody > tr")];
    const k = lignes.findIndex((tr) => {
      const b = tr.querySelector("td.b"); if (!b) return false;
      return [...b.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join(" ").trim() === s;
    });
    return k >= 0 && !!(lignes[k + 1] && lignes[k + 1].classList.contains("lm-det"));
  }, sujet);
  return { ...r, depliee };
}

const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
const abandonsGarde = [];
const journalPage = { console_erreurs: [], requetes_echouees: [] };
const pas = [];
try {
  const { page } = await ouvrirCompteS3(browser, "p-rolle-lohn", {
    ligne: LIGNE_GARDE, melde: (n) => abandonsGarde.push({ methode: n.methode, host: n.host, chemin: n.pfad }),
  });
  page.on("console", (m) => { if (m.type() === "error") journalPage.console_erreurs.push(m.text().slice(0, 300)); });
  page.on("requestfailed", (r) => journalPage.requetes_echouees.push({ methode: r.method(), url: r.url().split("?")[0], echec: (r.failure() || {}).errorText }));

  /** Un pas = arriver sur un écran FRAIS, viser UN champ, le saisir, attendre,
   *  puis RECHARGER et relire. Le verdict du pas est la relecture, jamais la
   *  disparition du champ de l'écran. */
  async function faireUnPas({ id, intitule, cible, valeur, deplier = false }) {
    const arr = await ankommen(page, STAGING, "/loehne", { timeoutMs: 90000 });
    const pose = await attendreLoehne(page);
    if (!pose.pose) { pas.push({ id, intitule, ok: false, grund: `écran /loehne non posé : ${JSON.stringify(pose)}`, arrivee: arr }); return false; }
    const verrou = await page.evaluate(() => { const d = document.querySelector('[data-anker="loehne-nur-lesen"]'); return d ? d.textContent.trim() : null; });
    if (verrou) { pas.push({ id, intitule, ok: false, grund: `écran en lecture seule : « ${verrou} » — aucun geste tenté`, arrivee: arr }); return false; }
    let depliage = null;
    if (deplier) {
      depliage = await deplierSujet(page, SUJET);
      if (!depliage.depliee) { pas.push({ id, intitule, ok: false, grund: `la ligne « ± Zusätze » ne s'est pas dépliée : ${JSON.stringify(depliage)}` }); return false; }
    }
    const vise = await viser(page, cible);
    if (!vise.ok) { pas.push({ id, intitule, ok: false, grund: vise.grund, depliage }); return false; }

    const avantToasts = await page.evaluate(() => [...document.querySelectorAll(".toast, [class*='toast']")].map((t) => t.textContent.trim()).filter(Boolean));
    const t0 = Date.now();
    // Le geste métier : on saisit dans le champ, puis on QUITTE le champ —
    // `spur` écrit la ligne de Verlauf au `onBlur` (App.jsx l.14035-14038),
    // et un Lohn-Manager quitte toujours sa cellule.
    await page.click('[data-korrektur-lohn="cible"]');
    await page.fill('[data-korrektur-lohn="cible"]', String(valeur));
    await page.evaluate(() => document.querySelector('[data-korrektur-lohn="cible"]').blur());
    await page.waitForTimeout(9000);
    const apresToasts = await page.evaluate(() => [...document.querySelectorAll(".toast, [class*='toast']")].map((t) => t.textContent.trim()).filter(Boolean));
    const valeurEcran = await page.evaluate(() => { const e = document.querySelector('[data-korrektur-lohn="cible"]'); return e ? e.value : null; });

    // LA RELECTURE PAR RECHARGEMENT — le seul juge (consignes, 22.10 12 h 40).
    const arr2 = await ankommen(page, STAGING, "/loehne", { timeoutMs: 90000 });
    const pose2 = await attendreLoehne(page);
    let depliage2 = null;
    if (deplier) depliage2 = await deplierSujet(page, SUJET);
    const vise2 = await viser(page, cible);
    const persiste = vise2.ok && String(vise2.valeur_avant) === String(valeur);
    pas.push({
      id, intitule, ok: persiste,
      champ: { contexte: vise.contexte, entete_colonne: vise.entete, sujet: cible.sujet || null },
      valeur_avant_geste: vise.valeur_avant, title_avant_geste: vise.title_avant,
      valeur_saisie: String(valeur), valeur_a_lecran_apres_saisie: valeurEcran,
      attente_ms: Date.now() - t0,
      toasts_avant: avantToasts, toasts_apres: apresToasts,
      rechargement: { arrivee: arr2, ecran_pose: pose2.pose, depliage: depliage2 },
      valeur_apres_rechargement: vise2.ok ? vise2.valeur_avant : null,
      title_apres_rechargement: vise2.ok ? vise2.title_avant : null,
      relecture_grund: vise2.ok ? null : vise2.grund,
      verdict: persiste ? "PERSISTE — donnée d'exercice corrigée par l'écran"
        : "NE PERSISTE PAS — écriture confirmée sans effet : défaut de code candidat (consignes 22.10 12 h 40)",
      arrivee: arr,
    });
    return persiste;
  }

  // ① L'écart du catalogue global. Un seul champ, et on relit.
  await faireUnPas({
    id: "GESTE-1-CATALOGUE-100SI", valeur: 1,
    intitule: "catalogue FUNKTIONSZUSATZ, colonne « 100 SI » : 0 → 1 (SOLL de la fixture : global 100 SI +1 EUR)",
    cible: { quoi: "catalogue", fonction: "100 SI" },
  });

  // ②a Retirer le taux FIXE d'Elena sur 150 SA — c'est lui qui masque la
  //    composition (« aucun taux explicite de fonction ne doit masquer cette
  //    composition »). Un champ vidé HÉRITE : Grundlohn + Zusatz.
  await faireUnPas({
    id: "GESTE-2A-ELENA-TAUX-FIXE-RETIRE", valeur: "",
    intitule: "Elena Beispiel, cellule de taux FIXE « 150 SA » : 3 → vide (le +3 n'est pas un taux, c'est un Zusatz)",
    cible: { quoi: "taux_fixe", sujet: SUJET, fonction: "150 SA" },
  });

  // ②b Poser le +3 là où la fixture le met : la surcharge INDIVIDUELLE.
  await faireUnPas({
    id: "GESTE-2B-ELENA-ZUSATZ-INDIVIDUEL", valeur: 3, deplier: true,
    intitule: "Elena Beispiel, ligne « ± Zusätze », colonne « 150 SA » : vide → 3 (SOLL : M05 surcharge individuelle +3 EUR)",
    cible: { quoi: "zusatz_individuel", sujet: SUJET, fonction: "150 SA" },
  });

  const resultat = {
    schema: "sim5-korrektur-lohn-geste-v1", ligne: "KORREKTUR-LOHN", konto: "p-rolle-lohn",
    niveau_preuve: "BROWSER_STAGING", staging: STAGING, t0: new Date().toISOString(),
    ordre: "correction de la DONNÉE d'exercice par l'écran /loehne, geste métier du profil Lohn ; aucun SQL, aucune écriture directe au magasin, aucune bascule globale",
    soll_source: "paket/03-FIXTURE-5-MA.json#payment_parameters.function_bonus_sources",
    soll: SOLL, champs_touches: 3,
    pas, journal_page: journalPage, abandons_garde_reseau: abandonsGarde,
  };
  mkdirSync(SORTIE, { recursive: true });
  writeFileSync(`${SORTIE}/02-geste.json`, JSON.stringify(resultat, null, 1), "utf8");
  console.log("écrit:", `${SORTIE}/02-geste.json`);
  console.log(JSON.stringify(pas.map((p) => ({ id: p.id, ok: p.ok, avant: p.valeur_avant_geste, saisi: p.valeur_saisie, apres_rechargement: p.valeur_apres_rechargement, title_apres: p.title_apres_rechargement, verdict: p.verdict, grund: p.grund || null, toasts: p.toasts_apres })), null, 1));
  console.log("console erreurs:", journalPage.console_erreurs.length, "| requêtes échouées:", journalPage.requetes_echouees.length);
} finally {
  await browser.close().catch(() => {});
}
