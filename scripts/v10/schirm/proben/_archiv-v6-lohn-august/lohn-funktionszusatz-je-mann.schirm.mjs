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
//    · le title de ce champ redevient neutre (le LIBELLÉ de la fonction) :
//      il n'y a plus de décomposition à montrer, le nombre EST le taux ;
//    · un AUTRE Mitarbeiter (P-R01-GERING36), sans rien saisi pour la
//      même fonction, continue d'hériter — la saisie ne fuit pas d'un
//      Mitarbeiter à l'autre.
//
//  LE SEMIS : 99,00 €/h posé sur P-R01-TEILZEIT80, code 375 (HIB) — un
//  montant sciemment absurde pour qu'aucun calcul d'héritage ne puisse
//  le produire par coïncidence. Code choisi « — » (zéro eigen, zéro
//  taux fixe) avant le tout premier passage. Reste pour la campagne
//  (Wortlaut 174+175), comme le Zusatz posé par la sonde sœur — celle-là
//  sème sur le code 325 (BÜP), jamais sur 375 : les deux semis ne se
//  croisent pas.
//
//  RÉ-EXÉCUTION : écrire 99 dans un champ qui vaut déjà 99 est sans
//  effet — la sonde POSE systématiquement (idempotent) et ne rend
//  l'assertion « rien de saisi avant » que lors du tout premier passage,
//  où c'est vrai. Les passages suivants la sautent au lieu de la faire
//  rougir à faux sur un semis qui, par doctrine, ne s'efface jamais.
//
//  ------------------------------------------------------------
//  RÉVISION DU 03.09.2026 (nuit) — CE QUI A ÉTÉ CORRIGÉ ICI, ET POURQUOI.
//  Contexte : 32 agents de mesure ont relevé 245 défauts (73 graves,
//  K-1452..K-1524 ; dossier des règles K-1525 clos par K-1542), puis 45
//  agents de réparation les ont repris — docs/AUTOPILOT/V10/AGENTEN-BILAN-
//  2026-09-02.md. L'INSTRUMENT devait suivre :
//
//   1. K-1414/K-1417 — LA CÉCITÉ DU MOIS. Elle ne s'applique PAS ici, et
//      c'est dit une fois pour toutes : STUNDENLÖHNE est un écran de
//      STAMMDATEN (src/legacy/App.jsx `LohnSaetze`, l.5974+). Il ne porte
//      NI barre des mois `.mp` NI `tr.lm-row` — rien à reculer, donc pas
//      d'appel à scripts/v10/schirm/lohn-monat-suchen.mjs. La sonde le
//      MESURE (`keine_monatsleiste`) au lieu de le supposer : si un jour
//      l'écran gagne une barre des mois, la mesure le dira au lieu de
//      laisser la sonde lire un mois au hasard. Aucune date en dur non
//      plus — la sonde n'en a besoin d'aucune (banc
//      v10.keine-sonde-friert-ein-datum-ein).
//   2. LA COLONNE LUE À L'AVEUGLE. `headCodes` se lisait par
//      `th.innerText.split("\n")[0]` : le `<small>` du libellé est INLINE
//      (src l.5990, `{f.split(" ")[0]}<small>…</small>`), donc l'innerText
//      peut revenir « 375HIB Hebebühne » sans saut de ligne, `indexOf`
//      rendre -1, et `td[4 + -1]` = `td[3]` = LE CHAMP GRUNDLOHN. La sonde
//      aurait écrit 99 € de Grundlohn en croyant écrire un taux de
//      fonction. On lit désormais `th.title`, qui vaut exactement le
//      libellé de la fonction, et un index introuvable NOMME les colonnes
//      vues au lieu de glisser sur la voisine.
//   3. LE `.startsWith` SUR UN `undefined`. `(r.querySelector("td.b")||{})
//      .innerText.startsWith(ma)` casse dès qu'une ligne `tr.lm-det` (le
//      volet « ± Zusätze », src l.6030) est ouverte dans le tableau : ces
//      lignes n'ont pas de `td.b`. Exception avalée en ROUGE muet. Guardé.
//   4. L'ÉTALON DU TÉMOIN, RECALCULÉ AU LIEU D'ÊTRE SUPPOSÉ. L'ancienne
//      assertion comparait le placeholder à `String(Number(std))` : elle
//      supposait que le code 375 ne portait AUCUN Zusatz, et serait
//      devenue rouge le jour où quelqu'un pose un Ausgangswert — une
//      rougeur qui ne dirait rien de l'application. La sonde lit
//      maintenant, dans la section FUNKTIONSZUSATZ, l'Ausgangswert du code
//      ET la case « n× eigen » ; elle formate comme l'app (`eurKurz`,
//      src l.5874-5875) et n'exige l'égalité au centime que là où le code
//      est encore à « — ». Sinon elle prouve le fait qui compte toujours :
//      le champ est en MODE HÉRITÉ (valeur vide, placeholder ≠ « · »).
//   5. LE TITLE, EXACTEMENT. `title === CODE` était faux par construction
//      (l'app pose `title={f}`, le libellé COMPLET) et seul le
//      `!includes("=")` tenait. On compare au libellé lu dans l'en-tête.
//   6. LA DURÉE FIXE APRÈS L'ÉCRITURE. `attendre(2500)` mesurait un DOM
//      pas encore réel sous charge (leçon n°327bis). Remplacé par une
//      attente BORNÉE du fait lui-même.
//   7. LA PREUVE MÊME QUAND ÇA TOMBE. La capture part d'un `finally` :
//      une sonde qui sort tôt laissait jusqu'ici l'écran sans image, et
//      un échec de capture rougissait une sonde par ailleurs verte.
//
//  À NE PAS CONFONDRE : cette sonde n'est PAS un test des agents
//  (src/**/__tests__/agenten-*.test.js, où un `it.fails(...)` PASSE tant
//  que le défaut vit). Ici il n'existe aucun « expected fail » : un ROUGE
//  du SCHIRM est un vrai rouge, à lire comme tel.
// ============================================================
import { klickText } from "../../../gemeinsam.mjs";

