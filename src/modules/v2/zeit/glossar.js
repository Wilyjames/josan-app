// ============================================================
//  V2 · ZEIT · glossar.js (R-A, vague 2) — GLOSSAIRE = NOMS DU KERN (concept 19.2) ET ARBITRAGES TRANCHÉS (19.1).
//  Chaque terme du glossaire pointe vers le nom de code qui le porte (module + export). Le banc vérifie que chaque nom existe.
//  Un pointeur « src/… » vise un module HORS V2 (chemin depuis la racine, A30 19.12 : Projektierung) ; « Vernetzung#… » vise le
//  lecteur unique de la Vernetzung, nommé sans chemin (le banc le résout) ; les autres sont
//  relatifs à src/modules/v2. Affiché (clé concept:v2_glossar_1219, AUS) par ansicht/glossar/V2Glossar.jsx — sans les pointeurs.
//  Les arbitrages de 19.1 sont des constantes de RÉFÉRENCE ; ADAPTATION.md §5 les explique. AUDIT 19 (18.12) : aucun code ne lit
//  ARBITRAGE (seuls les bancs) — chaque décision est appliquée par la constante de son moteur (p. ex. kern/vertrag.js `teilbar`,
//  zeit/zahlen.js `quelleUnabhaengig`) ; `erstesBild` n'est appliqué par aucun écran (lot F10). Voir docs/plan-1217/audit/AUDIT-19.md.
//  PUR : aucun import.
// ============================================================

