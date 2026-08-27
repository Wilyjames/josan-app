// ============================================================
//  SCHIRM · TEST 43 (GRUNDLOHN ET FUNKTIONSZUSATZ) — LE TAUX EXPLICITE
//  EFFACE L'HÉRITAGE, ET IL NE TOUCHE QUE SON MITARBEITER.
//
//  ORIGINE : docs/TEST-ULTIME-COMPLET.md l.748-756 (« provenance visible
//  — hérité OU SAISI ») et Wortlaut 122 (« le Funktionszusatz dépend de
//  l'homme, pas de la fonction seule »). Complète lohn-grundlohn-
//  berechnung (qui prouve l'HÉRITAGE) par le CAS SAISI : un taux
//  EXPLICITE pour un Mitarbeiter et une fonction (src/lib/lohn.js
//  `rateFor` l.353-354, `expl`) écrase Grundlohn+Zusatz — la ligne
//  d'AVANT `l.zusaetze`, jamais lue si `expl` répond.
//
//  CE QUE LA SONDE PROUVE :
//    · un taux SAISI (L[fn]) s'affiche comme VALEUR du champ, pas comme
//      placeholder — la distinction visuelle même du n°133 ;
//    · le title de ce champ redevient neutre (le nom de la fonction) :
//      il n'y a plus de décomposition à montrer, le nombre EST le taux ;
//    · un AUTRE Mitarbeiter (P-R01-GERING36), sans rien saisi pour la
//      même fonction, continue d'hériter — la saisie ne fuit pas d'un
//      Mitarbeiter à l'autre.
//
//  LE SEMIS : 99,00 €/h posé sur P-R01-TEILZEIT80, code 375 (HIB) — un
//  montant sciemment absurde pour qu'aucun calcul d'héritage ne puisse
//  le produire par coïncidence. Code choisi « — » (zéro eigen, zéro
//  taux fixe) avant le tout premier passage. Reste pour la campagne
//  (Wortlaut 174+175), comme le Zusatz posé par la sonde sœur.
//
//  RÉ-EXÉCUTION : écrire 99 dans un champ qui vaut déjà 99 est sans
//  effet — la sonde POSE systématiquement (idempotent) et ne rend
//  l'assertion « rien de saisi avant » que lors du tout premier passage,
//  où c'est vrai. Les passages suivants la sautent au lieu de la faire
//  rougir à faux sur un semis qui, par doctrine, ne s'efface jamais.
// ============================================================
import { klickText } from "../../gemeinsam.mjs";

const MA_SAISI = "P-R01-TEILZEIT80";
const MA_TEMOIN = "P-R01-GERING36";
const CODE = "375";
const TAUX_EXPLICITE = 99;

const lireCellule = (ma, code) => {
  const secS = [...document.querySelectorAll("section.sec")]
    .find((s) => /STUNDENLÖHNE.*JE MITARBEITER/.test((s.querySelector(".sec-t") || {}).innerText || ""));
  const headCodes = [...secS.querySelectorAll("thead th")].slice(4).map((th) => th.innerText.trim().split("\n")[0]);
  const idx = headCodes.indexOf(code);
  const tr = [...secS.querySelectorAll("tbody tr")].find((r) => (r.querySelector("td.b") || {}).innerText.startsWith(ma));
  if (!tr) return null;
  const std = tr.querySelectorAll("td")[3].querySelector("input").value;
  const cell = tr.querySelectorAll("td")[4 + idx].querySelector("input");
  return { std, valeur: cell.value, placeholder: cell.placeholder, title: cell.title };
};

