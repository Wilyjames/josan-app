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
      /Posten offen: 1 · Teams vollständig: 4 von 5/,                                                         // 2 · tenir ensemble
      /Ausgewählte Entscheidung nicht möglich Baustelle Ost v2·400e Zeit Mi 16\.12\., 6–14 Uhr Offene Rolle 1 × 150/,   // 3 · premier obstacle + heure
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
      /Bedarfsdeckung 80,2 % Basis Plan/,
      /Einsatzbereitschaft 0 %/,
      /Dienst-Std\. im Plan \(alle Posten\) 81 Std\. Std\. möglich, wenn bestätigt 65 Std\. Teams vollständig 4 von 5/,
    ], fest: [/Stunden werden einmal gezählt \(Vereinigung der Zeitfenster\)/] }],
    fehlt: [{ stand: null, schirme: ["lageVoll", "krise"], muss: [...LEER_LAGE, /Diese Woche: nicht gelesen\./] }],
  },
  {
    id: "§4.2", titel: "Parcours à conserver (le même maillon, la même Kennung de la Lage au Wochenplan et au dossier)",
    echt: [{ stand: weltA, schirme: ["lageVoll", "wochenplan", "dossier"], muss: [
      /Baustelle Ost v2·400e/,
      /Ost · Mi 16\.12\., 6–14 Uhr 100 · MA-04 150 · offen nicht möglich/,
      /v2·400e · Ost · Mi 16\.12\., 6–14 Uhr/,
      /Nord · Mo 14\.12\., 22–6 Uhr v2·512c MA-01 ist im Plan zur selben Zeit zweimal eingeteilt/,
    ], fest: [/Tippe ein Verdikt an: Grund, Quellen, und dieselbe Kennung wie in der Lage\./,
      /Niemand wurde gefragt, niemand eingeteilt\. Die Entscheidung bleibt im Wochenplan\./] }],
    fehlt: [{ stand: null, schirme: ["lageVoll", "wochenplan", "dossier"], muss: [...LEER_LAGE, ...LEER_ECHT] }],
  },
];
