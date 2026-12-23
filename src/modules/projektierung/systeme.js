// ============================================================
//  PROJEKTIERUNG · LES SYSTÈMES D'AVERTISSEMENT, PAR FABRICANT
//
//  Demande du propriétaire (16.11.2026) : « Est-ce que je peux faire la
//  Projektierung des ATWS de toutes marques ? » Jusqu'ici le module ne
//  connaissait aucun système en particulier : un écart de 30 m, un Warngeber
//  par direction, et rien sur ce que le matériel posé sait couvrir.
//
//  Ce fichier porte donc :
//    1. QUELLEN — les documents PUBLICS lus le 16.11.2026 (titre, état, URL) ;
//    2. AUFSTELLREGELN — ce que les règles officielles disent de la pose,
//       quelle que soit la marque (3 dB(A), 15°, 0,8 m, 126 dB(A) à 30 m…) ;
//    3. PROFILE — un profil par gamme de la liste de la DB « Bahntechnisch
//       freigegebene ATWS-Komponenten » (04.08.2026) et de la liste des
//       Nachwarnsysteme (21.08.2025), plus un profil générique sans marque ;
//    4. des fonctions pures : valider un profil saisi par la maison, vérifier
//       une feuille contre les limites du système, sortir la liste de
//       matériel, traiter l'extinction de chaînes (2.12 et 3.6).
//
//  RÈGLE DE CE FICHIER : chaque nombre porte sa source (`quelle` = une clé
//  de QUELLEN, `stelle` = l'endroit du document). Une valeur que je n'ai pas
//  LUE dans une source publique vaut `null` : elle se saisit, elle ne se
//  devine pas. Les notices d'emploi des fabricants (Betriebsanleitungen) et
//  l'Anhang 08 de la RRil 132.0118 ne sont PAS publics : longueur maximale
//  d'une chaîne filaire, nombre d'appareils par centrale Zöllner, longueur de
//  câble, portée radio du MFW restent donc `null`.
//
//  Trois natures de source, jamais confondues (`art` d'une source) :
//    "regel"      règle officielle (DGUV, UVB/BG BAU, DB) ;
//    "freigabe"   liste de la DB des composants admis ;
//    "hersteller" ce que le fabricant écrit (site, brochure, article signé) :
//                 vaut « au mieux », et passe APRÈS les règles de la DB et des
//                 assureurs (BahnPraxis B 1/2016, Abschnitt 1).
//  Deux sources qui se contredisent sont gardées toutes les deux (`auch`).
//
//  Aucun texte d'écran ici : seulement des codes. Les phrases des alertes
//  vivent dans hinweisText.js.
// ============================================================
import { A3_ENTFAELLT } from "./blattWortlaut.js";
import { kmZahl, warngeberAnzahl } from "./regeln.js";

// ─────────────────────────────────────────────────────────────────────
//  1. Les sources
// ─────────────────────────────────────────────────────────────────────
const Q_ATWS_LISTE = "DB InfraGO AG: Bahntechnisch freigegebene ATWS-Komponenten";
const Q_NWS_LISTE = "DB InfraGO AG: Bahntechnisch freigegebene Nachwarnsysteme (NWS) für mobSi";
const Q_VORDRUCK = "DB Netz AG: Vordruck 132.0118V10 Sicherungsplan, Muster 4";
const Q_EINFUEHRUNG = "DB InfraGO AG: Einführungsschreiben zur Aktualisierung 5.0 der RRil 132.0118";
const Q_FOLIENSATZ = "DB InfraGO AG: Foliensatz zu den Änderungen der RRil 132.0118 Version 5.0 und 5.1";
const Q_FAQ = "Deutsche Bahn: Fragen und Antworten zum Automatischen Warnsystem";
const Q_BP_2016 = "BahnPraxis B 1/2016: Regelungen über Automatische Warnsysteme geändert (Anhang 07 zum Modul 132.0118)";
const Q_BP_2013 = "BahnPraxis 7-8/2013: Zielgerichtete akustische Warnung (TM 2013-132)";
const Q_BP_2011 = "BahnPraxis 7/2011: Warnsignalpegel und Umweltschutz bei feldseitigen Warnsignalgeberketten";
const Q_BP_2010 = "BahnPraxis 11/2010: Beiträge der Hersteller zu den Funkwarnsystemen (MINIMEL LOWS-L, ZÖLLNER MFW)";
const Q_BP_2015 = "BahnPraxis B 11/2015: Warnsignale mit automatischer Pegelanpassung (ALADIN, Autoprowa+)";
const Q_C432 = "BG BAU, Baustein C 432: Automatische Warnsysteme, Wahrnehmbarkeit akustischer Warnsignale";
const Q_DGUV = "DGUV Regel 101-024 (GUV-R 2150): Sicherungsmaßnahmen bei Arbeiten im Gleisbereich von Eisenbahnen";
const Q_Z_BROSCHUERE = "ZÖLLNER Signal GmbH: MFW-Broschüre 06100156DE3";
const Q_Z_WEB = "ZÖLLNER Signal GmbH: Internetseiten Rail, Warnsysteme für Arbeiten am Gleis";
const Q_SE_WEB = "Schweizer Electronic AG: Internetseiten Warnanlagen (Systeme und Produkte)";
const Q_HAUS = "Vorgabe des Hauses (16.11.2026)";

const U_DB = "https://www.dbinfrago.com/resource/blob";
const U_BP = "https://www.uv-bund-bahn.de/fileadmin/user_upload/inhalte/dokumente/Publikationen/BahnPraxis_B/Archiv";

const quelle = (dokument, stand, url, art) => Object.freeze({ dokument, stand, url, art });

/** Les documents lus. `stand` = la date que le document porte. */
export const QUELLEN = Object.freeze({
  db_atws_liste: quelle(Q_ATWS_LISTE, "04.08.2026", `${U_DB}/11161708/d014c7085d8761bed2a77f8b1ad72e68/Bahntechnisch-freigegebene-automatische-Warnsysteme-data.pdf`, "freigabe"),
  db_nws_liste: quelle(Q_NWS_LISTE, "21.08.2025", `${U_DB}/11161712/c11a107161c822d4e2a148ba48486f97/Bahntechnisch-freigegebene-Nachwarnsysteme-NWS--data.pdf`, "freigabe"),
  db_vordruck_muster: quelle(Q_VORDRUCK, "16.01.2023", `${U_DB}/11161716/8e578831c7ab268c23477eab6d86c3b0/132-0118V10-Sicherungsplan-Muster-4-data.pdf`, "regel"),
  db_einfuehrung_5: quelle(Q_EINFUEHRUNG, "29.01.2026", `${U_DB}/12613360/62e2a2d6ff7b9e4f55a3c8f69a14a525/RRil-132-0118-Version-5-0-und-5-1-Einfuehrungsschreiben-zum-01-05-2026-data.pdf`, "regel"),
  db_foliensatz_5: quelle(Q_FOLIENSATZ, "08.04.2026", `${U_DB}/12613362/c8c030a7f13f421faa62182b0d8ee560/Foliensatz-zu-den-Aenderungen-der-RRil-132-0118-Version-5-0-und-1-data.pdf`, "regel"),
  db_faq_atws: quelle(Q_FAQ, "20.05.2022", "https://bauprojekte.deutschebahn.com/media/downloads/HZ_atws_faq_20220520.pdf", "regel"),
  bp_2016_01: quelle(Q_BP_2016, "01/2016", `${U_BP}/BahnPraxisB-2016_01.pdf`, "regel"),
  bp_2013_07: quelle(Q_BP_2013, "07-08/2013", `${U_BP}/BahnPraxisB-2013_07_08.pdf`, "regel"),
  bp_2011_07: quelle(Q_BP_2011, "07/2011", `${U_BP}/BahnPraxisB-2011_07.pdf`, "regel"),
  bp_2010_11: quelle(Q_BP_2010, "11/2010", `${U_BP}/BahnPraxisB-2010_11.pdf`, "hersteller"),
  bp_2015_11: quelle(Q_BP_2015, "11/2015", `${U_BP}/BahnPraxisB-2015_11.pdf`, "hersteller"),
  bgbau_c432: quelle(Q_C432, "07/2021", "https://www.bgbau.de/fileadmin/Medien-Objekte/Medien/Bausteine/c_432/c_432.pdf", "regel"),
  dguv_101_024: quelle(Q_DGUV, "01/2008", "https://publikationen.dguv.de/widgets/pdf/download/article/1363", "regel"),
  // Sources ajoutées par la recherche du 16.11.2026.
  db_foliensatz_4: quelle("DB Netz AG: Foliensatz Arbeiten im Gleisbereich, Überarbeitung der RRil 132.0118", "16.01.2023", `${U_DB}/12613364/a0e378acab8571e04488c8b83a6cfb50/Foliensatz-fuer-alle-Aenderungen-132-0118-data.pdf`, "regel"),
  db_merkblatt_v10: quelle("DB: Merkblatt Sicherungsplan 132.0118V10", "16.01.2023", `${U_DB}/12613366/5237c4ee77e0fd2902216d1096f93937/Merkblatt-Sicherungsplan-132-0118V10-data.pdf`, "regel"),
  db_v15: quelle("DB: Vordruck 132.0118V15, Sicherungsplan für Arbeiten mit Großbaumaschinen", "ohne Datum", `${U_DB}/11161722/9d4cd181e351fa63dbc2f5b384b5adfc/FATWS-Sicherungsplan-data.pdf`, "regel"),
  db_stoerschallkataster: quelle("DB: Störschallkataster", "11/2012", `${U_DB}/11161714/90d55fabd47b225cb079c3c5c759852a/Stoerschallkataster-data.pdf`, "regel"),
  dguv_i_201_021: quelle("DGUV Information 201-021", "05/2013", "https://publikationen.dguv.de/widgets/pdf/download/article/811", "regel"),
  hpa_sian_2025: quelle("Hamburg Port Authority: Sicherungsanweisung 16.8-40", "14.12.2025", "https://www.hamburg-port-authority.de/fileadmin/system/download/hafenbahn/de/Gefahrenbereich_Hafenbahn/16-8-40_-_Sicherungsanweisung_Grundmodul_-_Internet__14.12.2025_.pdf", "regel"),
  hpa_sian_2019: quelle("Hamburg Port Authority: Sicherungsanweisung", "15.12.2019", "https://www.hamburg-port-authority.de/fileadmin/system/download/hafenbahn/de/Downloads_Hafenbahn/Sicherungsanweisung_HPA_ab_2019-12-15_01.pdf", "regel"),
  db_v03_2012: quelle("DB Netz AG: Vordruck 132.0118V03 (früherer Sicherungsplan)", "10.06.2012", "https://hvbg.hessen.de/sites/hvbg.hessen.de/files/2022-09/sicherungsmassnahmen_im_gleisbereich_anlagen_1_bis_6.pdf", "regel"),
  bp_2007_08: quelle("BahnPraxis 8/2007 (akustische Grundlagen, Maschinenwarnung)", "08/2007", `${U_BP}/BahnPraxisB-2007_08.pdf`, "regel"),
  bp_2015_01: quelle("BahnPraxis B 1/2015 (Warnsignalgeber im Tunnel)", "01/2015", `${U_BP}/BahnPraxisB-2015_01.pdf`, "regel"),
  zoellner_rn: quelle("ZÖLLNER: Beiträge und Broschüren auf railway-news.com", "2016–2024", "https://railway-news.com/suppliers/zollner-warning-systems/", "hersteller"),
  se_lynx_lows: quelle("Schweizer Electronic AG: Produktseite MINIMEL Lynx LOWS", "16.11.2026", "https://schweizer-electronic.com/de/warnanlagen/temporaere-warnanlagen/minimel-lynx-lows-manuell-ausgeloestes-funkwarnsystem", "hersteller"),
  se_aw126_l: quelle("Schweizer Electronic AG: Produktseite Warnmittel AW126-L", "16.11.2026", "https://schweizer-electronic.com/de/warnanlagen/produkte/warnmittel-aw126-l", "hersteller"),
  zoellner_rn_kabel: quelle("ZÖLLNER: Track warning systems (Autoprowa hardwired system), railway-news.com", "2016–2024", "https://railway-news.com/track-warning-systems-the-perfect-solution-to-increase-safety-on-railway-worksites", "hersteller"),
  zoellner_rn_mfw: quelle("ZÖLLNER: Mobile Radio Warning System, railway-news.com", "2016–2024", "https://railway-news.com/download/mobile-radio-warning-system-zoellner", "hersteller"),
  zoellner_mfw_broschuere: quelle(Q_Z_BROSCHUERE, "11/2024", "https://www.zoellner.de/files/public/Dokumente/Downloads_PDFs/Rail/06100156DE3_MFW_Broschuere_SCREEN.pdf", "hersteller"),
  zoellner_web: quelle(Q_Z_WEB, "16.11.2026", "https://www.zoellner.de/de/rail/loesungen/warnsysteme-am-gleis", "hersteller"),
  se_web: quelle(Q_SE_WEB, "16.11.2026", "https://schweizer-electronic.com/de/warnanlagen", "hersteller"),
  haus: quelle(Q_HAUS, "16.11.2026", null, "haus"),
});

