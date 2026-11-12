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
// 11.09.2026, ordre de le propriétaire (« crée des équipes de covoiturage ») — LES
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
//
// 11.10.2026 · LAUF 4, LA TROISIÈME SEMAINE (colonnes 15 à 21, du jeudi 10.12
// au mercredi 16.12) — CE QUE LES HOMMES FONT QUAND LES CHANTIERS SONT FINIS.
// Aucun jeton de Schicht (H, S, D, N, A…) : les sept chantiers ont fini le
// 09.12, et le générateur le refuse (BAUSTELLEN_ENDE, plus bas). Restent les
// jetons qui ne coûtent rien aux chantiers et qui font vivre la paie de
// décembre après la clôture de novembre (le Lohn-Monat les paie au Grundlohn,
// le Statistik ne les voit pas : relevé du 11.10 dans le RAPPORT K3) :
//   · U, le Resturlaub d'avant les fêtes, du lundi 14 au mercredi 16.12, pour
//     six hommes (un Antrag chacun, trois jours ouvrés) ;
//   · K, deux Krankmeldungen le lundi 14.12 : M02 deux jours (Vollzeit, payé),
//     M12 un jour (Teilzeit : non payé, n° 64, rejoué en décembre) ;
//   · P, la Baustelleneinweisung du nouvel Auftrag (WOCHE3) le mardi 15.12,
//     pour son équipe : M04, M06, M09, M10 ;
//   · b, quatre journées de bureau contrôlées : M14 le 10.12 (la Panne de B06
//     et son véhicule), M03 et M11 le 11.12 (les Abnahmen de B01 et B03, le
//     Nachtrag de B03), M09 le 14.12 (le plan du nouvel Auftrag avec le
//     Projektmanager) ;
//   · « - » partout ailleurs : le jeudi et le vendredi sont les jours de
//     l'Abnahme, de l'Auszug et des véhicules rendus (gestes de la Verwaltung,
//     de l'Unterkunft et du Fuhrpark, dans le Drehbuch), le week-end est chômé.
// M15 garde sa fin du LAUF 3 (dernier jour travaillé le 06.12, lit libéré le
// 07.12) et reste ENTIER : l'Austritt de la troisième semaine se joue sur une
// personne U310, hors de ce monde (concept LAUF 4, §12 décision 4 ; WOCHE3).
const PLAN = {
  //     26    27    28    29    30    01    02    03    04    05    06    07    08    09   | 10   11   12   13   14   15   16
  m01: ["B", "S", "H", "S", "S", "H", "P", "B", "K", "H", "H", "U", "AS", "AH", "-", "-", "-", "-", "U", "U", "U"],
  m02: ["H", "B", "H", "H", "H9", "P", "K", "B", "H", "H", "H", "U", "H", "AH", "-", "-", "-", "-", "K", "K", "-"],
  m03: ["B", "H", "H", "H", "H", "P", "H", "N", "K", "H", "H", "B", "U", "AH", "-", "b", "-", "-", "U", "U", "U"],
  m04: ["D", "B", "H", "H", "S", "S", "S", "B", "P", "S", "AS", "K", "U", "AH", "-", "-", "-", "-", "-", "P", "-"],
  m05: ["B", "S", "H", "S", "H", "K", "H", "B", "P", "H", "S", "AS", "U", "AH", "-", "-", "-", "-", "U", "U", "U"],
  m06: ["H", "B", "H", "H", "K", "H", "P", "B", "H", "H", "H", "U", "H", "AH", "-", "-", "-", "-", "-", "P", "-"],
  m07: ["H", "B", "H", "H", "S", "K", "S", "B", "P", "H", "H", "U", "AS", "AH", "-", "-", "-", "-", "U", "U", "U"],
  m08: ["H", "B", "H", "H", "H9", "H", "K", "B", "P", "H", "H", "U", "H", "AH", "-", "-", "-", "-", "U", "U", "U"],
  m09: ["H", "B", "H", "H", "S", "N", "K", "P", "B", "H", "H", "U", "AS", "AH", "-", "-", "-", "-", "b", "P", "-"],
  m10: ["B", "K", "-", "S", "H", "D", "S", "B", "P", "S", "H", "U", "AS", "AH", "-", "-", "-", "-", "-", "P", "-"],
  m11: ["H", "B", "H", "H", "H", "K", "P", "B", "AS", "H", "H", "U", "S", "AH", "-", "b", "-", "-", "-", "-", "-"],
  m12: ["H", "B", "H", "H", "H", "P", "K", "B", "H", "H", "H", "U", "H", "AH", "-", "-", "-", "-", "K", "-", "-"],
  m13: ["H", "B", "H", "H", "H", "H", "P", "B", "K", "H", "H", "U", "H", "AH", "-", "-", "-", "-", "U", "U", "U"],
  m14: ["H", "B", "H", "H", "H13", "K", "P", "N", "-", "H", "H", "U", "B", "AH", "b", "-", "-", "-", "-", "-", "-"],
  m15: ["H", "B", "H", "H", "U", "K", "P", "B", "AH", "H", "H", "-", "-", "-", "-", "-", "-", "-", "-", "-", "-"],
};
// Le garde : après BAUSTELLEN_ENDE, seuls les jetons sans Schicht sont permis. Un jeton de chantier
// dans la troisième semaine serait un chantier qui ne finit pas quand le sol le dit.
for (const [maId, jetons] of Object.entries(PLAN)) jetons.forEach((j, i) => {
  if (TAGE[i] > BAUSTELLEN_ENDE && !["-", "K", "U", "P", "b"].includes(j))
    throw new Error(`${maId} ${TAGE[i]} : jeton « ${j} » après la fin des chantiers (${BAUSTELLEN_ENDE})`);
});

