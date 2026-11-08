// ============================================================
//  SIM5 · KORREKTUR-LOHN · BLOC 3 c — AI-JE CASSÉ QUELQUE CHOSE ?
//
//  CE QUE JE SOUPÇONNE DE MOI-MÊME, ET QUE JE VÉRIFIE AVANT TOUT AUTRE GESTE.
//
//  Dans la PREMIÈRE version de ma passe 3 b, pour ouvrir la liste des noms,
//  mon sélecteur disait :
//      p.querySelector("button") || p.closest("td").querySelector("button…")
//  Or la cellule de nom (App.jsx:10846-10852) contient DEUX choses : le
//  `NamensWahl`, et — seulement quand le compte peut écrire (`!nurLesen`) —
//  le bouton `k2-zeile-weg`, `data-anker="kasten.person-loeschen"`, dont le
//  onClick est `delPersonenZeile(bi, pi)` : « Diese Personenzeile löschen ».
//  Avec MON compte ce bouton n'existe pas ; avec p-rolle-einsatzleiter, OUI.
//  Mon repli l'a donc très probablement trouvé — et cliqué.
//
//  L'INDICE QUI M'ALERTE : entre mes deux passes, la carte n°0 de KW45 est
//  passée de DEUX lignes de poste (« 150 SA » en zeile 0, « 100 SI » en
//  zeile 1) à UNE SEULE (« 100 SI », désormais en zeile 0). C'est exactement
//  la forme d'une ligne SUPPRIMÉE et d'une liste réindexée.
//
//  Je n'attends pas d'en être sûr pour le dire : je le dis, et je mesure.
//  Trois relevés, en LECTURE SEULE et avec MON compte :
//   ① l'état actuel des lignes de la carte n°0 de KW45 ;
//   ② le journal (`/verlauf`) — s'il nomme une suppression de ligne de
//      personne aujourd'hui, et à quelle heure, la question est tranchée ;
//   ③ le reste de KW45 : le nombre de cartes et de postes, pour savoir si le
//      dégât est d'UNE ligne ou de plusieurs.
//
//  Aucun clic sauf monter une carte. Aucun focus sur un champ — c'est
//  précisément le geste qui m'a piégé.
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";
import { resoudreCheminChromium } from "../../scripts/sim5/comptes.mjs";
import { ouvrirCompteS3, STAGING } from "../../scripts/s3/porte-s3.mjs";
import { ankommen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const SORTIE = "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/REMESURE-24-10/KORREKTUR-LOHN";
const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
const abandonsGarde = [];
const journalPage = { console_erreurs: [], requetes_echouees: [] };
const ecritures = [];
const r = {};
try {
  const { page } = await ouvrirCompteS3(browser, "p-rolle-lohn", {
    ligne: "S2", melde: (n) => abandonsGarde.push({ methode: n.methode, host: n.host, chemin: n.pfad }),
  });
  page.on("console", (m) => { if (m.type() === "error") journalPage.console_erreurs.push(m.text().slice(0, 200)); });
  page.on("requestfailed", (q) => journalPage.requetes_echouees.push({ methode: q.method(), url: q.url().split("?")[0], echec: (q.failure() || {}).errorText }));
  page.on("request", (q) => { if (["PATCH", "PUT", "DELETE"].includes(q.method()) && /\/rest\/v1\//.test(q.url())) ecritures.push({ methode: q.method(), url: q.url().split("?")[0] }); });

  // ① KW45, l'état des lignes — mon compte est en « Nur Lesen », donc le
  //    bouton de suppression n'existe même pas sur cet écran pour moi.
  await ankommen(page, STAGING, "/plan/kw45-2026", { timeoutMs: 120000 });
  await page.waitForTimeout(12000);
  r.build_servi = await page.evaluate(() => { const s = [...document.scripts].map((x) => x.src).find((u) => /index-.*\.js$/.test(u || "")); return s ? s.split("/").pop() : null; });
  r.kw45_vue_d_ensemble = await page.evaluate(() => {
    const cartes = [...document.querySelectorAll('[data-anker="wochenplan.karte"]')];
    let postes = 0, offen = 0;
    const conf = {};
    for (const c of cartes) {
      for (const l of c.querySelectorAll('[data-anker="wochenplan.besetzung"] .wm-crow')) { postes++; if (l.classList.contains("offen")) offen++; }
      const f = c.querySelector(".wm-conf"); if (f) { const t = (f.textContent || "").trim(); conf[t] = (conf[t] || 0) + 1; }
    }
    const bod = document.body.innerText || "";
    return { nb_cartes: cartes.length, postes_total: postes, postes_offen: offen, confirmations: conf,
      bandeau: (bod.match(/⛔\s*\d+\s*Schichten unvollständig/) || [])[0] || null,
      nur_lesen: bod.includes("Nur Lesen") };
  });
  // La carte n°0, montée (un clic d'affichage) et lue ligne par ligne.
  await page.evaluate(() => { const c = document.querySelector('[data-anker="wochenplan.karte"]'); if (c) c.click(); });
  await page.waitForTimeout(6000);
  r.carte_0 = await page.evaluate(() => ({
    fonctions_des_lignes: [...document.querySelectorAll('[data-anker="k2-funktion"]')].map((s) => ({ valeur: s.value, zeile: s.getAttribute("data-zeile"), tag: String(s.getAttribute("data-tag")).slice(0, 15) })),
    champs_de_nom: [...document.querySelectorAll('[data-anker="k2-gemeldet-feld"]')].map((e) => ({ valeur: e.value, zeile: (e.closest('[data-anker="k2-gemeldet"]') || {}).getAttribute ? e.closest('[data-anker="k2-gemeldet"]').getAttribute("data-zeile") : null })),
    boutons_de_suppression_visibles_pour_moi: document.querySelectorAll('[data-anker="kasten.person-loeschen"]').length,
  }));

  // ② Le journal. `verlauf` est dans mon rôle (roles.js:354).
  await ankommen(page, STAGING, "/verlauf", { timeoutMs: 120000 });
  await page.waitForTimeout(11000);
  r.journal = await page.evaluate(() => {
    const bod = document.body.innerText || "";
    const mots = ["Personenzeile", "gelöscht", "Zeile", "Schicht", "Wochenplan", "Einsatzplanung", "entfernt"];
    const lignes = [...document.querySelectorAll("tbody tr, .vl-zeile, li")].map((e) => (e.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean);
    const aujourdhui = lignes.filter((l) => /25\.10|2026-10-25/.test(l));
    return {
      titres: [...document.querySelectorAll(".sec-t")].map((e) => e.textContent.trim()).slice(0, 6),
      nb_lignes_lues: lignes.length,
      mots_presents: mots.filter((m) => bod.includes(m)),
      lignes_du_jour: aujourdhui.slice(0, 25),
      lignes_parlant_de_suppression: lignes.filter((l) => /gelöscht|entfernt|Personenzeile/i.test(l)).slice(0, 20),
    };
  });

  const resultat = {
    schema: "sim5-korrektur-lohn-bloc3c-degat-verifie-v1", ligne: "KORREKTUR-LOHN", konto: "p-rolle-lohn",
    niveau_preuve: "BROWSER_STAGING", staging: STAGING, t0: new Date().toISOString(),
    ce_que_je_verifie: "si ma propre passe 3 b (première version) a SUPPRIMÉ une ligne de personne d'une Schicht de KW45, en cliquant `kasten.person-loeschen` par un sélecteur de repli qui cherchait « un bouton dans la cellule de nom »",
    le_sélecteur_fautif: "p.querySelector(\"button\") || p.closest(\"td\").querySelector(\"button.jw-knopf, button\") — or le <td> de la cellule de nom contient AUSSI le bouton 🗑 `k2-zeile-weg` / `kasten.person-loeschen` (App.jsx:10852), qui n'existe QUE si le compte peut écrire (`!nurLesen`). Avec p-rolle-lohn il est absent ; avec p-rolle-einsatzleiter il est là",
    l_indice: "entre mes deux passes, la carte n°0 de KW45 est passée de DEUX lignes de poste (150 SA en zeile 0, 100 SI en zeile 1) à UNE (100 SI, en zeile 0) — la forme d'une ligne supprimée et d'une liste réindexée",
    ...r,
    ecritures_reseau_de_ma_main: ecritures, nb_ecritures: ecritures.length,
    journal_page: journalPage, abandons_garde_reseau: abandonsGarde,
  };
  mkdirSync(SORTIE, { recursive: true });
  writeFileSync(`${SORTIE}/26-bloc3c-ai-je-casse-quelque-chose.json`, JSON.stringify(resultat, null, 1), "utf8");
  console.log("écrit:", `${SORTIE}/26-bloc3c-ai-je-casse-quelque-chose.json`);
  console.log(JSON.stringify(r, null, 1).slice(0, 7000));
  console.log("écritures PATCH/PUT/DELETE de ce run:", ecritures.length);
} finally { await browser.close().catch(() => {}); }