const MA_SAISI = "P-R01-TEILZEIT80";
const MA_TEMOIN = "P-R01-GERING36";
const CODE = "375";
const TAUX_EXPLICITE = 99;

// 03.09.2026 — le format de l'app, recopié à l'identique de src/legacy/
// App.jsx l.5874-5875 (`eurKurz`) : l'étalon du témoin doit être écrit
// dans la même langue que l'écran, sinon la sonde rougit sur une virgule.
const eurKurzWieApp = (n) => {
  const v = Math.round((Number(n) || 0) * 100) / 100;
  return (v % 1 === 0 ? String(v) : v.toFixed(2).replace(/0$/, "")).replace(".", ",");
};

// 03.09.2026 — lecture d'une cellule (Mitarbeiter × fonction) qui NOMME ce
// qui manque au lieu de lever une exception muette ou de lire la colonne
// voisine. Elle rend aussi le barème du code, pour que l'étalon du témoin
// se recalcule à partir de l'écran et non d'une hypothèse.
const lireCellule = (ma, code) => {
  const secs = [...document.querySelectorAll("section.sec")];
  const titre = (s) => ((s.querySelector(".sec-t") || {}).innerText || "");
  const premierMot = (th) => ((th.title || th.innerText || "").trim().split(/\s+/)[0] || "");
  const secS = secs.find((s) => /(STUNDENLÖHNE|STUNDENSÄTZE).*JE MITARBEITER/i.test(titre(s)));
  if (!secS) return { fehlt: "la section STUNDENLÖHNE JE MITARBEITER & FUNKTION" };
  // Les 4 premières colonnes sont fixes : Mitarbeiter · Vertrag · StKl. ·
  // Std. (src l.5985-5989 ; la colonne UZ est retirée depuis n282).
  const ths = [...secS.querySelectorAll("thead th")].slice(4);
  const idx = ths.findIndex((th) => premierMot(th) === code);
  if (idx < 0) return { fehlt: `la colonne du code ${code}`, spalten: ths.map((th) => premierMot(th)) };
  const label = (ths[idx].title || ths[idx].innerText || "").trim();
  const tr = [...secS.querySelectorAll("tbody tr")]
    .find((r) => (((r.querySelector("td.b") || {}).innerText) || "").startsWith(ma));
  if (!tr) return { fehlt: `la ligne de ${ma}` };
  const tds = [...tr.querySelectorAll("td")];
  const champStd = tds[3] && tds[3].querySelector("input");
  const cell = tds[4 + idx] && tds[4 + idx].querySelector("input");
  if (!champStd || !cell) return { fehlt: `le champ de ${ma} pour le code ${code}` };

  // Le barème du code, tel que l'écran le montre : l'Ausgangswert global
  // (valeur, sinon son placeholder « 0 ») et la case « n× eigen » qui dit
  // si quelqu'un a déjà son propre montant (src l.5949-5963).
  let zusatzGlobal = null;
  let eigen = null;
  const secZ = secs.find((s) => /FUNKTIONSZUSATZ/i.test(titre(s)));
  if (secZ) {
    const j = [...secZ.querySelectorAll("thead th")].findIndex((th) => premierMot(th) === code);
    if (j >= 0) {
      const rangs = [...secZ.querySelectorAll("tbody tr")];
      const rangGlobal = rangs.find((r) => !r.classList.contains("lm-det"));
      const champZ = rangGlobal && rangGlobal.querySelectorAll("td")[j]
        && rangGlobal.querySelectorAll("td")[j].querySelector("input");
      if (champZ) zusatzGlobal = champZ.value !== "" ? champZ.value : (champZ.placeholder || "0");
      const rangEigen = rangs.find((r) => r.classList.contains("lm-det"));
      const caseEigen = rangEigen && rangEigen.querySelectorAll("td")[j];
      if (caseEigen) eigen = caseEigen.innerText.trim();
    }
  }
  return {
    label,
    std: champStd.value,
    valeur: cell.value,
    placeholder: cell.placeholder,
    title: cell.title,
    zusatzGlobal,
    eigen,
  };
};