/**
 * Une valeur sourcée. `wert: null` = non trouvée dans une source publique.
 * `vermerk` : "bis_zu" (maximum annoncé), "zirka", "ueblich" (usage, pas une
 * limite), "abgelesen" (lue à l'œil sur un diagramme), "abgeleitet" (déduite
 * d'une figure). `auch` : les autres sources, quand elles disent autre chose.
 */
const w = (wert, einheit, quelleId, stelle = null, vermerk = null, auch = null) => Object.freeze({ wert, einheit, quelle: quelleId, stelle, vermerk, ...(auch ? { auch } : {}) });
const offen = (einheit) => w(null, einheit, null);

// ─────────────────────────────────────────────────────────────────────
//  2. La pose, quelle que soit la marque
// ─────────────────────────────────────────────────────────────────────
const S_BP13 = "S. 21 bis 24";
const S_BP16 = "Abschnitte 1 und 5 des Anhangs 07";

export const AUFSTELLREGELN = Object.freeze({
  /** Le signal dépasse le bruit d'au moins 3 dB(A) à l'oreille. */
  pegelUeberStoerschallDb: w(3, "dB(A)", "bp_2013_07", S_BP13, null, [w(3, "dB(A)", "bgbau_c432"), w(3, "dB(A)", "db_vordruck_muster", "Abschnitt 2.1, Maßnahme 3")]),
  /** Orientation des Warnsignalgeber par rapport à l'axe de la voie. */
  ausrichtungGrad: w(15, "°", "bp_2013_07", S_BP13, null, [w(15, "°", "bp_2016_01", S_BP16)]),
  ausrichtungToleranzGrad: w(10, "°", "bp_2013_07", S_BP13, null, [w(10, "°", "bp_2016_01", S_BP16)]),
  /** Hauteur de pose côté champ, au-dessus de la Schienenoberkante. */
  aufstellhoeheM: w(0.8, "m", "bp_2013_07", "S. 23", "zirka"),
  aufstellhoeheToleranzM: w(0.4, "m", "bp_2013_07", "S. 23"),
  /** Distance e entre la chaîne et l'axe de la voie de travail. */
  abstandKetteFeldseiteM: w(6.5, "m", "bp_2016_01", S_BP16, "ueblich"),
  abstandKetteDrittesGleisM: w(10.5, "m", "bp_2016_01", S_BP16),
  abstandKetteMittelkernM: w(2.0, "m", "bp_2016_01", S_BP16),
  /** Écart 2a usuel ; les diagrammes officiels s'arrêtent à 30 m. */
  wsgAbstandUeblichM: w(30, "m", "bp_2013_07", S_BP13, "ueblich", [w(30, "m", "bgbau_c432"), w(30, "m", "db_faq_atws", "Frage 1")]),
  wsgAbstandDiagrammMaxM: w(30, "m", "bgbau_c432", "Diagramm 3", "abgelesen"),
  /** Le premier Warnsignalgeber se pose une demi-distance (1a) au-delà du chantier. */
  versatzUeberArbeitsbereich: w(0.5, "× 2a", "bp_2013_07", "Abbildung 5 (aus TM 2013-132)"),
  /** Par mètre d'entraxe au-delà de 4 m, l'écart se réduit d'environ 1 m. */
  abstandMinderungJeMeterGleisabstandM: w(1, "m", "bp_2013_07", "S. 24", "zirka"),
  /** Bruit d'un train dans une troisième voie, à prendre en compte. */
  stoerschallDrittesGleisDbA: w(100, "dB(A)", "bgbau_c432"),
  /** Au-delà, la chaîne côté champ ne suffit plus : Signalgeber sur la machine. */
  stoerschallSpitzeFeldketteDbA: w(97, "dB(A)", "bgbau_c432"),
  /** Un Warnsignalgeber de 106 dB(A) au plus n'est pas admis avec les machines du Störschallkataster. */
  pegelNichtBeiKatastermaschinenDbA: w(106, "dB(A)", "bp_2016_01", "Anhang 07, Abschnitt 1 (10)", null, [w(106, "dB(A)", "bgbau_c432")]),
  /** Annäherungsstrecke plus longue avec Handschalter dans une voie non fermée. */
  verlaengerungHandschalterAglM: w(150, "m", "db_vordruck_muster", "Tabelle 3.1, Fußnote 2"),
  /** Longueur d'une installation, telle que la DB l'explique aux riverains. */
  anlageLaengeBisM: w(800, "m", "db_faq_atws", "Frage 1", "bis_zu"),
});

/**
 * Bruit couvert (dB(A)) par une chaîne côté champ de la voie voisine
 * (e = 6,5 m, 15°). Les deux premières lignes sont ÉCRITES dans la source ;
 * `DIAGRAMM_30M` est lu à l'œil sur le diagramme de la TM 2013-132 (BG BAU
 * C 432, diagramme 3), arrondi vers le bas : il sert d'alerte, pas de preuve.
 */
export const ABDECKUNG = Object.freeze([
  Object.freeze({ pegelDbA: 126, abstandM: 30, eM: 6.5, stoerschallDbA: 97, quelle: "bp_2013_07", stelle: "Beispiel 2" }),
  Object.freeze({ pegelDbA: 116, abstandM: 20, eM: 6.5, stoerschallDbA: 90, quelle: "bp_2013_07", stelle: "Beispiel 1" }),
]);
export const DIAGRAMM_30M = Object.freeze({ pegelDbA: [126, 120, 116, 110, 106], stoerschallDbA: [97, 91, 87, 81, 77], eM: 6.5, quelle: "bgbau_c432", vermerk: "abgelesen" });

// ─────────────────────────────────────────────────────────────────────
//  3. Les composants admis (recopie des deux listes de la DB)
//
//  Une ligne = désignation | rôle | mention d'admission telle que la liste
//  la porte (vide quand la liste n'en donne pas). Recopié à la main le
//  16.11.2026 ; le banc compte les lignes de chaque gamme.
// ─────────────────────────────────────────────────────────────────────
const NPS16 = "DB Netz AG, I.NPS 412 12.05.2016";
const NPS15 = "DB Netz AG, I.NPS 412 21.12.2015";
const NDT23 = "DB Netz AG, I.NDT 312 24.11.2023";
const NDT23Z = "DB Netz AG, I.NDT 312 04.12.2023";
const NVZ20 = "DB Netz AG, I.NVZ 211 31.07.2020";
const IWL26 = "DB InfraGO AG, V.IWL 132 03.08.2026";
const ITL25 = "DB InfraGO AG, I.ITL 32 07.07.2025";
const EBA_Z = "EBA-Zulassung (75065/6 vom 23.12.1996)";
const EBA_S = "EBA-Zulassung (22.007-97)";
const TM30 = "DB Netz AG (TM 30/2009 Vorserienzulassung)";
const NAE02 = "DB Netz AG, NA.NAE (A) 15.02.2002";
const NVMA06 = "DB Netz AG, I.NVMA 22.02.2006";