// ------------------------------------------------------------
//  11.10.2026 · LAUF 4 — LA TROISIÈME SEMAINE, EN DONNÉES (acte A4).
//
//  Une valeur, un écrivain : chaque date et chaque objet de la troisième
//  semaine est écrit ICI, une fois, et le calendrier (kalender.js), l'oracle
//  et les lots de conversion le lisent dans le sol. Chaque entrée dit si
//  elle est JOUÉE par le calendrier (`spielt: true`, donc dans l'oracle) ou
//  seulement DÉCRITE (`spielt: false`) : ce que le Drehbuch jouera et dont
//  l'oracle dit seulement l'effet attendu (souvent : aucun euro en 2026).
//
//  LA RÈGLE QUI COMMANDE TOUT, mesurée avant d'écrire (relevé du 11.10,
//  RAPPORT K3) : la troisième semaine ne pose AUCUN euro sur l'année 2026
//  des chantiers. Les sept chantiers sont finis et facturés pour tout leur
//  Leistungszeitraum (189 300 €, cahier §4 F) ; une Schicht planifiée en 2026
//  sur un chantier nouveau, même non confirmée et sans un centime, ouvre une
//  ligne de Rentabilität pour 2026 (statistik/logic.js:657) et un huitième
//  chantier au Wirtschaftsbuch ; une « réservation » de Material coûte le
//  jour même (sammler.js:65, `geplantFuer` n'est qu'une étiquette). Le
//  nouvel Auftrag commence donc en 2027, et son Material se réserve dans le
//  plan, pas au magasin.
// ------------------------------------------------------------
const B08_SCHICHTEN = [];
for (const datum of ["2027-01-04", "2027-01-05", "2027-01-06", "2027-01-07", "2027-01-08"])
  for (const [maId, funktion] of [["m04", "250 BAE"], ["m06", "250 BAE"], ["m09", "250 BAE"], ["m10", "200 ARB"]])
    B08_SCHICHTEN.push({ datum, maId, funktion, von: "06:00", bis: "18:00" });
const ERGAENZUNG_PFAD = fileURLToPath(new URL("../../../../docs/AUTOPILOT/VT2609/WELT-LAUF3-ERGAENZUNG.json", import.meta.url));
/** Les taux datés du complément du LAUF 3 (state:lohnkonditionen), LUS dans le complément et non recopiés. */
const ERGAENZUNG_KONDITIONEN = (() => {
  const e = JSON.parse(readFileSync(ERGAENZUNG_PFAD, "utf8"));
  const v = e.dump && e.dump["state:lohnkonditionen"];
  return typeof v === "string" ? JSON.parse(v) : (v || []);
})();
/** 11.10.2026 · LAUF 4 — LES GRUNDLÖHNE QUE LE STAGING PORTE. Le semis de septembre
 *  (WELT-D0-DUMP.json, « J0 · 2026-09-23 ») a posé au staging les Grundlöhne de la fenêtre de
 *  septembre ; la régénération du LAUF 3 (08.10, 56874f503) a choisi d'autres Grundlöhne pour que
 *  la fenêtre du 26.11, sans Feiertag, rende les cibles du cahier, et WELT.md §7 bis dit qu'ils ne
 *  sont pas resemés. Le complément du LAUF 3, relu au staging le 08.10, le confirme pour M03 et M08
 *  (45,60 €). Les deux listes sont LUES ici, jamais recopiées : l'oracle en dérive l'écart. */
const SEMIS_PFAD = fileURLToPath(new URL("../../../../docs/AUTOPILOT/VT2609/WELT-D0-DUMP.json", import.meta.url));
const STAGING_GRUNDLOEHNE = (() => {
  const d = JSON.parse(readFileSync(SEMIS_PFAD, "utf8"));
  if (d.stand !== "J0 · 2026-09-23") throw new Error(`${SEMIS_PFAD} n'est plus le semis de septembre (stand « ${d.stand} ») : `
    + "le banc _semis-export l'a réécrit. git checkout -- docs/AUTOPILOT/VT2609/WELT-D0-DUMP.json, puis régénérer.");
  const ls = typeof d.dump["state:lohnsaetze"] === "string" ? JSON.parse(d.dump["state:lohnsaetze"]) : d.dump["state:lohnsaetze"];
  return Object.fromEntries(Object.entries(ls.loehne || {}).map(([id, r]) => [id, r.std]));
})();
for (const k of ERGAENZUNG_KONDITIONEN.filter((x) => x.gueltigAb === TAGE[0]))
  if (STAGING_GRUNDLOEHNE[k.mitarbeiterId] !== k.wert)
    throw new Error(`le complément pose ${k.mitarbeiterId} à ${k.wert} € au ${k.gueltigAb}, le semis de septembre à ${STAGING_GRUNDLOEHNE[k.mitarbeiterId]} € : les deux lectures du staging ne disent plus la même chose`);
