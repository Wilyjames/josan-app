// C2-VSK (I150k) · LOT A — §1.1, §1.2, §1.4, §2.3, §4.2 sur VRAIES données (état réaliste et INVENTÉ, _echtWelt.js).
// Monde : KW 51/2026, Kästen Nord/Süd/Ost/West (SIPO = 100, SAKRA = 150). Le 16.12. seul MA-04 (SIPO, planifié sur Ost)
// est disponible : le poste SAKRA ouvert d'Ost (6–14 Uhr) ne peut être pourvu → une équipe à 1 poste sur 2, empêchée.
// MA-01 est planifié deux fois la nuit du 14.12. (Nord et Süd). Aucun motif d'absence, aucune paie, aucune ville.
import { echtStand } from "../../modules/v2/anschluss/__tests__/_echtWelt.js";

export const HEUTE = "2026-12-15";
/** Le stand réel du lot A (frais à chaque appel). */
export function weltA() {
  const s = echtStand();
  for (const id of ["e01", "e02", "e03", "e05", "e06"]) s.verf[id]["2026-12-16"] = "nein";
  return s;
}
/** Source manquante : rien déposé ; ou le Wochenplan seul (ni Stammdaten, ni Verfügbarkeit, ni Qualifikationen) — `teil` :
 *  le plan, lui, est lu ; on vérifie alors que les sources absentes sont dites « nicht gelesen » et qu'aucune équipe n'est inventée. */
const nurPlan = () => { const s = weltA(); return { weeks: s.weeks, week: s.week }; };
const LEER_LAGE = [/Quellen: 15 nicht gelesen/];
const LEER_ECHT = [/Noch kein Wochenplan geöffnet: die Daten sind nicht gelesen\./];

