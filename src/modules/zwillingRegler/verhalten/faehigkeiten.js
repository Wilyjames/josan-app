// ============================================================
//  Z1 · Konzept Zeile 7 (13.12.2026) — DIE ZWÖLF FÄHIGKEITEN DES ZWILLINGS, SCHIRM FÜR SCHIRM, BELEGT.
//
//  Concept § 5 : « Le Zwilling est présent dans chaque module et sur chaque écran, avec ses douze capacités. » Ici, pour
//  chaque vue de etape5/modulKarte.js, chacune des douze capacités est soit BELEGT (`da: true`, avec le fichier qui la
//  porte et une phrase allemande), soit absente (`da: false`, « geplant » ou « nicht anwendbar: … »). Rien n'est écrit à
//  la main dans la matrice : elle se calcule de trois sources seulement —
//   · la bande (etape5/ZwillingModulBand.jsx + gesten.js, clé zwilling:modul_band_1213) : ce qu'elle rend VRAIMENT pour
//     cette vue, lu des champs de modulKarte (simulator, faden, schutz) ;
//   · l'aperçu d'impact (etape5/ImpaktVorschau.jsx, même clé), là où un écran le pose — preuve d'hôte dans IMPAKT_JE_VIEW ;
//   · les comportements du chapitre 6 (./register.js, clé zwilling:modul_verhalten_1213) `codiert: true` de cette vue,
//     chacun étiqueté par les capacités que sa règle met réellement en œuvre (VERHALTEN_FAEHIGKEITEN, justifié).
//  Prudence : dans le doute, « geplant ». Le banc faehigkeiten-1213 vérifie chaque `da: true` fichier par fichier, et
//  scripts/zwilling/faehigkeiten-liste.mjs en tire docs/zwilling/FAEHIGKEITEN-1213.md (--check : périmé → code 1).
//  Pur : aucun React, aucun réseau, aucune clé lue.
// ============================================================
import { MODUL_KARTE } from "../etape5/modulKarte.js";
import { VERHALTEN, VERHALTEN_JE_VIEW } from "./register.js";
import { bandHandelnViews, BAND_HANDLUNGEN } from "./bandHandeln.js";
import { WAS_WAERE_JE_ANSICHT, wasWaereViews, ART_NAME } from "../etape5/wasWaereJeAnsicht.js";   // Z1 Zeile 201 (13.12) : ✓ Simulieren, wo die Bande „Was wäre wenn?“ auf dem Schirm selbst durchspielt   // Z1 Fähigkeit 9 (13.12) : ✓ nur, wo eine Aktion der Bande wirklich selbst laufen kann

export const FAEHIGKEITEN = Object.freeze([
  Object.freeze({ id: "sehen", nr: 1, name: "Sehen", text: "Ein lebendiger Stand dessen, was man ansieht" }),
  Object.freeze({ id: "verstehen", nr: 2, name: "Verstehen", text: "Die Ursachenkette einer Abweichung („Warum?“)" }),
  Object.freeze({ id: "ablauf", nr: 3, name: "Ablauf prüfen", text: "Jeder reale Ablauf gegen sein Modell: Schritt fehlt, Schritt verspätet" }),
  Object.freeze({ id: "vorhersagen", nr: 4, name: "Vorhersagen", text: "Die kommenden Wochen berechnet" }),
  Object.freeze({ id: "auffaellig", nr: 5, name: "Auffälliges erkennen", text: "Was aus dem Plan oder der Gewohnheit fällt" }),
  Object.freeze({ id: "empfehlen", nr: 6, name: "Empfehlen", text: "Die beste Aktion auf dem Schirm, auf dem man ist" }),
  Object.freeze({ id: "simulieren", nr: 7, name: "Simulieren", text: "Die Wirkung vor dem Speichern („Was wäre wenn?“)" }),
  Object.freeze({ id: "optimieren", nr: 8, name: "Optimieren", text: "Die beste Variante unter allen" }),
  Object.freeze({ id: "handeln", nr: 9, name: "Handeln", text: "Führt aus, nach der gewährten Autonomiestufe" }),
  Object.freeze({ id: "nachvollziehen", nr: 10, name: "Nachvollziehen", text: "Nachspielen und belegen: der Faden des Objekts, wer wann was wusste" }),
  Object.freeze({ id: "lernen", nr: 11, name: "Lernen", text: "Korrigiert Schwellen, bewahrt Lektionen („Erfahrung“)" }),
  Object.freeze({ id: "antworten", nr: 12, name: "Antworten & Üben", text: "„Frage an Josan“ und Üben auf einer Kopie" }),
]);
export const FAEHIGKEIT_IDS = Object.freeze(FAEHIGKEITEN.map((f) => f.id));

