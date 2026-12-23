// ============================================================
//  23.12.2026 · A5-MITTEILUNGEN — ce que l'app sait dire d'une sorte de cloche (INFO-STANDARD.md) : la suite si personne ne fait rien
//  (`folge`), le geste (`tun`), d'où elle le sait (`woher`). Des faits de l'app, jamais une estimation : une suite incertaine se tait.
//  `ma` : la même sorte, chez le Mitarbeiter (elle remplace mot par mot ce qu'elle nomme). `entfaellt` : la Schicht n'a plus lieu pour lui.
//  Lu par infoStandard1223.js, sous la clé `glocke:info_standard_1223`. Fiche : docs/schalter/glocke-info-standard-1223.md
// ============================================================
import { prioNorm } from "./logic.js";

const t = (v) => String(v ?? "").trim();
const PLATZ = "der Platz fehlt auf der Baustelle", BEST = "aus der Bestätigung", MA = "aus der App der Person", PLAN = "aus dem Wochenplan";
const AUFGABE = "aus den Aufgaben", ANTRAG = "aus dem Antrag", TANK = "aus dem Tankkonto", LN = "aus dem Leistungsnachweis", FZ = "aus dem Fuhrpark", FG = "aus der Fahrgemeinschaft", MAT = "aus der Materialausgabe";
const ENTFAELLT = "nichts, du musst dort nicht arbeiten", BELEG = "der Tankbeleg fehlt weiter", TUEV = "ohne gültigen TÜV darf das Fahrzeug nicht fahren";
export const SORTEN = Object.freeze({
  ma_notfall: { folge: "die Person bleibt ohne Hilfe", tun: "sofort anrufen", woher: MA },
  ma_absage: { folge: PLATZ, tun: "Ersatz einteilen", woher: MA },
  ma_problem: { folge: "die Person bleibt ohne Antwort", tun: "antworten", woher: MA },
  abwesenheit_konflikt: { folge: PLATZ, tun: "Ersatz einteilen", woher: "aus dem Antrag und dem Wochenplan" },
  schicht_zuweisung: { folge: "ohne deine Antwort weiß die Einsatzleitung nicht, ob du kommst", tun: "bestätigen oder ablehnen", woher: PLAN },
  schicht_aenderung: { folge: "die Schicht gilt als nicht bestätigt", tun: "neu bestätigen", woher: PLAN },
  schicht_problem: { folge: "die Schicht bleibt als Problem im Plan", tun: "die Schicht im Plan klären", woher: PLAN },
  antrag_neu: { folge: "die Person bekommt keine Entscheidung", tun: "Antrag entscheiden", woher: "aus dem Antrag" },
  antrag_rueckfrage: { folge: "über den Antrag wird nicht entschieden", tun: "Rückfrage beantworten", woher: "aus dem Antrag" },
  au_fehlt: { folge: "die Krankmeldung bleibt ohne Bescheinigung", tun: "AU nachreichen", woher: "aus der Krankmeldung" },
  au_eingegangen: { tun: "AU ansehen", woher: "aus der hochgeladenen Bescheinigung" },
  dokument_ablauf: { folge: "nach dem Ablauf fehlt der Nachweis", tun: "neues Dokument hochladen", woher: "aus der Personalakte" },
  dokument_angefordert: { folge: "der Nachweis fehlt weiter in der Akte", tun: "Dokument hochladen", woher: "aus der Personalakte" },
  kraftstoff_anfrage: { folge: "die Person kann nicht tanken", tun: "Anfrage entscheiden", woher: "aus der Anfrage" },
  kraftstoff_rueckzahlung: { folge: "die Rückzahlung steht weiter aus", tun: "Rückzahlung klären", woher: "aus dem Tankkonto" },
  kraftstoff_belegverlust: { folge: "der Tankbeleg fehlt weiter", tun: "Tankbeleg einreichen", woher: "aus dem Tankkonto" },
  ln_klaerung: { folge: "die Frage zur Schicht bleibt ohne Antwort", tun: "Frage beantworten", woher: "aus dem Leistungsnachweis" },
  ln_abgelehnt: { folge: "der Leistungsnachweis zählt noch nicht", tun: "Leistungsnachweis korrigieren", woher: "aus der Prüfung" },
  material_rueckgabe_faellig: { folge: "das Material fehlt im Lager", tun: "Material zurückgeben", woher: "aus der Materialausgabe" },
  material_geplant: { folge: "das Material ist nicht vorbereitet", tun: "Material vorbereiten", woher: PLAN },
  kraftstoff_freigabe: { woher: "aus der Kraftstoff-Freigabe" }, postfach_eingang: { tun: "Foto ansehen", woher: "aus dem Baustellen-Postfach" },
  // Chat und Aushang
  chat_nachricht: { tun: "Nachricht lesen", woher: "aus dem Chat" }, dispo_nachricht: { tun: "Nachricht lesen", woher: "aus dem Chat" },
  mitteilung: { tun: "Nachricht lesen", woher: "von der Disposition" }, anschlag: { tun: "Aushang lesen", woher: "vom Schwarzen Brett" },
  // Schicht des Mitarbeiters
  schicht_entfernt: { ma: { tun: ENTFAELLT, entfaellt: true }, woher: PLAN }, baustelle_storniert: { ma: { tun: ENTFAELLT, entfaellt: true }, woher: PLAN }, baustelle_geloescht: { ma: { tun: ENTFAELLT, entfaellt: true }, woher: PLAN },
  schicht_uhrzeit_geaendert: { tun: "neue Uhrzeit beachten", woher: PLAN }, schicht_nicht_durchgefuehrt: { tun: "bei der Einsatzleitung melden, wenn das nicht stimmt", woher: "aus der Durchführung" },
  // Aufgaben
  aufgabe_zugewiesen: { folge: "die Aufgabe bleibt liegen", tun: "Organisation vorschlagen", woher: AUFGABE }, aufgabe_organisation: { tun: "Vorschlag beantworten", woher: AUFGABE },
  aufgabe_unzureichend: { folge: "die Aufgabe gilt nicht als erledigt", tun: "nachbessern und erneut melden", woher: AUFGABE }, aufgabe_rueckmeldung: { folge: "die Aufgabe bleibt ohne Urteil", tun: "Ergebnis ansehen und beurteilen", woher: AUFGABE },
  // Anträge, Tausch, Urlaub
  antrag_entschieden: { woher: "aus der Entscheidung zu deinem Antrag" }, einsatz_freigabe_angefordert: { folge: "die Freigabe bleibt ohne Entscheidung", tun: "Freigabe entscheiden", woher: "aus dem Urlaubsantrag und dem Wochenplan" },
  tausch_anfrage: { folge: "der Tausch kommt nicht zustande", tun: "zusagen oder absagen", woher: ANTRAG }, tausch_kollege: { woher: "aus der Antwort deines Kollegen" },
  tausch_entscheiden: { folge: "der Plan bleibt, wie er ist", tun: "Tausch entscheiden", woher: ANTRAG }, tausch_umsetzen: { folge: "im Plan steht weiter die alte Einteilung", tun: "Tausch im Plan eintragen", woher: ANTRAG },
  // Fahrt und Fahrzeug
  fahrgemeinschaft_fahrer_fehlt: { folge: "die Mitfahrer haben keinen Fahrer", tun: "neuen Fahrer setzen", woher: FG }, fahrgemeinschaft_fahrer_ausgefallen: { ma: { tun: "auf die neue Einteilung warten" }, woher: FG },
  fz_tuev: { folge: TUEV, tun: "TÜV-Termin machen", woher: FZ }, fahrzeug_tuev: { folge: TUEV, tun: "TÜV-Termin machen", woher: FZ },
  fz_fuehrerschein: { folge: "ohne gültigen Führerschein darf die Person nicht fahren", tun: "neuen Führerschein verlangen", woher: "aus den Führerscheindaten", ma: { folge: "ohne gültigen Führerschein darfst du nicht fahren", tun: "neuen Führerschein vorlegen" } },
  // Tankbeleg
  tankbeleg_fehlt: { folge: BELEG, tun: "Tankbeleg einreichen", woher: TANK }, tankbeleg_abgelehnt: { folge: BELEG, tun: "neuen Tankbeleg einreichen", woher: "aus der Prüfung" },
  tankbeleg_mahnung: { folge: BELEG, tun: "bei der Person nachfragen", woher: TANK, ma: { tun: "Tankbeleg einreichen" } }, tankbeleg_eingereicht: { folge: "der Tankbeleg bleibt ohne Entscheidung", tun: "Tankbeleg annehmen oder ablehnen", woher: "aus dem eingereichten Tankbeleg" },
  // Leistungsnachweis und Projekt
  ln_angefordert: { folge: "der Leistungsnachweis fehlt weiter", tun: "Leistungsnachweis senden", woher: "aus der Anfrage des Büros" }, ln_unterschrift_angefordert: { folge: "der Leistungsnachweis bleibt ohne Unterschrift", tun: "Unterschrift nachtragen", woher: LN },
  ln_eskalation: { folge: "der Leistungsnachweis bleibt abgelehnt", tun: "Leistungsnachweis klären", woher: LN }, ln_abgelehnt_eskalation: { folge: "der Leistungsnachweis bleibt abgelehnt", tun: "Leistungsnachweis klären", woher: LN },
  mehrleistung_gemeldet: { folge: "die Mehrleistung bleibt ohne Bestätigung", tun: "Mehrleistung bestätigen", woher: "von der Baustelle" }, nachtrag_eingereicht: { folge: "der Nachtrag bleibt ohne Entscheidung", tun: "Nachtrag entscheiden", woher: "aus dem Projekt" },
  nichtkonformitaet_qm_neu: { folge: "die Abweichung bleibt ohne Bewertung", tun: "Abweichung bewerten", woher: "aus der gemeldeten Abweichung" },
  // Material und Unterkunft
  material_bestand_niedrig: { folge: "der Bestand bleibt unter dem Mindestbestand", tun: "nachbestellen", woher: "aus dem Lagerbestand" }, material_nicht_erhalten: { folge: "das Material fehlt weiter", tun: "Material nachliefern", woher: MAT },
  material_verlust_ma: { folge: "der Verlust bleibt ohne Entscheidung", tun: "Verlust entscheiden", woher: MA }, unterkunft_problem: { folge: "das Problem in der Unterkunft bleibt", tun: "Problem beheben lassen", woher: MA },
  // Zeit und Person
  zeitbefund_gemeldet: { folge: "die Anwesenheit bleibt ungeklärt", tun: "Anwesenheit einordnen", woher: MA }, ist_abweichung: { folge: "Ist und Soll bleiben verschieden", tun: "Abweichung klären", woher: "aus den gemeldeten Zeiten" },
  stellungnahme_offen: { folge: "deine Sicht fehlt", tun: "kurz schildern, was war", woher: "aus der Anfrage des Büros" }, verfuegbarkeit_anfrage: { tun: "Verfügbarkeit eintragen", woher: "aus der Anfrage der Disposition" },
  schulung_zugewiesen: { tun: "Schulung ansehen", woher: "aus der Schulungsplanung" }, unterlage_angefordert: { folge: "nach dem Ablauf fehlt der Nachweis", tun: "neues Dokument hochladen", woher: "aus der Personalakte" },
});
/** Ce que l'app sait de CETTE cloche. Une sorte non décrite : rien. */
export function sorteVon(n) {
  if (n.typ === "zuweisung_status") return prioNorm(n.prioritaet) === "info" ? { woher: BEST } : /ist noch unsicher/.test(t(n.text))
    ? { folge: "niemand weiß, ob die Person kommt", tun: "nachfragen", woher: BEST } : { folge: PLATZ, tun: "Ersatz einteilen", woher: BEST };
  if (n.typ === "abwesenheit_konflikt" && t(n.an).startsWith("ma:")) return { tun: "nichts, du musst nicht antreten", woher: "aus deiner Abwesenheit" };
  const so = SORTEN[n.typ] || {}; return t(n.an).startsWith("ma:") && so.ma ? { ...so, ...so.ma } : so;
}
