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
//  PUR : aucune I/O ; import : le lecteur de clés seulement (qui n'importe rien). P8 (mission 3) : seconde table plus bas.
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

// ------------------------------------------------------------
//  css:v2_titel_normal_ma_1222 (C2-CSS-RESSOURCEN P8, mission 3, 22.12.2026) — SECONDE table, sous SA clé (AUS) : les titres
//  en MAJUSCULES de l'app MA (Profil : cartes « PROFILFOTO », « MEINE DATEN »…, ProfilMaquette.jsx et « MEINE UNTERSCHRIFTEN »)
//  et le titre « DATENCENTER (n) ». Même méthode que la première : texte exact → casse normale, rien d'autre ne change.
//  Relevé vraie app (banc PGlite, profil Mitarbeiter, 390) : 15 titres du Profil ; Datencenter (Chefin) : 1.
//  Les deux tables sont disjointes (banc) : chaque texte n'obéit qu'à une clé.
// ------------------------------------------------------------
export const TITEL_NORMAL_MA = "css:v2_titel_normal_ma_1222";
export const TITEL_V2_MA = new Map(Object.entries({
  // app MA · Profil (ProfilMaquette.jsx, Kopf ; les mêmes textes dans legacy/App.jsx passent par ttSatz)
  "PROFILFOTO": "Profilfoto",
  "JOSAN FOLGEN": "Josan folgen",
  "MEINE LOHNABRECHNUNGEN": "Meine Lohnabrechnungen",
  "MEINE DATEN": "Meine Daten",
  "MEINE NACHWEISE (SEHTEST, TAUGLICHKEIT …)": "Meine Nachweise (Sehtest, Tauglichkeit …)",
  "MEINE UNTERWEISUNGEN & SCHULUNGEN": "Meine Unterweisungen & Schulungen",
  "ANZEIGE": "Anzeige",
  "GEBURTSTAG & NOTFALLKONTAKT": "Geburtstag & Notfallkontakt",
  "MEINE VERFÜGBARKEIT — NÄCHSTE 3 WOCHEN": "Meine Verfügbarkeit — nächste 3 Wochen",
  "BENACHRICHTIGUNGEN": "Benachrichtigungen",
  "PASSWORT ÄNDERN": "Passwort ändern",
  "MEIN FAHRZEUG": "Mein Fahrzeug",
  "MEINE UNTERKUNFT": "Meine Unterkunft",
  "MEINE FAHRGEMEINSCHAFT": "Meine Fahrgemeinschaft",
  "MEINE UNTERSCHRIFTEN": "Meine Unterschriften",   // ma/MeineUnterschriften.jsx (tt)
  // Datencenter (DatencenterView.jsx : tt("DATENCENTER") puis « (n) »)
  "DATENCENTER": "Datencenter",
}));
let anMaW = false, bisMa = 0;
export const titelNormalMaAn = () => { const n = Date.now(); if (!(n < bisMa)) { bisMa = n + 1000; try { anMaW = schalterAn(TITEL_NORMAL_MA) === true; } catch { anMaW = false; } } return anMaW; };
export function _titelNormalMaZuruecksetzen() { bisMa = 0; }

// css:v2_ueberschriften_1222 (revue V2, mission 4) : « PRÜFUNG » (Datencenter, DokumentPruefung.jsx) — écrit en majuscules dans le texte.
export const TITEL_V2_REVUE = new Map([["PRÜFUNG", "Prüfung"]]);
let anRW = false, bisR = 0;
const titelRevueAn = () => { const n = Date.now(); if (!(n < bisR)) { bisR = n + 1000; try { anRW = schalterAn("css:v2_ueberschriften_1222") === true; } catch { anRW = false; } } return anRW; };
export function _titelRevueZuruecksetzen() { bisR = 0; }

/** Le titre en casse normale s'il est dans une table et que SA clé est « an » ; sinon le texte tel quel. */
export function normalTitel(s) {
  if (typeof s !== "string") return s;
  if (TITEL_V2.has(s)) return titelNormalAn() ? TITEL_V2.get(s) : s;
  if (TITEL_V2_MA.has(s)) return titelNormalMaAn() ? TITEL_V2_MA.get(s) : s;
  if (TITEL_V2_REVUE.has(s)) return titelRevueAn() ? TITEL_V2_REVUE.get(s) : s;
  return s;   // le chemin courant : aucune lecture de clé
}

// L'insigne d'état des demandes de l'app MA (« EINGEREICHT », .st-chip : text-transform: uppercase dans styles.js) : écrit tel
// quel (« Eingereicht »), comme les insignes V2. Portée .maapp seulement ; posée par l'en-tête MA (MaKopfTor.jsx). AUS → "".
// La carte « Meine Unterschriften » du Profil (.sec-t : majuscules par .maapp .sec-t) suit les autres cartes du Profil (h3 .06em).
export const titelMaCss = () => (titelNormalMaAn() ? ".maapp.maapp .st-chip{text-transform:none}"
  + '.maapp.maapp [data-anker="ma-profil.meine-unterschriften"] .sec-t{text-transform:none;letter-spacing:.06em}' : "");