export const FAELLE = [
  {
    id: "§1.1", titel: "Ce que Josan doit pouvoir décider (premier écran : assurer, tenir ensemble, premier obstacle)",
    echt: [{ stand: weltA, schirme: ["lageVoll", "vergleich"], muss: [
      /Umfang: alle Baustellen alle Baustellen Baustelle Nord Baustelle Ost Baustelle Süd Baustelle West/,   // 1 · que devons-nous assurer
      // 27865921481 (V2 R2 R-6, FAUX-VERTS F2, sous concept:v2_echte_daten_1217) : le maillon 2 compte les postes du PLAN (posten[].fest),
      // plus les verdicts (fehlend) — l'ancien « Posten offen: 1 · Teams vollständig: 4 von 5 » était le faux vert.
      /2 · Geplant nicht gemessen Posten offen: 3 · Teams vollständig: 2 von 5 3 · Bestätigt/,              // 2 · tenir ensemble
      // e8321f49d3d (concept:v2_ohne_id_null_1219) et 6155fb07649 (concept:v2_lage_komplett_1219) : plus de Kennung (v2·400e) à l'écran
      /Ausgewählte Entscheidung nicht möglich Baustelle Ost Zeit Mi 16\.12\., 6–14 Uhr Offene Rolle 1 × 150/,   // 3 · premier obstacle + heure
      /Team nicht vollständig: 1 × 150 fehlt\. Ohne diese Funktion kann das ganze Team nicht arbeiten \(16 Std\. betroffen\)/,
      /P1 · mit Verstärkung je offenem Posten Verdikt zu bestätigen 5 von 5 Schichten nicht bereit\. Std\. möglich, wenn bestätigt 81 Std\./,   // 4 · que change l'option
    ], fest: [/Fenster 2026-12-14 – 2026-12-20/, /Ein Team ist unteilbar: fehlt eine Funktion, ist das ganze Team verhindert/] }],
    fehlt: [{ stand: null, schirme: ["lageVoll", "vergleich"], muss: [...LEER_LAGE, ...LEER_ECHT] },
      { stand: nurPlan, teil: true, schirme: ["vergleich"], muss: [/Stammdaten: nicht gelesen/, /Verfügbarkeit: nicht gelesen/, /Teams vollständig 0 von 5/] }],
  },
  {
    id: "§1.2", titel: "Les quatre décisions (tenir le service : prêtes, fragiles, empêchées, à vérifier ; accepter ; rétablir)",
    echt: [{ stand: weltA, schirme: ["lageVoll", "krise", "dossier"], muss: [
      /blockiert 1 nicht möglich Baustelle Ost Mi 16\.12\., 6–14 Uhr/,           // empêchée
      /fragil 2 zu bestätigen/,                                                  // à vérifier
      /bereit 0/,                                                                // prêtes : aucune (sources manquantes)
      /Was fehlt Ost · Mi 16\.12\., 6–14 Uhr: 1 × 150/,                          // accepter / rétablir : la ressource manquante datée
      /Std\. möglich, wenn bestätigt 65 Std\./,
      /MA-01 · Mo 14\.12\., 22–6 Uhr Baustellen: Nord · Süd/,                   // chemin de résolution du conflit
    ] }],
    fehlt: [{ stand: null, schirme: ["lageVoll", "krise", "dossier"], muss: [...LEER_LAGE, ...LEER_ECHT, /Diese Woche: nicht gelesen\./] }],
  },
  {
    id: "§1.4", titel: "Critère directeur (heures libérées : quelles vacations, quand, sous quelle condition ; sinon piste à vérifier)",
    echt: [{ stand: weltA, schirme: ["vergleich", "krise"], muss: [
      /P0 · Plan wie gelesen Verdikt nicht möglich 5 von 5 Schichten nicht bereit\. Std\. möglich, wenn bestätigt 65 Std\. Teams vollständig 4 von 5 Posten besetzt 9 von 10/,
      /P1 · mit Verstärkung je offenem Posten Verdikt zu bestätigen 5 von 5 Schichten nicht bereit\. Std\. möglich, wenn bestätigt 81 Std\. Teams vollständig 5 von 5 Posten besetzt 10 von 10 Änderung 1 Verstärkung angenommen, nichts gespeichert/,
    ], fest: [/Rückfall: P0 · Plan wie gelesen: gilt, solange niemand eine Verstärkung zusagt\./, /Josan bucht und teilt nie selbst ein\./] }],
    fehlt: [{ stand: null, schirme: ["vergleich", "krise"], muss: [...LEER_ECHT, /Diese Woche: nicht gelesen\./] }],
  },
  {
    id: "§2.3", titel: "« −53 » et « 6 offen · machbar » coexistent (Deckung, Machbarkeit, heures : trois calculs distincts)",
    echt: [{ stand: weltA, schirme: ["lageVoll", "krise"], muss: [
      // 27865921481 (V2 R2 R-6, FAUX-VERTS F2, planZugeteilt) : Bedarfsdeckung « Basis Plan » = heures des Schichten dont le PLAN tient tous
      // les postes. L'ancien 80,2 % (verdicts) était le faux vert ; valeur réelle mesurée, lue dans la ligne Kennzahlen (source : Wochenplan).
      // 772441fbd5 (concept:v2_basis_auftrag_1220, concept 19.1c, A1) : la scène met toutes les clés AN ; la base dit « Plan (abgeleitet) ».
      /Kennzahlen Stand 10:00 · Wochenplan Bedarfsdeckung 40,7 % Basis: Plan \(abgeleitet\) · Auftrag nicht gelesen Einsatzbereitschaft/,
      /Einsatzbereitschaft 0 %/,
      /Dienst-Std\. im Plan \(alle Posten\) 81 Std\. Std\. möglich, wenn bestätigt 65 Std\. Teams vollständig 4 von 5/,
    ], fest: [/Stunden werden einmal gezählt \(Vereinigung der Zeitfenster\)/] }],
    fehlt: [{ stand: null, schirme: ["lageVoll", "krise"], muss: [...LEER_LAGE, /Diese Woche: nicht gelesen\./] }],
  },
  {
    id: "§4.2", titel: "Parcours à conserver (le même maillon, la même Kennung de la Lage au Wochenplan et au dossier)",
    echt: [{ stand: weltA, schirme: ["lageVoll", "wochenplan", "dossier"], muss: [
      // e8321f49d3d / 6155fb07649 (ohne_id_null, lage_komplett) : la Kennung n'est plus affichée ; « même maillon » prouvé par `ident` ci-dessous
      /Ausgewählte Entscheidung nicht möglich Baustelle Ost Zeit Mi 16\.12\., 6–14 Uhr/,
      // d35194252ff (V2 R2, arbitrage COORD) : fonctions dans l'écriture officielle (« 100 SI », « 150 SA »)
      /Ost · Mi 16\.12\., 6–14 Uhr 100 SI · MA-04 150 SA · offen nicht möglich/,
      // 97862c56321 (V2 R2, arbitrage COORD) : Experte « Objekte » sans Kennung
      /Objekte der Rechnung Nord · Mo 14\.12\., 22–6 Uhr Süd · Mo 14\.12\., 22–6 Uhr Nord · Di 15\.12\., 22–6 Uhr Ost · Mi 16\.12\., 6–14 Uhr West · Do 17\.12\., 8–16:30 Uhr/,
      // e8321f49d3d (ohne_id_null) : le dossier sans Kennung
      /Nord · Mo 14\.12\., 22–6 Uhr MA-01 ist im Plan zur selben Zeit zweimal eingeteilt/,
    ],
    // aucune Kennung à l'écran (ni forme courte ni longue) — concept:v2_ohne_id_null_1219
    nie: [/v2·[0-9a-f]{4}/, /\bv2-[0-9a-f]{16}\b/],
    // le même maillon, par l'identité NON affichée : Lage (volet) → Wochenplan ; Dossier → Wochenplan
    ident: [{ von: ["lageVoll", "data-v2l-volet"], zu: [["wochenplan", "data-verdikt-id"]] }, { von: ["dossier", "data-verdikt"], zu: [["wochenplan", "data-verdikt-id"]] }],
    fest: [/Tippe ein Verdikt an: Grund und Quellen\./,   // e8321f49d3d (ohne_id_null) : la phrase ne promet plus de Kennung (identité : `ident`)
      /Niemand wurde gefragt, niemand eingeteilt\. Die Entscheidung bleibt im Wochenplan\./] }],
    fehlt: [{ stand: null, schirme: ["lageVoll", "wochenplan", "dossier"], muss: [...LEER_LAGE, ...LEER_ECHT] }],
  },
];