/** Les taux datés du complément, REBASÉS sur le sol : le complément voulait « M03 monte de 2,40 €,
 *  M08 baisse de 1,20 €, au 01.12 » (WELT.md §7 bis) à partir du Grundlohn du staging ; rebasés, ils
 *  font la même hausse et la même baisse à partir du Grundlohn du sol. Le premier taux de chaque
 *  homme (au 26.11) devient son Grundlohn du sol : novembre ne bouge pas. */
const konditionenRebasiert = () => {
  const out = [];
  for (const id of [...new Set(ERGAENZUNG_KONDITIONEN.map((k) => k.mitarbeiterId))]) {
    const reihe = ERGAENZUNG_KONDITIONEN.filter((k) => k.mitarbeiterId === id).sort((a, b) => a.gueltigAb.localeCompare(b.gueltigAb));
    const sol = grundloehne[id];
    for (const k of reihe) out.push({ mitarbeiterId: id, art: k.art, schluessel: k.schluessel, wert: r2(sol + (k.wert - reihe[0].wert)), gueltigAb: k.gueltigAb });
  }
  return out;
};
/** 11.10.2026 · LAUF 4, relevé du staging par la coordination (branche lauf4-m2-phase-e,
 *  RAPPORTS/M2-PHASE-E.md §2.4, §3, §5 ; D0-LAUF-4.json, vergleich_532.fiches) — deux faits du J0
 *  que le banc doit porter pour compter comme l'écran :
 *   1. le plan du jeudi 26.11 est DÉJÀ au staging (les courses du jour 1 du LAUF 3) ; le J0 du
 *      LAUF 4 défait les quatre lignes en trop par leur Rückweg et garde les seize du Drehbuch v3 :
 *      au J0 le banc pose donc le plan de ce jour-là, sans Bestätigung ni Durchführung ;
 *   2. le staging porte 120 fiches de Mitarbeiter et non quinze : trois fiches d'essai d'avant le
 *      LAUF 3 (« BE-Probe Verwaltung », deux personnes U310) et 102 fiches de l'import FIT ELBA du
 *      09.10, actives et planifiables, dont 84 avec un elbaId, sans Stundenlohn (18 taux au staging).
 *      Décision de la coordination : rien n'est supprimé au staging ; le banc les porte ANONYMES —
 *      ni nom réel, ni téléphone, ni adresse dans le dépôt, seulement le nombre et la forme. Aucune
 *      n'a de Schicht ni d'absence dans la fenêtre : aucune n'a de ligne de paie, l'argent ne bouge pas. */
const J0_PLAN_BIS = "2026-11-26";
/** 12.10.2026 · LAUF 4 — LES SEPT ÉCHÉANCES DE DOCUMENT DES FICHES ÉTRANGÈRES, mesurées au staging
 *  le 12.10 par la coordination sur l'ordre de le propriétaire et anonymisées à la source
 *  (LAUF-4/J0-WELT.json#echeances_fiches_etrangeres : fiche-f01 à f07, le nom du type lu au
 *  catalogue, la date d'échéance). C'est ce qui manquait à mon compte rendu du 11.10 : sans elles,
 *  la phase F lirait sept avis `dokument_ablauf` comme autant de défauts. Elles se LISENT ici,
 *  jamais recopiées, et se posent sur les sept premières fiches anonymes. */
