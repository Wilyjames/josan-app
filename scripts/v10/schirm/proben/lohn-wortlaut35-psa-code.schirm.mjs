// ============================================================
//  SCHIRM · R01 · A15 (SES CLAUSES DU WORTLAUT) — WORTLAUT 35, VERBATIM :
//  « Le catalogue codé (100 SI — 425 WS HFE) n'est pas seulement la liste
//  des menus : c'est la SEULE écriture admise dans les données. Les
//  anciennes graphies (« 100 SiPO », « ATWS-BED », « HFE », « SA-UV »,
//  « Helfer FA », « Koordinator ») sont EFFACÉES : toute semaine lue est
//  réécrite en écriture officielle (unpackWeek / weekEinsaetze), les
//  barèmes Lohn et les fiches PSA sont re-clés par code, et une chaîne qui
//  ne désigne aucune fonction codée est effacée — rien sans code ne
//  remonte au Lohn. La reconnaissance des vieilles graphies ne survit
//  qu'en interne, comme moteur de migration. »
//
//  CE QUE LES AUTRES SURFACES PROUVENT DÉJÀ, PAS REJOUÉ ICI (aucune
//  duplication) : les barèmes Lohn (STUNDENLÖHNE JE MITARBEITER,
//  FUNKTIONSZUSATZ) et le damier du Nachweis portent déjà, à l'écran,
//  EXACTEMENT les 13 codes du catalogue, dans l'ordre — TEST 44
//  (lohn-funktionen-katalog.schirm.mjs), fermé et vert.
//
//  CE QUI RESTE À PROUVER, ET QUE CETTE SONDE COUVRE :
//    1. LES FICHES PSA SONT RE-CLÉES PAR CODE. Le panneau « PSA &
//       SICHERHEIT JE FUNKTION » (Stammdaten) est engendré par
//       `FUNKTIONEN.map(...)` (src/legacy/App.jsx l.8579) — le catalogue
//       officiel, jamais une clé stockée librement. Une vieille graphie
//       ne PEUT structurellement pas y apparaître : la sonde vérifie que
//       les 13 lignes rendues, dans l'ordre, portent exactement les 13
//       libellés officiels (avec l'étoile Sakra sur 150/175/300,
//       `isSakraFn`), ni plus ni moins.
//    2. LE MOTEUR DE MIGRATION EST CÂBLÉ AUX TROIS POINTS QUE LE WORTLAUT
//       NOMME. Vérifié par LECTURE DE SOURCE, pas par mesure d'écran
//       (aucun geste ne prouve un point d'import à l'écran) — consigné
//       ici pour que le constat porte la preuve, pas seulement le geste :
//       `unpackWeek` (src/lib/woche.js l.228, champ `pers`) et
//       `weekEinsaetze` (l.296) appellent tous deux `normFunktion` sur la
//       fonction lue ; `psaFor`/`safeFor` (src/lib/psa.js l.20-21) font de
//       même avant de lire `sd.psa[fn]`. Les trois points cités par le
//       Wortlaut (semaines, barèmes Lohn, fiches PSA) sont donc bien la
//       MÊME fonction de migration, jamais une copie qui pourrait diverger.
//    3. LA COUCHE PURE EST EXHAUSTIVEMENT PROUVÉE AU BANC (pas un
//       navigateur, mais la seule preuve possible pour une fonction
//       PURE) : src/lib/__tests__/funktionen.test.js — les six anciennes
//       graphies nommées par le Wortlaut deviennent leur code officiel
//       (SiPO→100, ATWS-BED→400, HFE→425, SA-UV→150, Helfer FA→375,
//       Koordinator→275), et une chaîne sans code (« Chef de chantier »)
//       est EFFACÉE par `normFunktion` (rend ""). Rejouée par ce tick
//       (28.08, avant d'écrire cette sonde) : VERT, 52/52 assertions
//       (funktionen.test.js + woche.test.js).
//
//  CE QUE CETTE SONDE NE PROUVE PAS, ET POURQUOI (honnêteté du constat,
//  pas un manque caché) : elle ne peut pas exhiber une VRAIE ligne de
//  production qui porterait encore, dans son stockage, une graphie
//  antérieure au 04.08 — la seule preuve disponible sans lire le JSON
//  brut d'`app_state` (hors du geste d'une sonde d'écran) est que
//  CHAQUE écran qui affiche une fonction lit via `weekEinsaetze`, donc
//  RÉÉCRIT au vol quoi qu'il y ait en dessous ; la donnée elle-même
//  n'est jamais relue à froid ici. Même limite que TEST 53 sur la
//  clôture : câblé et prouvé par ailleurs, non exhibé sur un cas réel
//  faute d'un spécimen observable à l'écran.
// ============================================================
import { klickText, wartenAuf, menueBereit } from "../../gemeinsam.mjs";

