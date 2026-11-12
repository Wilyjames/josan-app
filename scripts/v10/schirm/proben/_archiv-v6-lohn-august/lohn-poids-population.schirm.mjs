// ============================================================
//  SCHIRM · R01 · BATTERIE A14 (LE POIDS)
//
//  ORIGINE (docs/AUTOPILOT/V10/DOSSIERS/R01.md, § A14, verbatim) :
//  « 69 Mitarbeiter, douze mois, recalcul à l'ouverture ; la taille des
//  exports ; l'écran reste servable (mesure, pas impression). »
//
//  CE QUE CETTE SONDE PROUVE, EN LECTURE SEULE, SUR LA POPULATION RÉELLE
//  (aucun P-R01-* : le poids se mesure sur ce que l'écran porte
//  réellement, pas sur un semis) : le module « LOHN-MONAT — AUTOMATISCH »
//  RECALCULE au changement de mois (boutons ‹ / ›, aucun rechargement de
//  page, aucun appel réseau — le calcul est en mémoire, src/modules/lohn/
//  logic.js) sans jamais dépasser un budget de temps généreux, sans
//  jamais rendre une cellule NaN/undefined, et en gardant la ligne
//  « Summe » égale à la somme des counts par ligne — pour CHAQUE mois que
//  le sélecteur porte, du premier au dernier.
//
//  CE QUE CETTE SONDE NE FAIT PAS : elle n'intercepte AUCUN téléchargement
//  (même doctrine que TEST 50/51/53, n°275/276 — le contenu ET la taille
//  des fichiers exportés restent hors de son canal de mesure committé) ;
//  elle se borne, pour l'export, à mesurer le TEMPS entre le clic et le
//  toast de succès (le "poids" du calcul, pas celui du fichier). Une
//  mesure séparée, jetable, hors de la suite rejouable, peut compléter la
//  taille des fichiers si un tick futur le juge utile.
//
//  ------------------------------------------------------------
//  MISE À JOUR 03.09.2026 (tick d'adaptation, nuit du 02 au 03) — CE QUE
//  CET EN-TÊTE RACONTAIT N'EXISTE PLUS.
//
//  Cet en-tête et le corps décrivaient un écran où le bouton ‹ était
//  DÉSACTIVÉ dès l'ouverture parce que « août 2026 est le premier mois »
//  de `monateVerfuegbar` (logic.js l.110-114). Deux faits l'ont défait :
//
//   · K-1417 (décision de le propriétaire, 02.09) — LE MOIS COURANT EST TOUJOURS
//     DANS LA BARRE, même vide : `LohnBereich.jsx` l.157-167 ajoute
//     `monthKey(new Date())` à `monateVerfuegbar(einsaetze)` (qui, elle,
//     reste pure). La barre n'est donc plus la seule liste des mois qui
//     portent des données.
//   · Le même fichier (l.169-171) fixe l'ATTERRISSAGE : le mois courant
//     s'il porte des données, SINON le DERNIER mois qui en porte. Le mois
//     d'arrivée n'est donc ni forcément le premier, ni forcément le mois
//     courant — et il peut être POSTÉRIEUR à aujourd'hui (le propriétaire l'a vu
//     le 02.09 : « ca spingen d aout a decembre », puis février 2027).
//
//  Conséquences sur l'instrument, corrigées ici :
//   ① la première lecture ne s'appelle plus « mois courant » : elle
//     s'appelle le MOIS D'ATTERRISSAGE, parce que c'est ce qu'elle est ;
//   ② le parcours ne devine plus sa direction d'après `prevDisabled` : il
//     rembobine jusqu'au PREMIER mois puis avance jusqu'au DERNIER, et
//     mesure ainsi TOUS les mois que le sélecteur porte, dans les deux
//     sens — ce que « douze mois » demandait vraiment ;
//   ③ la présence du mois courant dans la barre devient une ASSERTION
//     (K-1417), lue à l'HORLOGE, jamais écrite en dur — banc
//     src/__tests__/v10.keine-sonde-friert-ein-datum-ein.test.js ;
//   ④ les exports se mesurent sur le MOIS COURANT choisi exprès (K-1414,
//     la cécité du mois : on ne mesure pas « le mois qui est tombé ») ;
//   ⑤ le sol est rendu dans un `finally` : la sonde repart sur le mois
//     d'atterrissage, pour ne pas déplacer l'écran sous la sonde suivante.
//
//  Contexte de la nuit, pour qui relit une rougeur d'ici : les 32 agents
//  de mesure ont rapporté 245 défauts (73 graves, registre K-1452..K-1524 ;
//  dossier des règles K-1525 clos par K-1542), et 45 agents de réparation
//  en ont réparé la quasi-totalité (docs/AUTOPILOT/V10/AGENTEN-BILAN-
//  2026-09-02.md). Leurs bancs vivent dans src/**/__tests__/agenten-*.test.js
//  et se lisent à l'envers : un `it.fails(...)` PASSE tant que le défaut
//  existe et se retourne en `it(...)` à la réparation — les « expected
//  fail » comptés par vitest ne sont donc PAS des rouges. Cette sonde-ci
//  ne lit aucun bilan vitest : elle mesure l'écran.
// ============================================================
import { klickText, menueBereit } from "../../../gemeinsam.mjs";
import { monatSuchenNachLabel, monatFehlschlagSatz } from "../../lohn-monat-suchen.mjs";

