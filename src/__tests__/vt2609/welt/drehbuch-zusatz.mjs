// ============================================================
//  VT2609 · LES TROIS AJOUTS OBLIGATOIRES DU §4, ET LES CLOCHES (08.10.2026)
//
//  Source : docs/AUTOPILOT/VT2609/APP-STRUKTUR-LAUF-3.md §4, points 2 à 5.
//  Ces quatre lots ne naissent ni du sol ni du registre de couverture : ils
//  sont nommés, un par un, par l'ordre de Wilfrid du 08.10 (« toutes les
//  nouvelles fonctions, structure toute l'app, vérifie si tu n'as rien
//  oublié »), et ils vivent donc ici, séparés du reste, pour qu'un oubli se
//  voie d'un coup d'œil :
//
//    2. la semaine du 30.11 au 06.12 entre dans le Wochenplan par l'IMPORT
//       EXCEL d'un classeur tiré du monde, au format Dispo 2026 (3), règles
//       463 à 466 ;
//    3. une PASSE D'EXPÉRIENCE par profil à l'acte 3 : téléphone vertical à
//       375 px, mode sombre, police au cran 140 % ;
//    4. la SESSION DE 25 MINUTES, testée une fois AU TEMPS RÉEL, hors de
//       l'horloge de test ;
//    5. les CLOCHES de chaque maillon de chaîne, relues chez le bon profil,
//       et retirées.
// ============================================================

/**
 * @param {object} repere  { J1 … J14 } → les jours de la fenêtre
 * @param {Array}  ketten  les maillons rendus par kettenBauen (pour les cloches)
 * @param {string[]} profils l'ordre des profils du Drehbuch
 */