export const probe = {
  nom: "lohn-funktionszusatz-je-mann",
  braucht: "sitzung",
  origine: "R01 · TEST 43 (GRUNDLOHN ET FUNKTIONSZUSATZ) · Wortlaut 122",
  joue: async (page, o) => {
    try {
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
          .some((s) => /(STUNDENLÖHNE|STUNDENSÄTZE).*JE MITARBEITER/i.test((s.querySelector(".sec-t") || {}).innerText || "")));
      }
      o.ok(pret, "la section STUNDENLÖHNE JE MITARBEITER & FUNKTION est rendue");
      if (!pret) return;

      // K-1414/K-1417 — DIT, PAS SUPPOSÉ : cet écran est un écran de
      // Stammdaten. Aucune barre des mois ne le gouverne, donc aucun recul
      // de mois à faire (lohn-monat-suchen.mjs ne sert qu'aux écrans à
      // `tr.lm-row`). Si la mesure passe un jour à `false`, c'est la sonde
      // qu'il faut reprendre — pas l'application qu'il faut accuser.
      const sansMois = await page.evaluate(() =>
        !document.querySelector(".mp .mp-l") && document.querySelectorAll("tr.lm-row").length === 0);
      o.mesure("keine_monatsleiste", sansMois);
      o.ok(sansMois, "STUNDENLÖHNE est un écran de Stammdaten : aucune barre des mois ne décide de ce qui s'y lit");

      const avantSaisi = await page.evaluate(lireCellule, MA_SAISI, CODE);
      const avantTemoin = await page.evaluate(lireCellule, MA_TEMOIN, CODE);
      o.mesure("avant_saisi", avantSaisi);
      o.mesure("avant_temoin", avantTemoin);
      // Ce qui manque se NOMME : « existent tous les deux » ne disait pas
      // lequel des deux, ni si c'était la colonne 375 qui avait disparu.
      const manque = [avantSaisi.fehlt, avantTemoin.fehlt].filter(Boolean).join(" · ");
      o.ok(!manque, manque
        ? `l'écran ne porte pas ce que la sonde vient lire : ${manque}`
        : `${MA_SAISI} et ${MA_TEMOIN} ont tous deux leur cellule pour le code ${CODE}`);
      if (manque) return;

      const dejaPose = avantSaisi.valeur === String(TAUX_EXPLICITE);
      o.mesure("deja_pose_par_un_run_precedent", dejaPose);
      if (!dejaPose) {
        o.ok(avantSaisi.valeur === "", `${MA_SAISI}, code ${CODE} : rien de saisi avant la sonde`);
      }

      // ---------- LE TÉMOIN AVANT : il HÉRITE ----------
      // Le fait qui vaut toujours : champ vide + placeholder qui n'est pas
      // le point muet « · » (src l.6023 : « · » = rien à hériter, faute de
      // Grundlohn). Il ne dépend d'aucune hypothèse sur le barème.
      o.ok(avantTemoin.valeur === "" && avantTemoin.placeholder !== "" && avantTemoin.placeholder !== "·",
        `${MA_TEMOIN} est en MODE HÉRITÉ pour le code ${CODE} (placeholder lu: "${avantTemoin.placeholder}")`);
      // Et l'étalon au centime, MAIS seulement là où le code est encore à
      // « — » : sans aucun eigen, l'Ausgangswert vaut pour tout le monde et
      // le placeholder DOIT être Grundlohn + Ausgangswert.
      const zusatzGlobal = Number(String(avantTemoin.zusatzGlobal ?? "0").replace(",", ".")) || 0;
      const attenduTemoin = eurKurzWieApp(Number(avantTemoin.std) + zusatzGlobal);
      o.mesure("etalon_temoin", { std: avantTemoin.std, zusatz_global: avantTemoin.zusatzGlobal, eigen: avantTemoin.eigen, attendu: attenduTemoin });
      if (avantTemoin.eigen === "—") {
        o.ok(avantTemoin.placeholder === attenduTemoin,
          `${MA_TEMOIN} hérite exactement : Grundlohn ${avantTemoin.std} + Zusatz ${zusatzGlobal} = ${attenduTemoin} (lu: ${avantTemoin.placeholder})`);
      } else {
        // Pas une rougeur : un fait à consigner. Quelqu'un a posé un barème
        // propre sur ce code, l'étalon global ne décide plus seul.
        o.mesure("etalon_temoin_non_exigible", `le code ${CODE} porte des barèmes propres (« ${avantTemoin.eigen} ») : seul le MODE HÉRITÉ est exigé`);
      }

      // ---------- LE SEMIS : un taux EXPLICITE, pas un Zusatz ----------
      const pose = await page.evaluate((ma, code, valeur) => {
        const secS = [...document.querySelectorAll("section.sec")]
          .find((s) => /(STUNDENLÖHNE|STUNDENSÄTZE).*JE MITARBEITER/i.test((s.querySelector(".sec-t") || {}).innerText || ""));
        if (!secS) return { fehlt: "la section STUNDENLÖHNE" };
        const premierMot = (th) => ((th.title || th.innerText || "").trim().split(/\s+/)[0] || "");
        const ths = [...secS.querySelectorAll("thead th")].slice(4);
        const idx = ths.findIndex((th) => premierMot(th) === code);
        if (idx < 0) return { fehlt: `la colonne du code ${code}` };
        const tr = [...secS.querySelectorAll("tbody tr")]
          .find((r) => (((r.querySelector("td.b") || {}).innerText) || "").startsWith(ma));
        if (!tr) return { fehlt: `la ligne de ${ma}` };
        const cell = tr.querySelectorAll("td")[4 + idx] && tr.querySelectorAll("td")[4 + idx].querySelector("input");
        if (!cell) return { fehlt: `le champ de ${ma} pour le code ${code}` };
        const setI = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        setI.call(cell, String(valeur));
        cell.dispatchEvent(new Event("input", { bubbles: true }));
        cell.dispatchEvent(new Event("change", { bubbles: true }));
        cell.dispatchEvent(new Event("blur", { bubbles: true }));
        return { valeur: cell.value };
      }, MA_SAISI, CODE, TAUX_EXPLICITE);
      o.mesure("valeur_ecrite", pose);
      o.ok(pose.valeur === String(TAUX_EXPLICITE),
        `le taux explicite (${TAUX_EXPLICITE} €) s'écrit dans le champ (lu: ${pose.valeur ?? "rien — " + pose.fehlt})`);
      if (pose.fehlt) return;

      // L'écriture repart par le state React puis re-rend : on attend LE
      // FAIT (la valeur revenue du store), borné, jamais une durée choisie
      // au jugé — n°327bis.
      let apresSaisi = null;
      for (let i = 0; i < 8; i++) {
        await o.attendre(400);
        apresSaisi = await page.evaluate(lireCellule, MA_SAISI, CODE);
        if (apresSaisi.valeur === String(TAUX_EXPLICITE)) break;
      }
      const apresTemoin = await page.evaluate(lireCellule, MA_TEMOIN, CODE);
      o.mesure("apres_saisi", apresSaisi);
      o.mesure("apres_temoin", apresTemoin);
      o.ok(apresSaisi.valeur === String(TAUX_EXPLICITE),
        `LE TAUX SAISI s'affiche comme VALEUR (lu: ${apresSaisi.valeur}), pas comme placeholder`);
      // src l.6024 : un champ rempli n'hérite plus, donc `title={f}` — le
      // LIBELLÉ de la fonction, celui-là même que porte l'en-tête de la
      // colonne. Plus de décomposition « 16 € + 3,5 € = 19,5 €/h ».
      o.ok(apresSaisi.title === avantSaisi.label && !apresSaisi.title.includes("="),
        `SA PROVENANCE : le title redevient le libellé nu « ${avantSaisi.label} » — un taux saisi n'hérite de rien (lu: "${apresSaisi.title}")`);
      // Le témoin : comparé À LUI-MÊME avant l'écriture. C'est la preuve de
      // non-fuite, et elle ne dépend d'aucun étalon extérieur.
      o.ok(apresTemoin.valeur === "" && apresTemoin.placeholder === avantTemoin.placeholder,
        `${MA_TEMOIN} : INCHANGÉ — la saisie de ${MA_SAISI} ne fuit pas vers un autre Mitarbeiter`
        + ` (avant: "${avantTemoin.placeholder}" → après: "${apresTemoin.placeholder}", valeur: "${apresTemoin.valeur}")`);
    } finally {
      // 03.09.2026 — la capture dans un `finally` : la preuve à l'écran est
      // due même quand la sonde sort tôt, et une capture qui échoue ne doit
      // pas rougir une sonde par ailleurs verte.
      try {
        await page.screenshot({ path: "v10-r01-test43-taux-explicite-je-mann.jpeg", type: "jpeg", quality: 70 });
      } catch (e) {
        o.mesure("capture_impossible", String(e).slice(0, 200));
      }
    }
  },
};