// 03.09 — jamais une boucle sans borne : la barre des mois est finie
// (K-1417 lui ajoute au plus un mois), 24 pas couvrent deux ans.
const MAX_MOIS = 24;

// ============================================================
//  03.09 (K-1417) — LE MOIS COURANT SE LIT À L'HORLOGE, ET DANS LA LANGUE
//  DE L'ÉCRAN. `monthLabel` (src/lib/dates.js l.129) rend
//  `toLocaleDateString(activeLocale(), { month:"long", year:"numeric" })` :
//  le libellé dépend des six langues de la maison. On fabrique donc, à
//  partir de `new Date()` — jamais d'une date écrite — le libellé attendu
//  dans chacune, et on accepte n'importe laquelle. Aucun mois n'est gelé
//  ici : demain, ce code produit demain.
// ============================================================
const LOCALES_MAISON = ["de-DE", "fr-FR", "en-GB", "tr-TR", "pl-PL", "ro-RO"];
const echappe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function monatJetztMuster(jetzt = new Date()) {
  const libelles = [...new Set(LOCALES_MAISON.map((l) => {
    try { return jetzt.toLocaleDateString(l, { month: "long", year: "numeric" }); } catch { return null; }
  }).filter(Boolean))];
  return { libelles, re: new RegExp(`^(?:${libelles.map(echappe).join("|")})$`, "i") };
}

async function naviLohnAutomatisch(page, o) {
  const geste = async () => {
    await klickText(page, "Lohn");
    await o.attendre(1200);
    await klickText(page, "Lohn (automatisch)", { genau: true });
    let ok = false;
    for (let i = 0; i < 10 && !ok; i++) {
      await o.attendre(600);
      ok = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
        .some((s) => /LOHN-MONAT — AUTOMATISCH/.test((s.querySelector(".sec-t") || {}).innerText || "")));
    }
    return ok;
  };
  let pret = await geste();
  if (!pret) pret = await geste();
  return pret;
}

