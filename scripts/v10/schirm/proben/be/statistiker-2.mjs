// ============================================================
//  BLOC BE · statistiker · lot 2 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S154  statistiker-rentab-analysieren  Rentabilität › « Analysieren » / « Details » (ouvrir la Defizit-Analyse d'un chantier)
//   S154  statistiker-alarme  Wirtschafts-Cockpit › lire et ouvrir une alarme
//   S154  statistiker-pilotage  Wirtschafts-Cockpit › ouvrir une ligne du Baustellen-Pilotage
//   S155  statistiker-entscheidung-vorschlagen  Wirtschafts-Cockpit › Entscheidung vorschlagen
//   S155  statistiker-entscheidung-korrigieren  Wirtschafts-Cockpit › Vorschlag korrigieren (avant qu'un humain n'ait tranché)
//   S155  statistiker-wirtschaftsregeln-aendern  Wirtschafts-Cockpit › Wirtschafts-Regeln ändern (seuils Grün/Orange, Verwaltungsmethode)
//   S156  statistiker-wirtschaftsregeln-reset  Wirtschafts-Cockpit › Wirtschafts-Regeln auf Standard zurücksetzen
//   S156  statistiker-simulation  Wirtschafts-Cockpit › Simulation (§L, « ändert nie die echten Daten »)
//   S156  statistiker-eigene-kosten-erfassen  Kostenmodell › Eigene Kosten erfassen
//   S157  statistiker-eigene-kosten-korrigieren  Kostenmodell › Eigene Kosten korrigieren
// ============================================================
//
//  DEUX ECRANS, ET LE PREMIER EN PORTE DEUX DANS LE MEME DEFILEMENT.
//
//  L entree « Rentabilität je Baustelle » (vue `rentab`) rend DEUX composants
//  l un sous l autre (StatistikBereich.jsx l.1846-1849) :
//      <WirtschaftCockpit ctx={ctx} />   puis   <RentabilitaetTab … />
//  Huit des dix ancres de ce lot vivent donc sur UNE seule page, empilees
//  dans cet ordre :
//      🚨 WIRTSCHAFTS-ALARME         (WirtschaftCockpit l.585-616)
//      🎛 BAUSTELLEN-PILOTAGE        (l.618-…)  — le tableau des neuf colonnes
//      [ligne depliee : 🧮 KOSTENSTRUKTUR & ERLÖSE · 🔍 URSACHEN ·
//       ✅ ENTSCHEIDUNGSCENTER · 🧪 SIMULATION]
//      ⚙ WIRTSCHAFTS-REGELN
//      🗓 RECHNUNGEN — LEISTUNGSZEITRAUM   (lot 1)
//      📈 RENTABILITÄT JE BAUSTELLE       (le tableau et son bouton
//                                          « Analysieren » / « Details »)
//  Les deux dernieres ancres vivent sur « Kostenmodell » (vue `statkosten`) :
//      ➕ EIGENE KOSTEN ERFASSEN · 📋 EIGENE KOSTEN
//  et « Analysieren » ATTERRIT sur « Defizit-Analyse » (vue `defizit`) :
//      🚨 DEFIZIT — GESAMTÜBERSICHT · 🔎 DEFIZIT-ANALYSE
//
//  ON VISE LE PICTOGRAMME, LA CLASSE ET L ORDRE DU JSX — JAMAIS LE MOT.
//  Tous les titres de section et tous les libelles de bouton passent par
//  `tt()` : un compte laisse en turc, en roumain ou en polonais (Wortlaut
//  n°208) rendrait « WIRTSCHAFTS-ALARME » ou « Vorschlagen » dans une autre
//  langue, et la recette chercherait un mot qui n existe plus. Les
//  pictogrammes de `.sec-n` ne se traduisent pas ; les classes non plus.
//   · le statut d une Baustelle se lit dans `td[6] .wchip` et sa CLASSE :
//     `red` = rot · `amber` = orange · `slate` = unvollständig · `green` =
//     grün (STATUS_CHIP, WirtschaftCockpit l.38). Le MOT, lui, passe par
//     `tt(STATUS_WORT[…])`. La colonne « Entscheidung » porte elle aussi un
//     `.wchip` : on lit donc la pastille PAR SA COLONNE, jamais « la
//     pastille de la ligne ».
//   · le statut d une Entscheidung se lit dans la premiere `.wchip` de son
//     `.uk-kopf` : `green` = Wirkung bestätigt · `red` = Abgelehnt ou Ohne
//     Wirkung · `blue` = tout le reste, Vorgeschlagen compris (grep
//     `"wchip " + (e.status ===` dans WirtschaftCockpit.jsx ; la citation par
//     numero de ligne etait fausse et ne revient pas).
//   · les deux boutons des Regeln se distinguent par leur SIGNE de tete —
//     « ✏ » pour « Regeln ändern », « ↺ » pour « Auf Standard zurücksetzen »
//     (l.464-465) — jamais par leur phrase.
//   · les champs d un formulaire se visent par leur POSITION et leur TYPE
//     dans le `.fgrid` ou le `.st-form` : un `<label>` se traduit, un ordre
//     du JSX non.
//
//  LES NEUF COLONNES DU PILOTAGE, PAR LEUR RANG (l.633-641) :
//      0 Baustelle · 1 Erlöse · 2 Kosten · 3 Ergebnis · 4 Marge ·
//      5 Prognose · 6 Status · 7 Potenzial · 8 Entscheidung
//
//  CE QUE CE LOT ECRIT DANS LE MONDE, ET CE QU IL NE DEFAIT PAS.
//  le propriétaire a ordonne le 13.09 de ne pas effacer les donnees de test. Ce lot
//  n efface, n annule et ne rouvre RIEN de ce qu il trouve. Il n ecrit que
//  quatre choses, toutes sous sa propre marque `BE-ST2` :
//   ① une Entscheidung « Vorgeschlagen » par lauf (ancre `…-vorschlagen`).
//     Le module n offre AUCUNE porte de suppression — « une proposition ne
//     disparait JAMAIS » (en-tete de entscheidungen.js) — et la faire
//     avancer ou la refuser demande le domaine `entscheidung`, que le
//     Statistiker n a pas : ni a l ecran, ni a la porte, celle-ci etant
//     gardee depuis le 17.09 (grep `torWache("entscheidung")`).
//     Elle reste donc, marquee, datee, et l ancre le dit dans `lu`.
//     PARCE QU ELLE RESTE, ELLE NE SE POSE PAS N IMPORTE OU : jamais sur une
//     ligne ROUGE, dont elle eteindrait pour toujours l alarme « rot ohne
//     Entscheidung » (§P). La cible est verte, sinon « unvollständig »,
//     sinon orange, sinon une rouge qui porte DEJA une decision ouverte ;
//     quand aucune de ces lignes n existe, l ancre rend BLOCKED
//     (`schreibZeile` et `keineSchreibZeile`).
//   ② une position de cout de 1,00 € (ancre `…-eigene-kosten-erfassen`),
//     categorie `fremdleistung` — hors paie, donc hors Monatssperre
//     (lib/lohn.js#LOHN_KOSTEN_KATEGORIEN) — datee du jour du lauf, donc en
//     OCTOBRE. Elle est laissee en place : c est la preuve du geste, et son
//     effacement appartient au lot 3 (`…-eigene-kosten-loeschen`).
//   ③ la correction de CETTE position a 1,50 € (ancre `…-korrigieren`).
//   ④ les cinq reglages economiques, POSES PUIS RENDUS (les deux ancres des
//     Regeln) — voir le paragraphe suivant, qui dit exactement ce qui est
//     rendu et ce qui ne peut pas l etre.
//  Rien d autre. La Simulation, elle, ne persiste rien par construction et
//  l ancre le PROUVE : elle relit le resultat de la Baustelle apres
//  rechargement et le compare au centime.
//
//  LE FORMULAIRE DES COUTS EST PARTAGE, ET IL PEUT PORTER UN IDENTIFIANT.
//  `.st-form` sert a creer ET a corriger : « ✏ Bearbeiten » y charge une
//  position existante, et seul un enregistrement reussi ou un « Abbrechen »
//  la decharge. Une ancre qui n aboutit pas laisse donc cet identifiant en
//  place, et la saisie suivante ECRASERAIT la position du monde ouverte.
//  Les deux ancres du Kostenmodell verifient donc le mode AVANT de saisir,
//  referment le formulaire par son propre « Abbrechen » quand il faut, et
//  traitent l apparition d une boite de question apres « Speichern » comme
//  la preuve qu on corrigeait au lieu de creer : la boite est ANNULEE, rien
//  n est enregistre, et le verdict le dit.
//
//  ON NE CONFIRME JAMAIS UNE QUESTION QU ON N A PAS POSEE. Les boites de ces
//  ecrans commandent des gestes lourds (« Diese Kostenposition löschen? »,
//  « Entscheidung wirklich ablehnen? », « Wirtschafts-Regeln auf Standard
//  zurücksetzen? ») et rien dans leur contenu ne dit QUI les a ouvertes :
//  leur titre passe par `tt()` et leur signe de tete vaut « 🗑 » pour toutes,
//  `gefahr` valant vrai par defaut. Avant chaque clic susceptible d ouvrir
//  une question, les ancres appellent donc `keineFrageOffen` : si une boite
//  trainait deja, elles rendent BLOCKED sans y toucher — ni confirmer, ni
//  annuler, puisqu elle appartient a un autre geste.
//
//  LES REGLES ECONOMIQUES SONT UN REGLAGE PARTAGE, ET ON LE REND — LES CINQ.
//  `wirtschaftRegelnRepository.zuruecksetzen` EFFACE la clef
//  `state:statistik_wirtschaftregeln` et refuse quand elle est deja vide
//  (« Die Regeln stehen bereits auf dem Haus-Standard »). L effacement
//  emporte donc AUSSI la Verwaltungs-Methode et son montant, qui posent une
//  Pauschale sur chaque Baustelle (verwaltungsPauschale, wirtschaft.js
//  l.441-465) : une maison reglee sur « 2 % vom Erlös » avec les marges au
//  standard n est PAS au standard, et la lire ainsi reviendrait a detruire sa
//  regle en croyant ne rien toucher. `amStandard` compare donc les CINQ.
//   · LES VALEURS SE RELEVENT DANS LE FORMULAIRE, JAMAIS AU PANNEAU. Le
//     panneau au repos passe les marges par `prozent()`, qui tranche a une
//     decimale : un seuil stocke a 12,25 % s y lit « 12,3 % », et le reposer
//     deplacerait le reglage partage de cinq centiemes a chaque lauf sans
//     qu aucun controle puisse le voir — il comparerait un affichage a un
//     affichage. `regelnFotografieren` ouvre « ✏ Regeln ändern », releve les
//     cinq valeurs STOCKEES et referme sans enregistrer.
//   · `…-aendern` releve le seuil « Grün ab Marge » d un demi-point a partir
//     du chiffre photographie, relit, recharge, relit encore, PUIS repose ce
//     meme chiffre et le verifie dans le formulaire. Elle ne touche ni
//     « Orange ab Marge » ni la Qualitäts-Schwelle : abaisser l orange
//     repeindrait des Baustellen en ROUGE, et une Baustelle rouge sans
//     Entscheidung fait partir une cloche a la GF (§P). Monter le vert ne
//     peut, au pire, que faire passer un vert en orange pendant les quelques
//     secondes de la mesure, et aucune alarme ne nait d un orange.
//   · `…-reset` photographie les cinq, puis regarde s ils sont au standard de
//     la maison (12 % / 5 % / 70 % / « keine » / 0). S ils y sont, la porte
//     refuserait : l ancre FABRIQUE elle-meme l ecart (elle monte le vert),
//     puis joue le retour. S ils n y sont PAS, l ecart appartient au monde.
//   · DANS LES DEUX CAS, TOUTE SORTIE POSTERIEURE A LA PREMIERE ECRITURE —
//     les FAIL comme le PASS, l ecart fabrique comme le retour — passe par la
//     meme remise en etat : elle RELIT les cinq valeurs presentes et ne
//     reecrit que si elles different de la photographie, puis verifie au
//     chiffre stocke. `lu.wiederherstellung` dit ce qui a ete rendu ; un
//     echec est un FAIL qui IMPRIME les cinq valeurs a re-saisir.
//   · CE QUI NE PEUT PAS ETRE RENDU EST NOMME. Le standard porte un sixieme
//     champ, `prognoseHorizontTage` : aucun champ de l ecran ne le rend et
//     l effacement l emporte comme le reste. Il n est lu nulle part dans le
//     code (seule autre occurrence du depot : le semis de la demo-monde), la
//     perte serait donc inerte — mais elle est reelle, et `…-reset` l ecrit
//     dans `lu.nicht_wiederherstellbar` au lieu de la taire.
//
//  LE DROIT DE CORRIGER UN VORSCHLAG — CE QUE J AI MESURE, ET CE QUE
//  J AVAIS ECRIT DE FAUX. Reecrit le 23.09 apres contre-verification : la
//  version du 17.09 affirmait « la porte est ouverte, c est l ecran qui
//  ferme ». C EST FAUX, et je le retire. Ne pas citer de numero de ligne
//  ici : src/ est reecrit en permanence, chaque preuve cite une ANCRE que
//  l on retrouve par grep.
//
//  ① L ECRAN REFUSE. Le bouton « ✏ Vorschlag korrigieren » (grep
//     `Vorschlag korrigieren` dans modules/statistik/components/
//     WirtschaftCockpit.jsx) est borne au statut « Vorgeschlagen » et rendu
//     DANS le bloc ouvert par `{darfEntscheiden && <div className="uk-akt`
//     (grep cette chaine), avec `darfEntscheiden = darfSchreiben` (grep) sur
//     le domaine « entscheidung ». Ce domaine a pour standard master, chefin
//     et teamleiter (lib/roles.js, grep `Entscheidungen umsetzen`) : le
//     statistiker n y est pas.
//  ② LA PORTE REFUSE AUSSI — et c est ici que je m etais trompe. Le corps de
//     `korrigieren` (grep `async korrigieren(` dans modules/statistik/
//     entscheidungen.js) ne teste en effet aucun droit ; mais il ne se voit
//     jamais nu. Le repository est enveloppe : grep `torWache("entscheidung")`
//     dans ce meme fichier, sur `seriellesRepository(ENTSCHEIDUNG_KEY`. Et
//     l enveloppe juge AVANT la methode : grep `const fehler=wache(name)` dans
//     lib/storage.js — la garde leve, rien n est ecrit. La garde
//     (lib/torwache.js, grep `export function torWache`) se tait hors session
//     et devant un mot qui n est pas un profil Dispo (grep `if (!istProfil`),
//     mais « statistiker » EST un profil Dispo (grep `statistiker:[` dans
//     `DISPO_ALLOW`, lib/roles.js) : elle le juge, et elle le refuse.
//     Cette garde est datee du 17.09 dans son propre en-tete, donc anterieure
//     a ce que j avais ecrit. Je n avais lu que le corps.
//  ③ DONC IL N Y A PAS D ASYMETRIE ECRAN/PORTE SUR LA CORRECTION. Ecran et
//     porte disent la meme chose. Ce qui reste ouvert n est pas un defaut de
//     droit de l application : c est que le document d Abbildung attribue
//     `statistiker-entscheidung-korrigieren` a un profil auquel la maison
//     entiere refuse le domaine. LA QUESTION EST DANS LE DOCUMENT.
//  ④ L ASYMETRIE REELLE EST AILLEURS, ET ELLE VA DANS L AUTRE SENS. Le bouton
//     « + Entscheidung vorschlagen » (grep) vit dans l en-tete de la section,
//     HORS du bloc : l ecran laisse ce profil CLIQUER. Mais `vorschlagen`
//     (grep `async vorschlagen(`) est sous la meme enveloppe `torWache
//     ("entscheidung")`. L ecran propose un geste que la porte refusera.
//     C est un rouge pour l ancre jumelle `statistiker-entscheidung-
//     vorschlagen`, pas pour celle-ci.
//
//  CE QUE FAIT L ANCRE. Elle MESURE le droit a l ecran AVANT d ecrire quoi
//  que ce soit — le div `.uk-akt` n existe que s il est accorde, l indice
//  `.hint` « Nur Geschäftsführung … » (grep `!darfEntscheiden &&`) n est rendu
//  que s il manque — et rend BLOCKED sans fabriquer aucune proposition : un
//  objet que ce profil ne pourrait plus retirer ne se pose pas pour apprendre
//  qu il ne servira a rien.
//
//  ET LA « PRECONDITION » QUE J AVAIS NOMMEE N EN EST PAS UNE. J ecrivais le
//  17.09 : « que master, chefin ou teamleiter coche Statistiker sur la ligne
//  Entscheidungen umsetzen dans Stammdaten › 🔑 SCHREIBRECHTE, et le bouton
//  sera la ». Mesure le 23.09 : cette surcharge ouvrirait la PORTE et PAS
//  l ECRAN. `darfSchreiben(bereich, drole, overrides)` (grep `export function
//  darfSchreiben`) ne lit la surcharge que par son TROISIEME argument ;
//  `schreibRollen` (grep) retombe sur `def.standard` quand il manque. Or la
//  garde le passe (`darfSchreiben(b, drole, schreibRechteAktuell())`, grep)
//  et le Wirtschafts-Cockpit NON : il appelle `darfSchreiben("entscheidung",
//  drole)` a deux arguments. La maison sait que c est un defaut et l a deja
//  nomme ailleurs — grep `LA SURCHARGE N` dans modules/antraege/
//  repository.js — et les portes reparees passent bien les trois (grep
//  `darfSchreiben("anschlaege", r, schreibRechte)`, grep
//  `darfSchreiben("durchfuehrung", rolle, schreibRechte)`). CONSEQUENCE : le
//  Wirtschafts-Cockpit n est PAS configurable depuis les Stammdaten, et AUCUN
//  reglage ne debloque cette ancre. Seule une decision de le propriétaire le peut :
//  soit le document retire cette fonction au statistiker, soit `src/` change
//  (passer la surcharge au cockpit, et/ou sortir le bouton du bloc). Tant que
//  la question n est pas tranchee, `src/` ne bouge pas depuis ce lot.
//  CE LOT NE POSE DONC AUCUNE SURCHARGE : la matrice des Schreibrechte est un
//  reglage PARTAGE du monde de la campagne (regle du 13.09), et les trois
//  recettes qui visitent cet ecran (master-3 `master-schreibrecht-case`,
//  gf-3 `chefin-schreibrechte`, teamleiter-3 `teamleiter-schreibrechte`)
//  cochent puis DECOCHENT. Le geste reste ECRIT jusqu au bout : le jour ou la
//  decision tombe, l ancre joue la fonction entiere sans autre changement.
//
//  LE SEUL CHEMIN D ECRITURE DE CETTE ANCRE, DECLARE. Quand le droit EST la
//  et qu aucune proposition de ce lot n est corrigeable, la recette en POSE
//  une, sous sa propre marque `BE-ST2`, pour avoir quoi corriger. C est un
//  ajout, jamais une suppression ; l objet porte la marque du lot ; une
//  proposition ne disparait jamais (en-tete de entscheidungen.js) et ce lot
//  ne pretend pas la retirer. Ce chemin s ouvre aussi quand les propositions
//  des laufs precedents ont quitte leur statut de naissance — une de plus
//  alors, marquee, de la meme nature que ce que l ancre jumelle pose a chaque
//  tour.
//
//  LES FORMATS QUI NE COLLENT PAS.
//   · `euro()` (lib/format.js l.123) ecrit « 1234,56 € » SANS separateur de
//     milliers et avec une espace ordinaire ; `eur()` du module commun, lui,
//     ecrit une espace insecable. On ne compare donc jamais deux chaines :
//     on extrait le NOMBRE (`betragAus`) ou l on emploie `hatBetrag`, qui
//     accepte les trois espaces.
//   · `prozent()` (l.170-174) rend « 12 % » pour un entier et « 12,5 % »
//     sinon. Le lecteur des Regeln lit donc un nombre a virgule OU entier —
//     et surtout un nombre ARRONDI a une decimale : il sert a comparer avec
//     la tolerance d une demi-decimale, jamais a reposer un reglage.
//   · `.wchip` est mis en CAPITALES par la feuille (styles.js l.261) tandis
//     que `data-baustelle` et `.sec-t` (l.1850, `text-transform:none`)
//     portent la casse vraie. Un nom lu dans une pastille ne se compare donc
//     jamais tel quel : il passe par `clef()`, et c est la casse DU TABLEAU
//     qu on garde pour les gestes suivants.
//   · un `input[type=date]` refuse en SILENCE une date qui n existe pas (le
//     31 d un mois de trente jours) et garde une valeur vide. Les trois
//     fonctions de remplissage relisent donc le champ apres l avoir pose, et
//     la Frist se calcule sur le dernier jour REEL du mois (`monatsEnde`).
//   · les dates des cartes de cout passent par `dateLabel` : « 07.10.26 »,
//     deux chiffres d annee. Aucun verdict de ce lot ne compare une date lue
//     en toutes lettres ; les champs de date sont des `input[type=date]` et
//     rendent l ISO dans leur `value`, et c est cet ISO qui est compare.
//
//  CHAQUE ANCRE SE REJOUE SEULE. Aucune ne suppose qu une autre est passee
//  avant elle : chacune rejoint son ecran, deplie la ligne dont elle a
//  besoin, retrouve son objet par sa marque et le refabrique s il manque.
//  Ce que l ancre a du fabriquer est toujours nomme dans `lu.vorbedingung`.
// ============================================================
import {
  warten, schreibungenAbwarten, baustelleName, hatBetrag,
} from "../_vt2609-kampagne.mjs";
import { naviZu } from "../_a9-navi.mjs";
import { toastsHorchen, toastsHolen } from "../_rz-el-gemeinsam.mjs";
import { waehlen, lireWahl, wahlOptionenLesen } from "../_hauswahl.mjs";

// 09.10.2026, audit lot 1 : LES LISTES DU WIRTSCHAFTS-COCKPIT SONT DES
// JOSANWAHL (WirtschaftCockpit.jsx l.447, l.811, l.825, l.860, l.865).
// `f.querySelectorAll("select")` rendait une liste vide : chaque
// formulaire sortait « fehlt bereich, vertrauen » et le geste BLOCKED. Le
// formulaire vise recoit un repere (`data-be-ziel`) dans l evaluate qui le
// trouve, puis chaque liste se pose ici par son rang (libelles traduits) ou
// par son texte quand l option ecrit sa valeur telle quelle (le Bereich,
// l.812).
const ST2_VERTRAUEN = ["hoch", "mittel", "niedrig"];
const ST2_METHODE = ["keine", "prozent_erloes", "je_schicht", "je_monat"];
const ST2_SIM_ART = ["kosten", "erloes"];
/** Pose la liste n° `index` du conteneur repere `ziel` : `wahl` est un rang
 *  (nombre) ou un texte exact. Rend vrai quand le choix a pris. */
async function st2Liste(page, ziel, index, wahl) {
  const r = await waehlen(page, null, { innerhalb: `[data-be-ziel="${ziel}"]`, index }, wahl,
    { genau: typeof wahl === "string", marke: `${ziel}-${index}` });
  return !!r.ok;
}
/** Les libelles de la liste n° `index` du conteneur repere `ziel`. */
async function st2Optionen(page, ziel, index) {
  const r = await wahlOptionenLesen(page, { innerhalb: `[data-be-ziel="${ziel}"]`, index });
  return r.ok ? (r.optionen || []).map((x) => String(x.text || "").replace(/\s+/g, " ").trim()) : [];
}

// ------------------------------------------------------------
//  LES CONSTANTES DU LOT
// ------------------------------------------------------------
const MARKE = "BE-ST2";
const STANDARD_TAG = "2026-10-07";
const tagVon = (g) => (g && g.tag) || STANDARD_TAG;
/** LE MOTIF OBLIGATOIRE EST UNE TRACE, PAS UNE FORMALITE. Chaque geste
 *  destructeur de ce lot ecrit sa MARQUE, son ANCRE et le JOUR joue dans le
 *  champ que la boite exige : le Verlauf et les cartes portent ensuite de quoi
 *  reconnaitre CE lauf-ci, et l ancre du tour suivant retrouve son propre
 *  geste au lieu d en poser un second. */
const GRUND = (was, anker = null) =>
  `${MARKE} ${was} — Nachweis der Funktion (BE-Lauf statistiker Los 2${anker ? ` · ${anker}` : ""})`;

/** Les pictogrammes des sections. Ils ne passent pas par `tt()`. */
const SEK = {
  alarme: "🚨",      // WIRTSCHAFTS-ALARME (vue rentab) — et DEFIZIT — GESAMTÜBERSICHT (vue defizit)
  pilot: "🎛",       // BAUSTELLEN-PILOTAGE (vue rentab)
  struktur: "🧮",    // KOSTENSTRUKTUR & ERLÖSE (ligne depliee)
  ursachen: "🔍",    // URSACHEN (ligne depliee)
  entsch: "✅",      // ENTSCHEIDUNGSCENTER (ligne depliee)
  sim: "🧪",         // SIMULATION (ligne depliee)
  regeln: "⚙",      // WIRTSCHAFTS-REGELN (vue rentab)
  rentab: "📈",      // RENTABILITÄT JE BAUSTELLE (vue rentab)
  defizit: "🔎",     // DEFIZIT-ANALYSE (vue defizit)
  erfassen: "➕",    // EIGENE KOSTEN ERFASSEN (vue statkosten)
  eigene: "📋",      // EIGENE KOSTEN (vue statkosten)
};

/** Les ecrans du lot, par leur vue et leur entree de menu (App.jsx l.2054). */
const SCHIRM = {
  rentab: { vue: "rentab", eintrag: "Rentabilität je Baustelle" },
  kosten: { vue: "statkosten", eintrag: "Kostenmodell" },
  defizit: { vue: "defizit", eintrag: "Defizit-Analyse" },
};

/** Le standard de la maison (WIRTSCHAFT_REGELN_STANDARD, wirtschaft.js
 *  l.130-137). Il sert a savoir si un ecart de reglage appartient au monde ou
 *  doit etre fabrique — et les CINQ champs y entrent, pas trois : la
 *  Verwaltungs-Methode et son montant decident de la Pauschale posee sur
 *  CHAQUE Baustelle (verwaltungsPauschale, wirtschaft.js l.441-465). Une
 *  maison qui a regle « 2 % vom Erlös » en laissant les marges au standard
 *  n est PAS au standard, et un retour qui ne les repose pas detruit sa
 *  regle. Le sixieme champ du standard, `prognoseHorizontTage`, n est lu
 *  nulle part dans le code (une seule autre occurrence : le semis de la
 *  demo-monde) et aucun ecran ne le rend : il ne peut donc ni etre
 *  photographie ni etre repose, et l ancre du retour le dit. */
const REGELN_STANDARD = {
  margeGruen: 12, margeOrange: 5, qualitaetMin: 70,
  verwaltungMethode: "keine", verwaltungWert: 0,
};

/** Une clef de rapprochement, comme l ecran la fait (`schluessel()`,
 *  WirtschaftCockpit l.293-298) : espaces reduits, casse ignoree. Un texte de
 *  `.wchip` arrive de l ecran en CAPITALES (styles.js l.261,
 *  `text-transform:uppercase`) alors que `data-baustelle` et le titre de
 *  `.sec-t` (l.1850, `text-transform:none`) portent la casse vraie : les
 *  comparer tels quels est un faux rouge garanti. */
const clef = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase();

/** Ce que ce lot ecrit sous sa marque. */
const massnahmeMarke = (tag) => `${MARKE} Maßnahme ${tag}`;
const positionMarke = (tag) => `${MARKE} Fremdleistung ${tag}`;

/** Le premier montant d un texte, en nombre. « 1234,56 € » → 1234.56.
 *  On n emploie PAS `zahl()` du module commun : elle recolle les chiffres de
 *  toute la chaine et melangerait un montant avec la date d un libelle. */
function betragAus(txt) {
  const m = String(txt || "").replace(/[−–]/g, "-").match(/(-?\d[\d.]*,\d{2})/);
  if (!m) return null;
  const v = Number(m[1].replace(/\./g, "").replace(",", "."));
  return Number.isFinite(v) ? v : null;
}

/** Le premier pourcentage d un texte. « Grün ab Marge: 12,5 % » → 12.5. */
function prozentAus(txt) {
  const m = String(txt || "").replace(/[  ]/g, " ").match(/(-?\d+(?:[.,]\d+)?)\s*%/);
  if (!m) return null;
  const v = Number(m[1].replace(",", "."));
  return Number.isFinite(v) ? v : null;
}

const gleich = (a, b, eps = 0.005) => a != null && b != null && Math.abs(Number(a) - Number(b)) < eps;

// ------------------------------------------------------------
//  NAVIGATION, ATTENTE, RECHARGEMENT
// ------------------------------------------------------------
/** Ouvre une vue du groupe STATISTIK. `naviZu` juge sur le LIBELLE actif,
 *  qui est traduit : quand il refuse, on relit l etat par `data-view`, le
 *  seul nom unique du menu, avant de conclure que l ecran manque. */