export const GLOSSAR = Object.freeze([
  { begriff: "Zwilling", sinn: "Datierte Darstellung von Fakten, Abhängigkeiten und Szenarien", code: "zeit/vertraege.js#pruefeFakt" },
  { begriff: "Soll / Ist", sinn: "Ziel und gemessener Stand, je mit Einheit, Zeitraum und Quelle", code: "l0/messung.js#messwert" },
  { begriff: "Regelkreis", sinn: "Messen, Abweichung finden, Hebel wählen, Ergebnis prüfen", code: "zeit/zahlen.js#gewinnMarginal" },
  { begriff: "Leitstand / Lage", sinn: "Steuerplatz und Gesamtlage", code: "zeit/lage.js#gemeinsamerVerdikt" },
  { begriff: "Schicht / Einsatz", sinn: "Schicht und Einsatz; eine Schicht kann mehrere Posten verlangen", code: "kern/vertrag.js#pruefeBedarf" },
  { begriff: "Baustelle", sinn: "Einsatzort", code: "kern/vertrag.js#pruefeBedarf" },
  { begriff: "Projektierung", sinn: "Vorbereitung von Bedarf und Bedingungen", code: "src/modules/projektierung/logic.js#planen" },   // A30 (19.12) : le module Projektierung (hors V2), avant zeit/vertraege.js#pruefeEngagement
  { begriff: "LV", sinn: "Leistungsverzeichnis; jede Position mit Einheit und Menge", code: "modell/lv.js#pruefeLvPosition" },   // AUDIT 19 G2 : la position (unité, quantité), avant l0/messung.js#summe
  { begriff: "LN", sinn: "Leistungsnachweis und sein Belegweg", code: "zeit/zahlen.js#nachweisImZeitraum" },
  { begriff: "Zeitbefund", sinn: "Abgleich der Zeiten im zuständigen Modul", code: "zeit/zeitachse.js#fakt" },
  { begriff: "Vertretung", sinn: "Datierte Vertretung einer Verantwortung", code: "zeit/vertraege.js#relationGiltAm" },
  { begriff: "Netz / Abläufe / Ketten", sinn: "Vorschläge, Abläufe und Aktionsketten der App", code: "Vernetzung#stufeFuer" },   // A30 (19.12) : la Vernetzung (hors V2, le lecteur unique du niveau), avant zeit/vertraege.js#pruefeOperation ; sans chemin écrit (banc stufe-v1 : liste fermée des lecteurs)
  { begriff: "Verlauf", sinn: "Geschichte der erlaubten Operationen", code: "dossier/entscheidung.js#uebergang" },   // AUDIT 19 G2 : le passage noté dans le verlauf de la décision, avant zeit/zeitachse.js#wissenAm
  { begriff: "Hebel", sinn: "Konkrete Aktion, die eine Lage ändern kann", code: "zeit/zahlen.js#gewinnKombiniert" },
  { begriff: "Selbstständigkeit", sinn: "Tatsächlich zugeteilte Autonomiestufe", code: "autonomie/zulaessigkeit.js#effektiveStufe" },
  { begriff: "Fahrgemeinschaft / Unterkunft / Fuhrpark", sinn: "Mitfahrt, Unterkunft, Fahrzeuge", code: "kern/vertrag.js#RESSOURCEN_TYPEN" },
  { begriff: "R, SI, SA", sinn: "Funktionscodes der Übungen; die Definition kommt aus dem Josan-Bestand", code: "l0/regeln.js#postenEinmal" },
  { begriff: "Personentag", sinn: "Kapazität einer Person an einem Tag; die Stunde bleibt zu prüfen", code: "l0/regeln.js#gemeinsameTage" },
  { begriff: "Personen-Nacht", sinn: "Unterkunft für eine Person in einer Ortsnacht", code: "l0/regeln.js#naechteDecken" },
  { begriff: "Block", sinn: "Posten einer Baustelle an einem Tag in der Prüfung", code: "l0/regeln.js#postenEinmal" },
  { begriff: "Einmalige Belastung", sinn: "Bedrohte Leistung, entdoppelt über eine Population", code: "l0/regeln.js#stundenEinmal" },
  { begriff: "Grenzgewinn", sinn: "Nettoänderung durch eine Maßnahme im Referenzszenario", code: "zeit/zahlen.js#gewinnMarginal" },
  { begriff: "Resilienz", sinn: "Engagements nach einer genau beschriebenen Störung halten", code: "resilienz/fragilitaet.js#entfernen" },   // AUDIT 19 G2 : une perturbation définie retirée, avant kern/verdikt.js#schlechtester
  { begriff: "Segment", sinn: "Zeitfenster [von, bis) in Minuten", code: "kern/zeit.js#segment" },
  { begriff: "Nacht(D)", sinn: "Die Nacht, die am Abend von D beginnt", code: "kern/zeit.js#nacht" },
  { begriff: "Verdikt", sinn: "bereit, zu bestätigen oder nicht möglich, mit Gründen und Quellen", code: "kern/verdikt.js#verdikt" },
]);

/** 19.1 · les dix arbitrages, tranchés (R-A, 16.12) — valeurs utilisées par le code V2. */
export const ARBITRAGE = Object.freeze({
  festeBestellung: "Kundenreferenz oder ausdrücklich bestätigter Bedarf; aus dem Plan abgeleitete Mengen tragen „Basis Plan“",
  unteilbar: true,                    // un service est indivisible sauf `teilbar: true` explicite
  bestaetigteSchichtSchuetzen: true,  // maintien par défaut ; toute exception garde la version et son autorisation
  reserve: "zuerst den Ausfall einer kritischen Ressource, dann gemeinsame Abhängigkeiten",
  kostenOderResilienz: "beide Werte zeigen, mit den Störungen, denen jede Variante standhält",
  preise: "nur vorhandene Preise; sonst „nicht gemessen“; nie Lohneinzelheiten",
  maxAlter: null,                     // fixé par chaque propriétaire de source ; sans valeur : pas de « veraltet » automatique
  autonom: "nur bestehende Autopilot-Gesten mit ihrer Stufe; jede neue V2-Geste einzeln bewerten",
  lernen: "das Nötigste, um Aktion und Messung zu erklären",
  erstesBild: { leitung: "Entscheidungen", feld: "nächster Einsatz", sachbearbeitung: "datierte Pflichten" },
});
