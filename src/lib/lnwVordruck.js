// ============================================================
//  LE WORTLAUT DES TROIS IMPRIMÉS, REPRODUIT.
//
//  UPDATE 5 · 28.09.2026, puis REPRIS LE 29.09.2026 (mission L1) SUR LES
//  MANUELS COCKPIT CORRIGÉS PAR PROPRIETAIRE — clauses 233, 237, 238, 239 et 240 du
//  Wortlaut, documents régénérés au commit 3fd8085b :
//  `docs/handbuch/leistungsnachweis/lnw-infrago-cockpit.html`,
//  `lnw-fwd-cockpit.html`, `lnw-fsg-cockpit.html`. Une version antérieure de
//  ces manuels ne fait plus foi (clause 240).
//
//  ============================================================
//  CE FICHIER NE SE TRADUIT PAS, ET C'EST LA RAISON DE SON EXISTENCE.
//
//  Tout ce qui est écrit ici est le texte IMPRIMÉ sur des formulaires qui
//  n'appartiennent pas à la maison : le `Tagesnachweis/-Protokoll Personal` de
//  DB Fahrwegdienste GmbH (`FB B1-02-01`, `Gültig ab: 01.01.2024`), le même
//  imprimé au nom de FSG GmbH, et le `Leistungsnachweis` InfraGO. Ce ne sont
//  ni des libellés d'écran, ni des statuts, ni des motifs : ce sont les cases
//  d'un papier contractuel.
//
//  Écrire « Justificatif de prestation - n° : » à la place de
//  `Leistungsnachweis - Nr.:` sur une feuille qui part chez le donneur
//  d'ordre ne serait pas une traduction : ce serait un autre document. La
//  maison a déjà mesuré ce que coûte un format qui ne colle pas (« un format
//  qui ne colle pas se lit comme une absence ») ; un LIBELLÉ qui ne colle pas
//  vaut pire, parce qu'il se lit comme une autre case.
//
//  Deux libellés portent des fautes du fichier d'origine, et elles sont
//  reproduites telles quelles : `Firma  und Name` porte DEUX espaces, et
//  `Sh2 - Scheiben` son tiret entouré d'espaces. Le Wortlaut fait foi.
//
//  Les coupures de mot (`Einschalt-` / `stellen`) sont celles du papier.
//
//  ============================================================
//  À CAUSE DE CELA, `src/__tests__/i18n.logik.test.js` EXCLUT CE FICHIER,
//  nommément et avec ce motif. L'exclusion est étroite par construction : ce
//  fichier ne contient QUE la reproduction des imprimés et la fabrique du
//  gabarit qui les dispose. Tout texte que la MAISON adresse à quelqu'un — un
//  refus, un manque, un avertissement d'écran — vit dans `lib/lnw.js` ou
//  `lib/kunden.js`, et se traduit en cinq langues comme le reste.
//
//  ============================================================
//  CE QUE LE 29.09 A CHANGÉ ICI, ET POURQUOI.
//
//  ① DIX LIGNES PAR FEUILLE, POUR LES TROIS. Les trois manuels écrivent la
//     même phrase : « Ein Blatt hat 10 Zeilen, so wie die Vorlage ». Les douze
//     lignes provisoires du côté InfraGO (clause 223) tombent avec elles, et
//     l'avertissement qui les portait disparaît : il n'y a plus de question
//     ouverte à afficher.
//
//  ② LA FEUILLE N'EST PLUS UNE JOURNÉE. Le FWD tirait UNE feuille par jour,
//     parce que son en-tête porte un `Datum` au singulier. Clause 237 : « UN
//     Leistungsnachweis par Baustelle, pour son Leistungszeitraum ». Le
//     `Datum` de l'en-tête devient donc, comme les manuels le disent
//     désormais, « erster Tag des Blattes » — le premier jour de CETTE
//     feuille, pas le seul jour du document.
//
//  ③ UNE LIGNE VIDE APRÈS CHAQUE JOUR, ET UN JOUR JAMAIS COUPÉ. C'est la
//     règle 4 des trois manuels, et elle décide la pagination : voir
//     `lnwBlaetter`.
//
//  ④ DEUX CASES QUITTENT LES CHAMPS EXPLIQUÉS. Le `Nr.` du FWD (clause 240 :
//     le point 12 est retiré) et `Bündelmaßnahme zu:` (clause 239 : « n'est
//     pas important. tu enleve ca »). Les deux cases EXISTENT sur le papier et
//     restent vides ; la maison ne les nomme plus parmi les numéros du client
//     et n'y écrit jamais rien.
//
//  ⑤ LES COLONNES DE MATÉRIEL VIENNENT DE `lib/lnwMaterial.js`. InfraGO n'a
//     plus WGH ni EB (clause 238 ③), et sa première colonne se nomme GSM-R et
//     non « GS/SR » (clause 233). Les en-têtes imprimés restent ici, avec leur
//     mise en page ; la RÈGLE de ce qui les remplit est au moteur, une fois.
//
//  CE FICHIER PORTE Wortlaut 233 — la colonne InfraGO est GSM-R, et « GS/SR »
//  n'existe nulle part dans ses en-têtes — et Wortlaut 239 : la case
//  « Bündelmaßnahme zu: » a quitté les champs expliqués et reste vide.
// ============================================================
import { LNW_FWD, LNW_FSG, LNW_INFRAGO, istMusterTyp, vordruckVon, refusKunde } from "./kunden.js";
import { AUFTRAGNEHMER, ZEILEN_PRO_BLATT } from "./lnwMaterial.js";
import { schalterAn as schalterKarteAn } from "./schalterKarte.js";   // 12.12 · projekte:ln_stand_massgeblich_1211 (lettre K, légende)

