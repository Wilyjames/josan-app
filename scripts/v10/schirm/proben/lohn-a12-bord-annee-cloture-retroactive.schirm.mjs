// ============================================================
//  SCHIRM · R01 · BATTERIE A12 (LE TEMPS)
//
//  ORIGINE (dossier INSTRUIT R01, § III/A12, verbatim) : « Bords de mois
//  et d'annee ; une Schicht a cheval sur minuit au bord du mois ;
//  correction retroactive apres cloture ; l'Uebertrag et le 30.03
//  appartiennent a R4, la porte d'ici les LIT. »
//
//  CE QUE CETTE SONDE JOUE, EN PRODUCTION, SUR LES DONNEES REELLES
//  (aucun semis) :
//    1. TOUTE LA BARRE DES MOIS, PAS LA MOITIE. On part du mois
//       d'atterrissage, on monte d'abord jusqu'a la butee HAUTE (bouton
//       « › » desactive), puis on redescend mois par mois jusqu'a la butee
//       BASSE (« ‹ » desactive), en verifiant a CHAQUE mois que le tableau
//       rend une ligne Summe numerique et qu'aucun NaN/undefined ne
//       paraisse — et on nomme le premier mois ou l'annee affichee change
//       (le franchissement Dec -> Jan, ou son symetrique).
//    2. LA CLOTURE RETROACTIVE, SANS JAMAIS CLOTURER : sur chaque mois
//       visite, on lit le badge du panneau MONATSABSCHLUSS. Un mois CLOS
//       n'est JAMAIS rouvert par cette sonde (fermer/ouvrir un mois est une
//       action financiere qui touche tous les Mitarbeiter reels — interdite
//       au moteur, doctrine deja actee par le tick A6 du 27.08). On verifie
//       seulement la SERRURE du bouton « Monat wieder öffnen » : le champ de
//       motif existe, le bouton « Öffnen » est DESACTIVE tant que le motif
//       est vide, et s'ACTIVE des qu'un texte y est tape — sans jamais
//       cliquer « Öffnen ».
//
//  ------------------------------------------------------------
//  02.09.2026 — CE QUE L'EN-TETE DISAIT ET QUI N'EST PLUS VRAI
//  (on met a jour, on n'efface pas) :
//
//  · « le selecteur de mois ne porte que les mois qui ont deja des
//    Einsaetze, lib/lohn.js periodeListe ». DEUX erreurs. La fonction
//    s'appelle `monateVerfuegbar` et vit dans src/modules/lohn/logic.js
//    (l.110), pas dans un `periodeListe` de lib/lohn.js — ce nom n'existe
//    nulle part dans src/. Et depuis K-1417 (decision de le propriétaire, 02.09,
//    LohnBereich.jsx l.161-166) le MOIS COURANT entre TOUJOURS dans la
//    barre, meme vide : `monate = monateMitDaten.includes(monatJetzt)
//    ? monateMitDaten : [...monateMitDaten, monatJetzt].sort()`. La sonde
//    le VERIFIE maintenant au lieu de raconter le contraire.
//
//  · « on remonte le selecteur mois par mois jusqu'a la butee ». Elle ne
//    remontait que depuis le mois d'ATTERRISSAGE : tous les mois SITUES
//    APRES lui restaient invisibles. Or l'atterrissage n'est pas la fin de
//    la barre (LohnBereich l.169-170 : mois courant s'il porte des donnees,
//    sinon le DERNIER mois qui en porte — et K-1417 ajoute le mois courant
//    par-dessus). La sonde des mois brouillon voisine
//    (lohn-bord-mois-un-jour) montre trois mois FUTURS reels : 2026-12,
//    2027-01, 2027-02. Cette sonde-ci ne les avait jamais lus. Corrige : on
//    monte d'abord a la butee haute.
//
//  · « en verifiant a chaque mois que la console reste muette ». Elle ne
//    lisait la console nulle part. C'est le CADRE qui le fait, une fois
//    pour toute la sonde (schirm.mjs l.290, `konsoleSortieren` avec
//    RAHMEN_KONSOLE_ERWARTET) — pas la sonde, et pas par mois. Dit tel quel.
//
//  · le mois clos etait NOMME puis la serrure etait jouee sur un AUTRE
//    mois : la boucle finissait a la butee basse, et le panneau
//    MONATSABSCHLUSS affiche a ce moment-la est celui du mois AFFICHE
//    (LohnBereich l.519, `<MonatsAbschluss monat={mk} …>`), pas celui du
//    mois clos rencontre en chemin. Quand le plus vieux mois n'etait pas
//    clos, le bouton « Monat wieder öffnen » n'existait pas (il ne vit que
//    dans la branche `geschlossen && ab.schnappschuss`, MonatsAbschluss.jsx
//    l.159/216) et TOUTE la serrure passait a la trappe en silence, pendant
//    que la mesure `mois_clos_trouve` affirmait le contraire. C'est
//    exactement la cecite du mois de K-1414 : la sonde choisit desormais son
//    mois AVANT de lire, avec l'outil partage
//    scripts/v10/schirm/lohn-monat-suchen.mjs (`monatSuchenNachLabel`,
//    `monatFehlschlagSatz`) — et si elle ne le retrouve pas, elle NOMME les
//    mois visites au lieu d'accuser l'application.
//
//  · le champ de motif et le bouton « Öffnen » etaient cherches dans TOUT
//    le document (`.sec input.inp[placeholder]`, `button.btn-ghost.sm`) : le
//    premier `input.inp` a placeholder de la page n'est pas forcement celui
//    du MONATSABSCHLUSS. Les deux sont maintenant cherches DANS la section
//    MONATSABSCHLUSS, et nulle part ailleurs.
//
//  · rien ne rendait le sol apres l'ecriture : le champ de motif restait
//    ouvert, rempli d'un texte de sonde, si une exception partait entre la
//    frappe et le rechargement. Le rechargement est passe dans un `finally`.
//  ------------------------------------------------------------
//
//  CE QUE CETTE SONDE NE JOUE PAS, ET POURQUOI (ecrit, pas cache) :
//    - une Schicht a cheval sur minuit au bord du mois n'est PAS semee
//      ce tick : la lisant au code (src/lib/lohn.js, `monthKey(e.date)`
//      attribue la totalite de la duree au jour DECLARE du Kasten, et
//      `if(brut<=0)brut+=1440` calcule juste la duree quand l'heure de
//      fin est plus petite que l'heure de debut) - une preuve a l'ecran
//      exigerait de creer un Kasten de nuit au 31 d'un mois pour un
//      P-R01-*, ce que ce tick laisse au prochain qui voudra la fabriquer.
//    - l'Uebertrag et le 30.03 : proprietes de R4, cette sonde ne fait
//      que constater qu'aucune valeur ne sort NaN/undefined quand la
//      porte du Lohn-Monat les affiche en passant (lecture seule).
//
//  NOTE DE FAMILLE (nuit du 02-03.09.2026) : les defauts de l'APPLICATION
//  se prouvent ailleurs, par les tests des agents
//  (src/**/__tests__/agenten-<territoire>-*.test.js), ou un `it.fails(...)`
//  PASSE tant que le defaut vit et se retourne en `it(...)` a la reparation.
//  Ici, rien de tel : une sonde du Schirm regarde l'ecran reel et ne compte
//  aucun « expected fail ».
//
//  ------------------------------------------------------------
//  03.09.2026, MATIN — LES 31 DECISIONS SONT POSEES. CE QUI TOUCHE CE BORD
//  (245 defauts mesures, 194 repares, 42 agents un par banc ; 69 des 73
//  clefs fermees, 4 ouvertes ; suite 790 fichiers, ~10 975 verts, 7
//  « expected fail »). On met a jour, on n'efface pas.
//
//  · Q26/Q29 — LE VERROU DU MOIS EXIGE UN PROFIL. `schliessen` ET `oeffnen`
//    refusent desormais un appelant qui ne se nomme pas (« Rolle fehlt — der
//    Monatsabschluss wird immer unter einem Profil gefuehrt »,
//    src/modules/abschluss/repository.js l.44-48, l.82, l.144). CETTE SONDE
//    N'APPELLE AUCUN DES DEUX : elle ne touche que des BOUTONS, et l'ecran
//    passe toujours son profil (MonatsAbschluss.jsx l.82-84 et l.96-97,
//    `rolle: drole`). C'est la regle a tenir pour toute sonde du Lohn : un
//    appel de service nu se ferait refuser JUSTEMENT, et ce refus se lirait
//    comme un defaut de l'application. La serrure se LIT, elle ne se force
//    pas — et « Öffnen » n'est jamais clique.
//
//  · Q30 — LA TRACE DE CLOTURE NOMME LE PROFIL REEL. Le badge du panneau
//    ecrivait deux noms en dur (« Lohnbuchhaltung » si le profil etait lohn,
//    « Geschaeftsfuehrung » sinon) ; il ecrit maintenant le libelle du
//    profil qui a AGI (MonatsAbschluss.jsx l.36-41, `akteurName` sur
//    DROLE_LABEL — quatorze profils). Le badge se lit « ✓ geschlossen ·
//    <profil> » (l.113-115). La sonde le MESURE sans en faire un rouge :
//    les mois fermes AVANT ce matin portent encore l'ancien nom, et une
//    photo ancienne n'est pas un defaut d'aujourd'hui.
//
//  · Q11 — UN MOIS SANS HEURES MAIS AVEC UNE COUPE OUVRE SA LIGNE (Brutto
//    0,00 €, Auszahlung negative ; `mitAbzuegen`, logic.js l.630-695). Deux
//    consequences ICI : la ligne `tr.st-sum` peut porter une Auszahlung
//    NEGATIVE — ce n'est ni un NaN ni un defaut — et la table du mois ne
//    s'affiche que si `res.rows.length` (LohnBereich l.471-472), c'est-a-dire
//    AVANT les retenues. La sonde mesure donc separement le mois qui se dit
//    vide ; voir `mois_vide_mais_coupe_possible`.
//  ------------------------------------------------------------
// ============================================================
import { klickText } from "../../gemeinsam.mjs";
// 03.09.2026, K-1414 — on ne reecrit pas un chercheur de mois : il existe.
// (L'outil vit HORS de proben/, car ce dossier ne porte que des sondes, K-0087.)
import { monatSuchenNachLabel, monatFehlschlagSatz } from "../lohn-monat-suchen.mjs";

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

