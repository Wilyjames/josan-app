// ============================================================
//  PLANSPIEL · LAGE IM PLANSPIEL — les neuf parties du concept (lot L1 P-V2-LAGE, carte 1221) et l'endroit où le Chef les
//  fait dans la section « Lage » du Planspiel. PUR : du texte, aucune lecture. Les mots sont ceux de l'écran monté.
//  `reiter` : l'onglet de la section ; `schalter` : la clé de l'écran V2 monté (son état décide ce que l'écran montre).
// ============================================================
export const REITER = Object.freeze([
  { key: "lage", text: "Lage" },
  { key: "regelkreis", text: "Mein Regelkreis" },
  { key: "ablaeufe", text: "Abläufe je Dossier" },
]);

export const TEILE = Object.freeze([
  { par: "1.1", was: "Die fünf Fragen des Tages", wo: "„Lage“ › unter dem Satz „noch zu klären“", reiter: "lage", schalter: ["concept:v2_fuenf_fragen_1220"] },
  { par: "2.1", was: "Abläufe je Dossier (derselbe Tag, mehrere Fragen)", wo: "„Abläufe je Dossier“", reiter: "ablaeufe", schalter: ["concept:v2_ablaeufe_dossier_1220", "concept:v2_echte_daten_1217"] },
  { par: "2.2", was: "Offene Schichten, überfällige Antworten, Stornos (drei Gesten)", wo: "„Lage“ › Knöpfe „Offene Schichten“ und „Überfällig“", reiter: "lage", schalter: ["fix:v2_lage_drei_gesten_1220"] },
  { par: "5.2", was: "Warum? zu einer Entscheidung", wo: "„Lage“ › Einsatz wählen › „Ausgewählte Entscheidung“ › „Warum?“", reiter: "lage", schalter: ["concept:v2_ecran_lage_voll_1218"] },
  { par: "6.5", was: "Fälligkeit mit Datum und Reihenfolge", wo: "„Lage“ › „Überfällig“ ; „Mein Regelkreis“ › Reihenfolge", reiter: "regelkreis", schalter: ["fix:v2_rot_datum_1220", "concept:v2_ordnung_regel_1220"] },
  { par: "7.4", was: "Antwort ohne falsch günstiges Bild", wo: "„Lage“ › „Varianten öffnen“", reiter: "lage", schalter: ["concept:v2_antwort_ecran_1220", "concept:v2_ecran_dossier_1217"] },
  { par: "10.2", was: "Leitstand der Direktion: Umfang je Baustelle, Festgestellt · Prognose · Simulation", wo: "„Lage“ › Kopf (Umfang, drei Ansichten)", reiter: "lage", schalter: ["concept:v2_ecran_lage_voll_1218", "concept:v2_sicht_kanal_1220"] },
  { par: "16.2", was: "Entscheidung, Einsatz, Nachweis: Felder des Bedarfs und Rückkehr", wo: "„Lage“ › „Kennzahlen“ und „Experte“", reiter: "lage", schalter: ["concept:v2_vertrag_felder_1220", "concept:v2_rueckkehr_ecran_1220"] },
  { par: "19.1", was: "Basis der Kennzahlen (abgeleitet)", wo: "„Lage“ › „Kennzahlen“ › Basis", reiter: "lage", schalter: ["concept:v2_basis_auftrag_1220"] },
]);