const txt = (v) => String(v == null ? "" : v).trim();

/** Dix rangs par feuille — « Ein Blatt hat 10 Zeilen, so wie die Vorlage »,
 *  écrit dans les trois manuels. Le nombre vit dans `lib/lnwMaterial.js` : il
 *  décide une pagination, donc il appartient au moteur. */
export const FWD_ZEILEN_PRO_BLATT = ZEILEN_PRO_BLATT;
export const INFRAGO_ZEILEN_PRO_BLATT = ZEILEN_PRO_BLATT;

// LN-ZUSCHLAG (Inhaber-Entscheid 30.10.2026) : SVS, ÜZ, NZ et FZ se remplissent
// désormais ; seules NK, SZ et PKW/km restent au bureau.
export const INFRAGO_BUERO_HINWEIS = "NK, SZ und PKW/km: im Büro auszufüllen";

export const MATERIAL_HINWEIS =
  "Materialspalten und Bemerkung stehen nur auf der Zeile der Sakra, an jedem Tag, an dem das Material da ist. Grundlage ist die Bestellung der Baustelle; eine höhere von der Sakra gemeldete Menge ersetzt sie und wird in der Bemerkung erklärt.";

/** Les jours, tels que le pied des imprimés les abrège. */
export const TAGE_HINWEIS =
  "MO = Montag · DI = Dienstag · MI = Mittwoch · DO = Donnerstag · FR = Freitag · SA = Samstag · SO = Sonntag";

// ------------------------------------------------------------
//  LES COLONNES.
//
//  LES POIDS SONT MESURÉS, PAS ESTIMÉS. Chacun vaut le plus long mot
//  insécable de sa colonne — libellé en gras 8 pt ou contenu en 8,5 pt, le
//  plus large des deux — plus les 8 pt de gouttière du moteur, puis un peu
//  d'air. C'est pour cela que `messeDokumentPdf` est jouée AVANT le tracé dans
//  le banc de chaîne. Le premier essai avait d'ailleurs rougi sur `Datum` —
//  « 13.09.2026 » voulait 42,2 pt et n'en recevait que 35,1. C'est exactement
//  le n°452, pris cette fois avant que la feuille parte.
// ------------------------------------------------------------
export const FWD_SPALTEN = [
  { feld: "tagFwd", label: "Tag\nDatum /\nAbkürz.", gewicht: 42 },
  { feld: "name", label: "Mitarbeiter\n(Name, Vorname)\nin Druckbuchstaben", gewicht: 88 },
  { feld: "personalnr", label: "Personal-\nnummer", gewicht: 48 },
  { feld: "taetigkeit", label: "beschäftigt\nals", gewicht: 55 },
  { feld: "von", label: "von\nUhrzeit", gewicht: 38 },
  { feld: "bis", label: "bis\nUhrzeit", gewicht: 38 },
  { feld: "pause", label: "Pause\nStd./Min", gewicht: 42, ausrichtung: "right" },
  { feld: "mfw", label: "Betriebs-\nzeit MFW\nh", gewicht: 48, ausrichtung: "right" },
  { feld: "einschaltstellen", label: "Einschalt-\nstellen\nSt", gewicht: 50, ausrichtung: "right" },
  { feld: "handeinschalter", label: "Handein-\nschalter\nSt", gewicht: 48, ausrichtung: "right" },
  { feld: "baustellenlaenge", label: "Baustellen-\nlänge\nm", gewicht: 55, ausrichtung: "right" },
  { feld: "sh2", label: "Sh2 -\nScheiben\nSt", gewicht: 48, ausrichtung: "right" },
  { feld: "warngeber", label: "Warngeber\nSt", gewicht: 54, ausrichtung: "right" },
  { feld: "bemerkungen", label: "Bemerkungen", gewicht: 66 },
  // `art: "frei"` — la case reste BLANCHE, et jamais « zu ergänzen » : chaque
  // salarié signe sa ligne de sa main (repère 10), le système n'y écrit rien
  // et n'a rien à y compléter.
  //
  // 01.10.2026 · concept LN digital §4 — CETTE COLONNE EST UNE OBLIGATION
  // MANUSCRITE DE LA MAISON, et les sept colonnes du bureau du donneur
  // d'ordre n'en sont pas une. Les deux portent `art: "frei"` (le système n'y
  // écrit rien, le manager ne les corrige pas) : sans un second mot, le
  // contrat de complétude ne pourrait pas les distinguer, et un dossier
  // « vollständig » tairait les lignes que chaque salarié doit encore signer
  // de sa main. `papierpflicht` dit donc QUI la doit — « mitarbeiter », une
  // ligne par ligne —, et c'est `lnwPapierpflichten` qui la ramasse.
  { feld: "unterschrift", label: "Meine Angaben sind\nvollständig und richtig\nUnterschrift Mitarbeiter", gewicht: 56, art: "frei",
    papierpflicht: "mitarbeiter" },
];