const ZUGDETEKTOREN_Z = `F300|detektor|${NPS15}
F500-SEN Var. D mit SK150|detektor|${NPS15}
F500-SEN Var. D mit MH001|detektor|${ITL25}
F500-AB Var. D/2|zubehoer|${NPS15}`;

const LISTE_ROH = {
  se_minimel_lynx: `RSK 89|detektor|${NPS16}
RSK123|detektor|${NPS16}
RSK-R|detektor|${NPS16}
ITC Box|zubehoer|${NPS16}
HSF-L|sender|${NPS16}
HSF-L ab V.043|sender|${NDT23}
EZE-L|zentrale|${NPS16}
EZE-MWA Release 1.0.1|zentrale|${IWL26}
EZE-L ab V.044|zentrale|${NDT23}
EWK-L|warngeber|${NPS16}
EWK-L ab V.010|warngeber|${NDT23}
EWK-L-A|warngeber|${NPS16}
AW 126-L|warngeber|${NPS16}
AW 126-L-A|warngeber|${NPS16}
ASU|funktion|${NVZ20}
EZE-S|zentrale|${NVZ20}
EZE-S ab V.044|zentrale|${NDT23}
EZE-L-WK|zentrale|${NVZ20}
EZE-MWA-WK|zentrale|${IWL26}
Uplink-Modul ab V.001|zubehoer|${NDT23}`,
  se_minimel_95: `RSK 89|detektor|${NPS16}
RSK123|detektor|${NPS16}
RSK-R|detektor|${NPS16}
ZWS|zubehoer|DB Netz AG, EBA 75042/7 ARW 5/2
HS|handschalter|${EBA_S}
EKF|sender|${EBA_S}
ZE|zentrale|${EBA_S}
EZE|zentrale|${EBA_S}
ACEDL|warngeber|${NAE02}
AW21/12|warngeber|${NAE02}
DL01/12|leuchte|${NAE02}
AW 126-LT|warngeber|${NPS16}
ESP-L|versorgung|${NPS16}
ESZ-L|versorgung|${NPS16}
ESW-L|versorgung|${NPS16}
Powerakku|versorgung|${NPS16}`,
  se_maschinenwarnsystem: `AW 81|warngeber|
AW 126|warngeber|${NVMA06}
HSF|handschalter|${NVMA06}`,
  se_minimel_95_mkw: `KWA|zentrale|EBA-Zulassung (22.008-97 vom 25.07.97)
AW 21SE|warngeber|DB Netz AG, NA.NAE (A) 14.08.2002
AW 21/126|warngeber|DB Netz AG, I.NVT 2 (TM 2010-049)
DL 01|leuchte|DB Netz AG (DL01 entspricht DL01/12)
DL89|leuchte|EBA-Zulassung (22.008-97 vom 25.07.1997)
EWK|warngeber|DB Netz AG, I.NVMA 15.2.2002
EWK ERRI|warngeber|DB Netz AG, I.NVT 2 (TM 2010-134)
EWK 120|warngeber|
AW 71|warngeber|${EBA_S}
EWK-L-A|warngeber|${NPS16}
AW 126-L-A|warngeber|${NPS16}`,
  zoellner_autoprowa_kabel: `SSE2|zentrale|${EBA_Z}
SSE95|zentrale|${NPS16}
WGL 95/01E|leuchte|${EBA_Z}
WGL95/01D|leuchte|${EBA_Z}
WGH 95/0|warngeber|${EBA_Z}
ZFH|handschalter|
ZFS|sender|
ZFE|empfaenger|
NG44E|versorgung|${EBA_Z}
NG44|versorgung|${NPS16}
APW|zubehoer|${EBA_Z}
WGL95/01E-or|leuchte|
WGL-LED|leuchte|
WGH95/0 B|warngeber|
WGH95/0-GFK B|warngeber|
SSE2 Kopplung ZBC Var. D|zubehoer|
HFE|handschalter|
HFA|handschalter|
ZE2 Var. D|zubehoer|
ZE|zubehoer|
CRB I SSE|zubehoer|
CRB II|zubehoer|
${ZUGDETEKTOREN_Z}
ZRT-30 (AAA)|schnittstelle|${ITL25}
Booster Box ZBB|versorgung|
ZBB300|versorgung|
VZBB|versorgung|
WGH-A+|warngeber|
WGH-A+ GFK|warngeber|
WGH-A+30|warngeber|
WGH-A+30 GFK|warngeber|
ZPW126-31|warngeber|DB Netz AG, I.NVZ 211 28.02.2019`,
  zoellner_falkon: `SSE2|zentrale|${EBA_Z}
ZSF|zentrale|${TM30}
WG|warngeber|${TM30}`,
  zoellner_funk_unidirektional: `ZPW 110|warngeber|DB Netz AG, I.NVT 2 03.05.2010
ZPW 120|warngeber|DB Netz AG, I.NVT 2 03.05.2010
ZFH D/1|handschalter|
ZFS D/1|sender|
${ZUGDETEKTOREN_Z}`,
  zoellner_mfw: `ZRC D/2|zentrale|${NPS15}
ZPW D/2|zentrale|${NPS15}
WGL D/2|leuchte|${NPS15}
WGH D/2|warngeber|${NPS15}
ZFS D/2|sender|${NPS15}
${ZUGDETEKTOREN_Z}
ZPW-M Var. D/2|warngeber|
ZPW110 Var. D/2|warngeber|
ERRI-Splitter|zubehoer|
ZPW Var. D/2 Z-Bus|warngeber|
ZPW126-10|warngeber|DB Netz AG, I.NVZ 211 21.09.2020
ZPW126-10 ab Rev. 0|warngeber|${NDT23Z}
WGH-B24V Var. D/2 BiSound|warngeber|
ZFS-10 (AAA)|sender|
ZFS-10 ab Rev. 0|sender|${NDT23Z}
ZRC-10 (AAA)|zentrale|
ZRC-10 ab Rev. 0|zentrale|${NDT23Z}
ZPW-10 (AAA)|warngeber|
ZPW-11 (AAA)|warngeber|
ZPW-12 (AAA)|warngeber|
WGH-10 (AAA)|warngeber|`,
  zoellner_maschinenwarnung: `WGH-M|warngeber|
ST-WGH_M 126 dB(A)|zentrale|
WGL-M Warnleuchte|leuchte|
WGL-M Doppelwarnleuchte|leuchte|
Rota-LED-M Kennleuchte|leuchte|
ST-WGL-M Warnleuchte|zentrale|
ST-WGL-M Doppelwarnleuchte|zentrale|
ST-WGL-M Rota LED|zentrale|
WG-ABO|zubehoer|
ZES-M|schnittstelle|
VDC300|versorgung|`,
  zoellner_zvw: `ZRC-V D/2|zentrale|${NPS15}
ZIR 10|empfaenger|${NPS15}
ZWG 10|warngeber|${NPS15}`,
  zoellner_einzelhorn: `WGH-E|warngeber|`,
  se_nws_flex_mobil: `NWS Flex-Mobil|zentrale|DB Netz AG, I.NDE 14 01.04.2022`,
  upz_nws: `NWS UPZ|zentrale|DB InfraGO AG, I.ITL 32 18.08.2025
SKI 3000|detektor|DB InfraGO AG, I.ITL 32 18.08.2025`,
  zoellner_nws_lexos: `NWS LEXOS|zentrale|DB InfraGO AG, I.IDT 312 19.04.2024`,
};

const komponentenVon = (id, quelleId) => Object.freeze((LISTE_ROH[id] || "").split("\n").filter(Boolean).map((zeile) => {
  const [bezeichnung, rolle, freigabe] = zeile.split("|");
  return Object.freeze({ bezeichnung, rolle, freigabe: freigabe || null, quelle: quelleId });
}));

// ─────────────────────────────────────────────────────────────────────
//  4. Les profils
//
//  typ          "atws" (chaîne collective), "maschine" (installation propre à
//               une machine), "individuell" (porté par la personne),
//               "nachwarnung" (NWS), "signalabhaengig" (l'installation de la
//               ligne avertit), "einzelwarngeber"
//  verbindung   "funk", "kabel", "funk_kabel" (tête radio, suite au câble)
//  einschaltung ce qui peut déclencher : "technisch", "handschalter"
//  grenzen      les limites ; `null` = à saisir (notice du fabricant)
// ─────────────────────────────────────────────────────────────────────
export const TYPEN = Object.freeze(["atws", "maschine", "individuell", "nachwarnung", "signalabhaengig", "einzelwarngeber"]);
export const VERBINDUNGEN = Object.freeze(["funk", "kabel", "funk_kabel"]);
export const EINSCHALTUNGEN = Object.freeze(["technisch", "handschalter"]);

/** Les limites qu'un profil peut porter, avec leur unité. Toutes `null` par défaut. */
export const GRENZEN_FELDER = Object.freeze({
  warnbereichMaxM: "m", warnbereichUeblichM: "m", warngeberMaxJeZentrale: "Stück", warngeberMaxJeKette: "Stück",
  folgegeraeteJeFunkWarngeber: "Stück", warngruppenMax: "Stück", warngeberMaxJeGruppe: "Stück", teilnehmerMax: "Stück",
  einschaltstellenMax: "Stück", senderMaxJeZentrale: "Stück", detektorenMaxJeSender: "Stück", funkreichweiteM: "m",
  repeaterFaktor: "×", kabelMaxM: "m", pegelMinDbA: "dB(A)", pegelMaxDbA: "dB(A)", systemeJeFrequenzMax: "Stück",
  maschinenLaengeMinM: "m", maschinenLaengeMaxM: "m", zuschlagMannueberwachungS: "s",
});

