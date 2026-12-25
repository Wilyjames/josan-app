// C2-VSK (I150k) · LOT B — §6.2, §6.3, §6.4, §6.6, §6.7 sur VRAIES données. Même monde que le lot A (faelle-a.js weltA) :
// KW 51/2026, cinq Einsätze (Nord ×2, Süd, Ost, West), 40,5 Std. d'Einsatz, deux postes chacun (81 Std. de postes) ;
// le 16.12. le poste 150 d'Ost ne peut être pourvu (équipe empêchée, 8 Std.) ; MA-01 deux fois la nuit du 14.12.
import { weltA } from "./faelle-a.js";

const LEER_ECHT = [/Noch kein Wochenplan geöffnet: die Daten sind nicht gelesen\./];
const LEER_TAFEL = [/Umfang: 0 Einsätze dieser Woche \(gelesener Umfang\)/, /Bedarfsdeckung nicht gelesen · nicht gemessen/,
  /nicht vergleichbar: keine datierten Einsätze gelesen/];

export const FAELLE = [
  {
    id: "§6.2", titel: "Deux axes de qualification (nature de la valeur × qualité de lecture : aktuell, veraltet, nicht gelesen)",
    echt: [
      { stand: weltA, schirme: ["tafel"], muss: [
        /Bedarfsdeckung · 80,2 % · aktuell trägt eine Entscheidung/,               // mesurée, fraîche
        /Einsatzbereitschaft · 0 % · aktuell trägt eine Entscheidung/,
        /Wochenplan: aktuell/, /Qualifikationen: aktuell/,
      ], fest: [/aktuell bis 5 Min\. · veraltet ab 60 Min\./,
        /Bestätigung des Plans · — \(Quelle nicht gelesen\) trägt keine Entscheidung nicht gemessen/] },   // inconnue : tiret + motif
      { stand: weltA, alter: 120, schirme: ["tafel"], muss: [                    // le même relevé, reçu il y a 2 Std.
        /Bedarfsdeckung · 80,2 % · veraltet \(nur Geschichte\) trägt keine Entscheidung/,
        /Einsatzbereitschaft · 0 % · veraltet \(nur Geschichte\) trägt keine Entscheidung/,
      ], fest: [/veraltet: nur Geschichte, trägt keine aktuelle Entscheidung/] },
    ],
    fehlt: [{ stand: null, schirme: ["tafel"], muss: [...LEER_TAFEL, /Bedarfsdeckung · — \(Quelle nicht gelesen\) trägt keine Entscheidung/, /Wochenplan: nicht gelesen/] }],
  },
  {
    id: "§6.3", titel: "Trois calculs (exposition unique, gain marginal, gain combiné et heures protégées)",
    echt: [{ stand: weltA, schirme: ["lageVoll", "vergleich"], muss: [
      /Ohne diese Funktion kann das ganze Team nicht arbeiten \(16 Std\. betroffen\)/,            // exposition étendue à l'équipe
      /Einsatzbereitschaft 0 % 8 Std\. Teilteams · 40,5 Std\. Quelle unbekannt/,                 // exposition unique (Std. d'Einsatz)
      /P0 · Plan wie gelesen Verdikt nicht möglich .{0,60}Std\. möglich, wenn bestätigt 65 Std\./,  // gain marginal : sans…
      /P1 · mit Verstärkung je offenem Posten Verdikt zu bestätigen .{0,60}Std\. möglich, wenn bestätigt 81 Std\./,   // …avec
      /KW51-2026\|0\|1 und KW51-2026\|3\|3 bleiben geschützt\./,                                 // heures fermes protégées
      /1\. Sparsam · zu bestätigen 49 Std\. möglich, wenn bestätigt/, /2\. Bestehende Zusagen halten · zu bestätigen 33 Std\. möglich, wenn bestätigt/,
    ] }],
    fehlt: [{ stand: null, schirme: ["lageVoll", "vergleich"], muss: [/Quellen: 15 nicht gelesen/, ...LEER_ECHT] }],
  },
  {
    id: "§6.4", titel: "Tableau de bord et dénominateurs (huit indicateurs, numérateur ET dénominateur, « Basis Plan »)",
    echt: [{ stand: weltA, schirme: ["tafel"], muss: [
      /Umfang: 5 Einsätze dieser Woche \(gelesener Umfang\)/,
      /Bedarfsdeckung 32,5 Std\. von 40,5 Std\. · 80,2 % · Basis Plan · fehlende Deckung: 8 Std\. Zähler: 32,5 Std\. Nenner: 40,5 Std\./,
      /Einsatzbereitschaft 0 Std\. von 40,5 Std\. · 0 % Zähler: 0 Std\. Nenner: 40,5 Std\. Teilteams: 8 Std\. Quelle unbekannt: 40,5 Std\./,
      /Dokumentdeckung 0 Einheiten von 5 Einheiten · 0 %/,
    ], fest: [/Bestätigung des Plans nicht gelesen · nicht gemessen Zähler: nicht gelesen Nenner: nicht gelesen/,   // source non lue : jamais 0
      /Mehrkosten nicht gelesen · nicht gemessen/, /Keine vom Plan unabhängige Bestellung gelesen\./, /Die Dokumentdeckung steht immer neben den anderen Prozentwerten\./] }],
    fehlt: [{ stand: null, schirme: ["tafel"], muss: [...LEER_TAFEL, /Dokumentdeckung nicht gelesen · nicht gemessen/] }],
  },
  {
    id: "§6.6", titel: "Rapprocher deux indicateurs (la base affichée, « même périmètre », le reliquat)",
    echt: [{ stand: weltA, schirme: ["tafel", "lageVoll"], muss: [
      /Gleicher Umfang \(5 Einsätze, 4 Baustellen, Stand 15\.12\.2026, bis Glied „Geplant“\): Bedarfsdeckung 80,2 % · Einsatzbereitschaft 0 %/,
      /Bedarfsdeckung 80,2 % 32,5 Std\. von 40,5 Std\./,                            // les deux chiffres de départ gardés
      /Einsatzbereitschaft 0 % 0 Std\. von 40,5 Std\./,
    ], fest: [/Fenster 2026-12-14 – 2026-12-20 Stand 2026-12-15/] }],                 // la base : fenêtre et date résolues
    fehlt: [{ stand: null, schirme: ["tafel", "lageVoll"], muss: [...LEER_TAFEL, /Quellen: 15 nicht gelesen/] }],
  },
  {
    id: "§6.7", titel: "Heures distinctes (union des fenêtres par Einsatz ; deux personnes = deux contributions)",
    echt: [{ stand: weltA, schirme: ["tafel", "krise", "lageVoll"], muss: [
      /Nenner: 40,5 Std\./,                                                          // heures distinctes d'Einsatz
      /Dienst-Std\. im Plan \(alle Posten\) 81 Std\./,                               // deux postes : deux contributions
      /Std\. möglich, wenn bestätigt 65 Std\./,                                      // 81 − 16 (Ost, équipe indivisible)
      /Teilteams: 8 Std\./,                                                          // impact direct (Einsatz) gardé à part
      /\(16 Std\. betroffen\)/,                                                       // impact étendu (postes de l'équipe)
    ], fest: [/Stunden werden einmal gezählt \(Vereinigung der Zeitfenster\)/] }],
    fehlt: [{ stand: null, schirme: ["tafel", "krise", "lageVoll"], muss: [...LEER_TAFEL, /Diese Woche: nicht gelesen\./] }],
  },
];