/** InfraGO. Les colonnes WGH et EB sont RETIRÉES (clause 238 ③) et la première
 *  colonne de matériel se nomme GSM-R (clause 233) ; les trois colonnes
 *  gagnées vont à `Bemerkungen`, qui en a besoin puisqu'elle porte désormais
 *  tout le matériel de la Schicht sauf le GSM-R. */
export const INFRAGO_SPALTEN = [
  { feld: "nr", label: "Nr", gewicht: 18, ausrichtung: "right" },
  { feld: "name", label: "Name /\nMitarbeiter", gewicht: 80 },
  { feld: "datumLang", label: "Datum", gewicht: 53 },
  { feld: "tag", label: "Tag", gewicht: 23 },
  { feld: "von", label: "von\nStd. / Min.", gewicht: 30 },
  { feld: "bis", label: "bis\nStd. / Min.", gewicht: 30 },
  { feld: "pause", label: "Pause\nMin.", gewicht: 33, ausrichtung: "right" },
  { feld: "taetigkeit", label: "Tätigkeit", gewicht: 42 },
  { feld: "gsmr", label: "GSM-R", gewicht: 45, ausrichtung: "right" },
  { feld: "eg", label: "EG", gewicht: 45, ausrichtung: "right" },
  { feld: "sh2", label: "Sh2", gewicht: 45, ausrichtung: "right" },
  // LA ZONE DU BUREAU. Clause 238 ② la voulait vide en entier ; le
  // Inhaber-Entscheid LN-ZUSCHLAG (30.10.2026, ~20:25Z) la lève pour SVS, ÜZ,
  // NZ et FZ, que la Vorbereitung remplit (`lnw.js#lnwStunden`) et que le
  // LN-Manager peut corriger. NK, SZ et PKW/km gardent `art: "frei"` : BLANCHES,
  // jamais réclamées, non corrigeables (« rester vides »).
  // Les quatre colonnes remplies passent à 28 (« 10,25 » doit tenir sans
  // débordement) ; la largeur vient des trois colonnes qui restent blanches
  // (PKW/km 45 → 26, NK 20 → 15, SZ 19 → 15) : la somme ne change pas.
  { feld: "pkwKm", label: "PKW /\nkm", gewicht: 26, ausrichtung: "right", art: "frei" },
  { feld: "svs", label: "SVS", gewicht: 28, ausrichtung: "right" },
  { feld: "nk", label: "NK", gewicht: 15, ausrichtung: "right", art: "frei" },
  { feld: "uez", label: "ÜZ", gewicht: 28, ausrichtung: "right" },
  { feld: "nz", label: "NZ", gewicht: 28, ausrichtung: "right" },
  { feld: "sz", label: "SZ", gewicht: 15, ausrichtung: "right", art: "frei" },
  { feld: "fz", label: "FZ", gewicht: 28, ausrichtung: "right" },
  { feld: "bemerkungen", label: "Bemerkungen", gewicht: 100 },
];

/** Les champs de gestion répétés sur CHAQUE feuille.
 *
 *  `Tagesnachweis/-Protokoll Personal Nr.` et `Bündelmaßnahme zu:` NE SONT
 *  PLUS LÀ (clauses 239 et 240). Les deux cases sont imprimées sur le papier
 *  et restent vides : le système ne les remplit jamais et ne les nomme plus
 *  parmi les numéros du donneur d'ordre. */
export const FWD_KOPFFELDER = [
  { schluessel: "aar", label: "zur AAR Nummer" },
  { schluessel: "sap", label: "zur SAP / IH-Nummer" },
  { schluessel: "bahnstelle", label: "Bahnstelle" },
  { schluessel: "rahmenkostenstelle", label: "Rahmenkostenstelle" },
  { schluessel: "baumassnahme", label: "Baumaßnahme" },
  { schluessel: "monatJahr", label: "Monat / Jahr der Ausführung" },
  { schluessel: "interneNr", label: "interne Nr. / Objektnr." },
  { schluessel: "ortStrecke", label: "Ort / Strecke, km" },
  { schluessel: "datum", label: "Datum" },
  { schluessel: "auftragnehmer", label: "Auftragnehmer / Beauftragter des Auftragnehmers" },
];

export const INFRAGO_KOPFFELDER = [
  { schluessel: "lnNr", label: "Leistungsnachweis - Nr.:" },
  { schluessel: "stand", label: "Stand:" },
  { schluessel: "monat", label: "Monat" },
  { schluessel: "jahr", label: "Jahr" },
  { schluessel: "objektNr", label: "Objekt-Nr.:" },
  { schluessel: "auftraggeber", label: "Auftraggeber:" },
  { schluessel: "projekt", label: "Projekt:" },
  { schluessel: "einsatzort", label: "Einsatzort:" },
  { schluessel: "projektNr", label: "Projekt-Nr.:" },
];

