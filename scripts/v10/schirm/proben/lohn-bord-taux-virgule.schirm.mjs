// ============================================================
//  SCHIRM · R01, RUBRIQUE A5 (LES BORDS) — dernier bord en réserve :
//  « casse des décimales à la saisie des taux » (KAMPAGNE-STAND.json,
//  A5, note du tick précédent : « les inputs de taux sont type=number :
//  la casse virgule/point est une contrainte du navigateur, pas de
//  l'app — à rejouer si un Revier futur y revient avec un intercepteur
//  dédié »). Cette sonde est cet intercepteur : elle TAPE au clavier
//  (page.type, événements clavier réels passés par le filtre natif de
//  l'input, PAS un setter JS qui contournerait ce filtre — c'est
//  précisément ce filtre qui décide si la virgule survit) au lieu de
//  poser une valeur par programme, seule façon de savoir ce qu'un
//  salarié allemand qui tape « 12,5 » obtient réellement à l'écran.
//
//  CE QUE CETTE SONDE PROUVE : sur P-R01-GERING36, code 150 (SA — jamais
//  touché par un semis antérieur : 325/375 sur d'autres comptes, 100
//  sur WERKSTUDENT), un champ vidé puis tapé au clavier avec « 12,5 »
//  donne QUOI dans .value — 12.5 (virgule convertie), "125" (virgule
//  avalée, les deux chiffres du reste concaténés — SILENCIEUSEMENT
//  100x le taux voulu, le bord dangereux), "12" (la frappe s'arrête net
//  à la virgule, le reste perdu), ou RIEN DU TOUT (le champ garde
//  « 12,5 » à l'écran et rend `.value === ""` — voir la lecture du
//  `badInput` ci-dessous) — puis si le taux hérité que l'écran affiche
//  (le placeholder du champ, `rateFor` rendu par `eurKurz`) reflète la
//  valeur RÉELLEMENT écrite, jamais une valeur supposée.
//
//  RÉ-EXÉCUTION (Wortlaut 174+175, doctrine TEST 43) : la sonde LIT
//  l'état avant de poser, jamais ne suppose un champ vierge.
//
// ------------------------------------------------------------
//  03.09.2026 (nuit) — CE QUE CE TICK D'ADAPTATION A CORRIGÉ ICI.
//
//  Dans la nuit du 02 au 03.09, 32 agents de mesure ont relevé 245
//  défauts (73 graves confirmés, registre K-1452..K-1524 ; le dossier des
//  règles K-1525 est clos par K-1542, le propriétaire ayant retenu toutes les
//  recommandations), puis 45 agents de réparation en ont réparé la
//  quasi-totalité — le bilan est dans docs/AUTOPILOT/V10/AGENTEN-BILAN-
//  2026-09-02.md. Cette sonde ne figurait dans aucune de leurs listes :
//  elle est un INSTRUMENT, pas de l'application. Ses défauts à elle, tous
//  mesurés au code cette nuit, sont ceux-ci.
//
//   a) SOL NON RENDU AU PREMIER FAUX PAS. La restauration (« la cellule
//      repart vide ») vivait dans le fil normal, APRÈS deux frappes et
//      deux captures d'écran. La moindre exception au milieu — une
//      capture qui échoue, un `page.type` sur un nœud re-rendu — laissait
//      « 12.5 » posé sur P-R01-GERING36, et le résidu faisait rougir la
//      sonde voisine (constaté le 27.08 : lohn-funktionen-katalog). Tout
//      ce qui suit la PREMIÈRE écriture vit désormais dans un `try`, et
//      la restauration dans son `finally` : elle est due, quoi qu'il
//      arrive.
//
//   b) UN CHAMP `type=number` VIDE ET UN CHAMP ILLISIBLE SE LISAIENT
//      PAREIL. Chrome « assainit » un nombre qu'il ne sait pas lire :
//      l'écran garde « 12,5 » sous les yeux du salarié pendant que
//      `.value` rend "". La sonde prenait donc ce "" pour un sol rendu —
//      un VERT sur un champ resté sale, exactement le faux vert qu'elle
//      existe pour empêcher. Elle lit maintenant `validity.badInput` à
//      chaque lecture, et le sol n'est rendu que si le champ est vide ET
//      lisible.
//
//   c) UNE LIGNE SANS `td.b` TUAIT LA SONDE. `(tr.querySelector("td.b")
//      || {}).innerText.startsWith(...)` lève un TypeError dès qu'une
//      ligne `lm-det` est rendue (le tiroir « ± Zusätze », ouvert par
//      `alleZ` ou `zOffen` — App.jsx, un `<td colSpan={5}>` sans classe
//      `b`). Le lauf ne rendait alors qu'un « exception: … » anonyme.
//      Chaque déréférencement est gardé, et chaque absence porte son
//      motif.
//
//   d) LES CAPTURES TOMBAIENT OÙ LE LAUF AVAIT ÉTÉ LANCÉ. `path:
//      "v10-r01-a5-taux-virgule.jpeg"` est un chemin RELATIF : il suit le
//      cwd de l'appelant (même faute que les profils Chrome relatifs, qui
//      ont fabriqué R08/ et UserswilfrJosanV10profil/ à la racine du
//      dépôt — K-0997). Les deux captures s'écrivent désormais en ABSOLU
//      dans docs/AUTOPILOT/V10/, et leur échec ne peut plus emporter la
//      restauration.
//
//   e) L'ÉCHEC DE NAVIGATION NE DISAIT PAS OÙ IL AVAIT ÉCHOUÉ.
//      `versStundenloehne` jetait le verdict de ses deux clics : « la
//      section ne se rend pas » ne distinguait pas un onglet Lohn
//      introuvable d'une section lente. Les clics partent au rapport.
//
//  CE QUE CETTE SONDE NE FAIT PAS, ET POURQUOI (K-1414/K-1417). Elle
//  n'appelle PAS l'outil partagé `../lohn-monat-suchen.mjs`. L'écran
//  STUNDENLÖHNE est celui des Stammdaten (`LohnSaetze`, App.jsx) : il ne
//  porte NI barre des mois `.mp` NI ligne `tr.lm-row`, et son tableau ne
//  dépend d'aucun mois. Y reculer de mois en mois serait un geste sans
//  objet. Aucune date n'est écrite ici : la sonde ne parle jamais du
//  « mois courant » (banc v10.keine-sonde-friert-ein-datum-ein).
// ============================================================
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { klickText } from "../../gemeinsam.mjs";