const H_SE = "Schweizer Electronic AG";
const H_Z = "ZÖLLNER Signal GmbH";
const H_UPZ = "UPZ Sitech GmbH";
const B_LYNX = "MINIMEL Lynx (mobiles Funkwarnsystem)";
const B_M95 = "MINIMEL 95";
const B_SE_MWS = "Maschinenwarnsystem";
const B_SE_MKW = "MINIMEL 95-MKW Maschinenwarnsystem";
const B_SE_NWS = "NWS Flex-Mobil";
const B_Z_KABEL = "AUTOPROWA Kabelanlage";
const B_Z_FALKON = "FALKON";
const B_Z_UNI = "unidirektionaler Funk";
const B_Z_MFW = "bidirektionaler Funk MFW";
const B_Z_MASCHINE = "Maschinenwarnung";
const B_Z_ZVW = "Vegetationswarnung ZVW";
const B_Z_HORN = "Elektrisches Einzelhorn WGH-E";
const B_Z_NWS = "NWS LEXOS";
const B_UPZ = "NWS UPZ";
const B_AKA = "AKA L90";

const S_LYNX = "Produktseiten EZE-L, EWK-L, HSF-L, EZE-S";
const S_BP10_SE = "S. 4, Kombination der Geräte";
const S_L_MFW = "Abschnitt Zöllner bidirektionaler Funk MFW";
const S_L_KABEL = "Abschnitt Zöllner AUTOPROWA Kabelanlage";

const grenzen = (belegt = {}) => Object.freeze({ ...Object.fromEntries(Object.entries(GRENZEN_FELDER).map(([k, e]) => [k, offen(e)])), ...belegt });
const detektor = (bezeichnung, bauart, jeEin, jeAus, vMaxKmh) => Object.freeze({ bezeichnung, bauart, jeEinschaltstelle: jeEin, jeAusschaltstelle: jeAus, vMaxKmh });
const profil = (id, hersteller, baureihe, typ, verbindung, einschaltung, mehr = {}) => Object.freeze({
  id, hersteller, baureihe, typ, verbindung, einschaltung: Object.freeze(einschaltung),
  dbFreigabe: true, freigabeQuelle: "db_atws_liste", einsatz: null, aufstellabstaendeM: null, detektoren: Object.freeze([]),
  komponenten: komponentenVon(id, mehr.freigabeQuelle || "db_atws_liste"), ...mehr, grenzen: grenzen(mehr.grenzen),
});

// Zöllner : la liste de la DB porte deux capteurs. Le nombre par point de
// déclenchement est écrit pour le F300 sur la Endbox ZE (2 à l'entrée, 1 à la
// sortie) ; pour le F500, « Ein Sensor reicht » (brochure MFW). La vitesse
// maximale de détection n'est donnée par aucune source publique.
const DETEKTOREN_Z = Object.freeze([
  detektor("F300", "mechanisch", w(2, "Stück", "db_atws_liste", "ZE Endbox: 2 Zugdetektoren F300 als Einschaltstelle"), w(1, "Stück", "db_atws_liste", "ZE Endbox: ein F300 als Ausschaltstelle"), offen("km/h")),
  detektor("F500-SEN", "induktiv", w(1, "Stück", "zoellner_mfw_broschuere", "S. 10: ein Sensor reicht für eine SIL4-Zugdetektion"), w(1, "Stück", "db_atws_liste", "F500-AB: Anschluss eines F500-SEN als Ein- oder Ausschaltstelle"), offen("km/h")),
]);
const DETEKTOREN_SE = Object.freeze([
  detektor("RSK 89", "mechanisch", w(2, "Stück", "se_web", "Produktseite RSK89"), w(1, "Stück", "se_web", "Produktseite RSK89"), w(220, "km/h", "se_web", "Produktseite RSK89", "bis_zu")),
  detektor("RSK123", "induktiv", w(1, "Stück", "se_web", "Produktseite RSR123"), w(1, "Stück", "se_web", "Produktseite RSR123"), w(300, "km/h", "se_web", "Produktseite RSR123", "bis_zu")),
  detektor("RSK-R", "radar", offen("Stück"), offen("Stück"), w(240, "km/h", "se_web", "Produktseite RSK-R", "bis_zu")),
]);

const LISTE = [
  // Le profil d'aujourd'hui : aucune marque, aucune limite connue, l'écart de la maison.
  profil("generisch", null, null, "atws", "funk", ["technisch", "handschalter"], {
    dbFreigabe: null, freigabeQuelle: null, aufstellabstaendeM: w([30], "m", "haus"),
  }),

  profil("se_minimel_lynx", H_SE, B_LYNX, "atws", "funk_kabel", ["technisch", "handschalter"], {
    aufstellabstaendeM: w([15, 30], "m", "bp_2015_11", "S. 5 und 6: üblich 30 m, 15 m für ALADIN", "ueblich"),
    detektoren: DETEKTOREN_SE,
    grenzen: {
      warnbereichUeblichM: w(800, "m", "se_web", "MINIMEL Lynx ATWS, Automatische Warnbereichsumschaltung", "ueblich"),
      warngeberMaxJeZentrale: w(170, "Stück", "se_web", "Produktseiten EWK-L und EWK-L-A", "bis_zu"),
      folgegeraeteJeFunkWarngeber: w(16, "Stück", "se_web", "Produktseite EWK-L: bis zu 16 AW126-L über CAN-Kabel", "bis_zu", [w(16, "Stück", "bp_2010_11", S_BP10_SE)]),
      // 2010 : 25 EWK-L par EZE-L (× 17 = 425 appareils) ; le site dit aujourd'hui 170. Les deux sont gardés.
      warngeberMaxJeKette: w(17, "Stück", "se_web", "1 EWK-L und bis zu 16 AW126-L", "abgeleitet"),
      warngruppenMax: w(7, "Stück", "se_web", "Produktseite EZE-S: bis zu 7 Warngruppen", "bis_zu"),
      einschaltstellenMax: w(4, "Stück", "se_web", "Produktseite EZE-L: bis zu 4 Einschaltstellen", "bis_zu"),
      senderMaxJeZentrale: w(4, "Stück", "bp_2010_11", S_BP10_SE, "bis_zu"),
      funkreichweiteM: w(6200, "m", "se_web", "Produktseite EZE-L", "bis_zu"),
      repeaterFaktor: w(2, "×", "se_web", "Produktseiten EZE-L und HSF-L: Repeater verdoppelt die Reichweite"),
      pegelMinDbA: w(96, "dB(A)", "se_web", S_LYNX),
      pegelMaxDbA: w(126, "dB(A)", "se_web", S_LYNX),
      systemeJeFrequenzMax: w(5, "Stück", "se_web", "Produktseite EZE-L", "bis_zu"),
    },
    widersprueche: Object.freeze([Object.freeze({ feld: "warngeberMaxJeZentrale", werte: [w(170, "Stück", "se_web"), w(425, "Stück", "bp_2010_11", "S. 4: bis 25 EWK-L je EZE-L, je bis 16 AW126-L", "abgeleitet")] })]),
  }),

  profil("se_minimel_95", H_SE, B_M95, "atws", "kabel", ["technisch", "handschalter"], { detektoren: DETEKTOREN_SE }),

  // Le site du fabricant décrit une « Maschinenwarnkombination MWK » (machines
  // de 20 à 500 m, 126 dB(A) au plus) ; rien ne permet de dire à laquelle des
  // deux gammes de la liste elle correspond : ses valeurs ne sont pas reprises.
  profil("se_maschinenwarnsystem", H_SE, B_SE_MWS, "maschine", "funk", []),
  profil("se_minimel_95_mkw", H_SE, B_SE_MKW, "maschine", "funk", [], {
    grenzen: { pegelMaxDbA: w(126, "dB(A)", "db_atws_liste", "AW 21/126") },
  }),

  profil("zoellner_autoprowa_kabel", H_Z, B_Z_KABEL, "atws", "kabel", ["technisch", "handschalter"], {
    aufstellabstaendeM: w([15, 30], "m", "db_atws_liste", "WGH-A+: Umschaltung zwischen 15/30 m Aufstellabstand"),
    detektoren: DETEKTOREN_Z,
    // La liste nomme la Booster Box « bei längeren Baustellen », sans seuil.
    zusatzversorgung: true,
    grenzen: {
      pegelMinDbA: w(97, "dB(A)", "db_atws_liste", `${S_L_KABEL}, WGH-A+`),
      pegelMaxDbA: w(126, "dB(A)", "db_atws_liste", `${S_L_KABEL}, WGH-A+`),
    },
  }),

  profil("zoellner_falkon", H_Z, B_Z_FALKON, "atws", "funk", ["technisch", "handschalter"], {
    // L'intitulé de la liste : l'emploi se demande à Zöllner pour chaque cas.
    einsatz: "einzelfall_hersteller",
  }),

  profil("zoellner_funk_unidirektional", H_Z, B_Z_UNI, "atws", "funk", ["technisch", "handschalter"], {
    detektoren: DETEKTOREN_Z,
    grenzen: {
      funkreichweiteM: w(1000, "m", "bp_2010_11", "S. 6, Unidirektionale Funksysteme", "zirka"),
      pegelMaxDbA: w(120, "dB(A)", "db_atws_liste", "ZPW 120"),
    },
  }),

  profil("zoellner_mfw", H_Z, B_Z_MFW, "atws", "funk", ["technisch", "handschalter"], {
    aufstellabstaendeM: w([30], "m", "zoellner_mfw_broschuere", "S. 7: Entfernung zwischen den Warngebern 30 m", "ueblich"),
    detektoren: DETEKTOREN_Z,
    grenzen: {
      teilnehmerMax: w(17, "Stück", "db_atws_liste", `${S_L_MFW}, ZRC-10, ZFS-10, ZPW-10, ZPW-12`, "bis_zu"),
      warngruppenMax: w(25, "Stück", "db_atws_liste", `${S_L_MFW}, ZPW126-10`, "bis_zu"),
      warngeberMaxJeGruppe: w(6, "Stück", "db_atws_liste", `${S_L_MFW}, ZPW126-10`, "bis_zu", [w(6, "Stück", "zoellner_mfw_broschuere", "S. 13: ein Master und bis zu fünf Remote", "abgeleitet")]),
      detektorenMaxJeSender: w(4, "Stück", "zoellner_mfw_broschuere", "S. 9: ZFS verwaltet bis zu vier Zugdetektoren", "bis_zu"),
      pegelMinDbA: w(97, "dB(A)", "db_atws_liste", `${S_L_MFW}, ZPW-11, ZPW-12, WGH-10 (Autoprowa+)`),
      pegelMaxDbA: w(126, "dB(A)", "zoellner_mfw_broschuere", "S. 13, ZPW126-10 (ZPW-12: 120 dB(A))"),
      // Posé mobile (ZFS, ZRC) : l'appareil avertit après 5 s sans mouvement.
      // Règle DB (A08) : aucun supplément en Mannüberwachung automatique, + 20 s en Mannüberwachung
      // manuelle. Les 5 s de 2010 (BahnPraxis 11/2010, source fabricant) sont dépassées, gardées dans `auch`.
      zuschlagMannueberwachungS: w(20, "s", "db_foliensatz_4", "RRil 132.0118 A08: Handschalter mit manueller Mannüberwachung + 20 s, mit automatischer Mannüberwachung kein zusätzlicher Mindestsicherheitszuschlag", null, [w(5, "s", "bp_2010_11", "S. 7, Automatische Mannüberwachung (überholt)")]),
    },
    // La liste de la DB limite à 25 groupes ; la brochure dit « unbegrenzte Anzahl ».
    widersprueche: Object.freeze([Object.freeze({ feld: "warngruppenMax", werte: [w(25, "Stück", "db_atws_liste", "ZPW126-10"), w(null, "Stück", "zoellner_mfw_broschuere", "S. 13: unbegrenzte Anzahl von Warngebergruppen")] })]),
  }),

  profil("zoellner_maschinenwarnung", H_Z, B_Z_MASCHINE, "maschine", "funk", [], {
    grenzen: { pegelMaxDbA: w(126, "dB(A)", "db_atws_liste", "ST-WGH_M 126 dB(A)") },
  }),

  profil("zoellner_zvw", H_Z, B_Z_ZVW, "individuell", "funk", ["technisch", "handschalter"], {
    // Admis pour la seule Vegetationspflege à avancement rapide (BahnPraxis B 1/2016, Abschnitt 8).
    einsatz: "nur_vegetation", einsatzQuelle: "bp_2016_01", detektoren: DETEKTOREN_Z,
  }),
  profil("zoellner_einzelhorn", H_Z, B_Z_HORN, "einzelwarngeber", "kabel", []),

  profil("se_nws_flex_mobil", H_SE, B_SE_NWS, "nachwarnung", "funk", [], { freigabeQuelle: "db_nws_liste" }),
  profil("upz_nws", H_UPZ, B_UPZ, "nachwarnung", "funk", [], {
    freigabeQuelle: "db_nws_liste",
    // « ab 01.01.2026 ausschließlich ab SW-Stand 1.5 zulässig »
    softwareAb: w(1.5, "SW-Stand", "db_nws_liste", "NWS UPZ"),
  }),
  profil("zoellner_nws_lexos", H_Z, B_Z_NWS, "nachwarnung", "funk", [], {
    freigabeQuelle: "db_nws_liste",
    // « ab 01.05.2024 ausschließlich ab SW-Stand 1.6 zulässig »
    softwareAb: w(1.6, "SW-Stand", "db_nws_liste", "NWS LEXOS"),
  }),

  // Le Vordruck nomme une seule installation dépendante des signaux, et
  // seulement sur deux lignes (Mannheim–Stuttgart, Hannover–Würzburg).
  profil("asa_aka_l90", null, B_AKA, "signalabhaengig", "kabel", [], {
    dbFreigabe: null, freigabeQuelle: "db_vordruck_muster", einsatz: "nur_bestimmte_strecken",
  }),
];

