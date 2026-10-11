// ============================================================
//  VT2609 · LE GÉNÉRATEUR DU SOL — le cahier V10 complet sur 14 jours
//    node src/__tests__/vt2609/welt/generieren.mjs
//
//  Le cahier (docs/AUTOPILOT/VT2609/CAHIER-V10-14-TAGE.md) donne les CIBLES :
//  15 Mitarbeiter et leurs Lohnkosten, 7 Baustellen et leur Erlös, la
//  matrice Lohn × Baustelle, les sept sources de Kosten chantier par
//  chantier. Il ne donne pas les 200 Schichten qui les produisent. Ce
//  fichier est le Drehbuch : une spécification COMPACTE (qui travaille où,
//  quel jour, à quelle heure, avec quelle fonction) que le générateur
//  déplie en `datensatz.json`, le sol que welt.js bâtit et que kalender.js
//  rejoue par les portes.
//
//  L'ARGENT SE FERME CELLULE PAR CELLULE. Une cellule = un homme × un
//  chantier, avec sa cible (la matrice de transport ci-dessous, dont les
//  lignes font les Lohnkosten de chaque homme et les colonnes le Lohn de
//  chaque Baustelle). Chaque cellule porte deux inconnues que la dérivation
//  résout dans les MOTEURS (_orakel-ableiten.test.js) : les minutes d'un
//  Ausgleich, et le delta de minutes d'une Schicht « justierbar ». Deux
//  fonctions de taux différents (écart 1,20 €) rendent tout écart pair
//  fermable ; tous les montants fixes sont pairs (taux multiples de 0,40 €,
//  durées 5,5 / 7,5 / 9 / 11 / 12 h, SZ 50 %, FZ 125 %, NZ 25 % sur des taux
//  multiples de 0,80 €).
//
//  Le générateur ESTIME les montants fixes avec les règles de la maison
//  (Pausenregel 5 h → 30 min, 9 h → 45, 10 h → 60 ; Zuschläge) et choisit
//  pour chaque homme le Grundlohn (multiple de 1,20 €) qui laisse à chaque
//  cellule un écart entre 60 et 640 €. L'estimation n'est PAS l'oracle :
//  l'oracle se lit dans les moteurs. Mais ce soir (VT10F) l'estimation est
//  tombée sur le moteur au centime, et c'est ce qui rend l'itération courte.
// ============================================================
import { writeFileSync, readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const ZIEL_PFAD = fileURLToPath(new URL("./datensatz.json", import.meta.url));
/** La solution DÉRIVÉE (_orakel-ableiten, mode « ausgleich ») : minutes des Ausgleich et deltas des
 *  Schichten justierbar, par cellule « maId|zelle ». Absente tant qu'elle n'a pas été dérivée. */
const LOESUNG_PFAD = fileURLToPath(new URL("./loesung.json", import.meta.url));
const LOESUNG = existsSync(LOESUNG_PFAD) ? JSON.parse(readFileSync(LOESUNG_PFAD, "utf8")).loesung || {} : {};
const r2 = (x) => Math.round(x * 100) / 100;

// ------------------------------------------------------------
//  LA FENÊTRE — jeudi 26.11 → mercredi 09.12.2026 (concept LAUF 3, §3)
//
//  08.10.2026 · LAUF 3. La fenêtre de septembre (jeudi 24.09 → mercredi
//  07.10, CAHIER §Annexe C) est passée et son mois est clos sur le staging.
//  La nouvelle garde la MÊME FORME de semaine — jeudi au mercredi, dix jours
//  ouvrés, deux dimanches — parce qu'elle est décalée de NEUF SEMAINES
//  exactement (63 jours) : chaque jeton du PLAN retombe sur le même jour de
//  semaine. Deux choses ne se déduisent pas de ce décalage :
//
//    1. LE MOIS CHANGE AU SIXIÈME JOUR (01.12), et non au huitième. Un fait
//       ancré au MOIS — Leasingrate, Kfz-Versicherung Q4, les huit Umlagen,
//       le loyer — se pose donc au 01.12 (début du nouveau mois) ou au 30.11
//       (fin de l'ancien : Kfz-Steuer et Verpflegung), jamais à la place que
//       le décalage lui donnerait. Un fait ancré au JOUR DE TRAVAIL garde sa
//       place relative dans son acte.
//    2. IL N'Y A AUCUN FEIERTAG dans la fenêtre, ni en Hesse ni en
//       Bade-Wurtemberg. Le code doit accepter son absence. La preuve de la
//       majoration FZ à 125 % ne se perd pas pour autant : elle vit au banc
//       ciblé, hors fenêtre et hors monde, dans
//       src/lib/__tests__/wortlaut-479-fz-125-die-nacht-auf-dem-feiertag.test.js
//       (WELT.md §7.2).
// ------------------------------------------------------------
// ------------------------------------------------------------
//  11.10.2026 · LAUF 4 — LA FENÊTRE PASSE À VINGT ET UN JOURS, du jeudi 26.11
//  au mercredi 16.12.2026 (concept LAUF 4, §12 décision 1 ; Wortlaut 542).
//  Ce qui était vrai le reste, et ce bloc le garde par construction :
//    · les quatorze premiers jours sont ceux du LAUF 3, jeton pour jeton ;
//    · le mois change au sixième jour (01.12), novembre se clôt au huitième
//      (03.12, geste du Lohn, pas un fait du sol) ;
//    · les sept chantiers B01 à B07 finissent le 09.12 (BAUSTELLEN_ENDE) :
//      aucune Schicht ne se pose sur eux après ce jour, et les Rechnungen
//      gardent leur Leistungszeitraum du 26.11 au 09.12.
//  La troisième semaine (10.12 au 16.12) est l'acte A4, plus bas. Le
//  Drehbuch v3 (DREHBUCH-14-TAGE.json) reste le Drehbuch des quatorze jours :
//  sa fenêtre est `periodeLauf3` dans le sol, et le banc du Drehbuch la lit là.
// ------------------------------------------------------------
const TAGE = ["2026-11-26", "2026-11-27", "2026-11-28", "2026-11-29", "2026-11-30", "2026-12-01", "2026-12-02",
  "2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06", "2026-12-07", "2026-12-08", "2026-12-09",
  "2026-12-10", "2026-12-11", "2026-12-12", "2026-12-13", "2026-12-14", "2026-12-15", "2026-12-16"];
/** Les quatorze jours du LAUF 3 : la fenêtre du Drehbuch v3, gardée telle quelle. */
const TAGE_LAUF3 = TAGE.slice(0, 14);
/** Le dernier jour de travail des sept chantiers semés (Projekte VT2609-B01 à B07, Leistungszeitraum
 *  du 26.11 au 09.12). Un fait du sol, et non « le dernier jour de la fenêtre » : depuis le LAUF 4 les
 *  deux ne coïncident plus, et ce qui lisait l'un pour l'autre se trompait d'une semaine. */
const BAUSTELLEN_ENDE = "2026-12-09";
/** `null`, et non une date hors fenêtre : un `FEIERTAG` posé hors fenêtre se comparerait VRAI au
 *  `folge` vide que `nachtZuschlag` rend au dernier jour, et majorerait une nuit sans raison.
 *  La troisième semaine n'en porte pas non plus : ni la Hesse ni le Bade-Wurtemberg n'ont de jour
 *  férié entre le 10 et le 16.12.2026. */
const FEIERTAG = null;
const SONNTAGE = new Set(["2026-11-29", "2026-12-06", "2026-12-13"]);
/** Les samedis travaillés SANS majoration (la règle Samstagszuschlag est inactive) : le `fall` de la
 *  Schicht le DIT, pour qu'un samedi à 0 € de Zuschlag ne se lise pas comme un oubli. En septembre
 *  ce jour était écrit en dur (« 2026-09-26 ») et le second samedi, le 03.10, portait le Feiertag.
 *  Le samedi 12.12 et le dimanche 13.12 sont des jours du calendrier, pas des jours travaillés : les
 *  chantiers sont finis. Le sol les nomme quand même, parce qu'un jour de la fenêtre se lit dans le
 *  sol et jamais dans une liste recopiée ailleurs. */
const SAMSTAGE = new Set(["2026-11-28", "2026-12-05", "2026-12-12"]);
const PHASEN = [
  { id: "A1", name: "CONSTRUIRE", von: "2026-11-26", bis: "2026-11-30" },
  { id: "A2", name: "PERTURBER", von: "2026-12-01", bis: "2026-12-05" },
  { id: "A3", name: "EXPLIQUER ET CLÔTURER", von: "2026-12-06", bis: "2026-12-09" },
  { id: "A4", name: "FINIR ET RECOMMENCER", von: "2026-12-10", bis: "2026-12-16" },
];
const ABSCHNITTE = [
  { nr: 1, von: "2026-11-26", bis: "2026-11-30" },
  { nr: 2, von: "2026-12-01", bis: "2026-12-05" },
  { nr: 3, von: "2026-12-06", bis: "2026-12-09" },
];

// ------------------------------------------------------------
//  LES FONCTIONS — le catalogue de la maison et ses Zusätze (VT10F)
// ------------------------------------------------------------
const FUNKTIONEN = {
  100: "100 SI", 150: "150 SA", 175: "175 SA W", 200: "200 ARB", 225: "225 ARB W", 250: "250 BAE",
  275: "275 MO LF", 300: "300 SAS", 325: "325 BÜP", 350: "350 HBÜP", 375: "375 HIB", 400: "400 ATWS BED", 425: "425 WS HFE",
};
const ZUSATZ = { 100: 0, 150: 1.2, 175: 1.2, 200: 0, 225: 0.8, 250: 1.2, 275: 2.4, 300: 2.4, 325: 1.2, 350: 2.4, 375: 1.2, 400: 2.4, 425: 1.2 };
/** Un code dont le taux (Grundlohn + Zusatz) reste multiple de 1,20 € : centimes ENTIERS par minute. */
const ganzeCent = (code) => ZUSATZ[code] !== 0.8;

// ------------------------------------------------------------
//  LES 7 BAUSTELLEN (CAHIER §4 F) — Erlös, Kosten par source (§5 I)
// ------------------------------------------------------------
const BAUSTELLEN = [
  { key: "B01", name: "VT2609-B01 Frankfurt", ort: "Frankfurt", anr: "A9001001", kunde: "DB InfraGO · RB Mitte", adresse: "Im Hauptbahnhof, 60329 Frankfurt", erloes: 34400, rolle: "Très rentable",
    lohn: 14800, fuel: 1100, material: 650, unterkunft: 0, fuhrpark: 350, verwaltung: 700, statistik: 732.41, kosten: 18332.41, ergebnis: 16067.59, marge: 46.71 },
  { key: "B02", name: "VT2609-B02 Mannheim", ort: "Mannheim", anr: "A9001002", kunde: "DB InfraGO · RB Südwest", adresse: "Willy-Brandt-Platz 17, 68161 Mannheim", erloes: 27500, rolle: "Normal",
    lohn: 13600, fuel: 1300, material: 900, unterkunft: 1100, fuhrpark: 400, verwaltung: 700, statistik: 339.90, kosten: 18339.90, ergebnis: 9160.10, marge: 33.31 },
  { key: "B03", name: "VT2609-B03 Karlsruhe", ort: "Karlsruhe", anr: "A9001003", kunde: "AVG Karlsruhe", adresse: "Bahnhofplatz 1a, 76137 Karlsruhe", erloes: 30600, rolle: "Nachtrag + Schulung",
    lohn: 14900, fuel: 1500, material: 1200, unterkunft: 1200, fuhrpark: 500, verwaltung: 1200, statistik: 1332.84, kosten: 21832.84, ergebnis: 8767.16, marge: 28.65 },
  { key: "B04", name: "VT2609-B04 Saarbrücken", ort: "Saarbrücken", anr: "A9001004", kunde: "Saarbahn GmbH", adresse: "Am Hauptbahnhof 6-12, 66111 Saarbrücken", erloes: 18500, rolle: "Déficitaire",
    lohn: 12400, fuel: 1200, material: 800, unterkunft: 1500, fuhrpark: 350, verwaltung: 1600, statistik: 2593.72, kosten: 20443.72, ergebnis: -1943.72, marge: -10.51 },
  { key: "B05", name: "VT2609-B05 Darmstadt", ort: "Darmstadt", anr: "A9001005", kunde: "HEAG mobilo", adresse: "Am Hauptbahnhof 20, 64293 Darmstadt", erloes: 21000, rolle: "Rechnung initialement absente",
    lohn: 10200, fuel: 600, material: 400, unterkunft: 0, fuhrpark: 450, verwaltung: 400, statistik: 335.13, kosten: 12385.13, ergebnis: 8614.87, marge: 41.02 },
  { key: "B06", name: "VT2609-B06 Nürnberg", ort: "Nürnberg", anr: "A9001006", kunde: "DB InfraGO · RB Süd", adresse: "Bahnhofsplatz 9, 90443 Nürnberg", erloes: 38600, rolle: "Panne/Fuhrpark coûteux",
    lohn: 16700, fuel: 1900, material: 1300, unterkunft: 1900, fuhrpark: 2200, verwaltung: 2190, statistik: 766.27, kosten: 26956.27, ergebnis: 11643.73, marge: 30.17 },
  { key: "B07", name: "VT2609-B07 Kaiserslautern", ort: "Kaiserslautern", anr: "A9001007", kunde: "DB InfraGO · RB Südwest", adresse: "Bahnhofstr. 1, 67655 Kaiserslautern", erloes: 18700, rolle: "Unvollständig, puis rentable",
    lohn: 8900, fuel: 800, material: 700, unterkunft: 800, fuhrpark: 660, verwaltung: 500, statistik: 179.73, kosten: 12539.73, ergebnis: 6160.27, marge: 32.94 },
];
const BS = Object.fromEntries(BAUSTELLEN.map((b) => [b.key, b]));

// ------------------------------------------------------------
//  LES 15 MITARBEITER (CAHIER §2 B, C) — et la MATRICE DE TRANSPORT
//  (lignes = Lohnkosten cible de l'homme, colonnes = Lohn de la Baustelle).
//  Chaque homme a un chantier d'attache (H), un second (S), parfois un
//  troisième (T) et un quatrième (Q) — M10 en a quatre : « M10 déjà chargé ».
// ------------------------------------------------------------
// 11.09.2026, ordre de Wilfrid (« crée des équipes de covoiturage ») — LES
// ADRESSES SE RESSEMBLENT PAR CHANTIER. Le moteur des Fahrgemeinschaften ne
// propose un trajet qu'entre hommes de la MÊME zone (la PLZ, lib/geo.js
// `naehe` : même PLZ = « nah »), planifiés au même chantier à la même heure,
// avec un conducteur qui a un véhicule. Les quinze adresses d'origine étaient
// quinze gares de quinze villes : personne n'habitait près de personne, et la
// campagne n'a jamais pu jouer un seul covoiturage (« ALLEIN, niemand aus
// derselben Gegend zur selben Zeit », mesuré le 11.09). Désormais les hommes
// d'un chantier partagent la PLZ de sa ville : Frankfurt 60329 (M03, M04, M05),
// Darmstadt 64293 (M01, M02), Mannheim 68161 (M06, M09, M10), Karlsruhe 76137
// (M08, M11), Saarbrücken 66111 (M12, M13), Nürnberg 90443 (M07, M14, M15).
// Chaque groupe a un conducteur avec véhicule (M03, M01, M09, M11, M13, M14 et
// M07). Rien de l'argent ne dépend d'une adresse : les Anfragen de carburant
// portent leur montant, elles ne le calculent pas.
const MITARBEITER = [
  { id: "m01", nr: "M01", name: "Jonas Weber", startpunkt: "Rheinstr. 5, 64293 Darmstadt", sprache: "de", lohnkosten: 6500, funktionen: [100, 150, 250, 300, 325], zellen: { H: ["B05", 4000], S: ["B01", 2500] }, vertrag: "vollzeit_168", steuerklasse: "1" },
  { id: "m02", nr: "M02", name: "Emre Kaya", startpunkt: "Am Hauptbahnhof 20, 64293 Darmstadt", sprache: "tr", lohnkosten: 6200, funktionen: [100, 175, 250, 350, 375], zellen: { H: ["B05", 6200] }, vertrag: "vollzeit_168", steuerklasse: "3" },
  { id: "m03", nr: "M03", name: "Camille Perrin", startpunkt: "Im Hauptbahnhof, 60329 Frankfurt", sprache: "fr", lohnkosten: 6100, funktionen: [150, 200, 275, 325, 400], zellen: { H: ["B01", 6100] }, vertrag: "vollzeit_168", steuerklasse: "1" },
  { id: "m04", nr: "M04", name: "Oliver Grant", startpunkt: "Kaiserstr. 50, 60329 Frankfurt", sprache: "en", lohnkosten: 6400, funktionen: [175, 225, 250, 300, 425], zellen: { H: ["B01", 3000], S: ["B07", 3400] }, vertrag: "vollzeit_168", steuerklasse: "4" },
  { id: "m05", nr: "M05", name: "Lukas Brandt", startpunkt: "Mainzer Landstr. 10, 60329 Frankfurt", sprache: "de", lohnkosten: 6000, funktionen: [100, 150, 275, 350, 400], zellen: { H: ["B01", 3200], S: ["B07", 2800] }, vertrag: "vollzeit_168", steuerklasse: "1" },
  { id: "m06", nr: "M06", name: "Andrei Popescu", startpunkt: "Neckarauer Str. 3, 68161 Mannheim", sprache: "ro", lohnkosten: 5900, funktionen: [200, 225, 250, 325, 375], zellen: { H: ["B02", 5900] }, vertrag: "vollzeit_168", steuerklasse: "5" },
  { id: "m07", nr: "M07", name: "Kamil Nowak", startpunkt: "Bahnhofstr. 12, 90443 Nürnberg", sprache: "pl", lohnkosten: 6800, funktionen: [100, 175, 300, 350, 425], zellen: { H: ["B06", 5200], S: ["B07", 1600] }, vertrag: "vollzeit_168", steuerklasse: "1" },
  { id: "m08", nr: "M08", name: "Léa Martin", startpunkt: "Kaiserstr. 100, 76137 Karlsruhe", sprache: "fr", lohnkosten: 6100, funktionen: [150, 200, 275, 325, 400], zellen: { H: ["B03", 6100] }, vertrag: "vollzeit_168", steuerklasse: "1" },
  { id: "m09", nr: "M09", name: "Mehmet Yıldız", startpunkt: "Willy-Brandt-Platz 17, 68161 Mannheim", sprache: "tr", lohnkosten: 5800, funktionen: [175, 225, 250, 375, 425], zusaetze: { 425: 2.4 }, zellen: { H: ["B02", 4900], S: ["B04", 900] }, vertrag: "vollzeit_168", steuerklasse: "1" },
  { id: "m10", nr: "M10", name: "Tobias Reim", startpunkt: "Schwetzinger Str. 8, 68161 Mannheim", sprache: "de", lohnkosten: 6000, funktionen: [100, 150, 200, 300, 325], zellen: { H: ["B02", 2800], S: ["B03", 3200] }, vertrag: "vollzeit_168", steuerklasse: "1" },
  { id: "m11", nr: "M11", name: "Sarah Collins", startpunkt: "Bahnhofplatz 1a, 76137 Karlsruhe", sprache: "en", lohnkosten: 6700, funktionen: [175, 250, 275, 350, 400], zellen: { H: ["B03", 5600], S: ["B07", 1100] }, vertrag: "vollzeit_168", steuerklasse: "1" },
  { id: "m12", nr: "M12", name: "Ioana Dumitru", startpunkt: "Bahnhofstr. 9, 66111 Saarbrücken", sprache: "ro", lohnkosten: 5900, funktionen: [100, 200, 225, 300, 375], zellen: { H: ["B04", 5900] }, vertrag: "teilzeit_100", steuerklasse: "1" },
  { id: "m13", nr: "M13", name: "Piotr Zieliński", startpunkt: "Am Hauptbahnhof 6-12, 66111 Saarbrücken", sprache: "pl", lohnkosten: 5600, funktionen: [150, 175, 250, 325, 425], zusaetze: { 425: 2.4 }, zellen: { H: ["B04", 5600] }, vertrag: "vollzeit_168", steuerklasse: "1" },
  { id: "m14", nr: "M14", name: "Stefan Huber", startpunkt: "Bahnhofsplatz 9, 90443 Nürnberg", sprache: "de", lohnkosten: 7200, funktionen: [100, 225, 275, 350, 400], zusaetze: { 275: 1.2 }, zellen: { H: ["B06", 7200] }, vertrag: "vollzeit_168", steuerklasse: "3" },
  { id: "m15", nr: "M15", name: "Burak Şahin", startpunkt: "Marienstr. 4, 90443 Nürnberg", sprache: "tr", lohnkosten: 4300, funktionen: [150, 200, 250, 375, 425], zellen: { H: ["B06", 4300] }, vertrag: "vollzeit_168", steuerklasse: "1", austritt: "2026-12-07" },
];

// ------------------------------------------------------------
//  LE JOUR PAR JOUR — un jeton par homme et par jour (14 colonnes :
//  26 27 28 29 30 novembre | 01 02 03 04 05 06 07 08 09 décembre).
//  Le PLAN n'a pas bougé d'un jeton depuis septembre : le décalage de neuf
//  semaines rend le même jour de semaine à chaque colonne.
//   H / S / T / Q  Schicht 06:00-18:00 sur la cellule (11 h nettes)
//   H9  06:00-16:00 (9 h, Reise/VMA)   H7  06:00-14:00 (7,5 h)   H13 06:00-19:00 (12 h, Tagesstunden)
//   N   nuit 22:00-06:00 sur H (7,5 h, NZ)      D   double : H 06:00-12:00 puis S 13:00-19:00
//   B   Büro 08:00-12:00 puis H 13:00-19:00 (5,5 h)   b   Büro seul
//   K Krank · U Urlaub · P UP (Schulung) · -  libre
//   AH / AS / AT / AQ  Ausgleich sur la cellule (dérivé)
//  Les week-ends : 28.11 samedi (sans SZ), 29.11 dimanche (SZ), 05.12
//  samedi (sans SZ), 06.12 dimanche (SZ). Aucun Feiertag dans la fenêtre :
//  le 05.12 remplace le 03.10 de septembre, qui portait le FZ à 125 %.
//  M15 quitte la maison le 07.12.
// ------------------------------------------------------------
// 08.10.2026 · LAUF 3, TROIS JETONS DEPLACES — ET POURQUOI. Le Feiertag du
// 03.10 payait onze heures à 225 % (base + FZ 125 %) à douze hommes. La
// fenêtre du 26.11 n'a aucun Feiertag : chaque cellule qui travaillait ce
// jour-là perd d'un coup l'équivalent de treize heures de travail. Pour M04,
// M05 et M11 cette perte tombe sur UNE SEULE de leurs deux cellules, et plus
// aucun Grundlohn ne laissait les deux écarts dans les bornes que la
// dérivation sait refermer ([80, 560] € : un Ausgleich plafonne à 660 minutes
// et son delta à 180). Les cibles du cahier ne se touchent pas ; ce sont donc
// les heures qui se rééquilibrent entre les deux chantiers de ces trois
// hommes, à charge de travail quasi inchangée :
//   M04, jeudi 26.11 : sa journée sur B01 devient une DOUBLE journée
//        (B01 le matin, B07 l'après-midi) — 5,5 h passent de B01 à B07.
//   M05, mercredi 02.12 : sa journée sur B07 passe sur B01 — onze heures.
//        Sa demande de carburant refusée du 02.12 reste sur B01, où il est.
//   M11, lundi 30.11 : sa DOUBLE journée devient une journée pleine sur B03
//        — 5,5 h passent de B07 à B03.
// Le compte des doubles journées ne change pas (deux : M04 le 26.11, M10 le
// 01.12), ni celui des Zuweisungen (140 Schichten nommées, 162 avec les
// Ausgleich).
//
// DEUX JOURNÉES DE BUREAU CHANGENT DE MOIS, pour la même raison. Le cahier
// veut TRENTE Bürotage contrôlés, un par homme et par MOIS. Le mois changeant
// au sixième jour et non au huitième, les deux journées de bureau de M01
// (jours 6 et 8) et de M03 (jours 7 et 12) tombaient toutes les quatre en
// décembre, et novembre n'en portait aucune pour ces deux hommes. Chacun
// échange donc sa première journée de bureau de décembre contre sa journée
// pleine du jeudi 26.11 : l'argent ne bouge pas d'un centime, parce qu'un
// jeton B pose 5,5 h sur la cellule H l'après-midi et un jeton H en pose 11,
// et que l'échange rend à la cellule exactement ce qu'il lui prend, les deux
// jours étant des jours de semaine sans majoration. M11 perd sa double journée du 30.11 et c'est une contrainte,
// pas un choix : la dérivation cherche sa Schicht « justierbar » parmi les
// journées pleines 06:00-18:00 d'une cellule, et une demi-journée de double
// n'en est pas une. B07 n'aurait plus eu aucune Schicht ajustable.
const PLAN = {
  //     26    27    28    29    30    01    02    03    04    05    06    07    08    09   | 10   11   12   13   14   15   16
  m01: ["B", "S", "H", "S", "S", "H", "P", "B", "K", "H", "H", "U", "AS", "AH", "-", "-", "-", "-", "-", "-", "-"],
  m02: ["H", "B", "H", "H", "H9", "P", "K", "B", "H", "H", "H", "U", "H", "AH", "-", "-", "-", "-", "-", "-", "-"],
  m03: ["B", "H", "H", "H", "H", "P", "H", "N", "K", "H", "H", "B", "U", "AH", "-", "-", "-", "-", "-", "-", "-"],
  m04: ["D", "B", "H", "H", "S", "S", "S", "B", "P", "S", "AS", "K", "U", "AH", "-", "-", "-", "-", "-", "-", "-"],
  m05: ["B", "S", "H", "S", "H", "K", "H", "B", "P", "H", "S", "AS", "U", "AH", "-", "-", "-", "-", "-", "-", "-"],
  m06: ["H", "B", "H", "H", "K", "H", "P", "B", "H", "H", "H", "U", "H", "AH", "-", "-", "-", "-", "-", "-", "-"],
  m07: ["H", "B", "H", "H", "S", "K", "S", "B", "P", "H", "H", "U", "AS", "AH", "-", "-", "-", "-", "-", "-", "-"],
  m08: ["H", "B", "H", "H", "H9", "H", "K", "B", "P", "H", "H", "U", "H", "AH", "-", "-", "-", "-", "-", "-", "-"],
  m09: ["H", "B", "H", "H", "S", "N", "K", "P", "B", "H", "H", "U", "AS", "AH", "-", "-", "-", "-", "-", "-", "-"],
  m10: ["B", "K", "-", "S", "H", "D", "S", "B", "P", "S", "H", "U", "AS", "AH", "-", "-", "-", "-", "-", "-", "-"],
  m11: ["H", "B", "H", "H", "H", "K", "P", "B", "AS", "H", "H", "U", "S", "AH", "-", "-", "-", "-", "-", "-", "-"],
  m12: ["H", "B", "H", "H", "H", "P", "K", "B", "H", "H", "H", "U", "H", "AH", "-", "-", "-", "-", "-", "-", "-"],
  m13: ["H", "B", "H", "H", "H", "H", "P", "B", "K", "H", "H", "U", "H", "AH", "-", "-", "-", "-", "-", "-", "-"],
  m14: ["H", "B", "H", "H", "H13", "K", "P", "N", "-", "H", "H", "U", "B", "AH", "-", "-", "-", "-", "-", "-", "-"],
  m15: ["H", "B", "H", "H", "U", "K", "P", "B", "AH", "H", "H", "-", "-", "-", "-", "-", "-", "-", "-", "-", "-"],
};

// ------------------------------------------------------------
//  Les règles de la maison, pour l'ESTIMATION (le moteur reste l'oracle).
// ------------------------------------------------------------
const NETTO = { "06:00-18:00": 11, "06:00-16:00": 9, "06:00-14:00": 7.5, "06:00-19:00": 12, "22:00-06:00": 7.5, "06:00-12:00": 5.5, "13:00-19:00": 5.5 };
const zeiten = (typ) => {
  const suffix = (typ.match(/[0-9]+$/) || [""])[0];
  if (typ === "N") return "22:00-06:00";
  return { "": "06:00-18:00", "9": "06:00-16:00", "7": "06:00-14:00", "13": "06:00-19:00" }[suffix];
};

function bauen() {
  const ausgabe = { mitarbeiter: [], kalender: {}, schaetzung: {} };
  let zuweisungen = 0;
  for (const m of MITARBEITER) {
    const jetons = PLAN[m.id];
    if (jetons.length !== TAGE.length) throw new Error(`${m.nr} : ${jetons.length} jetons au lieu de ${TAGE.length}`);
    const zellen = Object.entries(m.zellen).map(([k, [bs, ziel]]) => ({ k, bs, ziel }));
    const zelle = (k) => { const z = zellen.find((x) => x.k === k); if (!z) throw new Error(`${m.nr} : cellule ${k} inconnue`); return z; };
    const sonder = []; const abwesenheit = []; const buero = []; const ausgleich = [];
    let fnIdx = 0;
    const naechsteFunktion = (nurGanzeCent = false) => {
      for (let i = 0; i < m.funktionen.length; i++) {
        const code = m.funktionen[(fnIdx + i) % m.funktionen.length];
        if (!nurGanzeCent || ganzeCent(code)) { fnIdx = (fnIdx + i + 1) % m.funktionen.length; return code; }
      }
      throw new Error(`${m.nr} : aucune fonction à centimes entiers`);
    };
    const schicht = (datum, typ, k, fall) => {
      const z = zelle(k);
      const [von, bis] = zeiten(typ).split("-");
      const code = naechsteFunktion(false);
      sonder.push({ datum, funktion: FUNKTIONEN[code], von, bis, baustelle: z.bs, fall });
      zuweisungen++;
    };
    jetons.forEach((jeton, i) => {
      const datum = TAGE[i];
      const istSonntag = SONNTAGE.has(datum); const istFeiertag = datum === FEIERTAG;
      const fall = istFeiertag ? "FEIERTAG → FZ" : istSonntag ? "SONNTAG → SZ" : SAMSTAGE.has(datum) ? "Samstag (kein SZ)" : undefined;
      if (jeton === "-") return;
      if (jeton === "K") { abwesenheit.push({ typ: "krank", von: datum, bis: datum, grund: "Krankmeldung mit AU" }); return; }
      if (jeton === "U") { abwesenheit.push({ typ: "urlaub", von: datum, bis: datum, grund: "Urlaubsantrag" }); return; }
      if (jeton === "P") { abwesenheit.push({ typ: "up", von: datum, bis: datum, grund: "Sicherheitsunterweisung (UP)" }); return; }
      if (jeton === "b") { buero.push({ datum, von: "08:00", bis: "12:00" }); return; }
      if (jeton === "B") {
        buero.push({ datum, von: "08:00", bis: "12:00" });
        const z = zelle("H"); const code = naechsteFunktion(false);
        sonder.push({ datum, funktion: FUNKTIONEN[code], von: "13:00", bis: "19:00", baustelle: z.bs, fall: "Büro am Vormittag, Baustelle am Nachmittag (5,5 h)" });
        zuweisungen++; return;
      }
      if (jeton === "D") {
        const zh = zelle("H"); const zs = zelle("S");
        sonder.push({ datum, funktion: FUNKTIONEN[naechsteFunktion(false)], von: "06:00", bis: "12:00", baustelle: zh.bs, fall: "double journée — matin" });
        sonder.push({ datum, funktion: FUNKTIONEN[naechsteFunktion(false)], von: "13:00", bis: "19:00", baustelle: zs.bs, fall: "double journée — après-midi, l'autre chantier" });
        zuweisungen += 2; return;
      }
      if (jeton.startsWith("A")) {
        const z = zelle(jeton.slice(1));
        ausgleich.push({ datum, funktion: null, von: "08:00", baustelle: z.bs, zelle: z.k, minuten: 0 });
        return;
      }
      if (jeton === "N") {
        const z = zelle("H");
        sonder.push({ datum, funktion: null, von: "22:00", bis: "06:00", baustelle: z.bs, fall: "NACHT → NZ", nacht: true });
        zuweisungen++; return;
      }
      const typ = jeton; const k = jeton.replace(/[0-9]+$/, "");
      const fallTyp = typ.endsWith("9") ? "9 h netto → Reise/VMA" : typ.endsWith("7") ? "7,5 h netto" : typ.endsWith("13") ? "12 h netto — Tagesstunden (Klärung M14)" : undefined;
      schicht(datum, typ, k, fallTyp || fall);
    });
    ausgabe.mitarbeiter.push(m);
    ausgabe.kalender[m.id] = { serie: null, sonder, abwesenheit, buero, ausgleich, zellen };
  }
  ausgabe.zuweisungen = zuweisungen;
  return ausgabe;
}

// ------------------------------------------------------------
//  L'ESTIMATION et le choix du Grundlohn.
// ------------------------------------------------------------
const zusatzVon = (m, code) => (m.zusaetze && m.zusaetze[code] != null ? m.zusaetze[code] : ZUSATZ[code]);
function schaetze(m, kal, G) {
  const satz = (code) => r2(G + zusatzVon(m, code));
  const je = {};
  for (const z of kal.zellen) je[z.k] = 0;
  const zelleVon = (bs) => kal.zellen.find((z) => z.bs === bs).k;
  for (const s of kal.sonder) {
    const k = zelleVon(s.baustelle);
    const code = s.funktion ? +s.funktion.split(" ")[0] : null;
    const netto = NETTO[`${s.von}-${s.bis}`];
    if (netto == null) throw new Error(`${m.nr} : durée inconnue ${s.von}-${s.bis}`);
    if (s.nacht) { je[k] += 0; continue; } // la nuit se chiffre après le choix de sa fonction
    const st = satz(code);
    let eur = netto * st;
    if (SONNTAGE.has(s.datum)) eur += 0.5 * netto * st;
    if (s.datum === FEIERTAG) eur += 1.25 * netto * st;
    je[k] = r2(je[k] + eur);
  }
  return je;
}
/** Le code de nuit : Grundlohn + Zusatz multiple de 0,80 € (parité du NZ). */
/** Une nuit 22:00-06:00 déborde sur le jour suivant : 6 h brutes après minuit, soit 5,625 h nettes sur 7,5.
 *  Si ce jour est un dimanche (SZ 50 %) ou le Feiertag (FZ 125 %), le moteur les majore — le générateur aussi. */
function nachtZuschlag(datum, satz) {
  // Le lendemain, par l'index des jours (jamais par toISOString : l'UTC recule d'un jour en CEST).
  const i = TAGE.indexOf(datum);
  const folge = i >= 0 && i + 1 < TAGE.length ? TAGE[i + 1] : "";
  const nettoNachMitternacht = 7.5 * 6 / 8;
  if (folge === FEIERTAG) return nettoNachMitternacht * satz * 1.25;
  if (SONNTAGE.has(folge)) return nettoNachMitternacht * satz * 0.5;
  return 0;
}
function nachtCode(m, G) {
  const k = Math.round(G / 1.2);
  const deborde = (kal) => (kal.sonder || []).some((x) => x.nacht && nachtZuschlag(x.datum, 1) > 0);
  const passt = (code) => {
    const s = Math.round((G + zusatzVon(m, code)) * 100);
    if (s % 80 !== 0) return false;
    // Une nuit qui déborde sur un dimanche ou le Feiertag majore 5,625 h nettes : centimes pairs seulement si le taux est multiple de 0,64 €.
    return !m._kal || !deborde(m._kal) || s % 64 === 0;
  };
  const code = m.funktionen.find(passt);
  if (code == null) throw new Error(`${m.nr} : aucun code de nuit à taux multiple de 0,80 € pour G=${G} (k=${k})`);
  return code;
}

function grundlohnWaehlen(m, kal) {
  let best = null;
  for (let k = 30; k <= 70; k++) {
    const G = r2(k * 1.2);
    let nacht = null;
    try { if (kal.sonder.some((s) => s.nacht)) nacht = nachtCode(m, G); } catch { continue; }
    const je = schaetze(m, kal, G);
    if (nacht != null) for (const s of kal.sonder.filter((x) => x.nacht)) {
      const k2 = kal.zellen.find((z) => z.bs === s.baustelle).k;
      je[k2] = r2(je[k2] + 7.5 * (G + zusatzVon(m, nacht)) * 1.25 + nachtZuschlag(s.datum, G + zusatzVon(m, nacht)));
    }
    const luecken = kal.zellen.map((z) => r2(z.ziel - je[z.k]));
    if (luecken.some((l) => l < 80 || l > 560)) continue;
    const score = luecken.reduce((s, l) => s + Math.abs(l - 350), 0);
    if (!best || score < best.score) best = { G, nacht, je, luecken, score };
  }
  if (!best) {
    // On rend le meilleur candidat même hors bornes, pour que le rapport dise quoi ajuster.
    for (let k = 30; k <= 70; k++) {
      const G = r2(k * 1.2);
      let nacht = null;
      try { if (kal.sonder.some((s) => s.nacht)) nacht = nachtCode(m, G); } catch { continue; }
      const je = schaetze(m, kal, G);
      if (nacht != null) for (const s of kal.sonder.filter((x) => x.nacht)) {
        const k2 = kal.zellen.find((z) => z.bs === s.baustelle).k;
        je[k2] = r2(je[k2] + 7.5 * (G + zusatzVon(m, nacht)) * 1.25 + nachtZuschlag(s.datum, G + zusatzVon(m, nacht)));
      }
      const luecken = kal.zellen.map((z) => r2(z.ziel - je[z.k]));
      const score = luecken.reduce((s, l) => s + Math.abs(l - 350), 0);
      if (!best || score < best.score) best = { G, nacht, je, luecken, score, horsBornen: true };
    }
    // 08.10.2026 · LAUF 3 : quand aucun Grundlohn ne tient les bornes, le rapport imprime TOUS
    // les candidats et leurs écarts par cellule. Sans cela on ne voit qu'un « hors bornes » muet,
    // et on ne sait pas si c'est le Grundlohn qui manque ou le PLAN de l'homme qui est mal réparti.
    if (best) {
      best.kandidaten = [];
      for (let k = 30; k <= 70; k++) {
        const G = r2(k * 1.2);
        let nacht = null;
        try { if (kal.sonder.some((s) => s.nacht)) nacht = nachtCode(m, G); } catch { continue; }
        const je = schaetze(m, kal, G);
        if (nacht != null) for (const s of kal.sonder.filter((x) => x.nacht)) {
          const k2 = kal.zellen.find((z) => z.bs === s.baustelle).k;
          je[k2] = r2(je[k2] + 7.5 * (G + zusatzVon(m, nacht)) * 1.25 + nachtZuschlag(s.datum, G + zusatzVon(m, nacht)));
        }
        best.kandidaten.push({ G, luecken: kal.zellen.map((z) => ({ bs: z.bs, luecke: r2(z.ziel - je[z.k]) })) });
      }
    }
  }
  return best;
}

// ------------------------------------------------------------
//  LE RESTE DU SOL (CAHIER §5, §11) — posé tel que le cahier le chiffre.
// ------------------------------------------------------------
const FAHRZEUGE = [
  { id: "vt2609-fz-01", kennzeichen: "F-VT 2601", name: "Transporter Frankfurt", typ: "bus", verbrauch: 9.5, tuevBis: "2027-05-31", leasing: true, fahrer: "m03" },
  { id: "vt2609-fz-02", kennzeichen: "MA-VT 2602", name: "Kombi Mannheim", typ: "auto", verbrauch: 6.8, tuevBis: "2027-03-31", leasing: false, fahrer: "m09" },
  { id: "vt2609-fz-03", kennzeichen: "KA-VT 2603", name: "Pritsche Karlsruhe", typ: "auto", verbrauch: 8.2, tuevBis: "2027-01-31", leasing: true, fahrer: "m11" },
  { id: "vt2609-fz-04", kennzeichen: "SB-VT 2604", name: "Kombi Saarbrücken", typ: "auto", verbrauch: 6.5, tuevBis: "2026-12-03", leasing: false, fahrer: "m13", tuevAblauf: true },
  { id: "vt2609-fz-05", kennzeichen: "DA-VT 2605", name: "Transporter Darmstadt", typ: "bus", verbrauch: 9.8, tuevBis: "2027-08-31", leasing: true, fahrer: "m01" },
  { id: "vt2609-fz-06", kennzeichen: "N-VT 2606", name: "Sprinter Nürnberg", typ: "bus", verbrauch: 10.5, tuevBis: "2027-02-28", leasing: false, fahrer: "m14", panne: true },
  { id: "vt2609-fz-07", kennzeichen: "KL-VT 2607", name: "Kombi Kaiserslautern", typ: "auto", verbrauch: 6.9, tuevBis: "2026-12-07", leasing: false, fahrer: "m05", nachuntersuchung: true },
  { id: "vt2609-fz-08", kennzeichen: "AB-VT 2608", name: "Pritsche Aschaffenburg", typ: "auto", verbrauch: 8.0, tuevBis: "2027-06-30", leasing: false, fahrer: "m07" },
];
/** Fuhrpark 4 910 € (§5 M) : Steuer 420 · Versicherung 840 · Leasing 900 · Reparaturen 2 450 · Sonstiges 300,
 *  chaque ligne affectée par le Statistiker à SA Baustelle (§5 I : 350/400/500/350/450/2 200/660). */
const KFZ_KOSTEN = [
  { fahrzeugId: "vt2609-fz-06", art: "reparatur", bezeichnung: "Reparatur nach Panne — Getriebe", betrag: 2200, datum: "2026-12-04", baustelle: "B06", panne: true },
  { fahrzeugId: "vt2609-fz-03", art: "leasing", bezeichnung: "Leasingrate Dezember", betrag: 300, datum: "2026-12-01", baustelle: "B03" },
  { fahrzeugId: "vt2609-fz-03", art: "versicherung", bezeichnung: "Kfz-Versicherung Q4", betrag: 120, datum: "2026-12-01", baustelle: "B03" },
  { fahrzeugId: "vt2609-fz-03", art: "kfz_steuer", bezeichnung: "Kfz-Steuer", betrag: 80, datum: "2026-11-30", baustelle: "B03" },
  { fahrzeugId: "vt2609-fz-05", art: "leasing", bezeichnung: "Leasingrate Dezember", betrag: 300, datum: "2026-12-01", baustelle: "B05" },
  { fahrzeugId: "vt2609-fz-05", art: "sonstiges", bezeichnung: "Reifenwechsel", betrag: 150, datum: "2026-12-01", baustelle: "B05" },
  { fahrzeugId: "vt2609-fz-01", art: "leasing", bezeichnung: "Leasingrate Dezember", betrag: 300, datum: "2026-12-01", baustelle: "B02" },
  { fahrzeugId: "vt2609-fz-02", art: "versicherung", bezeichnung: "Kfz-Versicherung Q4", betrag: 100, datum: "2026-12-01", baustelle: "B02" },
  { fahrzeugId: "vt2609-fz-07", art: "reparatur", bezeichnung: "Bremsen hinten", betrag: 250, datum: "2026-12-07", baustelle: "B07" },
  { fahrzeugId: "vt2609-fz-07", art: "versicherung", bezeichnung: "Kfz-Versicherung Q4", betrag: 110, datum: "2026-12-01", baustelle: "B07" },
  { fahrzeugId: "vt2609-fz-08", art: "versicherung", bezeichnung: "Kfz-Versicherung Q4", betrag: 110, datum: "2026-12-01", baustelle: "B07" },
  { fahrzeugId: "vt2609-fz-07", art: "kfz_steuer", bezeichnung: "Kfz-Steuer", betrag: 40, datum: "2026-11-30", baustelle: "B07" },
  { fahrzeugId: "vt2609-fz-08", art: "sonstiges", bezeichnung: "Innenreinigung", betrag: 150, datum: "2026-12-08", baustelle: "B07" },
  { fahrzeugId: "vt2609-fz-01", art: "versicherung", bezeichnung: "Kfz-Versicherung Q4", betrag: 100, datum: "2026-12-01", baustelle: "B01" },
  { fahrzeugId: "vt2609-fz-05", art: "versicherung", bezeichnung: "Kfz-Versicherung Q4", betrag: 100, datum: "2026-12-01", baustelle: "B01" },
  { fahrzeugId: "vt2609-fz-01", art: "kfz_steuer", bezeichnung: "Kfz-Steuer", betrag: 50, datum: "2026-11-30", baustelle: "B01" },
  { fahrzeugId: "vt2609-fz-05", art: "kfz_steuer", bezeichnung: "Kfz-Steuer", betrag: 50, datum: "2026-11-30", baustelle: "B01" },
  { fahrzeugId: "vt2609-fz-08", art: "kfz_steuer", bezeichnung: "Kfz-Steuer", betrag: 50, datum: "2026-11-30", baustelle: "B01" },
  { fahrzeugId: "vt2609-fz-04", art: "versicherung", bezeichnung: "Kfz-Versicherung Q4", betrag: 100, datum: "2026-12-01", baustelle: "B04" },
  { fahrzeugId: "vt2609-fz-06", art: "versicherung", bezeichnung: "Kfz-Versicherung Q4", betrag: 100, datum: "2026-12-01", baustelle: "B04" },
  { fahrzeugId: "vt2609-fz-04", art: "kfz_steuer", bezeichnung: "Kfz-Steuer", betrag: 50, datum: "2026-11-30", baustelle: "B04" },
  { fahrzeugId: "vt2609-fz-06", art: "kfz_steuer", bezeichnung: "Kfz-Steuer", betrag: 50, datum: "2026-11-30", baustelle: "B04" },
  { fahrzeugId: "vt2609-fz-02", art: "kfz_steuer", bezeichnung: "Kfz-Steuer", betrag: 50, datum: "2026-11-30", baustelle: "B04" },
];
const UNTERKUENFTE = [
  { id: "vt2609-uk-01", name: "VT2609-U01 Mannheim", adresse: "Käfertaler Str. 190, 68167 Mannheim", plaetze: 8, kostenMonat: 800, typ: "Pension", kontakt: "Pension Käfertal", aufteilung: { B02: 68.75, B07: 31.25 }, koepfe: { B02: 11, B07: 5 } },
  { id: "vt2609-uk-02", name: "VT2609-U02 Karlsruhe", adresse: "Durlacher Allee 8, 76131 Karlsruhe", plaetze: 8, kostenMonat: 750, typ: "Pension", kontakt: "Pension Durlach", aufteilung: { B03: 80, B07: 20 }, koepfe: { B03: 8, B07: 2 } },
  { id: "vt2609-uk-03", name: "VT2609-U03 Saarbrücken", adresse: "Mainzer Str. 40, 66111 Saarbrücken", plaetze: 6, kostenMonat: 700, typ: "Wohnung", kontakt: "Hausverwaltung Saar", aufteilung: { B04: 100 }, koepfe: { B04: 6 } },
  { id: "vt2609-uk-04", name: "VT2609-U04 Nürnberg", adresse: "Allersberger Str. 20, 90461 Nürnberg", plaetze: 10, kostenMonat: 1000, typ: "Pension", kontakt: "Pension Südstadt", aufteilung: { B06: 95, B04: 5 }, koepfe: { B06: 19, B04: 1 } },
];
const MATERIAL = {
  artikel: [
    { id: "vt2609-art-atws", name: "VT2609 ATWS-Set", kategorie: "technik", einheit: "Set", bestand: 4, mindest: 1, preis: 850 },
    { id: "vt2609-art-absperr", name: "VT2609 Absperrmaterial", kategorie: "absperrung", einheit: "Paket", bestand: 30, mindest: 5, preis: 100 },
    { id: "vt2609-art-signal", name: "VT2609 Signalmittel", kategorie: "signal", einheit: "Satz", bestand: 40, mindest: 5, preis: 80 },
    { id: "vt2609-art-koffer", name: "VT2609 Werkzeugkoffer", kategorie: "werkzeug", einheit: "Stück", bestand: 6, mindest: 1, preis: 800 },
    { id: "vt2609-art-be", name: "VT2609 BE-Set", kategorie: "technik", einheit: "Set", bestand: 3, mindest: 1, preis: 700 },
    { id: "vt2609-art-funk", name: "VT2609 Funkgerät", kategorie: "funk", einheit: "Stück", bestand: 20, mindest: 4, preis: 150 },
    { id: "vt2609-art-verbrauch", name: "VT2609 Verbrauchsmaterial", kategorie: "verbrauch", einheit: "Karton", bestand: 60, mindest: 10, preis: 50 },
    { id: "vt2609-art-warn", name: "VT2609 Warnmittel", kategorie: "psa", einheit: "Satz", bestand: 30, mindest: 5, preis: 60 },
  ],
  // Ausgaben (par QR, avec destinataire) puis ce qui en advient : consommé (jamais rendu), rendu intact, rendu cassé (Schaden), perdu (Verlust).
  ausgaben: [
    { id: "a01", artikelId: "vt2609-art-absperr", baustelle: "B01", menge: 3, maId: "m03", datum: "2026-11-26" },
    { id: "a02", artikelId: "vt2609-art-signal", baustelle: "B01", menge: 3, maId: "m03", datum: "2026-11-26" },
    { id: "a03", artikelId: "vt2609-art-warn", baustelle: "B01", menge: 1, maId: "m05", datum: "2026-11-28" },
    { id: "a04", artikelId: "vt2609-art-verbrauch", baustelle: "B01", menge: 1, maId: "m04", datum: "2026-11-27" },
    { id: "a05", artikelId: "vt2609-art-be", baustelle: "B02", menge: 1, maId: "m06", datum: "2026-11-26", schaden: "2026-12-03" },
    { id: "a06", artikelId: "vt2609-art-verbrauch", baustelle: "B02", menge: 4, maId: "m09", datum: "2026-11-27" },
    { id: "a07", artikelId: "vt2609-art-atws", baustelle: "B03", menge: 1, maId: "m11", datum: "2026-11-26", schaden: "2026-12-03" },
    { id: "a08", artikelId: "vt2609-art-absperr", baustelle: "B03", menge: 3, maId: "m08", datum: "2026-11-27" },
    { id: "a09", artikelId: "vt2609-art-verbrauch", baustelle: "B03", menge: 1, maId: "m08", datum: "2026-11-30" },
    { id: "a10", artikelId: "vt2609-art-funk", baustelle: "B04", menge: 4, maId: "m13", datum: "2026-11-26", verlust: "2026-12-03" },
    { id: "a11", artikelId: "vt2609-art-verbrauch", baustelle: "B04", menge: 4, maId: "m12", datum: "2026-11-30" },
    { id: "a12", artikelId: "vt2609-art-warn", baustelle: "B05", menge: 4, maId: "m02", datum: "2026-11-26" },
    { id: "a13", artikelId: "vt2609-art-signal", baustelle: "B05", menge: 2, maId: "m01", datum: "2026-11-28" },
    { id: "a14", artikelId: "vt2609-art-koffer", baustelle: "B06", menge: 1, maId: "m14", datum: "2026-11-26", verlust: "2026-12-03" },
    { id: "a15", artikelId: "vt2609-art-signal", baustelle: "B06", menge: 5, maId: "m07", datum: "2026-11-27" },
    { id: "a16", artikelId: "vt2609-art-verbrauch", baustelle: "B06", menge: 2, maId: "m15", datum: "2026-11-29" },
    { id: "a17", artikelId: "vt2609-art-warn", baustelle: "B07", menge: 5, maId: "m04", datum: "2026-11-30" },
    { id: "a18", artikelId: "vt2609-art-verbrauch", baustelle: "B07", menge: 8, maId: "m05", datum: "2026-11-29" },
    // Sorties rendues intactes : elles ne coûtent rien, mais elles font des mouvements et des Rückgaben.
    { id: "a19", artikelId: "vt2609-art-funk", baustelle: "B01", menge: 2, maId: "m03", datum: "2026-11-28", rueckgabe: "2026-12-07" },
    { id: "a20", artikelId: "vt2609-art-funk", baustelle: "B02", menge: 2, maId: "m09", datum: "2026-11-28", rueckgabe: "2026-12-08" },
    { id: "a21", artikelId: "vt2609-art-koffer", baustelle: "B03", menge: 1, maId: "m11", datum: "2026-11-28", rueckgabe: "2026-12-09" },
    { id: "a22", artikelId: "vt2609-art-absperr", baustelle: "B05", menge: 2, maId: "m02", datum: "2026-12-03", rueckgabe: "2026-12-09" },
    { id: "a23", artikelId: "vt2609-art-signal", baustelle: "B07", menge: 2, maId: "m04", datum: "2026-12-01", rueckgabe: "2026-12-09" },
    { id: "a24", artikelId: "vt2609-art-warn", baustelle: "B06", menge: 2, maId: "m14", datum: "2026-12-03", rueckgabe: "2026-12-08" },
  ],
};
/** Verwaltung 7 290 € (§5 P) — KOSTEN_KATEGORIEN de la maison : steuern, psa_kleidung, verpflegung, ausbildung, leasing, unterkunft, frei. */
const VERWALTUNG_KOSTEN = [
  { baustelle: "B06", kategorie: "verpflegung", bezeichnung: "Verpflegung B06", betrag: 1200, datum: "2026-11-30" },
  { baustelle: "B06", kategorie: "ausbildung", bezeichnung: "Ausbildung B06", betrag: 440, datum: "2026-12-07" },
  { baustelle: "B06", kategorie: "leasing", bezeichnung: "Leasing Container B06", betrag: 300, datum: "2026-12-01" },
  { baustelle: "B06", kategorie: "frei", kategorieFrei: "Sonstiges", bezeichnung: "Sonstiges B06", betrag: 250, datum: "2026-12-08" },
  { baustelle: "B04", kategorie: "verpflegung", bezeichnung: "Verpflegung B04", betrag: 600, datum: "2026-11-30" },
  { baustelle: "B04", kategorie: "ausbildung", bezeichnung: "Ausbildung B04", betrag: 400, datum: "2026-12-07" },
  { baustelle: "B04", kategorie: "unterkunft", bezeichnung: "Unterkunft Sonderkosten B04", betrag: 400, datum: "2026-12-04" },
  { baustelle: "B04", kategorie: "psa_kleidung", bezeichnung: "PSA & Kleidung B04", betrag: 200, datum: "2026-12-08" },
  { baustelle: "B03", kategorie: "verpflegung", bezeichnung: "Verpflegung B03", betrag: 600, datum: "2026-11-30" },
  { baustelle: "B03", kategorie: "ausbildung", bezeichnung: "Schulung B03", betrag: 400, datum: "2026-12-07" },
  { baustelle: "B03", kategorie: "psa_kleidung", bezeichnung: "PSA & Kleidung B03", betrag: 200, datum: "2026-12-08" },
  { baustelle: "B01", kategorie: "verpflegung", bezeichnung: "Verpflegung B01", betrag: 400, datum: "2026-11-30" },
  { baustelle: "B01", kategorie: "leasing", bezeichnung: "Leasing Container B01", betrag: 300, datum: "2026-12-01" },
  { baustelle: "B02", kategorie: "verpflegung", bezeichnung: "Verpflegung B02", betrag: 400, datum: "2026-11-30" },
  { baustelle: "B02", kategorie: "steuern", bezeichnung: "Steuer/Versicherung B02", betrag: 300, datum: "2026-12-01" },
  { baustelle: "B05", kategorie: "verpflegung", bezeichnung: "Verpflegung B05", betrag: 200, datum: "2026-11-30" },
  { baustelle: "B05", kategorie: "psa_kleidung", bezeichnung: "PSA & Kleidung B05", betrag: 200, datum: "2026-12-08" },
  { baustelle: "B07", kategorie: "verpflegung", bezeichnung: "Verpflegung B07", betrag: 200, datum: "2026-11-30" },
  { baustelle: "B07", kategorie: "frei", kategorieFrei: "Sonstiges", bezeichnung: "Sonstiges B07", betrag: 300, datum: "2026-12-08" },
];
/** Statistiker 6 280 € (§5 Q) : fremdleistung 4 480 en direct (B04 2 400 · B03 1 100 · B06 500 · B01 480), les huit
 *  autres positions « aufteilen » avec des pourcentages à quatre décimales qui rendent EXACTEMENT les centimes de la
 *  matrice (B01 252,41 · B02 339,90 · B03 232,84 · B04 193,72 · B05 335,13 · B06 266,27 · B07 179,73 = 1 800,00). */
const STATISTIK_DIREKT = [
  { baustelle: "B04", kategorie: "fremdleistung", bezeichnung: "Fremdleistung Technik B04", betrag: 2400, datum: "2026-12-07" },
  { baustelle: "B03", kategorie: "fremdleistung", bezeichnung: "Fremdleistung Technik B03", betrag: 1100, datum: "2026-12-07" },
  { baustelle: "B06", kategorie: "fremdleistung", bezeichnung: "Fremdleistung Technik B06", betrag: 500, datum: "2026-12-07" },
  { baustelle: "B01", kategorie: "fremdleistung", bezeichnung: "Fremdleistung Technik B01", betrag: 480, datum: "2026-12-07" },
];
const STATISTIK_POOL = [
  { kategorie: "steuern", bezeichnung: "Steuern (Umlage)", betrag: 200, datum: "2026-12-01" },
  { kategorie: "psa_kleidung", bezeichnung: "PSA & Kleidung (Umlage)", betrag: 250, datum: "2026-12-01" },
  { kategorie: "verpflegung", bezeichnung: "Verpflegung (Umlage)", betrag: 150, datum: "2026-12-01" },
  { kategorie: "ausbildung", bezeichnung: "Ausbildung (Umlage)", betrag: 200, datum: "2026-12-01" },
  { kategorie: "leasing", bezeichnung: "Leasing (Umlage)", betrag: 300, datum: "2026-12-01" },
  { kategorie: "material", bezeichnung: "Material (Umlage)", betrag: 150, datum: "2026-12-01" },
  { kategorie: "verwaltung", bezeichnung: "Verwaltung (Umlage)", betrag: 250, datum: "2026-12-01" },
  { kategorie: "frei", kategorieFrei: "Sonstiges", bezeichnung: "Sonstiges (Umlage)", betrag: 300, datum: "2026-12-01" },
];
function statistikAufteilen() {
  const restCt = {};
  for (const b of BAUSTELLEN) restCt[b.key] = Math.round(b.statistik * 100) - Math.round((STATISTIK_DIREKT.find((d) => d.baustelle === b.key) || { betrag: 0 }).betrag * 100);
  const keys = BAUSTELLEN.map((b) => b.key);
  const summe = keys.reduce((s, k) => s + restCt[k], 0);
  if (summe !== STATISTIK_POOL.reduce((s, p) => s + Math.round(p.betrag * 100), 0)) throw new Error(`Umlage : ${summe} ct à répartir ≠ pool`);
  // Chaque position reçoit, par Baustelle, la part proportionnelle du reste ; la dernière position absorbe l'arrondi.
  const zellen = {}; // key → [ct par position]
  for (const k of keys) zellen[k] = [];
  const verteilt = Object.fromEntries(keys.map((k) => [k, 0]));
  STATISTIK_POOL.forEach((p, i) => {
    const betragCt = Math.round(p.betrag * 100);
    const letzte = i === STATISTIK_POOL.length - 1;
    let restPos = betragCt;
    keys.forEach((k, j) => {
      let ct;
      if (letzte) ct = restCt[k] - verteilt[k];
      else if (j === keys.length - 1) ct = restPos;
      else ct = Math.round(betragCt * restCt[k] / summe);
      restPos -= ct; verteilt[k] += ct; zellen[k].push(ct);
    });
  });
  // Contrôle : chaque position somme à son montant, chaque Baustelle à son reste.
  STATISTIK_POOL.forEach((p, i) => {
    const s = keys.reduce((t, k) => t + zellen[k][i], 0);
    if (s !== Math.round(p.betrag * 100)) throw new Error(`Umlage ${p.bezeichnung} : ${s} ≠ ${p.betrag}`);
  });
  for (const k of keys) if (verteilt[k] !== restCt[k]) throw new Error(`Umlage ${k} : ${verteilt[k]} ≠ ${restCt[k]}`);
  // Les pourcentages à quatre décimales, tels que le moteur les arrondit (Math.round(betragCt × p / 100)) ;
  // la dernière Baustelle prend le reste — comme dans logic.js.
  return STATISTIK_POOL.map((p, i) => {
    const betragCt = Math.round(p.betrag * 100);
    const aufteilung = keys.map((k) => ({ baustelle: k, prozent: Math.round(zellen[k][i] / betragCt * 1000000) / 10000, ct: zellen[k][i] }));
    const summePz = aufteilung.reduce((s, a) => s + a.prozent, 0);
    aufteilung[aufteilung.length - 1].prozent = Math.round((aufteilung[aufteilung.length - 1].prozent + (100 - summePz)) * 10000) / 10000;
    // Rejouer l'arrondi du moteur pour prouver l'exactitude.
    let rest = betragCt;
    aufteilung.forEach((a, j) => {
      const teil = j === aufteilung.length - 1 ? rest : Math.round(betragCt * a.prozent / 100);
      rest -= teil;
      if (teil !== a.ct) throw new Error(`Umlage ${p.bezeichnung} ${a.baustelle} : le moteur rendrait ${teil} ct, attendu ${a.ct}`);
    });
    return { ...p, wirkung: "aufteilen", aufteilung: aufteilung.map((a) => ({ baustelle: a.baustelle, prozent: a.prozent })) };
  });
}
/** Kraftstoff 8 400 € (§5 N) — Belege acceptés par Baustelle 1 100/1 300/1 500/1 200/600/1 900/800 ; Vorschüsse 8 690 ;
 *  Differenzen 290, toutes proposées au Lohn (Lohnabzug). 32 Anfragen, les seize cas nommés.
 *  11.09.2026 — DÉCISION N°7 DE WILFRID (05.09, ENTSCHEIDUNGEN-26 A), relue dans kraftstoff/logic.js : un écart de Beleg
 *  vit au Kraftstoff-Konto de l'homme et se règle par la paie (Lohnabzug proposé, confirmé par le Lohn) ; une Rückzahlung
 *  écrite n'existe que pour une Schicht storniert/Ausfall ou un homme retiré du plan. Le cahier disait « 180 remboursés
 *  (Rückzahlung) » pour trois écarts de Beleg (nr 6, 14, 18) : la prose contredisait le sol (REZEPTE §7.10), le sol fait foi. */
const KRAFTSTOFF = [
  { nr: 1, maId: "m03", baustelle: "B01", freigegeben: 300, beleg: 250, datum: "2026-11-26", fall: "Beleg inférieur, dette → Lohnabzug", lohnabzug: 50 },
  { nr: 2, maId: "m03", baustelle: "B01", freigegeben: 300, beleg: 300, datum: "2026-11-28", fall: "exact" },
  { nr: 3, maId: "m05", baustelle: "B01", freigegeben: 250, beleg: 250, datum: "2026-11-30", fall: "OCR correct" },
  { nr: 4, maId: "m01", baustelle: "B01", freigegeben: 300, beleg: 300, datum: "2026-11-27", fall: "Beleg multiple" },
  { nr: 5, maId: "m09", baustelle: "B02", freigegeben: 350, beleg: 350, datum: "2026-11-26", fall: "exact" },
  { nr: 6, maId: "m09", baustelle: "B02", freigegeben: 400, beleg: 300, datum: "2026-11-27", fall: "Beleg inférieur (Schicht écourtée après paiement) → Lohnabzug", lohnabzug: 100 },
  { nr: 7, maId: "m06", baustelle: "B02", freigegeben: 350, beleg: 350, datum: "2026-12-01", fall: "OCR erroné, montant saisi prioritaire" },
  { nr: 8, maId: "m10", baustelle: "B02", freigegeben: 300, beleg: 300, datum: "2026-11-26", fall: "FG" },
  { nr: 9, maId: "m11", baustelle: "B03", freigegeben: 300, beleg: 300, datum: "2026-11-26", fall: "exact" },
  { nr: 10, maId: "m11", baustelle: "B03", freigegeben: 335, beleg: 300, datum: "2026-11-28", fall: "Beleg inférieur → Lohnabzug (Klärung M11)", lohnabzug: 35 },
  { nr: 11, maId: "m08", baustelle: "B03", freigegeben: 400, beleg: 400, datum: "2026-12-01", fall: "Beleg supérieur puis Betrag corrigé" },
  { nr: 12, maId: "m11", baustelle: "B03", freigegeben: 500, beleg: 500, datum: "2026-12-06", fall: "Umweg" },
  { nr: 13, maId: "m13", baustelle: "B04", freigegeben: 300, beleg: 300, datum: "2026-11-26", fall: "exact" },
  { nr: 14, maId: "m13", baustelle: "B04", freigegeben: 350, beleg: 300, datum: "2026-11-27", fall: "Beleg perdu puis nachgereicht, inférieur → Lohnabzug", lohnabzug: 50 },
  { nr: 15, maId: "m12", baustelle: "B04", freigegeben: 300, beleg: 300, datum: "2026-12-04", fall: "véhicule changé" },
  // 11.09.2026 — M10 ne travaille jamais sur B04 (cellules B02/B03) : à l'écran, une Anfrage exige une Schicht de l'homme sur
  // CE chantier (KraftstoffAnfrage, étape ①). Le cas « Startpunkt changé » passe à M12, qui vit au logement de Saarbrücken.
  { nr: 16, maId: "m12", baustelle: "B04", freigegeben: 300, beleg: 300, datum: "2026-12-04", fall: "Startpunkt changé" },
  { nr: 17, maId: "m01", baustelle: "B05", freigegeben: 200, beleg: 200, datum: "2026-11-26", fall: "exact" },
  { nr: 18, maId: "m02", baustelle: "B05", freigegeben: 230, beleg: 200, datum: "2026-11-30", fall: "Beleg inférieur → Lohnabzug", lohnabzug: 30 },
  { nr: 19, maId: "m01", baustelle: "B05", freigegeben: 200, beleg: 200, datum: "2026-12-03", fall: "illisible puis Beleg nachreichen" },
  { nr: 20, maId: "m14", baustelle: "B06", freigegeben: 500, beleg: 500, datum: "2026-11-26", fall: "exact" },
  { nr: 21, maId: "m14", baustelle: "B06", freigegeben: 400, beleg: 400, datum: "2026-11-28", fall: "refus puis reopen" },
  { nr: 22, maId: "m07", baustelle: "B06", freigegeben: 250, beleg: 250, datum: "2026-12-03", fall: "exact" },
  { nr: 23, maId: "m07", baustelle: "B06", freigegeben: 250, beleg: 250, datum: "2026-12-03", fall: "Beleg multiple" },
  { nr: 24, maId: "m15", baustelle: "B06", freigegeben: 500, beleg: 500, datum: "2026-12-05", fall: "OCR correct" },
  { nr: 25, maId: "m05", baustelle: "B07", freigegeben: 225, beleg: 200, datum: "2026-11-27", fall: "Beleg inférieur → Lohnabzug", lohnabzug: 25 },
  { nr: 26, maId: "m04", baustelle: "B07", freigegeben: 300, beleg: 300, datum: "2026-12-01", fall: "exact" },
  { nr: 27, maId: "m07", baustelle: "B07", freigegeben: 300, beleg: 300, datum: "2026-11-30", fall: "Umweg" },
  // Les compléments qui portent les 30+ Anfragen (montants inclus dans les cibles ci-dessus par fractionnement).
  { nr: 28, maId: "m05", baustelle: "B01", freigegeben: 0, beleg: 0, datum: "2026-12-02", fall: "adresse invalide → refus", refus: true },
  { nr: 29, maId: "m13", baustelle: "B04", freigegeben: 0, beleg: 0, datum: "2026-12-03", fall: "véhicule TÜV expiré → refus", refus: true },
  { nr: 30, maId: "m09", baustelle: "B02", freigegeben: 0, beleg: 0, datum: "2026-12-05", fall: "confirmed shift obligatoire → refus", refus: true },
  { nr: 31, maId: "m03", baustelle: "B01", freigegeben: 0, beleg: 0, datum: "2026-12-06", fall: "offline sans km → refus", refus: true },
  { nr: 32, maId: "m14", baustelle: "B06", freigegeben: 0, beleg: 0, datum: "2026-12-08", fall: "brouillon persistant, jamais envoyé", entwurf: true },
];
const VORSCHUESSE = [
  { maId: "m01", betrag: 300, beantragtAm: "2026-11-26", abgezogenAm: "2026-12-09", monat: "2026-12" },
  { maId: "m04", betrag: 200, beantragtAm: "2026-11-27", abgezogenAm: "2026-12-09", monat: "2026-12" },
  { maId: "m07", betrag: 250, beantragtAm: "2026-11-27", abgezogenAm: "2026-12-09", monat: "2026-12" },
  { maId: "m12", betrag: 150, beantragtAm: "2026-11-30", abgezogenAm: "2026-12-09", monat: "2026-12" },
  { maId: "m14", betrag: 400, beantragtAm: "2026-11-26", abgezogenAm: "2026-12-09", monat: "2026-12" },
];
const RECHNUNGEN = [
  { baustelle: "B01", nr: "RE-VT2609-9001", betrag: 34400, von: "2026-11-26", bis: "2026-12-09", bezahlt: true, phase: "A1" },
  { baustelle: "B02", nr: "RE-VT2609-9002", betrag: 27500, von: "2026-11-26", bis: "2026-12-09", bezahlt: true, phase: "A1" },
  { baustelle: "B03", nr: "RE-VT2609-9003", betrag: 28000, von: "2026-11-26", bis: "2026-12-09", bezahlt: true, phase: "A1" },
  { baustelle: "B03", nr: "RE-VT2609-9003-N1", betrag: 2600, von: "2026-12-01", bis: "2026-12-09", bezahlt: true, phase: "A3", gestelltAm: "2026-12-08", nachtrag: "Stunden über Soll + zusätzliches Fahrzeug" },
  { baustelle: "B04", nr: "RE-VT2609-9004", betrag: 18500, von: "2026-11-26", bis: "2026-12-09", bezahlt: true, phase: "A1" },
  { baustelle: "B05", nr: "RE-VT2609-9005", betrag: 21000, von: "2026-11-26", bis: "2026-12-09", bezahlt: true, phase: "A3", gestelltAm: "2026-12-07", hinweis: "Rechnung initialement absente : B05 est UNVOLLSTÄNDIG jusqu'au 07.12." },
  { baustelle: "B06", nr: "RE-VT2609-9006", betrag: 38600, von: "2026-11-26", bis: "2026-12-09", bezahlt: true, phase: "A1" },
  { baustelle: "B07", nr: "RE-VT2609-9007", betrag: 18700, von: "2026-11-26", bis: "2026-12-09", bezahlt: true, phase: "A3", gestelltAm: "2026-12-08", hinweis: "B07 : la Rechnung storniert RE-VT2609-9007-S est essayée le 07.12. et refusée (scénario d'écran) ; celle-ci est la bonne." },
];

// ------------------------------------------------------------
//  ASSEMBLAGE
// ------------------------------------------------------------
const welt = bauen();
const grundloehne = {}; const nachtCodes = {}; const bericht = [];
for (const m of MITARBEITER) {
  const kal = welt.kalender[m.id];
  m._kal = kal;
  const wahl = grundlohnWaehlen(m, kal);
  grundloehne[m.id] = wahl.G;
  if (wahl.nacht != null) {
    nachtCodes[m.id] = wahl.nacht;
    for (const s of kal.sonder.filter((x) => x.nacht)) s.funktion = FUNKTIONEN[wahl.nacht];
  }
  // Les fonctions des Ausgleich (centimes entiers) et la Schicht justierbar de chaque cellule (autre fonction, même règle).
  for (const g of kal.ausgleich) {
    // Deux inconnues, deux TAUX différents (écart d'un multiple de 1,20 € → pas de 2 ct/min) : sinon un seul pas.
    const codes = m.funktionen.filter(ganzeCent);
    const codeA = codes[0];
    const codeJ = codes.find((c) => zusatzVon(m, c) !== zusatzVon(m, codeA));
    if (codeJ == null) throw new Error(`${m.nr} : un seul taux à centimes entiers (${codes.join(", ")}) — poser un Zusatz individuel`);
    g.funktion = FUNKTIONEN[codeA];
    const passt = (s) => s.baustelle === g.baustelle && !s.nacht && !SONNTAGE.has(s.datum) && s.datum !== FEIERTAG
      && s.von === "06:00" && s.bis === "18:00" && !s.justierbar;
    const codeVon = (s) => +s.funktion.split(" ")[0];
    const haeufigkeit = (code) => kal.sonder.filter((s) => codeVon(s) === code).length;
    let kandidat = kal.sonder.filter((s) => passt(s) && ganzeCent(codeVon(s)) && zusatzVon(m, codeVon(s)) !== zusatzVon(m, codeA))
      .sort((x, y) => haeufigkeit(codeVon(y)) - haeufigkeit(codeVon(x)))[0];
    if (!kandidat) {
      // On renomme la Schicht dont le code est le plus FRÉQUENT (il reste travaillé ailleurs) vers le second taux.
      kandidat = kal.sonder.filter(passt).sort((x, y) => haeufigkeit(codeVon(y)) - haeufigkeit(codeVon(x)))[0];
      if (!kandidat) throw new Error(`${m.nr} ${g.baustelle} : aucune Schicht ajustable`);
      if (haeufigkeit(codeVon(kandidat)) < 2) throw new Error(`${m.nr} ${g.baustelle} : renommer ${kandidat.funktion} perdrait ce code`);
      kandidat.funktion = FUNKTIONEN[codeJ];
    }
    kandidat.justierbar = true; kandidat.delta = 0;
  }
  const je = schaetze(m, kal, wahl.G);
  if (wahl.nacht != null) for (const s of kal.sonder.filter((x) => x.nacht)) {
    const k2 = kal.zellen.find((z) => z.bs === s.baustelle).k;
    je[k2] = r2(je[k2] + 7.5 * (wahl.G + zusatzVon(m, wahl.nacht)) * 1.25 + nachtZuschlag(s.datum, wahl.G + zusatzVon(m, wahl.nacht)));
  }
  bericht.push({ ma: m.nr, G: wahl.G, nacht: wahl.nacht, hors: !!wahl.horsBornen, kandidaten: wahl.kandidaten,
    zellen: kal.zellen.map((z) => ({ bs: z.bs, ziel: z.ziel, fest: je[z.k], luecke: r2(z.ziel - je[z.k]) })) });
}
// Les cinq codes de chaque homme sont-ils tous travaillés ?
for (const m of MITARBEITER) {
  const codes = new Set(welt.kalender[m.id].sonder.map((s) => +s.funktion.split(" ")[0]));
  for (const g of welt.kalender[m.id].ausgleich) codes.add(+g.funktion.split(" ")[0]);
  const fehlen = m.funktionen.filter((c) => !codes.has(c));
  if (fehlen.length) throw new Error(`${m.nr} : codes jamais travaillés ${fehlen.join(", ")}`);
}
// La solution dérivée, posée dans le sol : les minutes de chaque Ausgleich et le delta de la Schicht justierbar.
let geloest = 0;
for (const m of MITARBEITER) {
  const kal = welt.kalender[m.id];
  for (const g of kal.ausgleich) {
    const l = LOESUNG[`${m.id}|${g.zelle}`];
    if (!l) continue;
    g.minuten = l.minuten;
    const j = kal.sonder.find((s) => s.justierbar && s.baustelle === g.baustelle);
    if (j) j.delta = l.delta;
    geloest++;
  }
}
const kontrolle = {
  lohnJeBaustelle: Object.fromEntries(BAUSTELLEN.map((b) => [b.key, MITARBEITER.reduce((s, m) => s + Object.values(m.zellen).filter(([bs]) => bs === b.key).reduce((t, [, z]) => t + z, 0), 0)])),
  lohnJeMitarbeiter: Object.fromEntries(MITARBEITER.map((m) => [m.id, Object.values(m.zellen).reduce((t, [, z]) => t + z, 0)])),
};
for (const b of BAUSTELLEN) if (kontrolle.lohnJeBaustelle[b.key] !== b.lohn) throw new Error(`matrice : ${b.key} ${kontrolle.lohnJeBaustelle[b.key]} ≠ ${b.lohn}`);
for (const m of MITARBEITER) if (kontrolle.lohnJeMitarbeiter[m.id] !== m.lohnkosten) throw new Error(`matrice : ${m.nr} ${kontrolle.lohnJeMitarbeiter[m.id]} ≠ ${m.lohnkosten}`);
const fuel = Object.fromEntries(BAUSTELLEN.map((b) => [b.key, KRAFTSTOFF.filter((k) => k.baustelle === b.key).reduce((s, k) => s + k.beleg, 0)]));
for (const b of BAUSTELLEN) if (fuel[b.key] !== b.fuel) throw new Error(`Kraftstoff ${b.key} : ${fuel[b.key]} ≠ ${b.fuel}`);
const vorschuesse = KRAFTSTOFF.reduce((s, k) => s + k.freigegeben, 0);
if (vorschuesse !== 8690) throw new Error(`Vorschüsse Kraftstoff ${vorschuesse} ≠ 8 690`);
const preis = Object.fromEntries(MATERIAL.artikel.map((a) => [a.id, a.preis]));
const mat = Object.fromEntries(BAUSTELLEN.map((b) => [b.key, MATERIAL.ausgaben.filter((a) => a.baustelle === b.key && !a.rueckgabe).reduce((s, a) => s + a.menge * preis[a.artikelId], 0)]));
for (const b of BAUSTELLEN) if (mat[b.key] !== b.material) throw new Error(`Material ${b.key} : ${mat[b.key]} ≠ ${b.material}`);
const kfz = Object.fromEntries(BAUSTELLEN.map((b) => [b.key, KFZ_KOSTEN.filter((k) => k.baustelle === b.key).reduce((s, k) => s + k.betrag, 0)]));
for (const b of BAUSTELLEN) if (kfz[b.key] !== b.fuhrpark) throw new Error(`Fuhrpark ${b.key} : ${kfz[b.key]} ≠ ${b.fuhrpark}`);
const verw = Object.fromEntries(BAUSTELLEN.map((b) => [b.key, VERWALTUNG_KOSTEN.filter((k) => k.baustelle === b.key).reduce((s, k) => s + k.betrag, 0)]));
for (const b of BAUSTELLEN) if (verw[b.key] !== b.verwaltung) throw new Error(`Verwaltung ${b.key} : ${verw[b.key]} ≠ ${b.verwaltung}`);
const uk = {};
for (const u of UNTERKUENFTE) for (const [bs, pz] of Object.entries(u.aufteilung)) uk[bs] = r2((uk[bs] || 0) + u.kostenMonat * 2 * pz / 100);
for (const b of BAUSTELLEN) if (r2(uk[b.key] || 0) !== b.unterkunft) throw new Error(`Unterkunft ${b.key} : ${uk[b.key]} ≠ ${b.unterkunft}`);
const erloes = Object.fromEntries(BAUSTELLEN.map((b) => [b.key, RECHNUNGEN.filter((r) => r.baustelle === b.key).reduce((s, r) => s + r.betrag, 0)]));
for (const b of BAUSTELLEN) if (erloes[b.key] !== b.erloes) throw new Error(`Erlös ${b.key} : ${erloes[b.key]} ≠ ${b.erloes}`);
const statistikPool = statistikAufteilen();

const datensatz = {
  _: "VT2609 · le SOL du cahier V10 complet sur 14 jours (docs/AUTOPILOT/VT2609/CAHIER-V10-14-TAGE.md), GÉNÉRÉ par generieren.mjs — ne pas éditer à la main : la spécification est dans le générateur, ce fichier est son dépliage. Les cibles sont celles du cahier ; les minutes des Ausgleich et les deltas des Schichten justierbar sont DÉRIVÉS par _orakel-ableiten.test.js.",
  lauf: "VT2609", runId: "VT2609-V10-360-14T", erzeugt: new Date().toISOString().slice(0, 10),
  // 08.10.2026 · LAUF 3 : la fenêtre nomme ses dimanches et ses samedis dans le SOL. Avant, le
  // banc et la dérivation les recopiaient chacun de son côté, et un changement de fenêtre laissait
  // deux listes derrière lui. Une valeur, un écrivain.
  periode: { von: TAGE[0], bis: TAGE[TAGE.length - 1], monate: ["2026-11", "2026-12"], tage: TAGE.length,
    sonntage: [...SONNTAGE], samstage: [...SAMSTAGE] },
  // 11.10.2026 · LAUF 4 : la fenêtre du LAUF 3, MOT POUR MOT telle que `periode` la disait le 08.10.
  // C'est celle du Drehbuch v3 (DREHBUCH-14-TAGE.json), que les lots de conversion K5 et K6
  // convertissent jour par jour : elle ne doit pas bouger quand la fenêtre du monde s'allonge.
  periodeLauf3: { von: TAGE_LAUF3[0], bis: TAGE_LAUF3[TAGE_LAUF3.length - 1], monate: ["2026-11", "2026-12"], tage: TAGE_LAUF3.length,
    sonntage: [...SONNTAGE].filter((d) => TAGE_LAUF3.includes(d)), samstage: [...SAMSTAGE].filter((d) => TAGE_LAUF3.includes(d)) },
  baustellenEnde: BAUSTELLEN_ENDE,
  phasen: PHASEN, abschnitte: ABSCHNITTE,
  regeln: { arrondi_lohnkonfig: "none", nurBestaetigt: true, taux_multiples_de: 0.4, dokumentRegel: "auch_fehlend" },
  profile: [
    { id: "master", drole: "master", name: "VT2609 Master · Wilfrid Nya", email: "vt2609.master@josan.de" },
    { id: "gf", drole: "chefin", name: "VT2609 GF · Bettina Rau", email: "vt2609.gf@josan.de" },
    { id: "teamleiter", drole: "teamleiter", name: "VT2609 Teamleiter · Marco Lenz", email: "vt2609.teamleiter@josan.de" },
    { id: "einsatzleiter", drole: "einsatzleiter", name: "VT2609 Einsatzleitung · Marek Wolf", email: "vt2609.einsatzleitung@josan.de" },
    { id: "lohn", drole: "lohn", name: "VT2609 Lohn · Sabine Krug", email: "vt2609.lohn@josan.de" },
    { id: "verwaltung", drole: "verwaltung", name: "VT2609 Verwaltung · Petra Sommer", email: "vt2609.verwaltung@josan.de" },
    { id: "material", drole: "material", name: "VT2609 Material · Tim Reuter", email: "vt2609.material@josan.de" },
    { id: "fuhrpark", drole: "fuhrpark", name: "VT2609 Fuhrpark · Dennis Baum", email: "vt2609.fuhrpark@josan.de" },
    { id: "kraftstoff", drole: "kraftstoff", name: "VT2609 Kraftstoff · Hakan Öz", email: "vt2609.kraftstoff@josan.de" },
    { id: "unterkunft", drole: "unterkunft", name: "VT2609 Unterkunft · Rita Falk", email: "vt2609.unterkunft@josan.de" },
    { id: "fahrgemeinschaft", drole: "fahrgemeinschaft", name: "VT2609 Fahrgemeinschaft · Nils Broder", email: "vt2609.fahrgemeinschaft@josan.de" },
    { id: "statistiker", drole: "statistiker", name: "VT2609 Statistik · Jonas Reuter", email: "vt2609.statistik@josan.de" },
    { id: "lnb", drole: "lnb", name: "VT2609 LN-Management · Carla Ihde", email: "vt2609.ln@josan.de" },
    { id: "projektmanager", drole: "projektmanager", name: "VT2609 Projektmanager · Ruben Alt", email: "vt2609.projekte@josan.de" },
    { id: "sakra", drole: "mitarbeiter", name: "Jonas Weber", email: "vt2609.m01@josan.de", maId: "m01" },
  ],
  mitarbeiter: MITARBEITER.map((m) => ({
    id: m.id, testRolle: m.nr, code: m.nr, name: m.name, personalnr: `P-VT2609-${m.nr}`, startpunkt: m.startpunkt,
    sprache: m.sprache, vertrag: m.vertrag, steuerklasse: m.steuerklasse, lohnkostenZiel: m.lohnkosten,
    funktionen: m.funktionen.map((c) => FUNKTIONEN[c]), grundlohn: grundloehne[m.id], zusaetze: Object.fromEntries(Object.entries(m.zusaetze || {}).map(([c, z]) => [String(c), z])),
    urlaubKonto: { jahr: 2026, anspruch: m.vertrag.startsWith("teilzeit") ? 14 : 28, uebertrag: 1, genommen: 6 },
    // Le Vormonat du PREMIER mois de la fenêtre : décembre reprend l'AZK de novembre que le lauf
    // produit lui-même, novembre reprend celui-ci, posé au sol.
    azkVormonat: { "2026-11": [4, -2, 6, 0, 2, -1, 3, 1, -3, 5, 0, 2, -2, 4, 1][+m.nr.slice(1) - 1] },
    austritt: m.austritt || null,
    abzuege: [
      ...VORSCHUESSE.filter((v) => v.maId === m.id).map((v) => ({ art: "vorschuss", betrag: v.betrag, monat: v.monat, beantragtAm: v.beantragtAm, abgezogenAm: v.abgezogenAm, grund: "Vorschuss November" })),
      // Le mois du Lohnabzug est celui du JOUR où le Kraftstoff le propose (Drehbuch : Beleg + 3 jours) —
      // l'écran ne choisit pas de mois, le dépôt prend `monatKey()` du jour (repository.lohnabzugVorschlagen).
      ...KRAFTSTOFF.filter((k) => k.maId === m.id && k.lohnabzug).map((k) => ({ art: "kraftstoff", betrag: k.lohnabzug, monat: (() => { const d = new Date(k.datum + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + 3); return d.toISOString().slice(0, 7); })(), anfrageNr: k.nr, baustelle: k.baustelle, grund: `Tankbeleg-Differenz Anfrage ${k.nr}` })),
    ],
    zellen: Object.fromEntries(Object.entries(m.zellen).map(([k, [bs, ziel]]) => [k, { baustelle: bs, ziel }])),
    nachtCode: nachtCodes[m.id] != null ? FUNKTIONEN[nachtCodes[m.id]] : null,
  })),
  funktionsZusaetze: Object.fromEntries(Object.entries(ZUSATZ).map(([c, z]) => [c, z])),
  zuschlaege: {
    regeln: [
      { id: "z-nacht", name: "Nachtzuschlag", proz: 25, typ: "nacht", von: "22:00", bis: "06:00", tage: [], aktiv: true, lohnart: 8100 },
      { id: "z-so", name: "Sonntagszuschlag", proz: 50, typ: "tag", von: "", bis: "", tage: [6], aktiv: true, lohnart: 8101 },
      { id: "z-fei", name: "Feiertagszuschlag", proz: 125, typ: "feiertag", von: "", bis: "", tage: [], aktiv: true, lohnart: 8102 },
      { id: "z-sa", name: "Samstagszuschlag", proz: 20, typ: "tag", von: "", bis: "", tage: [5], aktiv: false, lohnart: 8103 },
    ],
    // 08.10.2026 · LAUF 3 : la fenêtre du 26.11 au 09.12 n'a aucun Feiertag. La liste sort VIDE
    // (et non avec un `null` dedans, que `new Set(...)` accepterait et qu'`isoDay(d)` ne trouverait
    // jamais) ; la règle z-fei reste active et ne mord sur rien, ce qui est le fait du calendrier.
    feiertage: FEIERTAG ? [FEIERTAG] : [],
  },
  vma: { satz: 14, abStunden: 8 }, nachweisSaetze: { uez: 25 },
  baustellen: BAUSTELLEN.map((b) => ({ key: b.key, name: b.name, anr: b.anr, kunde: b.kunde, adresse: b.adresse, erloes: b.erloes, profil: b.rolle,
    ziel: { lohn: b.lohn, fuel: b.fuel, material: b.material, unterkunft: b.unterkunft, fuhrpark: b.fuhrpark, verwaltung: b.verwaltung, statistik: b.statistik, kosten: b.kosten, ergebnis: b.ergebnis, marge: b.marge } })),
  rechnungen: RECHNUNGEN,
  fahrzeuge: FAHRZEUGE.map((f) => ({ id: f.id, kennzeichen: f.kennzeichen, name: f.name, typ: f.typ, verbrauch: f.verbrauch, tuevBis: f.tuevBis, adac: false, leasing: f.leasing })),
  fahrzeugZuordnung: FAHRZEUGE.map((f) => ({ fahrzeugId: f.id, maId: f.fahrer })),
  fuhrparkEreignisse: [
    { id: "vt2609-erg-panne", fahrzeugId: "vt2609-fz-06", typ: "panne", datum: "2026-12-01", beschreibung: "Panne auf der Fahrt zur Baustelle B06 — Getriebe", kosten: 2200, baustelle: "B06", kfzKostenRef: "Reparatur nach Panne — Getriebe" },
    { id: "vt2609-erg-tuev", fahrzeugId: "vt2609-fz-07", typ: "tuev", datum: "2026-12-07", beschreibung: "TÜV-Nachuntersuchung", kosten: 0, baustelle: "B07" },
  ],
  kfzKosten: KFZ_KOSTEN,
  dokumente: {
    ausgestelltAm: "2026-01-15", ablaufAm: "2027-12-31",
    ablaufend: [
      { maId: "m06", typIndex: 0, ablaufAm: "2026-12-02", warum: "Klärung « Dokument » (AH) et chaîne C2 : expire au milieu de la fenêtre" },
      { maId: "m12", typIndex: 1, ablaufAm: "2026-12-06", warum: "seuil J-7 franchi le 29.11 dans la fenêtre (BA)" },
    ],
  },
  unterkuenfte: UNTERKUENFTE,
  material: MATERIAL,
  kosten: [
    ...KRAFTSTOFF.filter((k) => !k.refus && !k.entwurf).map((k) => ({ quelle: "kraftstoff", nr: k.nr, baustelle: k.baustelle, bezeichnung: `Kraftstoff ${k.baustelle} · Anfrage ${k.nr} · ${k.fall}`, betrag: k.freigegeben, beleg: k.beleg, maId: k.maId, datum: k.datum, fall: k.fall, rueckzahlung: k.rueckzahlung || 0, lohnabzug: k.lohnabzug || 0 })),
    ...KRAFTSTOFF.filter((k) => k.refus || k.entwurf).map((k) => ({ quelle: "kraftstoff", nr: k.nr, baustelle: k.baustelle, bezeichnung: `Kraftstoff ${k.baustelle} · Anfrage ${k.nr} · ${k.fall}`, betrag: 0, beleg: 0, maId: k.maId, datum: k.datum, fall: k.fall, refus: !!k.refus, entwurf: !!k.entwurf })),
    ...VERWALTUNG_KOSTEN.map((k) => ({ quelle: "verwaltung", ...k })),
    ...STATISTIK_DIREKT.map((k) => ({ quelle: "statistik", wirkung: "direkt", ...k })),
    ...statistikPool.map((k) => ({ quelle: "statistik", ...k })),
  ],
  kalender: {
    _: "Le jour par jour du cahier (BB bis), déplié par le générateur : pas de série, chaque Schicht est nommée. `justierbar` + `delta` et `ausgleich[].minuten` sont les deux inconnues par cellule que la dérivation résout.",
    von: TAGE[0], bis: TAGE[TAGE.length - 1],
    mitarbeiter: Object.fromEntries(MITARBEITER.map((m) => { const k = welt.kalender[m.id]; return [m.id, { serie: null, sonder: k.sonder, abwesenheit: k.abwesenheit, buero: k.buero, ausgleich: k.ausgleich }]; })),
  },
  schaetzung: { _: "Ce que le générateur ATTEND (règles de la maison rejouées à blanc) — pas l'oracle. Sert à lire vite quel homme ou quel jeton ajuster.", zuweisungen: welt.zuweisungen, bericht },
};

// ============================================================
//  LE CONTROLE QUI MANQUAIT : UNE DEPENSE SE POSE UN JOUR TRAVAILLE.
//
//  13.09.2026. Trois fois, ce generateur a place une demande de carburant un
//  jour ou l'homme n'etait pas au travail, et trois fois le defaut n'a ete vu
//  que des jours plus tard, a l'ecran, sous une forme meconnaissable :
//    . nr 16 - M10 sur un chantier ou il n'a jamais de Schicht ;
//    . nr 22 - M07 le jour meme de sa Krankmeldung ;
//    . nr 12 - M11 le 05.10 (07.12 depuis le LAUF 3), jour de son Urlaub.
//  En cherchant la troisieme, le 13.09, on a compte les autres : HUIT des
//  trente-deux Anfragen du monde tombent un jour d'absence, ou sur un chantier
//  ou l'homme ne travaille pas ce jour-la. Le quart.
//
//  POURQUOI C'EST COUTEUX, ET PAS SEULEMENT FAUX. L'application a RAISON de
//  refuser : son ecran de depot n'offre que les journees reellement
//  travaillees. La recette, ne trouvant rien, se rabat sur une autre date, et
//  l'argent part sur la mauvaise Schicht - une fois sur une journee DEJA
//  payee, a deux doigts d'un double paiement. Puis la liberation du jour ne
//  trouve plus l'Anfrage, ni le depot du Beleg, ni le controle : un pas vert
//  ouvre une chaine de trois rouges sur trois jours, qui accusent tous
//  l'application. Le monde se contredisait, et c'est l'app qui portait le
//  chapeau.
//
//  CE CONTROLE REND LE DEFAUT BRUYANT ET IMMEDIAT. Il refuse de produire un
//  monde qui se contredit, ici, au moment de la generation, en nommant chaque
//  cas et sa raison. Il ne corrige rien tout seul : la date d'une depense est
//  une decision du cahier, et elle appartient au pupitre.
//
//  IL NE JUGE QUE CE QU'IL SAIT PROUVER. Une Anfrage marquee `refus` ou
//  `entwurf` n'est deposee par personne : elle ne demande aucune Schicht et
//  n'est pas controlee ici.
//
//  IL REFUSE, DESORMAIS. 08.10.2026, LAUF 3. Les huit cas de septembre sont
//  tranches : la table KRAFTSTOFF porte des dates travaillees, et le controle
//  passe sur la fenetre du 26.11. Il n'a donc plus de raison de se contenter
//  de NOMMER : il arrete la generation (code 1) et n'ecrit pas datensatz.json.
//  Un monde qui se contredit ne doit pas pouvoir naitre, parce que le defaut
//  ne se lit plus a l'ecran sous une forme reconnaissable : il se lit comme
//  trois rouges qui accusent l'application.
//  JOSAN_WELT_LASCH=1 le ramene a l'ancien comportement (nommer sans
//  arreter), pour la seule raison qui l'ait jamais justifie : regenerer le
//  monde d'une campagne DEJA EN COURS, ou l'immobilisme couterait plus que
//  l'incoherence. Ce n'est pas un raccourci pour poser une date fausse.
//
//  IL JUGE QUATRE FAMILLES DE DEPENSES, et pas seulement le carburant, parce
//  que l'ecran de depot de chacune n'offre que des journees reelles :
//    1. la Kraftstoff-Anfrage et son Tankbeleg - sur la Baustelle meme, car
//       l'homme demande depuis SA Schicht et depose depuis son Nachweis ;
//    2. la sortie de Material (Ausgabe) - sur la Baustelle meme, car
//       l'article est remis sur place, au destinataire nomme ;
//    3. ce qui advient de l'article (Rueckgabe, Schaden, Verlust) - une
//       journee de travail, n'importe ou : on rend au depot, pas au chantier ;
//    4. le Vorschuss (beantragtAm) - une journee de travail, n'importe ou :
//       c'est un Antrag, il ne s'accroche a aucun chantier.
//  Une journee de BUREAU compte comme une journee de travail pour 3 et 4.
//
//  CE QU'IL A TROUVE LE JOUR OU ON L'A ETENDU. Onze sorties de Material sur
//  vingt-quatre tombaient un jour d'absence, ou sur un chantier ou l'homme
//  n'avait aucune Schicht : a03, a13, a16, a17, a18, a22, a23 (Ausgabe), a19
//  (Rueckgabe), a07 (Schaden), a10 et a14 (Verlust). Elles etaient la DEPUIS
//  SEPTEMBRE, invisibles, parce que le controle ne regardait que le carburant.
//  Aucun euro n'a bouge pour les corriger : le cout d'un article tient a sa
//  Baustelle, a sa quantite et a son prix, jamais a sa date. Seules les dates
//  ont bouge, dans le MEME acte, vers le jour le plus proche ou l'homme est
//  bien la. Un seul cas n'etait pas une affaire de date : a23 remettait un
//  Signalmittel de B07 a M10, qui n'a aucune cellule sur B07 et n'y travaille
//  JAMAIS. L'article reste sur B07 - la Checkliste et le Leistungsnachweis de
//  B07 le portent - et change de destinataire pour M04, qui y est le 01.12.
// ============================================================
/** `baustelle` nomme : la Schicht doit etre SUR ce chantier. `baustelle` a null : une journee de
 *  travail suffit, Schicht ou Bureau. Un jour hors fenetre est un defaut a part entiere : le
 *  calendrier n'en porte aucune trace, et « aucune Schicht » serait une raison trompeuse. */
const jourValide = (maId, datum, baustelle) => {
  const k = welt.kalender[maId];
  if (!k) return { ok: false, grund: "aucun calendrier pour cet homme" };
  if (!datum) return { ok: false, grund: "aucune date" };
  if (!TAGE.includes(datum)) return { ok: false, grund: "hors de la fenetre " + TAGE[0] + " au " + TAGE[TAGE.length - 1] };
  const abs = (k.abwesenheit || []).find((a) => datum >= a.von && datum <= a.bis);
  if (abs) return { ok: false, grund: "absent ce jour-la (" + abs.typ + ")" };
  // Un AUSGLEICH est une journee travaillee comme une autre : c'est une Zuweisung nommee du sol
  // (162 = 140 Schichten + 22 Ausgleich), posee a 08:00 sur sa cellule, dont la duree est DERIVEE.
  // Le dernier jour de la fenetre ne porte presque que des Ausgleich : les oublier ferait refuser
  // toutes les Rueckgaben du dernier jour, que l'application accepte pourtant sans broncher.
  const duJour = [...(k.sonder || []), ...(k.ausgleich || [])].filter((x) => x.datum === datum);
  const buero = (k.buero || []).some((b) => b.datum === datum);
  if (!duJour.length && !buero) return { ok: false, grund: "aucune Schicht ce jour-la" };
  if (baustelle == null) return { ok: true };
  if (!duJour.some((x) => x.baustelle === baustelle))
    return { ok: false, grund: "ce jour-la il est sur " + (duJour.map((x) => x.baustelle).join(", ") || "le bureau seul") + ", pas sur " + baustelle };
  return { ok: true };
};
/** Chaque depense du sol avec le jour et le lieu qu'elle exige. Une Anfrage `refus` ou `entwurf`
 *  n'est deposee par personne : elle ne demande aucune Schicht et n'est pas jugee ici. */
const AUSGABEN_PRUEFEN = [
  ...KRAFTSTOFF.filter((k) => !k.refus && !k.entwurf).map((k) => ({
    art: "Kraftstoff-Anfrage", nr: "nr " + k.nr, maId: k.maId, datum: k.datum, baustelle: k.baustelle, tabelle: "KRAFTSTOFF" })),
  ...KRAFTSTOFF.filter((k) => !k.refus && !k.entwurf && k.beleg > 0).map((k) => ({
    art: "Tankbeleg", nr: "nr " + k.nr, maId: k.maId, datum: k.belegAm || k.datum, baustelle: k.baustelle, tabelle: "KRAFTSTOFF (belegAm)" })),
  ...MATERIAL.ausgaben.map((a) => ({
    art: "Material-Ausgabe", nr: a.id, maId: a.maId, datum: a.datum, baustelle: a.baustelle, tabelle: "MATERIAL.ausgaben" })),
  ...MATERIAL.ausgaben.filter((a) => a.rueckgabe).map((a) => ({
    art: "Material-Rueckgabe", nr: a.id, maId: a.maId, datum: a.rueckgabe, baustelle: null, tabelle: "MATERIAL.ausgaben (rueckgabe)" })),
  ...MATERIAL.ausgaben.filter((a) => a.schaden).map((a) => ({
    art: "Material-Schaden", nr: a.id, maId: a.maId, datum: a.schaden, baustelle: null, tabelle: "MATERIAL.ausgaben (schaden)" })),
  ...MATERIAL.ausgaben.filter((a) => a.verlust).map((a) => ({
    art: "Material-Verlust", nr: a.id, maId: a.maId, datum: a.verlust, baustelle: null, tabelle: "MATERIAL.ausgaben (verlust)" })),
  ...VORSCHUESSE.map((v) => ({
    art: "Vorschuss", nr: v.maId, maId: v.maId, datum: v.beantragtAm, baustelle: null, tabelle: "VORSCHUESSE (beantragtAm)" })),
];
const incoherentes = AUSGABEN_PRUEFEN
  .map((d) => ({ d, v: jourValide(d.maId, d.datum, d.baustelle) }))
  .filter((x) => !x.v.ok);
if (incoherentes.length) {
  console.error("");
  console.error("VT2609 - MONDE INCOHERENT : " + incoherentes.length + " depense(s) posee(s) un jour non travaille.");
  for (const { d, v } of incoherentes) {
    const sonder = ((welt.kalender[d.maId] || {}).sonder || []);
    const jours = [...new Set((d.baustelle == null ? sonder : sonder.filter((x) => x.baustelle === d.baustelle)).map((x) => x.datum))].sort();
    console.error("  " + d.art.padEnd(19) + " " + String(d.nr).padEnd(6) + " " + d.maId
      + " . " + (d.baustelle || "sans chantier") + " . " + (d.datum || "sans date") + " - " + v.grund);
    console.error("      jours travailles " + (d.baustelle ? "sur " + d.baustelle : "en tout") + " : " + (jours.join(", ") || "aucun"));
    console.error("      a corriger dans " + d.tabelle);
  }
  console.error("");
  console.error("Une depense se pose un jour travaille : l'ecran de depot n'offre que ceux-la.");
  console.error("Corriger la date (ou le chantier), puis regenerer. datensatz.json n'a PAS ete ecrit.");
  console.error("");
  if (process.env.JOSAN_WELT_LASCH !== "1") process.exit(1);
}

writeFileSync(ZIEL_PFAD, JSON.stringify(datensatz, null, 2) + "\n");
console.log(`VT2609 · datensatz.json écrit — ${geloest} cellules avec solution dérivée — ${welt.zuweisungen} Zuweisungen, ${MITARBEITER.length} MA, ${BAUSTELLEN.length} Baustellen, ${KRAFTSTOFF.length} Kraftstoff-Anfragen, ${MATERIAL.ausgaben.length} Ausgaben`);
for (const r of bericht) console.log(`${r.ma} G=${r.G.toFixed(2)}${r.nacht != null ? " nuit " + FUNKTIONEN[r.nacht] : ""}${r.hors ? " ⚠ HORS BORNES" : ""} · ` + r.zellen.map((z) => `${z.bs} cible ${z.ziel} fixe ${z.fest.toFixed(2)} écart ${z.luecke.toFixed(2)}`).join(" | "));
for (const r of bericht) if (r.hors && r.kandidaten) {
  console.log(`
${r.ma} · aucun Grundlohn ne tient les bornes [80, 560]. Les candidats :`);
  for (const k of r.kandidaten) console.log(`  G=${k.G.toFixed(2)} ` + k.luecken.map((l) => `${l.bs} ${l.luecke.toFixed(2)}`).join(" | "));
}