// ============================================================
//  n°387 (28.08) — LE SOLL SE LIT A LA SOURCE, IL NE SE RECOPIE PAS.
//
//  Ce fichier portait un catalogue ECRIT A LA MAIN, avec un drapeau
//  `sakra` par ligne, et l'en-tete affirmait « l'etoile Sakra sur
//  150/175/300 ». La source dit autre chose, et elle est a deux lignes
//  de la : `isSakraFn` (src/lib/lohn.js l.302) rend vrai pour le code
//  150 et pour le 175, JAMAIS pour le 300. La production avait donc
//  raison et la sonde avait tort — elle accusait l'ecran d'avoir perdu
//  une etoile que l'app n'a jamais posee. Une recopie a la main est un
//  SOLL qui vieillit en silence : on IMPORTE la loi, comme
//  `rollen-probe` importe DISPO_ALLOW.
//
//  Le defaut etait invisible tant que la sonde n'atteignait pas son
//  assertion : la navigation echouait avant (meme n°387, premier
//  visage), et un 1/2 rouge cachait un 4/5 rouge.
// ============================================================
const { isSakraFn } = await import("../../../../src/lib/lohn.js");
const { FUNKTIONEN } = await import("../../../../src/lib/funktionen.js");
// Exactement ce que l'ecran engendre : App.jsx l.8590 rend
// `{f}{isSakraFn(f)?" ⭐":""}` pour chaque f de FUNKTIONEN, dans l'ordre.
const ATTENDU = FUNKTIONEN.map((f) => `${f}${isSakraFn(f) ? " ⭐" : ""}`);

async function versStammdaten(page, o) {
  // n°387 (28.08) : on ne clique pas dans un menu qui n'existe pas
  // encore, et on n'attend pas 1200 ms en esperant qu'il soit ne. Le
  // menu met de 2,2 s a 8,1 s a se rendre (mesure du 28.08) ; dans la
  // Porte chargee du meme matin, les deux clics de cette fonction sont
  // tombes dans le vide et la sonde a declare que la section « PSA &
  // SICHERHEIT JE FUNKTION » ne se rendait pas.
  // Et le menu n'existe PAS tant qu'aucun profil n'est choisi : on se
  // rend son propre sol au lieu de compter sur la sonde d'avant.
  await menueBereit(page, 45);
  await klickText(page, "Lohn");
  await wartenAuf(page, () => [...document.querySelectorAll("button, a, [role=button], li, div[onclick]")]
    .some((e) => (e.innerText || "").trim() === "Stammdaten"), 20);
  await klickText(page, "Stammdaten", { genau: true });
  let ok = false;
  for (let i = 0; i < 12 && !ok; i++) {
    await o.attendre(700);
    ok = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
      .some((s) => /PSA.*SICHERHEIT.*JE FUNKTION/.test((s.querySelector(".sec-t") || {}).innerText || "")));
  }
  return ok;
}