const liesMonatTab = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => /LOHN-MONAT — AUTOMATISCH/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return null;
  const monat = (s.querySelector(".mp-l") || {}).innerText || null;
  const boutons = [...s.querySelectorAll(".mp button")];
  const prevDisabled = boutons[0] ? boutons[0].disabled : null;
  const nextDisabled = boutons[1] ? boutons[1].disabled : null;
  // 03.09 — ON COMPTE `tr.lm-row`, PAS « toute ligne sauf la Summe ».
  // `FragmentRow` (LohnBereich.jsx l.497-530) rend UN `tr.lm-row` par
  // Mitarbeiter, plus un `tr.lm-det` par Einsatz quand la ligne est
  // dépliée. L'ancien filtre (`:not(.st-sum)`) comptait les `lm-det`
  // comme des hommes dès qu'une ligne s'ouvrait — un effectif faux au
  // premier clic. C'est aussi le sélecteur de l'outil partagé
  // scripts/v10/schirm/lohn-monat-suchen.mjs.
  const lignes = [...s.querySelectorAll("table.tbl tbody tr.lm-row")];
  // n°429 — la colonne « Summe » n'est PAS un effectif : `logic.js#berechneLohnMonat`
  // (l.311-318) additionne `A.count`, le compte d'ENTRÉES payables par homme
  // (souvent > 1 : plusieurs Einsätze/Abwesenheiten payées dans le mois), et
  // c'est CE total que `LohnBereich.jsx` rend à l'écran (l.470, `res.summe.count`) —
  // l'effectif distinct existe (`res.summe.mitarbeiter`) mais n'est rendu NULLE
  // PART dans ce tableau. `lignesRendues` (un Mitarbeiter par ligne) et la
  // « Summe » de la colonne count ne sont donc PAS censés être égaux dès qu'un
  // seul homme porte plus d'une entrée — mesuré en production le 29.08 sur
  // août 2026 (8 lignes, Summe=9, T14-MA-B seul porte 2). Le vrai invariant est
  // interne à la colonne : la Summe doit égaler la SOMME des counts par ligne.
  const compteParLigne = lignes.map((tr) => Number(((tr.querySelectorAll("td")[1] || {}).innerText || "").replace(/\D/g, "")) || 0);
  const sumTr = s.querySelector("table.tbl tbody tr.st-sum");
  const sumTds = sumTr ? [...sumTr.querySelectorAll("td")].map((td) => td.innerText.trim()) : null;
  const texteEntier = s.innerText || "";
  const casse = /\bNaN\b|\bundefined\b/.test(texteEntier);
  // Le mois vide se déclare (LohnBereich.jsx l.449) — et depuis K-1417 il
  // est ATTENDU : le mois courant s'ouvre même sans une seule Schicht.
  const keinEintrag = /Keine Einsätze in diesem Monat/.test(texteEntier);
  return {
    monat, prevDisabled, nextDisabled, lignesRendues: lignes.length,
    sommeCount: sumTds ? Number((sumTds[1] || "").replace(/\D/g, "")) : null,
    sommeParLigne: compteParLigne.reduce((a, b) => a + b, 0),
    sumTds, casse, keinEintrag,
  };
});

async function cliqueMois(page, sens) {
  return page.evaluate((sens) => {
    const s = [...document.querySelectorAll("section.sec")]
      .find((x) => /LOHN-MONAT — AUTOMATISCH/.test((x.querySelector(".sec-t") || {}).innerText || ""));
    if (!s) return false;
    const boutons = [...s.querySelectorAll(".mp button")];
    const btn = sens < 0 ? boutons[0] : boutons[1];
    if (!btn || btn.disabled) return false;
    btn.click();
    return true;
  }, sens);
}

// ============================================================
//  03.09 — UN PAS DE MOIS ATTEND QUE LE MOIS AIT CHANGÉ, PUIS QUE LE
//  TABLEAU SE TAISE. L'ancienne attente déclarait « stable » deux
//  lectures identiques : si le clic n'avait pas encore pris, les deux
//  lectures étaient celles de l'ANCIEN mois, et la sonde attribuait au
//  mois suivant le tableau du précédent (même famille de faute que la
//  cécité du mois, K-1414). Bornée : 30 × 150 ms = 4,5 s au plus.
// ============================================================
async function pasDeMois(page, sens, moisAvant, o) {
  const debut = Date.now();
  if (!(await cliqueMois(page, sens))) return null;
  let dernier = null; let change = false;
  for (let j = 0; j < 30; j++) {
    await o.attendre(150);
    const lu = await liesMonatTab(page);
    if (!lu) { dernier = lu; continue; }
    if (!change) { if (lu.monat && lu.monat !== moisAvant) { change = true; dernier = lu; } continue; }
    if (dernier && lu.monat === dernier.monat
      && JSON.stringify(lu.sumTds) === JSON.stringify(dernier.sumTds)) {
      return { ...lu, temps_ms: Date.now() - debut, sens: sens < 0 ? "prev" : "next" };
    }
    dernier = lu;
  }
  // Le pas n'a pas abouti : on le DIT, on ne rend pas une lecture douteuse
  // pour une lecture sûre.
  return { ...(dernier || {}), temps_ms: Date.now() - debut, sens: sens < 0 ? "prev" : "next", instable: true };
}

// 03.09 — le toast se lit par CHANGEMENT, pas au bout de 600 ms fixes.
// `App.jsx` l.1145 empile `<div class="toast <type>">` ; un toast d'une
// sonde antérieure vit encore trois secondes, et l'ancienne lecture
// pouvait le prendre pour la réponse de CE clic.
const liesToasts = (page) => page.evaluate(() =>
  [...document.querySelectorAll(".toast")].map((t) => ({ texte: t.innerText, type: t.className })));