/** La maison n'emploie que Zöllner et Schweizer Electronic, en Handschalter (HFE) ou en détection
 *  technique (TD) (propriétaire, 16.11.2026) : ces profils viennent en tête de liste. */
const hausProfilZuerst = (p) => ((p.hersteller === H_Z || p.hersteller === H_SE) && p.typ === "atws" && !p.einsatz
  && p.einschaltung.includes("handschalter") && p.einschaltung.includes("technisch") ? 0 : 1);
export const HAUS_PROFILE = Object.freeze(LISTE.filter((p) => hausProfilZuerst(p) === 0).map((p) => p.id));
export const PROFILE = Object.freeze(Object.fromEntries([...LISTE].sort((a, b) => hausProfilZuerst(a) - hausProfilZuerst(b)).map((p) => [p.id, p])));
export const STANDARD_PROFIL = "generisch";

/** Un profil par sa clé, ou tel quel s'il est déjà un objet (profil de la maison). */
export function profilVon(wert) {
  if (wert == null) return PROFILE[STANDARD_PROFIL];
  if (typeof wert === "string") return PROFILE[wert] || null;
  return typeof wert === "object" ? wert : null;
}

const istZahl = (x) => typeof x === "number" && Number.isFinite(x);
const zahlVon = (feld) => (feld && istZahl(feld.wert) ? feld.wert : null);
const kennung = (x) => typeof x === "string" && /^[a-z][a-z0-9_]{2,}$/.test(x);

/**
 * Un profil saisi par la maison est-il utilisable ? Chaque valeur chiffrée
 * doit être un nombre positif ET porter sa source : une clé de QUELLEN, ou
 * un objet { dokument, stand } pour une notice que la maison détient.
 * @returns {{ok:boolean, fehler:Array<{code:string, feld?:string}>}}
 */
export function profilPruefen(p) {
  const fehler = [];
  const melden = (code, feld) => fehler.push(feld ? { code, feld } : { code });
  if (!p || typeof p !== "object") return { ok: false, fehler: [{ code: "profil_kennung_fehlt" }] };
  if (!kennung(p.id)) melden("profil_kennung_fehlt");
  if (!TYPEN.includes(p.typ)) melden("profil_typ_unbekannt");
  if (!VERBINDUNGEN.includes(p.verbindung)) melden("profil_verbindung_unbekannt");
  if (!Array.isArray(p.einschaltung) || p.einschaltung.some((e) => !EINSCHALTUNGEN.includes(e))) melden("profil_einschaltung_unbekannt");
  const quelleGilt = (q) => (typeof q === "string" ? Boolean(QUELLEN[q]) : Boolean(q && typeof q === "object" && q.dokument && q.stand));
  const pruefeWert = (feld, f, mitListe = false) => {
    if (f == null) return;
    if (typeof f !== "object" || !("wert" in f)) return melden("profil_wert_ungueltig", feld);
    if (f.wert == null) return;
    const gut = mitListe ? Array.isArray(f.wert) && f.wert.length > 0 && f.wert.every((x) => istZahl(x) && x > 0) : istZahl(f.wert) && f.wert > 0;
    if (!gut) return melden("profil_wert_ungueltig", feld);
    if (!quelleGilt(f.quelle)) melden("profil_wert_ohne_quelle", feld);
  };
  for (const [k, f] of Object.entries(p.grenzen || {})) {
    if (!(k in GRENZEN_FELDER)) melden("profil_wert_ungueltig", k); else pruefeWert(k, f);
  }
  pruefeWert("aufstellabstaendeM", p.aufstellabstaendeM, true);
  (p.detektoren || []).forEach((d, i) => {
    if (!d || !d.bezeichnung) return melden("profil_wert_ungueltig", `detektoren.${i}`);
    for (const k of ["jeEinschaltstelle", "jeAusschaltstelle", "vMaxKmh"]) pruefeWert(`detektoren.${i}.${k}`, d[k]);
  });
  return { ok: fehler.length === 0, fehler };
}

/**
 * Un profil de la maison : le profil de base, et les valeurs que la maison
 * lit dans SA notice. `werte` = { feld: { wert, quelle } } ; les champs de
 * GRENZEN_FELDER vont dans `grenzen`, `aufstellabstaendeM` reste à part.
 * Le résultat passe par profilPruefen : rien d'invalide ne sort.
 */
export function hausProfil(id, basis, werte = {}) {
  const b = profilVon(basis);
  if (!b) return { fehler: [{ code: "system_profil_unbekannt" }] };
  const g = { ...b.grenzen };
  let abstaende = b.aufstellabstaendeM;
  for (const [k, v] of Object.entries(werte)) {
    const feld = Object.freeze({ wert: v && v.wert, einheit: GRENZEN_FELDER[k] || "m", quelle: v && v.quelle, stelle: (v && v.stelle) || null, vermerk: null });
    if (k === "aufstellabstaendeM") abstaende = feld; else g[k] = feld;
  }
  const p = Object.freeze({ ...b, id, basis: b.id, aufstellabstaendeM: abstaende, grenzen: Object.freeze(g) });
  const r = profilPruefen(p);
  return r.ok ? { profil: p } : { fehler: r.fehler };
}

// ─────────────────────────────────────────────────────────────────────
//  5. La liste de matériel
// ─────────────────────────────────────────────────────────────────────
const meter = (km) => Math.round(km * 1000);

/** Écart retenu : l'option, puis la feuille, puis le seul écart du profil. */
function abstandVon(blatt, p, optionen) {
  if (istZahl(optionen.abstandM)) return optionen.abstandM;
  if (blatt.warngeber && istZahl(blatt.warngeber.abstandM)) return blatt.warngeber.abstandM;
  const a = p.aufstellabstaendeM && p.aufstellabstaendeM.wert;
  return Array.isArray(a) && a.length === 1 ? a[0] : null;
}

/**
 * Nombre de Warnsignalgeber d'UNE chaîne selon la figure officielle
 * (BahnPraxis 7-8/2013, Abbildung 5) : un tous les 2a, le dernier une
 * demi-distance au-delà du chantier → ⌈L / 2a⌉ + 1. Déduit de la figure.
 */