export const QUELLE = Object.freeze({
  band: "src/modules/zwillingRegler/etape5/ZwillingModulBand.jsx",
  gesten: "src/modules/zwillingRegler/etape5/gesten.js",
  impakt: "src/modules/zwillingRegler/etape5/ImpaktVorschau.jsx",
  verbunden: "src/modules/smart/components/VerbundenKnopf.jsx",
  app: "src/legacy/App.jsx",
  wasWaere: "src/modules/zwillingRegler/etape5/WasWaerePanel.jsx",
});

/**
 * Les capacités que chaque comportement codé met en œuvre, d'après SA règle (fichier `datei` du registre).
 * Un comportement sans capacité au-delà de la bande garde une liste vide (il n'ajoute rien de neuf à la matrice).
 */
export const VERHALTEN_FAEHIGKEITEN = Object.freeze({
  bestaetigung_risiko: { f: ["vorhersagen", "ablauf"], warum: "risikoBild sagt aus den Antwortgewohnheiten (8 Wochen) voraus, wer nicht bestätigt; meldet Schichten, deren Zusage bis Montag fehlt (Schritt verspätet)" },
  bestaetigung_akte_risiko: { f: ["vorhersagen", "ablauf"], warum: "bestaetigungBefund liest dieselbe Risikoregel (risikoBild): Vorhersage und fehlende Zusage bis Montag" },
  durchfuehrung_abgleich: { f: ["auffaellig", "empfehlen"], warum: "durchfuehrungAbgleich zeigt nur Widersprüche Plan gegen Ist; Übereinstimmendes wird zur Feststellung vorgeschlagen" },
  zeitbefund_abgleich: { f: ["auffaellig", "empfehlen"], warum: "zeitbefundAbgleich: Plan, Präsenz, Check-in, LN und gemeldete Stunden abgeglichen, nur Abweichungen; Freigabe vorgeschlagen" },
  bestaetigung_erinnerung: { f: ["empfehlen"], warum: "erinnerungsPlan schlägt den Zeitpunkt der Erinnerung nach der gewohnten Antwortzeit vor; der Versand bleibt beim Menschen" },
  ln_vorbereitet_geprueft: { f: ["ablauf", "vorhersagen", "empfehlen"], warum: "vorVersandPruefen nennt, was vor dem Versand fehlt (Auftragsnummer, Funktionen, Unterschrift); ruecklaufGewohnheit sagt den Rücklauf voraus; Nachfassen zum richtigen Zeitpunkt" },
  ln_postfach_erwartet: { f: ["ablauf", "empfehlen"], warum: "lnBefund (Postfach): erwartete LN, die noch nicht da sind (Schritt verspätet), mit dem Zeitpunkt zum Nachfassen" },
  fuhrpark_plan: { f: ["empfehlen", "vorhersagen"], warum: "fuhrparkLage schlägt das Fahrzeug aus dem Plan vor und prüft TÜV, Führerschein und Versicherung gegen die künftigen Schichten" },
  unterkunft_plan: { f: ["auffaellig"], warum: "unterkunftBefund meldet bezahltes leeres Bett, Buchung ohne Plan und Überbelegung; der Vergleich Unterkunft/Tankgeld ist NICHT diese Regel" },
  fahrgemeinschaft_plan: { f: ["optimieren"], warum: "fahrgemeinschaftBefund stellt den besten Kompromiss der Kilometer unter den offenen Vorschlägen an die Spitze und nennt zu neu bildende Gruppen" },
  material_bestand: { f: ["vorhersagen", "ablauf"], warum: "planFaktor × tagesVerbrauch sagt voraus, wann der Mindestbestand unterschritten wird; fällige Rückgaben am Baustellenende, die älteste zuerst (Schritt verspätet)" },
  material_rueckgaben: { f: ["ablauf"], warum: "materialBefund (nur Rückgaben): überfällige Rückgaben am Baustellenende zuerst (Schritt verspätet)" },
  projekte_huelle: { f: ["vorhersagen", "auffaellig", "empfehlen"], warum: "projekteBefund sagt die LV-Hülle bis zum Ende voraus, meldet Funktionen außerhalb des LV (funktionAusserhalbLv) und schlägt den Nachtrag rechtzeitig vor" },
  kraftstoff_plan: { f: ["auffaellig", "empfehlen"], warum: "anfrageGegenPlan: Abweichung der Anfrage zur geplanten Fahrt und Verbrauch gegen das Fahrzeug; geprüfte Belege zum Versand an Lexoffice vorgeschlagen" },
  periode_prognose: { f: ["vorhersagen"], warum: "periodeBefund: Stunden gemessen und bis zum Ende der Periode aus dem Plan vorhergesagt" },
  plan_abdeckung: { f: ["vorhersagen"], warum: "abdeckungBefund: Abdeckung der nächsten Wochen, Bedarf gegen einsetzbare Personen" },
  plan_ersatz_wirkung: { f: ["optimieren", "empfehlen"], warum: "ersatzNachWirkung: für jeden Ausfall die drei Vorschläge des Servers, nach Wirkung gereiht" },
  plan_ablauf: { f: ["ablauf"], warum: "planAblaufBefund prüft die nächste Woche gegen das Modell (angelegt, besetzt, gesendet, zugesagt): Schritt fehlt; verspätet nur die Zusage nach BESTAETIGUNG_FRIST_H oder der Frist plan_bestaetigt" },
  plan_auffaellig: { f: ["auffaellig"], warum: "planAuffaelligBefund vergleicht die geplanten Stunden je Baustelle und je Person mit dem Median der letzten 8 Wochen (Schwellen genannt); ohne Gewohnheit nicht gemessen" },
  antr_tausch_vorschuss: { f: ["simulieren"], warum: "antrBefund rechnet die Wirkung des Tauschs vor der Entscheidung (tauschImpakt: Stunden, schließt/öffnet Fälle)" },
  finanzen_wirtschaftlichkeit: { f: ["vorhersagen"], warum: "wirtschaftBefund: Wirtschaftlichkeit je Baustelle gemessen und vorhergesagt" },
  bilanz_verhindert: { f: ["nachvollziehen"], warum: "verhindertBefund belegt aus Momentaufnahme und Verlauf, welcher Fall vor Schichtbeginn geschlossen wurde" },
  cockpit_stundenkette: { f: ["auffaellig", "optimieren"], warum: "kettenBefund nennt die Ausnahmen der Stundenkette; CockpitKette zeigt Ersatz nach Wirkung für die Ausfälle" },
  gf_kette: { f: ["auffaellig"], warum: "GfKette: der Leitstand im Zahlen-Cockpit — die Kette der Stunde und ihre Ausnahmen, nach Stunden geordnet" },
  nk_wirksamkeit: { f: ["auffaellig"], warum: "wiederkehr: dieselbe Abweichung am selben Objekt nach der gemeldeten Maßnahme wiedergekommen" },
  mappe_ursache: { f: ["verstehen"], warum: "mappeUrsacheBefund: jede Abweichung mit ihrer Ursache (fünf Warum) und dem Glied der Nachweiskette" },
  kontrolle_risiko: { f: ["empfehlen"], warum: "kontrollRisikoBefund reiht die Baustellen nach gemessenem Risiko: Kontrolle zuerst dort" },
  aufgabe_abweichung: { f: ["ablauf", "empfehlen"], warum: "koordAufgabenBefund: Abweichung ohne Aufgabe (Schritt fehlt) vorgeschlagen, Abnahme vorgeschlagen, wenn der Fakt verschwunden ist" },
  aufgaben_wirkung: { f: ["empfehlen"], warum: "aufgabenReiheBefund reiht offene Aufgaben nach der Wirkung ihrer Abweichung" },
  meine_aufgaben_wirkung: { f: ["empfehlen"], warum: "meineAufgabenBefund reiht die eigenen Aufgaben nach Wirkung" },
  verlauf_gedaechtnis: { f: ["nachvollziehen"], warum: "verlaufBefund: Spur eines Objekts nachspielen, Einträge ohne Urheber belegen" },
  verlauf_rueckgaengig: { f: ["nachvollziehen"], warum: "rueckwegBefund: der Rückweg einer Verlaufsspur (Papierkorb, Rücknahme), mit Rückfrage — keine selbstständige Ausführung" },
  speicher_belege: { f: ["ablauf"], warum: "speicherBefund: kein Beleg vor seiner Prüfung freigegeben (Reihenfolge der Schritte)" },
  ziele_ist: { f: [], warum: "zielIst misst das Ist; das zeigt schon die Bande (Sehen) — keine weitere Fähigkeit belegt" },
  diagnose_gesundheit: { f: ["auffaellig"], warum: "diagnoseBefund: veraltete Messungen und Fehler der letzten 24 Stunden" },
  diagnose_vorhersage: { f: ["vorhersagen", "nachvollziehen"], warum: "wochenVorhersage hält die Vorhersage mit Datum und Urheber fest und legt sie nach dem Sonntag gegen das Ist (wer wann was wusste)" },
  msgs_anfragen_wirkung: { f: ["empfehlen"], warum: "msgsBefund reiht offene Anfragen nach der Wirkung ihrer nächsten Schicht" },
  nachricht_aufgabe: { f: ["empfehlen"], warum: "anfrageAufgabe schlägt die Aufgabe vor; angelegt wird sie erst auf Klick (keine Autonomiestufe)" },
  berichte_ursachenkette: { f: ["verstehen"], warum: "berichteBefund: Bericht → Aufgabe → was sie blockiert → wer sie trägt" },
  tagesbericht_vorbelegt: { f: ["empfehlen"], warum: "tagesberichtBefund schlägt den Text des Tages vor; übernommen wird er auf Klick" },
  tagesbericht_ist_checkin: { f: [], warum: "Ist-Zeiten und Check-in sind Inhalt des vorbelegten Berichts — keine eigene Fähigkeit" },
  kosten_zuordnung_vorschlag: { f: ["empfehlen"], warum: "zuordnungBefund: offene Kosten-Zuordnungen vorgeschlagen" },
  kosten_je_baustelle_prognose: { f: ["vorhersagen"], warum: "kostenBefund: Kosten je Einsatztag × geplante Einsatztage" },
  wirtschaftlichkeit_prognose: { f: ["vorhersagen"], warum: "wirtschaftBefund: gemessen und vorhergesagt" },
  defizit_ursache_kette: { f: ["verstehen"], warum: "defizitUrsache sucht die Ursache in der Kette Plan → Einsatz → Kosten → Rechnung" },
  fuhrpark_eingang_fahrzeug: { f: [], warum: "Eingänge an ihrem Fahrzeug zugeordnet — keine weitere Fähigkeit belegt" },
  fuhrpark_fahrten_plan: { f: ["auffaellig"], warum: "fzFahrtenBefund: erfasste Fahrten gegen den Plan, Abweichungen gemeldet" },
  fuhrpark_kosten_prognose: { f: ["vorhersagen"], warum: "fzKostenBefund: Kosten je Fahrzeug gemessen und vorhergesagt" },
  urlaub_wirkung: { f: ["simulieren", "empfehlen"], warum: "urlaubBefund: Schichten und Stunden des Antrags im Plan vor der Entscheidung, mögliche Vertretungen und Optionen" },
  stamm_nachweis_ein_austritt: { f: ["vorhersagen", "ablauf"], warum: "stammBefund: Nachweise gegen den künftigen Plan; Eintritt mit offener Aufnahme (Schritt fehlt)" },
  nachweis_gegen_plan: { f: ["vorhersagen"], warum: "nachweisBefund: jeder Nachweis gegen den Tag seiner künftigen Schicht, bevor er abläuft" },
  unterweisung_vor_schicht: { f: ["vorhersagen"], warum: "unterweisungBefund: abgelaufene Unterweisung vor der künftigen Schicht" },
  psa_vor_schicht: { f: ["vorhersagen"], warum: "psaBefund: Quittung gegen den Tag der künftigen Schicht, Lager unter Mindestbestand" },
  vorsorge_vor_schicht: { f: ["vorhersagen"], warum: "Fällige Vorsorge gegen den Tag der künftigen Schicht (nur Datum)" },
  notation_fakten: { f: ["auffaellig", "nachvollziehen"], warum: "NotationFakten zeigt die offenen und geschlossenen Fakten der Schicht mit Frist und Regel (erste_am, letzte_am, geschlossen_am)" },
  dokumentation_objekt: { f: [], warum: "Dokumentation an ihrem Objekt — keine weitere Fähigkeit belegt" },
  datencenter_eingang_objekt: { f: ["empfehlen"], warum: "datencenterBefund schlägt die offene Anfrage vor, die das Dokument erfüllt; geschlossen wird auf Knopfdruck" },
  abwesenheit_ersatz: { f: ["optimieren", "simulieren"], warum: "ersatzBefund: Ersatz mit gleicher Funktion vorgeschlagen, mit gemessener Wirkung (freie Stunden, Nachweis, Fahrt, Bett) vor der Entscheidung" },
  aushang_vor_schicht: { f: ["ablauf"], warum: "Aushang ohne Lesebestätigung vor der Schicht gemeldet (Schritt fehlt)" },
});