async function zumSchirm(page, o, wohin) {
  const { vue, eintrag } = wohin;
  const nav = await naviZu(page, o, "STATISTIK", eintrag, { vue });
  if (nav.ok) { await warten(1000); return { ok: true, wo: nav.aktiv }; }
  const aktiv = (await page.evaluate((v) => {
    const b = document.querySelector(`.side-grp-items button[data-view="${v}"]`);
    return b ? { da: true, on: b.classList.contains("on"), text: (b.innerText || "").replace(/\s+/g, " ").trim() } : { da: false };
  }, vue).catch(() => null)) || { da: false, unlesbar: true };
  if (aktiv.da && aktiv.on) { await warten(1000); return { ok: true, wo: aktiv.text, uebersetzt: true }; }
  return { ok: false,
    grund: `ecran « ${eintrag} » (vue ${vue}) hors d atteinte : ${nav.grund || "entree inactive apres le clic"}`
      + (aktiv.da ? "" : " ; aucun bouton du menu lateral ne porte cette vue (droit du profil ?)") };
}

/** Attend que les ecritures en vol soient parties (REZEPTE §7.16), recharge,
 *  et rend la main quand la barre laterale est revenue. C est LUI qui fait la
 *  difference entre « React affiche » et « le serveur a garde ». */
async function neuLaden(page) {
  const schreib = await schreibungenAbwarten(page, 120).catch(() => null);
  await page.reload({ waitUntil: "domcontentloaded" });
  for (let i = 0; i < 60; i++) {
    await warten(500);
    const da = await page.evaluate(() => !!document.querySelector(".side-nav")).catch(() => false);
    if (da) { await toastsHorchen(page).catch(() => null); return { ok: true, schreibungen: schreib }; }
  }
  return { ok: false, schreibungen: schreib, grund: "la barre laterale n est pas revenue 30 s apres le rechargement" };
}

/** Attend un FAIT, jamais une duree (REZEPTE §7.7). */
async function warteBis(lies, passt, { sekunden = 45, pas = 700 } = {}) {
  const t0 = Date.now();
  let letzte = null;
  for (;;) {
    letzte = await lies();
    if (passt(letzte)) return { ok: true, letzte, gewartet_s: Math.round((Date.now() - t0) / 100) / 10 };
    if (Date.now() - t0 > sekunden * 1000) return { ok: false, letzte, gewartet_s: Math.round((Date.now() - t0) / 100) / 10 };
    await warten(pas);
  }
}

/** Le depart commun d une ancre : armer le collecteur de toasts et vider ce
 *  qui trainait du geste precedent. Un refus de porte ne laisse souvent QUE
 *  ca (trois secondes de toast), et sans lui une recette dirait « rien ne
 *  s est passe » sans jamais pouvoir dire pourquoi. */
async function anfangLot(page) {
  await toastsHorchen(page).catch(() => null);
  await toastsHolen(page).catch(() => []);
}

/** Les toasts depuis le dernier releve, en une phrase lisible. */
async function toastsWort(page) {
  const l = await toastsHolen(page).catch(() => []);
  return (l || []).map((t) => `${t.typ}: ${t.text}`).join(" | ");
}

// ------------------------------------------------------------
//  LA BOITE DE LA MAISON (`frage()` · Bestaetigen.jsx)
// ------------------------------------------------------------
const frageLesen = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const b = document.querySelector(".modal.frage-box") || document.querySelector(".modal-bg .frage-box");
  if (!b) return null;
  return {
    titel: nu((b.querySelector(".modal-h b") || {}).innerText),
    // Le seul signe de la boite qui ne passe pas par `tt()` : « 🗑 » quand
    // `gefahr` est vrai, « ? » sinon (Bestaetigen.jsx l.74-75). Il est
    // rapporte comme MESURE — il ne distingue pas deux boites entre elles,
    // `gefahr` valant vrai par defaut.
    zeichen: nu((b.querySelector(".modal-h .antrag-ic") || {}).innerText),
    text: nu((b.querySelector(".frage-t") || {}).innerText),
    details: nu((b.querySelector(".frage-det") || {}).innerText) || null,
    // DEUX CHAMPS PORTENT LA MEME CLASSE `.frage-voll`, ET LES CONFONDRE
    // ECRIRAIT LE MOTIF DANS LA CASE DU MOT DE SECURITE (Bestaetigen.jsx,
    // blocs `eingabe` puis `wort`). Le discriminateur est STRUCTUREL, donc
    // vrai dans les six langues de la maison : le champ du MOT est toujours
    // un `input` porteur de `autocapitalize="characters"`, et son
    // `placeholder` EST le mot a taper ; le champ du MOTIF est un
    // `textarea` (quand `eingabe.mehrzeilig`), ou un `input` SANS cet
    // attribut. Dans le DOM, le bloc du motif vient TOUJOURS avant celui du
    // mot — mais on ne s appuie pas sur cet ordre, on lit l attribut.
    ...(() => {
      const felder = [...b.querySelectorAll(".frage-voll")];
      const istWort = (el) => el.tagName === "INPUT"
        && String(el.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
      const grundFeld = felder.find((el) => !istWort(el)) || null;
      const wortFeld = felder.find(istWort) || null;
      return {
        // `hatEingabe` garde son nom et RESSERRE son sens : « la boite
        // reclame un MOTIF ». Une boite qui n exige qu un mot ne compte plus
        // pour un motif — c est ce faux positif qui aurait fait ecrire le
        // grund dans la case du mot, puis accuser le bouton de rester ferme.
        hatEingabe: !!grundFeld,
        grundFeld: grundFeld ? { tag: grundFeld.tagName.toLowerCase(), label: nu(grundFeld.getAttribute("aria-label")), leer: !String(grundFeld.value || "").trim() } : null,
        wortFeld: wortFeld ? { verlangt: nu(wortFeld.getAttribute("placeholder")), leer: !String(wortFeld.value || "").trim() } : null,
      };
    })(),
    knoepfe: [...b.querySelectorAll(".m-actions button")].map((x) => ({ text: nu(x.innerText), klassen: x.className, aus: !!x.disabled, titel: nu(x.getAttribute("title")) || null })),
    ganz: nu(b.innerText).slice(0, 500),
  };
});

/** ON NE CONFIRME JAMAIS UNE QUESTION QU ON N A PAS POSEE.
 *
 *  `frageLesen` ne rend qu UNE boite — il n y en a jamais deux — et rien dans
 *  son contenu ne dit QUI l a ouverte : le titre passe par `tt()` (« Grund
 *  der Korrektur? », « Diese Kostenposition löschen? »,
 *  « Wirtschafts-Regeln auf Standard zurücksetzen? » sont trois textes
 *  traduits), et le signe de tete vaut « 🗑 » pour les trois puisque `gefahr`
 *  est vrai par defaut (Bestaetigen.jsx l.34). Aucun critere lisible ne
 *  distingue donc la boite d un geste de celle d un autre.
 *
 *  Le seul fait sur lequel on peut s appuyer est la NOUVEAUTE : si aucune
 *  boite n etait ouverte avant le clic, celle qui apparait apres est la
 *  notre. Toute ancre qui va cliquer un bouton susceptible d ouvrir une
 *  question appelle donc `keineFrageOffen` AVANT, et rend BLOCKED quand une
 *  boite trainait deja — une boite de « Diese Kostenposition löschen? »
 *  laissee ouverte par un geste precedent enverrait, sinon, une position du
 *  monde a la corbeille sous le motif de cette recette. */
async function keineFrageOffen(page) {
  const f = await frageLesen(page).catch(() => null);
  if (!f) return { ok: true };
  return { ok: false, frage: f,
    grund: `une boite de question etait deja ouverte AVANT ce geste (« ${f.titel} ») : la recette ne confirme ni n annule une question qu elle n a pas posee`
      + " — elle laisse l ecran tel quel et rend BLOCKED" };
}

const frageAbwarten = (page, sekunden = 10) =>
  warteBis(() => frageLesen(page), (f) => !!f, { sekunden, pas: 300 });

/** Confirme la boite ouverte, APRES avoir rempli tout ce qu elle reclame.
 *  Le bouton de confirmation est `.m-actions button.btn-prim` — une CLASSE ;
 *  son libelle change a chaque geste et se traduit. On mesure l EFFET du
 *  clic (la boite se referme), jamais le clic.
 *
 *  DEUX CHAMPS PEUVENT COEXISTER (Bestaetigen.jsx : `frei` exige a la fois
 *  `wortStimmt(wort, …)` ET `textOk`). Le remplisseur les traite donc tous
 *  les deux, chacun par son setter natif de prototype suivi d un `input` qui
 *  bouillonne — ces champs sont CONTROLES par React, poser `.value` ne se
 *  voit pas. Le mot de securite se relit dans le `placeholder` du champ, qui
 *  EST le mot (`placeholder={wort}`) : on ne le devine jamais, et quand il
 *  manque on le dit au lieu de taper au hasard.
 *
 *  ON NE CONTOURNE PAS LE CHAMP. Si le bouton reste ferme apres que tout ce
 *  qui est visible a ete rempli, c est un FAIT : on rend le motif avec le
 *  champ encore vide et le TITRE du bouton (Bestaetigen.jsx nomme la cause
 *  dans `title`), et la recette ne force ni le clic ni la porte du magasin. */
async function frageBestaetigen(page, grund = null) {
  const f = await frageLesen(page);
  if (!f) return { ok: false, grund: "aucune boite de question n est ouverte (.frage-box absent)" };
  if (f.hatEingabe && !grund) {
    return { ok: false, frage: f, grund: "la boite exige un motif et la recette n en a pas fourni" };
  }
  if (f.hatEingabe || f.wortFeld) {
    const pose = await page.evaluate((gr) => {
      const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const b = document.querySelector(".frage-box");
      if (!b) return { ok: false, grund: "la boite a disparu avant que la recette ait pu la remplir" };
      const setzen = (el, wert) => {
        const proto = el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
        el.scrollIntoView({ block: "center", behavior: "instant" });
        el.focus();
        Object.getOwnPropertyDescriptor(proto, "value").set.call(el, wert);
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
        return el.value;
      };
      const felder = [...b.querySelectorAll(".frage-voll")];
      const istWort = (el) => el.tagName === "INPUT"
        && String(el.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
      const grundFeld = felder.find((el) => !istWort(el)) || null;
      const wortFeld = felder.find(istWort) || null;
      const getan = {};
      if (grundFeld) getan.grund = setzen(grundFeld, gr);
      if (wortFeld) {
        const wort = nu(wortFeld.getAttribute("placeholder"));
        if (!wort) {
          return { ok: false, grund: "la boite exige un mot de securite mais ne le montre nulle part (placeholder vide) : la recette ne le devine pas et ne force pas le bouton" };
        }
        getan.wort = setzen(wortFeld, wort);
      }
      return { ok: true, getan, felder: felder.length };
    }, grund == null ? "" : String(grund));
    if (!pose.ok) return { ok: false, frage: f, grund: pose.grund };
    await warten(350);
  }
  const klick = await page.evaluate(() => {
    const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const kasten = document.querySelector(".frage-box");
    const b = kasten && kasten.querySelector(".m-actions button.btn-prim");
    if (!b) return { ok: false, grund: "le bouton de confirmation (.btn-prim) est absent de la boite" };
    if (b.disabled || b.getAttribute("aria-disabled") === "true") {
      const leer = [...kasten.querySelectorAll(".frage-voll")]
        .filter((el) => !String(el.value || "").trim())
        .map((el) => (el.tagName === "INPUT" && String(el.getAttribute("autocapitalize") || "").toLowerCase() === "characters"
          ? "le mot de securite" : "le motif obligatoire"));
      return { ok: false, knopfZu: true,
        grund: "le bouton de confirmation de la boite reste FERME apres que la recette a rempli tout ce que la boite montre"
          + (leer.length ? ` : ${[...new Set(leer)].join(" et ")} reste vide a l ecran` : " : tous les champs visibles portent une valeur")
          + ` — le bouton dit « ${nu(b.getAttribute("title")) || "(aucun titre)"} ». La recette ne force pas un clic sur un bouton ferme` };
    }
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return { ok: true, libelle: nu(b.innerText) };
  });
  if (!klick.ok) return { ...klick, frage: f };
  const zu = await warteBis(() => frageLesen(page), (x) => !x, { sekunden: 20, pas: 300 });
  return { ok: true, frage: f, geschlossen: zu.ok };
}

/** Referme une boite restee ouverte (nettoyage apres un refus interne). */
const frageAbbrechen = (page) => page.evaluate(() => {
  const b = document.querySelector(".frage-box .m-actions button.btn-ghost")
    || document.querySelector(".frage-box .m-x");
  if (!b) return false;
  b.click();
  return true;
}).catch(() => false);

// ------------------------------------------------------------
//  LECTURE DES SECTIONS
// ------------------------------------------------------------
/** Le titre, le compteur et l etat d une section reperee par son
 *  pictogramme. Le compteur entre parentheses est une MESURE, jamais un
 *  verdict (REZEPTE §7.17). */
const sektionLesen = (page, sigel) => page.evaluate((sg) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ohne = (s) => nu(s).replace(/️/g, "");
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === ohne(sg));
  if (!s) return null;
  const titel = nu((s.querySelector(".sec-t") || {}).innerText);
  const m = /\((\d+)\)\s*$/.exec(titel);
  return {
    titel,
    zahl: m ? Number(m[1]) : null,
    chips: [...s.querySelectorAll(".sec-h .wchip")].map((c) => ({ text: nu(c.innerText), klassen: c.className })),
    leer: !!s.querySelector(".sec-b .empty"),
    text: nu(s.innerText).slice(0, 900),
  };
}, sigel);

// ------------------------------------------------------------
//  LE TABLEAU DE PILOTAGE (§M)
// ------------------------------------------------------------
/** Les lignes du 🎛 BAUSTELLEN-PILOTAGE, colonne par colonne (rang du JSX).
 *  `status` vient de la CLASSE de la pastille de la colonne 6, jamais de son
 *  mot ; `entscheidungChip` est celle de la colonne 8, et les deux ne se
 *  confondent pas. */
const pilotLesen = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ohne = (s) => nu(s).replace(/️/g, "");
  const betrag = (t) => {
    const m = nu(t).replace(/[−–]/g, "-").match(/(-?\d[\d.]*,\d{2})/);
    if (!m) return null;
    const v = Number(m[1].replace(/\./g, "").replace(",", "."));
    return Number.isFinite(v) ? v : null;
  };
  const stufe = (el) => {
    if (!el) return null;
    const k = String(el.className || "");
    if (/\bred\b/.test(k)) return "rot";
    if (/\bamber\b/.test(k)) return "orange";
    if (/\bslate\b/.test(k)) return "unvollstaendig";
    if (/\bgreen\b/.test(k)) return "gruen";
    return null;
  };
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === "🎛");
  if (!s) return null;
  const trs = [...s.querySelectorAll("table.tbl tbody tr")];
  return {
    titel: nu((s.querySelector(".sec-t") || {}).innerText),
    leer: !!s.querySelector(".empty"),
    zeilen: trs.map((tr, i) => {
      const td = [...tr.querySelectorAll("td")];
      const statusChip = td[6] ? td[6].querySelector(".wchip") : null;
      const entChip = td[8] ? td[8].querySelector(".wchip") : null;
      return {
        i,
        baustelle: tr.getAttribute("data-baustelle") || nu(td[0] && td[0].innerText).replace(/^[▸▾]\s*/, ""),
        offen: nu(td[0] && td[0].innerText).startsWith("▾"),
        erloes: betrag(td[1] && td[1].innerText),
        kosten: betrag(td[2] && td[2].innerText),
        ergebnis: betrag(td[3] && td[3].innerText),
        marge: nu(td[4] && td[4].innerText),
        prognose: nu(td[5] && td[5].innerText),
        status: stufe(statusChip),
        statusWort: nu(statusChip && statusChip.innerText),
        statusGruende: statusChip ? (statusChip.getAttribute("title") || null) : null,
        potenzial: nu(td[7] && td[7].innerText),
        entscheidung: nu(td[8] && td[8].innerText),
        entscheidungKlassen: entChip ? String(entChip.className) : null,
      };
    }),
  };
});

/** La ligne visee par les ancres qui ont besoin d UNE Baustelle : la
 *  premiere rouge, sinon la premiere orange, sinon la premiere tout court.
 *  Deterministe, pour que deux ancres du meme lauf ouvrent la MEME. */
function zielZeile(pilot) {
  const z = (pilot && pilot.zeilen) || [];
  return z.find((x) => x.status === "rot") || z.find((x) => x.status === "orange") || z[0] || null;
}

/** LA LIGNE SUR LAQUELLE ON ECRIT N EST PAS CELLE QU ON LIT.
 *
 *  `zielZeile` vise la premiere ROUGE : c est la bonne cible pour LIRE
 *  (ouvrir une ligne, simuler). Pour ECRIRE une Entscheidung, c est la pire :
 *  l alarme « wichtig » `rot_ohne_entscheidung` ne nait que si la Baustelle
 *  rouge n a AUCUNE decision ouverte (wirtschaft.js l.418-420). Poser une
 *  proposition sur elle ETEINT cette alarme du monde — definitivement, car
 *  une proposition ne disparait jamais et le Statistiker n a pas le domaine
 *  `entscheidung` pour la refuser — et l ancre `statistiker-alarme` du lauf
 *  suivant mesurerait un silence fabrique par ce lot.
 *
 *  On ecrit donc sur une ligne dont l etat d alarme ne depend d aucune
 *  decision : verte d abord, « unvollständig » ensuite, orange enfin (aucune
 *  alarme ne nait d un orange ; celle de la Prognose se juge sur les marges,
 *  pas sur les decisions). En dernier recours seulement, une rouge qui porte
 *  DEJA une decision ouverte : son alarme est deja eteinte par le monde, une
 *  proposition de plus n y change rien. Si toutes les lignes sont rouges et
 *  sans decision, il n existe aucune cible dont l ecriture ne detruise pas un
 *  fait du monde : on rend BLOCKED plutot qu un vert paye de ce prix. */
function schreibZeile(pilot) {
  const z = (pilot && pilot.zeilen) || [];
  return z.find((x) => x.status === "gruen")
    || z.find((x) => x.status === "unvollstaendig")
    || z.find((x) => x.status === "orange")
    || z.find((x) => x.status === "rot" && /\bblue\b/.test(String(x.entscheidungKlassen || "")))
    || null;
}

/** Le motif d un BLOCKED quand aucune ligne ne peut recevoir une ecriture. */
const keineSchreibZeile = (pilot) =>
  "aucune ligne du Pilotage ne peut recevoir une proposition sans detruire un fait du monde : "
  + ((pilot && pilot.zeilen && pilot.zeilen.length)
    ? `les ${pilot.zeilen.length} ligne(s) presentes sont rouges et sans Entscheidung ouverte (${pilot.zeilen.map((z) => `${z.baustelle}: ${z.status} · ${z.entscheidung}`).join(" | ")}), et y poser une proposition eteindrait pour toujours l alarme « rot ohne Entscheidung » que la maison voit aujourd hui`
    : "le tableau ne porte aucune ligne");

/** Clique la ligne `name` du Pilotage (le `onClick` est porte par le `<tr>`
 *  lui-meme, l.643 : on vise donc le `tr`, et rien d autre). */
const pilotZeileKlicken = (page, name) => page.evaluate((n) => {
  const tr = [...document.querySelectorAll("tr[data-baustelle]")].find((x) => x.getAttribute("data-baustelle") === n);
  if (!tr) return { ok: false, grund: `aucune ligne « ${n} » dans le tableau de pilotage` };
  tr.scrollIntoView({ block: "center", behavior: "instant" });
  const r = tr.getBoundingClientRect();
  tr.click();
  return { ok: true, rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } };
}, name);

/** Ce que la ligne DEPLIEE rend : les quatre sections de `BaustellenDetail`.
 *  `baustelle` est lu dans le titre du 🧮, ou le nom est colle par le JSX
 *  (« … — {row.baustelle} ») et n est donc pas traduit. */
const detailLesen = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ohne = (s) => nu(s).replace(/️/g, "");
  const sekVon = (z) => [...document.querySelectorAll("section.sec")]
    .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === ohne(z));
  const s = sekVon("🧮");
  if (!s) return { offen: false };
  const titel = nu((s.querySelector(".sec-t") || {}).innerText);
  const strich = titel.lastIndexOf("— ");
  const faktenBloecke = [...s.querySelectorAll(".uk-fakten")];
  const u = sekVon("🔍");
  const e = sekVon("✅");
  const sim = sekVon("🧪");
  return {
    offen: true,
    baustelle: strich >= 0 ? nu(titel.slice(strich + 2)) : null,
    titel,
    kennzahlen: faktenBloecke[0] ? [...faktenBloecke[0].querySelectorAll("span")].map((x) => nu(x.innerText)) : [],
    erloesstufen: faktenBloecke[1] ? [...faktenBloecke[1].querySelectorAll("span")].map((x) => nu(x.innerText)) : [],
    kostenstruktur: [...s.querySelectorAll("table.tbl tbody tr")].map((tr) =>
      [...tr.querySelectorAll("td")].map((td) => nu(td.innerText))),
    ursachen: u ? {
      titel: nu((u.querySelector(".sec-t") || {}).innerText),
      qualitaet: nu((u.querySelector(".sec-h .wchip") || {}).innerText),
      zeilen: [...u.querySelectorAll(".sec-b .drow")].map((d) => nu(d.innerText)),
      leer: !!u.querySelector(".empty"),
    } : null,
    entscheidungen: e ? {
      titel: nu((e.querySelector(".sec-t") || {}).innerText),
      leer: !!e.querySelector(".empty"),
      vorschlagKnopf: !!e.querySelector(".sec-h button"),
      neuFormOffen: !!e.querySelector(".sec-b > .fgrid"),
    } : null,
    simulation: sim ? {
      titel: nu((sim.querySelector(".sec-t") || {}).innerText),
      simOffen: !!sim.querySelector(".uk-fakten"),
    } : null,
  };
});

/** Deplie la ligne `name` et ATTEND que le detail de CETTE Baustelle soit
 *  rendu. Un clic de ligne est une bascule : on relit l etat d abord, sinon
 *  on referme ce qu on voulait ouvrir. */
async function detailOeffnen(page, name, { sekunden = 25 } = {}) {
  let d = await detailLesen(page);
  if (d.offen && d.baustelle === name) return { ok: true, schon: true, detail: d };
  if (d.offen) {
    // Une AUTRE ligne est depliee : `setOffenRow` la remplace, un seul clic
    // suffit — mais il faut viser la bonne ligne.
    const k = await pilotZeileKlicken(page, name);
    if (!k.ok) return { ok: false, grund: k.grund };
  } else {
    const k = await pilotZeileKlicken(page, name);
    if (!k.ok) return { ok: false, grund: k.grund };
  }
  const auf = await warteBis(() => detailLesen(page), (x) => x.offen && x.baustelle === name, { sekunden, pas: 400 });
  if (!auf.ok) {
    return { ok: false, detail: auf.letzte,
      grund: `la ligne « ${name} » n a pas deplie son detail en ${sekunden} s (section 🧮 ouverte sur « ${(auf.letzte && auf.letzte.baustelle) || "rien"} »)` };
  }
  return { ok: true, schon: false, detail: auf.letzte };
}

/** Referme la ligne depliee (bascule). Sert a rendre la preuve honnete :
 *  une ancre qui OUVRE doit partir d un etat ferme, sinon elle mesure une
 *  chose qui etait deja vraie avant son geste. */
async function detailSchliessen(page) {
  const d = await detailLesen(page);
  if (!d.offen) return { ok: true, schon_zu: true };
  const k = await pilotZeileKlicken(page, d.baustelle);
  if (!k.ok) return { ok: false, grund: k.grund };
  const zu = await warteBis(() => detailLesen(page), (x) => !x.offen, { sekunden: 15, pas: 400 });
  return zu.ok ? { ok: true, vorher: d.baustelle } : { ok: false, grund: `la ligne « ${d.baustelle} » est restee depliee apres le second clic` };
}

// ------------------------------------------------------------
//  LES ALARMES (§P)
// ------------------------------------------------------------
/** Les lignes de la section 🚨. `chip` porte le nom de la Baustelle quand
 *  l alarme en nomme une, sinon le mot traduit « gesamt » — c est pourquoi
 *  on ne juge une cible que par recoupement avec le tableau de pilotage,
 *  jamais sur ce mot. `klickbar` dit si l ecran offre l ouverture. */
const alarmeLesen = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ohne = (s) => nu(s).replace(/️/g, "");
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === "🚨");
  if (!s) return null;
  return {
    titel: nu((s.querySelector(".sec-t") || {}).innerText),
    zeilen: [...s.querySelectorAll(".sec-b .drow")].map((d, i) => {
      const chip = d.querySelector(".wchip");
      return {
        i,
        chip: nu(chip && chip.innerText),
        chipKlassen: chip ? String(chip.className) : "",
        prio: chip && /\bred\b/.test(String(chip.className)) ? "wichtig" : "info",
        text: nu((d.querySelector(".grow") || {}).innerText),
        klickbar: d.classList.contains("klickbar") && d.getAttribute("role") === "button",
        oeffnenZeichen: !!d.querySelector(".fns"),
        titel: d.getAttribute("title") || null,
      };
    }),
  };
});

/** Clique la n-ieme ligne d alarme. Le `onClick` est porte par la `.drow`
 *  elle-meme (l.591-598) : on vise la `.drow`, pas son texte. */
const alarmKlicken = (page, i) => page.evaluate((n) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ohne = (s) => nu(s).replace(/️/g, "");
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === "🚨");
  const d = s && [...s.querySelectorAll(".sec-b .drow")][n];
  if (!d) return { ok: false, grund: `la ligne d alarme n° ${n} n est plus a l ecran` };
  if (d.getAttribute("role") !== "button") return { ok: false, grund: `la ligne d alarme n° ${n} n est pas ouvrable (aucun role=button : elle ne nomme aucune Baustelle du tableau)` };
  d.scrollIntoView({ block: "center", behavior: "instant" });
  const r = d.getBoundingClientRect();
  d.click();
  return { ok: true, libelle: nu(d.innerText).slice(0, 160),
    rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } };
}, i);

/** Le halo d une seconde pose sur la ligne visee (`.tr-fokus`, l.494-503).
 *  Il s efface au bout de 1,6 s : on le guette de pres, et il ne sert que de
 *  MESURE — jamais de verdict a lui seul. */
async function fokusGuetten(page, name, ms = 3000) {
  const fin = Date.now() + ms;
  for (;;) {
    const da = await page.evaluate((n) => {
      const tr = [...document.querySelectorAll("tr[data-baustelle]")].find((x) => x.getAttribute("data-baustelle") === n);
      return tr ? tr.classList.contains("tr-fokus") : null;
    }, name).catch(() => null);
    if (da) return true;
    if (Date.now() >= fin) return false;
    await warten(100);
  }
}

// ------------------------------------------------------------
//  L ENTSCHEIDUNGSCENTER (§J/§K)
// ------------------------------------------------------------
/** Les cartes de la section ✅. Le statut vient de la CLASSE de la premiere
 *  pastille du `.uk-kopf`. Le `verlauf` est le SECOND bloc `.uk-fakten` de
 *  la carte — celui dont les `span` portent la classe `fns` — et il n est
 *  rendu qu a partir du DEUXIEME pas : son apparition est donc la preuve
 *  qu une correction a ete enregistree. */
const entscheidungenLesen = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ohne = (s) => nu(s).replace(/️/g, "");
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === "✅");
  if (!s) return null;
  const titel = nu((s.querySelector(".sec-t") || {}).innerText);
  const m = /\((\d+)\)\s*$/.exec(titel);
  return {
    titel,
    zahl: m ? Number(m[1]) : null,
    leer: !!s.querySelector(".sec-b > .empty"),
    neuFormOffen: !!s.querySelector(".sec-b > .fgrid"),
    karten: [...s.querySelectorAll(".uk-karte")].map((k, i) => {
      const chips = [...k.querySelectorAll(".uk-kopf .wchip")];
      const bloecke = [...k.querySelectorAll(".uk-fakten")];
      const verlaufBlock = bloecke.find((b) => b.querySelector(":scope > span.fns"));
      const faktenBlock = bloecke.find((b) => b !== verlaufBlock);
      const st = chips[0] ? String(chips[0].className) : "";
      return {
        i,
        massnahme: nu((k.querySelector(".uk-name") || {}).innerText),
        statusFarbe: /\bgreen\b/.test(st) ? "green" : /\bred\b/.test(st) ? "red" : /\bblue\b/.test(st) ? "blue" : null,
        statusWort: chips[0] ? nu(chips[0].innerText) : null,
        chips: chips.map((c) => ({ text: nu(c.innerText), klassen: String(c.className) })),
        fakten: faktenBlock ? [...faktenBlock.querySelectorAll("span")].map((x) => nu(x.innerText)) : [],
        verlauf: verlaufBlock ? [...verlaufBlock.querySelectorAll("span")].map((x) => nu(x.innerText)) : [],
        // LE DROIT SE LIT DANS UNE STRUCTURE, PAS DANS UN BOUTON. Le div
        // `.uk-akt` d une carte est rendu par le seul test du droit — grep
        // `darfEntscheiden && <div className="uk-akt` dans modules/statistik/
        // components/WirtschaftCockpit.jsx : il existe des que le domaine est
        // accorde, QUEL QUE SOIT le statut de la carte. Les boutons qu il
        // contient, eux, sont bornes au statut : les lire seuls laisserait le
        // droit « indecis » sur une carte dont aucun bouton ne correspond au
        // sien. Cette lecture est bornee a `.uk-karte` : l autre `.uk-akt` du
        // fichier vit dans la Simulation, hors des cartes.
        aktBlock: !!k.querySelector(".uk-akt"),
        knoepfe: [...k.querySelectorAll(".uk-akt button")].map((b) => ({ text: nu(b.innerText), klassen: String(b.className), aus: !!b.disabled })),
        // L indice « Nur Geschäftsführung … » (grep `!darfEntscheiden &&`) est
        // le seul `.hint` d une carte : il n est rendu que si le droit manque.
        hinweis: nu((k.querySelector(".hint") || {}).innerText) || null,
        korrFormOffen: !!k.querySelector(".fgrid"),
        ganz: nu(k.innerText).slice(0, 600),
      };
    }),
  };
});