export function warngeberNachAufstellregel(laengeM, abstandM) {
  if (!istZahl(laengeM) || laengeM < 0 || !istZahl(abstandM) || abstandM <= 0) return null;
  return Math.ceil(laengeM / abstandM - 1e-9) + 1;
}

/**
 * La liste de matériel d'UNE feuille d'avertissement.
 *
 * @param {object} blatt     une feuille de planen() (blattArt "warnsystem")
 * @param {object|string} profilWahl  profil, ou sa clé
 * @param {object} optionen
 *   warnlaengeM         longueur à couvrir par les Warngeber (défaut : ce que
 *                       la feuille a déjà compté) ;
 *   abstandM            écart entre Warngeber ;
 *   detektor            désignation du capteur choisi (profil.detektoren) ;
 *   zentraleKm          km de la centrale (défaut : le cas le plus long, la
 *                       centrale au bout opposé de la zone) ;
 *   ausschaltstellen    nombre de points de sortie automatiques (défaut 0 :
 *                       la Warnung se reprend à la centrale).
 * @returns {object | {fehler:string}}  les nombres, et `hinweise` (codes)
 */
export function stueckliste(blatt, profilWahl, optionen = {}) {
  const p = profilVon(profilWahl);
  if (!p) return { fehler: "system_profil_unbekannt" };
  if (!blatt || blatt.blattArt !== "warnsystem") return { fehler: "system_kein_warnsystem_blatt" };
  const hinweise = [];
  // Le profil sans marque n'a aucune limite : systemPruefen le dit UNE fois,
  // au lieu d'une alerte par limite inconnue.
  const melden = (code, mehr = {}) => { if (code !== "systemgrenze_nicht_belegt" || p.hersteller) hinweise.push({ code, ...mehr }); };
  const g = p.grenzen;

  // ── Warngeber ──
  const abstand = abstandVon(blatt, p, optionen);
  if (!istZahl(abstand) || abstand <= 0) return { fehler: "system_abstand_fehlt" };
  let wg;
  if (istZahl(optionen.warnlaengeM)) {
    const r = warngeberAnzahl(optionen.warnlaengeM, abstand);
    if (r.fehler) return { fehler: "system_warnlaenge_fehlt" };
    wg = { ...r, laengeM: optionen.warnlaengeM };
  } else if (blatt.warngeber && istZahl(blatt.warngeber.gesamt)) {
    wg = { gesamt: blatt.warngeber.gesamt, jeRichtung: blatt.warngeber.jeRichtung, abstandM: abstand, laengeM: null };
  } else return { fehler: "system_warnlaenge_fehlt" };
  wg.nachAufstellregel = wg.laengeM != null ? warngeberNachAufstellregel(wg.laengeM, abstand) : null;
  if (wg.nachAufstellregel != null && wg.nachAufstellregel > wg.gesamt) melden("warngeber_aufstellregel_mehr", { gesamt: wg.gesamt, nachAufstellregel: wg.nachAufstellregel });
  // Tête radio et suite au câble (MINIMEL Lynx : 1 EWK-L, jusqu'à 16 AW126-L).
  const folge = zahlVon(g.folgegeraeteJeFunkWarngeber);
  if (p.verbindung === "funk_kabel" && folge != null && optionen.kette === "kabel") {
    wg.funk = Math.ceil(wg.gesamt / (folge + 1));
    wg.kabel = wg.gesamt - wg.funk;
  } else {
    wg.funk = p.verbindung === "kabel" ? 0 : wg.gesamt;
    wg.kabel = p.verbindung === "kabel" ? wg.gesamt : 0;
  }

  // ── Points de déclenchement : un par côté, au Beginn der Annäherungsstrecke ──
  const technisch = blatt.einschaltArt === "technisch";
  const det = technisch ? (p.detektoren.find((d) => d.bezeichnung === optionen.detektor) || (p.detektoren.length === 1 ? p.detektoren[0] : null)) : null;
  if (technisch && !det) melden("detektor_waehlen");
  const jeEin = det ? zahlVon(det.jeEinschaltstelle) : null;
  if (technisch && det && jeEin == null) melden("systemgrenze_nicht_belegt", { feld: "detektoren.jeEinschaltstelle" });
  const zentraleKm = kmZahl(optionen.zentraleKm);
  const einschaltstellen = ["links", "rechts"].map((seite) => {
    const s = blatt[seite] || {};
    // Sans km de centrale : le cas le plus long, la centrale à l'autre bout de la zone.
    const entfernungM = zentraleKm != null && istZahl(s.beginnKm) ? Math.abs(meter(s.beginnKm) - meter(zentraleKm))
      : istZahl(s.annaeherungsstreckeM) && istZahl(blatt.ausdehnungM) ? s.annaeherungsstreckeM + blatt.ausdehnungM : null;
    return {
      seite, gleis: s.gleis ?? null, km: s.beginnKm ?? null, art: blatt.einschaltArt, entfernungZurZentraleM: entfernungM, ...(zentraleKm == null && entfernungM != null ? { entfernungHoechstens: true } : {}),
      detektoren: technisch ? jeEin : 0, handschalter: technisch ? 0 : 1,
    };
  });
  // Les itinéraires par aiguilles (weichen.js, einschaltstellenVon) : un point de plus chacun.
  for (const z of Array.isArray(optionen.zusatzEinschaltstellen) ? optionen.zusatzEinschaltstellen : []) {
    const km = istZahl(z.km) ? z.km : istZahl(z.beginnKm) ? z.beginnKm : null;
    einschaltstellen.push({
      seite: ["links", "rechts"].includes(z.seite) ? z.seite : "links", gleis: z.name ?? null, fahrweg: z.fahrweg ?? null, km, art: blatt.einschaltArt,
      entfernungZurZentraleM: zentraleKm != null && km != null ? Math.abs(meter(km) - meter(zentraleKm)) : null,
      detektoren: technisch ? jeEin : 0, handschalter: technisch ? 0 : 1,
    });
  }
  const anzahlAus = istZahl(optionen.ausschaltstellen) ? optionen.ausschaltstellen : 0;
  const jeAus = det ? zahlVon(det.jeAusschaltstelle) : null;
  const detektoren = !technisch ? 0 : jeEin == null || (anzahlAus > 0 && jeAus == null) ? null : einschaltstellen.length * jeEin + anzahlAus * jeAus;

  // ── Radio : émetteurs, portée, relais ──
  const mitFunk = p.verbindung !== "kabel";
  let repeater = mitFunk ? 0 : null;
  if (mitFunk) {
    const reichweite = zahlVon(g.funkreichweiteM);
    const faktor = zahlVon(g.repeaterFaktor);
    if (reichweite == null) melden("systemgrenze_nicht_belegt", { feld: "funkreichweiteM" });
    else for (const e of einschaltstellen) {
      if (e.entfernungZurZentraleM == null || e.entfernungZurZentraleM <= reichweite) continue;
      if (faktor != null && e.entfernungZurZentraleM <= reichweite * faktor) { repeater += 1; melden("repeater_noetig", { seite: e.seite, entfernungM: e.entfernungZurZentraleM, reichweiteM: reichweite }); } else melden("funkreichweite_ueberschritten", { seite: e.seite, entfernungM: e.entfernungZurZentraleM, reichweiteM: reichweite });
    }
  }

  // ── Câble : des longueurs GÉOMÉTRIQUES, sans réserve (aucune source n'en fixe) ──
  let kabel = null;
  if (p.verbindung === "kabel" || wg.kabel > 0) {
    const ketteM = Math.max(0, (p.verbindung === "kabel" ? wg.gesamt - 1 : wg.kabel)) * abstand;
    const strecken = p.verbindung === "kabel" ? einschaltstellen.map((e) => e.entfernungZurZentraleM) : [];
    const annaeherungM = strecken.some((x) => x == null) ? null : strecken.reduce((a, b) => a + b, 0);
    kabel = { ketteM, annaeherungM, gesamtM: annaeherungM == null ? null : ketteM + annaeherungM, ohneReserve: true };
    const max = zahlVon(g.kabelMaxM);
    if (p.verbindung === "kabel" && max == null) melden("systemgrenze_nicht_belegt", { feld: "kabelMaxM" });
    else if (max != null && kabel.gesamtM != null && kabel.gesamtM > max) melden("kabel_ueber_systemgrenze", { kabelM: kabel.gesamtM, maxM: max });
    if (p.zusatzversorgung) melden("zusatzversorgung_pruefen");
  }

  return {
    profil: p.id, zentralen: 1, warngeber: wg, einschaltstellen,
    ausschaltstellen: { anzahl: anzahlAus, detektoren: technisch && jeAus != null ? anzahlAus * jeAus : anzahlAus > 0 ? null : 0 },
    detektor: det ? det.bezeichnung : null, detektoren,
    // Détection technique par radio : un émetteur par point. Le Handschalter radio est lui-même l'émetteur.
    sender: mitFunk && technisch ? einschaltstellen.length + anzahlAus : 0,
    handschalter: technisch ? 0 : einschaltstellen.length,
    repeater, kabel, hinweise,
  };
}

// ─────────────────────────────────────────────────────────────────────
//  6. La feuille contre les limites du système
// ─────────────────────────────────────────────────────────────────────

/** Bruit couvert à 30 m d'écart par un niveau donné (diagramme, e = 6,5 m). */
function abdeckung30(pegelDbA) {
  const i = DIAGRAMM_30M.pegelDbA.findIndex((x) => x <= pegelDbA + 1e-9);
  return i < 0 ? null : DIAGRAMM_30M.stoerschallDbA[i];
}