export const probe = {
  nom: "lohn-wortlaut35-psa-code",
  braucht: "sitzung",
  origine: "R01 · A15 (Wortlaut 35 — aucune fonction sans code, nulle part)",
  // ----------------------------------------------------------
  //  n°395 (28.08) — CETTE SONDE PORTAIT, SEULE, UNE DÉCLARATION QUI
  //  APPARTIENT À TOUTE L'APP.
  //
  //  Elle rougissait (K-0071) sur une ligne console étrangère au
  //  Wortlaut 35 : le refus du canal temps réel, journalisé au niveau
  //  error PAR DÉCISION (n°342, CLOSED, RETEST P2 — filet des 15 s
  //  prouvé à l'écran). Une main précédente a déclaré la ligne ICI, et
  //  la sonde est redevenue verte. Mais `app_state_rt` est souscrit une
  //  seule fois, globalement (src/supabase.js) : le refus tombe dans la
  //  sonde qui passait par là, et les VINGT-HUIT autres sondes
  //  authentifiées ne le déclaraient pas. La déclaration a donc été
  //  déplacée au cadre — `RAHMEN_KONSOLE_ERWARTET`, gemeinsam.mjs —
  //  d'où elle couvre les vingt-neuf. Rien n'est desserré : le plafond
  //  compte toujours, le dépassement rougit toujours (n°380), et le
  //  compte des lignes prises reste au rapport.
  //
  //  Aucune déclaration propre ne subsiste ici : cette sonde ne
  //  provoque, elle-même, aucune ligne rouge.
  // ----------------------------------------------------------
  joue: async (page, o) => {
    // ----------------------------------------------------------
    //  n°396 (28.08) — LA NAVIGATION ATTENDAIT UN SILENCE QUE CETTE APP
    //  NE FAIT PAS. `networkidle2` exige 500 ms à deux connexions ou
    //  moins ; or le démarrage tire une RAFALE de ~30 lectures
    //  `/rest/v1/app_state` (une requête par clé : chaque `plan:week:*`,
    //  `state:ist`, `state:lohnsaetze`, `state:antraege`, `app:stammdaten`…)
    //  et le filet des 15 s posé par n°342 la REJOUE sans fin. Il faut
    //  donc viser un creux ENTRE deux rafales, et personne ne le garantit.
    //
    //  MESURÉ avant d'être corrigé (scripts/v10/tmp/k71-netzruhe-diagnose.mjs,
    //  même couloir, trois passages en production, 28.08) : le même écran
    //  coûte 0,9 / 0,9 / 3,8 s en `domcontentloaded` et 11,4 / 18,2 /
    //  21,2 s en `networkidle2`. Sous un plafond DUR de 30 s, sans
    //  reprise, et sous une campagne à six mesureurs en parallèle
    //  (Wortlaut 187), 21 s franchit 30 s : cette sonde rendait ROUGE
    //  DEUX LAUFS SUR QUATRE, 0/1 assertion, sur un « Navigation timeout
    //  of 30000 ms exceeded » étranger au Wortlaut 35 qu'elle juge.
    //
    //  On fait donc ce que le pilote officiel de la maison fait déjà
    //  (fahrer.mjs) : charger, puis attendre LE FAIT. Et le `attendre(3000)`
    //  qui suivait est parti avec — c'était lui, le délai fixe que n°387
    //  avait banni de tout le reste de ce fichier sans monter jusqu'ici.
    //
    //  L'ATTENTE NE PEUT PAS ÊTRE « le menu est là » : l'assertion
    //  suivante affirme l'ABSENCE d'un formulaire de connexion, et une
    //  absence lue trop tôt est un FAUX VERT. On attend donc que l'app
    //  ait TRANCHÉ entre ses trois issues — menu, choix de profil, ou
    //  connexion — avant de la prendre au mot.
    // ----------------------------------------------------------
    await page.goto(o.base, { waitUntil: "domcontentloaded", timeout: 60000 });
    const entschieden = await wartenAuf(page, () => {
      if ((document.body.innerText || "").includes("WIRD GELADEN")) return false;
      return !!document.querySelector(".side-nav")
        || !!document.querySelector("button.pw-tile")
        || !!document.querySelector("input[type=password]");
    }, 60);
    o.ok(entschieden,
      "l'app a TRANCHÉ entre ses trois issues (menu latéral, choix de profil, ou formulaire de connexion) "
      + "— sans ce fait, « aucun formulaire de connexion » ne prouverait qu'une lecture trop tôt");
    if (!entschieden) return;

    const surLaMaison = await page.evaluate(() => !document.querySelector("input[type=password]"));
    o.ok(surLaMaison, "le profil V10 arrive connecté (aucun formulaire de connexion)");
    if (!surLaMaison) return;

    let pret = await versStammdaten(page, o);
    if (!pret) pret = await versStammdaten(page, o);
    o.ok(pret, "la section « PSA & SICHERHEIT JE FUNKTION » (Stammdaten) se rend");
    if (!pret) return;

    const lignes = await page.evaluate(() => {
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => /PSA.*SICHERHEIT.*JE FUNKTION/.test((s.querySelector(".sec-t") || {}).innerText || ""));
      return [...sec.querySelectorAll(".psa-row .psa-fn")].map((el) => el.innerText.trim());
    });
    o.mesure("psa_lignes_lues", lignes);

    o.ok(lignes.length === 13,
      `LE PANNEAU PSA PORTE EXACTEMENT 13 LIGNES — une par code du catalogue, aucune de plus (lu: ${lignes.length})`);
    o.ok(JSON.stringify(lignes) === JSON.stringify(ATTENDU),
      `LES FICHES PSA SONT RE-CLÉES PAR CODE, DANS L'ORDRE DU CATALOGUE — aucune ancienne graphie ne peut y apparaître, `
      + `le panneau est engendré depuis FUNKTIONEN (lu: ${JSON.stringify(lignes)}, attendu: ${JSON.stringify(ATTENDU)})`);

    // Aucune graphie ancienne nommée par le Wortlaut ne doit apparaître
    // NULLE PART dans cette section (titres, placeholders, textarea) —
    // dernier filet, au cas où une donnée orpheline se serait glissée
    // ailleurs que dans les 13 lignes attendues.
    const texteBrut = await page.evaluate(() => {
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => /PSA.*SICHERHEIT.*JE FUNKTION/.test((s.querySelector(".sec-t") || {}).innerText || ""));
      return sec.innerText || "";
    });
    const graphiesInterdites = ["100 SiPO", "ATWS-BED", "SA-UV", "Helfer FA", "375 HIBa"];
    const trouvees = graphiesInterdites.filter((g) => texteBrut.includes(g));
    o.mesure("graphies_interdites_cherchees", graphiesInterdites);
    o.ok(trouvees.length === 0,
      `AUCUNE ANCIENNE GRAPHIE nommée par le Wortlaut 35 n'apparaît dans le panneau PSA (cherché: ${JSON.stringify(graphiesInterdites)}, trouvé: ${JSON.stringify(trouvees)})`);

    await page.screenshot({ path: "v10-r01-wortlaut35-psa-code.jpeg", type: "jpeg", quality: 70 });
  },
};