/** Les zones de signature : dessinées, VIDES par le moteur, toujours — rien n'y est
 *  jamais fabriqué. Wortlaut 260 (30.09) : « on signe dans l'app, et toujours aussi
 *  sur le papier ». Une zone qui porte `id` et `recht` se signe dans l'app par son
 *  ayant droit (contrat de lib/dokument/unterschrift.js : { art: "funktion", codes }
 *  = une personne planifiée sur les Schichten du document avec l'un de ces codes ;
 *  { art: "profil", drolen } = un compte de ce profil ; { art: "kunde" } = le client,
 *  sur l'appareil de la Sakra, son nom tapé). Les zones sans `id` (nom en lettres
 *  d'imprimerie, ligne de chaque Mitarbeiter) restent au papier.
 *
 *  FWD / FSG : le CLIENT signe « sachlich richtig » (zone kunde) ; le supérieur de
 *  la maison signe « firmenintern geprüft » (profils Einsatzleitung, Teamleiter,
 *  Geschäftsführung). Chaque Mitarbeiter signe SA ligne sur le papier.
 *
 *  ============================================================
 *  30.09.2026 · Wortlaut 263 ④ — LE N° 12, ET D'OÙ IL VIENT.
 *
 *  « le bauüberwacher doit pouvoir signer au nr 12 ( quelquen soit le type de
 *  LN infrago , FWD ou Fsg) » (Proprietaire). Ce numéro n'est PAS imprimé sur les
 *  formulaires : ce sont les manuels Cockpit qui numérotent les repères posés
 *  sur l'image du vordruck (`scripts/handbuch/leistungsnachweis.mjs`, appels
 *  `K(n)`), et c'est de ces manuels — corrigés par la clause 240, où le
 *  point 12 « Nummer, le bureau la vend » a été RETIRÉ du FWD et du FSG, et
 *  les points suivants renumérotés — que le 12 est lu :
 *    · FWD et FSG, repère 12 = « Unterschrift des Bauüberwachers », posé sur
 *      la case « Auftraggeber sachl. Richtig » (OE, Datum, Name, Unterschrift) ;
 *    · InfraGO, repère 12 = « Unterschrift des Bauüberwachers », posé sur la
 *      case « Sachlich richtig durch Auftraggeber ».
 *  Les trois désignent donc la MÊME zone, celle que le gabarit nomme déjà
 *  `auftraggeber`. Le libellé porte le numéro tel que le manuel l'écrit : ni
 *  inventé, ni déplacé. Une version antérieure des manuels ne fait plus foi.
 *  ============================================================ */
/**
 *  ============================================================
 *  01.10.2026 · concept LN digital §4 — LES TROIS ARTS D'UN ÉLÉMENT DU BLOC
 *  DES SIGNATURES, ET POURQUOI LES COMPTER ENSEMBLE MENTAIT.
 *
 *  LE FAIT, mesuré le 30.09 au banc wortlaut-263 : `unterschriftenStand`
 *  comptait les QUATRE entrées du bloc comme des zones. Deux ne se signent
 *  pas — ce sont des lignes de NOM sous le trait. Le correctif du 30.09 a
 *  partagé en deux (`imApp` contre `gesamt`) : il suffisait pour que le
 *  document puisse devenir « unterschrieben », il ne suffit pas pour dire si
 *  le DOSSIER est complet. Trois choses différentes vivent dans ce bloc :
 *
 *   · `zone`    — une zone de SIGNATURE. Elle porte `id` et `recht`, et le
 *                 total digital ne compte QUE celles-là (§4 : « Le total
 *                 digital compte uniquement les zones digitales requises »).
 *   · `kennung` — un CHAMP D'IDENTIFICATION : Blockschrift, fonction,
 *                 organisation. Il s'écrit APRÈS la signature correspondante,
 *                 des données que cette signature porte, et jamais avant
 *                 (§4 : « Une Blockschrift ne doit ni bloquer artificiellement
 *                 la dernière signature digitale ni faire disparaître une
 *                 obligation manuscrite »). Sans donnée déclarée, la case
 *                 reste papier : elle se remplit à la main.
 *   · `papier`  — une OBLIGATION MANUSCRITE sans signature digitale. Elle
 *                 n'entre pas dans le total digital et elle NE DISPARAÎT PAS :
 *                 le dossier n'est complet que lorsqu'elle est, elle aussi,
 *                 relevée sur la pièce papier.
 *
 *  L'art est DÉCLARÉ, il ne se devine pas d'un `id` absent : une zone qu'on
 *  aurait oublié de doter de son `recht` se lirait sinon comme une obligation
 *  papier, et le dossier se dirait complet sans que personne ait signé.
 *  `zonenVon` (lib/dokument/unterschrift.js) juge l'accord des deux, et son
 *  banc d'unité interdit la contradiction sur les trois modèles.
 *  ============================================================
 */
export const FWD_UNTERSCHRIFTEN = [
  // La case « OE, Datum » du donneur d'ordre : le Bauüberwacher l'écrit de sa
  // main sur le papier, à côté de son trait. Personne ne la signe, et la
  // maison n'y écrit rien.
  { art: "papier", label: "Auftraggeber · sachl. richtig — OE, Datum" },
  // La Blockschrift du CLIENT : alimentée par ce que le client a DÉCLARÉ au
  // moment de sa signature (son nom tapé ; sa fonction et son organisation si
  // le modèle les demande), et seulement après que la zone 12 est signée.
  // Jamais une organisation déduite du Kunde du chantier (§4).
  { art: "kennung", label: "Name in Druckbuchstaben",
    kennung: { vonZone: "auftraggeber", aus: "kunde", felder: ["name"] } },
  { art: "zone", id: "auftraggeber", label: "Nr. 12 · Unterschrift, Funktion — Bauüberwacher", recht: { art: "kunde" } },
  { art: "zone", id: "vorgesetzter", label: "Firmenintern geprüft; sachlich richtig — Datum, Unterschrift Vorgesetzter",
    recht: { art: "profil", drolen: ["einsatzleiter", "teamleiter", "chefin"] } },
];