/**
 * Les alertes d'une feuille pour un profil : le système sait-il couvrir la
 * zone, l'Annäherungsstrecke, le bruit ? Rien n'est corrigé : des codes.
 *
 * `optionen` : celles de stueckliste(), plus
 *   vKmh              vitesse de la voie avertie (limite du capteur) ;
 *   stoerschallDbA    bruit le plus fort annoncé à l'Abschnitt 1 ;
 *   pegelDbA          niveau maximal des Warngeber posés ;
 *   katastermaschine  une machine du Störschallkataster travaille ;
 *   zweiBetriebsgleise  deux voies en service entre la chaîne et le chantier ;
 *   nichtGesperrt     `false` quand la voie de travail avertie est fermée ;
 *   regelhinweise     ajoute les rappels de règle purement informatifs.
 * @returns {Array<{code:string}>}
 */
export function systemPruefen(blatt, profilWahl, optionen = {}) {
  const p = profilVon(profilWahl);
  if (!p) return [{ code: "system_profil_unbekannt" }];
  if (!blatt || blatt.blattArt !== "warnsystem") return [];
  const aus = [];
  const melden = (code, mehr = {}) => { if (code !== "systemgrenze_nicht_belegt" || p.hersteller) aus.push({ code, ...mehr }); };
  const g = p.grenzen;

  // ── Le système convient-il à la mesure ? ──
  if (!p.hersteller && p.typ === "atws") melden("system_ohne_grenzen_geprueft");
  if (p.dbFreigabe === false) melden("system_nicht_in_db_freigabeliste");
  if (p.typ !== "atws") melden("system_nicht_als_feldanlage", { typ: p.typ });
  if (p.einsatz === "einzelfall_hersteller") melden("system_einzelfall_erlaubnis");
  else if (p.einsatz) melden("system_einsatz_eingeschraenkt", { einsatz: p.einsatz });
  if (p.typ === "atws" && blatt.einschaltArt && !p.einschaltung.includes(blatt.einschaltArt)) melden("system_nicht_fuer_einschaltung", { einschaltung: blatt.einschaltArt });
  for (const x of p.widersprueche || []) melden("profil_widerspruch_quellen", { feld: x.feld });

  // ── Ce que le formulaire et les règles disent du Handschalter ──
  if (blatt.einschaltArt === "handschalter") {
    // RRil 132.0118A08 (4), cité par le Foliensatz du 08.04.2026 : avec une
    // Handeinschaltung la BzS peut renoncer à la planification. Une information,
    // montrée seulement sur demande.
    if (optionen.regelhinweise) melden("atws_planung_handeinschaltung");
    if (blatt.schutzgleisArt === "agl" && optionen.nichtGesperrt !== false) melden("handschalter_agl_150m_pruefen", { verlaengerungM: AUFSTELLREGELN.verlaengerungHandschalterAglM.wert });
    const mann = zahlVon(g.zuschlagMannueberwachungS);
    if (mann != null) melden("mannueberwachung_zuschlag_pruefen", { zuschlagS: mann });
  }

  // ── Longueur de la zone ──
  const laenge = istZahl(optionen.warnlaengeM) ? optionen.warnlaengeM : blatt.ausdehnungM;
  const maxM = zahlVon(g.warnbereichMaxM);
  const ueblichM = zahlVon(g.warnbereichUeblichM);
  if (istZahl(laenge)) {
    if (maxM != null && laenge > maxM) melden("warnbereich_ueber_systemgrenze", { laengeM: laenge, maxM });
    else if (ueblichM != null && laenge > ueblichM) melden("warnbereich_ueber_ueblicher_laenge", { laengeM: laenge, ueblichM });
    else if (maxM == null && ueblichM == null && p.typ === "atws") melden("systemgrenze_nicht_belegt", { feld: "warnbereichMaxM" });
  }

  // ── Écart et nombre de Warngeber, points de déclenchement, radio, câble ──
  const liste = stueckliste(blatt, p, optionen);
  if (liste.fehler) melden(liste.fehler);
  else {
    aus.push(...liste.hinweise);
    const abstand = liste.warngeber.abstandM;
    // Un écart « usuel » n'interdit rien ; une position de réglage de
    // l'appareil (15 ou 30 m sur le WGH-A+), si.
    const fest = p.aufstellabstaendeM && p.aufstellabstaendeM.vermerk !== "ueblich" && p.hersteller;
    const erlaubt = fest ? p.aufstellabstaendeM.wert : null;
    if (abstand > AUFSTELLREGELN.wsgAbstandDiagrammMaxM.wert) melden("warngeber_abstand_ueber_30", { abstandM: abstand });
    else if (Array.isArray(erlaubt) && !erlaubt.includes(abstand)) melden("warngeber_abstand_nicht_im_profil", { abstandM: abstand, abstaendeM: erlaubt });
    const n = liste.warngeber.gesamt;
    const maxWg = [zahlVon(g.warngeberMaxJeZentrale), zahlVon(g.teilnehmerMax)].filter((x) => x != null);
    if (maxWg.length && n > Math.min(...maxWg)) melden("warngeber_ueber_systemgrenze", { anzahl: n, max: Math.min(...maxWg) });
    else if (!maxWg.length && p.typ === "atws") melden("systemgrenze_nicht_belegt", { feld: "warngeberMaxJeZentrale" });
    const stellen = liste.einschaltstellen.length + liste.ausschaltstellen.anzahl;
    const maxStellen = zahlVon(g.einschaltstellenMax);
    if (maxStellen != null && liste.einschaltstellen.length > maxStellen) melden("einschaltstellen_ueber_systemgrenze", { anzahl: stellen, max: maxStellen });
    // ── Vitesse que le capteur sait détecter ──
    const d = p.detektoren.find((x) => x.bezeichnung === liste.detektor);
    const vMax = d ? zahlVon(d.vMaxKmh) : null;
    if (d && istZahl(optionen.vKmh)) {
      if (vMax == null) melden("systemgrenze_nicht_belegt", { feld: "detektoren.vMaxKmh" });
      else if (optionen.vKmh > vMax) melden("detektor_geschwindigkeit_ueberschritten", { vKmh: optionen.vKmh, vMaxKmh: vMax, detektor: d.bezeichnung });
    }
    // ── Le bruit ──
    const pegel = istZahl(optionen.pegelDbA) ? optionen.pegelDbA : zahlVon(g.pegelMaxDbA);
    if (optionen.katastermaschine && pegel != null && pegel <= AUFSTELLREGELN.pegelNichtBeiKatastermaschinenDbA.wert) melden("pegel_106_nicht_bei_katastermaschinen", { pegelDbA: pegel });
    if (istZahl(optionen.stoerschallDbA)) {
      const s = optionen.stoerschallDbA;
      if (s > AUFSTELLREGELN.stoerschallSpitzeFeldketteDbA.wert) melden("stoerschall_spitze_maschinenwarngeber", { stoerschallDbA: s });
      if (pegel == null) melden("systemgrenze_nicht_belegt", { feld: "pegelMaxDbA" });
      else if (optionen.zweiBetriebsgleise) melden("stoerschall_diagramm_lesen", { stoerschallDbA: s });
      else {
        const deckt = abdeckung30(pegel);
        // À 30 m la valeur tranche ; plus serré, la chaîne couvre davantage :
        // seul le diagramme dit de combien.
        if (deckt == null || s > deckt) melden(abstand >= 30 ? "stoerschall_ueber_abdeckung" : "stoerschall_diagramm_lesen", { stoerschallDbA: s, abdeckungDbA: deckt, abstandM: abstand });
      }
    }
  }
  return aus;
}

/** La liste et les alertes d'une feuille, en un appel (pour logic.js). */
export function systemPlanung(blatt, profilWahl, optionen = {}) {
  const liste = stueckliste(blatt, profilWahl, optionen);
  return { stueckliste: liste.fehler ? null : liste, hinweise: systemPruefen(blatt, profilWahl, optionen) };
}

// ─────────────────────────────────────────────────────────────────────
//  7. L'extinction de chaînes (Sicherungsplan 2.12, Abschnitt 3 : 3.6)
//
//  Le Vordruck (Muster du 16.01.2023) donne quatre réponses à 2.12 :
//  « nicht zutreffend », « gemäß beigefügter vertraglicher Regelung… »,
//  « gemäß Bauablaufplan bei den ATWS-Ketten in deren Bereich nicht
//  gearbeitet wird », « gemäß folgender Festlegung durch die BzS ». Le
//  SiPla-Workflow écrit aussi « entfällt ». 3.6 demande alors comment les
//  limites des Warnbereiche sont marquées, et l'Anlage 3 (Einweisung der
//  ausführenden Unternehmen in die Abschaltung von ATWS-Ketten) est due.
// ─────────────────────────────────────────────────────────────────────
const KEINE_AUSSCHALTUNG = /^(entf(ä|ae)llt|nicht zutreffend|keine?|nein|-+|—|\/)\.?$/i;

/** Ce que 2.12 ordonne : "keine", "vertrag", "bauablaufplan", "festlegung_bzs", ou null (rien d'écrit). */
export function ausschaltungArt(text) {
  const t = String(text ?? "").replace(/\s+/g, " ").trim();
  if (!t) return null;
  if (KEINE_AUSSCHALTUNG.test(t)) return "keine";
  if (/vertraglich/i.test(t)) return "vertrag";
  if (/bauablaufplan/i.test(t)) return "bauablaufplan";
  return "festlegung_bzs";
}

/**
 * @param {object} modell  rendu par siplaModell() : lit `texte["2.12"]`
 * @param {object} optionen  `mitWarnsystem` : une feuille d'avertissement sort ;
 *                           `kennzeichnung` : le texte du planificateur pour 3.6
 * @returns {{art:string|null, text:string|null, abschnitt36:string|null, anlage3:boolean, hinweise:Array}}
 *   abschnitt36 : « entfällt » quand rien ne s'éteint ; sinon le texte saisi,
 *   ou `null` tant que le planificateur n'a rien écrit (aucune phrase inventée).
 */