const MA = "P-R01-GERING36";
const CODE = "150";
//  Le sol de CETTE cellule est le vide : un champ de fonction vide HÉRITE
//  (Grundlohn + Zusatz de CE Mitarbeiter), et c'est le statut de « témoin
//  sans aucun barème propre » que TEST 43/44 établissent et réutilisent.
//  Il est nommé plutôt qu'écrit en littéral à trois endroits.
const SOL = "";

//  d) Les captures vont dans le dossier des rapports, en ABSOLU : proben/
//  → schirm → v10 → scripts → dépôt (K-0997 — un chemin relatif suit le
//  cwd de l'appelant, jamais celui du fichier).
const RAPPORTS = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..", "docs", "AUTOPILOT", "V10");

/** Une capture ne doit JAMAIS emporter la mesure : son échec est mesuré, pas avalé. */
async function bild(page, o, nom) {
  try {
    mkdirSync(RAPPORTS, { recursive: true });
    await page.screenshot({ path: join(RAPPORTS, nom), type: "jpeg", quality: 70 });
    return nom;
  } catch (e) {
    o.mesure(`capture_manquee_${nom}`, String(e).slice(0, 160));
    return null;
  }
}

//  Le titre de section passe par `tt()` : ce motif suppose un profil de
//  mesure en ALLEMAND, comme les onze sondes du Lohn qui le partagent. Il
//  est écrit une seule fois ici et passé à chaque évaluation.
const SEC_MUSTER = "(STUNDENLÖHNE|STUNDENSÄTZE).*JE MITARBEITER";