/**
 * Comportements codés montés sur un écran SANS que la phrase du chapitre 6 les annonce (donc hors VERHALTEN_JE_VIEW).
 * `beweis` : la preuve d'hôte, vérifiée par le banc (le fichier contient `enthaelt`, entre `nach` et `bis` si donnés).
 */
export const ZUSATZ_JE_VIEW = Object.freeze({
  unbest: Object.freeze({
    ids: Object.freeze(["abwesenheit_ersatz", "aushang_vor_schicht"]),
    beweis: Object.freeze([
      { datei: QUELLE.app, enthaelt: '{view==="unbest"&&(week?<><BestaetigungsStand week={week} statusMap={ub.statusMap} antraege={props.antraege}/><UnbestaetigtBoard ' },
      { datei: QUELLE.app, enthaelt: 'import UnbestaetigtBoard from "../modules/bestaetigung/components/UnbestaetigtBoard.jsx"' },
      { datei: "src/modules/bestaetigung/components/UnbestaetigtBoard.jsx", enthaelt: 'import { ErsatzZwilling } from "../../zwillingRegler/verhalten/AlarmZwilling.jsx"' },
      { datei: "src/modules/bestaetigung/components/UnbestaetigtBoard.jsx", enthaelt: "<ErsatzZwilling " },
      { datei: "src/modules/bestaetigung/components/UnbestaetigtBoard.jsx", enthaelt: 'import { AushangVorSchicht } from "../../zwillingRegler/verhalten/AushangVorSchicht.jsx"' },
      { datei: "src/modules/bestaetigung/components/UnbestaetigtBoard.jsx", enthaelt: "<AushangVorSchicht " },
    ]),
  }),
});