const J0WELT_PFAD = fileURLToPath(new URL("../../../../docs/AUTOPILOT/VT2609/LAUF-4/J0-WELT.json", import.meta.url));
const ECHEANCEN_FREMD = (() => {
  const j = JSON.parse(readFileSync(J0WELT_PFAD, "utf8")).echeances_fiches_etrangeres || {};
  const l = j.liste || [];
  if (l.length !== j.compte_exact) throw new Error(`J0-WELT : ${l.length} échéances listées pour un compte exact de ${j.compte_exact}`);
  for (const x of l) if (x.echeance < TAGE[0] || x.echeance > TAGE[TAGE.length - 1])
    throw new Error(`J0-WELT : l'échéance ${x.echeance} de ${x.fiche} est hors de la fenêtre`);
  return l;
})();
const STAGING_PERSONEN = {
  quelle: "LAUF-4/SCHNAPPSCHUSS-STAGING-2026-10-12.json (tabellen.fiches : bloc 120, 193 lignes avec clef, 73 sans fiche toutes inactives) et RAPPORTS/M2-PHASE-E.md §5 point 2",
  fichen: 120,
  essai: [
    { id: "be-probe-verwaltung", name: "BE-Probe Verwaltung", personalnr: "P-BE-PROBE", funktionen: [] },
    { id: "u310-a", name: "U310 Person A", personalnr: "P-U310-A", funktionen: ["100 SI", "150 SA"] },
    { id: "u310-b", name: "U310 Person B", personalnr: "P-U310-B", funktionen: ["150 SA"] },
  ],
  fit: { anzahl: 102, mitElbaId: 84, aktiv: true, planbarAmStaging: true },
  // Les sept échéances, chacune posée sur une fiche anonyme nommée ici : une place, un écrivain.
  dokumentEcheancen: ECHEANCEN_FREMD.map((x, i) => ({ ...x, maId: `fit-anon-${String(i + 1).padStart(3, "0")}` })),
  echeancenQuelle: "LAUF-4/J0-WELT.json#echeances_fiches_etrangeres (mesuré au staging le 12.10, anonymisé à la source)",
};
const anonymePersonen = () => [
  ...STAGING_PERSONEN.essai.map((p) => ({ ...p, quelle: "essai" })),
  ...Array.from({ length: STAGING_PERSONEN.fit.anzahl }, (_, i) => {
    const n = String(i + 1).padStart(3, "0");
    return { id: `fit-anon-${n}`, name: `FIT Anonym ${n}`, personalnr: `FIT-ANON-${n}`, funktionen: ["100 SI"],
      ...(i < STAGING_PERSONEN.fit.mitElbaId ? { elbaId: `ELBA-ANON-${n}` } : {}), quelle: "fit-elba" };
  }),
];
const WOCHE3 = {
  _: "La troisième semaine (acte A4, du 10.12 au 16.12.2026) : chaque objet une fois, avec sa date. `spielt: true` = joué par kalender.js, donc dans l'oracle ; `spielt: false` = décrit pour le Drehbuch, l'oracle dit son effet attendu.",
  unterweisung: "Baustelleneinweisung VT2609-B08 Ludwigshafen (UP)",
  abnahmen: { spielt: false, porte: "koordinationRepository.todoSpeichern puis todoStatus « geprueft » (l'Endabnahme d'une Aufgabe : l'app n'a pas d'Abnahme de chantier)",
    effet: "aucun euro", liste: [
      { baustelle: "B01", datum: "2026-12-10" }, { baustelle: "B02", datum: "2026-12-10" }, { baustelle: "B03", datum: "2026-12-11" },
      { baustelle: "B04", datum: "2026-12-10" }, { baustelle: "B05", datum: "2026-12-11" }, { baustelle: "B06", datum: "2026-12-10" },
      { baustelle: "B07", datum: "2026-12-11" }] },
  schlussrechnung: { spielt: false,
    effet: "aucun euro : chacun des sept chantiers est facturé pour tout son Leistungszeitraum (26.11 au 09.12) par les huit Rechnungen du sol, la dernière le 08.12. Une Rechnung de plus sur B01 à B07 compterait le même euro deux fois.",
    porte: "statistikRepository.rechnungZeitraumSetzen (le Leistungszeitraum relu et accepté) ; l'app ne connaît ni Schluss- ni Abschlagsrechnung (grep : 0)" },
  auszug: { spielt: true, datum: "2026-12-10", porte: "unterkunftRepository.freigeben", bis: BAUSTELLEN_ENDE,
    effet: "aucun euro (les loyers se répartissent par les Zuordnungen, jamais par les Belegungen) ; aucune Belegung ouverte au-delà du 09.12" },
  fahrzeugeFrei: { spielt: true, datum: "2026-12-11", porte: "fuhrparkRepository.zuordnen (mitarbeiterId null)",
    ausser: ["vt2609-fz-02"], warum: "le Kombi Mannheim reste à M09, qui conduit l'équipe du nouvel Auftrag", effet: "aucun euro" },
  monatsabschluss: { spielt: true, monat: "2026-11", datum: "2026-12-03", rolle: "lohn",
    porte: "abschlussRepository.schliessen et bueroRepository.monatSchliessen", effet: "aucun euro : le Lohn-Monat se recalcule, la clôture verrouille les écritures datées de novembre" },
  auftrag: {
    spielt: true, key: "B08", name: "VT2609-B08 Ludwigshafen", kunde: "DB InfraGO · RB Südwest", anr: "A9001008",
    adresse: "Berliner Platz 1, 67059 Ludwigshafen am Rhein", warumKunde: "un des sept Kunden semés, et le seul qui porte déjà deux chantiers (B02, B07) : sa fiche dit « ein Kunde, zwei Baustellen »",
    machbarkeit: { spielt: false, datum: "2026-12-10", porte: "machbarkeit() (calcul pur) puis projekteRepository.varianteSpeichern sous le Projektmanager, varianteAnnehmen sous la GF" },
    projekt: { datum: "2026-12-11", porte: "projekteRepository.anlegen", akteur: "projektmanager", budget: 14500 },
    planung: { datum: "2026-12-14", porte: "planungRepository.writeWeek", akteur: "einsatzleiter" },
    leistungszeitraum: { von: "2027-01-04", bis: "2027-01-08" },
    warumJanuar: "la semaine suivante de l'entreprise après la fin du test et la pause des fêtes (concept §12 décision 1 : elle s'arrête avant les fêtes, qui fausseraient le plan) ; et une Schicht planifiée en 2026 ouvrirait une ligne de chantier de 2026",
    team: ["m04", "m06", "m09", "m10"], fahrzeug: "vt2609-fz-02",
    unterkunft: { unterkunftId: "vt2609-uk-01", von: "2027-01-04", bis: "2027-01-08", geplant: 4, datum: "2026-12-14", porte: "unterkunftZuordnungRepository.anlegen" },
    material: { spielt: false, regel: "réservé dans les lignes « mat » du Kasten (lib/woche.js:233), jamais par bewegungBuchen avec geplantFuer, qui coûte le jour même" },
    schichten: B08_SCHICHTEN,
  },
  einstellung: { spielt: false, datum: "2026-12-10", porte: "le geste « + Mitarbeiter » de l'écran (legacy/App.jsx:18051) ; aucune porte de repository",
    regel: "aucun euro en 2026 : sa première Schicht est sur B08 en 2027 ; son Unterweisung est une lecture (module Unterweisungen), jamais une Schulung payée en décembre, qui ajouterait un seizième homme payé au Lohnbuch de décembre",
    // 31.10.2026 · K1-M16-BAU — LE SEIZIÈME HOMME DU DREHBUCH EST UN HOMME DU MONDE.
    // Le Drehbuch l'embauche le 10.12 (`2026-12-10|verwaltung|mitarbeiter-anlegen|M16#woche3`) sous le
    // nom de test « Nadia Schäfer » et le fait jouer sous le compte `p-vt2609-m16` ; le monde ne le
    // portait pas (seulement `woche3.k7.neuerMann`, `m16-anon`, l'homme anonyme de la variante K7),
    // et 107 gestes cherchaient un homme que personne ne connaissait. Il est ici avec une clef STABLE
    // (`m16`) et les champs que le geste d'embauche pose. Il n'est PAS dans `mitarbeiter` : les quinze
    // du J0 restent quinze (le sol, la paie, l'oracle n'en voient pas un de plus) ; `welt.js` `maVon`
    // le résout en second, et c'est le geste d'embauche, joué par la porte
    // `modules/verwaltung/mitarbeiterAnlegen.js`, qui pose sa fiche dans le monde joué.
    tuer: "seit 31.10.2026 : src/modules/verwaltung/mitarbeiterAnlegen.js (stammdaten.neuerMitarbeiterMitSpur, feste Kennung) ; « porte » ci-dessus est le constat d avant (gardé)",
    mitarbeiter: { id: "m16", testRolle: "M16", code: "M16", name: "Nadia Schäfer", personalnr: "P-VT2609-M16",
      startpunkt: "Pirmasenser Str. 12, 67655 Kaiserslautern", sprache: "de", vertrag: "vollzeit_168", steuerklasse: "1",
      funktionen: ["150 SA", "200 ARB"], eintritt: "2026-12-14", email: "p-vt2609-m16@josan-test.invalid", austritt: null } },
  austritt: { spielt: false, person: "u310-b", name: "U310 Person B", personalnr: "P-U310-B", datum: "2026-12-15", grund: "Austritt",
    porte: "verwaltungRepository.mitarbeiterEntfernt (la cascade) et lib/stammdaten.js mitarbeiterEntfernen (le registre des sorties)",
    regel: "hors du monde de l'oracle (concept §12 décision 4) : M15 reste entier, aucun des quinze n'est touché" },
  // 12.10.2026 · LAUF 4 — LA DÉCISION SUIVIE SUR LA TROISIÈME SEMAINE : MON SOL FAIT FOI, ET K7
  // DÉPLACE SES GESTES D'ARGENT HORS DE LA FENÊTRE (ordre de le propriétaire du 12.10, sur ma
  // recommandation). Motif : les cibles du cahier sont la cible du test (189 300, 130 830,
  // 58 470 € et SEPT chantiers, ce que `buecher.test.js` affirme pour 2026), le concept fait de la
  // troisième semaine « la fin des chantiers » (§12 décision 1) et sa chaîne T16 demande la
  // PLANIFICATION de la semaine suivante, pas son exécution.
  //
  // Ce qui suit n'est pas la liste de ses gestes : c'est la RÈGLE qui les désigne. Le banc lit ses
  // sept fichiers et rend ceux qui tombent dedans ; l'oracle porte la mesure. Tant que K7 n'a pas
  // bougé, la mesure en trouve ; quand il aura bougé, elle en trouvera zéro, et les deux états sont
  // verts. Rouge seulement si un geste d'argent NOUVEAU paraît : le banc le nomme alors par son id.
  k7Entscheidung: { entschieden: "mon sol fait foi, K7 déplace", datum: "2026-12-16",
    quelle: "docs/AUTOPILOT/VT2609/LAUF-4/drehbuch",
    // Les portes par lesquelles l'argent de 2026 bouge : poser un Kasten, confirmer, constater,
    // saisir l'IST, poser un coût de véhicule, rattacher une facture. Lire n'en fait pas partie.
    // 12.10.2026 au soir — un geste de PLAN se juge par la semaine qu'il planifie, pas par le jour
    // où il est joué : la chaîne T16 demande justement de planifier la semaine SUIVANTE dans la
    // fenêtre. Ces deux portes sont donc lues sur leur champ `woche`.
    planPforten: ["planungRepository.writeWeek", "zeitbefundRepository.kastenNachPlan"],
    geldPforten: ["planungRepository.writeWeek", "zeitbefundRepository.kastenNachPlan",
      "bestaetigungRepository.antwort", "durchfuehrungRepository.setzen",
      "zeitbefundRepository.istSetzen", "fuhrparkRepository.kfzKostenSpeichern",
      "rechnungRepository.zeitraumZuordnen", "rechnungRepository.bestaetigen"],
    regel: "un geste d'argent contredit le sol s'il porte sur B01 à B07 APRÈS baustellenEnde, ou sur B08 DANS la fenêtre. Les gestes que le Drehbuch attend refusés ne comptent pas : ils ne bougent rien.",
    zuBewegen: { baustellen: ["B03", "B08"],
      wohin: "B03 : son Restabbau du 10.12 n'a pas lieu, le chantier finit le 09.12. B08 : sa semaine se PLANIFIE dans la fenêtre et se TRAVAILLE à partir du 04.01.2027, comme le sol le pose (Ludwigshafen, A9001008)." },
    kosten: "s'il ne bouge pas : Lohn 96 772,80 € (+5 272,80), Kosten 136 182,80 € (+5 352,80), Erlös 190 700 € (+1 400), Gewinn 54 517,20 € (−3 952,80), marge 28,59 % au lieu de 30,89 %, une huitième ligne de Rentabilität et neuf factures. Mesuré, oracle `varianteWoche3K7`." },
  // 12.10.2026 · LAUF 4 — LES DEUX CONSTATS DU VERROU DU MOIS, JOUÉS LE 16.12 (BEFUNDE.jsonl du
  // 12.10, classes A et C ; décision de le propriétaire : on ne resserre pas le verrou avant le test, parce
  // que cela changerait ce que l'app REFUSE sur de l'argent). L'oracle attend donc ce que l'app FAIT
  // aujourd'hui : la période qui FINIT dans un mois clos PASSE.
  //
  // Les six gestes ci-dessous ne sont pas inventés : ce sont CEUX QUE LE DREHBUCH JOUE, lus dans
  // `LAUF-4/drehbuch/2026-12-16.woche3.json` et gardés dans son ordre. La première dérivation en
  // avait imaginé trois autres (clore décembre, rouvrir novembre, rattacher du 26.11 au 09.12) :
  // ils mesuraient la même règle, mais sur des gestes que personne ne joue à l'écran, donc l'oracle
  // ne disait rien du jour que K7 écrit. Le septième ci-dessous (`temoin`) est le mien, et il le dit :
  // c'est la preuve par le contraire, pas un geste du Drehbuch.
  monatsverriegelung: { spielt: true, datum: "2026-12-16",
    quelle: "docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/2026-12-16.woche3.json",
    schritte: [
      { was: "le Bürotag de M12 rattrapé au 30.11, dans novembre clos", porte: "bueroRepository.eintragen",
        maId: "m12", datum: "2026-11-30", von: "08:00", bis: "12:00", erwartet: "refusé" },
      { was: "le master rouvre octobre pour une correction de facture demandée par la compta",
        porte: "abschlussRepository.oeffnen", monat: "2026-10", erwartet: "accepté" },
      { was: "le LNB confirme la facture de B05 dont le Leistungszeitraum FINIT dans novembre clos",
        porte: "rechnungRepository.bestaetigen", baustelle: "B05", nr: "RE-VT2609-9005", betrag: 21000,
        woche: "2026-11-30", zrVon: "2026-10-28", zrBis: "2026-11-30", erwartet: "accepté" },
      { was: "le constat A pris, le rattachement est retiré", porte: "rechnungRepository.aufheben",
        baustelle: "B05", erwartet: "accepté" },
      { was: "octobre est reclos, la correction faite", porte: "abschlussRepository.schliessen",
        monat: "2026-10", erwartet: "accepté" },
      { was: "la MÊME période par le chemin des tables : la fonction serveur appelée avec la session du profil lnb, et non la porte du client",
        porte: "rechnung_zeitraum_zuordnen", von: "2026-11-26", bis: "2026-12-09", erwartet: "accepté (aucun verrou de mois dans la fonction)" },
    ],
    // 28.10.2026 · EXT-05b — Inhaber-Entscheid « erlauben, aber verfolgen » (Koordinator PR #6) :
    // le témoin et le Rückweg (geste 4) PASSENT dans novembre clos et sont NOTÉS. Avant : « refusé ».
    temoin: { was: "la même porte que le geste 3, avec un DÉBUT dans novembre clos",
      porte: "rechnungRepository.bestaetigen", zrVon: "2026-11-02", zrBis: "2026-11-20",
      erwartet: "accepté et noté (nach_abschluss 2026-11) — Inhaber-Entscheid 28.10.2026" },
    erwartet: "accepté : le verrou ne juge que le DÉBUT de la période (rechnungRepository.js:104 et 140, rechnungMonatVerriegelt reçoit zrVon ou von, jamais bis)",
    klasseA: { datei: "src/modules/ln/rechnungRepository.js", zeilen: "104, 140" },
    klasseC: { datei: "supabase/migrations/20260717360000_ln_rechnung_zeitraum.sql", zeile: "411",
      regel: "la fonction serveur rechnung_zeitraum_zuordnen n'a AUCUN verrou de mois : le mot « monat » n'y paraît pas. Le chemin des tables accepte donc ce que le chemin KV refuserait, et le banc le mesure en lisant le fichier." } },
  // 12.10.2026 · LAUF 4 — LES SEPT JOURS D'HIVER (lot K8, gestes de régression hors fenêtre).
  // Le monde ne les joue pas ; l'oracle dit ce que les moteurs y répondent, pour que chaque geste de
  // régression de K8 sache son attendu avant d'être écrit. 06.01 est férié en Bade-Wurtemberg et en
  // Bavière, PAS en Rhénanie-Palatinat où vit le nouvel Auftrag ; le 24.12 et le 31.12 ne sont fériés
  // nulle part en Allemagne. Et la liste `zuschlaege.feiertage` du monde est VIDE : le moteur ne
  // majore donc aucun de ces jours, ce qui est le fait du calendrier et non du barème.
  // 12.10.2026 au soir — LA FENÊTRE ÉLARGIE, celle que la porte 5 §5 nomme : du premier jour du
  // lauf au dernier jour d'hiver. C'est dans cette fenêtre que la coordination relèvera au J0 les
  // pièces des fiches étrangères qui expirent (option 3), et c'est donc la fenêtre sur laquelle
  // l'oracle doit dire ce que la porte des documents attend, pas seulement jusqu'au 16.12.
  fensterErweitert: { von: "2026-11-26", bis: "2027-01-07",
    regel: "les échéances relevées au J0 tombent dans cette fenêtre (porte 5 §5, option 3) ; l'oracle mesure les avis au dernier jour du lauf ET au dernier jour d'hiver, parce qu'un palier franchi entre les deux ne sonne qu'une fois.",
    quelle: "docs/AUTOPILOT/VT2609/LAUF-4/ENTSCHEIDUNGEN-PORTE-5.md §5" },
  winterTage: [
    { datum: "2026-12-24", name: "Heiligabend", feiertagGesetzlich: false, laender: [] },
    { datum: "2026-12-25", name: "1. Weihnachtstag", feiertagGesetzlich: true, laender: ["alle"] },
    { datum: "2026-12-26", name: "2. Weihnachtstag", feiertagGesetzlich: true, laender: ["alle"] },
    { datum: "2026-12-31", name: "Silvester", feiertagGesetzlich: false, laender: [] },
    { datum: "2027-01-04", name: "erster Werktag des Jahres", feiertagGesetzlich: false, laender: [] },
    { datum: "2027-01-06", name: "Heilige Drei Könige", feiertagGesetzlich: true, laender: ["BW", "BY", "ST"] },
    { datum: "2027-01-07", name: "Werktag", feiertagGesetzlich: false, laender: [] },
  ],
  // 12.10.2026 · LAUF 4 — LA SEMAINE 3 DE K7, EN VARIANTE. Ses 471 gestes
  // (LAUF-4/drehbuch/*.woche3.json) ne disent pas la même troisième semaine que ce sol : ils font
  // travailler B03 le 10.12, créent « VT2609-B08 Heidelberg » et le jouent du 14 au 18.12, posent
  // une facture de 1 400 € et 80 € de Kfz, et embauchent un seizième homme. L'oracle ne tranche
  // pas : il DÉRIVE les deux mondes (orakel.json#varianteWoche3K7) pour que la coordination
  // décide sur des chiffres mesurés. Les objets ci-dessous sont RELEVÉS dans ses fichiers, à la
  // date et au nom près ; rien n'est inventé, sauf qu'ils s'arrêtent au 16.12, fin de la fenêtre.
  k7: { spielt: false, quelle: "LAUF-4/drehbuch/2026-12-10.woche3.json à 2026-12-16.woche3.json (471 gestes, relevés le 12.10)",
    wochen: [
      { key: "B03-restabbau", name: "VT2609-B03 Karlsruhe", kunde: "AVG Karlsruhe", anr: "A9001003",
        was: "Restabbau, le Leistungszeitraum de B03 étendu au 10.12",
        schichten: [
          { datum: "2026-12-10", maId: "m08", funktion: "200 ARB", von: "06:00", bis: "12:00" },
          { datum: "2026-12-10", maId: "m11", funktion: "250 BAE", von: "06:00", bis: "12:00" },
        ] },
      { key: "B08", name: "VT2609-B08 Heidelberg", kunde: "VT2609 FSG GmbH Südwest", anr: "A9001008",
        adresse: "Willy-Brandt-Platz 5, 69115 Heidelberg", budget: 24000, zeitraum: { von: "2026-12-14", bis: "2026-12-18" },
        was: "le nouvel Auftrag de K7, travaillé dans la fenêtre",
        schichten: [
          ...["2026-12-14", "2026-12-15", "2026-12-16"].flatMap((datum) => [
            { datum, maId: "m08", funktion: "150 SA", von: "06:00", bis: "16:00" },
            { datum, maId: "m11", funktion: "175 SA W", von: "06:00", bis: "16:00" },
            { datum, maId: "m10", funktion: "150 SA", von: "06:00", bis: "16:00" },
          ]),
        ] },
    ],
    // Le seizième homme : au staging, une fiche neuve n'a pas de Stundenlohn (120 fiches, dix-huit
    // taux). La variante le pose donc SANS taux, comme le staging le ferait, et l'oracle mesure ce
    // que la paie en dit.
    // Le nom ne doit ressembler à aucune fiche anonyme déjà au monde : nommé « FIT Anonym 016 », il
    // se confondait avec la seizième d'entre elles, et la paie rattachait ses heures à celle-là
    // (mesuré le 12.10). Un nom se choisit aussi pour qu'un moteur ne l'attribue pas à un autre.
    neuerMann: { maId: "m16-anon", name: "VT2609 Einstellung K7 · M16", personalnr: "P-VT2609-M16", funktionen: ["200 ARB"],
      ohneSatz: true, schichten: ["2026-12-15", "2026-12-16"], funktion: "200 ARB", von: "06:00", bis: "16:00" },
    rechnung: { baustelle: "B03", nr: "RE-VT2609-9003-S", betrag: 1400, von: "2026-12-10", bis: "2026-12-10", gestelltAm: "2026-12-14", bezahlt: true },
    kfz: { fahrzeugId: "vt2609-fz-03", art: "sonstiges", bezeichnung: "Innenreinigung vor B08", betrag: 80, datum: "2026-12-11", baustelle: "B03" } },
  satzDatiert: { spielt: false, quelle: "docs/AUTOPILOT/VT2609/WELT-LAUF3-ERGAENZUNG.json, state:lohnkonditionen",
    regel: "variante dérivée par l'oracle (orakel.json#varianteSatzDatiert), sur les taux REBASÉS (`konditionen`) : même hausse (M03 +2,40 €) et même baisse (M08 −1,20 €) au 01.12 que le complément, à partir du Grundlohn du sol. Elle vaut dès que le staging porte ces taux, au J0 ou par un geste du Lohn en décembre (porte : lohnRepository.konditionenSetzen ; refusée pour un gueltigAb dans novembre clos)",
    konditionenErgaenzung: ERGAENZUNG_KONDITIONEN.map((k) => ({ mitarbeiterId: k.mitarbeiterId, art: k.art, schluessel: k.schluessel, wert: k.wert, gueltigAb: k.gueltigAb })) },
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
      // 11.10.2026 · LAUF 4 : deux jetons d'absence du même type qui se suivent sont UNE absence
      // (un Urlaubsantrag du 14 au 16.12, pas trois), comme un homme la demande. Les quatorze jours
      // du LAUF 3 n'en portent aucun (mesuré) : rien n'y change.
      const absenz = (typ, grund) => {
        const vorher = abwesenheit[abwesenheit.length - 1];
        if (i > 0 && vorher && vorher.typ === typ && vorher.bis === TAGE[i - 1] && PLAN[m.id][i - 1] === jeton) { vorher.bis = datum; return; }
        abwesenheit.push({ typ, von: datum, bis: datum, grund });
      };
      if (jeton === "K") { absenz("krank", "Krankmeldung mit AU"); return; }
      if (jeton === "U") { absenz("urlaub", "Urlaubsantrag"); return; }
      if (jeton === "P") { absenz("up", datum > BAUSTELLEN_ENDE ? WOCHE3.unterweisung : "Sicherheitsunterweisung (UP)"); return; }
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
 *  11.09.2026 — DÉCISION N°7 DE LE PROPRIÉTAIRE (05.09, ENTSCHEIDUNGEN-26 A), relue dans kraftstoff/logic.js : un écart de Beleg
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
  // 12.10.2026 · LAUF 4 : l'instantané réel du J0 (lot K15, DIAGNOSE-D0-LAUF4.json) mesure la
  // semaine KW 48 du staging : treize Kästen et VINGT lignes de personnes, toutes du seul 26.11.
  // Quatre ne sont pas au Drehbuch v3 (les courses du jour 1 du LAUF 3) et le J0 les défait par leur
  // Rückweg : le banc porte donc les SEIZE du Drehbuch, l'état d'après le J0.
  j0Plan: { bis: J0_PLAN_BIS, zeilenDrehbuch: 16, zeilenAmStaging: 20, kaestenAmStaging: 13,
    quelle: "LAUF-4/DIAGNOSE-D0-LAUF4.json (semaines, 23.11-29.11.26) ; RAPPORTS/M2-PHASE-E.md §2.4 et §4" },
  stagingPersonen: { ...STAGING_PERSONEN, personen: anonymePersonen() },
  woche3: { ...WOCHE3, satzDatiert: { ...WOCHE3.satzDatiert, konditionen: konditionenRebasiert() } },
  // 11.10.2026 · LAUF 4 : les Grundlöhne du staging (semis de septembre) contre ceux du sol. L'oracle
  // en dérive la variante `varianteGrundlohnStaging` : ce que l'écran montrera tant que le staging
  // n'a pas les Grundlöhne du sol.
  stagingGrundloehne: { quelle: "docs/AUTOPILOT/VT2609/WELT-D0-DUMP.json (semis de septembre, stand « J0 · 2026-09-23 ») ; M03 et M08 confirmés au staging le 08.10 par WELT-LAUF3-ERGAENZUNG.json",
    je: Object.fromEntries(MITARBEITER.map((m) => [m.id, { staging: STAGING_GRUNDLOEHNE[m.id], sol: grundloehne[m.id] }])) },
  phasen: PHASEN, abschnitte: ABSCHNITTE,
  regeln: { arrondi_lohnkonfig: "none", nurBestaetigt: true, taux_multiples_de: 0.4, dokumentRegel: "auch_fehlend" },
  profile: [
    { id: "master", drole: "master", name: "VT2609 Master · le propriétaire", email: "vt2609.master@josan.de" },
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