export function zusatzGesten({ repere, ketten, profils }) {
  const G = [];
  const g = (tag, profil, text, o = {}) => G.push({ tag, profil, text, ...o });

  // ----------------------------------------------------------
  //  2. L'IMPORT EXCEL DE LA SEMAINE DU 30.11 (§4 point 2)
  //
  //  Deux gestes, et deux classeurs, pour une raison écrite dans le script qui
  //  les produit (scripts/dispo/lauf3-woche-klasseur.mjs) : l'aperçu montre
  //  les QUATRE têtes des règles 463 à 466 sans rien écrire, l'import réel ne
  //  porte que celles que le lecteur relit sans perdre une ligne de plan.
  //  Les deux classeurs sont TIRÉS DU MONDE : la Baustelle, le jour, l'heure,
  //  la fonction et le nom sont ceux que l'oracle chiffre, et le code lu est
  //  celui du sol — pas un euro ne bouge.
  // ----------------------------------------------------------
  // LE JOUR : LE SAMEDI 28.11, ET PAS LE 30.11. La semaine importée commence
  // le lundi 30.11 : l'importer le matin même ferait entrer le plan après que
  // les Bestätigungen de la semaine auraient dû partir, et la vague du matin
  // du lundi jouerait sur un plan qui n'existe pas encore. Dans la maison, la
  // Dispo d'une semaine arrive avant elle ; le classeur entre donc le samedi
  // qui précède, dernier jour ouvré de l'acte 1 avant le dimanche.
  g(repere.J3, "einsatzleiter",
    "Import-Vorschau du classeur de la semaine · Import-Vorschau du classeur DISPO-LAUF3-REGELN-463-466.xlsx, EN LECTURE SEULE : l'aperçu « cellule → chantier, jour, champ » se relit entièrement ; les quatre têtes de la Dispo y sont jugées une par une — « Absperrposten » doit être lu SIPO 100 (règle 463 ①), « BED » 400 ATWS BED (règle 250 (4)), « Helfer ATWS » et « ATWS Helfer » 200 ARB (règle 466). Le banc à blanc du 08.10 annonce que les DEUX dernières tombent aujourd'hui en note (`z.hinweise[]`) et non en fonction : la cause est nommée (un nom qui porte un chiffre, src/lib/dispoImport.js#personenName), et ce geste doit le CONSTATER à l'écran, jamais le passer en vert",
    { anker: ["import-vorschau"], kette: "T2",
      deckt: ["schirm-p5:import-vorschau", "klausel:463", "klausel:466", "klausel:464", "klausel:465", "klausel:397", "klausel:440", "klausel:250", "klausel:224"] });
  g(repere.J3, "einsatzleiter",
    "Import RÉEL du classeur de la semaine · Import RÉEL du classeur DISPO-LAUF3-KW49.xlsx dans le Wochenplan : la semaine du 30.11 au 06.12 entre par l'import, et ses 73 lignes de plan se retrouvent dans la grille, puis dans le Lohn et dans le Leistungsnachweis. Un réimport du même classeur ne duplique rien et n'écrase aucune correction humaine (règle 31 du Wortlaut 223)",
    { anker: ["wochenplan.import"], kette: "T2", deckt: ["klausel:220", "klausel:434", "klausel:433", "klausel:377", "klausel:414"] });

  // ----------------------------------------------------------
  //  3. LA PASSE D'EXPÉRIENCE, UN PROFIL À LA FOIS (§4 point 3)
  //
  //  POURQUOI À L'ACTE 3 ET PAS AVANT. Une mesure d'affichage se fait sur des
  //  écrans PLEINS : à l'acte 1 le monde est encore maigre, et « rien ne
  //  déborde » se vérifie trop facilement sur une liste de trois lignes. À
  //  l'acte 3 chaque écran porte quatorze jours de vie.
  //  POURQUOI UN GESTE PAR PROFIL. La règle est « rien ne déborde, rien de
  //  long, tout défile dans son panneau » : elle se juge écran par écran, et
  //  les écrans d'un profil sont ce qu'un profil voit. Un geste unique aurait
  //  rendu un verdict pour seize profils d'un coup.
  // ----------------------------------------------------------
  profils.forEach((profil, i) => {
    // Les seize passes se répartissent sur les quatre jours de l'acte 3 pour
    // que le pool de huit navigateurs n'ait jamais seize mesures à tenir.
    const jours = [repere.J11, repere.J12, repere.J13, repere.J14];
    g(jours[i % jours.length], profil,
      `EXPÉRIENCE · les écrans de ce profil sont mesurés à TROIS réglages, par les instruments de la maison et jamais à l'œil : téléphone vertical à 375 px, mode sombre (prefers-color-scheme), police au cran 140 %. La règle : aucun défilement horizontal de la page, aucun texte coupé ni chevauchant, aucune hauteur qui suit les données sans borne, chaque panneau défile dans son cadre avec son en-tête hors du défilement, et le menu reste tenu au cran 140 %`,
      { anker: ["erfahrung-karte"],
        deckt: i === 0 ? ["schirm-p5:erfahrung-karte", "klausel:403", "klausel:405", "klausel:474", "klausel:441", "klausel:442", "klausel:443", "klausel:453", "klausel:457", "klausel:462", "klausel:307", "klausel:412", "klausel:418", "klausel:421", "klausel:425", "klausel:437", "klausel:459", "klausel:202", "klausel:206", "klausel:207", "klausel:208", "klausel:228", "klausel:338", "klausel:343", "klausel:344", "klausel:399", "klausel:430", "klausel:444", "klausel:447", "klausel:489", "klausel:495"] : undefined });
  });

  // ----------------------------------------------------------
  //  4. LA SESSION DE 25 MINUTES, AU TEMPS RÉEL (§4 point 4)
  //
  //  UNE SEULE FOIS, ET HORS DE L'HORLOGE DE TEST. L'horloge de test décale la
  //  PAGE de neuf semaines ; le serveur et la bibliothèque d'authentification
  //  restent au temps réel (preuve vt2609-uhr). Une inactivité de vingt-cinq
  //  minutes se mesure donc sur la montre du serveur, pas sur celle de la
  //  page : jouée sous l'horloge de test, cette épreuve ne mesurerait rien.
  //  Elle coûte vingt-six minutes de pool à elle seule, d'où « une fois ».
  // ----------------------------------------------------------
  g(repere.J14, "master",
    "SESSION DE 25 MINUTES · au TEMPS RÉEL, hors de l'horloge de test, une seule fois et seule sur le pool : une session ouverte reste inactive vingt-cinq minutes, l'avertissement de la dernière minute paraît, puis la session se ferme d'elle-même ; un mouvement de souris pendant l'attente la prolonge, et une horloge illisible ou qui recule ne déconnecte PAS",
    { anker: ["sitzungswache"], deckt: ["klausel:395"] });

  // ----------------------------------------------------------
  //  5. LES CLOCHES DE CHAQUE MAILLON, CHEZ LE BON PROFIL (§4 point 5)
  //
  //  Un maillon de chaîne qui SONNE une cloche porte le champ `glocke` : le
  //  profil chez qui elle doit arriver. Ce geste-ci les relit en bloc, chez
  //  CHAQUE destinataire, une fois par acte : la cloche est là, elle nomme son
  //  objet, elle s'ouvre sur lui, et elle se RETIRE. Le push vers l'appareil
  //  reste hors de l'horloge de test (clause 477) et vit dans T13 ⑨.
  //  Une cloche se relit chez son destinataire, jamais chez l'émetteur : c'est
  //  le défaut exact que la clause 241 ① a corrigé (la cloche allait au
  //  « gemeldet » au lieu de l'« abgerechnet »).
  // ----------------------------------------------------------
  const parEmpfaenger = new Map();
  for (const m of ketten) {
    if (!m.glocke) continue;
    if (!parEmpfaenger.has(m.glocke)) parEmpfaenger.set(m.glocke, []);
    parEmpfaenger.get(m.glocke).push(`${m.kette} ${m.maillon}`);
  }
  // Le premier destinataire de la liste porte le compte de la clause 477 : la
  // chaîne entière des notifications s'y juge d'un bloc, le push excepté, qui
  // reste au temps réel (T13 ⑨).
  [...parEmpfaenger.entries()].sort().forEach(([empfaenger, liste], i) => {
    g(repere.J14, empfaenger,
      `CLOCHES · ce profil relit les cloches que les maillons de chaîne lui ont envoyées (${liste.join(", ")}) : chacune est ARRIVÉE, elle nomme son objet, elle s'ouvre sur lui, et elle se retire une fois lue. Une cloche attendue qui manque est un défaut, et une cloche arrivée chez le mauvais profil aussi`,
      { anker: ["glocke"], deckt: i === 0 ? ["ansicht:postfach", "klausel:477"] : undefined });
  });

  // ----------------------------------------------------------
  //  6. DEUX GESTES QUE NI LE SOL NI LES CHAÎNES NE PORTAIENT
  //
  //  Ils sont ici et non dans une chaîne parce qu'ils ne traversent pas les
  //  modules : ce sont deux portes, chacune à un bout de l'app.
  // ----------------------------------------------------------
  g(repere.J1, "mitarbeiter",
    "PORTE D'ENTRÉE · l'écran de connexion se lit sur TROIS lignes et pas quatre ; la pastille qui bascule vers un autre profil se voit, à côté d'« Anmelden » ; ni « lokal » ni « Team-Modus » ni le « Aa » n'y paraissent ; la langue se choisit avant d'entrer",
    { anker: ["authgate"], deckt: ["klausel:205"] });
  // LES GESTES DE COMPTE DÉPENDENT D'UN DÉPLOIEMENT QUI N'EST PAS LE NÔTRE :
  // la fonction serveur `admin-accounts` doit être en ligne sur le staging
  // (clause 409, geste réservé à Wilfrid, concept §11). Le geste est donc
  // écrit, et s'il ne peut pas se jouer il sort BLOCKED EN NOMMANT la fonction
  // serveur absente — jamais FAIL : ce serait accuser l'app d'un manque
  // d'atelier ([[refus-motif-obligatoire]], [[un-verdict-ne-parle-pas-au-nom-de-l-app]]).
  g(repere.J14, "verwaltung",
    "COMPTES · la Verwaltung INVITE un Mitarbeiter, et elle seule : `list`, `invite` et `reinvite` lui sont ouverts, `setRole`, `resetPassword`, `setActive` et `delete` lui sont REFUSÉS avec leur motif ; après un envoi groupé qui atteint la limite d'Auth, l'invitation redevient disponible au lieu de disparaître, et un bouton invite d'un coup tous les invitables. Si la fonction serveur admin-accounts n'est pas en ligne sur le staging (clause 409), le geste sort BLOCKED en la nommant",
    { anker: ["verwaltung-einladen"], deckt: ["klausel:390", "klausel:391", "ansicht:konto"] });

  return G;
}