/** Où l'aperçu d'impact (ImpaktVorschau, clé zwilling:modul_band_1213) est posé, avec la preuve de l'écran hôte. */
export const IMPAKT_JE_VIEW = Object.freeze({
  plan: Object.freeze({
    geste: "plan_senden", datei: "src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx", text: "Plan senden",
    beweis: Object.freeze([
      { datei: QUELLE.app, enthaelt: '{view==="plan"&&<PlanEdit ' },
      { datei: QUELLE.app, nach: "function PlanEdit(", bis: "\nfunction ", enthaelt: "<PlanSendenZeile " },
      { datei: QUELLE.app, enthaelt: 'PlanSendenZeile, { PlanNichtGesendetHinweis } from "../modules/einsatzsteuerung/components/PlanSendenKnopf.jsx"' },
      { datei: "src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx", enthaelt: '<ImpaktVorschau geste="plan_senden"' },
    ]),
  }),
  unbest: Object.freeze({
    geste: "bestaetigung", datei: "src/modules/bestaetigung/components/UnbestaetigtBoard.jsx", text: "Rückmeldung erfassen",
    beweis: Object.freeze([
      { datei: QUELLE.app, enthaelt: '{view==="unbest"&&(week?<><BestaetigungsStand week={week} statusMap={ub.statusMap} antraege={props.antraege}/><UnbestaetigtBoard ' },
      { datei: "src/modules/bestaetigung/components/UnbestaetigtBoard.jsx", enthaelt: '<ImpaktVorschau geste="bestaetigung"' },
    ]),
  }),
  antr: Object.freeze({
    geste: "tausch", datei: "src/modules/antraege/components/SonstigeAntraegeBereich.jsx", text: "Schichttausch",
    beweis: Object.freeze([
      { datei: QUELLE.app, nach: '{view==="antr"&&<>', bis: "</>}", enthaelt: "<SonstigeAntraegeBereich " },
      { datei: QUELLE.app, enthaelt: 'import("../modules/antraege/components/SonstigeAntraegeBereich.jsx")' },
      { datei: "src/modules/antraege/components/SonstigeAntraegeBereich.jsx", enthaelt: '<ImpaktVorschau geste="tausch"' },
    ]),
  }),
});