/** Ouvre le formulaire « + Entscheidung vorschlagen » : l unique bouton de
 *  l en-tete de la section ✅ (grep `Entscheidung vorschlagen` dans modules/
 *  statistik/components/WirtschaftCockpit.jsx : il est dans le `.sec-h`),
 *  hors du bloc des droits — l ecran laisse cliquer meme sans le domaine. */
const vorschlagFormOeffnen = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ohne = (s) => nu(s).replace(/️/g, "");
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === "✅");
  if (!s) return { ok: false, grund: "la section ✅ ENTSCHEIDUNGSCENTER n est pas rendue (aucune ligne depliee ?)" };
  if (s.querySelector(".sec-b > .fgrid")) return { ok: true, schon: true };
  const b = s.querySelector(".sec-h button");
  if (!b) return { ok: false, grund: "le bouton « + Entscheidung vorschlagen » est absent de l en-tete de la section ✅" };
  if (b.disabled) return { ok: false, grund: "le bouton « + Entscheidung vorschlagen » est ferme" };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, libelle: nu(b.innerText) };
});

/** Remplit le formulaire de proposition. Les champs sont vises par leur
 *  POSITION dans le `.fgrid` pose en fils direct du `.sec-b` (l.798-841) :
 *  textes [0] Problem · [1] Maßnahme · [2] Verantwortlich, nombres [0]
 *  Ersparnis-Potenzial · [1] Mehrerlös-Potenzial · [2] Aktuelle Kosten,
 *  listes [0] Bereich · [1] Vertrauen, et la date de la Frist. */
const vorschlagFuellen = async (page, d) => {
  const r = await vorschlagFuellenRoh(page, d);
  if (!r.hauswahl) return r;
  if (d.bereich != null) { r.getan.bereich = await st2Liste(page, "st2-vorschlag", 0, String(d.bereich)); await warten(250); }
  if (d.vertrauen != null) { r.getan.vertrauen = ST2_VERTRAUEN.includes(d.vertrauen) && await st2Liste(page, "st2-vorschlag", 1, ST2_VERTRAUEN.indexOf(d.vertrauen)); await warten(250); }
  r.bereiche = await st2Optionen(page, "st2-vorschlag", 0);
  const fehlt = Object.entries(r.getan).filter(([, x]) => !x).map(([k]) => k);
  return { ...r, ok: !fehlt.length, fehlt };
};
const vorschlagFuellenRoh = (page, d) => page.evaluate((v) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ohne = (s) => nu(s).replace(/️/g, "");
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === "✅");
  const f = s && s.querySelector(".sec-b > .fgrid");
  if (!f) return { ok: false, grund: "le formulaire de proposition n est pas ouvert (.fgrid absent du corps de la section ✅)" };
  document.querySelectorAll("[data-be-ziel=\"st2-vorschlag\"]").forEach((x) => x.removeAttribute("data-be-ziel"));
  f.setAttribute("data-be-ziel", "st2-vorschlag");
  // Poser une valeur ne prouve PAS qu elle est entree. Un `input[type=date]`
  // rejette en silence une date qui n existe pas (« 2026-09-31 ») et garde
  // une chaine vide ; un `select` ignore une option absente. On relit donc le
  // champ tout de suite. Cette relecture ne prouve rien sur l ACCEPTATION par
  // React ou par la porte — elle ne leve que le refus du NAVIGATEUR, qui est
  // justement celui qui passait inapercu.
  const setzen = (el, wert) => {
    if (!el) return false;
    el.scrollIntoView({ block: "center", behavior: "instant" });
    // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
    // HTMLInputElement y poserait une propriete "value" que personne ne lit,
    // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
    // avec le motif et le bon outil (_hauswahl.mjs).
    if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
      throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
        + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
        + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
    }
    const proto = el.tagName === "SELECT" ? window.HTMLSelectElement.prototype : window.HTMLInputElement.prototype;
    if (el.tagName === "SELECT" && ![...el.options].some((x) => x.value === String(wert))) return false;
    el.focus();
    Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return el.value === String(wert);
  };
  const texte = [...f.querySelectorAll("input")].filter((i) => !i.type || i.type === "text");
  const zahlen = [...f.querySelectorAll("input[type=number]")];
  const listen = [...f.querySelectorAll("select")];
  const hauswahl = !listen.length && !!f.querySelector(".jw-knopf");
  const datum = f.querySelector("input[type=date]");
  const getan = {
    problem: setzen(texte[0], v.problem),
    massnahme: setzen(texte[1], v.massnahme),
    verantwortlich: setzen(texte[2], v.verantwortlich),
    potenzialKosten: setzen(zahlen[0], v.potenzialKosten),
    frist: v.frist == null ? true : setzen(datum, v.frist),
  };
  if (!hauswahl) { getan.bereich = setzen(listen[0], v.bereich); getan.vertrauen = setzen(listen[1], v.vertrauen); }
  const fehlt = Object.entries(getan).filter(([, x]) => !x).map(([k]) => k);
  return { ok: !fehlt.length, getan, fehlt, hauswahl,
    // Ce que les champs PORTENT vraiment apres la saisie : c est cela que le
    // rapport imprimera, jamais la valeur qu on a voulu poser.
    gelesen: { massnahme: texte[1] ? texte[1].value : null, frist: datum ? datum.value : null },
    felder: { texte: texte.length, zahlen: zahlen.length, listen: listen.length, datum: !!datum },
    bereiche: listen[0] ? [...listen[0].options].map((x) => x.value) : [] };
}, d);

/** Le bouton d action du formulaire de proposition : `.btn-prim` du
 *  `.fakt` — une classe, pas le mot « Vorschlagen ». */
const vorschlagAbsenden = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ohne = (s) => nu(s).replace(/️/g, "");
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === "✅");
  const f = s && s.querySelector(".sec-b > .fgrid");
  const b = f && f.querySelector(".fakt button.btn-prim");
  if (!b) return { ok: false, grund: "le bouton d envoi du formulaire de proposition est absent" };
  if (b.disabled) return { ok: false, grund: "le bouton d envoi du formulaire de proposition est ferme" };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, libelle: nu(b.innerText) };
});

// ------------------------------------------------------------
//  LES WIRTSCHAFTS-REGELN (§H/§B.9)
// ------------------------------------------------------------
/** L etat de la section ⚙ : les quatre reglages en clair quand le panneau
 *  est au repos, les cinq champs quand le formulaire est ouvert. Les deux
 *  boutons se reconnaissent a leur SIGNE (« ✏ » / « ↺ »). */
const regelnLesen = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ohne = (s) => nu(s).replace(/️/g, "");
  const pz = (t) => {
    const m = nu(t).replace(/[  ]/g, " ").match(/(-?\d+(?:[.,]\d+)?)\s*%/);
    return m ? Number(m[1].replace(",", ".")) : null;
  };
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === "⚙");
  if (!s) return null;
  const fakten = s.querySelector(".uk-fakten");
  const form = s.querySelector(".fgrid");
  const spans = fakten ? [...fakten.querySelectorAll(":scope > span")] : [];
  const knoepfe = fakten ? [...fakten.querySelectorAll("button")] : [];
  return {
    formOffen: !!form,
    fakten: spans.map((x) => nu(x.innerText)),
    margeGruen: spans[0] ? pz(spans[0].innerText) : null,
    margeOrange: spans[1] ? pz(spans[1].innerText) : null,
    qualitaetMin: spans[2] ? pz(spans[2].innerText) : null,
    verwaltung: spans[3] ? nu(spans[3].innerText) : null,
    aendernKnopf: knoepfe.some((b) => nu(b.innerText).startsWith("✏")),
    resetKnopf: knoepfe.some((b) => nu(b.innerText).startsWith("↺")),
    knoepfe: knoepfe.map((b) => ({ text: nu(b.innerText), aus: !!b.disabled })),
    kein_recht: spans.some((x) => x.classList.contains("fns")) ? nu((fakten.querySelector("span.fns") || {}).innerText) : null,
    formWerte: form ? {
      zahlen: [...form.querySelectorAll("input")].map((i) => i.value),
      methode: (form.querySelector("select") || {}).value || null,
      // 09.10.2026 : sous la JosanWahl, le libelle du bouton ; la valeur se
      // retrouve par son rang (voir `methodeVonText`). Le formulaire recoit
      // son repere pour que la feuille se lise.
      methodeText: (() => {
        if (form.querySelector("select")) return null;
        const k = form.querySelector(".jw-knopf .jw-wert");
        if (!k) return null;
        document.querySelectorAll("[data-be-ziel=\"st2-regel\"]").forEach((x) => x.removeAttribute("data-be-ziel"));
        form.setAttribute("data-be-ziel", "st2-regel");
        return nu(k.textContent);
      })(),
    } : null,
  };
});
/** La Verwaltungs-Methode d un libelle de la feuille : son rang dans
 *  ST2_METHODE (WirtschaftCockpit.jsx l.449 a l.452). */
async function methodeVonText(page, text) {
  const libelle = await st2Optionen(page, "st2-regel", 0);
  const i = libelle.indexOf(String(text || "").replace(/\s+/g, " ").trim());
  return i >= 0 && libelle.length === ST2_METHODE.length ? ST2_METHODE[i] : null;
}

/** Clique un des deux boutons de la section ⚙, par son SIGNE. */
const regelKnopf = (page, zeichen) => page.evaluate((z) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ohne = (s) => nu(s).replace(/️/g, "");
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === "⚙");
  if (!s) return { ok: false, grund: "la section ⚙ WIRTSCHAFTS-REGELN n est pas rendue" };
  const fakten = s.querySelector(".uk-fakten");
  if (!fakten) return { ok: false, grund: "le panneau des Regeln est deja en mode formulaire : ses boutons ne sont pas rendus" };
  const b = [...fakten.querySelectorAll("button")].find((x) => nu(x.innerText).startsWith(z));
  if (!b) {
    return { ok: false,
      grund: `aucun bouton commencant par « ${z} » dans la section ⚙ : le domaine « kosten » est refuse a ce profil (grep \`darfRegeln = darfSchreiben\` dans modules/statistik/components/WirtschaftCockpit.jsx)`,
      gesehen: [...fakten.querySelectorAll("button")].map((x) => nu(x.innerText)),
      hinweis: nu((fakten.querySelector("span.fns") || {}).innerText) || null };
  }
  if (b.disabled) return { ok: false, grund: `le bouton « ${nu(b.innerText)} » est ferme` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, libelle: nu(b.innerText) };
}, zeichen);

/** Pose les valeurs du formulaire des Regeln. Ordre du JSX (l.468-489) :
 *  inputs [0] Grün · [1] Orange · [2] Qualität · [3] Verwaltungs-Wert,
 *  select [0] Verwaltungs-Methode. Un champ laisse a `null` n est pas
 *  touche : on ne reecrit jamais un reglage qu on n a pas decide de changer. */
const regelFormFuellen = async (page, w) => {
  const r = await regelFormFuellenRoh(page, w);
  if (!r.hauswahl || w.verwaltungMethode == null) return r;
  const i = ST2_METHODE.indexOf(w.verwaltungMethode);
  r.getan.verwaltungMethode = i >= 0 && await st2Liste(page, "st2-regel", 0, i);
  const fehlt = Object.entries(r.getan).filter(([, x]) => !x).map(([k]) => k);
  return { ...r, ok: !fehlt.length, fehlt };
};
const regelFormFuellenRoh = (page, w) => page.evaluate((v) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ohne = (s) => nu(s).replace(/️/g, "");
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === "⚙");
  const f = s && s.querySelector(".fgrid");
  if (!f) return { ok: false, grund: "le formulaire des Regeln n est pas ouvert" };
  // Meme regle qu au formulaire de proposition : on relit le champ apres
  // l avoir pose, pour qu une valeur refusee par le navigateur soit un manque
  // visible et non un vert.
  const setzen = (el, wert) => {
    if (!el) return false;
    el.scrollIntoView({ block: "center", behavior: "instant" });
    // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
    // HTMLInputElement y poserait une propriete "value" que personne ne lit,
    // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
    // avec le motif et le bon outil (_hauswahl.mjs).
    if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
      throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
        + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
        + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
    }
    const proto = el.tagName === "SELECT" ? window.HTMLSelectElement.prototype : window.HTMLInputElement.prototype;
    if (el.tagName === "SELECT" && ![...el.options].some((x) => x.value === String(wert))) return false;
    el.focus();
    Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return el.value === String(wert);
  };
  const inp = [...f.querySelectorAll("input")];
  const sel = f.querySelector("select");
  const hauswahl = !sel && !!f.querySelector(".jw-knopf");
  if (hauswahl) {
    document.querySelectorAll("[data-be-ziel=\"st2-regel\"]").forEach((x) => x.removeAttribute("data-be-ziel"));
    f.setAttribute("data-be-ziel", "st2-regel");
  }
  const getan = {};
  if (v.margeGruen != null) getan.margeGruen = setzen(inp[0], v.margeGruen);
  if (v.margeOrange != null) getan.margeOrange = setzen(inp[1], v.margeOrange);
  if (v.qualitaetMin != null) getan.qualitaetMin = setzen(inp[2], v.qualitaetMin);
  if (v.verwaltungWert != null) getan.verwaltungWert = setzen(inp[3], v.verwaltungWert);
  if (!hauswahl && v.verwaltungMethode != null) getan.verwaltungMethode = setzen(sel, v.verwaltungMethode);
  const fehlt = Object.entries(getan).filter(([, x]) => !x).map(([k]) => k);
  return { ok: !fehlt.length, getan, fehlt, hauswahl, felder: { inputs: inp.length, select: !!sel || hauswahl } };
}, w);

/** Enregistre le formulaire des Regeln (`.fakt .btn-prim`). */
const regelFormSpeichern = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ohne = (s) => nu(s).replace(/️/g, "");
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === "⚙");
  const f = s && s.querySelector(".fgrid");
  const b = f && f.querySelector(".fakt button.btn-prim");
  if (!b) return { ok: false, grund: "le bouton « Speichern » du formulaire des Regeln est absent" };
  if (b.disabled) return { ok: false, grund: "le bouton « Speichern » du formulaire des Regeln est ferme" };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, libelle: nu(b.innerText) };
});

/** Pose UN reglage par le formulaire, et ATTEND que le panneau au repos le
 *  redise. Rend { ok, vorher, nachher, grund }. */
async function regelSetzen(page, patch, { sekunden = 45 } = {}) {
  const vorher = await regelnLesen(page);
  if (!vorher) return { ok: false, grund: "la section ⚙ WIRTSCHAFTS-REGELN n est pas rendue sur l ecran Rentabilität" };
  if (!vorher.formOffen) {
    const auf = await regelKnopf(page, "✏");
    if (!auf.ok) return { ok: false, vorher, grund: auf.grund, gesehen: auf.gesehen, hinweis: auf.hinweis };
    const da = await warteBis(() => regelnLesen(page), (x) => x && x.formOffen, { sekunden: 12, pas: 300 });
    if (!da.ok) return { ok: false, vorher, grund: "le formulaire des Regeln ne s est pas ouvert apres le clic sur « ✏ »" };
  }
  const gefuellt = await regelFormFuellen(page, patch);
  if (!gefuellt.ok) return { ok: false, vorher, grund: `le formulaire des Regeln ne prend pas ses champs (${gefuellt.fehlt.join(", ")})`, lu: gefuellt };
  await warten(250);
  const klick = await regelFormSpeichern(page);
  if (!klick.ok) return { ok: false, vorher, grund: klick.grund };
  const zu = await warteBis(() => regelnLesen(page), (x) => x && !x.formOffen, { sekunden, pas: 500 });
  const toast = await toastsWort(page);
  if (!zu.ok) {
    return { ok: false, vorher, nachher: zu.letzte, toasts: toast,
      grund: `le formulaire des Regeln est reste ouvert ${sekunden} s apres « Speichern » : la porte a refuse`
        + (toast ? ` ; l ecran dit : « ${toast} »` : " ; aucun toast lisible") };
  }
  return { ok: true, vorher, nachher: zu.letzte, toasts: toast };
}

/** Ferme le formulaire des Regeln sans rien enregistrer (`.fakt .btn-ghost`,
 *  WirtschaftCockpit l.446). Il faut le refermer pour que le panneau au repos
 *  — et ses deux boutons — reviennent a l ecran. */
const regelFormAbbrechen = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ohne = (s) => nu(s).replace(/️/g, "");
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === "⚙");
  const f = s && s.querySelector(".fgrid");
  if (!f) return { ok: true, schon: true };
  const b = f.querySelector(".fakt button.btn-ghost");
  if (!b) return { ok: false, grund: "le « Abbrechen » du formulaire des Regeln est absent" };
  b.click();
  return { ok: true, schon: false };
}).catch(() => ({ ok: false, grund: "le formulaire des Regeln n a pas pu etre referme" }));

/** LE PANNEAU AU REPOS ARRONDIT ; LE FORMULAIRE, NON.
 *
 *  « Grün ab Marge » et « Orange ab Marge » passent par `prozent()`
 *  (lib/format.js l.170-174), qui tranche a UNE decimale : un seuil stocke a
 *  12,25 % s affiche « 12,3 % ». Reposer ce qu on a lu au panneau, c est
 *  deplacer le reglage partage de cinq centiemes a chaque lauf, et le
 *  controle ne peut pas le voir puisqu il compare un affichage a un
 *  affichage. Le formulaire, lui, est initialise par `setRegelForm({
 *  ...regeln })` (l.424) et ses `input[type=number]` portent la valeur
 *  STOCKEE, non arrondie (l.470-489).
 *
 *  Cette fonction ouvre donc « ✏ Regeln ändern », PHOTOGRAPHIE les cinq
 *  reglages tels qu ils sont ranges, et referme sans enregistrer. C est la
 *  seule lecture exacte que l ecran permette, et c est elle qui sert de
 *  reference a toute remise en etat. Le sixieme champ du standard,
 *  `prognoseHorizontTage`, n a aucun champ et n est lu nulle part dans le
 *  code : il n entre dans aucune photographie, et l ancre du retour le dit. */
async function regelnFotografieren(page, { sekunden = 15 } = {}) {
  const r = await regelnLesen(page);
  if (!r) return { ok: false, grund: "la section ⚙ WIRTSCHAFTS-REGELN n est pas rendue" };
  if (!r.formOffen) {
    const auf = await regelKnopf(page, "✏");
    if (!auf.ok) return { ok: false, panel: r, grund: auf.grund, gesehen: auf.gesehen, hinweis: auf.hinweis };
    const da = await warteBis(() => regelnLesen(page), (x) => x && x.formOffen, { sekunden, pas: 300 });
    if (!da.ok) return { ok: false, panel: r, grund: "le formulaire des Regeln ne s est pas ouvert apres le clic sur « ✏ » : les valeurs exactes ne sont pas lisibles" };
  }
  const mit = await regelnLesen(page);
  const w = (mit && mit.formWerte) || null;
  if (w && !w.methode && w.methodeText) w.methode = await methodeVonText(page, w.methodeText);
  // 23.09 — LE DRAPEAU DIT L ECRAN, PLUS LE CLIC. Il valait `!!zu.ok`, c est
  // a dire « le clic sur Abbrechen est parti » : un clic peut partir sans que
  // le formulaire se referme. On MESURE donc l etat du formulaire, et on
  // retente une fois avant de conclure. Ce drapeau n est pas decoratif : les
  // deux `zurueckgeben` de ce lot l OPPOSENT, parce qu un formulaire laisse
  // en mode saisie sur un reglage PARTAGE est un etat que la recette a pose
  // et n a pas su defaire.
  let zu = await regelFormAbbrechen(page);
  let dicht = await warteBis(() => regelnLesen(page), (x) => x && !x.formOffen, { sekunden: 12, pas: 300 });
  if (!dicht.ok) {
    zu = await regelFormAbbrechen(page);
    dicht = await warteBis(() => regelnLesen(page), (x) => x && !x.formOffen, { sekunden: 8, pas: 300 });
  }
  if (!w || !Array.isArray(w.zahlen) || w.zahlen.length < 4) {
    return { ok: false, panel: r, formWerte: w,
      grund: `le formulaire des Regeln ne rend pas ses cinq champs (${w ? w.zahlen.length : 0} nombre(s) lus) : les valeurs exactes ne sont pas photographiables` };
  }
  const z = w.zahlen.map((x) => (String(x).trim() === "" ? null : Number(x)));
  const werte = {
    margeGruen: z[0], margeOrange: z[1], qualitaetMin: z[2], verwaltungWert: z[3],
    verwaltungMethode: w.methode,
  };
  const fehlt = Object.entries(werte)
    .filter(([k, v]) => (k === "verwaltungMethode" ? !v : !(typeof v === "number" && Number.isFinite(v))))
    .map(([k]) => k);
  if (fehlt.length) {
    return { ok: false, panel: r, werte,
      grund: `le formulaire des Regeln rend des valeurs illisibles (${fehlt.join(", ")}) : un reglage qu on ne sait pas relire exactement ne se touche pas` };
  }
  return { ok: true, werte, panel: r,
    formular_geschlossen: !!dicht.ok,
    abbrechen_gesagt: !!zu.ok,
    abbrechen_grund: zu.ok ? null : (zu.grund || null),
    // Le panneau et le formulaire doivent dire la meme chose a l arrondi
    // pres. Un ecart PLUS GRAND que la demi-decimale de `prozent()` serait la
    // preuve que l un des deux ment, et se rapporte.
    panel_rundet: !gleich(r.margeGruen, werte.margeGruen, 0.0001) || !gleich(r.margeOrange, werte.margeOrange, 0.0001) };
}

/** Les CINQ reglages sont-ils au standard de la maison ?
 *
 *  Trois ne suffisent pas. `zuruecksetzen` EFFACE la clef entiere : la
 *  Verwaltungs-Methode et son montant partent avec les marges. Une maison qui
 *  a regle « 2 % vom Erlös » en laissant 12/5/70 n est pas au standard, et la
 *  lire comme telle conduit a effacer sa regle en croyant ne rien toucher —
 *  la Pauschale disparait alors de CHAQUE Baustelle et la rentabilite change
 *  partout. La comparaison se fait sur les valeurs PHOTOGRAPHIEES dans le
 *  formulaire, jamais sur le panneau au repos, dont le libelle de
 *  Verwaltungskosten est traduit et dont les marges sont arrondies. */
const amStandard = (w, std) => !!w
  && gleich(w.margeGruen, std.margeGruen)
  && gleich(w.margeOrange, std.margeOrange)
  && gleich(w.qualitaetMin, std.qualitaetMin)
  && w.verwaltungMethode === std.verwaltungMethode
  && gleich(w.verwaltungWert, std.verwaltungWert);

/** Les trois seuils que le PANNEAU au repos rend en chiffres. Il ne sert qu a
 *  ATTENDRE un changement d ecran — jamais a conclure que le reglage est au
 *  standard : la Verwaltungs-Methode n y est qu un libelle traduit et les
 *  marges y sont arrondies. Le verdict, lui, se prend sur une photographie. */
const panelDreiAmStandard = (r, std) => !!r
  && gleich(r.margeGruen, std.margeGruen, 0.051)
  && gleich(r.margeOrange, std.margeOrange, 0.051)
  && gleich(r.qualitaetMin, std.qualitaetMin, 0.051);

// ------------------------------------------------------------
//  LA SIMULATION (§L)
// ------------------------------------------------------------
/** Ce que la section 🧪 rend. `vorher`/`nachher` sont les deux montants du
 *  premier `.uk-fakten`, lus PAR POSITION : leurs etiquettes se traduisent,
 *  l ordre des `span` du JSX (l.860-864) non. */
const simLesen = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ohne = (s) => nu(s).replace(/️/g, "");
  const betrag = (t) => {
    const m = nu(t).replace(/[−–]/g, "-").match(/(-?\d[\d.]*,\d{2})/);
    if (!m) return null;
    const v = Number(m[1].replace(/\./g, "").replace(",", "."));
    return Number.isFinite(v) ? v : null;
  };
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === "🧪");
  if (!s) return null;
  const bloecke = [...s.querySelectorAll(".uk-fakten")];
  const kopf = bloecke[0] ? [...bloecke[0].querySelectorAll("span")] : [];
  const chip = bloecke[0] ? bloecke[0].querySelector(".wchip") : null;
  const akt = s.querySelector(".uk-akt");
  return {
    titel: nu((s.querySelector(".sec-t") || {}).innerText),
    simOffen: bloecke.length > 0,
    hinweis: nu((s.querySelector(".hint") || {}).innerText) || null,
    vorher: kopf[0] ? betrag(kopf[0].innerText) : null,
    nachher: kopf[1] ? betrag(kopf[1].innerText) : null,
    vorherText: kopf[0] ? nu(kopf[0].innerText) : null,
    nachherText: kopf[1] ? nu(kopf[1].innerText) : null,
    statusFarbe: chip ? (/\bred\b/.test(chip.className) ? "rot" : /\bamber\b/.test(chip.className) ? "orange"
      : /\bgreen\b/.test(chip.className) ? "gruen" : /\bslate\b/.test(chip.className) ? "unvollstaendig" : null) : null,
    statusWort: chip ? nu(chip.innerText) : null,
    schritte: [...s.querySelectorAll(".sec-b > .drow")].map((d) => nu(d.innerText)),
    module: bloecke[1] ? nu(bloecke[1].innerText) : null,
    knoepfe: akt ? [...akt.querySelectorAll("button:not(.jw-knopf)")].map((b) => ({ text: nu(b.innerText), aus: !!b.disabled })) : [],
    felder: akt ? {
      texte: [...akt.querySelectorAll("input")].filter((i) => !i.type || i.type === "text").length,
      zahlen: [...akt.querySelectorAll("input[type=number]")].length,
      listen: [...akt.querySelectorAll("select, .jw-knopf")].length,
    } : null,
  };
});

/** Remplit la barre de saisie de la simulation et ajoute la mesure.
 *  Les champs : input texte [0] Maßnahme, input number [0] Betrag,
 *  select [0] Ersparnis/Mehrerlös, select [1] Bereich ; les boutons du
 *  `.uk-akt` dans l ordre du JSX : [0] « + hinzufügen », [1]
 *  « zurücksetzen » (rendu seulement quand une mesure existe). */
// 09.10.2026 : les deux listes de la barre sont des JosanWahl
// (WirtschaftCockpit.jsx l.860 et l.865) ; et leurs boutons `.jw-knopf`
// passaient AVANT « + hinzufügen » dans `akt.querySelectorAll("button")`,
// si bien que `simKnopf(0)` ouvrait la liste de l Art au lieu d ajouter. Les
// deux lectures excluent desormais `.jw-knopf`.
const simFuellen = async (page, d) => {
  const r = await simFuellenRoh(page, d);
  if (!r.hauswahl) return r;
  if (d.art != null) { r.getan.art = ST2_SIM_ART.includes(d.art) && await st2Liste(page, "st2-sim", 0, ST2_SIM_ART.indexOf(d.art)); await warten(250); }
  if (d.bereich != null) { r.getan.bereich = await st2Liste(page, "st2-sim", 1, String(d.bereich)); await warten(250); }
  const fehlt = Object.entries(r.getan).filter(([, x]) => !x).map(([k]) => k);
  return { ...r, ok: !fehlt.length, fehlt };
};
const simFuellenRoh = (page, d) => page.evaluate((v) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ohne = (s) => nu(s).replace(/️/g, "");
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === "🧪");
  const akt = s && s.querySelector(".uk-akt");
  if (!akt) return { ok: false, grund: "la barre de saisie de la simulation (.uk-akt) n est pas rendue" };
  document.querySelectorAll("[data-be-ziel=\"st2-sim\"]").forEach((x) => x.removeAttribute("data-be-ziel"));
  akt.setAttribute("data-be-ziel", "st2-sim");
  const setzen = (el, wert) => {
    if (!el) return false;
    el.scrollIntoView({ block: "center", behavior: "instant" });
    // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
    // HTMLInputElement y poserait une propriete "value" que personne ne lit,
    // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
    // avec le motif et le bon outil (_hauswahl.mjs).
    if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
      throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
        + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
        + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
    }
    const proto = el.tagName === "SELECT" ? window.HTMLSelectElement.prototype : window.HTMLInputElement.prototype;
    if (el.tagName === "SELECT" && ![...el.options].some((x) => x.value === String(wert))) return false;
    el.focus();
    Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  };
  const texte = [...akt.querySelectorAll("input")].filter((i) => !i.type || i.type === "text");
  const zahlen = [...akt.querySelectorAll("input[type=number]")];
  const listen = [...akt.querySelectorAll("select")];
  const hauswahl = !listen.length && !!akt.querySelector(".jw-knopf");
  const getan = {
    label: setzen(texte[0], v.label),
    betrag: setzen(zahlen[0], v.betrag),
  };
  if (!hauswahl) { getan.art = setzen(listen[0], v.art); getan.bereich = setzen(listen[1], v.bereich); }
  const fehlt = Object.entries(getan).filter(([, x]) => !x).map(([k]) => k);
  return { ok: !fehlt.length, getan, fehlt, hauswahl,
    felder: { texte: texte.length, zahlen: zahlen.length, listen: listen.length } };
}, d);

