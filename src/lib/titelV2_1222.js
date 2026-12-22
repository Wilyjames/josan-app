// ============================================================
//  css:v2_titel_normal_1222 (C2-CSS-RESSOURCEN P5, compte 2, 22.12.2026) — les titres écrits EN MAJUSCULES dans le texte des
//  modules Kraftstoff, Unterkunft et Material (« ANFRAGEN — FREIGABE », « MATERIAL-POSTFACH »…) passent en casse normale,
//  comme les titres V2 (« Anfragen — Freigabe »). Relevé : docs/plan-1217/compte2/CSS-RESSOURCEN-1222.md (P5).
//  Méthode : une TABLE EXPLICITE (texte exact → texte en casse normale, écrite à la main : l'allemand garde ses majuscules
//  de nom), appliquée par tt() et ttSatz() (src/i18n.js), par où passent ces titres. Seuls les textes de la table changent ;
//  tout autre texte passe tel quel.
//  Exclus volontairement : « LÖSCHEN », « ZURÜCKSETZEN », « STORNIEREN » (mots à RECOPIER pour confirmer une suppression : `wort:`),
//  formats (« JJJJ-MM-TT », « M-XXXXXX »), noms de produits (« ATWS SE »).
//  AUS (clé absente ou ≠ « an ») : normalTitel(s) === s, toujours. Clé relue au plus une fois par seconde.
//  PUR : aucune I/O ; import : le lecteur de clés seulement (qui n'importe rien).
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const TITEL_NORMAL = "css:v2_titel_normal_1222";