const OHNE_BAND = "nicht anwendbar: keine Bande — der Schirm ist selbst eine Ansicht des Zwillings; diese Matrix prüft nur Bande und Verhalten des Kapitels 6";
const HANDELN_GEPLANT = "Auf diesem Schirm führt der Zwilling nichts nach Autonomiestufe aus: die beste Aktion der Bande öffnet nur ihre Stelle, und keine hat eine Schreibung des Moduls mit sicherem Rückweg und eine Katalogzeile mit Stufe in der einen Hand (verhalten/bandHandeln.js, Schalter zwilling:band_handeln_1213; die Autonomiestufen gelten für Ketten, Daueraufträge und Netz, lib/ketten/eineHand.js).";
const ANTWORTEN_GEPLANT = "„Frage an Josan“ steht im Josan-Knopf der App-Hülle (für Profile mit Assistent); Üben auf einer Kopie ist nicht belegt — die Fähigkeit zählt erst mit beiden.";
/** Z1 (13.12) : « Antworten » est belegt (AssistentFrage dans le tiroir Josan de chaque écran, profils avec Assistent),
 *  « Üben auf einer Kopie » ne l'est pas : la capacité compte à MOITIÉ (`halb`), jamais comme ✓. */
export const ANTWORTEN_QUELLE = "src/modules/smart/components/JosanTiroir.jsx";
const ANTWORTEN_HALB = Object.freeze({ da: false, halb: true, grund: "halb", quelle: ANTWORTEN_QUELLE,
  wie: "Antworten: „Frage an Josan“ (AssistentFrage) im Josan-Tiroir jedes Schirms, für Profile mit Assistent; Üben auf einer Kopie: geplant", hinweis: ANTWORTEN_GEPLANT });