/** Clique le n-ieme bouton de la barre de la simulation. */
const simKnopf = (page, nth) => page.evaluate((n) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ohne = (s) => nu(s).replace(/️/g, "");
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === "🧪");
  const akt = s && s.querySelector(".uk-akt");
  const b = akt && [...akt.querySelectorAll("button:not(.jw-knopf)")][n];
  if (!b) return { ok: false, grund: `le bouton n° ${n} de la barre de la simulation est absent` };
  if (b.disabled) return { ok: false, grund: `le bouton n° ${n} de la barre de la simulation est ferme` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, libelle: nu(b.innerText) };
}, nth);

// ------------------------------------------------------------
//  LE TABLEAU DE RENTABILITE (📈) ET LA DEFIZIT-ANALYSE (🔎)
// ------------------------------------------------------------
/** Les lignes du 📈 RENTABILITÄT JE BAUSTELLE. Une ligne deficitaire porte
 *  la classe `st-neg` (l.1160) : c est ELLE qui decide du libelle du bouton
 *  (« Analysieren » si `r.defizit`, sinon « Details ») et c est elle, aussi,
 *  qui designe le defaut de l ecran Defizit-Analyse. */
const rentabLesen = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ohne = (s) => nu(s).replace(/️/g, "");
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === "📈");
  if (!s) return null;
  const tabelle = s.querySelector("table.tbl.st-rent");
  if (!tabelle) return { titel: nu((s.querySelector(".sec-t") || {}).innerText), leer: true, zeilen: [] };
  return {
    titel: nu((s.querySelector(".sec-t") || {}).innerText),
    leer: false,
    zeilen: [...tabelle.querySelectorAll("tbody tr")].map((tr, i) => {
      const td = [...tr.querySelectorAll("td")];
      const b = tr.querySelector("td:last-child button");
      return {
        i,
        baustelle: nu(td[0] && td[0].innerText),
        kunde: nu(td[1] && td[1].innerText),
        gewinn: nu(td[9] && td[9].innerText),
        marge: nu(td[10] && td[10].innerText),
        defizit: tr.classList.contains("st-neg"),
        knopf: b ? nu(b.innerText) : null,
        knopfAus: b ? !!b.disabled : null,
      };
    }),
  };
});

/** Clique le bouton de bout de ligne du 📈 pour la Baustelle `name`. On vise
 *  le `button` lui-meme — la FEUILLE — et jamais la cellule qui l entoure. */
const rentabAnalyse = (page, name) => page.evaluate((n) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ohne = (s) => nu(s).replace(/️/g, "");
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === "📈");
  const t = s && s.querySelector("table.tbl.st-rent");
  const tr = t && [...t.querySelectorAll("tbody tr")]
    .find((x) => nu((x.querySelector("td") || {}).innerText) === n);
  if (!tr) return { ok: false, grund: `aucune ligne « ${n} » dans le tableau 📈 RENTABILITÄT` };
  const b = tr.querySelector("td:last-child button");
  if (!b) return { ok: false, grund: `la ligne « ${n} » ne porte aucun bouton de bout de ligne` };
  if (b.disabled) return { ok: false, grund: `le bouton de la ligne « ${n} » est ferme` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  const r = b.getBoundingClientRect();
  b.click();
  return { ok: true, libelle: nu(b.innerText),
    rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } };
}, name);

/** L ecran Defizit-Analyse : la Baustelle CHOISIE se lit dans la `value` du
 *  selecteur de la section 🔎. Cette valeur n est pas ecrite par la recette :
 *  elle est derivee par `DefizitTab` de la clef de session que le bouton
 *  « Analysieren » vient de poser — c est donc une vraie preuve. */
const defizitLesen = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ohne = (s) => nu(s).replace(/️/g, "");
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === "🔎");
  if (!s) return null;
  const sel = s.querySelector("select.inp");
  // 09.10.2026, audit lot 1 : le selecteur est une JosanWahl
  // (StatistikBereich.jsx l.1713) ; sa valeur (la Baustelle nue) n est plus
  // dans le DOM. Le bouton montre « <▼|◻|▲> <Baustelle> (<eur>) » (l.1718) :
  // le signe de tete et la DERNIERE parenthese retires, reste la valeur.
  const jw = sel ? null : s.querySelector(".jw-knopf .jw-wert");
  const jwText = jw ? nu(jw.textContent) : null;
  return {
    titel: nu((s.querySelector(".sec-t") || {}).innerText),
    auswahl: sel ? sel.value : (jwText ? jwText.replace(/^[▼◻▲]\s*/u, "").replace(/\s*\([^()]*\)$/, "").trim() : null),
    optionen: sel ? [...sel.options].map((x) => x.value) : [],
    verdikt: nu((s.querySelector(".st-verdict") || {}).innerText) || null,
    text: nu(s.innerText).slice(0, 700),
  };
});

// ------------------------------------------------------------
//  LE KOSTENMODELL (➕ / 📋)
// ------------------------------------------------------------
/** Les cartes de la section 📋 EIGENE KOSTEN. Le montant vit dans la
 *  pastille d en-tete, la date et la regle dans la ligne `.kf-item-z`, et
 *  les deux gestes se distinguent par leur CLASSE : `button.btn.sm` (sans
 *  `ghost`) = « ✏ Bearbeiten », `button.btn.ghost.sm` = « Löschen ». */
const eigeneLesen = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ohne = (s) => nu(s).replace(/️/g, "");
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === "📋");
  if (!s) return null;
  const titel = nu((s.querySelector(".sec-t") || {}).innerText);
  const m = /\((\d+)\)\s*$/.exec(titel);
  return {
    titel,
    zahl: m ? Number(m[1]) : null,
    leer: !!s.querySelector(".empty"),
    karten: [...s.querySelectorAll(".kf-liste .kf-item")].map((k, i) => {
      const chip = k.querySelector(".kf-item-h .kf-chip");
      const zeilen = [...k.querySelectorAll(".kf-item-z span")].map((x) => nu(x.innerText));
      return {
        i,
        titel: nu((k.querySelector(".kf-item-t") || {}).innerText),
        chip: nu(chip && chip.innerText),
        kategorie: zeilen[0] || null,
        datum: zeilen[1] || null,
        wirkung: zeilen[2] || null,
        rhythmus: zeilen[3] || null,
        knoepfe: [...k.querySelectorAll(".st-actions button")].map((b) => ({ text: nu(b.innerText), klassen: String(b.className) })),
        ganz: nu(k.innerText).slice(0, 400),
      };
    }),
  };
});

/** Le formulaire ➕ EIGENE KOSTEN ERFASSEN, tel qu il est. */
const formLesen = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const f = document.querySelector(".st-form");
  if (!f) return null;
  const texte = [...f.querySelectorAll("input")].filter((i) => !i.type || i.type === "text");
  const listen = [...f.querySelectorAll("select")];
  const okKnopf = f.querySelector("button.btn.ok");
  return {
    da: true,
    texte: texte.map((i) => i.value),
    listen: listen.map((i) => i.value),
    datum: (f.querySelector("input[type=date]") || {}).value || null,
    okKnopf: okKnopf ? nu(okKnopf.innerText) : null,
    // En mode CORRECTION l ecran ajoute un « Abbrechen » a cote du
    // « ✏ Korrektur speichern » (StatistikBereich.jsx l.1451) : sa presence
    // dit que le formulaire porte un `id`, donc qu il corrige au lieu de
    // creer. Ce bouton-la est `class="btn ghost"` SANS `sm` ; les `btn ghost
    // sm` du bloc « Aufteilung » (l.1412 et l.1415, le « ✕ » d une ligne et
    // le « + Baustelle ») vivent dans le MEME formulaire et feraient lire un
    // mode correction qui n existe pas.
    korrekturModus: !!f.querySelector("button.btn.ghost:not(.sm)"),
    hinweis: nu((f.querySelector(".hint") || {}).innerText) || null,
  };
});

/** LE FORMULAIRE DU HAUT EST PARTAGE, ET IL PEUT PORTER UN `id`.
 *
 *  `.st-form` sert a la fois a creer et a corriger : « ✏ Bearbeiten » y
 *  charge une position existante (StatistikBereich.jsx l.1266-1277) et seul un
 *  enregistrement REUSSI ou un clic « Abbrechen » remet `setForm(leer)`. Une
 *  ancre qui ouvre une position et n aboutit pas laisse donc l `id` en place,
 *  et la saisie suivante ECRASERAIT cette position au lieu d en creer une.
 *  Ce geste-ci rend le formulaire a l etat NEUF en cliquant son propre
 *  « Abbrechen » — il ne touche a rien d autre — et dit s il a eu a le faire. */
const formVerlassen = (page) => page.evaluate(() => {
  const f = document.querySelector(".st-form");
  if (!f) return { ok: false, grund: "le formulaire ➕ EIGENE KOSTEN ERFASSEN n est pas rendu (.st-form absent)" };
  const b = f.querySelector("button.btn.ghost:not(.sm)");
  if (!b) return { ok: true, schon: true };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, schon: false };
});

/** Pose la categorie d abord : avec « frei » l ecran ajoute un champ, et
 *  l ordre des inputs change. On laisse React repeindre avant le reste. */
// 09.10.2026, audit lot 1 : les listes de `.st-form` sont des JosanWahl
// (StatistikBereich.jsx l.1360 a l.1480) : meme conversion que
// be/statistiker-1. Kategorie par son rang dans EIGEN_KATEGORIEN
// (statistik/logic.js l.1520), Baustelle par son nom exact, Verteilung par
// le rang de sa Wirkung (KOSTEN_WIRKUNG, l.186) relue au pictogramme.
const ST2_EIGEN_KATEGORIEN = ["steuern", "psa_kleidung", "verpflegung", "ausbildung", "leasing", "material", "fremdleistung", "verwaltung", "frei"];
const ST2_WIRKUNG = ["pauschal_tage", "pauschal_umsatz", "pauschal_schichten", "pauschal_gleich", "direkt", "aufteilen", "nicht_umlegen"];
const ST2_WIRKUNG_REGEL = ["pro_kopf_tag", "umsatzanteil", "schichtenanteil", "gleichverteilung", "direkt", "aufteilen", "nicht_umlegen"];
const ST2_WIRKUNG_IC = ["⚖", "📊", "🔢", "🟰", "🎯", "✂", "∅"];
const stFormMarkieren = (page) => page.evaluate(() => {
  const f = document.querySelector(".st-form");
  if (!f || f.querySelector("select") || !f.querySelector(".jw-knopf")) return false;
  document.querySelectorAll("[data-be-ziel=\"st2-form\"]").forEach((x) => x.removeAttribute("data-be-ziel"));
  f.setAttribute("data-be-ziel", "st2-form");
  return true;
});
const formKategorie = async (page, kategorie) => {
  if (!(await stFormMarkieren(page))) return formKategorieNativ(page, kategorie);
  const i = ST2_EIGEN_KATEGORIEN.indexOf(kategorie);
  if (i < 0) return { ok: false, grund: `la categorie « ${kategorie} » n est pas dans EIGEN_KATEGORIEN` };
  return (await st2Liste(page, "st2-form", 0, i)) ? { ok: true, art: "hauswahl" }
    : { ok: false, grund: `la categorie « ${kategorie} » ne se pose pas dans la liste de la maison` };
};
const formKategorieNativ = (page, kategorie) => page.evaluate((kat) => {
  const f = document.querySelector(".st-form");
  if (!f) return { ok: false, grund: "le formulaire ➕ EIGENE KOSTEN ERFASSEN n est pas rendu (.st-form absent)" };
  const sel = f.querySelector("select");
  if (!sel) return { ok: false, grund: "aucun selecteur de categorie dans le formulaire" };
  if (![...sel.options].some((x) => x.value === kat)) {
    return { ok: false, grund: `la categorie « ${kat} » n est pas proposee (${[...sel.options].map((x) => x.value).join(", ")})` };
  }
  Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set.call(sel, kat);
  sel.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true };
}, kategorie);

/** Remplit le formulaire. Avec une categorie autre que « frei » :
 *  textes [0] Bezeichnung · [1] Betrag ; listes [0] Kategorie ·
 *  [1] Kostenart · [2] Baustelle · [3] Verteilung · [4] Rhythmus. */
const formFuellen = async (page, d) => {
  const r = await formFuellenRoh(page, d);
  if (!r.hauswahl || !(await stFormMarkieren(page))) return r;
  if (d.baustelle != null) { r.getan.baustelle = await st2Liste(page, "st2-form", 2, String(d.baustelle)); await warten(250); }
  if (d.verteilung != null) {
    const i = ST2_WIRKUNG_REGEL.indexOf(String(d.verteilung));
    let ok = false;
    if (i >= 0) {
      const w = await waehlen(page, null, { innerhalb: "[data-be-ziel=\"st2-form\"]", index: 3 }, i, { marke: "st2-form-verteilung" });
      ok = !!(w.ok && String(w.text || "").trim().startsWith(ST2_WIRKUNG_IC[i] + " "));
    }
    r.getan.verteilung = ok;
    await warten(250);
  }
  r.baustellen = (await st2Optionen(page, "st2-form", 2)).slice(0, 15);
  const fehlt = Object.entries(r.getan).filter(([, x]) => !x).map(([k]) => k);
  return { ...r, ok: !fehlt.length, fehlt };
};
const formFuellenRoh = (page, d) => page.evaluate((v) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const f = document.querySelector(".st-form");
  if (!f) return { ok: false, grund: "le formulaire ➕ EIGENE KOSTEN ERFASSEN n est pas rendu (.st-form absent)" };
  const setzen = (el, wert, wahl = false) => {
    if (!el) return false;
    el.scrollIntoView({ block: "center", behavior: "instant" });
    if (wahl) {
      const opt = [...el.options].find((x) => x.value === String(wert))
        || [...el.options].find((x) => nu(x.text) === String(wert));
      if (!opt) return false;
      Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set.call(el, opt.value);
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return el.value === opt.value;
    }
    el.focus();
    Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    // Un champ qui refuse (une date qui n existe pas, par exemple) garde une
    // valeur vide : sans cette relecture, le manque passerait pour un succes.
    return el.value === String(wert);
  };
  const texte = [...f.querySelectorAll("input")].filter((i) => !i.type || i.type === "text");
  const datum = f.querySelector("input[type=date]");
  const listen = [...f.querySelectorAll("select")];
  const hauswahl = !listen.length && !!f.querySelector(".jw-knopf");
  const getan = {};
  if (v.bezeichnung != null) getan.bezeichnung = setzen(texte[0], v.bezeichnung);
  if (v.betrag != null) getan.betrag = setzen(texte[1], v.betrag);
  if (v.datum != null) getan.datum = setzen(datum, v.datum);
  if (!hauswahl && v.baustelle != null) getan.baustelle = setzen(listen[2], v.baustelle, true);
  if (!hauswahl && v.verteilung != null) getan.verteilung = setzen(listen[3], v.verteilung, true);
  const fehlt = Object.entries(getan).filter(([, x]) => !x).map(([k]) => k);
  return { ok: !fehlt.length, getan, fehlt, hauswahl,
    baustellen: listen[2] ? [...listen[2].options].map((x) => x.value).slice(0, 15) : [],
    felder: { texte: texte.length, datum: !!datum, listen: listen.length } };
}, d);

/** Enregistre le formulaire (`button.btn.ok`). En mode correction, ce meme
 *  bouton porte « ✏ Korrektur speichern » et ouvre une `frage()`. */
const formSpeichern = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const f = document.querySelector(".st-form");
  if (!f) return { ok: false, grund: "le formulaire n est plus rendu" };
  const b = f.querySelector("button.btn.ok");
  if (!b) {
    return { ok: false,
      grund: "le bouton d enregistrement est absent du formulaire : le domaine « kosten » est refuse a ce profil",
      hinweis: nu((f.querySelector(".hint") || {}).innerText) || null };
  }
  if (b.disabled) return { ok: false, grund: "le bouton d enregistrement est ferme" };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, libelle: nu(b.innerText) };
});

/** Ouvre une carte de 📋 dans le formulaire du haut (« ✏ Bearbeiten »).
 *  On ne vise QUE les cartes dont le titre porte la marque du lot : une
 *  position du monde ne s ouvre jamais ici. */
const eigeneBearbeiten = (page, teil) => page.evaluate((t) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ohne = (s) => nu(s).replace(/️/g, "");
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === "📋");
  const k = s && [...s.querySelectorAll(".kf-liste .kf-item")]
    .find((x) => nu((x.querySelector(".kf-item-t") || {}).innerText).includes(t));
  if (!k) return { ok: false, grund: `aucune carte « ${t} » dans la section 📋 EIGENE KOSTEN` };
  const b = k.querySelector(".st-actions button.btn.sm:not(.ghost)");
  if (!b) {
    return { ok: false, grund: `le bouton « ✏ Bearbeiten » est absent de la carte « ${t} » : domaine « kosten » refuse a ce profil`,
      gesehen: [...k.querySelectorAll(".st-actions button")].map((x) => ({ text: nu(x.innerText), klassen: String(x.className) })) };
  }
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, libelle: nu(b.innerText) };
}, teil);

/** Les cartes de 📋 qui portent la marque du lot, dans l ordre de l ecran. */
const meineKarten = (liste, marke) => ((liste && liste.karten) || []).filter((k) => k.titel.includes(marke));

/** Le prochain numero d exemplaire pour une marque : un rejeu du meme jour
 *  ne se fait pas passer pour un geste neuf, et ne reecrit rien non plus. */