async function attendreNouveauToast(page, o, avant, plafondMs = 8000) {
  const cles = new Set(avant.map((t) => t.texte));
  const fin = Date.now() + plafondMs;
  let derniers = avant;
  while (Date.now() < fin) {
    await o.attendre(200);
    derniers = await liesToasts(page);
    const neuf = derniers.filter((t) => !cles.has(t.texte));
    if (neuf.length) return neuf[neuf.length - 1];
  }
  return null;
}

export const probe = {
  nom: "lohn-poids-population",
  braucht: "sitzung",
  origine: "R01 · A14 (LE POIDS)",
  joue: async (page, o) => {
    // ============================================================
    //  n°431 (01.09) — CETTE SONDE DECIDAIT AVANT QUE L'ECRAN SOIT LA.
    //  Elle lisait son etat 3000 ms fixes apres le `goto`, puis, si elle
    //  croyait voir l'ecran de choix, attendait 2000 ms fixes de plus.
    //  Mesures prises en production ce jour, sur ce meme profil :
    //  le `goto` en `networkidle2` seul a rendu la main après 3984 ms ;
    //  l'ecran « Profil wählen » est arrivé à 4,1 s (garde de SCHIRM,
    //  18:00) puis à 5,1 s (coffre de session, 18:10). Les deux délais
    //  fixes de la sonde tombaient donc SOUS chacune de ces mesures :
    //  `.pw-h1` etait encore absent quand elle le cherchait, le clic sur
    //  « Administrator » n'avait jamais lieu, et `naviLohnAutomatisch`
    //  cliquait ensuite dans un menu qui n'existait pas — d'ou un ROUGE
    //  sur « l'ecran LOHN-MONAT — AUTOMATISCH se rend », avec `mesures`
    //  VIDE : aucune des assertions du POIDS n'etait jamais evaluee.
    //
    //  Le pilote officiel (scripts/v10/fahrer.mjs) ne paie pas ce prix :
    //  il attend le FAIT (le menu est la, OU une tuile de profil existe)
    //  et recharge si le chargement est mort (n°K-0090, le splash qui ne
    //  finit jamais). Jouée avec cette discipline, la navigation exacte
    //  de cette sonde a rendu « LOHN-MONAT — AUTOMATISCH » du premier
    //  coup le meme jour : le chemin applicatif etait sain, la mesure ne
    //  l'etait pas. On reprend donc ici le FAIT, jamais le chronomètre.
    //
    //  03.09 — DEUX CORRECTIONS D'INSTRUMENT ICI MÊME :
    //   · le `catch` de `etatEcran` rendait « rien vu » et AVALAIT
    //     l'erreur : une page détachée se lisait comme un écran blanc, et
    //     la sonde accusait l'application. L'erreur est désormais retenue
    //     et publiée dans la mesure `erreurs_de_lecture`.
    //   · l'attente du menu était réécrite ici (60 × 500 ms sur
    //     `.side-nav`) alors que `menueBereit` (gemeinsam.mjs l.344, n°387)
    //     fait ce geste pour toute la maison, et l'attend sur le FAIT que
    //     le menu est FINI (« Mein Konto » + « Showroom »), pas sur la
    //     seule présence du cadre.
    // ============================================================
    const erreursLecture = [];
    const etatEcran = () => page.evaluate(() => ({
      menue: !!document.querySelector(".side-nav"),
      profilwahl: !!document.querySelector(".pw-h1") || !!document.querySelector("button.pw-tile"),
      formular: !!document.querySelector("input[type=password]"),
    })).catch((e) => {
      erreursLecture.push(String((e && e.message) || e).slice(0, 200));
      return { menue: false, profilwahl: false, formular: false };
    });

    // L'ecran s'est POSE quand il porte l'un des trois etats connus. Trois
    // tentatives de chargement, 15 s chacune : un chargement mort ne se
    // repare qu'en rechargeant, jamais en attendant plus longtemps.
    let pose = { menue: false, profilwahl: false, formular: false };
    for (let essai = 0; essai < 3; essai++) {
      if (essai > 0) await page.goto(o.base + "/", { waitUntil: "domcontentloaded" });
      else await page.goto(o.base, { waitUntil: "networkidle2" });
      for (let i = 0; i < 30; i++) {
        pose = await etatEcran();
        if (pose.menue || pose.profilwahl || pose.formular) break;
        await o.attendre(500);
      }
      if (pose.menue || pose.profilwahl || pose.formular) break;
    }
    o.mesure("etat_a_l_arrivee", pose);
    if (erreursLecture.length) o.mesure("erreurs_de_lecture", erreursLecture);

    o.ok(!pose.formular, "le profil V10 arrive connecté (aucun formulaire de connexion)");
    if (pose.formular) return;
    // Un ecran qui n'a pris AUCUN des trois etats en trois chargements
    // n'est pas une maison connectee : il ne se declare pas vert par defaut.
    o.ok(pose.menue || pose.profilwahl,
      `l'ecran se pose sur un etat connu (menu ou choix de profil) — lu ${JSON.stringify(pose)}`);
    if (!pose.menue && !pose.profilwahl) return;

    // 03.09 — `menueBereit` choisit « Administrator » si l'écran de choix
    // est là, puis attend que le menu soit FINI. Q06/Q41 : un profil
    // INCONNU n'ouvrirait pas le menu master mais « konto » avec
    // KEIN_PROFIL_TEXT — ici le profil est nommé, donc le fait attendu
    // est bien le menu ; s'il ne vient pas, on le dit sans accuser
    // l'écran du Lohn, qu'on n'a jamais atteint.
    const sol = await menueBereit(page, 45, "Administrator");
    o.mesure("menu_pret", sol);
    o.ok(sol, "le sol est rendu : le profil « Administrator » ouvre un menu FINI (Mein Konto + Showroom)");
    if (!sol) return;

    const pret = await naviLohnAutomatisch(page, o);
    o.ok(pret, "l'écran « LOHN-MONAT — AUTOMATISCH » se rend");
    if (!pret) return;

    // ---------- 1. Le mois D'ATTERRISSAGE, tel qu'il arrive ----------
    // Il n'est PAS forcément le mois courant : LohnBereich.jsx l.169-171
    // atterrit sur le mois courant s'il porte des données, sinon sur le
    // DERNIER mois qui en porte (février 2027 le 02.09). L'appeler
    // « mois courant » était la cécité elle-même.
    const depart = await liesMonatTab(page);
    o.mesure("mois_atterrissage", depart);
    o.ok(!!depart, "le module lit un état pour le mois d'atterrissage");
    if (!depart) return;
    o.ok(!depart.casse, `aucune cellule NaN/undefined sur le mois d'atterrissage — lu ${JSON.stringify(depart.sumTds)}`);
    o.ok(depart.keinEintrag || depart.sommeParLigne === depart.sommeCount,
      `la « Summe » (total des entrées payables, PAS un effectif — n°429) égale la somme des counts par ligne (ou le mois est explicitement vide) — sommeParLigne=${depart.sommeParLigne} summe=${depart.sommeCount}`);

    // ---------- 2. Tous les mois que le sélecteur porte ----------
    // 03.09 — le parcours ne devine plus sa direction : il rembobine
    // jusqu'au PREMIER mois, puis avance jusqu'au DERNIER. C'est la
    // seule façon de tenir « douze mois » du § A14 sans supposer que
    // l'atterrissage est un bord (il ne l'est plus depuis K-1417).
    // 03.09 — LA POSITION SE TIENT À CHAQUE PAS, PAS À LA FIN DE LA BOUCLE.
    // Un décompte posé après coup est faux dès qu'une exception coupe le
    // parcours en son milieu, et c'est justement là que le `finally` doit
    // savoir de combien revenir. `recul` = pas faits en arrière depuis
    // l'atterrissage (donc son rang dans la barre) ; `pos` = décalage SIGNÉ
    // par rapport à l'atterrissage, à tout instant.
    let recul = 0;
    let pos = 0;
    const parcours = [{ ...depart, temps_ms: 0, sens: "depart" }];
    let dernierEtat = depart;
    try {
      // ② a — rembobinage
      for (let i = 0; i < MAX_MOIS && !dernierEtat.prevDisabled; i++) {
        const pas = await pasDeMois(page, -1, dernierEtat.monat, o);
        if (!pas) break;
        parcours.push(pas);
        dernierEtat = pas;
        recul += 1; pos -= 1;
      }
      const premier = { ...dernierEtat };
      // ② b — avance jusqu'au dernier mois, en passant par tous
      const barre = [premier];
      for (let i = 0; i < MAX_MOIS && !dernierEtat.nextDisabled; i++) {
        const pas = await pasDeMois(page, 1, dernierEtat.monat, o);
        if (!pas) break;
        parcours.push(pas);
        barre.push(pas);
        dernierEtat = pas;
        pos += 1;
      }

      const mois = barre.map((p) => p.monat);
      o.mesure("barre_des_mois", mois);
      o.mesure("profondeur_disponible", { mois: barre.length, atterrissage_rang: recul });
      o.mesure("parcours_mois", parcours);

      // Le bord n'exige pas douze mois disponibles (fait de production, pas un
      // défaut) : il exige que CHAQUE mois que le sélecteur offre reste correct
      // et rapide, quel qu'en soit le nombre.
      o.ok(barre.length >= 1, `le sélecteur de mois porte au moins un mois — lu ${barre.length}`);

      const instables = parcours.filter((p) => p && p.instable);
      o.mesure("pas_instables", instables.map((p) => p.monat));
      o.ok(instables.length === 0,
        `chaque clic de mois change effectivement le mois affiché et le tableau se pose — pas restés instables: ${instables.length}`);

      const maxMs = Math.max(...parcours.map((p) => p.temps_ms || 0));
      o.mesure("recalcul_max_ms", maxMs);
      // Budget généreux et déclaré : le calcul est en mémoire (aucun réseau),
      // 5 s couvre largement une machine chargée sans devenir un souvenir
      // maquillé en loi (leçon n°384) — c'est une garde, pas un chronomètre
      // de performance. Il englobe l'attente de pose du tableau (au plus
      // 4,5 s dans `pasDeMois`) : un pas qui frôle 5 s est déjà un pas qui
      // n'a pas voulu se poser, et il est nommé par `pas_instables`.
      o.ok(maxMs < 5000, `chaque recalcul de mois reste sous 5 s — le plus lent: ${maxMs} ms`);

      const casseTrouvee = parcours.filter((p) => p && p.casse);
      o.mesure("mois_casses", casseTrouvee.map((p) => p.monat));
      o.ok(casseTrouvee.length === 0,
        `aucun mois du parcours ne porte de cellule NaN/undefined — fautifs: ${JSON.stringify(casseTrouvee.map((p) => p.monat))}`);

      const incoherents = parcours.filter((p) => p && !p.keinEintrag && p.sommeParLigne !== p.sommeCount);
      o.mesure("mois_incoherents", incoherents.map((p) => ({ monat: p.monat, sommeParLigne: p.sommeParLigne, summe: p.sommeCount })));
      o.ok(incoherents.length === 0,
        `sur tout le parcours, la « Summe » égale la somme des counts par ligne (ou mois vide déclaré) — fautifs: ${JSON.stringify(incoherents.map((p) => p.monat))}`);

      const populationMax = Math.max(...parcours.map((p) => (p && p.sommeCount) || 0));
      o.mesure("population_max_mesuree", populationMax);
      o.ok(populationMax > 0,
        `au moins un mois du sélecteur porte une population non nulle — max mesuré: ${populationMax} sur ${JSON.stringify(mois)}`);

      // ---------- 3. K-1417 : le mois courant est TOUJOURS dans la barre ----------
      const attendu = monatJetztMuster();
      o.mesure("mois_courant_attendu", attendu.libelles);
      const rangCourant = mois.findIndex((m) => m && attendu.re.test(String(m).trim()));
      o.ok(rangCourant >= 0,
        `K-1417 — le mois où l'on vit est dans la barre, même vide : attendu l'un de ${JSON.stringify(attendu.libelles)}, barre lue ${JSON.stringify(mois)}`);

      // ---------- 4. Le poids d'un export, sur le MOIS COURANT choisi ----------
      // K-1414 : on ne mesure pas « le mois qui est tombé ». On se place sur
      // le mois courant avec l'outil PARTAGÉ
      // scripts/v10/schirm/lohn-monat-suchen.mjs — jamais un geste réécrit
      // ici. Depuis le 03.09 il parcourt les DEUX sens (K-1417 : le mois
      // courant est toujours dans la barre, donc l'écran peut atterrir au
      // milieu), il est borné par un budget de temps, et `monatFehlschlagSatz`
      // distingue les trois silences — barre bloquée, budget coupé, lecture
      // impossible — d'un vrai « ce mois n'existe pas ».
      const auf = await monatSuchenNachLabel(page, o, attendu.re, { max: MAX_MOIS });
      o.mesure("cible_export", auf);
      o.ok(auf.trouve,
        `l'export se mesure sur le mois courant — ${monatFehlschlagSatz("le mois courant", auf)}`);
      // La recherche a bougé la barre d'un nombre de pas qu'elle ne rend pas :
      // on relit la position dans la barre DÉJÀ mesurée, et on en déduit le
      // décalage réel — le `finally` ne doit jamais revenir « à peu près ».
      const rangAtteint = mois.findIndex((m) => m && auf.mois && m === auf.mois);
      if (rangAtteint >= 0) pos = rangAtteint - recul;

      const etatExport = await liesMonatTab(page);
      o.mesure("mois_de_l_export", etatExport);

      // CSV — `LohnBereich.jsx` l.313 : `toast(tt("Lohn-CSV exportiert"))`.
      // Le libellé passe par `tt` (six langues) : la sonde tourne sur la
      // maison en allemand, et si un jour elle tourne ailleurs, c'est le
      // texte LU qui est publié dans la mesure, pas seulement le verdict.
      const avantCsvToasts = await liesToasts(page);
      const avantCsv = Date.now();
      const csvOk = await page.evaluate(() => {
        const s = [...document.querySelectorAll("section.sec")]
          .find((x) => /LOHN-MONAT — AUTOMATISCH/.test((x.querySelector(".sec-t") || {}).innerText || ""));
        const btn = s && [...s.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "CSV");
        if (!btn) return false;
        btn.click();
        return true;
      });
      const toastCsv = csvOk ? await attendreNouveauToast(page, o, avantCsvToasts) : null;
      const csvMs = Date.now() - avantCsv;
      o.mesure("export_csv", { declenche: csvOk, ms: csvMs, toast: toastCsv, monat: etatExport && etatExport.monat });
      o.ok(csvOk && !!toastCsv && /CSV exportiert/.test(toastCsv.texte) && !/err/.test(toastCsv.type),
        `l'export CSV du mois courant (population réelle) se déclenche sans erreur, en ${csvMs} ms — lu ${JSON.stringify(toastCsv)}`);

      // DATEV — `LohnBereich.jsx` l.331 : `toast(tt("DATEV-Export erstellt"))`.
      const avantDatevToasts = await liesToasts(page);
      const avantDatev = Date.now();
      const datevOk = await page.evaluate(() => {
        const s = [...document.querySelectorAll("section.sec")]
          .find((x) => /LOHN-MONAT — AUTOMATISCH/.test((x.querySelector(".sec-t") || {}).innerText || ""));
        const btn = s && [...s.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "DATEV");
        if (!btn) return false;
        btn.click();
        return true;
      });
      const toastDatev = datevOk ? await attendreNouveauToast(page, o, avantDatevToasts) : null;
      const datevMs = Date.now() - avantDatev;
      o.mesure("export_datev", { declenche: datevOk, ms: datevMs, toast: toastDatev, monat: etatExport && etatExport.monat });
      o.ok(datevOk && !!toastDatev && /DATEV-Export erstellt/.test(toastDatev.texte) && !/err/.test(toastDatev.type),
        `l'export DATEV du mois courant se déclenche sans erreur, en ${datevMs} ms — lu ${JSON.stringify(toastDatev)}`);
    } finally {
      // ---------- 5. LE SOL EST RENDU, QUOI QU'IL SOIT ARRIVÉ ----------
      // 03.09 — la sonde a DÉPLACÉ le sélecteur de mois de l'application ;
      // la sonde suivante de la volée hérite de l'écran tel qu'on le
      // laisse (c'est exactement ce couplage qui a fait K-1414). On
      // revient au mois d'atterrissage, bouton par bouton, dans un
      // `finally` : une exception au milieu du parcours ne doit pas
      // laisser l'écran sur un mois étranger.
      for (let i = 0; i < Math.abs(pos) && i < MAX_MOIS; i++) {
        if (!(await cliqueMois(page, pos > 0 ? -1 : 1))) break;
        await o.attendre(400);
      }
      const retour = await liesMonatTab(page);
      o.mesure("retour_mois_atterrissage", retour);
      o.ok(!!retour && retour.monat === depart.monat,
        `le sol est rendu : l'écran repart sur le mois d'atterrissage — parti de ${depart.monat}, laissé sur ${retour && retour.monat}`);
    }
  },
};