/** InfraGO : la SAKRA de la Schicht (150, 175, 325, 350) signe « sachlich richtig durch
 *  SAKRA » ; le Bauüberwacher du client signe « sachlich richtig durch Auftraggeber »
 *  sur l'appareil de la Sakra (repère 12 du manuel, Wortlaut 263 ④).
 *
 *  30.09.2026 · Wortlaut 263 ⑤ — LA CASE « Firma und Name des SAKRA in
 *  Blockschrift », telle que la capture de Proprietaire la montre
 *  (`docs/AUTOPILOT/PHASE-L/LN-infrago-zone-sakra-30-09.png` : « Sachlich
 *  richtig durch SAKRA : / Datum, Unterschrift : / Josan GmbH / Firma und Name
 *  des SAKRA in Blockschrift : »). Elle ne se SIGNE pas — elle porte le nom en
 *  lettres, sous la signature. `blockschrift` dit au moteur PDF de l'écrire
 *  APRÈS que la zone `sakra` a été signée dans l'app, et jamais avant : la
 *  firme (l'Auftragnehmer du vordruck) et le NOM que la signature porte, tel
 *  qu'elle le porte. Aucun autre nom, aucune date fabriquée. Tant que
 *  personne n'a signé, la case sort VIDE et se remplit à la main. */
export const INFRAGO_UNTERSCHRIFTEN = [
  { art: "zone", id: "sakra", label: "Sachlich richtig durch SAKRA — Datum, Unterschrift",
    recht: { art: "funktion", codes: ["150", "175", "325", "350"] } },
  { art: "kennung", label: "Firma  und Name des SAKRA in Blockschrift",
    blockschrift: { vonZone: "sakra", firma: AUFTRAGNEHMER[LNW_INFRAGO] } },
  { art: "zone", id: "auftraggeber", label: "Nr. 12 · Sachlich richtig durch Auftraggeber — Datum, Unterschrift", recht: { art: "kunde" } },
  // La Blockschrift du client côté InfraGO : la FIRME ne vient d'aucun
  // registre de la maison — c'est l'organisation que le client a DÉCLARÉE, et
  // le nom est celui que sa signature porte. Tant qu'il n'a rien déclaré, la
  // case sort vide et se remplit à la main (§4).
  { art: "kennung", label: "Firma  und Name des Auftraggebers in Blockschrift",
    kennung: { vonZone: "auftraggeber", aus: "kunde", felder: ["organisation", "name"] } },
];

/** L'identifiant de gabarit d'un Leistungsnachweis, écrit UNE fois : c'est lui
 *  que `normDokument` garde sous `vorlage`, et par lui que `gabarite.js`
 *  reconstruit la feuille. Le composer ailleurs en ferait une seconde règle. */
export const LNW_VORLAGE_ID = (typ) => `LNW-${txt(typ).toUpperCase()}`;
/** Les trois vordrucks de la maison, dans l'ordre où la maison les nomme. */
export const LNW_TYPEN = Object.freeze([LNW_INFRAGO, LNW_FWD, LNW_FSG]);
export const LNW_VORLAGEN = Object.freeze([LNW_FWD, LNW_FSG, LNW_INFRAGO].map(LNW_VORLAGE_ID));
/** 30.09.2026 · L3 (Wortlaut 266, §2 point 2 et §4) — LE PAPIER-LN DONT LE
 *  MODÈLE N'EST PAS ENCORE IDENTIFIÉ. « Un Papier-LN dont le modèle n'est pas
 *  identifié reste modèle inconnu jusqu'à confirmation. » Il lui faut pourtant
 *  un `vorlage` : un document sans modèle n'entre pas dans `state:dokumente`.
 *  Celui-ci dit exactement ce qu'il est, et il ne prétend à AUCUN vordruck :
 *  `istLnwVorlage` le refuse, donc ni `korrigieren` ni `anManagerZurueck` ne
 *  s'y appliquent, et `gabaritFuerDokument` ne lui fabrique pas de feuille.
 *  Le jour où quelqu'un confirme le modèle, la Zuordnung pose le vrai. */
export const LNW_PAPIER_VORLAGE = "LNW-PAPIER";
/** Ce document est-il un Leistungsnachweis ? La question que la correction du
 *  manager (Wortlaut 263 ②) et le retour au manager (263 ⑥) posent avant
 *  d'agir : ni la Checkliste ni la Kontrolle ne reviennent au LN-Manager. */
export const istLnwVorlage = (v) => LNW_VORLAGEN.includes(txt(v));
/** Ce document est-il un Leistungsnachweis AU SENS DU POSTFACH (Wortlaut
 *  266) ? Plus large que `istLnwVorlage` d'UN cas, et d'un seul : le
 *  Papier-LN dont le modèle n'est pas encore identifié. Il se range, il se
 *  trie, il se contrôle ; il ne se corrige pas dans l'app et ne s'imprime
 *  pas, parce qu'il n'a pas de vordruck. Les deux questions restent donc
 *  SÉPARÉES, et aucune des deux ne s'élargit à la place de l'autre. */