async function versStundenloehne(page, o) {
  const geste = async () => {
    const clics = { lohn: await klickText(page, "Lohn") };
    await o.attendre(1200);
    clics.stundenloehne = await klickText(page, "Stundenlöhne", { genau: true });
    let ok = false;
    // Boucle BORNÉE (8 tours de 700 ms) ; e) le verdict des clics repart
    // avec elle, pour que « la section ne se rend pas » puisse dire si
    // c'est l'onglet qui manque ou la section qui traîne.
    for (let i = 0; i < 8 && !ok; i++) {
      await o.attendre(700);
      ok = await page.evaluate((m) => [...document.querySelectorAll("section.sec")]
        .some((s) => new RegExp(m).test((s.querySelector(".sec-t") || {}).innerText || "")), SEC_MUSTER);
    }
    return { ok, clics };
  };
  let r = await geste();
  if (!r.ok) r = await geste();
  o.mesure("navigation_clics", r.clics);
  return r.ok;
}

// ============================================================
//  LA LECTURE DE LA CELLULE — c) chaque déréférencement est gardé et
//  toute absence porte son motif ; b) `badInput` accompagne toujours
//  `valeur` : sans lui, un champ que Chrome refuse de lire (« 12,5 »
//  encore à l'écran) se lit exactement comme un champ vide, et le sol
//  rendu se prouverait sur une illusion.
// ============================================================
const lireCellule = (page, ma, code, muster) => page.evaluate((ma, code, m) => {
  const secS = [...document.querySelectorAll("section.sec")]
    .find((s) => new RegExp(m).test((s.querySelector(".sec-t") || {}).innerText || ""));
  if (!secS) return { manque: "la section STUNDENLÖHNE n'est pas dans la page", idx: -1, valeur: null };
  const headCodes = [...secS.querySelectorAll("thead th")].slice(4).map((th) => th.innerText.trim().split("\n")[0]);
  const idx = headCodes.indexOf(code);
  // `td.b` est absent des lignes `lm-det` (tiroir des Zusätze) : sans le
  // « || "" », une seule ligne ouverte lève un TypeError et tue la sonde.
  const tr = [...secS.querySelectorAll("tbody tr")]
    .find((r) => (((r.querySelector("td.b") || {}).innerText) || "").startsWith(ma));
  if (!tr) return { manque: `aucune ligne ne commence par « ${ma} »`, idx, valeur: null, codes: headCodes };
  const tds = tr.querySelectorAll("td");
  const stdIn = tds[3] ? tds[3].querySelector("input") : null;
  const cell = idx >= 0 && tds[4 + idx] ? tds[4 + idx].querySelector("input") : null;
  if (!cell) return { manque: `le code ${code} n'a pas de cellule sur la ligne de ${ma}`, idx, valeur: null, codes: headCodes };
  return {
    idx,
    std: stdIn ? stdIn.value : null,
    valeur: cell.value,
    // b) « vide » et « illisible » ne se confondent plus.
    badInput: !!(cell.validity && cell.validity.badInput),
    placeholder: cell.placeholder,
    title: cell.title,
  };
}, ma, code, muster);

async function selecteurDeLaCellule(page, ma, code, muster) {
  return page.evaluate((ma, code, m) => {
    const secS = [...document.querySelectorAll("section.sec")]
      .find((s) => new RegExp(m).test((s.querySelector(".sec-t") || {}).innerText || ""));
    if (!secS) return false;
    const headCodes = [...secS.querySelectorAll("thead th")].slice(4).map((th) => th.innerText.trim().split("\n")[0]);
    const idx = headCodes.indexOf(code);
    const tr = [...secS.querySelectorAll("tbody tr")]
      .find((r) => (((r.querySelector("td.b") || {}).innerText) || "").startsWith(ma));
    if (!tr || idx < 0) return false;
    const tds = tr.querySelectorAll("td");
    const cell = tds[4 + idx] ? tds[4 + idx].querySelector("input") : null;
    if (!cell) return false;
    // Un marqueur laissé par un passage précédent rendrait le sélecteur
    // ambigu (`querySelector` prendrait le premier) : on efface avant de
    // poser. Le marqueur repart dans le `finally`.
    for (const v of document.querySelectorAll("[data-sonde-taux-virgule]")) v.removeAttribute("data-sonde-taux-virgule");
    cell.setAttribute("data-sonde-taux-virgule", "1");
    return true;
  }, ma, code, muster).then((ok) => ok ? 'input[data-sonde-taux-virgule="1"]' : null);
}