function naechsteNummer(titel, marke) {
  let max = 0;
  for (const t of titel) {
    if (!String(t).includes(marke)) continue;
    // Le numero ne se cherche PAS en fin de chaine : une carte corrigee
    // s appelle « … #1 · korrigiert », et un ancrage sur la fin faisait
    // retomber le compteur a 1 — deux cartes « #1 » se retrouvaient cote a
    // cote. On prend le plus grand numero present, ou qu il soit.
    for (const m of String(t).matchAll(/#(\d+)/g)) max = Math.max(max, Number(m[1]));
  }
  return max + 1;
}

/** Le dernier jour REEL du mois d une date ISO. « 2026-09-07 » → « 2026-09-30 ».
 *  Un « -31 » colle a l aveugle n existe pas quatre mois sur douze : le champ
 *  `input[type=date]` le refuse en silence, la Frist part vide, et le rapport
 *  affirme une date que le monde ne porte pas. */
function monatsEnde(tag) {
  const j = Number(String(tag).slice(0, 4));
  const m = Number(String(tag).slice(5, 7));
  const fin = new Date(Date.UTC(j, m, 0));
  return `${String(tag).slice(0, 7)}-${String(fin.getUTCDate()).padStart(2, "0")}`;
}

// ------------------------------------------------------------
//  LES PRECONDITIONS, FABRIQUEES A L ECRAN
// ------------------------------------------------------------
/** L ecran Rentabilität, avec son tableau de pilotage rempli. Quand la
 *  periode affichee ne porte aucune Baustelle, on bascule sur « Jahr » —
 *  le quatrieme bouton du `.seg` (PERIODEN, logic.js l.56), un reglage
 *  d AFFICHAGE propre a l onglet, qui ne touche aucune donnee. */
async function zumCockpit(page, o) {
  const auf = await zumSchirm(page, o, SCHIRM.rentab);
  if (!auf.ok) return { ok: false, grund: auf.grund };
  let pilot = await warteBis(() => pilotLesen(page), (x) => !!x, { sekunden: 30, pas: 600 });
  if (!pilot.ok) return { ok: false, grund: "la section 🎛 BAUSTELLEN-PILOTAGE n est pas rendue 30 s apres l ouverture de l ecran Rentabilität" };
  if (pilot.letzte.zeilen.length) return { ok: true, pilot: pilot.letzte };

  const um = await page.evaluate(() => {
    const seg = document.querySelector(".st-period .seg");
    const b = seg && [...seg.querySelectorAll("button")][3];   // PERIODEN[3] = « jahr »
    if (!b) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return true;
  }).catch(() => false);
  if (!um) {
    return { ok: false, pilot: pilot.letzte,
      grund: "le tableau de pilotage est vide pour la periode affichee, et la barre de periode (.st-period .seg) n est pas rendue" };
  }
  pilot = await warteBis(() => pilotLesen(page), (x) => !!x && x.zeilen.length > 0, { sekunden: 25, pas: 700 });
  if (!pilot.ok) {
    return { ok: false, pilot: pilot.letzte,
      grund: "le tableau de pilotage reste vide, periode « Jahr » comprise : aucune Baustelle avec activite" };
  }
  return { ok: true, pilot: pilot.letzte, periode: "sur « Jahr » : la periode affichee ne portait aucune Baustelle" };
}

// ============================================================
//  LES DIX FONCTIONS
// ============================================================
export const GESTE = {

  // ----------------------------------------------------------
  //  S154 · Wirtschafts-Cockpit › ouvrir une ligne du Baustellen-Pilotage.
  //
  //  Fiche : lecture pure. Le tableau est trie rouge → orange →
  //  « unvollständig » → vert ; le clic sur une ligne deplie
  //  `BaustellenDetail` (Kostenstruktur & Erlöse, Ursachen,
  //  Entscheidungscenter, Simulation).
  //
  //  LA PREUVE EST UNE OUVERTURE, PAS UNE PRESENCE. Une ligne peut etre
  //  deja depliee quand l ancre arrive (une autre ancre du meme lauf l a
  //  ouverte) : relire « le detail est la » serait alors vrai AVANT le
  //  geste. L ancre referme donc d abord, verifie que le detail a disparu,
  //  puis ouvre et relit les quatre sections avec le nom de la Baustelle
  //  dans le titre du 🧮.
  //
  //  L ordre de tri est MESURE et rapporte (`lu.reihenfolge`), jamais
  //  transforme en verdict : le fait pose par le geste est l ouverture.
  // ----------------------------------------------------------
  "statistiker-pilotage": async (page, o) => {
    await anfangLot(page);
    const cockpit = await zumCockpit(page, o);
    if (!cockpit.ok) return { statut: "BLOCKED", grund: cockpit.grund };
    const pilot = cockpit.pilot;
    if (!pilot.zeilen.length) {
      return { statut: "BLOCKED", lu: { titel: pilot.titel, leer: pilot.leer },
        grund: "le tableau 🎛 BAUSTELLEN-PILOTAGE ne porte aucune ligne : « Keine Baustelle im Zeitraum. »" };
    }
    const ziel = zielZeile(pilot);

    const zu = await detailSchliessen(page);
    if (!zu.ok) return { statut: "FAIL", lu: { ziel }, grund: zu.grund };

    const auf = await detailOeffnen(page, ziel.baustelle);
    if (!auf.ok) return { statut: "FAIL", lu: { ziel, vorher_offen: zu.vorher || null, detail: auf.detail }, grund: auf.grund };
    const d = auf.detail;

    const fehlend = [];
    if (!d.ursachen) fehlend.push("🔍 URSACHEN");
    if (!d.entscheidungen) fehlend.push("✅ ENTSCHEIDUNGSCENTER");
    if (!d.simulation) fehlend.push("🧪 SIMULATION");
    if (fehlend.length) {
      return { statut: "FAIL", lu: { ziel, detail: d },
        grund: `la ligne « ${ziel.baustelle} » s est depliee mais ${fehlend.join(", ")} ne se rend pas` };
    }

    const RANG = { rot: 0, orange: 1, unvollstaendig: 2, gruen: 3 };
    const rang = pilot.zeilen.map((z) => RANG[z.status] == null ? 9 : RANG[z.status]);
    const sortiert = rang.every((x, i) => i === 0 || rang[i - 1] <= x);

    return { statut: "PASS", lu: {
      vorbedingung: zu.schon_zu ? "aucune : aucune ligne n etait depliee" : `la ligne « ${zu.vorher} » etait depliee, elle a ete refermee pour que l ouverture se mesure`,
      periode: cockpit.periode || "celle que l ecran portait",
      titel: pilot.titel,
      zeilen: pilot.zeilen.length,
      geoeffnet: ziel.baustelle,
      zeile: ziel,
      reihenfolge: { erwartet: "rot, orange, unvollstaendig, gruen", gesehen: pilot.zeilen.map((z) => `${z.baustelle}: ${z.status}`), sortiert },
      detail: {
        titel: d.titel,
        kennzahlen: d.kennzahlen,
        erloesstufen: d.erloesstufen,
        kostenstruktur_zeilen: d.kostenstruktur.length,
        ursachen: d.ursachen,
        entscheidungscenter: d.entscheidungen,
        simulation: d.simulation,
      },
    } };
  },

  // ----------------------------------------------------------
  //  S154 · Wirtschafts-Cockpit › lire et ouvrir une alarme.
  //
  //  Fiche : la section 🚨 vient AVANT la table ; rouge (« wichtig ») pour
  //  la marge qui tombe, le chantier rouge sans Entscheidung, les couts non
  //  affectes ; ambre (« info ») pour les Erlöse ouverts et les donnees
  //  incompletes. Un clic sur une alarme qui NOMME un chantier connu ouvre
  //  la ligne du Pilotage, la fait defiler au centre et lui donne un halo
  //  d une seconde.
  //
  //  DEUX FAITS DISTINCTS, ET ON NE LES CONFOND PAS.
  //   · LIRE : la section est la, ses lignes portent leur pastille et leur
  //     phrase. C est la premiere moitie de la fiche, et elle se mesure.
  //   · OUVRIR : seules les alarmes qui nomment une Baustelle du tableau
  //     recoivent `role="button"` et le « ▸ Öffnen » (l.588-600). Une
  //     alarme globale (« gesamt ») ou orpheline reste un texte : ce n est
  //     PAS un manque, c est la regle. L ancre le verifie par recoupement
  //     avec les noms du tableau, au lieu de chercher un mot traduit.
  //  Le halo `.tr-fokus` s efface au bout de 1,6 s : il est guette de pres
  //  et rapporte comme MESURE. La preuve de l ouverture, elle, est le
  //  detail deplie sur LA Baustelle que l alarme nommait.
  // ----------------------------------------------------------
  "statistiker-alarme": async (page, o) => {
    await anfangLot(page);
    const cockpit = await zumCockpit(page, o);
    if (!cockpit.ok) return { statut: "BLOCKED", grund: cockpit.grund };
    const pilot = cockpit.pilot;

    const alarme = await alarmeLesen(page);
    if (!alarme) {
      return { statut: "BLOCKED", lu: { baustellen: pilot.zeilen.length, statuten: pilot.zeilen.map((z) => `${z.baustelle}: ${z.status}`) },
        grund: "la section 🚨 WIRTSCHAFTS-ALARME n est pas rendue : aucune alarme et aucun doublon suspect dans la periode affichee — la section entiere est sous `{(alarme.length > 0 || doppel.length > 0) &&` (grep cette chaine dans modules/statistik/components/WirtschaftCockpit.jsx)" };
    }
    // Le nom d une Baustelle ne se compare JAMAIS entre une pastille et le
    // tableau : `.wchip` sort en capitales (styles.js l.261), `data-baustelle`
    // porte la casse vraie. On rapproche par `clef()`, comme `alarmZiel` le
    // fait avec `schluessel()`, et on retient la casse DU TABLEAU — c est elle
    // que `tr[data-baustelle]` et le titre du 🧮 porteront ensuite.
    const namen = pilot.zeilen.map((z) => z.baustelle);
    const parClef = new Map(pilot.zeilen.map((z) => [clef(z.baustelle), z.baustelle]));
    const oeffenbar = alarme.zeilen.filter((a) => a.klickbar);
    const nichtOeffenbar = alarme.zeilen.filter((a) => !a.klickbar);
    // Une ligne non ouvrable doit etre globale ou orpheline : sinon l ecran
    // se tait sur une alarme qu il sait situer.
    const stumm = nichtOeffenbar.filter((a) => parClef.has(clef(a.chip)));
    if (stumm.length) {
      return { statut: "FAIL", lu: { alarme: alarme.zeilen, baustellen: namen },
        grund: `${stumm.length} alarme(s) nomment une Baustelle du tableau sans offrir « ▸ Öffnen » : ${stumm.map((a) => a.chip).join(", ")}` };
    }

    if (!oeffenbar.length) {
      return { statut: "PASS", lu: {
        periode: cockpit.periode || "celle que l ecran portait",
        titel: alarme.titel,
        alarme: alarme.zeilen,
        wichtig: alarme.zeilen.filter((a) => a.prio === "wichtig").length,
        info: alarme.zeilen.filter((a) => a.prio === "info").length,
        geoeffnet: false,
        // 23.09 — ce champ citait « l.593 », un numero qui pointe aujourd hui
        // sur tout autre chose : la regle se greppe, elle ne se numerote pas.
        bemerkung: "aucune alarme ne nomme une Baustelle du tableau : les lignes presentes sont globales ou orphelines, et l ecran a raison de ne leur donner aucun bouton — le `role=\"button\"` et le « ▸ Öffnen » ne sont poses que si `alarmZiel` retrouve la Baustelle (modules/statistik/components/WirtschaftCockpit.jsx, grep `const ziel = alarmZiel(a.baustelle)`)",
        // Un silence doit se lire avec sa cause. L alarme « rot_ohne_
        // entscheidung » s eteint des qu une Baustelle rouge porte UNE
        // decision ouverte (wirtschaft.js l.418-420) : une proposition posee
        // par ce lot pourrait donc fabriquer ce silence. Depuis la reparation
        // du 17.09, les deux ancres qui ecrivent une Entscheidung ne visent
        // JAMAIS une ligne rouge (voir `schreibZeile`) — le silence mesure
        // donc le monde, pas la recette, et voici l etat qui le dit.
        keine_eigene_entscheidung_auf_rot: "les ancres …-vorschlagen et …-korrigieren de ce lot ne posent aucune proposition sur une ligne rouge : ce silence n est pas de leur fait",
        rote_zeilen: pilot.zeilen.filter((z) => z.status === "rot").map((z) => `${z.baustelle}: ${z.entscheidung}`),
        baustellen_im_tableau: namen,
      } };
    }

    // On ouvre la premiere alarme « wichtig » ouvrable, sinon la premiere
    // ouvrable : c est l ordre que le moteur impose (wirtschaft.js l.434).
    const ziel = oeffenbar.find((a) => a.prio === "wichtig") || oeffenbar[0];
    const zielName = parClef.get(clef(ziel.chip)) || null;
    if (!zielName) {
      return { statut: "FAIL", lu: { alarme: alarme.zeilen, baustellen: namen, pastille_gelesen: ziel.chip },
        grund: `l alarme ouvrable « ${ziel.chip} » ne correspond, clef pour clef, a aucune ligne du tableau de pilotage : le rapprochement de l ecran (modules/statistik/components/WirtschaftCockpit.jsx, grep \`const alarmZiel =\`) et le tableau ne disent pas la meme chose` };
    }

    // L ouverture ne se mesure que si la ligne visee est FERMEE au depart.
    const zu = await detailSchliessen(page);
    if (!zu.ok) return { statut: "FAIL", lu: { ziel }, grund: zu.grund };

    const klick = await alarmKlicken(page, ziel.i);
    if (!klick.ok) return { statut: "BLOCKED", lu: { alarme: alarme.zeilen, ziel }, grund: klick.grund };
    const fokus = await fokusGuetten(page, zielName);
    const auf = await warteBis(() => detailLesen(page), (x) => x.offen && x.baustelle === zielName, { sekunden: 20, pas: 400 });
    if (!auf.ok) {
      return { statut: "FAIL", lu: { ziel, klick, detail: auf.letzte, halo: fokus },
        grund: `le clic sur l alarme « ${zielName} » n a pas ouvert la ligne du Pilotage (section 🧮 ouverte sur « ${(auf.letzte && auf.letzte.baustelle) || "rien"} » 20 s apres)` };
    }

    return { statut: "PASS", lu: {
      vorbedingung: zu.schon_zu ? "aucune : aucune ligne n etait depliee" : `la ligne « ${zu.vorher} » etait depliee, elle a ete refermee pour que l ouverture se mesure`,
      periode: cockpit.periode || "celle que l ecran portait",
      titel: alarme.titel,
      alarme: alarme.zeilen,
      wichtig: alarme.zeilen.filter((a) => a.prio === "wichtig").length,
      info: alarme.zeilen.filter((a) => a.prio === "info").length,
      geklickt: { baustelle: zielName, pastille_gelesen: ziel.chip, prio: ziel.prio, text: ziel.text, rect: klick.rect },
      halo_tr_fokus: fokus,
      geoeffnet: auf.letzte.baustelle,
      detail_titel: auf.letzte.titel,
      wartezeit_s: auf.gewartet_s,
    } };
  },

  // ----------------------------------------------------------
  //  S154 · Rentabilität › « Analysieren » / « Details ».
  //
  //  Fiche : le bouton de bout de ligne porte « Analysieren » si
  //  `r.defizit`, sinon « Details » ; `analyse(r)` ecrit le nom de la
  //  Baustelle dans `sessionStorage["statistik:defizit:baustelle"]` puis
  //  `goto("defizit")`. L ecran Defizit-Analyse s ouvre alors DIRECTEMENT
  //  sur ce chantier.
  //
  //  LE PIEGE, ET C EST LE FAUX VERT N° 9. `DefizitTab` choisit tout seul
  //  sa Baustelle de depart : la clef de session si elle designe une ligne
  //  presente, SINON le premier deficit, SINON la premiere ligne
  //  (l.1607-1613). Viser ce defaut-la rendrait une lecture VRAIE AVANT le
  //  geste. L ancre releve donc d abord ce que l ecran Defizit-Analyse
  //  choisit SANS elle, calcule aussi le defaut structurel (la premiere
  //  ligne `st-neg`, sinon la premiere), et ne vise qu une Baustelle
  //  DIFFERENTE des deux. Quand aucune troisieme n existe, elle rend
  //  BLOCKED en le disant : aucune preuve n est possible.
  // ----------------------------------------------------------
  "statistiker-rentab-analysieren": async (page, o) => {
    await anfangLot(page);
    // 1. Ce que l ecran Defizit-Analyse choisit AUJOURD HUI, sans nous.
    const aufDef = await zumSchirm(page, o, SCHIRM.defizit);
    if (!aufDef.ok) return { statut: "BLOCKED", grund: aufDef.grund };
    const defVorher = await warteBis(() => defizitLesen(page), (x) => !!x, { sekunden: 25, pas: 600 });
    const vorherAuswahl = defVorher.ok ? defVorher.letzte.auswahl : null;

    // 2. Le tableau de rentabilite.
    const auf = await zumSchirm(page, o, SCHIRM.rentab);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    const rent = await warteBis(() => rentabLesen(page), (x) => !!x, { sekunden: 30, pas: 600 });
    if (!rent.ok) return { statut: "BLOCKED", grund: "la section 📈 RENTABILITÄT JE BAUSTELLE n est pas rendue 30 s apres l ouverture de l ecran" };
    const tabelle = rent.letzte;
    if (tabelle.leer || !tabelle.zeilen.length) {
      return { statut: "BLOCKED", lu: { titel: tabelle.titel },
        grund: "le tableau 📈 RENTABILITÄT ne porte aucune ligne : « Keine Baustellen mit Aktivität in diesem Zeitraum. »" };
    }
    const standard = (tabelle.zeilen.find((z) => z.defizit) || tabelle.zeilen[0]).baustelle;
    const kandidaten = tabelle.zeilen.filter((z) => z.baustelle !== standard && z.baustelle !== vorherAuswahl);
    if (!kandidaten.length) {
      return { statut: "BLOCKED",
        lu: { zeilen: tabelle.zeilen, defaut_des_ecrans: standard, auswahl_vorher: vorherAuswahl },
        grund: `aucune Baustelle ne se distingue a la fois du defaut de l ecran Defizit-Analyse (« ${standard} ») et de sa selection courante (« ${vorherAuswahl || "aucune"} ») : un clic sur la seule ligne restante rendrait une lecture qui serait vraie AVANT le geste` };
    }
    // Une ligne deficitaire d abord : c est elle qui porte « Analysieren ».
    const ziel = kandidaten.find((z) => z.defizit) || kandidaten[0];

    const klick = await rentabAnalyse(page, ziel.baustelle);
    if (!klick.ok) return { statut: "BLOCKED", lu: { ziel, zeilen: tabelle.zeilen }, grund: klick.grund };

    const nach = await warteBis(() => defizitLesen(page), (x) => !!x && x.auswahl === ziel.baustelle, { sekunden: 25, pas: 500 });
    if (!nach.ok) {
      const toast = await toastsWort(page);
      return { statut: "FAIL",
        lu: { ziel, geklickt: klick.libelle, defizit_schirm: nach.letzte, auswahl_vorher: vorherAuswahl, toasts: toast },
        grund: nach.letzte
          ? `l ecran Defizit-Analyse s est ouvert mais sur « ${nach.letzte.auswahl} » au lieu de « ${ziel.baustelle} » : la clef de session n a pas ete suivie`
          : `le bouton « ${klick.libelle} » n a pas ouvert l ecran Defizit-Analyse (section 🔎 absente 25 s apres le clic)` };
    }
    const gesamt = await sektionLesen(page, SEK.alarme);

    return { statut: "PASS", lu: {
      auswahl_vorher: vorherAuswahl,
      defaut_der_defizit_analyse: standard,
      zeile: ziel,
      knopf: { erwartet: ziel.defizit ? "Analysieren (ligne deficitaire, st-neg)" : "Details (ligne beneficiaire)", gelesen: klick.libelle, rect: klick.rect },
      schirm_gewechselt: nach.letzte.titel,
      auswahl_nachher: nach.letzte.auswahl,
      optionen: nach.letzte.optionen,
      verdikt: nach.letzte.verdikt,
      gesamtuebersicht: gesamt ? gesamt.chips.map((c) => c.text) : null,
      // CE QUE CE GESTE LAISSE, ET POURQUOI IL N Y A RIEN A RENDRE. Le clic
      // ecrit le nom de la Baustelle dans `sessionStorage` (grep `analyse` et
      // la clef `statistik:defizit:baustelle` dans modules/statistik/
      // components) : c est un etat de l ONGLET, il meurt avec la session du
      // navigateur, il n atteint ni le serveur ni un autre profil. Et il ne
      // peut pas fabriquer un faux vert au rejeu : l ancre relit d abord ce
      // que l ecran Defizit-Analyse choisit sans elle (`auswahl_vorher`) et
      // refuse de viser cette Baustelle-la.
      bleibt_in_der_sitzung: `la clef de session de l ecran Defizit-Analyse designe desormais « ${ziel.baustelle} » ; elle ne vit que dans cet onglet, aucune donnee de la campagne n a ete touchee`,
      wartezeit_s: nach.gewartet_s,
    } };
  },

  // ----------------------------------------------------------
  //  S156 · Wirtschafts-Cockpit › Simulation (§L).
  //
  //  Fiche : « ändert NIE die echten Daten ». Champs Maßnahme, Betrag,
  //  type (Ersparnis/Mehrerlös), Bereich, puis « + hinzufügen ». La
  //  fonction pure `simulation()` applique la mesure en cascade et l ecran
  //  affiche « vorher → nachher » avec le nouveau statut couleur, chaque
  //  pas, et les modules concernes. « zurücksetzen » vide la liste.
  //
  //  TROIS PREUVES, DONT UNE ARITHMETIQUE.
  //   1. le bloc de resultat apparait, avec son pas et son statut ;
  //   2. `nachher = vorher + Betrag` au centime pour une Ersparnis (le
  //      moteur pose `kostenDelta = -Betrag`, l.868) : un ecran qui
  //      afficherait un chiffre au hasard serait pris ici, pas par la
  //      presence d un bloc ;
  //   3. RIEN N EST ECRIT : la ligne du Pilotage porte le MEME Ergebnis
  //      apres rechargement complet de la page. C est la promesse du §L, et
  //      c est la seule facon de la mesurer.
  //  La liste est ensuite videe par « zurücksetzen » — un etat local, rien
  //  de reel n etait en jeu.
  // ----------------------------------------------------------
  "statistiker-simulation": async (page, o) => {
    await anfangLot(page);
    const cockpit = await zumCockpit(page, o);
    if (!cockpit.ok) return { statut: "BLOCKED", grund: cockpit.grund };
    const ziel = zielZeile(cockpit.pilot);
    if (!ziel) return { statut: "BLOCKED", grund: "le tableau de pilotage ne porte aucune ligne a simuler" };

    const auf = await detailOeffnen(page, ziel.baustelle);
    if (!auf.ok) return { statut: "BLOCKED", lu: { ziel }, grund: auf.grund };

    let sim = await simLesen(page);
    if (!sim) return { statut: "BLOCKED", lu: { ziel }, grund: "la section 🧪 SIMULATION n est pas rendue sous la ligne depliee" };
    // Un reste d une mesure precedente fausserait le « vorher → nachher » :
    // on vide d abord (etat local du composant, rien de reel).
    if (sim.simOffen) {
      const leer = await simKnopf(page, 1);
      if (leer.ok) await warteBis(() => simLesen(page), (x) => x && !x.simOffen, { sekunden: 10, pas: 300 });
      sim = await simLesen(page);
    }
    if (sim.simOffen) {
      return { statut: "FAIL", lu: { ziel, sim },
        grund: "une simulation etait deja affichee et « zurücksetzen » ne l a pas videe : le « vorher » ne serait pas mesurable" };
    }

    const BETRAG = 100;
    const label = `${MARKE} Simulation`;
    const gefuellt = await simFuellen(page, { label, betrag: String(BETRAG), art: "kosten", bereich: "sonstiges" });
    if (!gefuellt.ok) {
      return { statut: "BLOCKED", lu: { ziel, sim, gefuellt },
        grund: `la barre de saisie de la simulation ne prend pas ses champs (${gefuellt.fehlt.join(", ")})` };
    }
    await warten(250);
    const add = await simKnopf(page, 0);
    if (!add.ok) return { statut: "BLOCKED", lu: { ziel, gefuellt }, grund: add.grund };

    const da = await warteBis(() => simLesen(page), (x) => !!x && x.simOffen && x.schritte.length > 0, { sekunden: 15, pas: 400 });
    if (!da.ok) {
      return { statut: "FAIL", lu: { ziel, sim: da.letzte, geklickt: add.libelle },
        grund: "« + hinzufügen » n a fait apparaitre aucun resultat de simulation (ni bloc « vorher → nachher », ni pas)" };
    }
    const s = da.letzte;

    // (2) L ARITHMETIQUE. Une Ersparnis de 100 € ameliore le resultat de 100 €.
    if (s.vorher == null || s.nachher == null) {
      return { statut: "FAIL", lu: { ziel, sim: s },
        grund: `le bloc de resultat ne porte pas deux montants lisibles (« ${s.vorherText} » / « ${s.nachherText} »)` };
    }
    if (!gleich(s.nachher, s.vorher + BETRAG, 0.011)) {
      return { statut: "FAIL", lu: { ziel, sim: s, erwartet: Math.round((s.vorher + BETRAG) * 100) / 100 },
        grund: `une Ersparnis de ${BETRAG} € devait porter le resultat de ${s.vorher} € a ${Math.round((s.vorher + BETRAG) * 100) / 100} €, l ecran affiche ${s.nachher} €` };
    }
    // Le « vorher » de la simulation est le Ergebnis de la ligne : deux
    // ecrans, un seul chiffre.
    const stimmtMitZeile = ziel.ergebnis == null ? null : gleich(s.vorher, ziel.ergebnis, 0.011);

    // (3) RIEN N EST ECRIT. On recharge et on relit la ligne.
    const neu = await neuLaden(page);
    if (!neu.ok) return { statut: "FAIL", lu: { ziel, sim: s }, grund: neu.grund };
    const zurueck = await zumCockpit(page, o);
    if (!zurueck.ok) return { statut: "FAIL", lu: { ziel, sim: s }, grund: zurueck.grund };
    const zeileNach = (zurueck.pilot.zeilen || []).find((z) => z.baustelle === ziel.baustelle) || null;
    if (!zeileNach) {
      return { statut: "FAIL", lu: { ziel, sim: s, pilot_nachher: zurueck.pilot.zeilen },
        grund: `la ligne « ${ziel.baustelle} » a disparu du tableau apres rechargement` };
    }
    if (!gleich(zeileNach.ergebnis, ziel.ergebnis, 0.011) || !gleich(zeileNach.kosten, ziel.kosten, 0.011)) {
      return { statut: "FAIL", lu: { ziel, zeile_nachher: zeileNach, sim: s },
        grund: `la simulation a change les donnees reelles : « ${ziel.baustelle} » passe de ${ziel.ergebnis} € a ${zeileNach.ergebnis} € (Kosten ${ziel.kosten} € → ${zeileNach.kosten} €) apres rechargement, alors que le §L promet le contraire` };
    }

    // La liste locale est videe (elle l est deja par le rechargement ; on le
    // relit pour que le « zurücksetzen » de la fiche soit joue lui aussi).
    const auf2 = await detailOeffnen(page, ziel.baustelle);
    let leer = null;
    if (auf2.ok) {
      const s2 = await simLesen(page);
      leer = s2 ? !s2.simOffen : null;
    }

    return { statut: "PASS", lu: {
      baustelle: ziel.baustelle,
      massnahme: `${label} · ${BETRAG} € · Ersparnis (Kosten −) · sonstiges`,
      vorher_eur: s.vorher,
      nachher_eur: s.nachher,
      rechnung: `${s.vorher} + ${BETRAG} = ${s.nachher}`,
      vorher_text: s.vorherText,
      nachher_text: s.nachherText,
      status_nachher: `${s.statusFarbe} (${s.statusWort})`,
      schritte: s.schritte,
      module: s.module,
      stimmt_mit_pilotage_zeile: stimmtMitZeile,
      nichts_geschrieben: {
        zeile_vorher: { ergebnis: ziel.ergebnis, kosten: ziel.kosten, erloes: ziel.erloes },
        zeile_nach_neuladen: { ergebnis: zeileNach.ergebnis, kosten: zeileNach.kosten, erloes: zeileNach.erloes },
        schreibungen_vor_dem_neuladen: neu.schreibungen,
      },
      liste_nach_neuladen_leer: leer,
    } };
  },

  // ----------------------------------------------------------
  //  S155 · Wirtschafts-Cockpit › Entscheidung vorschlagen.
  //
  //  Fiche : le bouton « + Entscheidung vorschlagen » est TOUJOURS visible
  //  (hors du bloc `darfEntscheiden`) — proposer ne demande pas le domaine
  //  `entscheidung`, seul le faire avancer le demande. Champs obligatoires :
  //  Problem, Maßnahme, Verantwortlich, Baustelle (`entscheidungFehler`).
  //  La porte ecrit `state:statistik_entscheidungen`, statut initial
  //  « Vorgeschlagen », premier pas de `verlauf`, et une cloche ciblee par
  //  domaine.
  //
  //  CE QUE CE GESTE LAISSE DANS LE MONDE, ET POURQUOI IL LE LAISSE.
  //  Une proposition ne disparait JAMAIS (entscheidungen.js l.5-6) et le
  //  Statistiker ne peut ni la refuser ni la faire avancer (domaine
  //  `entscheidung`). Elle reste donc, marquee « BE-ST2 », datee du jour du
  //  lauf, avec un potentiel de 10 € qui ne trompe personne. Un rejeu du
  //  meme jour n ECRASE rien : il compte les exemplaires deja poses et en
  //  ajoute un de plus, numerote.
  //
  //  ET C EST POURQUOI ELLE NE SE POSE PAS N IMPORTE OU. La cible n est PAS
  //  `zielZeile` (la premiere ligne rouge) : l alarme « wichtig »
  //  `rot_ohne_entscheidung` ne nait que si la Baustelle rouge n a AUCUNE
  //  decision ouverte (wirtschaft.js l.418-420). Poser une proposition
  //  inderacinable sur elle ETEINDRAIT cette alarme du monde pour toujours,
  //  et l ancre `statistiker-alarme` du lauf suivant mesurerait un silence
  //  fabrique par ce lot — un vert paye d un fait detruit. On ecrit donc sur
  //  une ligne dont l etat d alarme ne depend d aucune decision (`schreibZeile`
  //  : verte, sinon « unvollständig », sinon orange, sinon une rouge qui porte
  //  DEJA une decision ouverte). Quand aucune de ces lignes n existe, l ancre
  //  rend BLOCKED en le disant, plutot que d eteindre une alerte de la maison.
  //
  //  LA PREUVE : la carte apparait avec NOTRE Maßnahme, sa pastille est
  //  BLEUE (le statut se lit dans sa pastille, jamais dans un bouton), le
  //  compteur de la section a monte d exactement un, et tout cela survit au
  //  rechargement. La colonne « Entscheidung » du Pilotage est relue en
  //  plus, comme MESURE.
  // ----------------------------------------------------------
  "statistiker-entscheidung-vorschlagen": async (page, o, g) => {
    await anfangLot(page);
    const tag = tagVon(g);
    const cockpit = await zumCockpit(page, o);
    if (!cockpit.ok) return { statut: "BLOCKED", grund: cockpit.grund };
    const ziel = schreibZeile(cockpit.pilot);
    if (!ziel) {
      return { statut: "BLOCKED", lu: { zeilen: cockpit.pilot.zeilen },
        grund: keineSchreibZeile(cockpit.pilot) };
    }

    const auf = await detailOeffnen(page, ziel.baustelle);
    if (!auf.ok) return { statut: "BLOCKED", lu: { ziel }, grund: auf.grund };

    const vorher = await entscheidungenLesen(page);
    if (!vorher) return { statut: "BLOCKED", lu: { ziel }, grund: "la section ✅ ENTSCHEIDUNGSCENTER n est pas rendue sous la ligne depliee" };

    const marke = massnahmeMarke(tag);
    const nummer = naechsteNummer(vorher.karten.map((k) => k.massnahme), marke);
    const massnahme = `${marke} #${nummer}`;
    const problem = `${MARKE} Prüfung der Funktion « Entscheidung vorschlagen » (${tag})`;
    const verantwortlich = `${MARKE} Statistiker (BE-Lauf)`;

    const formAuf = await vorschlagFormOeffnen(page);
    if (!formAuf.ok) return { statut: "BLOCKED", lu: { ziel, entscheidungen: vorher }, grund: formAuf.grund };
    const formDa = await warteBis(() => entscheidungenLesen(page), (x) => !!x && x.neuFormOffen, { sekunden: 12, pas: 300 });
    if (!formDa.ok) {
      return { statut: "FAIL", lu: { ziel, entscheidungen: formDa.letzte },
        grund: "le clic sur « + Entscheidung vorschlagen » n a pas ouvert le formulaire (.fgrid absent du corps de la section ✅)" };
    }

    // La Frist tombe au dernier jour REEL du mois : un « -31 » colle a
    // l aveugle n existe pas quatre mois sur douze, le champ le refuse en
    // silence et la proposition partirait sans Frist pendant que le rapport
    // en affirmerait une.
    const frist = monatsEnde(tag);
    const gefuellt = await vorschlagFuellen(page, {
      problem, massnahme, verantwortlich,
      bereich: "sonstiges", potenzialKosten: "10", vertrauen: "niedrig", frist,
    });
    if (!gefuellt.ok) {
      return { statut: "BLOCKED", lu: { ziel, gefuellt },
        grund: `le formulaire de proposition ne prend pas ses champs (${gefuellt.fehlt.join(", ")})` };
    }
    await warten(250);
    const ab = await vorschlagAbsenden(page);
    if (!ab.ok) return { statut: "BLOCKED", lu: { ziel, gefuellt }, grund: ab.grund };

    const kam = await warteBis(() => entscheidungenLesen(page),
      (x) => !!x && x.karten.some((k) => k.massnahme === massnahme), { sekunden: 45 });
    const toast = await toastsWort(page);
    if (!kam.ok) {
      return { statut: "FAIL",
        lu: { ziel, massnahme, entscheidungen: kam.letzte, toasts: toast, gewartet_s: kam.gewartet_s },
        grund: `la carte « ${massnahme} » n est pas relue dans l Entscheidungscenter 45 s apres « Vorschlagen »`
          + (toast ? ` ; l ecran dit : « ${toast} »` : " ; aucun toast lisible") };
    }
    const karte = kam.letzte.karten.find((k) => k.massnahme === massnahme);
    if (karte.statusFarbe !== "blue") {
      return { statut: "FAIL", lu: { ziel, karte, entscheidungen: kam.letzte },
        grund: `la carte est la mais sa pastille de statut n est pas bleue (« Vorgeschlagen ») : classe lue « ${karte.chips[0] && karte.chips[0].klassen} », mot « ${karte.statusWort} »` };
    }
    if (vorher.zahl != null && kam.letzte.zahl != null && kam.letzte.zahl !== vorher.zahl + 1) {
      return { statut: "FAIL", lu: { ziel, karte, vorher: vorher.zahl, nachher: kam.letzte.zahl },
        grund: `le compteur de l ENTSCHEIDUNGSCENTER est passe de ${vorher.zahl} a ${kam.letzte.zahl} : une proposition posee doit en ajouter exactement une` };
    }
    const potenzialOk = karte.chips.some((c) => hatBetrag(c.text, 10));

    // LE SERVEUR A-T-IL GARDE ?
    const neu = await neuLaden(page);
    if (!neu.ok) return { statut: "FAIL", lu: { ziel, karte }, grund: neu.grund };
    const zurueck = await zumCockpit(page, o);
    if (!zurueck.ok) return { statut: "FAIL", lu: { ziel, karte }, grund: zurueck.grund };
    const auf2 = await detailOeffnen(page, ziel.baustelle);
    if (!auf2.ok) return { statut: "FAIL", lu: { ziel, karte }, grund: auf2.grund };
    const nachLaden = await warteBis(() => entscheidungenLesen(page),
      (x) => !!x && x.karten.some((k) => k.massnahme === massnahme), { sekunden: 30 });
    if (!nachLaden.ok) {
      return { statut: "FAIL", lu: { ziel, karte, nachher: nachLaden.letzte, schreibungen: neu.schreibungen },
        grund: `la proposition « ${massnahme} » a ete relue a l ecran puis a disparu au rechargement : l ecriture n a pas ete gardee` };
    }
    const karteNach = nachLaden.letzte.karten.find((k) => k.massnahme === massnahme);
    const zeileNach = (zurueck.pilot.zeilen || []).find((z) => z.baustelle === ziel.baustelle) || null;

    return { statut: "PASS", lu: {
      vorbedingung: `la ligne « ${ziel.baustelle} » (statut ${ziel.status}) a ete depliee ; ${vorher.karten.length} decision(s) y vivaient deja, aucune n a ete touchee`,
      warum_diese_zeile: `la cible n est pas la premiere ligne rouge : une proposition y eteindrait l alarme « rot ohne Entscheidung » pour toujours. Ligne retenue : « ${ziel.baustelle} » (statut ${ziel.status}, colonne Entscheidung « ${ziel.entscheidung} »)`,
      baustelle: ziel.baustelle,
      // `gepostet` dit ce qui a ete DEMANDE ; `in_den_feldern_gelesen` dit ce
      // que les champs portaient vraiment juste avant l envoi.
      gepostet: { problem, massnahme, verantwortlich, bereich: "sonstiges", potenzialKosten: "10", vertrauen: "niedrig", frist },
      in_den_feldern_gelesen: gefuellt.gelesen,
      bereiche_im_formular: gefuellt.bereiche,
      pastille: `${karte.statusFarbe} (${karte.statusWort})`,
      potenzial_chip_10_eur: potenzialOk,
      chips: karte.chips.map((c) => c.text),
      fakten: karte.fakten,
      zaehler: { vorher: vorher.zahl, nachher: kam.letzte.zahl },
      nach_neuladen: { massnahme: karteNach.massnahme, pastille: `${karteNach.statusFarbe} (${karteNach.statusWort})`, fakten: karteNach.fakten },
      pilotage_spalte_entscheidung: { vorher: ziel.entscheidung, nachher: zeileNach ? zeileNach.entscheidung : null },
      cloche: "le domaine « sonstiges » adresse la cloche a l einsatzleiter (modules/statistik/entscheidungen.js, grep `BEREICH_DROLE`, dont la valeur de repli est « einsatzleiter ») ; le titre porte le nom de la Baustelle",
      bleibt_im_monde: "une proposition ne disparait jamais et le Statistiker n a pas le domaine « entscheidung » pour la refuser : elle reste, marquee BE-ST2 et datee",
      wartezeit_s: kam.gewartet_s,
    } };
  },

  // ----------------------------------------------------------
  //  S155 · Wirtschafts-Cockpit › Vorschlag korrigieren.
  //
  //  Fiche : le bouton « ✏ Vorschlag korrigieren » n apparait QUE si
  //  `e.status === "Vorgeschlagen"` ; une `frage()` exige le « Grund der
  //  Korrektur? (Pflicht) » ; la porte rejoue la MEME validation que la
  //  proposition et ajoute un pas « Vorgeschlagen » au verlauf avec la note
  //  « Korrektur: … ». Ni la Baustelle ni le statut ne se corrigent.
  //
  //  DEUX GARDES-FOUS QUE CETTE ANCRE S IMPOSE.
  //   · ON NE CORRIGE QUE SA PROPRE PROPOSITION. Corriger une proposition
  //     du monde, ce serait reecrire le texte d un autre : l ancre ne vise
  //     QUE les cartes marquees « BE-ST2 », et en fabrique une si aucune
  //     n existe (la fabrication est nommee dans `lu.vorbedingung`).
  //   · LE BOUTON PEUT NE PAS EXISTER, ET CE N EST PAS UN CAPRICE. Il est
  //     rendu DANS le bloc du droit (modules/statistik/components/
  //     WirtschaftCockpit.jsx, grep `darfEntscheiden && <div className="uk-akt`),
  //     et ce droit vient de grep `darfEntscheiden = darfSchreiben` sur le
  //     domaine « entscheidung », dont le standard est master, chefin et
  //     teamleiter (lib/roles.js, grep `Entscheidungen umsetzen`) : le
  //     statistiker n y est pas. La fonction que la fiche decrit — « une
  //     faute de frappe dans une proposition qu IL vient de faire » — est
  //     donc hors de sa portee. L ancre le MESURE, le NOMME, rend BLOCKED.
  //
  //   · ET LA PORTE DIT LA MEME CHOSE. 23.09 — cet en-tete affirmait encore
  //     « la porte, elle, n exige aucun droit » et promettait que le geste
  //     « se jouera tel quel le jour ou la matrice ouvrira la porte ». LES
  //     DEUX SONT FAUX, et le motif de BLOCKED de ce meme geste les refute
  //     deja vingt lignes plus bas ; je les retire ici pour que le fichier
  //     cesse de se contredire. Mesure : le corps de `korrigieren` (modules/
  //     statistik/entscheidungen.js, grep `async korrigieren(`) ne teste
  //     aucun droit, mais il ne se voit jamais nu — tout le repository est
  //     enveloppe (grep `torWache("entscheidung")` dans ce fichier),
  //     `korrigieren` n est PAS dans `nurLesen`, et l enveloppe LEVE avant la
  //     methode (lib/storage.js, grep `const fehler=wache(name)`).
  //     ET AUCUNE MATRICE N OUVRIRA CETTE PORTE-LA : cocher « Statistiker »
  //     dans Stammdaten › 🔑 SCHREIBRECHTE ouvrirait la porte et PAS l ecran,
  //     parce que le cockpit appelle `darfSchreiben` a DEUX arguments (grep
  //     `darfEntscheiden = darfSchreiben`) et que la surcharge ne se lit
  //     qu au TROISIEME (lib/roles.js, grep `export function darfSchreiben`).
  //     Le geste complet reste ecrit en dessous, mais il ne se jouera que le
  //     jour ou le document d Abbildung ou src/ aura tranche — decision de
  //     le propriétaire, portee par `lu.zu_entscheiden`, pas par ce lot.
  // ----------------------------------------------------------
  "statistiker-entscheidung-korrigieren": async (page, o, g) => {
    await anfangLot(page);
    const tag = tagVon(g);
    const cockpit = await zumCockpit(page, o);
    if (!cockpit.ok) return { statut: "BLOCKED", grund: cockpit.grund };
    const ziel = schreibZeile(cockpit.pilot);
    if (!ziel) return { statut: "BLOCKED", lu: { zeilen: cockpit.pilot.zeilen }, grund: keineSchreibZeile(cockpit.pilot) };

    const auf = await detailOeffnen(page, ziel.baustelle);
    if (!auf.ok) return { statut: "BLOCKED", lu: { ziel }, grund: auf.grund };
    let liste = await entscheidungenLesen(page);
    if (!liste) return { statut: "BLOCKED", lu: { ziel }, grund: "la section ✅ ENTSCHEIDUNGSCENTER n est pas rendue sous la ligne depliee" };

    // 1. LE DROIT SE MESURE AVANT LA MOINDRE ECRITURE.
    //
    //  Le bouton « ✏ Vorschlag korrigieren » vit dans le bloc ouvert par
    //  `{darfEntscheiden && <div className="uk-akt` (grep, modules/statistik/
    //  components/WirtschaftCockpit.jsx). Quand ce droit manque, fabriquer une
    //  proposition pour « avoir quoi corriger » ne sert a RIEN et laisse dans
    //  le monde un objet que ce profil ne peut plus retirer : une proposition
    //  ne disparait jamais (en-tete de modules/statistik/entscheidungen.js),
    //  la refuser demande le MEME domaine, et la porte de proposition est
    //  elle-meme gardee (grep `torWache("entscheidung")`).
    //
    //  TROIS TEMOINS, TOUS STRUCTURELS, ET DANS CET ORDRE. Le texte de
    //  l indice passe par `tt()` : on ne lit jamais le mot.
    //   ① `.uk-akt` present — rendu par le seul test du droit : c est le
    //     temoin SUR, il ne depend pas du statut de la carte ;
    //   ② l indice `.hint` « Nur Geschäftsführung … » present (grep
    //     `!darfEntscheiden &&`) — rendu par la seule negation du droit ;
    //   ③ a defaut, un bouton dans `.uk-akt` — repli pour un rendu ou la
    //     classe du div aurait change sans que le bloc disparaisse.
    //  ① passe AVANT ③ parce que les boutons du bloc sont bornes au statut :
    //  une carte dont aucun bouton ne correspond au sien rendrait « indecis »
    //  un droit pourtant accorde.
    const rechtVon = (k) => {
      if (!k) return null;
      if (k.aktBlock) return true;
      if (k.hinweis) return false;
      if (k.knoepfe && k.knoepfe.length) return true;
      return null;
    };
    const rechtAusListe = (l) => {
      for (const k of ((l && l.karten) || [])) { const r = rechtVon(k); if (r !== null) return r; }
      return null;
    };
    let recht = rechtAusListe(liste);
    let rechtGelesenAuf = recht === null ? null : ziel.baustelle;
    if (recht === null) {
      // Aucune carte sous cette ligne : on va LIRE le droit sous une autre
      // ligne qui en porte (colonne « Entscheidung » avec sa pastille bleue).
      // On n y ecrit rien, on la referme, et on revient.
      const mitKarten = (cockpit.pilot.zeilen || [])
        .filter((z) => z.baustelle !== ziel.baustelle && /\bblue\b/.test(String(z.entscheidungKlassen || "")))
        .slice(0, 3);
      for (const z of mitKarten) {
        const o2 = await detailOeffnen(page, z.baustelle);
        if (!o2.ok) continue;
        const r2 = rechtAusListe(await entscheidungenLesen(page));
        if (r2 !== null) { recht = r2; rechtGelesenAuf = z.baustelle; break; }
      }
      const retour = await detailOeffnen(page, ziel.baustelle);
      if (!retour.ok) return { statut: "BLOCKED", lu: { ziel, recht, rechtGelesenAuf }, grund: retour.grund };
      liste = await entscheidungenLesen(page) || liste;
    }
    const rechtLu = {
      baustelle: ziel.baustelle,
      recht_gelesen_auf: rechtGelesenAuf,
      // 23.09 — TOUTES LES PREUVES SONT DES ANCRES `grep`, PLUS AUCUN NUMERO
      // DE LIGNE : src/ est reecrit d heure en heure et un numero ecrit ici
      // est faux avant d etre lu.
      bloc_der_rechte: "modules/statistik/components/WirtschaftCockpit.jsx, grep `darfEntscheiden && <div className=\"uk-akt` : le bouton « ✏ Vorschlag korrigieren » (grep `Vorschlag korrigieren`) vit DANS ce bloc, borne au statut de naissance ; le droit vient de `darfEntscheiden = darfSchreiben` (grep) sur le domaine « entscheidung »",
      matrice: "lib/roles.js, grep `Entscheidungen umsetzen` : `entscheidung: { label: \"Entscheidungen umsetzen\", standard: [\"master\", \"chefin\", \"teamleiter\"] }` — le statistiker n y est pas",
      // 23.09 — CORRECTION D UNE AFFIRMATION FAUSSE DU 17.09. J avais ecrit
      // « la porte est ouverte, c est l ecran qui ferme » apres n avoir lu que
      // le CORPS de `korrigieren`. Le repository est ENVELOPPE, et l enveloppe
      // juge avant la methode.
      tuer_mit_recht: "la porte refuse AUSSI. Le corps de `korrigieren` (modules/statistik/entscheidungen.js, grep `async korrigieren(`) ne teste aucun droit, mais il ne se voit jamais nu : grep `torWache(\"entscheidung\")` dans ce fichier enveloppe tout le repository, et grep `const fehler=wache(name)` dans lib/storage.js montre que la garde LEVE avant la methode. La garde (lib/torwache.js) se tait hors session et devant un mot qui n est pas un profil Dispo (grep `if (!istProfil`) — mais « statistiker » en est un (lib/roles.js, grep `statistiker:[` dans DISPO_ALLOW). Ecran et porte disent donc la MEME chose",
      was_offen_bleibt: "ce n est pas un defaut de droit de l application mais une question du DOCUMENT d Abbildung : il attribue `statistiker-entscheidung-korrigieren` a un profil auquel la maison entiere refuse le domaine « entscheidung »",
      die_asymmetrie: "l asymetrie reelle porte sur la PROPOSITION et va dans l autre sens : le bouton « + Entscheidung vorschlagen » (grep) est dans l en-tete de la section, HORS du bloc — l ecran laisse CLIQUER — alors que `vorschlagen` (grep `async vorschlagen(`) est sous la meme enveloppe `torWache(\"entscheidung\")`. C est un rouge pour l ancre jumelle `statistiker-entscheidung-vorschlagen`, pas pour celle-ci",
      // 23.09 — LA « PRECONDITION » QUE CE MOTIF PROMETTAIT LE 17.09 N EN EST
      // PAS UNE : mesuree, elle ouvre la porte et PAS l ecran. On ne promet
      // donc plus un reglage qui ne debloquerait rien.
      keine_einstellung_hilft: "cocher « Statistiker » dans Stammdaten › 🔑 SCHREIBRECHTE ouvrirait la PORTE et PAS l ECRAN : `darfSchreiben(bereich, drole, overrides)` (lib/roles.js, grep `export function darfSchreiben`) ne lit la surcharge que par son TROISIEME argument et `schreibRollen` (grep) retombe sur `def.standard` sans lui ; la garde le passe (grep `darfSchreiben(b, drole, schreibRechteAktuell())` dans lib/torwache.js), le Wirtschafts-Cockpit NON (grep `darfEntscheiden = darfSchreiben` : deux arguments). La maison connait cette forme de defaut et l a nommee ailleurs (grep `LA SURCHARGE N` dans modules/antraege/repository.js) ; les portes reparees passent les trois (grep `darfSchreiben(\"anschlaege\", r, schreibRechte)`)",
      zu_entscheiden: "decision de le propriétaire, pas de ce lot : soit le document retire cette fonction au statistiker, soit src/ change (passer la surcharge au cockpit, et/ou sortir le bouton du bloc `darfEntscheiden`)",
      nicht_von_diesem_los: "ce lot ne pose aucune surcharge : la matrice des Schreibrechte est un reglage PARTAGE du monde de la campagne (regle du 13.09), et les trois recettes qui visitent cet ecran (master-3 `master-schreibrecht-case`, gf-3 `chefin-schreibrechte`, teamleiter-3 `teamleiter-schreibrechte`) cochent puis DECOCHENT",
    };
    if (recht === false) {
      return { statut: "BLOCKED", lu: { ...rechtLu, karten: liste.karten.map((k) => ({ massnahme: k.massnahme, pastille: k.statusFarbe, akt_block: k.aktBlock, knoepfe: k.knoepfe.map((b) => b.text), hinweis: k.hinweis })) },
        grund: "LE DOMAINE « entscheidung » EST REFUSE AU STATISTIKER PAR L ECRAN ET PAR LA PORTE — les deux, pas l un contre l autre. A L ECRAN : le bloc d actions `.uk-akt` manque sur TOUTES les Entscheidung et chaque carte porte l indice « Nur Geschäftsführung, Administrator und Teamleiter … » ; le bouton « ✏ Vorschlag korrigieren » vit dans ce bloc (modules/statistik/components/WirtschaftCockpit.jsx, grep `darfEntscheiden && <div className=\"uk-akt`, droit pris par grep `darfEntscheiden = darfSchreiben`), et le domaine a pour standard master, chefin, teamleiter (lib/roles.js, grep `Entscheidungen umsetzen`). A LA PORTE : le corps de `korrigieren` (modules/statistik/entscheidungen.js, grep `async korrigieren(`) ne teste aucun droit, mais tout le repository est enveloppe par grep `torWache(\"entscheidung\")` et l enveloppe LEVE avant la methode (lib/storage.js, grep `const fehler=wache(name)`) ; la garde ne se tait que hors session ou devant un mot qui n est pas un profil Dispo (lib/torwache.js, grep `if (!istProfil`), et « statistiker » en est un (lib/roles.js, grep `statistiker:[`). CE QUI RESTE OUVERT EST DONC LE DOCUMENT D ABBILDUNG, qui attribue cette fonction a un profil auquel la maison entiere refuse le domaine — la fiche decrit pourtant l auteur de la proposition (« une faute de frappe dans une proposition qu il vient de faire »), et l ecran lui laisse CLIQUER sur « + Entscheidung vorschlagen » (hors du bloc) alors que `vorschlagen` est sous la meme garde : cette asymetrie-la est ecran contre porte, et elle appartient a l ancre jumelle. AUCUN REGLAGE NE DEBLOQUE CETTE ANCRE : cocher « Statistiker » dans Stammdaten › 🔑 SCHREIBRECHTE ouvrirait la porte et pas l ecran, parce que le cockpit appelle `darfSchreiben` a DEUX arguments et que la surcharge ne se lit qu au troisieme (lib/roles.js, grep `export function darfSchreiben` et grep `export function schreibRollen`) tandis que la garde le passe (grep `darfSchreiben(b, drole, schreibRechteAktuell())`). A TRANCHER PAR LE PROPRIÉTAIRE : soit le document retire cette fonction au statistiker, soit src/ change. La recette ne fabrique AUCUNE proposition ici, puisqu elle ne pourrait ensuite ni la corriger ni la retirer" };
    }
    if (recht === null) {
      return { statut: "BLOCKED", lu: { ...rechtLu, zeilen: cockpit.pilot.zeilen.map((z) => `${z.baustelle}: ${z.entscheidung}`) },
        grund: "aucune Entscheidung n est affichee nulle part sur cet ecran : le droit de corriger ne se lit que sur une carte existante (div `.uk-akt` present — grep `darfEntscheiden && <div className=\"uk-akt` dans modules/statistik/components/WirtschaftCockpit.jsx — ou indice `.hint` « Nur Geschäftsführung … » absent, grep `!darfEntscheiden &&`), et fabriquer une proposition pour l apprendre laisserait dans le monde un objet que ce profil ne peut plus retirer (une proposition ne disparait jamais, en-tete de modules/statistik/entscheidungen.js). PRECONDITION MANQUANTE : une Entscheidung, quelle qu elle soit, sur une Baustelle du tableau. L ancre jumelle `statistiker-entscheidung-vorschlagen` de CE lot la poserait sous la marque « " + MARKE + " » — MAIS SA REUSSITE N EST PAS ACQUISE : `vorschlagen` est sous la meme garde `torWache(\"entscheidung\")` que `korrigieren` (grep dans entscheidungen.js), et ce profil n a pas le domaine ; l ecran la laisse cliquer, la porte la refusera. Si elle echoue, la precondition doit venir d un profil qui a le domaine (master, chefin, teamleiter — lib/roles.js, grep `Entscheidungen umsetzen`), et ce lot ne la pose pas a sa place" };
    }

    // 2. NOTRE proposition, ET ENCORE CORRIGEABLE. Jamais celle du monde.
    //
    //  REJOUER NE DUPLIQUE PAS : on cherche d abord le depot des laufs
    //  precedents, reconnaissable a la marque `BE-ST2` dans le `massnahme`.
    //  Mais « bleu » ne dit PAS « encore a corriger » : la pastille est verte
    //  pour « Wirkung bestätigt », rouge pour « Ohne Wirkung » et
    //  « Abgelehnt », BLEUE POUR TOUT LE RESTE — grep `"wchip " + (e.status ===`
    //  dans modules/statistik/components/WirtschaftCockpit.jsx —, tandis que
    //  la porte borne la correction au seul statut de naissance (modules/
    //  statistik/entscheidungen.js, grep `Nur ein noch nicht geprüfter`). Un
    //  gf ou un teamleiter du balayage peut avoir fait avancer notre
    //  proposition d hier : elle porte alors notre marque, une pastille encore
    //  bleue, et plus aucun bouton « ✏ ».
    //
    //  DEUX MESURES, ET AUCUNE CAUSE AFFIRMEE.
    //   · `korrigierbar` — presence du « ✏ » dans `.uk-akt`. Sans ambiguite
    //     sur une carte BLEUE : l autre « ✏ » du fichier (grep
    //     `Messung korrigieren`) n est rendu que pour « Wirkung bestätigt » et
    //     « Ohne Wirkung », donc sur pastille verte ou rouge, que ce filtre a
    //     deja ecartees.
    //   · `nochAmAnfang` — la carte porte-t-elle ENCORE son statut de
    //     naissance ? Lu SANS lire un mot allemand : le premier pas du verlauf
    //     est celui de la naissance et passe par le MEME `tt()` que la
    //     pastille, quelle que soit la langue du profil (six sont possibles).
    //     Egalite des deux textes = la carte n a pas bouge. Pas de verlauf
    //     rendu = un seul pas = naissance (grep `(e.verlauf || []).length > 1`).
    //     La pastille est mise en CAPITALES par la feuille : on compare donc
    //     sans la casse. RESERVE ASSUMEE : une capitalisation CSS rend « ß »
    //     par « SS » et la comparaison echouerait sur un statut qui en
    //     porterait un — aucun des huit statuts allemands n en a, et si une
    //     traduction en portait un, la carte serait lue « a bougé » et la
    //     recette AJOUTERAIT une proposition marquee de plus. Jamais une
    //     suppression, et `vorbedingung` imprime les deux textes compares.
    //
    //  POURQUOI LES DEUX, ET PAS LE SEUL « ✏ ». Une carte marquee, encore a
    //  sa naissance et DEPOURVUE du « ✏ » est exactement le defaut que cette
    //  ancre traque. Sur le seul « ✏ » elle serait requalifiee en silence en
    //  « carte avancee », une proposition neuve serait posee, et le defaut ne
    //  serait ecrit nulle part. Elle RESTE donc dans `meine` et le motif du
    //  `!korrKnopf` la fait voir. Ne sortent que les cartes qui ont VRAIMENT
    //  quitte leur naissance — et meme pour celles-la, `vorbedingung` dit ce
    //  qui a ete LU (pastille, premier pas du verlauf) sans nommer qui les a
    //  fait avancer : la recette ne l a pas mesure.
    const korrigierbar = (k) => (k.knoepfe || []).some((b) => b.text.startsWith("✏"));
    const nochAmAnfang = (k) => {
      const erster = ((k.verlauf || [])[0] || "").toLowerCase();
      if (!erster) return true;                     // un seul pas : la naissance
      const chip = String(k.statusWort || "").toLowerCase();
      return !!chip && erster.startsWith(chip);
    };
    const markiert = liste.karten.filter((k) => k.massnahme.startsWith(MARKE) && k.statusFarbe === "blue");
    const weitergerueckt = markiert.filter((k) => !korrigierbar(k) && !nochAmAnfang(k));
    const bleiben = markiert.filter((k) => !weitergerueckt.includes(k));
    // La carte corrigeable d abord ; a defaut, la carte marquee qui est restee
    // a sa naissance sans porter le bouton — c est le defaut, il se montre.
    let meine = bleiben.filter(korrigierbar);
    const defektKarten = !meine.length && bleiben.length ? bleiben : [];
    if (defektKarten.length) meine = defektKarten;
    let vorbedingung = defektKarten.length
      ? `aucune ecriture : ${defektKarten.length} proposition(s) de ce lot sont encore a leur statut de naissance (pastille = premier pas du verlauf) et NE PORTENT PAS le « ✏ » — ${defektKarten.map((k) => `« ${k.massnahme} » pastille « ${k.statusWort} », premier pas du verlauf « ${(k.verlauf || [])[0] || "aucun pas rendu"} »`).join(" ; ")}. C est le defaut meme que cette ancre traque : la recette ne pose donc RIEN de neuf et le fait voir tel quel`
      : "aucune : une proposition de ce lot attendait deja sa correction — depot d un lauf precedent, relu et NON duplique (ausTourVorher)";
    if (!meine.length) {
      const marke = massnahmeMarke(tag);
      const nummer = naechsteNummer(liste.karten.map((k) => k.massnahme), marke);
      const massnahme = `${marke} #${nummer}`;
      const formAuf = await vorschlagFormOeffnen(page);
      if (!formAuf.ok) return { statut: "BLOCKED", lu: { ziel, entscheidungen: liste }, grund: `aucune proposition de ce lot a corriger, et le formulaire de proposition ne s ouvre pas : ${formAuf.grund}` };
      await warteBis(() => entscheidungenLesen(page), (x) => !!x && x.neuFormOffen, { sekunden: 12, pas: 300 });
      const gefuellt = await vorschlagFuellen(page, {
        problem: `${MARKE} Vorbedingung der Korrektur (${tag})`,
        massnahme, verantwortlich: `${MARKE} Statistiker (BE-Lauf)`,
        bereich: "sonstiges", potenzialKosten: "10", vertrauen: "niedrig", frist: monatsEnde(tag),
      });
      if (!gefuellt.ok) return { statut: "BLOCKED", lu: { ziel, gefuellt }, grund: `impossible de fabriquer la proposition a corriger (${gefuellt.fehlt.join(", ")})` };
      await warten(250);
      const ab = await vorschlagAbsenden(page);
      if (!ab.ok) return { statut: "BLOCKED", lu: { ziel }, grund: `impossible de fabriquer la proposition a corriger : ${ab.grund}` };
      const kam = await warteBis(() => entscheidungenLesen(page),
        (x) => !!x && x.karten.some((k) => k.massnahme === massnahme), { sekunden: 45 });
      if (!kam.ok) {
        const toast = await toastsWort(page);
        return { statut: "BLOCKED", lu: { ziel, massnahme, toasts: toast },
          grund: `la proposition fabriquee pour cette ancre n est pas apparue 45 s apres « Vorschlagen »${toast ? ` ; l ecran dit : « ${toast} »` : ""}` };
      }
      liste = kam.letzte;
      meine = liste.karten.filter((k) => k.massnahme === massnahme);
      // LE CHEMIN D ECRITURE DE CETTE ANCRE, DIT MOT POUR MOT. On AJOUTE une
      // proposition marquee `BE-ST2` ; on ne supprime, n annule ni n ecrase
      // rien du monde de la campagne. Et on ne nomme PAS le coupable quand
      // une carte a avance : la recette a lu une pastille et un verlauf, pas
      // un acteur.
      vorbedingung = weitergerueckt.length
        ? `la ou les propositions de ce lot deja posees sur « ${ziel.baustelle} » ont QUITTE leur statut de naissance — lu a l ecran : ${weitergerueckt.map((k) => `« ${k.massnahme} » pastille « ${k.statusWort} » contre premier pas du verlauf « ${(k.verlauf || [])[0] || "aucun pas rendu"} »`).join(" ; ")} — et l ecran leur a retire le « ✏ », la porte bornant la correction au seul statut de naissance (modules/statistik/entscheidungen.js, grep \`Nur ein noch nicht geprüfter\`). QUI les a fait avancer n est PAS mesure par cette recette. Elle a donc AJOUTE une proposition neuve sous son propre nom (« ${massnahme} ») pour avoir quoi corriger : un ajout marque, aucune suppression`
        : `aucune proposition de ce lot n existait sur « ${ziel.baustelle} » : la recette en a AJOUTE une sous son propre nom (« ${massnahme} ») pour avoir quoi corriger — un ajout marque, aucune suppression`;
    }

    const karte = meine[0];
    const korrKnopf = karte.knoepfe.find((b) => b.text.startsWith("✏"));
    if (!korrKnopf) {
      return { statut: "BLOCKED", lu: {
        vorbedingung,
        baustelle: ziel.baustelle,
        karte: { massnahme: karte.massnahme, pastille: `${karte.statusFarbe} (${karte.statusWort})`, akt_block: karte.aktBlock,
          erster_verlaufschritt: (karte.verlauf || [])[0] || null, noch_am_anfang: nochAmAnfang(karte),
          knoepfe: karte.knoepfe.map((b) => b.text) },
        hinweis_auf_der_karte: karte.hinweis,
        ...rechtLu,
      },
      // DEUX CHEMINS MENENT ICI, ET LE MOTIF NE CHOISIT PAS A LEUR PLACE :
      // une carte que la recette VIENT de poser (donc nee a l instant), ou
      // une carte marquee d un lauf precedent restee a son statut de
      // naissance (etape 2, `defektKarten`). Dans les deux cas la carte est
      // a sa naissance : l absence du bouton ne vient pas du statut. Le motif
      // imprime ce qui a ete lu et nomme les deux causes possibles.
      grund: "le bloc d actions `.uk-akt` existe sur cet ecran, mais cette proposition de ce lot — encore a son statut de naissance, pastille et premier pas du verlauf imprimes dans `lu.karte` — ne porte pas « ✏ Vorschlag korrigieren ». Le bouton est rendu dans le bloc du droit (modules/statistik/components/WirtschaftCockpit.jsx, grep `darfEntscheiden && <div className=\"uk-akt`, droit pris par grep `darfEntscheiden = darfSchreiben`) ET borne au statut de naissance (grep `Vorschlag korrigieren`). Puisque le statut est bien celui de la naissance, il reste deux causes : le droit `entscheidung` tombe entre la lecture qui a rendu `.uk-akt` present et celle-ci, ou un rendu que ce motif fait voir tel quel. A NOTER, contre ce que ce lot affirmait le 17.09 : la porte n est PAS ouverte — `korrigieren` est sous l enveloppe `torWache(\"entscheidung\")` (modules/statistik/entscheidungen.js, grep) qui leve avant la methode (lib/storage.js, grep `const fehler=wache(name)`)"
        + (karte.hinweis ? ` ; la carte affiche : « ${karte.hinweis} »` : "") };
    }

    // 3. LE GESTE COMPLET, pour le jour ou la porte s ouvre.
    const neuerText = `${karte.massnahme} · korrigiert`;
    const grundText = GRUND(`Korrektur des Vorschlags ${tag}`, "statistiker-entscheidung-korrigieren");
    const verlaufVorher = karte.verlauf.length;

    const klick = await page.evaluate((m) => {
      const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const ohne = (s) => nu(s).replace(/️/g, "");
      const s = [...document.querySelectorAll("section.sec")]
        .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === "✅");
      const k = s && [...s.querySelectorAll(".uk-karte")].find((x) => nu((x.querySelector(".uk-name") || {}).innerText) === m);
      if (!k) return { ok: false, grund: "la carte a corriger n est plus a l ecran" };
      const b = [...k.querySelectorAll(".uk-akt button")].find((x) => nu(x.innerText).startsWith("✏"));
      if (!b) return { ok: false, grund: "le bouton « ✏ Vorschlag korrigieren » a disparu de la carte" };
      if (b.disabled) return { ok: false, grund: "le bouton « ✏ Vorschlag korrigieren » est ferme" };
      b.scrollIntoView({ block: "center", behavior: "instant" });
      b.click();
      return { ok: true, libelle: nu(b.innerText) };
    }, karte.massnahme);
    if (!klick.ok) return { statut: "FAIL", lu: { vorbedingung, karte }, grund: klick.grund };

    const formDa = await warteBis(() => entscheidungenLesen(page),
      (x) => !!x && x.karten.some((k) => k.massnahme === karte.massnahme && k.korrFormOffen), { sekunden: 12, pas: 300 });
    if (!formDa.ok) {
      return { statut: "FAIL", lu: { vorbedingung, karte, entscheidungen: formDa.letzte },
        grund: "le clic sur « ✏ Vorschlag korrigieren » n a ouvert aucun formulaire pre-rempli (.fgrid absent de la carte)" };
    }

    const gefuellt = await page.evaluate(({ m, t }) => {
      const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const ohne = (s) => nu(s).replace(/️/g, "");
      const s = [...document.querySelectorAll("section.sec")]
        .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === "✅");
      const k = s && [...s.querySelectorAll(".uk-karte")].find((x) => nu((x.querySelector(".uk-name") || {}).innerText) === m);
      const f = k && k.querySelector(".fgrid");
      if (!f) return { ok: false, grund: "le formulaire de correction n est plus ouvert" };
      // Ordre du JSX du formulaire de correction — grep `korrForm && korrForm.id`
      // dans modules/statistik/components/WirtschaftCockpit.jsx : [0] Problem,
      // [1] « Entscheidung / Maßnahme », [2] Verantwortlich, puis la Frist, qui
      // n est pas un `input[type=text]` (DatumFeld) et sort donc du filtre.
      // On vise par le RANG et non par le libelle : celui-ci passe par `tt()`.
      const texte = [...f.querySelectorAll("input")].filter((i) => !i.type || i.type === "text");
      const el = texte[1];
      if (!el) return { ok: false, grund: "le champ « Entscheidung / Maßnahme » est absent du formulaire de correction" };
      const vorher = el.value;
      el.scrollIntoView({ block: "center", behavior: "instant" });
      el.focus();
      Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set.call(el, t);
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return { ok: true, vorher, felder: texte.map((i) => i.value) };
    }, { m: karte.massnahme, t: neuerText });
    if (!gefuellt.ok) return { statut: "FAIL", lu: { vorbedingung, karte }, grund: gefuellt.grund };
    await warten(250);

    // « Korrigieren » ouvre une question. On verifie d abord qu aucune boite
    // ne trainait : la boite qui apparaitra sera alors la NOTRE, et le motif
    // de cette recette ne partira pas confirmer le geste d une autre ancre.
    const frei = await keineFrageOffen(page);
    if (!frei.ok) return { statut: "BLOCKED", lu: { vorbedingung, karte, fremde_frage: frei.frage }, grund: frei.grund };

    const ab = await page.evaluate((m) => {
      const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const ohne = (s) => nu(s).replace(/️/g, "");
      const s = [...document.querySelectorAll("section.sec")]
        .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === "✅");
      const k = s && [...s.querySelectorAll(".uk-karte")].find((x) => nu((x.querySelector(".uk-name") || {}).innerText) === m);
      const b = k && k.querySelector(".fgrid .fakt button.btn-prim");
      if (!b) return { ok: false, grund: "le bouton de confirmation du formulaire de correction est absent" };
      if (b.disabled) return { ok: false, grund: "le bouton de confirmation du formulaire de correction est ferme" };
      b.scrollIntoView({ block: "center", behavior: "instant" });
      b.click();
      return { ok: true, libelle: nu(b.innerText) };
    }, karte.massnahme);
    if (!ab.ok) return { statut: "FAIL", lu: { vorbedingung, karte }, grund: ab.grund };

    const boite = await frageAbwarten(page);
    if (!boite.ok) {
      // Un silence peut venir de la porte qui aurait perdu son motif
      // obligatoire, ou d une validation client qui a refuse la saisie trois
      // secondes plus tot. Les deux ne s accusent pas de la meme chose : on
      // releve ce que l ecran a dit avant de trancher.
      const t = await toastsWort(page);
      return { statut: "FAIL", lu: { vorbedingung, karte, geklickt: ab.libelle, toasts: t },
        grund: t
          ? `la correction a ete refusee avant toute question : l ecran dit « ${t} »`
          : "la correction n a ouvert AUCUNE boite « Grund der Korrektur? (Pflicht) » et l ecran n a rien dit : le motif obligatoire de la fiche n est pas demande" };
    }
    const ja = await frageBestaetigen(page, grundText);
    if (!ja.ok) { await frageAbbrechen(page); return { statut: "FAIL", lu: { vorbedingung, karte, frage: boite.letzte }, grund: ja.grund }; }

    const kam = await warteBis(() => entscheidungenLesen(page),
      (x) => !!x && x.karten.some((k) => k.massnahme === neuerText), { sekunden: 45 });
    const toast = await toastsWort(page);
    if (!kam.ok) {
      return { statut: "FAIL", lu: { vorbedingung, karte, neuerText, entscheidungen: kam.letzte, frage: boite.letzte, toasts: toast },
        grund: `la carte ne porte pas le texte corrige « ${neuerText} » 45 s apres la confirmation`
          + (toast ? ` ; l ecran dit : « ${toast} »` : "") };
    }
    const nachKarte = kam.letzte.karten.find((k) => k.massnahme === neuerText);
    if (nachKarte.statusFarbe !== "blue") {
      return { statut: "FAIL", lu: { vorbedingung, karte: nachKarte },
        grund: `la correction a change le STATUT de la proposition (pastille « ${nachKarte.statusWort} ») : la fiche dit que rien d autre ne bouge` };
    }
    if (nachKarte.verlauf.length <= verlaufVorher) {
      return { statut: "FAIL", lu: { vorbedingung, verlauf_vorher: verlaufVorher, verlauf_nachher: nachKarte.verlauf },
        grund: `le verlauf de la carte ne compte pas un pas de plus apres la correction (${verlaufVorher} avant, ${nachKarte.verlauf.length} apres)` };
    }

    const neu = await neuLaden(page);
    if (!neu.ok) return { statut: "FAIL", lu: { vorbedingung, karte: nachKarte }, grund: neu.grund };
    const zurueck = await zumCockpit(page, o);
    if (!zurueck.ok) return { statut: "FAIL", lu: { vorbedingung, karte: nachKarte }, grund: zurueck.grund };
    const auf2 = await detailOeffnen(page, ziel.baustelle);
    if (!auf2.ok) return { statut: "FAIL", lu: { vorbedingung, karte: nachKarte }, grund: auf2.grund };
    const nachLaden = await warteBis(() => entscheidungenLesen(page),
      (x) => !!x && x.karten.some((k) => k.massnahme === neuerText), { sekunden: 30 });
    if (!nachLaden.ok) {
      return { statut: "FAIL", lu: { vorbedingung, neuerText, nachher: nachLaden.letzte, schreibungen: neu.schreibungen },
        grund: `le texte corrige a ete relu a l ecran puis a disparu au rechargement : l ecriture n a pas ete gardee` };
    }

    return { statut: "PASS", lu: {
      vorbedingung,
      baustelle: ziel.baustelle,
      massnahme_vorher: karte.massnahme,
      massnahme_nachher: neuerText,
      feld_vorher_im_formular: gefuellt.vorher,
      frage: boite.letzte ? boite.letzte.titel : null,
      grund_gepostet: grundText,
      pastille_unveraendert: `${nachKarte.statusFarbe} (${nachKarte.statusWort})`,
      verlauf: { vorher: verlaufVorher, nachher: nachKarte.verlauf.length, zeilen: nachKarte.verlauf },
      nach_neuladen: nachLaden.letzte.karten.find((k) => k.massnahme === neuerText).massnahme,
      wartezeit_s: kam.gewartet_s,
    } };
  },

  // ----------------------------------------------------------
  //  S155 · Wirtschafts-Cockpit › Wirtschafts-Regeln ändern.
  //
  //  Fiche : section « WIRTSCHAFTS-REGELN » → « ✏ Regeln ändern » →
  //  formulaire des cinq reglages. La porte `wirtschaftRegelnRepository
  //  .setzen` valide chaque seuil et refuse une echelle inversee (Orange
  //  sous Grün). Aucune cloche a ce geste ; l effet est immediat et global.
  //
  //  CE QUE L ANCRE CHANGE, ET CE QU ELLE NE CHANGE PAS. Elle releve « Grün
  //  ab Marge » d un demi-point, et RIEN d autre. Abaisser l Orange
  //  repeindrait des Baustellen en ROUGE, et une Baustelle rouge sans
  //  Entscheidung fait partir une cloche « wichtig » a la GF et au
  //  Statistiker (§P) : ce lot ne fabrique pas de fausses alertes dans la
  //  boite de quelqu un. Monter le vert ne peut, au pire, que faire passer
  //  un vert en ORANGE le temps de la mesure — et aucune alarme ne nait
  //  d un orange (wirtschaft.js l.409-427).
  //
  //  LE SEUIL D ORIGINE SE RELEVE DANS LE FORMULAIRE, JAMAIS AU PANNEAU.
  //  « Grün ab Marge » s affiche par `prozent()`, qui tranche a une decimale :
  //  un seuil stocke a 12,25 % se lit « 12,3 % ». Reposer ce 12,3 deplacerait
  //  le reglage partage de cinq centiemes a chaque lauf, et le controle ne
  //  pourrait pas le voir — il compare un affichage a un affichage. L ancre
  //  PHOTOGRAPHIE donc les cinq reglages dans le formulaire (valeurs stockees,
  //  non arrondies) AVANT toute ecriture, monte le vert d un demi-point a
  //  partir de ce chiffre-la, et repose exactement ce chiffre-la.
  //
  //  PUIS ELLE REND LE REGLAGE, SUR TOUS LES CHEMINS DE SORTIE. Chaque sortie
  //  posterieure a l ecriture — y compris les FAIL et un rechargement qui
  //  tourne mal — passe par la meme remise en etat, verifiee au chiffre
  //  STOCKE. Si la remise echoue, le verdict est FAIL et les cinq valeurs a
  //  re-saisir sont IMPRIMEES dans `lu` : rien ne se perd en silence.
  // ----------------------------------------------------------
  "statistiker-wirtschaftsregeln-aendern": async (page, o) => {
    await anfangLot(page);
    const cockpit = await zumCockpit(page, o);
    if (!cockpit.ok) return { statut: "BLOCKED", grund: cockpit.grund };

    const vorher = await warteBis(() => regelnLesen(page), (x) => !!x, { sekunden: 25, pas: 500 });
    if (!vorher.ok) return { statut: "BLOCKED", grund: "la section ⚙ WIRTSCHAFTS-REGELN n est pas rendue sur l ecran Rentabilität" };
    const r0 = vorher.letzte;
    if (r0.margeGruen == null || r0.margeOrange == null) {
      return { statut: "FAIL", lu: { regeln: r0 },
        grund: `le panneau des Regeln ne rend pas deux seuils lisibles (« ${r0.fakten.join(" · ")} »)` };
    }
    if (!r0.aendernKnopf) {
      return { statut: "BLOCKED", lu: { regeln: r0 },
        grund: `l ecran n offre pas « ✏ Regeln ändern » : le domaine « kosten » est refuse a ce profil (modules/statistik/components/WirtschaftCockpit.jsx, grep \`darfRegeln = darfSchreiben\`, domaine « kosten » ; les deux boutons sont sous grep \`{darfRegeln && <button\`)`
          + (r0.kein_recht ? ` ; l ecran affiche : « ${r0.kein_recht} »` : "") };
    }

    // LA VALEUR EXACTE, AVANT TOUTE ECRITURE. Le panneau arrondit a une
    // decimale ; le formulaire porte le chiffre stocke.
    const foto = await regelnFotografieren(page);
    if (!foto.ok) {
      // On ne laisse pas l ecran en mode saisie derriere une sortie seche :
      // la photographie a pu ouvrir « ✏ Regeln ändern » avant d echouer.
      await regelFormAbbrechen(page);
      return { statut: "BLOCKED", lu: { regeln: r0, photographie: foto },
        grund: `${foto.grund} — un reglage partage qu on ne sait pas relire exactement ne se touche pas` };
    }
    const w0 = foto.werte;

    const neuerGruen = Math.round((w0.margeGruen + 0.5) * 100) / 100;

    // TOUTE SORTIE POSTERIEURE A L ECRITURE PASSE PAR ICI. Le seuil d origine
    // est repose, puis RELU DANS LE FORMULAIRE — donc au chiffre stocke, pas
    // a l affichage. Ce qui n a pas pu etre rendu est imprime en clair.
    const zurueckgeben = async (statut, lu, grund = null) => {
      const gesetztZurueck = await regelSetzen(page, { margeGruen: w0.margeGruen });
      if (!gesetztZurueck.ok) await regelFormAbbrechen(page);
      const kontrolle = gesetztZurueck.ok ? await regelnFotografieren(page) : { ok: false, grund: gesetztZurueck.grund };
      // LE CHIFFRE EST RENDU — ET L ECRAN EST RENDU AVEC LUI. Deux conditions,
      // pas une : la valeur stockee doit etre celle du depart, ET le
      // formulaire ouvert pour la relire doit s etre referme. 23.09 : le
      // second drapeau existait, il n entrait dans aucun predicat, et un PASS
      // pouvait sortir en laissant « ✏ Regeln ändern » ouvert en saisie sur
      // un reglage partage de la campagne.
      const wertZurueck = !!(gesetztZurueck.ok && kontrolle.ok && gleich(kontrolle.werte.margeGruen, w0.margeGruen, 1e-9));
      const formularZu = !!(kontrolle.ok && kontrolle.formular_geschlossen !== false);
      const gut = wertZurueck && formularZu;
      const wieder = { auf: w0.margeGruen, gelesen_im_formular: kontrolle.ok ? kontrolle.werte : null,
        formular_geschlossen: kontrolle.ok ? kontrolle.formular_geschlossen : null, vollstaendig: gut };
      if (gut) {
        const fertig = { statut, lu: { ...lu, wiederherstellung: wieder } };
        if (grund) fertig.grund = grund;
        return fertig;
      }
      return { statut: "FAIL",
        lu: { ...lu, wiederherstellung: wieder, toasts_der_wiederherstellung: gesetztZurueck.toasts || null },
        grund: (grund ? `${grund} ; ` : "")
          + (wertZurueck
            ? `le seuil d origine a bien ete repose (« Grün ab Marge » ${w0.margeGruen} %), mais le formulaire « ✏ Regeln ändern » est RESTE OUVERT en mode saisie apres deux « Abbrechen ». A FERMER A LA MAIN avant tout autre geste sur ces reglages : ecran Statistik › Rentabilität, section ⚙ WIRTSCHAFTS-REGELN, bouton « Abbrechen » du formulaire. Aucune valeur n a ete changee — les cinq reglages lus sont Grün ${w0.margeGruen} %, Orange ${w0.margeOrange} %, Qualität ${w0.qualitaetMin} %, Verwaltungs-Methode « ${w0.verwaltungMethode} », Verwaltungs-Wert ${w0.verwaltungWert}`
            : `la fonction a ete jouee, mais le seuil d origine n a PAS pu etre repose : « Grün ab Marge » est reste a ${neuerGruen} % et doit etre ramene A LA MAIN a ${w0.margeGruen} % dans « ✏ Regeln ändern » (ecran Statistik › Rentabilität, section ⚙ WIRTSCHAFTS-REGELN ; les autres reglages trouves, a laisser tels quels : Orange ${w0.margeOrange} %, Qualität ${w0.qualitaetMin} %, Verwaltungs-Methode « ${w0.verwaltungMethode} », Verwaltungs-Wert ${w0.verwaltungWert})`)
          + (gesetztZurueck.grund ? ` ; ${gesetztZurueck.grund}` : "")
          + (kontrolle.ok ? "" : ` ; ${kontrolle.grund || "la relecture du formulaire a echoue"}`) };
    };

    const gesetzt = await regelSetzen(page, { margeGruen: neuerGruen });
    if (!gesetzt.ok) {
      // Rien n a ete ecrit : il n y a rien a rendre. On referme seulement le
      // formulaire, pour ne pas laisser l ecran en mode saisie derriere soi.
      await regelFormAbbrechen(page);
      return { statut: gesetzt.grund && /refuse a ce profil/.test(gesetzt.grund) ? "BLOCKED" : "FAIL",
        lu: { regeln_vorher: r0.fakten, werte_vorher: w0, versuch: neuerGruen, lu: gesetzt.lu, toasts: gesetzt.toasts },
        grund: gesetzt.grund };
    }
    if (!gleich(gesetzt.nachher.margeGruen, neuerGruen, 0.051)) {
      return await zurueckgeben("FAIL", { regeln_vorher: r0.fakten, werte_vorher: w0, regeln_nachher: gesetzt.nachher, erwartet: neuerGruen, toasts: gesetzt.toasts },
        `le panneau affiche « Grün ab Marge: ${gesetzt.nachher.margeGruen} % » alors que ${neuerGruen} % vient d etre enregistre`);
    }
    if (!gleich(gesetzt.nachher.margeOrange, w0.margeOrange, 0.051) || !gleich(gesetzt.nachher.qualitaetMin, w0.qualitaetMin, 0.051)) {
      return await zurueckgeben("FAIL", { regeln_vorher: r0.fakten, werte_vorher: w0, regeln_nachher: gesetzt.nachher },
        "l enregistrement d un seul seuil a deplace les autres : Orange et Qualität devaient rester intacts");
    }

    // LE SERVEUR A-T-IL GARDE ?
    const neu = await neuLaden(page);
    if (!neu.ok) return await zurueckgeben("FAIL", { regeln_vorher: r0.fakten, werte_vorher: w0 }, neu.grund);
    const zurueck = await zumCockpit(page, o);
    if (!zurueck.ok) return await zurueckgeben("FAIL", { regeln_vorher: r0.fakten, werte_vorher: w0 }, zurueck.grund);
    const nachLaden = await warteBis(() => regelnLesen(page), (x) => !!x && !x.formOffen, { sekunden: 25, pas: 500 });
    if (!nachLaden.ok || !gleich(nachLaden.letzte.margeGruen, neuerGruen, 0.051)) {
      return await zurueckgeben("FAIL",
        { regeln_vorher: r0.fakten, werte_vorher: w0, sofort: gesetzt.nachher, nach_neuladen: nachLaden.letzte, schreibungen: neu.schreibungen },
        `le seuil « Grün ab Marge: ${neuerGruen} % » a ete relu a l ecran puis a disparu au rechargement : l ecriture n a pas ete gardee`);
    }

    return await zurueckgeben("PASS", {
      regeln_vorher: r0.fakten,
      werte_vorher_aus_dem_formular: w0,
      panel_rundet_den_gruen_schwellwert: foto.panel_rundet,
      geaendert: { feld: "margeGruen", von: w0.margeGruen, auf: neuerGruen },
      unveraendert: { margeOrange: w0.margeOrange, qualitaetMin: w0.qualitaetMin,
        verwaltungMethode: w0.verwaltungMethode, verwaltungWert: w0.verwaltungWert },
      panneau_nach_dem_speichern: gesetzt.nachher.fakten,
      toasts: gesetzt.toasts,
      nach_neuladen: nachLaden.letzte.fakten,
      warum_nur_gruen: "abaisser « Orange ab Marge » repeindrait des Baustellen en rouge, et une Baustelle rouge sans Entscheidung envoie une cloche « wichtig » a la GF et au Statistiker (§P) ; monter le vert ne cree aucune alarme",
      schreibungen: neu.schreibungen,
    });
  },

  // ----------------------------------------------------------
  //  S156 · Wirtschafts-Cockpit › Wirtschafts-Regeln auf Standard
  //  zurücksetzen.
  //
  //  Fiche : « ↺ Auf Standard zurücksetzen » → `frage()` avec `gefahr:true`
  //  et motif OBLIGATOIRE, la boite affichant AVANT les valeurs actuelles.
  //  La porte EFFACE la clef au lieu d y recopier le standard, refuse si
  //  les reglages y sont deja (« Die Regeln stehen bereits auf dem Haus-
  //  Standard »), et envoie une cloche au Statistiker ET a la GF.
  //
  //  LE MONDE D ABORD, LE VERT ENSUITE.
  //
  //  L EFFACEMENT EMPORTE CINQ REGLAGES, PAS TROIS. `zuruecksetzen` ne
  //  recopie pas le standard : elle EFFACE la clef entiere. Partent donc avec
  //  les trois marges la Verwaltungs-Methode et son montant — et ceux-la
  //  posent une Pauschale sur CHAQUE Baustelle (verwaltungsPauschale,
  //  wirtschaft.js l.441-465). Une maison reglee sur « 2 % vom Erlös » avec
  //  les marges au standard n est PAS au standard : la lire ainsi, c est
  //  effacer sa regle en croyant ne rien toucher, et changer durablement la
  //  rentabilite de tous les chantiers. `amStandard` compare donc les CINQ.
  //
  //  ON PHOTOGRAPHIE AVANT DE TOUCHER, ET DANS LE FORMULAIRE. Le panneau au
  //  repos arrondit les marges (`prozent()`, une decimale) et traduit le
  //  libelle des Verwaltungskosten : il ne permet aucune remise en etat
  //  exacte. Les cinq valeurs sont relevees dans « ✏ Regeln ändern », qui
  //  porte les chiffres stockes, et le formulaire est referme sans
  //  enregistrer. Si cette photographie echoue, l ancre rend BLOCKED et ne
  //  touche a RIEN : un reglage partage qu on ne sait pas relire exactement
  //  ne s efface pas.
  //
  //  TOUTE SORTIE POSTERIEURE A LA PREMIERE ECRITURE — l ecart fabrique comme
  //  le retour lui-meme, les FAIL comme le PASS — passe par la meme remise en
  //  etat : elle relit les cinq valeurs actuelles, et ne reecrit que si elles
  //  different de la photographie. `lu.wiederherstellung` dit ce qui a ete
  //  rendu et ce qui ne l a pas ete ; un echec est un FAIL qui imprime les
  //  cinq chiffres a re-saisir.
  //
  //  CE QUE CETTE ANCRE NE SAIT PAS RENDRE, ET LE DIT. Le standard porte un
  //  sixieme champ, `prognoseHorizontTage` : aucun champ de l ecran ne le
  //  rend, aucun code ne le lit (une seule autre occurrence dans tout le
  //  depot, le semis de la demo-monde), et l effacement l emporte comme le
  //  reste. S il differait du standard, il serait perdu sans recours. Le
  //  rapport le nomme dans `lu.nicht_wiederherstellbar`.
  // ----------------------------------------------------------
  "statistiker-wirtschaftsregeln-reset": async (page, o, g) => {
    await anfangLot(page);
    const tag = tagVon(g);
    const cockpit = await zumCockpit(page, o);
    if (!cockpit.ok) return { statut: "BLOCKED", grund: cockpit.grund };

    const gelesen = await warteBis(() => regelnLesen(page), (x) => !!x, { sekunden: 25, pas: 500 });
    if (!gelesen.ok) return { statut: "BLOCKED", grund: "la section ⚙ WIRTSCHAFTS-REGELN n est pas rendue sur l ecran Rentabilität" };
    const r0 = gelesen.letzte;
    if (!r0.resetKnopf) {
      return { statut: "BLOCKED", lu: { regeln: r0 },
        grund: `l ecran n offre pas « ↺ Auf Standard zurücksetzen » : le domaine « kosten » est refuse a ce profil (modules/statistik/components/WirtschaftCockpit.jsx, grep \`darfRegeln = darfSchreiben\`, domaine « kosten » ; les deux boutons sont sous grep \`{darfRegeln && <button\`)`
          + (r0.kein_recht ? ` ; l ecran affiche : « ${r0.kein_recht} »` : "") };
    }

    // LES CINQ VALEURS EXACTES, AVANT LA MOINDRE ECRITURE.
    const foto = await regelnFotografieren(page);
    if (!foto.ok) {
      // Meme raison que dans `…-aendern` : rien n a ete ecrit, mais le
      // formulaire a pu rester ouvert, et on le referme avant de sortir.
      await regelFormAbbrechen(page);
      return { statut: "BLOCKED", lu: { regeln: r0, photographie: foto },
        grund: `${foto.grund} — l effacement de la clef emporte les cinq reglages, et ce qu on ne sait pas relire exactement, on ne l efface pas` };
    }
    const w0 = foto.werte;
    const funfGleich = (a, b) => !!a && !!b
      && gleich(a.margeGruen, b.margeGruen, 1e-9) && gleich(a.margeOrange, b.margeOrange, 1e-9)
      && gleich(a.qualitaetMin, b.qualitaetMin, 1e-9) && gleich(a.verwaltungWert, b.verwaltungWert, 1e-9)
      && a.verwaltungMethode === b.verwaltungMethode;

    // TOUTE SORTIE POSTERIEURE A LA PREMIERE ECRITURE PASSE PAR ICI. On RELIT
    // d abord les cinq valeurs presentes : si elles sont deja celles de la
    // photographie, on n ecrit rien — sinon on repose les cinq, et on verifie
    // au chiffre stocke. Ce qui n a pas pu etre rendu est imprime en clair.
    const zurueckgeben = async (statut, lu, grund = null) => {
      // UN FORMULAIRE LAISSE OUVERT EST UN ETAT NON RENDU. La photographie
      // ouvre « ✏ Regeln ändern » pour lire les chiffres stockes ; si elle ne
      // le referme pas (deux « Abbrechen » tentes dans le helper), la recette
      // laisse un reglage PARTAGE en mode saisie. Aucune valeur n a bouge,
      // mais c est un etat que la recette a pose et n a pas su defaire : FAIL,
      // et le motif nomme l ecran et le bouton a actionner a la main.
      const formularOffen = (f) => `${grund ? `${grund} ; ` : ""}le formulaire « ✏ Regeln ändern » est RESTE OUVERT en mode saisie apres deux « Abbrechen » : a fermer A LA MAIN sur l ecran Statistik › Rentabilität, section ⚙ WIRTSCHAFTS-REGELN, par le bouton « Abbrechen » du formulaire. Les cinq reglages a y lire, inchanges : Grün ${w0.margeGruen} %, Orange ${w0.margeOrange} %, Qualität ${w0.qualitaetMin} %, Verwaltungs-Methode « ${w0.verwaltungMethode} », Verwaltungs-Wert ${w0.verwaltungWert}${f && f.abbrechen_grund ? ` ; ${f.abbrechen_grund}` : ""}`;

      let jetzt = await regelnFotografieren(page);
      let setz = null;
      if (jetzt.ok && funfGleich(jetzt.werte, w0)) {
        const wieder0 = { noetig: false, gefunden: w0, gelesen_im_formular: jetzt.werte,
          formular_geschlossen: jetzt.formular_geschlossen,
          bemerkung: "les cinq reglages presents sont exactement ceux qui ont ete photographies au depart : rien n a eu a etre repose" };
        if (jetzt.formular_geschlossen === false) {
          return { statut: "FAIL", lu: { ...lu, wiederherstellung: { ...wieder0, vollstaendig: false } },
            grund: formularOffen(jetzt) };
        }
        const fertig = { statut, lu: { ...lu, wiederherstellung: wieder0 } };
        if (grund) fertig.grund = grund;
        return fertig;
      }
      setz = await regelSetzen(page, {
        margeGruen: w0.margeGruen, margeOrange: w0.margeOrange, qualitaetMin: w0.qualitaetMin,
        verwaltungMethode: w0.verwaltungMethode, verwaltungWert: w0.verwaltungWert,
      });
      if (!setz.ok) await regelFormAbbrechen(page);
      jetzt = setz.ok ? await regelnFotografieren(page) : { ok: false, grund: setz.grund };
      const werteZurueck = !!(setz.ok && jetzt.ok && funfGleich(jetzt.werte, w0));
      const formularZu = !!(jetzt.ok && jetzt.formular_geschlossen !== false);
      const gut = werteZurueck && formularZu;
      const wieder = { noetig: true, gefunden: w0, gelesen_im_formular: jetzt.ok ? jetzt.werte : null,
        formular_geschlossen: jetzt.ok ? jetzt.formular_geschlossen : null, vollstaendig: gut,
        bemerkung: "les cinq reglages trouves dans le monde — les trois seuils, la Verwaltungs-Methode et son montant — ont ete reposes par « ✏ Regeln ändern »" };
      if (gut) {
        const fertig = { statut, lu: { ...lu, wiederherstellung: wieder } };
        if (grund) fertig.grund = grund;
        return fertig;
      }
      if (werteZurueck) {
        return { statut: "FAIL",
          lu: { ...lu, wiederherstellung: wieder, standard_des_hauses: REGELN_STANDARD, toasts_der_wiederherstellung: setz ? setz.toasts : null },
          grund: formularOffen(jetzt) };
      }
      return { statut: "FAIL",
        lu: { ...lu, wiederherstellung: wieder, standard_des_hauses: REGELN_STANDARD, toasts_der_wiederherstellung: setz ? setz.toasts : null },
        grund: (grund ? `${grund} ; ` : "")
          + `les reglages trouves dans le monde n ont PAS pu etre reposes. A RE-SAISIR A LA MAIN dans « ✏ Regeln ändern » (ecran Statistik › Rentabilität, section ⚙ WIRTSCHAFTS-REGELN) : Grün ab Marge ${w0.margeGruen} %, Orange ab Marge ${w0.margeOrange} %, Qualitäts-Schwelle ${w0.qualitaetMin} %, Verwaltungs-Methode « ${w0.verwaltungMethode} », Verwaltungs-Wert ${w0.verwaltungWert}`
          + (setz && setz.grund ? ` ; ${setz.grund}` : "")
          + (jetzt.ok ? "" : ` ; ${jetzt.grund || "la relecture du formulaire a echoue"}`) };
    };

    // La precondition : un ecart doit exister, sinon la porte refuse.
    const warAmStandard = amStandard(w0, REGELN_STANDARD);
    let vorbedingung = `aucune : les cinq reglages differaient deja du standard de la maison (Grün ${w0.margeGruen} % / Orange ${w0.margeOrange} % / Qualität ${w0.qualitaetMin} % / Verwaltung « ${w0.verwaltungMethode} » ${w0.verwaltungWert} contre ${REGELN_STANDARD.margeGruen} / ${REGELN_STANDARD.margeOrange} / ${REGELN_STANDARD.qualitaetMin} / « ${REGELN_STANDARD.verwaltungMethode} » ${REGELN_STANDARD.verwaltungWert})`;
    let fabrikiert = null;
    if (warAmStandard) {
      const erhoeht = Math.round((w0.margeGruen + 1) * 100) / 100;
      const pose = await regelSetzen(page, { margeGruen: erhoeht });
      if (!pose.ok || !gleich(pose.nachher.margeGruen, erhoeht, 0.051)) {
        await regelFormAbbrechen(page);
        return { statut: "BLOCKED", lu: { regeln: r0.fakten, werte: w0, versuch: erhoeht, toasts: pose.toasts },
          grund: `les reglages sont deja au standard de la maison — la porte refuserait le retour (modules/statistik/entscheidungen.js, grep \`Die Regeln stehen bereits\`) — et l ecart de controle n a pas pu etre fabrique : ${pose.grund || "le panneau n a pas repris la valeur posee"}` };
      }
      fabrikiert = erhoeht;
      vorbedingung = `les cinq reglages etaient au standard de la maison et la porte aurait refuse le retour : la recette a elle-meme pose l ecart (« Grün ab Marge » ${w0.margeGruen} % → ${erhoeht} %) pour avoir quoi ramener`;
    }

    const vorReset = await regelnLesen(page);
    // On ne confirme jamais une boite qu on n a pas ouverte.
    const frei = await keineFrageOffen(page);
    if (!frei.ok) {
      const lu = { vorbedingung, regeln: vorReset ? vorReset.fakten : null, fremde_frage: frei.frage };
      // Quand rien n a encore ete ecrit, on sort sans rien toucher : ouvrir le
      // formulaire des Regeln pour une remise en etat inutile reviendrait a
      // cliquer sous une modale ouverte par quelqu un d autre.
      return fabrikiert == null ? { statut: "BLOCKED", lu, grund: frei.grund } : await zurueckgeben("BLOCKED", lu, frei.grund);
    }

    const klick = await regelKnopf(page, "↺");
    if (!klick.ok) return await zurueckgeben("BLOCKED", { vorbedingung, regeln: vorReset ? vorReset.fakten : null }, klick.grund);

    const boite = await frageAbwarten(page);
    if (!boite.ok) {
      // Un refus de la porte ne laisse souvent que trois secondes de toast :
      // sans lui, ce rouge accuserait l ecran d avoir perdu sa question alors
      // que c est peut-etre la saisie qui a ete refusee avant elle.
      const t = await toastsWort(page);
      return await zurueckgeben("FAIL", { vorbedingung, regeln: vorReset ? vorReset.fakten : null, toasts: t },
        t ? `« ↺ Auf Standard zurücksetzen » n a ouvert aucune boite et l ecran dit « ${t} » : le geste a ete refuse avant la question`
          : "« ↺ Auf Standard zurücksetzen » n a ouvert AUCUNE boite et l ecran n a rien dit : la fiche exige une question `gefahr:true` avec motif obligatoire, qui affiche AVANT les valeurs actuelles");
    }
    const f = boite.letzte;
    if (!f.hatEingabe) {
      await frageAbbrechen(page);
      return await zurueckgeben("FAIL", { vorbedingung, frage: f },
        "la boite du retour au standard ne demande aucun motif, alors que la porte l exige (modules/statistik/entscheidungen.js, grep `braucht einen Grund` dans `async zuruecksetzen(`)");
    }
    const grundText = GRUND(`Wirtschafts-Regeln auf Standard ${tag}`, "statistiker-wirtschaftsregeln-reset");
    const ja = await frageBestaetigen(page, grundText);
    if (!ja.ok) {
      await frageAbbrechen(page);
      return await zurueckgeben("FAIL", { vorbedingung, frage: f }, ja.grund);
    }

    // Le panneau au repos ne sert qu a ATTENDRE : ses trois chiffres sont
    // arrondis et son libelle de Verwaltungskosten est traduit. Le verdict se
    // prendra sur une photographie.
    const zurueck = await warteBis(() => regelnLesen(page),
      (x) => !!x && !x.formOffen && panelDreiAmStandard(x, REGELN_STANDARD), { sekunden: 45 });
    const toast = await toastsWort(page);
    if (!zurueck.ok) {
      return await zurueckgeben("FAIL",
        { vorbedingung, frage: f, regeln_nachher: zurueck.letzte, toasts: toast, standard: REGELN_STANDARD },
        `le panneau ne redit pas le standard de la maison 45 s apres la confirmation (lu : ${(zurueck.letzte && zurueck.letzte.fakten.join(" · ")) || "rien"})`
          + (toast ? ` ; l ecran dit : « ${toast} »` : ""));
    }

    const neu = await neuLaden(page);
    if (!neu.ok) return await zurueckgeben("FAIL", { vorbedingung, regeln_nachher: zurueck.letzte.fakten }, neu.grund);
    const zurueckSchirm = await zumCockpit(page, o);
    if (!zurueckSchirm.ok) return await zurueckgeben("FAIL", { vorbedingung, regeln_nachher: zurueck.letzte.fakten }, zurueckSchirm.grund);
    const nachLaden = await warteBis(() => regelnLesen(page),
      (x) => !!x && !x.formOffen && panelDreiAmStandard(x, REGELN_STANDARD), { sekunden: 25, pas: 500 });
    if (!nachLaden.ok) {
      return await zurueckgeben("FAIL",
        { vorbedingung, sofort: zurueck.letzte.fakten, nach_neuladen: nachLaden.letzte, schreibungen: neu.schreibungen },
        "le retour au standard a ete relu a l ecran puis a disparu au rechargement : l effacement de la clef n a pas ete garde");
    }
    // LA PREUVE : les CINQ reglages, lus au chiffre stocke, sont ceux de la
    // maison. C est cela que « auf Standard zurückgesetzt » veut dire.
    const nachFoto = await regelnFotografieren(page);
    if (!nachFoto.ok || !amStandard(nachFoto.werte, REGELN_STANDARD)) {
      return await zurueckgeben("FAIL",
        { vorbedingung, standard_des_hauses: REGELN_STANDARD, gelesen_im_formular: nachFoto.ok ? nachFoto.werte : null, schreibungen: neu.schreibungen },
        nachFoto.ok
          ? "le retour a ramene les marges mais PAS les cinq reglages au standard de la maison : la clef n a pas ete effacee en entier"
          : nachFoto.grund);
    }

    return await zurueckgeben("PASS", {
      vorbedingung,
      standard_des_hauses: REGELN_STANDARD,
      werte_vorher_aus_dem_formular: w0,
      ecart_fabrique: fabrikiert,
      regeln_vor_dem_retour: vorReset ? vorReset.fakten : null,
      frage: { titel: f.titel, zeichen: f.zeichen, text: f.text, details: f.details, eingabe_pflicht: f.hatEingabe,
        zeigt_die_aktuellen_werte: !!(f.text && /%/.test(f.text)) },
      grund_gepostet: grundText,
      regeln_nachher: zurueck.letzte.fakten,
      nach_neuladen: nachLaden.letzte.fakten,
      fuenf_werte_nach_dem_retour: nachFoto.werte,
      toasts: toast,
      cloche: "la porte envoie « Wirtschafts-Regeln auf Standard zurückgesetzt » a dispo:statistiker ET dispo:chefin (STATISTIK_ALARM_EMPFAENGER) ; elle n est pas relisible sous ce profil depuis cet ecran",
      nicht_wiederherstellbar: "`prognoseHorizontTage` : l effacement l emporte comme le reste, aucun champ de l ecran ne le rend et aucune photographie ne peut le relever. Il n est lu nulle part dans le code (seule autre occurrence : le semis de la demo-monde), la perte est donc inerte — mais elle est reelle et se nomme ici",
      wartezeit_s: zurueck.gewartet_s,
    });
  },

  // ----------------------------------------------------------
  //  S156 · Kostenmodell › Eigene Kosten erfassen.
  //
  //  Fiche : un cout qu aucune Abteilung ne fait remonter entre dans la
  //  rentabilite par le formulaire « EIGENE KOSTEN ERFASSEN » (Kategorie,
  //  Bezeichnung, Kostenart, Datum, Baustelle, Verteilung, Rhythmus). La
  //  validation client juge sur la regle EFFECTIVE, et la porte
  //  `statistikRepository.eigeneKostenSpeichern` refait la meme validation
  //  plus les gardes role et mois clos.
  //
  //  LES CHOIX DE L ANCRE, ET LEUR RAISON.
  //   · categorie `fremdleistung` — l exemple meme de la fiche (« facture
  //     de sous-traitant »), et une categorie HORS paie : la serrure du
  //     mois clos ne la ferme pas (lib/lohn.js#LOHN_KOSTEN_KATEGORIEN),
  //     et le geste ne depend donc pas de l etat du Monatsabschluss ;
  //   · 1,00 € — le geste doit etre lisible, l argent deplace negligeable ;
  //   · la date du jour du lauf, donc OCTOBRE : le document demande d agir
  //     sur octobre quand le choix existe ;
  //   · verteilung « direkt » sur une Baustelle du monde : la position
  //     AJOUTE un euro, elle n en retire aucun et n efface rien.
  //  Un rejeu du meme jour ne reecrit pas la position deja posee : il
  //  compte les exemplaires et en numerote un de plus.
  // ----------------------------------------------------------
  "statistiker-eigene-kosten-erfassen": async (page, o, g) => {
    await anfangLot(page);
    const tag = tagVon(g);
    const auf = await zumSchirm(page, o, SCHIRM.kosten);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };

    const vorher = await warteBis(() => eigeneLesen(page), (x) => !!x, { sekunden: 30, pas: 600 });
    if (!vorher.ok) return { statut: "BLOCKED", grund: "la section 📋 EIGENE KOSTEN n est pas rendue sur l ecran Kostenmodell" };
    let form0 = await formLesen(page);
    if (!form0) return { statut: "BLOCKED", grund: "le formulaire ➕ EIGENE KOSTEN ERFASSEN (.st-form) n est pas rendu" };

    // LE FORMULAIRE DOIT ETRE EN MODE CREATION, ET ON LE VERIFIE.
    // `.st-form` est partage : « ✏ Bearbeiten » y charge une position
    // existante et seul un enregistrement reussi ou un « Abbrechen » le rend
    // a l etat neuf. Une ancre precedente qui n a pas abouti laisse donc un
    // `id` en place — et « Speichern » ECRASERAIT cette position du monde au
    // lieu d en creer une, en ouvrant au passage une question qui resterait
    // ouverte derriere nous. On referme d abord ce formulaire par son propre
    // « Abbrechen », qui ne touche a rien d autre.
    let formZurueckgesetzt = false;
    if (form0.korrekturModus) {
      const weg = await formVerlassen(page);
      if (!weg.ok) return { statut: "BLOCKED", lu: { form: form0 }, grund: weg.grund };
      const neu0 = await warteBis(() => formLesen(page), (x) => !!x && !x.korrekturModus, { sekunden: 10, pas: 300 });
      if (!neu0.ok) {
        return { statut: "BLOCKED", lu: { form: neu0.letzte },
          grund: "le formulaire ➕ EIGENE KOSTEN ERFASSEN reste en mode correction (son « Abbrechen » est toujours la) : une saisie neuve y ecraserait la position qu il porte, et la recette ne touche pas a une position du monde" };
      }
      form0 = neu0.letzte;
      formZurueckgesetzt = true;
    }

    const marke = positionMarke(tag);
    const nummer = naechsteNummer(vorher.letzte.karten.map((k) => k.titel), marke);
    const bezeichnung = `${marke} #${nummer}`;
    const BS = baustelleName("B01");

    const kat = await formKategorie(page, "fremdleistung");
    if (!kat.ok) return { statut: "BLOCKED", lu: { form: form0 }, grund: kat.grund };
    await warten(600);
    const gefuellt = await formFuellen(page, {
      bezeichnung, betrag: "1", datum: tag, baustelle: BS, verteilung: "direkt",
    });
    if (!gefuellt.ok) {
      return { statut: "BLOCKED", lu: { gefuellt, baustellen: gefuellt.baustellen },
        grund: `le formulaire des Eigene Kosten ne prend pas ses champs (${gefuellt.fehlt.join(", ")})`
          + (gefuellt.fehlt.includes("baustelle") ? ` ; « ${BS} » n est pas dans la liste des Baustellen proposees` : "") };
    }
    const vorSpeichern = await formLesen(page);
    if (vorSpeichern && vorSpeichern.korrekturModus) {
      return { statut: "BLOCKED", lu: { form: vorSpeichern },
        grund: "le formulaire est repasse en mode correction pendant la saisie : « Speichern » y corrigerait une position existante au lieu d en creer une" };
    }
    // Une boite deja ouverte rendrait le garde-fou suivant menteur : il
    // prendrait la question d un autre geste pour la preuve que ce
    // formulaire portait un identifiant.
    const freiVor = await keineFrageOffen(page);
    if (!freiVor.ok) return { statut: "BLOCKED", lu: { form: vorSpeichern, fremde_frage: freiVor.frage }, grund: freiVor.grund };
    const klick = await formSpeichern(page);
    if (!klick.ok) return { statut: "BLOCKED", lu: { form: vorSpeichern }, grund: klick.grund + (klick.hinweis ? ` ; l ecran affiche : « ${klick.hinweis} »` : "") };

    // UNE SAISIE NEUVE NE POSE JAMAIS DE QUESTION. `speichern` n ouvre la
    // boite « Grund der Korrektur? » que si le formulaire porte un `id`
    // (StatistikBereich.jsx l.1248-1257). Voir une boite ici, c est la preuve
    // qu on corrigeait une position au lieu d en creer une : on l ANNULE —
    // sans jamais la confirmer — et on rend FAIL. On guette donc les deux
    // faits a la fois, sinon une boite ouverte ferait attendre 45 s pour rien
    // puis accuser la porte d un refus silencieux.
    const kam = await warteBis(
      async () => ({ eigene: await eigeneLesen(page), frage: await frageLesen(page) }),
      (x) => (x.eigene && x.eigene.karten.some((k) => k.titel.includes(bezeichnung))) || !!x.frage,
      { sekunden: 45 });
    const toast = await toastsWort(page);
    if (kam.letzte && kam.letzte.frage) {
      await frageAbbrechen(page);
      return { statut: "FAIL", lu: { bezeichnung, form: vorSpeichern, frage: kam.letzte.frage, toasts: toast },
        grund: `« Speichern » a ouvert une boite de question (« ${kam.letzte.frage.titel} ») : le formulaire portait un identifiant, la recette corrigeait une position au lieu d en creer une. La boite a ete ANNULEE, rien n a ete enregistre` };
    }
    if (!kam.ok) {
      return { statut: "FAIL", lu: { bezeichnung, form: vorSpeichern, eigene: kam.letzte && kam.letzte.eigene, toasts: toast },
        grund: `la position « ${bezeichnung} » n est pas relue dans 📋 EIGENE KOSTEN 45 s apres « Speichern »`
          + (toast ? ` ; l ecran dit : « ${toast} »` : " ; aucun toast lisible : la porte a peut-etre refuse en silence") };
    }
    kam.letzte = kam.letzte.eigene;
    const karte = kam.letzte.karten.find((k) => k.titel.includes(bezeichnung));
    if (!hatBetrag(karte.chip, 1)) {
      return { statut: "FAIL", lu: { karte },
        grund: `la carte est la mais sa pastille ne porte pas 1,00 € (lu : « ${karte.chip} »)` };
    }
    if (!String(karte.wirkung || "").includes(BS)) {
      return { statut: "FAIL", lu: { karte, erwartet: BS },
        grund: `la carte ne dit pas que le cout va a « ${BS} » : la ligne de regle lit « ${karte.wirkung} »` };
    }
    if (vorher.letzte.zahl != null && kam.letzte.zahl != null && kam.letzte.zahl !== vorher.letzte.zahl + 1) {
      return { statut: "FAIL", lu: { karte, vorher: vorher.letzte.zahl, nachher: kam.letzte.zahl },
        grund: `le compteur de 📋 EIGENE KOSTEN est passe de ${vorher.letzte.zahl} a ${kam.letzte.zahl} : une saisie doit en ajouter exactement une` };
    }

    const neu = await neuLaden(page);
    if (!neu.ok) return { statut: "FAIL", lu: { karte }, grund: neu.grund };
    const auf2 = await zumSchirm(page, o, SCHIRM.kosten);
    if (!auf2.ok) return { statut: "FAIL", lu: { karte }, grund: auf2.grund };
    const nachLaden = await warteBis(() => eigeneLesen(page),
      (x) => !!x && x.karten.some((k) => k.titel.includes(bezeichnung)), { sekunden: 30 });
    if (!nachLaden.ok) {
      return { statut: "FAIL", lu: { karte, nachher: nachLaden.letzte, schreibungen: neu.schreibungen },
        grund: `la position « ${bezeichnung} » a ete relue a l ecran puis a disparu au rechargement : l ecriture n a pas ete gardee` };
    }
    const karteNach = nachLaden.letzte.karten.find((k) => k.titel.includes(bezeichnung));

    return { statut: "PASS", lu: {
      vorbedingung: `${formZurueckgesetzt ? "le formulaire du haut portait encore une position ouverte par un geste precedent : il a ete referme par son propre « Abbrechen » avant la saisie, sans rien enregistrer ; " : ""}${vorher.letzte.karten.length} position(s) vivaient deja dans 📋 EIGENE KOSTEN, aucune n a ete touchee`,
      formular_im_neuzustand: { korrektur_modus_am_anfang: false, zurueckgesetzt: formZurueckgesetzt,
        bemerkung: "« Speichern » n a ouvert aucune boite de question : c est la preuve qu aucun identifiant n etait charge et que la position a ete CREEE" },
      gepostet: { kategorie: "fremdleistung", bezeichnung, betrag: "1,00 €", datum: tag, baustelle: BS, verteilung: "direkt", rhythmus: "einmalig" },
      warum_fremdleistung: "categorie hors paie (lib/lohn.js#LOHN_KOSTEN_KATEGORIEN) : la serrure du mois clos ne la ferme pas, et la date est en octobre de toute facon",
      karte: { titel: karte.titel, chip: karte.chip, kategorie: karte.kategorie, datum: karte.datum, wirkung: karte.wirkung, rhythmus: karte.rhythmus },
      betrag_gelesen: karte.chip,
      zaehler: { vorher: vorher.letzte.zahl, nachher: kam.letzte.zahl },
      toasts: toast,
      nach_neuladen: { titel: karteNach.titel, chip: karteNach.chip, wirkung: karteNach.wirkung },
      bleibt_im_monde: "la position reste en place : elle est la preuve du geste, et son effacement appartient a l ancre statistiker-eigene-kosten-loeschen (lot 3)",
      wartezeit_s: kam.gewartet_s,
    } };
  },

  // ----------------------------------------------------------
  //  S157 · Kostenmodell › Eigene Kosten korrigieren.
  //
  //  Fiche : « ✏ Bearbeiten » sur une carte ouvre le formulaire du haut,
  //  pre-rempli ; « ✏ Korrektur speichern » pose la question « Grund der
  //  Korrektur? (Pflicht) — Der Betrag ist bereits in der Rentabilität » ;
  //  la MEME porte est appelee, cette fois avec l `id` existant, donc les
  //  champs FUSIONNENT et `createdAt` est conserve (contrairement a un
  //  supprimer + re-saisir).
  //
  //  LA PREUVE QUE C EST UNE FUSION, PAS UNE DEUXIEME LIGNE : le nombre de
  //  cartes de 📋 ne bouge PAS, et la pastille de LA MEME carte passe de
  //  1,00 € a 1,50 €. Un « supprimer puis re-saisir » laisserait le compte
  //  egal mais changerait l ordre et remplirait la corbeille ; un doublon
  //  ferait monter le compte. Les deux sont pris ici.
  //
  //  ON NE CORRIGE QUE SA PROPRE POSITION. Les 63 positions du monde ne
  //  sont jamais ouvertes : la recette ne vise que les cartes marquees
  //  « BE-ST2 », et en fabrique une si aucune n existe.
  // ----------------------------------------------------------
  "statistiker-eigene-kosten-korrigieren": async (page, o, g) => {
    await anfangLot(page);
    const tag = tagVon(g);
    const auf = await zumSchirm(page, o, SCHIRM.kosten);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };

    let liste = await warteBis(() => eigeneLesen(page), (x) => !!x, { sekunden: 30, pas: 600 });
    if (!liste.ok) return { statut: "BLOCKED", grund: "la section 📋 EIGENE KOSTEN n est pas rendue sur l ecran Kostenmodell" };
    let eigene = liste.letzte;

    // 1. NOTRE position, ou rien.
    let meine = meineKarten(eigene, MARKE);
    let vorbedingung = "aucune : une position de ce lot attendait deja sa correction";
    const BS = baustelleName("B01");
    if (!meine.length) {
      const marke = positionMarke(tag);
      const nummer = naechsteNummer(eigene.karten.map((k) => k.titel), marke);
      const bezeichnung = `${marke} #${nummer}`;
      // Le formulaire du haut est partage : s il porte encore une position
      // ouverte par un geste precedent, « Speichern » l ECRASERAIT. On le
      // rend a l etat neuf avant de fabriquer quoi que ce soit.
      const formVorbau = await formLesen(page);
      if (!formVorbau) return { statut: "BLOCKED", grund: "aucune position de ce lot a corriger, et le formulaire ➕ EIGENE KOSTEN ERFASSEN (.st-form) n est pas rendu" };
      if (formVorbau.korrekturModus) {
        await formVerlassen(page);
        const neu0 = await warteBis(() => formLesen(page), (x) => !!x && !x.korrekturModus, { sekunden: 10, pas: 300 });
        if (!neu0.ok) {
          return { statut: "BLOCKED", lu: { form: neu0.letzte },
            grund: "le formulaire du haut reste en mode correction : y fabriquer la position de controle ecraserait la position du monde qu il porte" };
        }
      }
      const kat = await formKategorie(page, "fremdleistung");
      if (!kat.ok) return { statut: "BLOCKED", grund: `aucune position de ce lot a corriger, et le formulaire refuse sa categorie : ${kat.grund}` };
      await warten(600);
      const gefuellt = await formFuellen(page, { bezeichnung, betrag: "1", datum: tag, baustelle: BS, verteilung: "direkt" });
      if (!gefuellt.ok) return { statut: "BLOCKED", lu: { gefuellt }, grund: `impossible de fabriquer la position a corriger (${gefuellt.fehlt.join(", ")})` };
      const freiVor = await keineFrageOffen(page);
      if (!freiVor.ok) return { statut: "BLOCKED", lu: { fremde_frage: freiVor.frage }, grund: freiVor.grund };
      const sp = await formSpeichern(page);
      if (!sp.ok) return { statut: "BLOCKED", grund: `impossible de fabriquer la position a corriger : ${sp.grund}` };
      const kam = await warteBis(
        async () => ({ eigene: await eigeneLesen(page), frage: await frageLesen(page) }),
        (x) => (x.eigene && x.eigene.karten.some((k) => k.titel.includes(bezeichnung))) || !!x.frage,
        { sekunden: 45 });
      if (kam.letzte && kam.letzte.frage) {
        await frageAbbrechen(page);
        return { statut: "BLOCKED", lu: { bezeichnung, frage: kam.letzte.frage },
          grund: `la saisie de controle a ouvert une boite de question (« ${kam.letzte.frage.titel} ») : le formulaire portait un identifiant et corrigeait une position au lieu d en creer une. La boite a ete ANNULEE, rien n a ete enregistre` };
      }
      if (!kam.ok) {
        const t = await toastsWort(page);
        return { statut: "BLOCKED", lu: { bezeichnung, toasts: t },
          grund: `la position fabriquee pour cette ancre n est pas apparue 45 s apres « Speichern »${t ? ` ; l ecran dit : « ${t} »` : ""}` };
      }
      kam.letzte = kam.letzte.eigene;
      eigene = kam.letzte;
      meine = eigene.karten.filter((k) => k.titel.includes(bezeichnung));
      vorbedingung = `aucune position de ce lot n existait : la recette en a pose une sous son propre nom (« ${bezeichnung} », 1,00 €, ${BS}) pour avoir quoi corriger`;
    }

    const karte = meine[meine.length - 1];
    const titelTeil = karte.titel.replace(/^\u{1F4B6}\s*/u, "").trim();
    const kartenVorher = eigene.karten.length;
    const betragVorher = karte.chip;

    // 2. « ✏ Bearbeiten » : le formulaire du haut se pre-remplit.
    const bearb = await eigeneBearbeiten(page, titelTeil);
    if (!bearb.ok) return { statut: "BLOCKED", lu: { vorbedingung, karte, gesehen: bearb.gesehen }, grund: bearb.grund };
    const formAuf = await warteBis(() => formLesen(page), (x) => !!x && x.korrekturModus, { sekunden: 15, pas: 400 });
    if (!formAuf.ok) {
      return { statut: "FAIL", lu: { vorbedingung, karte, form: formAuf.letzte },
        grund: "« ✏ Bearbeiten » n a pas mis le formulaire du haut en mode correction (aucun bouton « Abbrechen » a cote de l enregistrement, donc aucun `id` charge)" };
    }
    const formVor = formAuf.letzte;
    if (!String(formVor.texte[0] || "").includes(titelTeil.slice(0, 20))) {
      return { statut: "FAIL", lu: { vorbedingung, karte, form: formVor },
        grund: `le formulaire s est ouvert en mode correction mais sur une autre position : il porte « ${formVor.texte[0]} » au lieu de « ${titelTeil} »` };
    }

    // 3. Le montant corrige.
    const NEU = "1,50";
    const gefuellt = await formFuellen(page, { betrag: NEU });
    if (!gefuellt.ok) return { statut: "FAIL", lu: { vorbedingung, karte, form: formVor, gefuellt }, grund: `le champ « Betrag » ne prend pas la valeur corrigee (${gefuellt.fehlt.join(", ")})` };
    await warten(250);
    const frei = await keineFrageOffen(page);
    if (!frei.ok) {
      // On ne confirme pas une question qu on n a pas posee — et on ne
      // l annule pas non plus : elle appartient a un autre geste. On laisse
      // le formulaire en mode correction, tel qu on l a trouve.
      return { statut: "BLOCKED", lu: { vorbedingung, karte, form: formVor, fremde_frage: frei.frage }, grund: frei.grund };
    }
    const klick = await formSpeichern(page);
    if (!klick.ok) return { statut: "FAIL", lu: { vorbedingung, karte, form: formVor }, grund: klick.grund };

    const boite = await frageAbwarten(page);
    if (!boite.ok) {
      // DEUX CAUSES, DEUX VERDICTS. Un silence ici peut venir de la porte qui
      // aurait perdu son motif obligatoire — ou de la validation client, qui
      // refuse en amont (« Betrag: Zahl > 0 », « Kategorie wählen », une
      // Aufteilung dont la somme n est pas 100…) et ne dit rien d autre qu un
      // toast de trois secondes. Accuser l application sans avoir lu ce
      // qu elle a dit envoie chercher au mauvais endroit.
      const t = await toastsWort(page);
      return { statut: "FAIL", lu: { vorbedingung, karte, form: formVor, geklickt: klick.libelle, toasts: t },
        grund: t
          ? `la saisie a ete refusee avant toute question : l ecran dit « ${t} » — la validation du formulaire a parle, pas la porte`
          : "« ✏ Korrektur speichern » n a ouvert AUCUNE boite « Grund der Korrektur? (Pflicht) » et l ecran n a rien dit : le motif obligatoire de la fiche n est pas demande, alors que la porte l exige des qu il y a un `id` et un `drole`" };
    }
    const grundText = GRUND(`Korrektur des Betrags ${tag}`, "statistiker-eigene-kosten-korrigieren");
    const ja = await frageBestaetigen(page, grundText);
    if (!ja.ok) { await frageAbbrechen(page); return { statut: "FAIL", lu: { vorbedingung, karte, frage: boite.letzte }, grund: ja.grund }; }

    const kam = await warteBis(() => eigeneLesen(page), (x) => {
      const k = x && x.karten.find((y) => y.titel.includes(titelTeil));
      return !!k && /1,50/.test(k.chip);
    }, { sekunden: 45 });
    const toast = await toastsWort(page);
    if (!kam.ok) {
      return { statut: "FAIL", lu: { vorbedingung, karte, frage: boite.letzte, eigene: kam.letzte, toasts: toast },
        grund: `la carte « ${titelTeil} » ne porte pas 1,50 € 45 s apres la confirmation`
          + (toast ? ` ; l ecran dit : « ${toast} »` : "") };
    }
    const nachKarte = kam.letzte.karten.find((k) => k.titel.includes(titelTeil));
    if (!hatBetrag(nachKarte.chip, 1.5)) {
      return { statut: "FAIL", lu: { vorbedingung, karte: nachKarte },
        grund: `la pastille de la carte ne s ecrit pas « 1,50 € » (lu : « ${nachKarte.chip} »)` };
    }
    if (kam.letzte.karten.length !== kartenVorher) {
      return { statut: "FAIL", lu: { vorbedingung, karten_vorher: kartenVorher, karten_nachher: kam.letzte.karten.length, karte: nachKarte },
        grund: `la correction a change le NOMBRE de positions (${kartenVorher} → ${kam.letzte.karten.length}) : la fiche promet une fusion sur le meme id, pas une seconde ligne` };
    }

    const neu = await neuLaden(page);
    if (!neu.ok) return { statut: "FAIL", lu: { vorbedingung, karte: nachKarte }, grund: neu.grund };
    const auf2 = await zumSchirm(page, o, SCHIRM.kosten);
    if (!auf2.ok) return { statut: "FAIL", lu: { vorbedingung, karte: nachKarte }, grund: auf2.grund };
    const nachLaden = await warteBis(() => eigeneLesen(page), (x) => {
      const k = x && x.karten.find((y) => y.titel.includes(titelTeil));
      return !!k && /1,50/.test(k.chip);
    }, { sekunden: 30 });
    if (!nachLaden.ok) {
      return { statut: "FAIL", lu: { vorbedingung, karte: nachKarte, nachher: nachLaden.letzte, schreibungen: neu.schreibungen },
        grund: "le montant corrige a ete relu a l ecran puis a disparu au rechargement : l ecriture n a pas ete gardee" };
    }
    const karteNach = nachLaden.letzte.karten.find((k) => k.titel.includes(titelTeil));

    return { statut: "PASS", lu: {
      vorbedingung,
      position: titelTeil,
      betrag_vorher: betragVorher,
      betrag_nachher: nachKarte.chip,
      formular_vorbefuellt: { bezeichnung: formVor.texte[0], betrag: formVor.texte[1], datum: formVor.datum, korrektur_modus: formVor.korrekturModus, knopf: formVor.okKnopf },
      frage: boite.letzte ? { titel: boite.letzte.titel, text: boite.letzte.text, eingabe_pflicht: boite.letzte.hatEingabe } : null,
      grund_gepostet: grundText,
      verschmelzung: { karten_vorher: kartenVorher, karten_nachher: kam.letzte.karten.length,
        bemerkung: "le nombre de positions n a pas bouge : la porte a fusionne sur le meme id, elle n a pas ajoute de ligne" },
      datum_unveraendert: { vorher: karte.datum, nachher: nachKarte.datum },
      wirkung_unveraendert: { vorher: karte.wirkung, nachher: nachKarte.wirkung },
      toasts: toast,
      nach_neuladen: { titel: karteNach.titel, chip: karteNach.chip },
      wartezeit_s: kam.gewartet_s,
    } };
  },
};