export const istLeistungsnachweisVorlage = (v) =>
  istLnwVorlage(v) || txt(v) === LNW_PAPIER_VORLAGE;

/** LES DEUX LÉGENDES, telles qu'elles s'impriment au pied de leur formulaire.
 *  Elles ne sont pas décoratives : `lib/kunden.js#ROLLEN_MAPPING` s'y adosse,
 *  et un lecteur doit pouvoir vérifier une lettre sans ouvrir le PDF. */
export const FWD_LEGENDE = [
  "A = Sicherungsposten / Absperrposten", "C = Sicherungsaufsicht",
  "G = Helfer im Bahnbetrieb", "H = Arbeiter", "K = Bahnübergangsposten",
  "L = Hilfsposten", "M = Bahnerder", "O = Schaltantragsteller",
  "U = AWS - Bediener", "W = AWS - Monteur", "X = Planprüfer",
  "Z = Projektant / Techn. Funktionsabnahmeberechtigter",
];

export const INFRAGO_LEGENDE = [
  "A : Sipo (Sicherungsposten)", "C : Sakra (Sicherungskraft)",
  "D : Azf (Auszubildender)", "F : HIB (Hilfsbediener)", "H : Arbeiter",
  "K : BüP (Bauüberwacher)", "L : HIBüP (Hilfsbauüberwacher)",
  "M : Bahnerder", "O : SAS (Sicherungs- und Aufsichtskraft)",
  "P : Raumkraft", "Q : Monteur Lf-Signale", "U : Bediener ATWS",
  "V : HFE-Bediener ATWS", "W : ServiceTechniker",
];

export const LNW_SPALTEN = {
  [LNW_FWD]: FWD_SPALTEN, [LNW_FSG]: FWD_SPALTEN, [LNW_INFRAGO]: INFRAGO_SPALTEN,
};
export const LNW_KOPFFELDER = {
  [LNW_FWD]: FWD_KOPFFELDER, [LNW_FSG]: FWD_KOPFFELDER, [LNW_INFRAGO]: INFRAGO_KOPFFELDER,
};
export const LNW_ZEILEN_PRO_BLATT = {
  [LNW_FWD]: ZEILEN_PRO_BLATT, [LNW_FSG]: ZEILEN_PRO_BLATT, [LNW_INFRAGO]: ZEILEN_PRO_BLATT,
};
export const LNW_LEGENDE = {
  [LNW_FWD]: FWD_LEGENDE, [LNW_FSG]: FWD_LEGENDE, [LNW_INFRAGO]: INFRAGO_LEGENDE,
};
/** 12.12.2026 · réponse de la propriétaire : sur le LN InfraGO, K = « BüP (Bahnübergangsposten) », pas Bauüberwacher. Sous la clé
 *  `projekte:ln_stand_massgeblich_1211` seulement ; AUS : la légende d'hier, à l'octet. L suit (« HIBüP (Bahnübergangshilfsposten) »). */
export const INFRAGO_K_ALT = "K : BüP (Bauüberwacher)";
export const INFRAGO_K_BUEP = "K : BüP (Bahnübergangsposten)";
/** 12.12 (même clé) : L = « HIBüP (Bahnübergangshilfsposten) », terme DB ; la table reste 01.02. */
export const INFRAGO_L_ALT = "L : HIBüP (Hilfsbauüberwacher)";
export const INFRAGO_L_BUEP = "L : HIBüP (Bahnübergangshilfsposten)";
/** Les libellés corrigés sous la clé : ancien → nouveau. */
export const INFRAGO_LEGENDE_KORREKTUR = Object.freeze({ [INFRAGO_K_ALT]: INFRAGO_K_BUEP, [INFRAGO_L_ALT]: INFRAGO_L_BUEP });
export const K_BUEP_SCHALTER = "projekte:ln_stand_massgeblich_1211";
export const kBuepAn = () => { try { return schalterKarteAn(K_BUEP_SCHALTER) === true; } catch { return false; } };
/** La légende d'un modèle telle qu'elle s'imprime (gabarit de la maison). */
export function lnwLegende(t) {
  const l = LNW_LEGENDE[t] || [];
  return t === LNW_INFRAGO && kBuepAn() ? l.map((x) => INFRAGO_LEGENDE_KORREKTUR[x] || x) : l;
}
/** 30.09.2026 · L3 (Wortlaut 266, §4) — LES ZONES DE SIGNATURE PAR MODÈLE, au
 *  même rang que les colonnes, les champs de tête et la légende. Le
 *  Leistungsnachweis-Postfach juge la complétude « selon le contrat InfraGO /
 *  FWD / FSG, y compris les obligations papier » : il lui faut cette table,
 *  et il ne doit surtout pas s'en écrire une seconde. `lnwGabarit` continue de
 *  lire les deux listes directement — c'est la MÊME donnée, nommée ici pour
 *  ceux qui n'ont pas de gabarit sous la main. */
export const LNW_UNTERSCHRIFTEN = {
  [LNW_FWD]: FWD_UNTERSCHRIFTEN, [LNW_FSG]: FWD_UNTERSCHRIFTEN, [LNW_INFRAGO]: INFRAGO_UNTERSCHRIFTEN,
};