/** Les comportements codés d'une vue (annoncés par la phrase, plus ZUSATZ), sans `band`. */
export function verhaltenDerAnsicht(view) {
  const ids = [...(VERHALTEN_JE_VIEW[view] || []), ...((ZUSATZ_JE_VIEW[view] && ZUSATZ_JE_VIEW[view].ids) || [])];
  return [...new Set(ids)].filter((id) => id !== "band" && VERHALTEN[id] && VERHALTEN[id].codiert === true);
}

/** Les belege de la bande et de l'aperçu d'impact pour (vue, capacité). */
function bandBelege(view, m, fid) {
  const lohn = m.schutz === "lohn";
  const b = [];
  if (fid === "sehen") b.push({ art: "bande", quelle: QUELLE.gesten, wie: lohn ? "Bande: nur der Fortschritt — Zahl der Blockaden, ohne Person und Betrag" : "Bande: wartende Punkte des Schirms, der schwerste, Stunden im Spiel (bandStand)" });
  if (fid === "verstehen") b.push({ art: "bande", quelle: QUELLE.gesten, wie: lohn ? "Bande: „Warum?“ an jedem Punkt, ohne erstes Ereignis (Lohnschutz)" : "Bande: „Warum?“ an jedem Punkt, Ursachenkette bis zum ersten Ereignis (warumKette)" });
  if (fid === "empfehlen") b.push({ art: "bande", quelle: QUELLE.band, wie: "Bande: „Zuerst“ — der erste Punkt nach Wirkung öffnet seine Stelle" });
  if (fid === "simulieren" && m.simulator) b.push({ art: "simulator", quelle: QUELLE.band, wie: `Bande: „${m.simulator.text}“ (wenn das Profil ${m.simulator.view} erreicht)` });
  if (fid === "simulieren" && wasWaereViews().includes(view)) b.push({ art: "was_waere", quelle: QUELLE.wasWaere, wie: `Bande: „Was wäre wenn?“ auf dem Schirm — ${WAS_WAERE_JE_ANSICHT[view].arten.map((a) => ART_NAME[a]).join(", ")}; gemeinsamer Simulator auf einer Kopie, nichts wird geändert (Schalter zwilling:was_waere_ueberall_1213)` });
  if (fid === "simulieren" && IMPAKT_JE_VIEW[view]) b.push({ art: "impakt", quelle: IMPAKT_JE_VIEW[view].datei, wie: `Wirkungsvorschau vor „${IMPAKT_JE_VIEW[view].text}“` });
  if (fid === "nachvollziehen" && !lohn && Array.isArray(m.faden) && m.faden.length) b.push({ art: "faden", quelle: QUELLE.band, wie: `Bande: „Verbunden“ — der Faden von ${m.faden.map((f) => (f === "schicht" ? "Schicht" : "Baustelle")).join(" und ")}` });
  if (fid === "lernen" && IMPAKT_JE_VIEW[view]) b.push({ art: "impakt", quelle: QUELLE.impakt, wie: `Wirkungsvorschau vor „${IMPAKT_JE_VIEW[view].text}“: die Lektion aus der Erfahrung, die hier gilt (Schwellen korrigiert sie nicht)` });
  return b;
}