/** Vide le champ puis TAPE `texte` au clavier — de vrais événements clavier,
 *  filtrés par le navigateur comme le serait la frappe d'un salarié réel.
 *  Aucun setter JS ici : c'est tout l'intérêt du test. Vidage par Ctrl+A puis
 *  Delete (pas un Backspace après un triple-clic : sur ce champ contrôlé
 *  React, l'écart entre le clic et la frappe suivante laisse parfois le
 *  re-rendu perdre la sélection avant que Backspace n'agisse — Ctrl+A la
 *  restaure juste avant Delete). `texte` vide = vidage seul. */
async function tippen(page, o, selecteur, texte) {
  await page.click(selecteur);
  await page.keyboard.down("Control");
  await page.keyboard.press("KeyA");
  await page.keyboard.up("Control");
  await page.keyboard.press("Delete");
  await o.attendre(300);
  // 04.09.2026 (19 h, trois laufs) : « 12.5125 » — le Ctrl+A/Delete tombait sur la cellule d'AVANT le
  // re-rendu (la persistance de la frappe precedente remplace l'element), et le second « . » etait refuse
  // par le champ numerique deja decimal. On VERIFIE que le champ est vide avant de taper ; sinon on le vide
  // par le setter natif (React voit l'evenement) et on refocalise l'element VIVANT.
  for (let essai = 0; essai < 3; essai++) {
    const reste = await page.evaluate((sel) => { const e = document.querySelector(sel); return e ? e.value : null; }, selecteur);
    if (!reste) break;
    await page.evaluate((sel) => {
      const e = document.querySelector(sel); if (!e) return;
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
      setter.call(e, ""); e.dispatchEvent(new Event("input", { bubbles: true }));
    }, selecteur);
    await o.attendre(200);
    await page.click(selecteur);
  }
  if (texte) await page.type(selecteur, texte, { delay: 80 });
  // Le blur déclenche le journal (`spur`) ET l'écriture ; les 2 s qui
  // suivent sont l'aller-retour de `setStammdaten`, pas un confort : lire
  // `.value` serait immédiat, mais c'est la PERSISTANCE qu'on attend —
  // sans elle la restauration ne survivrait pas à la fermeture de la page.
  await page.evaluate((sel) => { const e = document.querySelector(sel); if (e) e.blur(); }, selecteur);
  await o.attendre(2000);
}