/** La ligne VIDE qui suit chaque jour. C'est une ligne du formulaire, pas un
 *  blanc de mise en page : elle compte dans les dix, et elle se relit comme
 *  telle dans le PDF. `leer: true` la distingue d'une ligne dont les valeurs
 *  seraient inconnues — la maison n'a RIEN à y écrire, ce n'est pas un manque. */
export const LEERZEILE = Object.freeze({ leer: true });

/**
 *  LE DÉCOUPAGE EN FEUILLES — règle 4 des trois manuels, et elle est la même
 *  des trois côtés depuis la clause 237.
 *
 *  « Die Tage werden aufsteigend gesetzt, innerhalb eines Tages zuerst die
 *  Sakra, dann die anderen Mitarbeiter. Nach jedem Tag folgt eine Leerzeile.
 *  Passt der nächste Tag (alle seine Zeilen) nicht mehr auf das Blatt, beginnt
 *  er auf einem neuen Blatt mit demselben Kopf. Ein Tag wird nie auf zwei
 *  Blätter verteilt. Ein Blatt hat 10 Zeilen. »
 *
 *  L'ORDRE DES LIGNES D'UN JOUR N'EST PAS RETRIÉ ICI : l'appelant
 *  (`lib/lnw.js#lnwZeilen`) a déjà mis la Sakra en tête, parce que lui seul
 *  sait qui elle est. Retrier ici, sans le savoir, la ferait descendre.
 *
 *  LE CAS QUE LA RÈGLE NE PEUT PAS TENIR, ET QUI SE DIT. Un jour de plus de
 *  dix lignes — vingt salariés sur un même chantier — ne TIENT pas sur une
 *  feuille de dix : « jamais coupé » devient physiquement impossible. La
 *  feuille ne ment pas pour autant : ce jour commence sur une feuille neuve,
 *  se poursuit sur la suivante, et `ueberlauf` le NOMME pour que l'écran et le
 *  PDF le disent. Un débordement silencieux serait un faux vert.
 *
 *  Rend `[{ datum, zeilen, tage, ueberlauf }]` — `datum` est le PREMIER jour
 *  de la feuille (l'en-tête du FWD porte « Datum = erster Tag des Blattes »).
 */
export function lnwBlaetter(typ, zeilen) {
  const liste = Array.isArray(zeilen) ? zeilen : [];
  const max = LNW_ZEILEN_PRO_BLATT[txt(typ)] || ZEILEN_PRO_BLATT;
  const leer = () => [{ datum: null, zeilen: [], tage: [], ueberlauf: [] }];
  if (!liste.length) return leer();

  // Les jours, croissants. Un jour sans date ne s'invente pas de place : il
  // passe en fin, dans son propre bloc, et reste visible.
  // DEFAUT S073-1 — LE COMMENTAIRE DISAIT « EN FIN », LE TRI DISAIT « EN
  // TETE ». `.sort()` compare des chaines : la chaine VIDE passe AVANT toutes
  // les dates, si bien que le bloc sans date devenait la FEUILLE 1 et portait
  // `datum: ""` — l en-tete du FWD annonce « Datum = erster Tag des Blattes »,
  // et la premiere feuille partait donc au donneur d ordre sans date. Le vide
  // se range explicitement en dernier, et les dates gardent leur ordre.
  const tage = [...new Set(liste.map((z) => txt(z && z.datum)))]
    .sort((a, b) => (a === "" ? 1 : 0) - (b === "" ? 1 : 0) || a.localeCompare(b));
  const bloecke = tage.map((t) => ({
    datum: t,
    // Le bloc d'un jour = ses lignes PUIS sa ligne vide (règle 4).
    zeilen: [...liste.filter((z) => txt(z && z.datum) === t), LEERZEILE],
  }));

  const out = [];
  let akt = null;
  const neuesBlatt = () => { akt = { datum: null, zeilen: [], tage: [], ueberlauf: [] }; out.push(akt); return akt; };

  for (const b of bloecke) {
    // DEFAUT S073-2 — LA LIGNE VIDE FAISAIT DEBORDER UN JOUR QUI TENAIT.
    // Le bloc d un jour vaut ses lignes PLUS une ligne vide (regle 4). Avec
    // exactement `max` vraies lignes — dix salaries sur un FWD — le bloc en
    // compte onze, donc il « deborde » : la feuille 2 ne portait QUE la ligne
    // vide et recevait une marque `ueberlauf`, alors que les dix vraies
    // lignes tiennent sur UNE feuille. Un faux debordement annonce au
    // donneur d ordre que la regle « un jour n est jamais coupe » a cede,
    // alors qu elle tient. Quand les vraies lignes tiennent, c est la ligne
    // vide de fin qui part : elle sert a separer deux jours, et il n y a
    // rien a separer en bas d une feuille.
    if (b.zeilen.length > max && b.zeilen.length - 1 <= max
      && b.zeilen[b.zeilen.length - 1] === LEERZEILE) {
      b.zeilen = b.zeilen.slice(0, -1);
    }
    const passt = akt && akt.zeilen.length + b.zeilen.length <= max;
    if (!passt) neuesBlatt();
    if (b.zeilen.length <= max) {
      if (!akt.datum) akt.datum = b.datum;
      akt.tage.push(b.datum);
      akt.zeilen.push(...b.zeilen);
      continue;
    }
    // Le jour dépasse une feuille entière : il la remplit, puis déborde — et
    // chaque feuille qu'il occupe le dit.
    for (let i = 0; i < b.zeilen.length; i += max) {
      if (i > 0 || akt.zeilen.length) neuesBlatt();
      if (!akt.datum) akt.datum = b.datum;
      if (!akt.tage.includes(b.datum)) akt.tage.push(b.datum);
      akt.zeilen.push(...b.zeilen.slice(i, i + max));
      akt.ueberlauf.push(b.datum);
    }
  }
  return out.length ? out : leer();
}