export const probe = {
  nom: "lohn-funktionszusatz-je-mann",
  braucht: "sitzung",
  origine: "R01 · TEST 43 (GRUNDLOHN ET FUNKTIONSZUSATZ) · Wortlaut 122",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(3000);
    const surLaMaison = await page.evaluate(() => !document.querySelector("input[type=password]"));
    o.ok(surLaMaison, "le profil V10 arrive connecté (aucun formulaire de connexion)");
    if (!surLaMaison) return;

    await klickText(page, "Lohn");
    await o.attendre(1200);
    await klickText(page, "Stundenlöhne", { genau: true });
    // La section peut rendre après le clic (fetch async) : on attend le
    // fait, pas une durée fixe — la leçon du n°327bis (ne pas mesurer
    // depuis un DOM pas encore réel).
    let pret = false;
    for (let i = 0; i < 8 && !pret; i++) {
      await o.attendre(700);
      pret = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
        .some((s) => /STUNDENLÖHNE.*JE MITARBEITER/.test((s.querySelector(".sec-t") || {}).innerText || "")));
    }
    o.ok(pret, "la section STUNDENLÖHNE JE MITARBEITER & FUNKTION est rendue");
    if (!pret) return;

    const avantSaisi = await page.evaluate(lireCellule, MA_SAISI, CODE);
    const avantTemoin = await page.evaluate(lireCellule, MA_TEMOIN, CODE);
    o.mesure("avant_saisi", avantSaisi);
    o.mesure("avant_temoin", avantTemoin);
    o.ok(!!avantSaisi && !!avantTemoin, `${MA_SAISI} et ${MA_TEMOIN} existent tous les deux dans STUNDENLÖHNE`);
    if (!avantSaisi || !avantTemoin) return;
    const dejaPose = avantSaisi.valeur === String(TAUX_EXPLICITE);
    o.mesure("deja_pose_par_un_run_precedent", dejaPose);
    if (!dejaPose) {
      o.ok(avantSaisi.valeur === "", `${MA_SAISI}, code ${CODE} : rien de saisi avant la sonde`);
    }
    const grundlohnTemoin = Number(avantTemoin.std);
    o.ok(avantTemoin.placeholder === String(grundlohnTemoin).replace(".", ","),
      `${MA_TEMOIN} hérite déjà (Grundlohn seul, aucun Zusatz nulle part) : lu ${avantTemoin.placeholder}`);

    // ---------- LE SEMIS : un taux EXPLICITE, pas un Zusatz ----------
    const pose = await page.evaluate((ma, code, valeur) => {
      const secS = [...document.querySelectorAll("section.sec")]
        .find((s) => /STUNDENLÖHNE.*JE MITARBEITER/.test((s.querySelector(".sec-t") || {}).innerText || ""));
      const headCodes = [...secS.querySelectorAll("thead th")].slice(4).map((th) => th.innerText.trim().split("\n")[0]);
      const idx = headCodes.indexOf(code);
      const tr = [...secS.querySelectorAll("tbody tr")].find((r) => (r.querySelector("td.b") || {}).innerText.startsWith(ma));
      const cell = tr.querySelectorAll("td")[4 + idx].querySelector("input");
      const setI = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setI.call(cell, String(valeur));
      cell.dispatchEvent(new Event("input", { bubbles: true }));
      cell.dispatchEvent(new Event("change", { bubbles: true }));
      cell.dispatchEvent(new Event("blur", { bubbles: true }));
      return cell.value;
    }, MA_SAISI, CODE, TAUX_EXPLICITE);
    o.mesure("valeur_ecrite", pose);
    o.ok(pose === String(TAUX_EXPLICITE), `le taux explicite (${TAUX_EXPLICITE} €) s'écrit dans le champ (lu: ${pose})`);
    await o.attendre(2500);

    const apresSaisi = await page.evaluate(lireCellule, MA_SAISI, CODE);
    const apresTemoin = await page.evaluate(lireCellule, MA_TEMOIN, CODE);
    o.mesure("apres_saisi", apresSaisi);
    o.mesure("apres_temoin", apresTemoin);
    o.ok(apresSaisi.valeur === String(TAUX_EXPLICITE),
      `LE TAUX SAISI s'affiche comme VALEUR (lu: ${apresSaisi.valeur}), pas comme placeholder`);
    o.ok(apresSaisi.title === CODE || !apresSaisi.title.includes("="),
      `SA PROVENANCE : le title ne porte plus de décomposition, un taux saisi n'hérite de rien (lu: "${apresSaisi.title}")`);
    o.ok(apresTemoin.valeur === "" && apresTemoin.placeholder === String(grundlohnTemoin).replace(".", ","),
      `${MA_TEMOIN} : INCHANGÉ — la saisie de ${MA_SAISI} ne fuit pas vers un autre Mitarbeiter (lu: ${apresTemoin.placeholder})`);

    await page.screenshot({ path: "v10-r01-test43-taux-explicite-je-mann.jpeg", type: "jpeg", quality: 70 });
  },
};