/** Pour une vue de MODUL_KARTE : { [capacité]: { da: true, quelle, wie, belege } | { da: false, grund, hinweis? } }. */
export function faehigkeitenDerAnsicht(view) {
  const m = MODUL_KARTE[view];
  if (!m) return null;
  const out = {};
  if (m.ohneBand) {
    for (const fid of FAEHIGKEIT_IDS) out[fid] = Object.freeze({ da: false, grund: OHNE_BAND });
    return Object.freeze(out);
  }
  const ids = verhaltenDerAnsicht(view);
  for (const fid of FAEHIGKEIT_IDS) {
    const belege = bandBelege(view, m, fid);
    if (fid === "handeln" && bandHandelnViews().includes(view)) belege.push({ art: "handeln", quelle: "src/modules/zwillingRegler/verhalten/bandHandeln.js", wie: `Bande: „Zuerst“ läuft selbst ab Stufe 3 der Katalogzeile (eine Hand), einmal, im Verlauf, mit Rückgängig — ${Object.entries(BAND_HANDLUNGEN).filter(([, h]) => h.views && h.views.includes(view)).map(([r, h]) => h.text || r).join(", ")}` });   // Z1 Fähigkeit 9 : au tour 3 (13.12), seule ln (ln_unterschrift_fehlt, ligne de l'action rattachée art='band')
    for (const id of ids) {
      const t = VERHALTEN_FAEHIGKEITEN[id];
      if (t && t.f.includes(fid)) belege.push({ art: "verhalten", id, quelle: VERHALTEN[id].datei, wie: `Verhalten ${id}: ${t.warum}` });
    }
    if (belege.length) out[fid] = Object.freeze({ da: true, quelle: belege[0].quelle, wie: belege.map((b) => b.wie).join(" · "), belege: Object.freeze(belege) });
    else if (fid === "handeln") out[fid] = Object.freeze({ da: false, grund: "geplant", hinweis: HANDELN_GEPLANT });
    else if (fid === "antworten") out[fid] = ANTWORTEN_HALB;   // Z1 (13.12) : « répondre » compte à moitié ; « Üben » n'est pas coché tant qu'il n'existe pas
    else out[fid] = Object.freeze({ da: false, grund: "geplant" });
  }
  return Object.freeze(out);
}

/** La matrice entière : { [vue de MODUL_KARTE]: faehigkeitenDerAnsicht(vue) }. */
export function faehigkeitenJeAnsicht() {
  return Object.freeze(Object.fromEntries(Object.keys(MODUL_KARTE).map((v) => [v, faehigkeitenDerAnsicht(v)])));
}

/** Totaux : { jeAnsicht: { vue: n }, jeFaehigkeit: { capacité: n }, ansichten (avec bande), gesamt }. */
export function faehigkeitenSummen(matrix = faehigkeitenJeAnsicht()) {
  const jeAnsicht = {}, jeFaehigkeit = Object.fromEntries(FAEHIGKEIT_IDS.map((f) => [f, 0]));
  for (const [v, z] of Object.entries(matrix)) {
    jeAnsicht[v] = FAEHIGKEIT_IDS.filter((f) => z[f].da).length;
    for (const f of FAEHIGKEIT_IDS) if (z[f].da) jeFaehigkeit[f] += 1;
  }
  const halbJeFaehigkeit = Object.fromEntries(FAEHIGKEIT_IDS.map((f) => [f, Object.values(matrix).filter((z) => z[f].halb).length]));
  const ansichten = Object.keys(matrix).filter((v) => !MODUL_KARTE[v].ohneBand).length;
  return { jeAnsicht, jeFaehigkeit, halbJeFaehigkeit, ansichten, gesamt: Object.values(jeAnsicht).reduce((a, b) => a + b, 0) };
}