/** Le texte que porte une feuille dont un jour déborde. Il s'IMPRIME, donc il
 *  reste dans la langue du formulaire, comme les trois autres `hinweis`. */
export const UEBERLAUF_HINWEIS = (tage) =>
  `Achtung: der Tag ${tage.join(", ")} hat mehr Zeilen, als ein Blatt fasst (${ZEILEN_PRO_BLATT}). Er läuft auf das nächste Blatt weiter; die Regel „ein Tag wird nie auf zwei Blätter verteilt“ lässt sich hier nicht einhalten.`;

/**
 *  LE GABARIT D'UN NACHWEIS — construit à partir des feuilles réellement
 *  nécessaires. Le gabarit est une DONNÉE (C1) : le nombre de feuilles en fait
 *  donc partie, et chaque feuille porte son en-tête de gestion COMPLET.
 *
 *  `datumText` est passé par l'appelant (`lib/lnw.js`) : ce fichier reproduit
 *  un papier, il ne sait pas formater une date.
 */
export function lnwGabarit(typ, { blaetter = [], vorlageVersion = null, material = null, datumText = null } = {}) {
  const t = txt(typ);
  if (!istMusterTyp(t)) return { refus: refusKunde("kein_muster", { lnwTyp: t || null }) };
  const vordruck = vordruckVon(t);
  const istFwd = vordruck === LNW_FWD;
  const kopffelder = LNW_KOPFFELDER[t];
  const spalten = LNW_SPALTEN[t];
  const datum = typeof datumText === "function" ? datumText : (x) => txt(x);
  const abschnitte = [];
  const ueberlauf = [];

  blaetter.forEach((bl, i) => {
    const n = i + 1;
    const titel = bl.datum
      ? `Blatt ${n} von ${blaetter.length} · ab ${datum(bl.datum)}`
      : `Blatt ${n} von ${blaetter.length}`;
    abschnitte.push({
      art: "felder", titel,
      felder: kopffelder.map((k) => ({ feld: `b${n}_${k.schluessel}`, label: k.label })),
    });
    abschnitte.push({ art: "tabelle", titel: "Arbeitszeit und Personal", tabelle: `blatt${n}`, spalten });
    for (const d of bl.ueberlauf || []) if (!ueberlauf.includes(d)) ueberlauf.push(d);
  });

  if (!istFwd) abschnitte.push({ art: "hinweis", text: INFRAGO_BUERO_HINWEIS });
  abschnitte.push({ art: "hinweis", text: MATERIAL_HINWEIS });
  abschnitte.push({ art: "hinweis", text: TAGE_HINWEIS });
  abschnitte.push({ art: "hinweis", text: lnwLegende(t).join(" · ") });   // 12.12 : K sous ln_stand_massgeblich_1211 (AUS : LNW_LEGENDE[t], hier)
  if (ueberlauf.length) abschnitte.push({ art: "hinweis", text: UEBERLAUF_HINWEIS(ueberlauf.map(datum)) });
  if (material != null) {
    abschnitte.push({
      art: "tabelle", titel: "Material der Baustelle", tabelle: "material_bestellt",
      spalten: [
        { feld: "artikel", label: "Artikel", gewicht: 4 },
        { feld: "menge", label: "Menge", gewicht: 1, ausrichtung: "right" },
        { feld: "einheit", label: "Einheit", gewicht: 1 },
        { feld: "zeitraum", label: "Zeitraum", gewicht: 2 },
        { feld: "modus", label: "Art", gewicht: 1 },
      ],
    });
  }

  return {
    gabarit: {
      id: LNW_VORLAGE_ID(t),
      version: txt(vorlageVersion) || "ohne Musterversion",
      titel: istFwd ? "Tagesnachweis/-Protokoll Personal" : "Leistungsnachweis",
      untertitel: "Vorbereitung zur Unterschrift — kein angenommener Leistungsnachweis",
      auftragnehmer: AUFTRAGNEHMER[t] || "",
      quelle: istFwd
        ? (t === LNW_FSG ? "FSG GmbH · Vordruck DB Fahrwegdienste FB B1-02-01" : "DB Fahrwegdienste GmbH · FB B1-02-01")
        : "Vorlage LNW InfraGO / Josan · Blatt SiLei",
      // Les imprimés relevés sont des A4 PAYSAGE (842 × 595 pt).
      querformat: true,
      kopf: [
        { feld: "auftraggeber", label: "Auftraggeber" },
        { feld: "baustelle", label: "Baustelle" },
        { feld: "zeitraum", label: "Leistungszeitraum" },
        { feld: "anr", label: "A-Nr." },
      ],
      abschnitte,
      unterschriften: istFwd ? FWD_UNTERSCHRIFTEN : INFRAGO_UNTERSCHRIFTEN,
    },
  };
}