export const probe = {
  nom: "lohn-bord-taux-virgule",
  braucht: "sitzung",
  origine: "R01 · A5 (LES BORDS)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(3000);
    const surLaMaison = await page.evaluate(() => !document.querySelector("input[type=password]"));
    o.ok(surLaMaison, "le profil V10 arrive connecté (aucun formulaire de connexion)");
    if (!surLaMaison) return;

    const pret = await versStundenloehne(page, o);
    o.ok(pret, "la section STUNDENLÖHNE JE MITARBEITER & FUNKTION est rendue"
      + " (sinon, la mesure navigation_clics dit lequel des deux clics a manqué sa cible)");
    if (!pret) return;

    const avant = await lireCellule(page, MA, CODE, SEC_MUSTER);
    o.mesure("taux_virgule_avant", avant);
    o.ok(!avant.manque,
      `${MA} porte une ligne et le code ${CODE} y porte une cellule — ${avant.manque || "les deux sont là"}`);
    if (avant.manque) return;

    const selecteur = await selecteurDeLaCellule(page, MA, CODE, SEC_MUSTER);
    o.ok(!!selecteur, "la cellule cible est repérée pour la frappe clavier");
    if (!selecteur) return;

    // ============================================================
    //  04.09.2026 (11 h), session — LE SOL SE REPREND AU DEPART, PAS SEULEMENT A LA FIN.
    //  Le Verlauf de production (state:eventlog, lu en lecture seule) montre le mecanisme du
    //  residu « 1 » (K-1444, revenu deux fois) : cette sonde tape « 12,5 » touche par touche,
    //  le champ controle persiste a chaque frappe, et quand le LAUF EST TUE entre deux touches
    //  (Porte abattue, Chrome ferme de l exterieur — 03.09 22 h 49 et 04.09 10 h 14), le « 1 »
    //  reste sans ligne de Verlauf et le `finally` ci-dessous n a jamais couru. Le lauf SUIVANT
    //  trouvait la cellule sale, la disait et laissait la salete au voisin lohn-funktionen-
    //  katalog, qui joue APRES elle (ordre alphabetique : bord < funktionen) et lisait donc le residu.
    //  Desormais : une cellule qui n est pas au sol AVANT le test est un residu d instrument —
    //  il se mesure (residu_avant), se rend (tippen ""), et le test part d un sol propre.
    // ============================================================
    if (avant.valeur !== SOL) {
      o.mesure("residu_avant", { valeur: avant.valeur, badInput: avant.badInput });
      try {
        await tippen(page, o, selecteur, "");
        const propre = await lireCellule(page, MA, CODE, SEC_MUSTER);
        o.mesure("residu_rendu", propre);
        o.ok(propre.valeur === SOL, `RESIDU D INSTRUMENT RENDU AU DEPART : la cellule portait « ${avant.valeur} » (lauf precedent tue) — lu apres vidage valeur="${propre.valeur}"`);
      } catch (e) {
        o.mesure("residu_exception", String(e).slice(0, 200));
      }
    }

    // ============================================================
    //  a) TOUT CE QUI SUIT ÉCRIT. La restauration est due quoi qu'il
    //  arrive : elle vit dans le `finally`, et rien — ni une capture
    //  ratée, ni un nœud re-rendu — ne peut la faire sauter.
    // ============================================================
    try {
      await tippen(page, o, selecteur, "12,5");

      const apresVirgule = await lireCellule(page, MA, CODE, SEC_MUSTER);
      o.mesure("taux_virgule_apres_saisie_virgule", apresVirgule);
      const casseSilencieuse = apresVirgule.valeur === "125";
      o.ok(!casseSilencieuse,
        `LE BORD : taper « 12,5 » (virgule) ne doit PAS se figer en « 125 » (100x le taux voulu, silencieux) — lu valeur="${apresVirgule.valeur}"`);
      o.mesure("taux_virgule_valeur_reelle", apresVirgule.valeur);
      // b) Le troisième dénouement possible, invisible à l'instrument
      // jusqu'à cette nuit : Chrome garde « 12,5 » sous les yeux et ne rend
      // RIEN dans `.value`. Ce n'est ni 12.5 ni 125 — c'est un champ que
      // l'app ne lira jamais, et que le salarié croit rempli.
      o.mesure("taux_virgule_badinput", apresVirgule.badInput);
      o.ok(apresVirgule.badInput === false,
        `LE BORD (seconde face) : « 12,5 » ne doit pas laisser un champ ILLISIBLE (l'écran garde la frappe, .value rend "") — badInput=${apresVirgule.badInput}`);
      o.ok(apresVirgule.valeur === "12.5",
        `la cellule porte bien "12.5" après la frappe (idempotent d'un lauf à l'autre, lu="${apresVirgule.valeur}")`);

      await bild(page, o, "v10-r01-a5-taux-virgule.jpeg");

      // Second temps : la MÊME frappe avec un POINT, comme témoin de
      // comparaison — pour dire si le bord est spécifique à la virgule ou
      // touche toute saisie décimale.
      await tippen(page, o, selecteur, "12.5");
      const apresPoint = await lireCellule(page, MA, CODE, SEC_MUSTER);
      o.mesure("taux_point_apres_saisie", apresPoint);
      o.ok(apresPoint.valeur === "12.5" && apresPoint.badInput === false,
        `TÉMOIN : taper « 12.5 » (point) donne bien "12.5" à l'écran — lu valeur="${apresPoint.valeur}", badInput=${apresPoint.badInput}`);

      await bild(page, o, "v10-r01-a5-taux-point.jpeg");
    } finally {
      // ============================================================
      //  SOL RENDU (doctrine du semis, Wortlaut 174+175) : cette sonde
      //  ÉCRIT sur un champ réel (pas un instant zéro qui ne revient
      //  plus) — elle doit donc le rendre vide en repartant, comme
      //  TEST 48 restaure le Grundlohn qu'il déplace. Sans ce geste, la
      //  valeur « 12.5 » laissée ici contredit le statut de
      //  P-R01-GERING36 comme « témoin sans aucun barème propre » que
      //  TEST 43/44 établissent et réutilisent (constaté le 27.08 soir :
      //  lohn-funktionen-katalog est passé rouge à cause de ce résidu,
      //  corrigé hors sonde puis réparé ici à la source).
      //
      //  a) Le geste est dans un `finally` depuis le 03.09 : il rendait
      //  le sol seulement quand tout s'était bien passé — c'est-à-dire
      //  exactement quand ce n'était pas nécessaire.
      // ============================================================
      //  b) 03.09.2026 (soir · correcteur R01) — LE SOL SE REND, PUIS SE
      //  RELIT, PUIS SE REPREND. Le résidu « 1 » trouvé ce soir sur
      //  P-R01-GERING36 / code 150 (le témoin ET la cellule de cette sonde)
      //  a fait rougir lohn-funktionen-katalog DEUX FOIS — K-1569 (a) « taux
      //  explicite sur le 2e des 13 codes » et (b) « title illisible :
      //  "150 SA" », qui n'est que la conséquence du premier. Un seul essai
      //  de vidage ne suffit pas : sur ce champ contrôlé React, le re-rendu
      //  peut reposer la valeur entre le Delete et le blur, et la sonde
      //  repartait alors en laissant sa saisie derrière elle. On relit, et
      //  on reprend UNE fois — puis, quoi qu'il arrive, l'assertion dit la
      //  vérité sous son nom.
      let apresRestauration = { valeur: null, badInput: null, manque: "restauration non jouée" };
      try {
        await tippen(page, o, selecteur, "");
        apresRestauration = await lireCellule(page, MA, CODE, SEC_MUSTER);
        if (apresRestauration.valeur !== SOL) {
          o.mesure("restauration_second_essai_depuis", apresRestauration.valeur);
          await tippen(page, o, selecteur, "");
          apresRestauration = await lireCellule(page, MA, CODE, SEC_MUSTER);
        }
      } catch (e) {
        // Un catch qui AVALE serait pire que le défaut : l'échec du sol
        // rendu est le fait le plus grave que cette sonde puisse mesurer.
        // Il est donc mesuré, et l'assertion qui suit rougit sur le
        // `valeur: null` qu'il laisse.
        o.mesure("restauration_exception", String(e).slice(0, 200));
      }
      o.mesure("taux_apres_restauration", apresRestauration);
      o.ok(apresRestauration.valeur === SOL && apresRestauration.badInput === false,
        "SOL RENDU : la cellule est revenue à l'héritage pur (vide ET lisible) après le test"
        + ` — lu valeur="${apresRestauration.valeur}", badInput=${apresRestauration.badInput}`
        + (apresRestauration.manque ? ` (${apresRestauration.manque})` : ""));
      // LA CONTRADICTION QUE CE BORD EXISTE POUR NOMMER : une fois la
      // cellule rendue à l'héritage, l'écran RÉAFFICHE le taux hérité en
      // écriture allemande — `eurKurz` pose une VIRGULE dans le
      // placeholder comme dans le title (« 16,5 »). L'app montre donc au
      // salarié, à cette place exacte, l'écriture qu'elle refuse qu'il
      // tape. MESURÉ, jamais asserté : ce n'est pas à cette sonde de
      // trancher lequel des deux doit céder — le fait suffit au rapport.
      o.mesure("heritage_affiche_avec_virgule", {
        placeholder: apresRestauration.placeholder ?? null,
        title: apresRestauration.title ?? null,
        virgule: /,/.test(String(apresRestauration.placeholder || ""))
          || /,/.test(String(apresRestauration.title || "")),
      });
      // Le marqueur ne survit pas à la sonde : la page est fermée par le
      // cadre, mais un lauf qui la réutiliserait y trouverait un sélecteur
      // ambigu (voir selecteurDeLaCellule).
      try {
        await page.evaluate(() => {
          for (const v of document.querySelectorAll("[data-sonde-taux-virgule]")) v.removeAttribute("data-sonde-taux-virgule");
        });
      } catch (e) {
        o.mesure("marqueur_non_nettoye", String(e).slice(0, 160));
      }
    }
  },
};