/** Texte exact (tel qu'écrit dans le module) → casse normale. */
export const TITEL_V2 = new Map(Object.entries({
  // Kraftstoff
  "ANFRAGEN — FREIGABE": "Anfragen — Freigabe",
  "ANFRAGEN OHNE SCHICHT": "Anfragen ohne Schicht",
  "NOCH NICHT FREIGEGEBEN": "Noch nicht freigegeben",
  "FREIGEGEBEN — BELEG NOCH NICHT DA": "Freigegeben — Beleg noch nicht da",
  "BELEG ERHALTEN — PRÜFUNG": "Beleg erhalten — Prüfung",
  "PAPIERKORB — TANKBELEGE": "Papierkorb — Tankbelege",
  "MITARBEITER-KONTEN — SALDEN & AUFRECHNUNG": "Mitarbeiter-Konten — Salden & Aufrechnung",
  "ERKANNTE FÄLLE — GELD MUSS ZURÜCK": "Erkannte Fälle — Geld muss zurück",
  "BELEGDIFFERENZEN — AUF DEM KRAFTSTOFF-KONTO": "Belegdifferenzen — auf dem Kraftstoff-Konto",
  "OFFENE RÜCKZAHLUNGEN": "Offene Rückzahlungen",
  "ERLEDIGTE RÜCKZAHLUNGEN": "Erledigte Rückzahlungen",
  "AUSNAHMEN — RÜCKZAHLUNG ERLASSEN": "Ausnahmen — Rückzahlung erlassen",
  "LEXOFFICE — API-SCHLÜSSEL": "Lexoffice — API-Schlüssel",
  "LEXOFFICE — ABGLEICH": "Lexoffice — Abgleich",
  "BUCHHALTUNG KRAFTSTOFF": "Buchhaltung Kraftstoff",
  "FAHRTEN IM ZEITRAUM": "Fahrten im Zeitraum",
  "MEINE WOCHEN — KRAFTSTOFF (ARCHIV)": "Meine Wochen — Kraftstoff (Archiv)",
  "MEINE WOCHE — KRAFTSTOFF": "Meine Woche — Kraftstoff",
  "OHNE ZUORDNUNG — BITTE ZUORDNEN": "Ohne Zuordnung — bitte zuordnen",
  "AUTOMATISCH ZUORDENBAR (SCHICHT · MITARBEITER MIT AUTO)": "Automatisch zuordenbar (Schicht · Mitarbeiter mit Auto)",
  "BESONDERE FAHRTEN — PAUSCHAL": "Besondere Fahrten — pauschal",
  "FAHRGEMEINSCHAFT WIDERSPRICHT ANFRAGEN": "Fahrgemeinschaft widerspricht Anfragen",
  "VERBRAUCHS-VERLAUF — WOCHE FÜR WOCHE": "Verbrauchs-Verlauf — Woche für Woche",
  "MONATS-BERICHT AN DIE CHEFIN": "Monats-Bericht an die Chefin",
  "BAUSTELLEN-ADRESSEN": "Baustellen-Adressen",
  "ABGESCHLOSSEN": "Abgeschlossen",
  "ZUGEORDNET": "Zugeordnet",
  // Unterkunft
  "GEMELDETE PROBLEME": "Gemeldete Probleme",
  "BEDARF JE BAUSTELLE": "Bedarf je Baustelle",
  "KOSTET FÜR NICHTS · OFFENE MIETEN · FRISTEN": "Kostet für nichts · offene Mieten · Fristen",
  "BELEGUNG NACHFASSEN": "Belegung nachfassen",
  "UNTERKUNFT SUCHEN": "Unterkunft suchen",
  "UNTERKÜNFTE": "Unterkünfte",
  "VERTRÄGE": "Verträge",
  "OPTIMIERUNG": "Optimierung",
  "REGELN": "Regeln",   // aussi titre de carte dans Fahrgemeinschaft · Statistik
  // Material
  "MATERIAL-POSTFACH": "Material-Postfach",
  "VORSCHLÄGE DES RADARS": "Vorschläge des Radars",
  "ÜBERGABE AM EINSATZORT BESTÄTIGEN": "Übergabe am Einsatzort bestätigen",
  "NOCH BEI MIR": "Noch bei mir",
  "MEIN VERLAUF": "Mein Verlauf",
  "MIETVORGANG BEARBEITEN": "Mietvorgang bearbeiten",
  "MIETMATERIAL ERFASSEN": "Mietmaterial erfassen",
  "RÜCKGABE AN DEN VERMIETER": "Rückgabe an den Vermieter",
  "LAUFENDE MIETEN": "Laufende Mieten",
  "ZURÜCKGEGEBEN": "Zurückgegeben",
  "BUCHHALTUNG MIETMATERIAL": "Buchhaltung Mietmaterial",
  "VOR DEM NEU-AUSGEBEN": "Vor dem Neu-Ausgeben",
  "WAS DAS MATERIAL UMSONST KOSTET": "Was das Material umsonst kostet",
  "NICHT IM LAGERBESTAND": "Nicht im Lagerbestand",
  "MATERIALNAMEN VEREINHEITLICHEN": "Materialnamen vereinheitlichen",
  "ECHTZEIT-ÜBERSICHT — MATERIAL": "Echtzeit-Übersicht — Material",
  "RÜCKGABEN OFFEN": "Rückgaben offen",
  "RÜCKGABEN PRÜFEN": "Rückgaben prüfen",
  "JOURNAL — MATERIALBEWEGUNGEN": "Journal — Materialbewegungen",
  "ARTIKEL IM LAGER": "Artikel im Lager",
  "WOCHENRÜCKBLICK MATERIAL": "Wochenrückblick Material",
  "WAS AUFFÄLLT": "Was auffällt",
  "TENDENZ DER LETZTEN WOCHEN": "Tendenz der letzten Wochen",
  "NÄCHSTE WOCHE — ERWARTETER BEDARF": "Nächste Woche — erwarteter Bedarf",
  "MATERIAL-AUSGANG ANNULLIERT": "Material-Ausgang annulliert",
  "MATERIAL-VERLAUF — ALLE WOCHEN": "Material-Verlauf — alle Wochen",
  "MIETMATERIAL": "Mietmaterial",
  "ARCHIV": "Archiv",   // aussi titre de carte dans GF-Cockpit et Teamleiter (koordination)
  "BESTANDSLAGE": "Bestandslage",
}));

let anW = false, bis = 0;
export const titelNormalAn = () => { const n = Date.now(); if (!(n < bis)) { bis = n + 1000; try { anW = schalterAn(TITEL_NORMAL) === true; } catch { anW = false; } } return anW; };
export function _titelNormalZuruecksetzen() { bis = 0; }

/** Le titre en casse normale s'il est dans la table et que la clé est « an » ; sinon le texte tel quel. */
export function normalTitel(s) {
  if (typeof s !== "string" || !TITEL_V2.has(s)) return s;   // le chemin courant : aucune lecture de clé
  return titelNormalAn() ? TITEL_V2.get(s) : s;
}