const lireEtatMois = (page) => page.evaluate(() => {
  const secs = [...document.querySelectorAll("section.sec")];
  const secLohn = secs.find((x) => /LOHN-MONAT — AUTOMATISCH/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  const secAbschluss = secs.find((x) => /MONATSABSCHLUSS/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  const monatLabel = secLohn ? ((secLohn.querySelector(".mp-l") || {}).innerText || "").trim() || null : null;
  // 03.09.2026 — on nomme les boutons par leur TEXTE (« ‹ » / « › »), pas par
  // leur rang : `:first-child` disait la meme chose tant que l'ordre tenait,
  // et mentirait le jour ou l'on glisse un bouton devant (LohnBereich l.411-415).
  const btns = secLohn ? [...secLohn.querySelectorAll(".mp button")] : [];
  const bPrev = btns.find((b) => b.textContent.trim() === "‹");
  const bNext = btns.find((b) => b.textContent.trim() === "›");
  const sumTr = secLohn ? secLohn.querySelector("table.tbl tbody tr.st-sum") : null;
  const sumTds = sumTr ? [...sumTr.querySelectorAll("td")].map((td) => td.innerText.trim()) : null;
  const texteBrut = secLohn ? secLohn.innerText : "";
  const porteNaN = /\bNaN\b|\bundefined\b/.test(texteBrut);
  const vide = /Keine Einsätze in diesem Monat/.test(texteBrut);
  const badgeAbschluss = secAbschluss ? ((secAbschluss.querySelector(".sec-h .wchip") || {}).innerText || "").trim() || null : null;
  const geschlossen = !!badgeAbschluss && /geschlossen|✓/.test(badgeAbschluss);
  // 03.09.2026 (Q30) — LE BADGE NOMME LE PROFIL QUI A FERME. Le panneau ecrit
  // « ✓ geschlossen · <profil> » (MonatsAbschluss.jsx l.113-115) : on prend ce
  // qui suit le point median, sans jamais le comparer a un nom en dur — les
  // mois fermes avant ce matin portent encore l'ancien libelle.
  const abschlussProfil = badgeAbschluss && badgeAbschluss.includes("·")
    ? badgeAbschluss.split("·").slice(1).join("·").trim() || null : null;
  return {
    monatLabel,
    prevDesactive: bPrev ? !!bPrev.disabled : null,
    nextDesactive: bNext ? !!bNext.disabled : null,
    sumTds, porteNaN, vide, badgeAbschluss, abschlussProfil, geschlossen, aAbschluss: !!secAbschluss,
  };
});

/** Un pas dans la barre, DANS la section du Lohn (jamais dans un autre `.mp`
 *  de la page). L'outil partage `lohn-monat-suchen.mjs` cherche UN mois ; ici
 *  il faut LIRE CHAQUE mois au passage, ce qu'aucune de ses deux fonctions ne
 *  rend — d'ou ce pas, et lui seul, ecrit ici. */
const unPas = (page, sens) => page.evaluate((s) => {
  const secLohn = [...document.querySelectorAll("section.sec")]
    .find((x) => /LOHN-MONAT — AUTOMATISCH/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!secLohn) return false;
  const b = [...secLohn.querySelectorAll(".mp button")].find((x) => x.textContent.trim() === s);
  if (!b || b.disabled) return false;
  b.click();
  return true;
}, sens);

/** Le libelle du mois courant tel que l'ecran l'ecrirait — lu a l'HORLOGE,
 *  jamais en dur (02.09.2026, banc v10.keine-sonde-friert-ein-datum-ein).
 *  `monthLabel` (src/lib/dates.js l.129) passe par `activeLocale()` : la langue
 *  de l'ecran n'est pas connue d'ici, on rend donc les candidats des six
 *  langues de la maison et l'on accepte celui qui tombe. */
const libellesDuMoisCourant = (page) => page.evaluate(() => {
  const d = new Date();
  const p = new Date(d.getFullYear(), d.getMonth(), 1);
  const langues = [undefined, "de-DE", "fr-FR", "en-US", "pl-PL", "ro-RO", "tr-TR"];
  return [...new Set(langues.map((l) => p.toLocaleDateString(l, { month: "long", year: "numeric" })))];
});

const maigre = (v) => ({
  monatLabel: v.monatLabel, sumTds: v.sumTds, porteNaN: v.porteNaN,
  vide: v.vide, badgeAbschluss: v.badgeAbschluss,
  abschlussProfil: v.abschlussProfil, geschlossen: v.geschlossen,
});

// 03.09.2026 (Q30) — LES QUATORZE LIBELLES DE PROFIL (src/lib/roles.js,
// DROLE_LABEL). Ils servent a MESURER si le badge d'un mois clos nomme un
// profil reel, jamais a rougir : un mois ferme avant le matin du 03.09 porte
// encore l'un des deux noms ecrits en dur d'autrefois — et « Lohnbuchhaltung »
// comme « Geschäftsführung » sont des profils REELS, donc la mesure ne peut pas
// distinguer l'ancien du neuf a elle seule. Elle dit ce qu'elle voit.
const PROFILE = ["Administrator", "Geschäftsführung", "Teamleiter", "Einsatzleitung",
  "Statistiker", "Kraftstoff", "Fuhrpark", "Verwaltung", "Lohnbuchhaltung",
  "Materialwirtschaft", "LN-Management", "Projektmanager", "Unterkunft", "Fahrgemeinschaft"];

export const probe = {
  nom: "lohn-a12-bord-annee-cloture-retroactive",
  braucht: "sitzung",
  origine: "R01 · BATTERIE A12 (LE TEMPS)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(3000);
    const surLaMaison = await page.evaluate(() => !document.querySelector("input[type=password]"));
    o.ok(surLaMaison, "le profil V10 arrive connecté (aucun formulaire de connexion)");
    if (!surLaMaison) return;

    const surProfilwahl = await page.evaluate(() => !!document.querySelector(".pw-h1"));
    if (surProfilwahl) { await klickText(page, "Administrator"); await o.attendre(2000); }

    const pret = await naviLohnAutomatisch(page, o);
    o.ok(pret, "l'écran « LOHN-MONAT — AUTOMATISCH » se rend");
    if (!pret) return;

    const atterrissage = await lireEtatMois(page);
    o.mesure("mois_atterrissage", atterrissage && atterrissage.monatLabel);
    o.ok(!!(atterrissage && atterrissage.monatLabel),
      `l'écran atterrit sur un mois nommé (lu: ${JSON.stringify(atterrissage && atterrissage.monatLabel)})`);
    if (!atterrissage || !atterrissage.monatLabel) return;

    // ---------- 1a. MONTER d'abord jusqu'à la butée HAUTE ----------
    // 03.09.2026 : sans ce premier temps, tous les mois postérieurs à
    // l'atterrissage restaient invisibles (les trois mois futurs mesurés par
    // lohn-bord-mois-un-jour n'avaient jamais été lus ici).
    const enHaut = [];
    for (let i = 0; i < 36; i++) {
      const etat = await lireEtatMois(page);
      if (!etat.monatLabel || etat.nextDesactive) break;
      enHaut.push(etat.monatLabel);
      if (!(await unPas(page, "›"))) break;
      await o.attendre(700);
    }
    o.mesure("montee_avant_survol", enHaut);

    // ---------- 1b. redescendre la barre ENTIÈRE, mois par mois ----------
    const visites = [];
    const closDansLaDescente = [];
    for (let i = 0; i < 48; i++) {
      const etat = await lireEtatMois(page);
      if (!etat.monatLabel) break;
      visites.push(etat);
      if (etat.geschlossen) closDansLaDescente.push(etat);
      if (etat.prevDesactive) break;
      if (!(await unPas(page, "‹"))) break;
      await o.attendre(700);
    }
    o.mesure("mois_visites", visites.map(maigre));
    // NB : « au moins deux mois » suppose un historique de production sur
    // plusieurs mois. Si la butée (« ‹ » désactivé) est atteinte DÈS le
    // premier mois lu, la production n'a aujourd'hui qu'un seul mois dans la
    // barre — un fait de donnée, pas un défaut du sélecteur. La seule chose
    // qui doit rester vraie : au moins UN mois se rend proprement.
    o.ok(visites.length >= 1, `le selecteur a rendu au moins un mois — lu ${visites.length}`);
    if (visites.length < 2) {
      o.mesure("un_seul_mois_en_production", {
        motif: "la butée (‹ désactivé) est atteinte dès le premier mois lu — la barre ne porte qu'un seul mois pour l'instant",
        monatLabel: visites[0] ? visites[0].monatLabel : null,
      });
    }

    // ---------- 1d. Q30 : LA TRACE DE CLOTURE NOMME LE PROFIL REEL ----------
    // 03.09.2026 — decision de le propriétaire. Le badge du panneau MONATSABSCHLUSS
    // ecrivait deux noms en dur ; il ecrit maintenant le libelle du profil qui
    // a AGI. On MESURE ce que chaque mois clos rencontre porte, sans rougir :
    // les photos d'avant ce matin gardent leur ancien nom, et c'est juste.
    const profils = closDansLaDescente
      .map((v) => ({ mois: v.monatLabel, profil: v.abschlussProfil }))
      .filter((x) => x.profil);
    o.mesure("q30_profil_de_cloture", {
      lus: profils,
      hors_table: profils.filter((x) => !PROFILE.includes(x.profil)).map((x) => x.profil),
      statut: profils.length
        ? "mesure seule : un mois ferme avant le 03.09 porte encore l ancien libelle, ce n est pas un defaut"
        : "aucun mois clos ne nomme de profil dans la barre visitee",
    });

    // ---------- 1e. Q11 : UN MOIS QUI SE DIT VIDE PEUT PORTER UNE COUPE ----------
    // 03.09.2026 — `mitAbzuegen` ouvre desormais une ligne (Brutto 0,00 €,
    // Auszahlung negative) pour qui n'a aucune heure mais une retenue. La table
    // du mois, elle, ne s'affiche que si `res.rows.length` (LohnBereich
    // l.471-472) — c'est-a-dire AVANT les retenues. Un mois ou PERSONNE n'a
    // d'Einsatz mais ou quelqu'un est coupe dirait donc « Keine Einsätze in
    // diesem Monat » sans montrer la ligne ouverte. La sonde ne peut pas
    // trancher cela depuis l'ecran (elle ne sait pas s'il existe une coupe sur
    // ce mois) : elle NOMME les mois vides rencontres, pour que le point se
    // regarde ailleurs qu'a l'aveugle.
    o.mesure("mois_vide_mais_coupe_possible", {
      mois_vides: visites.filter((v) => v.vide).map((v) => v.monatLabel),
      note: "la table du Lohn-Monat est conditionnee a res.rows (avant Abzuege) : une ligne Q11 seule ne s afficherait pas — a verifier hors sonde",
    });

    const avecNaN = visites.filter((v) => v.porteNaN);
    o.ok(avecNaN.length === 0,
      `aucun mois visité ne porte NaN/undefined à l'écran (Summe et champs dérivés propres) — fautifs: ${JSON.stringify(avecNaN.map((v) => v.monatLabel))}`);

    // 03.09.2026 — un mois VIDE ne rend PAS de ligne Summe : LohnBereich
    // l.451/455 n'affiche la table que `si res.rows.length`, et sort sinon
    // « Keine Einsätze in diesem Monat ». Depuis K-1417 le mois courant entre
    // dans la barre MÊME VIDE : exiger une Summe partout rendrait ROUGE le
    // comportement voulu. L'exigence porte donc sur les mois QUI PORTENT des
    // lignes ; le mois vide doit, lui, le DIRE.
    const attendus = visites.filter((v) => !v.vide);
    const sommesPropres = attendus.filter((v) => v.sumTds && v.sumTds.length > 0);
    o.ok(sommesPropres.length === attendus.length,
      `chaque mois NON VIDE rend une ligne Summe — ${sommesPropres.length}/${attendus.length}`
      + ` (mois vides, qui l'écrivent au lieu d'une table : ${JSON.stringify(visites.filter((v) => v.vide).map((v) => v.monatLabel))})`);

    // ---------- 1c. K-1417 : le mois COURANT est TOUJOURS dans la barre ----------
    // Décision de le propriétaire du 02.09 après « ca spingen d aout a decembre ».
    // Le mois courant se lit à l'HORLOGE — aucune date en dur ici.
    const candidatsMois = await libellesDuMoisCourant(page);
    const tousLesMois = [...enHaut, ...visites.map((v) => v.monatLabel)].filter(Boolean);
    o.mesure("mois_courant_attendu", candidatsMois);
    o.ok(tousLesMois.some((m) => candidatsMois.includes(m)),
      `K-1417 : la barre des mois porte TOUJOURS le mois courant — attendu l'un de ${JSON.stringify(candidatsMois)},`
      + ` barre lue : ${JSON.stringify(tousLesMois)}`);

    // ---------- 2. le bord d'année, nommé s'il a été traversé ----------
    const annees = visites.map((v) => (v.monatLabel.match(/\d{4}/) || [])[0]).filter(Boolean);
    const anneesUniques = [...new Set(annees)];
    o.mesure("annees_traversees", anneesUniques);
    if (anneesUniques.length >= 2) {
      const idxBord = annees.findIndex((a, i) => i > 0 && a !== annees[i - 1]);
      o.ok(idxBord > 0, `le bord d'année est franchi et nommé : ${visites[idxBord - 1].monatLabel} → ${visites[idxBord].monatLabel}, aucun défaut sur les deux mois`);
    } else {
      o.mesure("bord_annee_non_atteint", { motif: "la barre ne porte pas deux années — historique trop court côté production pour ce test", monate: visites.length });
    }

    // ---------- 3. correction rétroactive : la serrure du bouton « wieder öffnen », jamais actionnée ----------
    // 03.09.2026, K-1414 — LA SONDE CHOISIT SON MOIS AVANT DE LIRE. On est ici
    // à la butée BASSE : le panneau MONATSABSCHLUSS affiché est celui du plus
    // vieux mois, pas celui du mois clos rencontré en chemin. On repart donc
    // d'un écran neuf et l'on RECULE jusqu'au mois clos nommé, avec l'outil
    // partagé — et si on ne l'y retrouve pas, on NOMME les mois visités.
    o.mesure("mois_clos_vus", closDansLaDescente.map((v) => v.monatLabel));
    const cible = closDansLaDescente[0] || null;
    o.mesure("mois_clos_choisi", cible && cible.monatLabel);

    if (cible) {
      await page.reload({ waitUntil: "networkidle2" });
      await o.attendre(2500);
      const reNavi = await naviLohnAutomatisch(page, o);
      o.ok(reNavi, "après le survol, l'écran « LOHN-MONAT — AUTOMATISCH » se rend à nouveau");
      if (reNavi) {
        // Le libellé part en RegExp chez l'outil partagé : on l'échappe, sinon
        // un libellé de langue à ponctuation (le point de « Sept. » suffit)
        // deviendrait un joker et ferait s'arrêter la recherche sur le mauvais mois.
        const motif = new RegExp(cible.monatLabel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
        const recul = await monatSuchenNachLabel(page, o, motif);
        o.ok(recul.trouve, recul.trouve
          ? `la sonde revient sur le mois clos ${cible.monatLabel} avant de lire sa serrure`
          : monatFehlschlagSatz(cible.monatLabel, recul));

        if (recul.trouve) {
          const surPlace = await lireEtatMois(page);
          o.ok(!!surPlace.geschlossen,
            `le mois retrouvé ${surPlace.monatLabel} est bien CLOS (badge lu: ${JSON.stringify(surPlace.badgeAbschluss)})`);

          // 03.09.2026 (Q30) — le badge du mois clos NOMME le profil qui a
          // ferme. Mesure seule : voir `q30_profil_de_cloture` plus haut.
          o.mesure("q30_profil_du_mois_cible",
            { mois: surPlace.monatLabel, badge: surPlace.badgeAbschluss, profil: surPlace.abschlussProfil });

          // Le champ de motif et le bouton « Öffnen » vivent DANS la section
          // MONATSABSCHLUSS (MonatsAbschluss.jsx l.227-233) : on ne les cherche
          // nulle part ailleurs. Le bouton « Monat wieder öffnen » n'existe que
          // si le rôle a le droit `abschluss` (l.63, `darfSchliessen`) ET si le
          // mois porte un schnappschuss (l.167) — son absence n'est donc PAS
          // un défaut, elle se MESURE.
          // 03.09.2026 (Q26/Q29) — ET LE CLIC S'ARRETE LA. `oeffnen` exige
          // maintenant un profil ; l'ecran le passe (l.96-97), mais la sonde ne
          // franchit pas la porte : elle lit la SERRURE, elle n'ouvre rien.
          const ouvrable = await page.evaluate(() => {
            const secAbschluss = [...document.querySelectorAll("section.sec")]
              .find((x) => /MONATSABSCHLUSS/.test((x.querySelector(".sec-t") || {}).innerText || ""));
            if (!secAbschluss) return { sectionPresente: false, boutonPresent: false };
            const btn = [...secAbschluss.querySelectorAll("button.linkbtn")].find((b) => /wieder ö|wieder oe/i.test(b.textContent));
            if (!btn) return { sectionPresente: true, boutonPresent: false };
            btn.click();
            return { sectionPresente: true, boutonPresent: true };
          });
          o.mesure("ouverture_du_champ_motif", ouvrable);

          if (ouvrable.boutonPresent) {
            // 03.09.2026 — LE SOL SE REND TOUJOURS. On ouvre un champ de motif
            // et on y TAPE : si quoi que ce soit part en exception entre la
            // frappe et la fin, le champ resterait ouvert et rempli d'un texte
            // de sonde sur un écran de production. Le rechargement est dans un
            // `finally`, jamais dans le fil heureux seul.
            try {
              await o.attendre(400);
              const avant = await page.evaluate(() => {
                const secAbschluss = [...document.querySelectorAll("section.sec")]
                  .find((x) => /MONATSABSCHLUSS/.test((x.querySelector(".sec-t") || {}).innerText || ""));
                const inp = secAbschluss ? secAbschluss.querySelector("input.inp[placeholder]") : null;
                const btn = secAbschluss
                  ? [...secAbschluss.querySelectorAll("button.btn-ghost.sm")].find((b) => /Öffnen|Oeffnen/i.test(b.textContent))
                  : null;
                return { champPresent: !!inp, placeholder: inp ? inp.placeholder : null, boutonDesactiveAvant: btn ? btn.disabled : null };
              });
              o.ok(avant.champPresent,
                `le champ de motif « Warum wird der Monat wieder geöffnet? » apparaît dans MONATSABSCHLUSS (placeholder lu: ${JSON.stringify(avant.placeholder)})`);
              o.ok(avant.boutonDesactiveAvant === true,
                `le bouton « Öffnen » est DÉSACTIVÉ tant qu'aucun motif n'est tapé — lu disabled=${avant.boutonDesactiveAvant}`);

              const frappe = await page.evaluate(() => {
                const secAbschluss = [...document.querySelectorAll("section.sec")]
                  .find((x) => /MONATSABSCHLUSS/.test((x.querySelector(".sec-t") || {}).innerText || ""));
                const inp = secAbschluss ? secAbschluss.querySelector("input.inp[placeholder]") : null;
                if (!inp) return false;
                const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
                setter.call(inp, "R01 — TEST A12 (jamais cliqué, sonde de lecture)");
                inp.dispatchEvent(new Event("input", { bubbles: true }));
                return true;
              });
              o.ok(frappe, "le motif se laisse taper dans le champ (aucune frappe perdue)");
              await o.attendre(300);
              const apres = await page.evaluate(() => {
                const secAbschluss = [...document.querySelectorAll("section.sec")]
                  .find((x) => /MONATSABSCHLUSS/.test((x.querySelector(".sec-t") || {}).innerText || ""));
                const btn = secAbschluss
                  ? [...secAbschluss.querySelectorAll("button.btn-ghost.sm")].find((b) => /Öffnen|Oeffnen/i.test(b.textContent))
                  : null;
                return { boutonDesactiveApres: btn ? btn.disabled : null };
              });
              o.ok(apres.boutonDesactiveApres === false,
                `le bouton « Öffnen » s'ACTIVE dès qu'un motif est tapé — lu disabled=${apres.boutonDesactiveApres}`);
            } finally {
              // On referme sans JAMAIS cliquer « Öffnen » : rechargement franc,
              // aucune écriture — et il a lieu même si ce qui précède a jeté.
              await page.reload({ waitUntil: "networkidle2" });
              await o.attendre(2000);
            }
          }
        }
      }
    }

    await page.screenshot({ path: "v10-r01-a12-bord-mois-annee.jpeg", type: "jpeg", quality: 70 });
  },
};