export function kettenAusschaltung(modell, optionen = {}) {
  const text = (modell && modell.texte && modell.texte["2.12"]) ?? null;
  const art = ausschaltungArt(text);
  const hinweise = [];
  if (art == null) {
    if (optionen.mitWarnsystem) hinweise.push({ code: "ausschaltung_2_12_fehlt" });
    return { art, text: null, abschnitt36: optionen.mitWarnsystem ? null : A3_ENTFAELLT, anlage3: false, hinweise };
  }
  if (art === "keine") return { art, text, abschnitt36: A3_ENTFAELLT, anlage3: false, hinweise };
  if (optionen.mitWarnsystem === false) hinweise.push({ code: "ausschaltung_ohne_warnsystem", abschnitt: "2.12", text });
  hinweise.push({ code: "ketten_ausschaltung_vorgesehen", abschnitt: "2.12", art, text });
  const eigen = typeof optionen.kennzeichnung === "string" && optionen.kennzeichnung.trim() ? optionen.kennzeichnung.trim() : null;
  if (!eigen) hinweise.push({ code: "warnbereichsgrenzen_kennzeichnung_fehlt", abschnitt: "3.6" });
  return { art, text, abschnitt36: eigen, anlage3: true, hinweise };
}

/**
 * La zone d'une feuille, coupée en chaînes (Warnbereiche) de longueur donnée.
 * La longueur ne se devine pas : elle vient du planificateur ou du profil.
 * @returns {{ketten:Array<{nr:number, kmVon:number, kmBis:number, laengeM:number}>} | {fehler:string}}
 */
export function kettenTeilen(blatt, kettenLaengeM) {
  if (!blatt || !istZahl(blatt.kmKlein) || !istZahl(blatt.kmGross)) return { fehler: "km_fehlt" };
  if (!istZahl(kettenLaengeM) || kettenLaengeM <= 0) return { fehler: "system_kettenlaenge_fehlt" };
  const anfang = meter(blatt.kmKlein);
  const ende = meter(blatt.kmGross);
  const ketten = [];
  for (let von = anfang, nr = 1; von < ende || nr === 1; von += kettenLaengeM, nr += 1) {
    const bis = Math.min(von + kettenLaengeM, ende);
    ketten.push({ nr, kmVon: von / 1000, kmBis: bis / 1000, laengeM: bis - von });
  }
  return { ketten };
}

/**
 * Quelles chaînes doivent rester allumées pour un chantier donné ? Celles
 * qui touchent le chantier, élargi d'une demi-distance de Warngeber de
 * chaque côté (le signal se pose 1a au-delà du chantier, Abbildung 5).
 * `aus` = les numéros que l'on veut éteindre : tout numéro nécessaire qui
 * s'y trouve sort en alerte.
 */
export function aktiveKetten(ketten, arbeitsbereich, optionen = {}) {
  const a = kmZahl(arbeitsbereich && arbeitsbereich.kmVon);
  const b = kmZahl(arbeitsbereich && arbeitsbereich.kmBis);
  if (a == null || b == null) return { fehler: "km_fehlt" };
  const halb = (istZahl(optionen.abstandM) ? optionen.abstandM : AUFSTELLREGELN.wsgAbstandUeblichM.wert) / 2;
  const von = meter(Math.min(a, b)) - halb;
  const bis = meter(Math.max(a, b)) + halb;
  const noetig = (ketten || []).filter((k) => meter(k.kmVon) < bis && meter(k.kmBis) > von).map((k) => k.nr);
  const aus = Array.isArray(optionen.aus) ? optionen.aus : [];
  const hinweise = aus.filter((nr) => noetig.includes(nr)).map((nr) => ({ code: "kette_im_arbeitsbereich_aus", kette: nr }));
  return { ein: noetig, aus: (ketten || []).map((k) => k.nr).filter((nr) => !noetig.includes(nr)), hinweise };
}

/**
 * Règles chiffrées de la RRil 132.0118 A08, citées par le Foliensatz DB du 16.01.2023.
 * Posées comme valeurs sourcées ; `systemPruefen` ne les contrôle pas encore toutes.
 */
const S_A08_8 = "A08 Abschnitt 1 (8), Einsatzlängen";
const S_A08_V17 = "A08, vereinfachte ATWS-Planung (Vordruck V17)";
export const A08_REGELN = Object.freeze({
  ketteLaengeMaxM: w(800, "m", "db_foliensatz_4", S_A08_8),
  /** Toléré pour la première et/ou la dernière chaîne. */
  ketteLaengeErsteLetzteMaxM: w(830, "m", "db_foliensatz_4", S_A08_8),
  /** Quand la Warnung se reprend à la main (aucune Ausschaltstelle). */
  ketteLaengeManuelleRuecknahmeMaxM: w(400, "m", "db_foliensatz_4", S_A08_8),
  vereinfachtArbeitsstelleMaxM: w(400, "m", "db_foliensatz_4", S_A08_V17),
  vereinfachtArbeitszeitMaxH: w(16, "h", "db_foliensatz_4", S_A08_V17),
  vereinfachtEinschaltstellenMax: w(2, "Stück", "db_foliensatz_4", S_A08_V17),
  mindestsicherheitszuschlagS: w(20, "s", "db_foliensatz_4", "A08, Mindestsicherheitszuschlag ATWS"),
  mindestsicherheitszuschlagFunkBidirektionalS: w(15, "s", "db_foliensatz_4", "A08, mit Zustimmung der BzS"),
  mindestsicherheitszuschlagKabelS: w(10, "s", "db_foliensatz_4", "A08, mit Zustimmung der BzS"),
  zuschlagMannueberwachungManuellS: w(20, "s", "db_foliensatz_4", "A08, Handschalter mit manueller Mannüberwachung"),
  zuschlagMannueberwachungAutomatischS: w(0, "s", "db_foliensatz_4", "A08, Handschalter mit automatischer Mannüberwachung"),
  verlaengerungHandschalterAglM: w(150, "m", "db_foliensatz_4", "A08 Abschnitt 1 (13)", null, [w(150, "m", "dguv_i_201_021", "S. 100: halbe Länge der größten Fließbandmaschine")]),
  wsgAbstandAladinM: w(15, "m", "bp_2015_11", "ALADIN / Autoprowa+: Aufstellabstand 15 m"),
});

/**
 * Valeurs fabricant trouvées le 16.11.2026 (Zöllner et Schweizer, les deux seuls fabricants de
 * la liste DB), par profil. Hors de `grenzen` pour ne changer aucun contrôle existant ; ce qui
 * reste introuvable reste `null`.
 */
export const HERSTELLERWERTE = Object.freeze({
  se_minimel_lynx: Object.freeze({
    funkWarnmittelMaxJeZentrale: w(10, "Stück", "se_lynx_lows", "maximal 10 funkbasierte Warnmittel EWK-L je Zentrale EZE-L", "bis_zu"),
    baustellenlaengeJeKetteM: w(450, "m", "se_lynx_lows", "EWK-L mit 16 AW126-L: maximale Baustellenlänge von 450 m", "bis_zu"),
    pegelStufenAw126LDbA: w([108, 114, 120, 126], "dB(A)", "se_aw126_l", "Produktseite AW126-L"),
    handtasterKabelMaxM: w(50, "m", "bp_2010_11", "S. 5: AW126-LT, Handtaster mit Kabel bis zu 50 m", "bis_zu"),
    kabelMaxM: offen("m"),
  }),
  zoellner_autoprowa_kabel: Object.freeze({
    baustellenlaengeMinM: w(50, "m", "zoellner_rn_kabel", "work sites from 50m to 1050m"),
    baustellenlaengeMaxM: w(1050, "m", "zoellner_rn_kabel", "work sites from 50m to 1050m (Beitrag zum Einsatz in Frankreich; die DB-Regel begrenzt die Kette auf 800/830 m)", "bis_zu"),
    geraeteMaxJeZentrale: offen("Stück"),
    kabelMaxM: offen("m"),
  }),
  zoellner_mfw: Object.freeze({
    detektorInduktivVMaxKmh: w(300, "km/h", "zoellner_rn_mfw", "sensors trigger approaching trains with a maximum train speed of 300 km/h", "bis_zu"),
    funkreichweiteM: offen("m"),
  }),
});

/** Tous les codes d'alerte que ce fichier peut rendre (le banc et hinweisText.js s'y mesurent). */
export const SYSTEM_CODES = Object.freeze([
  "system_profil_unbekannt", "system_kein_warnsystem_blatt", "system_abstand_fehlt", "system_warnlaenge_fehlt", "system_kettenlaenge_fehlt",
  "system_ohne_grenzen_geprueft", "system_nicht_in_db_freigabeliste", "system_nicht_als_feldanlage", "system_einzelfall_erlaubnis", "system_einsatz_eingeschraenkt",
  "system_nicht_fuer_einschaltung", "profil_widerspruch_quellen", "atws_planung_handeinschaltung", "handschalter_agl_150m_pruefen",
  "mannueberwachung_zuschlag_pruefen", "warnbereich_ueber_systemgrenze", "warnbereich_ueber_ueblicher_laenge", "systemgrenze_nicht_belegt",
  "warngeber_aufstellregel_mehr", "warngeber_abstand_ueber_30", "warngeber_abstand_nicht_im_profil", "warngeber_ueber_systemgrenze",
  "einschaltstellen_ueber_systemgrenze", "detektor_waehlen", "detektor_geschwindigkeit_ueberschritten", "repeater_noetig",
  "funkreichweite_ueberschritten", "kabel_ueber_systemgrenze", "zusatzversorgung_pruefen", "pegel_106_nicht_bei_katastermaschinen",
  "stoerschall_spitze_maschinenwarngeber", "stoerschall_ueber_abdeckung", "stoerschall_diagramm_lesen", "ausschaltung_2_12_fehlt",
  "ausschaltung_ohne_warnsystem", "ketten_ausschaltung_vorgesehen", "warnbereichsgrenzen_kennzeichnung_fehlt", "kette_im_arbeitsbereich_aus",
  "profil_kennung_fehlt", "profil_typ_unbekannt", "profil_verbindung_unbekannt", "profil_einschaltung_unbekannt", "profil_wert_ungueltig",
  "profil_wert_ohne_quelle",
]);
