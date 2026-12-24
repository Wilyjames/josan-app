// ============================================================
//  W4 · RECHTE-EINHEIT (27.10.2026) — LE CATALOGUE DE TOUS LES DROITS.
//
//  Ordre du Inhaber : « on doit pouvoir vraiment einstellen et régler tous les
//  droits sans problèmes ». Chaque droit a un NOM (la clé de
//  `public.role_permissions`), un groupe, une sorte (lesen / schreiben /
//  ansicht / sonder) et une phrase allemande qui dit ce qu'il ouvre.
//
//  Le STANDARD de chaque droit est lu dans les listes du code (roles.js) :
//  c'est l'« Alt » de la bascule, semé 1:1 par la migration
//  20261028030000_w4_rechte_einheit.sql (banc w4-rechte-einheit : Alt = Neu
//  par rôle et par clé). Les droits purement serveur (`plan.write`,
//  `lohn.select`…) n'ont pas de standard ici : leur vérité est la table.
// ============================================================
import {
  SCHREIB_BEREICHE, ALLE_PROFILE, DISPO_ALLOW, unentziehbar, BILANZ_SECS, ROLE_TOPICS, TOPICS,
  DARF_RECHTE_AENDERN, BETRIEBSREGELN_ROLLEN, LOHN_JE_PERSON, MITARBEITER_WRITE_SERVER, DOKUMENTREGEL_ROLLEN,
} from "./roles.js";
import { ANSICHT_BRAUCHT } from "./rechteSpeicher.js";
export { ANSICHT_BRAUCHT };

/** Les menus de la Disposition (NAVG, legacy/App.jsx) : vue → [libellé, groupe]. */
export const ANSICHT_LABEL = Object.freeze({
  lage: ["Lage", "Smart"], assistent: ["Wily", "Smart"], entscheidungen: ["Entscheidungen", "Smart"],
  gfcockpit: ["Zahlen-Cockpit", "Geschäftsführung"], berichte: ["Berichte", "Geschäftsführung"],
  koord: ["Koordination", "Koordination"], todosall: ["Alle Aufgaben", "Koordination"], ziele: ["Ziele", "Koordination"],
  ueberwachung: ["Überwachung", "Koordination"], cockpit: ["Cockpit", "Steuerung"], monat: ["Monat & Statistik", "Steuerung"],
  finanzen: ["Kosten & Erlöse", "Steuerung"], rentab: ["Rentabilität je Baustelle", "Statistik"],
  statzuord: ["Kosten-Zuordnung", "Statistik"], statkosten: ["Kostenmodell", "Statistik"], defizit: ["Wirtschaft", "Statistik"],
  plan: ["Wochenplan", "Planung"], quartal: ["Wochen-Übersicht", "Planung"], bilanz: ["Wochenbilanz", "Planung"],
  postfach: ["Baustellen-Postfach", "Planung"], datencenter: ["Datencenter", "Planung"], fuel: ["Kraftstoff", "Kraftstoff"],
  material: ["Material", "Material"], matverfolgung: ["Material-QR", "Material"], ln: ["Leistungsnachweise", "Leistungsnachweise"],
  notation: ["Notation & Stellungnahme", "Planung"], wa: ["WhatsApp", "Kommunikation"], unbest: ["Bestätigungen", "Kommunikation"],
  durchfuehrung: ["Durchführung", "Kommunikation"], msgs: ["Mitteilungen", "Kommunikation"], antr: ["Anträge", "Kommunikation"],
  abwesenheiten: ["Abwesenheiten", "Kommunikation"], todos: ["Meine Aufgaben", "Koordination"],
  unterkunft: ["Unterkunft", "Unterkunft & Fahrten"], fahrgemeinschaft: ["Fahrgemeinschaft", "Unterkunft & Fahrten"],
  fzliste: ["Fahrzeugliste", "Fuhrpark"], fzzuord: ["Auto ↔ Mitarbeiter", "Fuhrpark"], fzprotokoll: ["Übergabe-Protokolle", "Fuhrpark"],
  fzpostfach: ["Fahrzeugpostfach", "Fuhrpark"], fzfuehrerschein: ["Führerscheine", "Fuhrpark"], fzadac: ["ADAC", "Fuhrpark"],
  fzwartung: ["TÜV & Wartung", "Fuhrpark"], fzereignis: ["Ereignisse", "Fuhrpark"], fzfahrten: ["Fahrten je Fahrzeug", "Fuhrpark"],
  fzversicherung: ["Versicherung", "Fuhrpark"], fzkosten: ["Kfz-Kosten", "Fuhrpark"], fzteam: ["Fahrzeuge meines Teams", "Fuhrpark"],   // fzteam (12.11.2026, PROPRIÉTAIRE, DECISIONS.md:47) : Teamleiter, LECTURE
  dokumente: ["Dokumente & Scheine", "Personal & Kosten"], schulungen: ["Schulungen", "Personal & Kosten"],
  urlaubverw: ["Urlaub", "Personal & Kosten"], bestaetigungen: ["Bestätigungen (Personal)", "Personal & Kosten"],
  kosten: ["Kosten", "Personal & Kosten"], psakleidung: ["PSA & Kleidung", "Personal & Kosten"],
  medizinisch: ["Medizin. Unterlagen", "Personal & Kosten"], lohnauto: ["Lohn (automatisch)", "Lohn"],
  lohn: ["Lohnabrechnungen", "Lohn"], lohnmonat: ["Lohn-Monat", "Lohn"], loehne: ["Stundenlöhne", "Lohn"],
  speicher: ["Speicher", "System"], stamm: ["Stammdaten", "Verwaltung"], projekte: ["Projekte & Nachträge", "Projekte"],
  qmcockpit: ["QM-Übersicht", "Qualität"], abweichungen: ["Abweichungen & Maßnahmen", "Qualität"],
  auditmappe: ["Audit-Mappe", "Qualität"], dokumentation: ["Dokumentation", "Protokoll"],
  verlauf: ["Verlauf (wer hat was getan)", "Protokoll"], diagnose: ["System-Health", "System"],
  konto: ["Mein Konto", "Team"], showroom: ["Showroom", "Team"],
});

/** Les neuf blocs de la Wochenbilanz (legacy/App.jsx, `showSec`). */
export const BILANZ_BLOCK_LABEL = Object.freeze({
  "01": "Wochenübersicht", "02": "Stunden pro Funktion", "03": "Mitarbeiter der Woche",
  "04": "Kraftstoff (Euro-Beträge)", "05": "Alle Einsätze pro Tag", "06": "Material im Einsatz",
  "07": "Ohne Leistungsnachweis", "08": "Ohne Rechnungsfreigabe", "09": "Doppelschichten",
});

/** Groupe d'un domaine d'écriture (pour l'écran : un domaine = une ligne). */
const BEREICH_GRUPPE = {
  plan: "Planung", material: "Material", fuhrpark: "Fuhrpark", bestaetigung: "Kommunikation", durchfuehrung: "Kommunikation",
  zeitbefund: "Lohn", nachtrag: "Projekte", nachtrag_entscheiden: "Projekte", abschluss: "Lohn", ln: "Leistungsnachweise",
  ln_anforderung: "Leistungsnachweise", einsatz_freigabe: "Planung", buero: "Lohn", kraftstoff: "Kraftstoff",
  tankbeleg_zuordnung: "Kraftstoff", unterkunft: "Unterkunft & Fahrten", fahrgemeinschaft: "Unterkunft & Fahrten",
  dateien: "Kommunikation", anschlaege: "Kommunikation", chat_gruppen: "Kommunikation", kosten: "Statistik", erloes_zuordnung: "Statistik", lohnkosten_ablage: "Statistik", entscheidung: "Smart",
  entscheidung_vorschlag: "Smart", lohn: "Lohn", lohn_abzuege: "Lohn", lohn_export: "Lohn", berichte_lesen: "Geschäftsführung",
  dokumentation: "Protokoll", antraege: "Kommunikation", abwesenheit: "Kommunikation", nachrichten: "Kommunikation",
  sakra: "Kommunikation", koordination: "Koordination", ziele: "Koordination", notation: "Planung", projekte: "Projekte",
  akte: "Personal & Kosten", "dokument-senden": "Kommunikation", qm_freigabe: "Qualität", nachfassen: "Qualität",
  dokument_archivieren: "Leistungsnachweise", nichtkonformitaet_melden: "Qualität", nichtkonformitaet: "Qualität",
  nichtkonformitaet_massnahme: "Qualität", nichtkonformitaet_abschluss: "Qualität", audit_mappe: "Qualität",
  kette: "Koordination", erfahrung: "Koordination", verlauf: "Protokoll", verwaltung: "Personal & Kosten", urlaubkonto: "Personal & Kosten", stammdaten_import: "Personal & Kosten",
  meldungen: "Kommunikation", lesequittung: "Kommunikation",
};

/** Les droits SPÉCIAUX : une décision qui n'est ni un menu ni un domaine. */
export const SONDERRECHTE = Object.freeze([
  { recht: "rechte.write", gruppe: "Rechte", label: "Rechte ändern",
    erklaerung: "Darf diese Rechte-Tabelle ändern. Nur der Administrator — fest, in der Tabelle nicht einstellbar (Inhaber-Entscheid 27.10.2026).",
    standard: DARF_RECHTE_AENDERN },
  { recht: "sonder.betriebsregeln", gruppe: "Rechte", label: "Betriebsregeln einstellen",
    erklaerung: "Stellt die Betriebsregeln in den Stammdaten ein: eigene Funktionen, Doppelfunktionen, Kombinationen, Vorschau-Horizont.",
    standard: BETRIEBSREGELN_ROLLEN },
  { recht: "sonder.vollzugriff", gruppe: "Rechte", label: "Voller Zugriff (Administrator-Ebene)",
    erklaerung: "Sieht und bedient die Administrator-Funktionen der Oberfläche (Zugänge, Hausstandard, Sicherungen).",
    standard: ["master", "chefin"] },
  { recht: "sonder.verdienst_je_person", gruppe: "Lohn", label: "Verdienst € je Person sehen",
    erklaerung: "Sieht Lohn- und Verdienstbeträge in Euro für einzelne Personen. Stunden je Person und Kosten je Baustelle bleiben für die anderen sichtbar.",
    standard: LOHN_JE_PERSON },
  { recht: "sonder.verdienst_eigen", gruppe: "Lohn", label: "Eigenen Verdienst in € sehen (Mitarbeiter-App) — ohne Wirkung",
    erklaerung: "Ohne Wirkung : kein Bildschirm liest dieses Recht. Der Mitarbeiter sieht keine eigenen €-Beträge.",
    standard: ["mitarbeiter"] },   // FAUTE-A2-droits-03 (13.11.2026) : Haken mort (aucun lecteur) ; standard [] SEULEMENT sous l'interrupteur rechte:verdienst_eigen_leer (fin de fichier) ; label/erklaerung : texte neuf porté par la migration nommée dans TEXT_NACH_W4 (scripts/w4/rechte-saat.mjs), bloc W4 byte-égal
  { recht: "mitarbeiter.write", gruppe: "Personal & Kosten", label: "Mitarbeiter-Stammdaten pflegen",
    erklaerung: "Legt Mitarbeiter-Fichen an und ändert sie (Name, Telefon, Adresse, Funktionen). Prüft der Server.",
    standard: MITARBEITER_WRITE_SERVER },
  { recht: "sonder.mitarbeiter_einladen", gruppe: "Personal & Kosten", label: "Mitarbeiter-Zugang einladen",
    erklaerung: "Darf einem Mitarbeiter einen App-Zugang schicken (nie einen Dispositions-Zugang).",
    standard: ["master", "chefin", "verwaltung"] },
  { recht: "sonder.dokumentregel", gruppe: "Personal & Kosten", label: "Sperrregel für Nachweise ändern",
    erklaerung: "Entscheidet, ob ein fehlender Nachweis einen Mitarbeiter für die Planung sperrt.",
    standard: DOKUMENTREGEL_ROLLEN },
  // 14.11.2026 · GF-11 (t41) : la part client de 20261113433297 (texte, standard, art sonder, groupe Fuhrpark) ; lecteur modules/fuhrpark/reparaturFreigabe.js
  { recht: "sonder.reparatur_freigeben", gruppe: "Fuhrpark", label: "Reparatur freigeben",
    erklaerung: "Gibt eine Reparatur-Rechnung des Fuhrparks frei oder lehnt sie mit Grund ab. Erst danach kann der Fuhrpark die Reparatur als erledigt schließen.",
    standard: ["master", "chefin"] },
  { recht: "sonder.fuehrerschein_pflegen", gruppe: "Fuhrpark", label: "Führerscheine pflegen",
    erklaerung: "Trägt Führerscheine ein, ändert Klassen und Ablaufdaten.",
    standard: ["master", "fuhrpark", "chefin"] },   // 27.10.2026 : = porteurs de fuhrpark.write (20261028010000) · 14.11.2026 A8 (L-REFUS-10 H3 / F94) : + chefin, comme le serveur (20261111308000, DECISIONS-1111 n° 30) — « Standard wiederherstellen » rend le droit à la GF
  // 07.11.2026 · Proprietaire (8ost, 2) : « Aufgabe geben » devient un VRAI droit serveur, réglable.
  // Standard = la liste du code d'aujourd'hui, mot pour mot (dispoteam/logic.js AUFGABE_GEBER) ;
  // le serveur le juge dans dispo_nachricht_senden (20261108210000). Le client de la Dispo garde
  // sa liste fixe tant que la Dispo est en pause (décision de B, 07.11).
  { recht: "sonder.aufgabe_geben", gruppe: "Kommunikation", label: "Aufgaben geben (Team-Chat der Disposition)",
    erklaerung: "Darf im Team-Chat der Disposition eine Nachricht der Art „Aufgabe“ senden. Ohne dieses Recht: Nachricht, Frage, Empfehlung — keine Aufgabe.",
    standard: ["chefin", "teamleiter", "master"] }, { recht: "sonder.smart_radar", gruppe: "Smart", label: "Compliance-Radar in der Lage", erklaerung: "Sieht in der Lage den Radar (Ergebnis der letzten Audit-Probe je Baustelle) und legt das Ergebnis einer Audit-Probe ab.", standard: ["master", "chefin", "teamleiter", "qm", "lnb", "projektmanager"] },   // SMART CH6 (12.11.2026, M2.smart-f2, remarque A.mig) : le Radar de la Lage juge sur ce droit réglable (audit_probe_ablegen / audit_probe_lage, 20261112420200, derrière read_from["smart.radar_lage"])
  // 27.10.2026 · W4, 2e vague : les listes écrites dans les modules et l'écran,
  // reprises 1:1 (le standard = la liste du code, le banc les compare).
  ...[   ["sonder.josan_ki", "Smart", "Assistent KI ein-/ausschalten", "Schaltet bei Wily die KI (Umformulierung durch das Sprachmodell) für alle ein oder aus. Wirkt nur, wenn der Schalter „smart.ki_knopf“ an ist.", ["master", "chefin"]],   // SMART · bouton Assistent KI (12.11.2026, train 36) : semé par 20261113432960 ; smart_ki_setzen refuse sans le droit
    ["sonder.josan_bilanz", "Smart", "Wily-Bilanz sehen und anlegen", "Sieht in der Lage die Bilanz „Was hat Wily verhindert?“ und legt Momentaufnahmen an.", ["master", "chefin", "teamleiter", "qm"]],
    ["sonder.datencenter_alles", "Planung", "Datencenter: alle Kategorien", "Sieht im Datencenter alle Kategorien, auch die vertraulichen anderer Abteilungen.", ["master", "chefin", "teamleiter"]],
    ["sonder.schicht_nachbearbeiten", "Kommunikation", "Abgeschlossene Schicht ändern", "Ändert eine bereits abgeschlossene Schicht (mit Pflicht-Grund).", ["einsatzleiter", "master", "chefin", "teamleiter"]],
    ["sonder.note_korrigieren", "Planung", "Notenpunkt korrigieren", "Nimmt einen Punkt der Notation (Bewertung) zurück oder korrigiert ihn.", ["master", "chefin", "teamleiter", "einsatzleiter"]],
    ["sonder.verwaltung_rueckweg", "Personal & Kosten", "Verwaltung: Rückweg in die Akte", "Holt ein entferntes Stück in die Personalakte zurück.", ["master", "chefin", "verwaltung"]],
    ["sonder.zeit_abrechnen", "Lohn", "Zeiten abrechnen", "Rechnet erfasste Zeiten für den Lohn ab.", ["lohn", "chefin", "master"]],
    ["sonder.zeit_nachtrag", "Lohn", "Zeit-Nachtrag setzen", "Setzt einen Nachtrag auf eine bereits abgerechnete Zeit.", ["chefin"]], ["sonder.arbzg_ausnahme", "Planung", "ArbZG-Ausnahme setzen", "Setzt für eine Person und einen Tag eine Ausnahme von der ArbZG-Sperre (über 10 Stunden oder unter 11 Stunden Ruhe), mit schriftlicher Begründung und Rechtsgrundlage; sieht die gesetzten Ausnahmen. Prüft der Server.", ["chefin"]], ["sonder.arbzg_regelung", "Planung", "Arbeitszeitregelung ein- und ausschalten", "Schaltet die Arbeitszeitregelung (ArbZG-Prüfung) im Wochenplan an oder aus. Aus: keine ArbZG-Prüfung, keine ArbZG-Warnung, nichts wird gesperrt. Jede Änderung steht im Verlauf. Prüft der Server.", ["chefin", "master"]],   // HOTFIX 13.11 (20261113432680)
    ["sonder.ist_freigabe", "Lohn", "Ist-Zeiten freigeben (Zeiterfassung)", "Gibt Ist-Zeiten in der Zeiterfassung für die Abrechnung frei.", ["lohn", "chefin", "master", "lnb"]],
    ["sonder.korrektur_gesehen", "Lohn", "Zeitkorrektur als gesehen markieren", "Markiert eine Zeitkorrektur als gesehen.", ["chefin", "teamleiter", "master"]],
    ["sonder.chat_alle_abteilungen", "Kommunikation", "Post aller Abteilungen lesen", "Liest die Abteilungs-Postfächer aller Abteilungen.", ["master", "chefin"]],
    ["sonder.koordination_ueber", "Koordination", "Aufgaben und Ziele aller prüfen", "Meldet, prüft und nimmt Aufgaben und Ziele zurück, auch ohne Träger oder Setzer zu sein.", ["chefin", "master"]],
    ["sonder.vorschlaege_alle", "Koordination", "Vorschläge aller Abteilungen sehen", "Sieht die Aufgaben-Vorschläge aller Abteilungen.", ["master", "chefin", "teamleiter"]],
    ["sonder.postfach_ln", "Leistungsnachweise", "Baustellen-Postfach: LN ablegen", "Legt Leistungsnachweise ins Baustellen-Postfach.", ["master", "chefin", "teamleiter", "lnb"]],
    ["sonder.postfach_rechnung", "Leistungsnachweise", "Baustellen-Postfach: Rechnung ablegen", "Legt Rechnungen ins Baustellen-Postfach.", ["master", "chefin", "teamleiter", "lnb"]],
    ["ln.sakra_aendern", "Leistungsnachweise", "Sakra: Leistungsnachweis der eigenen Baustelle ändern", "Der Sakra ändert den digitalen Leistungsnachweis seiner Baustelle (Zeiten, Personen, Material, Bemerkungen), solange der Kunde nicht unterschrieben und der LN-Manager ihn nicht angenommen hat. Jede Änderung wird eine neue Fassung; die alte bleibt erhalten.", ["mitarbeiter"]],   // 14.11.2026 · P94 (C-LN) : texte et standard = 20261113433490 (A.mig, aucun semis de role_permissions) ; lecteur lib/dokument/sakraAendern.js
    ["sonder.postfach_tankbeleg", "Kraftstoff", "Baustellen-Postfach: Tankbeleg ablegen", "Legt Tankbelege ins Baustellen-Postfach.", ["master", "chefin", "teamleiter", "kraftstoff", "lnb"]],
    ["sonder.postfach_foto", "Planung", "Baustellen-Postfach: Foto hochladen", "Lädt Baustellenfotos ins Baustellen-Postfach.", ["master", "chefin", "teamleiter", "einsatzleiter"]],
    ["sonder.antraege_alle_sehen", "Kommunikation", "Alle Anträge sehen", "Sieht alle Anträge (Tausch, Vorschuss …), auch ohne sie entscheiden zu dürfen.", ["verwaltung", "einsatzleiter", "lohn", "chefin", "teamleiter", "master"]],
    ["sonder.antrag_krank", "Kommunikation", "Krankmeldung entscheiden", "Entscheidet über Krankmeldungen.", ["einsatzleiter", "chefin", "teamleiter", "master"]],
    ["sonder.antrag_urlaub", "Kommunikation", "Urlaubsantrag entscheiden", "Entscheidet über Urlaubsanträge.", ["chefin", "teamleiter", "master", "lohn", "verwaltung"]],
    ["sonder.antrag_sonstige", "Kommunikation", "Sonstige Anträge entscheiden", "Entscheidet über die übrigen Anträge.", ["chefin", "teamleiter", "master"]],
    ["sonder.uk_suche_sehen", "Unterkunft & Fahrten", "Unterkunft: Suchaufgaben sehen", "Sieht die Tafel der offenen Unterkunfts-Suchen.", ["unterkunft"]], ["baustellen.adresse_bearbeiten", "Planung", "Baustellen-Adressen bearbeiten", "Trägt die Adresse jeder Baustelle ein (Straße, PLZ, Ort, Land) — im zentralen Panel, aus den Stammdaten, der Unterkunft und Kraftstoff. Prüft der Server.", ["master", "chefin", "einsatzleiter", "teamleiter", "verwaltung", "unterkunft"]],   // 30.10.2026 K1-UNTERKUNFT-ADRESSEN (Inhaber 22:55) : neu, Standard = wer heute Baustellen schreibt (plan, verwaltung, stammdaten_import) + Unterkunft ; Saat 20261031146100
    ["sonder.doku_alle_abteilungen", "Protokoll", "Dokumentation aller Abteilungen", "Erstellt die Dokumentation für jede Abteilung, nicht nur die eigene.", ["master", "chefin"]],
    ["sonder.wochenabschluss_sehen", "Planung", "Wochen-Abschluss sehen", "Sieht im Monat den Block „Wochen-Abschluss“.", ["master", "chefin", "einsatzleiter"]],
    ["sonder.woche_abrechnen", "Planung", "Woche als abgerechnet markieren", "Markiert eine Woche als abgerechnet oder setzt sie zurück.", ["master", "chefin"]],
    ["sonder.ist_bestaetigen", "Planung", "Ist-Zeiten bestätigen (Monat)", "Bestätigt offene Ist-Zeiten im Monatsblock.", ["master", "chefin", "einsatzleiter"]],
    ["sonder.gewinn_sehen", "Steuerung", "Gewinn je Woche sehen", "Sieht den Trend „Gewinn / Woche“ (Rechnungen − Lohn − Kraftstoff).", ["master", "chefin"]],
    ["sonder.plan_mit_auto", "Planung", "Plan: Spalte „mit Auto“ bearbeiten", "Bearbeitet im Wochenplan die Spalte „mit Auto“.", ["kraftstoff", "master", "chefin", "einsatzleiter"]],   // HOTFIX-FLOTTE 11.11 (Proprietaire : « quand le PLANIFICATEUR coche Auto ») : + les rôles qui écrivent le plan (schreiben.plan)
    ["sonder.plan_lohnschaetzung", "Planung", "Plan: Stunden und Lohnschätzung sehen", "Sieht im Plan das Band „Stunden geplant / Lohn geschätzt“.", ["master", "chefin"]],   // G40 (Proprietaire 09.11) : l EL ne voit en aucun cas les salaires
    ["sonder.wa_bestaetigen", "Kommunikation", "WhatsApp-Rückmeldungen als Bestätigung setzen", "Übernimmt WhatsApp-Rückmeldungen als Bestätigung.", ["master", "chefin", "einsatzleiter"]],
    ["sonder.fehlendes_geld_buchen", "Kraftstoff", "Fehlendes Geld / Belegverlust buchen", "Bucht fehlendes Geld oder einen verlorenen Tankbeleg.", ["kraftstoff", "master"]],
    ["sonder.alle_postfaecher", "Kommunikation", "Alle Benachrichtigungs-Postfächer sehen", "Sieht die Benachrichtigungen aller Profile.", ["master"]],
    ["sonder.werksreset", "System", "Werksreset, Demo-Welt und Sicherung zurückspielen", "Setzt Daten zurück, schaltet die Demo-Welt und spielt Sicherungen zurück.", ["master"]],
    // 27.10.2026 : Stundenkonto nach Vertrag (20261028040000) — Inhaber « ce réglage est à laisser au
    // Lohnmanager » ; saat 1:1 de qui écrit aujourd'hui (schreiben.lohn : administrator, GF, lohn).
    ["lohn.vertragsstunden_pflegen", "Lohn", "Vertragliche Wochenstunden pflegen", "Stellt je Mitarbeiter die vertraglichen Wochenstunden (Stundenkonto) mit „gültig ab“ ein.", ["master", "chefin", "lohn"]], ["lohn.zuschlaege_bearbeiten", "Lohn", "Zuschlagssätze bearbeiten", "Trägt die Zuschlagssätze (Nacht, Sonntag, Feiertag, ÜZ mit Tagesreferenz, Verpflegung) mit „gültig ab“ ein. Abrechnungen vor dem Datum bleiben unverändert.", ["master", "chefin", "lohn"]],   // 30.10.2026 · K3-ZUSCHLAG-SAETZE (Inhaber Nr. 9) : semé par 20261031099700
    // 27.10.2026 · r33 (décision d de la coordination) : les seuils de la Dokumentation, une liste écrite
    // dans le module (["master","chefin"]) devient un droit nommé (20261029130000) ; saat 1:1.
    ["sonder.doku_schwellen", "Protokoll", "Dokumentation: Schwellen regeln", "Stellt die Schwellen der Dokumentation ein (ab wann eine Abweichung im Buch erscheint).", ["master", "chefin"]], ["sonder.papierkorb_lesen", "Personal & Kosten", "Papierkorb: gelöschte Dokumente sehen", "Sieht im Papierkorb die gelöschten Dokumente (braucht zusätzlich das Schreibrecht „Dateien“). Voller Zugriff sieht alles.", ["master", "verwaltung"]],   // 29.10.2026 · Koordinator #36 6493013719 (A5) : semé par 20261031097010
    // 30.10.2026 · QCM LOS-R2 (Inhaber-Entscheide C8, C9, C10, R1) : vier neue Einzelrechte, gesät von
    // 20261031137000 aus den HEUTIGEN Haltern (C8 : wer sonder.vollzugriff hat ; R1 : schreiben.lohn ∩
    // lohn.saetze_lesen, ohne QM). Der Standard hier ist nur der Rückfall ohne gelesene Tabelle.
    ["sonder.baustelle_ueberall_loeschen", "Planung", "Baustelle überall löschen", "Löscht eine Baustelle vollständig: alle Wochen und ihre Nebendaten (Chat, Dateien, Glocken, Tabellen). Abgeschlossene Lohnmonate und fremde Daten bleiben gesperrt.", ["master", "chefin"]],
    ["sonder.kontrolle_vorbereiten", "Qualität", "Baustellenkontrolle vorbereiten", "Bereitet den Kontrollbogen einer Baustelle aus dem aktuellen Plan vor und legt ihn ab, auch ohne das Schreibrecht „Dateien & Postfach“.", ["master", "einsatzleiter", "qm", "projektmanager"]],
    ["sonder.lohnsperren_baustelle", "Qualität", "Lohnsperren einer Baustelle sehen (ohne Beträge)", "Sieht im Baustellen-Postfach, wessen Lohn-Freigabe gesperrt ist und warum (fehlende, abgelaufene oder ungeprüfte Nachweise). Keine Euro-Beträge.", ["master", "chefin", "einsatzleiter", "qm"]],
    ["lohn.saetze_pflegen", "Lohn", "Stundensätze pflegen", "Ändert Stundenlöhne, Zuschläge, Funktionszuschläge, VMA und Konditionen mit „gültig ab“. Braucht zusätzlich das Leserecht der Stundensätze (lohn.saetze_lesen).", ["master", "chefin", "lohn"]],
    ["lohn.urlaubkuerzung_entscheiden", "Lohn", "Kürzung des Urlaubsanspruchs entscheiden", "Sieht im Lohn-Monat den Vorschlag „Urlaubsanspruch kürzen wegen unbezahlter Abwesenheit“ und entscheidet: Kürzung anwenden (Tage änderbar, Grund) oder nicht kürzen. Ohne dieses Recht: kein Vorschlag, keine Kürzung.", ["master", "lohn"]],   // P48 (train 42) : texte et standard = 20261113433310 (B5) ; la GF s'y ajoute sous l'interrupteur de B5 (433790), voir urlaubKuerzungGfAn en fin de fichier
  ].map(([recht, gruppe, label, erklaerung, standard]) => ({ recht, gruppe, label, erklaerung, standard })),
]);

// C15 · E21 (K1E-03, Befund 38-9) : die Sonderrechte, die der SERVER selbst
// prüft (Funktion, Policy, Lese-/Schreibmatrix oder Edge Function). Gemessen
// in PGlite über alle Migrationen und in supabase/functions ; die Bank
// rechte/c15/c15-e21-kennzeichnung-ohne-serverpruefung misst sie neu und
// rötet, wenn die Liste nicht mehr stimmt. Alle anderen Sonderrechte wirken
// nur im Bildschirm: ein Entzug blendet aus, der Server lehnt nicht ab.
export const SERVER_GEPRUEFT = Object.freeze([
  "lohn.urlaubkuerzung_entscheiden",   // P48 : jugé par la garde de B5 (20261113433310)
  "ln.sakra_aendern",   // P94 : jugé par ln_sakra_fassung_grund (20261113433490)
  "rechte.write", "sonder.vollzugriff", "mitarbeiter.write", "sonder.mitarbeiter_einladen", "sonder.arbzg_ausnahme", "sonder.arbzg_regelung",
  "sonder.fuehrerschein_pflegen", "sonder.zeit_abrechnen", "lohn.zuschlaege_bearbeiten", "sonder.papierkorb_lesen", "sonder.lohnsperren_baustelle",   // DROITS-FUITES B2 : planbar_medizinisch_berechtigt
  "baustellen.adresse_bearbeiten", "sonder.baustelle_ueberall_loeschen", "sonder.werksreset",   // S1 (20261103180000 ③ + 180290 EIN) : app_state_schreibmatrix_ergaenzung (kaskade_journal, admin_reset_audit, backup:*)
  "sonder.smart_radar", "sonder.doku_schwellen", "sonder.josan_bilanz", "sonder.josan_ki",   // KV-DROITS A10/A11 (20261108100200) : app_state_teilrecht (dokumentation_regeln, smart-bilanz) ; SMART CH6 (20261112420200) : audit_probe_ablegen/lage refusent sans le droit
  "sonder.aufgabe_geben",   // 07.11.2026 (Proprietaire 8ost, 2) : dispo_nachricht_senden refuse une « aufgabe » sans le droit (20261108210000)
  "planspiel.lesen", "planspiel.simulieren", "planspiel.einstellen", "planspiel.tief",   // RECHTE-1223 : planspiel_darf_fuer (20261223661000)
  "sonder.betriebsregeln",   // 09.11.2026 (KOMM-12, 20261109100000) : dispo_gruppe_profil_setzen refuse sans le droit (nom/photo du groupe Dispo)
  "sonder.dokumentregel",   // 23.12.2026 (20261223152000) : plansperre_haupt_setzen refuse sans le droit
]);

// C15 · E19/E21 (K1-BAU-E21K, 31.10.2026, Inhaber „alles einschalten" #43 6549378566) :
// die Sonderrechte, die der Server ERST prüft, wenn die Tür scharf ist
// (`update app_state_c15_schalter set scharf = true where tuer = '<tür>'`).
// Je Tür eine Liste ; Standard bleibt AUS (SERVER_GEPRUEFT allein), der Editor
// liest den Zustand über c15_tuer_zu. Gemessen in PGlite je Tür von der Bank
// rechte/c15/c15-e21-kennzeichnung-ohne-serverpruefung (Messung „scharf").
//   e19 (20261031160500) : c15_e19_urteil → authorize('sonder.chat_alle_abteilungen')
//   e21 (20261031160600) : c15_e21_garde → c15_e21_typ_recht (Antrag) und sonder.woche_abrechnen
//   e21_02 (train 37, 20261112418650 SICHT-02, eigene Tür — nicht e21) : verlauf_antraege_sicht →
//       sonder.antraege_alle_sehen und die Entscheidungsrechte der Anträge (UND verlauf:antraege_wie_bildschirm = an)
export const SERVER_GEPRUEFT_WENN_SCHARF = Object.freeze({
  e18_01: Object.freeze(["sonder.koordination_ueber", "sonder.pruefung_aufheben"]), e19: Object.freeze(["sonder.chat_alle_abteilungen"]), e19_01: Object.freeze(["sonder.chat_alle_abteilungen"]),   // e18_01 : D3 (39) T1, 432920 ; e19_01 : e19b 17.11 (20261117110000), écriture du chat d'Abteilung
  // sonder.antrag_tausch : vérifié SANS porte depuis 20261108200000 (team_tausch_dispo_konto) — e21 ne l'ajoute plus ;
  // hors du catalogue client (20261031097000), il n'entre pas non plus dans SERVER_GEPRUEFT.
  e21: Object.freeze(["sonder.antrag_krank", "sonder.antrag_sonstige", "sonder.antrag_urlaub",
    "sonder.woche_abrechnen"]),
  e21_02: Object.freeze(["sonder.antraege_alle_sehen", "sonder.antrag_krank", "sonder.antrag_sonstige", "sonder.antrag_urlaub"]),
});

/** C15 · die Sonderrechte, die der Server bei diesen scharfen Türen prüft (ohne Tür: SERVER_GEPRUEFT). */
export function serverGeprueft(scharfeTueren = []) {
  const s = new Set(SERVER_GEPRUEFT);
  for (const t of scharfeTueren || []) for (const r of SERVER_GEPRUEFT_WENN_SCHARF[t] || []) s.add(r);
  return s;
}

/** C15 · liest über c15_tuer_zu (EXECUTE für authenticated), welche Türen mit Sonderrechten scharf
 *  sind. Nicht lesbar (kein Client, Fehler, alter Server) = AUS: das Zeichen bleibt wie heute. */
export async function c15ScharfeTuerenLesen(supabase) {
  if (!supabase || typeof supabase.rpc !== "function") return [];
  const lies = async (t) => {
    try { const { data, error } = await supabase.rpc("c15_tuer_zu", { p_tuer: t }); return !error && data === true ? t : null; } catch { return null; }
  };
  return (await Promise.all(Object.keys(SERVER_GEPRUEFT_WENN_SCHARF).map(lies))).filter(Boolean);
}

/** C15 · E21 : wahr, wenn das Recht ein Sonderrecht ist, das der Server nicht prüft.
 *  scharfeTueren : die C15-Türen, deren Schalter scharf ist (Standard keine = AUS, wie die Saat). */
export function ohneServerpruefung(e, scharfeTueren = []) {
  return !!e && e.art === "sonder" && !serverGeprueft(scharfeTueren).has(e.recht);
}

const DROLES_MIT_MA = [...ALLE_PROFILE, "mitarbeiter"];
// La liste de menus ÉCRITE dans le code — jamais `ansichtenVon`, qui lit la table vivante.
const ansichtenStandard = (p) => DISPO_ALLOW[p] || [];

// HOTFIX 19.11.2026 · Planung nach Vertrag (hf-vertrag-planung-3) : un droit dont la fonction dort derrière un
//  interrupteur AUS n'entre au catalogue du code que sous l'interrupteur AN (read_from["planung:vertrag_kontingent_1119"]
//  = "an"). Il vit HORS de SONDERRECHTE (liste mesurée par les bancs c15 et w4). AUS : rechteKatalog() est celui d'hier,
//  l'écran de réglage aussi (Stammdaten octet pour octet, t36/e2-stammdaten-gleiches-dom) ; son seul lecteur
//  (kontingentZelle) rend FREI sans rien lire. La saat (20261119142000) le pose en base dans tous les cas ; RechteMatrix
//  tait aussi la ligne lue du serveur sous AUS (rechtImSchirm).
export const SONDERRECHTE_HINTER_SCHALTER = Object.freeze([
  ["sonder.vertrag_kontingent_freigabe", "Planung", "Wochenkontingent überschreiten freigeben", "Gibt einen Mitarbeiter für eine Woche frei, wenn seine geplanten Stunden mehr als 15 % über dem Wochenkontingent seines Vertrags liegen und die Sperre an ist. Die Freigabe wird im Verlauf festgehalten (wer, wann, Woche, Mitarbeiter). Wirkt nur im Bildschirm.", ["master", "chefin", "einsatzleiter"], "planung:vertrag_kontingent_1119"],   // lecteur lib/planung/vertragsKontingent.js ; saat 20261119142000
  ["sonder.gf_abteilung_steuerung", "Rechte", "Steuerung je Abteilung (Geschäftsführung)", "Sieht oben in jedem Menü einer Abteilung (außer Disposition und Kommunikation) deren Lage, Aufgaben, Ziele und Berichte. Nur lesen. Wirkt erst mit dem Schalter gf:abteilung_steuerung_1119.", ["chefin"], "gf:abteilung_steuerung_1119"],   // T45.5 (19.11.2026) : lecteur modules/koordination/gfAbteilungSteuerung.js (darfGfSteuerung, rechtOderStandard) ; saat 20261119191000 ; AUS = écran des droits d'hier
  ["sonder.tagesbericht_stand", "Qualität", "Tagesbericht-Stand sehen und erinnern", "Sieht je Büro-Person, welche Tage im Tagesbericht offen sind (nur Daten, nie Text, Status oder Uhrzeit), und erinnert die Person über das Dispo-Team. Wirkt erst mit den Schaltern tagesbericht:modul und tagesbericht:erinnerung.", ["master", "chefin", "qm"], "tagesbericht:erinnerung"],   // Tagesbericht lot 5 (A12, ordre direct du propriétaire 24.11.2026) : lecteur modules/tagesbericht/schalter.js (darfTagesberichtStand, rechtOderStandard) ; saat 20261124230000 (geschaeftsfuehrung, qualitaetsmanagement, administrator — décision écrite du propriétaire 25.11 « gf qm admin », TB.2) ; AUS = écran des droits d'hier ; droit neuf soumis à M3
  ["sonder.tagesbericht_lernen_entscheiden", "Qualität", "Tagesbericht-Lernvorschläge entscheiden", "Entscheidet über die Vorschläge des Tagesberichts (ein Text, der in einer Funktion wiederkehrt): als feste Aufgabe übernehmen oder mit Grund ablehnen. Nur zusammen mit dem Vollzugriff der Leitung. Wirkt erst mit den Schaltern tagesbericht:modul und tagesbericht:lernen.", ["master", "chefin"], "tagesbericht:lernen"],   // Tagesbericht G3 (Lernen, concept v7 §4 G) : jugé par le serveur seul (tagesbericht_lernen_konto, hat_recht_fuer ; le client suit darf_entscheiden) ; saat 20261125230000 (geschaeftsfuehrung, administrator) ; remplace le nom de rôle en dur (Rechte-Regel ③, M8 12:05Z §5) ; AUS = écran des droits d'hier
  ["sonder.ln_mail_senden", "Leistungsnachweise", "LN per E-Mail versenden", "Versendet freigegebene Leistungsnachweise per E-Mail (Microsoft) und ordnet unterschriebene Rückläufer zu. Nur freigegebene LN gehen raus. Wirkt erst mit dem Schalter ln:mail_ms_1203.", ["lnb", "chefin", "master"], "ln:mail_ms_1203"],   // M12 (03.12) OF-2 : 20261203001200
  // RECHTE-1223 (Vertrag RECHTE-PLANSPIEL-1223.md) : vom Server geprüft (planspiel_darf_fuer) ; saat 20261223661000
  ["planspiel.lesen", "Digitaler Zwilling", "Digitalen Zwilling ansehen", "Sieht den ganzen Digitalen Zwilling: Häuser, Räume, Motoren, Kosten und Ergebnisse. Nur ansehen.", ["master", "chefin", "teamleiter", "einsatzleiter", "statistiker", "kraftstoff", "fuhrpark", "verwaltung", "lohn", "material", "lnb", "unterkunft", "fahrgemeinschaft", "projektmanager", "qm"], "planspiel:rechte_1223"],
  ["planspiel.simulieren", "Digitaler Zwilling", "Digitaler Zwilling: simulieren und übernehmen", "Probiert im Digitalen Zwilling alles frei aus, übernimmt ein Ergebnis und beantwortet Vorschläge. Was dabei in der App geschieht, braucht weiter das eigene Recht dafür.", ["master", "chefin", "einsatzleiter"], "planspiel:rechte_1223"],
  ["planspiel.einstellen", "Digitaler Zwilling", "Digitalen Zwilling einstellen", "Stellt den Digitalen Zwilling ein: Fristen, Vertretungen, Zuständigkeiten. Soll, Abläufe und Motoren gehören nicht dazu.", ["master", "chefin", "einsatzleiter"], "planspiel:rechte_1223"],
  ["planspiel.tief", "Digitaler Zwilling", "Digitaler Zwilling: Soll, Abläufe und Motoren einstellen", "Stellt Soll, Abläufe und Motoren ein. Das hat nur der Administrator, es lässt sich niemandem sonst geben.", ["master"], "planspiel:rechte_1223"],
].map(([recht, gruppe, label, erklaerung, standard, schalter]) => Object.freeze({ recht, gruppe, label, erklaerung, standard, schalter })));
export const RECHT_HINTER_SCHALTER = Object.freeze(Object.fromEntries(SONDERRECHTE_HINTER_SCHALTER.map((s) => [s.recht, s.schalter])));
/** RECHTE-1223 · ein Recht, das nur der Administrator hat und niemand sonst bekommt (der Server lehnt es ab). */
export const nurAdministrator = (recht) => recht === "rechte.write" || recht === "planspiel.tief";
export function rechtImSchirm(recht) {
  const k = RECHT_HINTER_SCHALTER[recht];
  if (!k) return true;
  try { return schalterAn(k) === true; } catch { return false; }
}
// 22.11.2026 · M8 n°998 (E2 de n°826 ; t41 VW-04 0e086a6f3a non repris) — un droit de LECTURE du serveur que le client lit
//  (medizinSicht.liestGesundheit) sans l'avoir au catalogue du code : standardRollen() rendait null, rechteVorschau() et
//  l'écran sans catalogue serveur l'oubliaient. Texte = 20261028030000 l.1268 (art lesen) ; standard = les porteurs du
//  serveur (semis 040700 + 030100, baseline prod : administrator, geschaeftsfuehrung, verwaltung, teamleiter,
//  einsatzleiter). Au catalogue SEULEMENT sous read_from["rechte:gesundheit_lesen_katalog_1122"] = "an" : AUS, le
//  catalogue d'hier octet pour octet. HORS de RECHT_HINTER_SCHALTER : RechteMatrix montre déjà la ligne du serveur, AUS
//  comme AN. Table lue : aucun droit effectif ne change. Table PAS lue (démarrage, échec) : sous AN, hatRecht retombe sur
//  ce standard au lieu de GESUNDHEIT_REPLI (medizinSicht.js) — + teamleiter, einsatzleiter, comme le serveur. D'où la clé.
//  Fiche : docs/schalter/rechte-gesundheit-lesen-katalog-1122.md.
export const GESUNDHEIT_KATALOG_SCHALTER = "rechte:gesundheit_lesen_katalog_1122";
export const LESERECHTE_HINTER_SCHALTER = Object.freeze([
  Object.freeze({ recht: "personal.gesundheit_lesen", gruppe: "Personal & Kosten", label: "Gesundheitsunterlagen lesen",
    erklaerung: "Liest die AU-Dateien der Krankmeldungen; medizinische Dokumente der Personalakte brauchen zusätzlich „Personal lesen“ (personal.select). Der Mitarbeiter liest seine eigene Datei immer.",
    standard: Object.freeze(["master", "chefin", "verwaltung", "teamleiter", "einsatzleiter"]), schalter: GESUNDHEIT_KATALOG_SCHALTER }),
]);
const leserechtAn = (s) => { try { return schalterAn(s.schalter) === true; } catch { return false; } };
/** Le catalogue complet, dans l'ordre de l'écran : sonder, schreiben, ansicht, lesen. */
export function rechteKatalog() {
  const k = [];
  for (const s of SONDERRECHTE) k.push({ ...s, art: "sonder", standard: sonderStandard(s), unentziehbar: ["master"] });   // sonderStandard : fin de fichier (FAUTE-A2-droits-03)
  for (const s of SONDERRECHTE_HINTER_SCHALTER) if (rechtImSchirm(s.recht)) k.push({ recht: s.recht, gruppe: s.gruppe, label: s.label, erklaerung: s.erklaerung, art: "sonder", standard: [...s.standard], unentziehbar: ["master"] });   // HOTFIX 19.11 (Planung nach Vertrag) : AUS = le catalogue d'hier
  for (const [b, def] of Object.entries(SCHREIB_BEREICHE)) {
    k.push({ recht: "schreiben." + b, art: "schreiben", gruppe: BEREICH_GRUPPE[b] || "Allgemein", label: def.label,
      erklaerung: `Darf im Bereich „${def.label}“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.`,
      standard: [...def.standard], unentziehbar: [...new Set(["master", ...unentziehbar(b)])] });
  }
  const ansichten = new Set();
  for (const p of ALLE_PROFILE) for (const v of ansichtenStandard(p)) ansichten.add(v);
  for (const v of ansichten) {
    const [label, gruppe] = ANSICHT_LABEL[v] || [v, "Allgemein"];
    k.push({ recht: "ansicht." + v, art: "ansicht", gruppe, label: "Menü: " + label,
      erklaerung: `Sieht den Menüpunkt „${label}“ und kann die Seite öffnen.`,
      standard: ALLE_PROFILE.filter((p) => ansichtenStandard(p).includes(v)), unentziehbar: v === "stamm" ? ["master"] : [] });
  }
  for (const [nr, label] of Object.entries(BILANZ_BLOCK_LABEL)) {
    k.push({ recht: "lesen.bilanz." + nr, art: "lesen", gruppe: "Planung", label: `Wochenbilanz ${nr}: ${label}`,
      erklaerung: `Sieht in der Wochenbilanz den Block ${nr} („${label}“).`,
      standard: ALLE_PROFILE.filter((p) => (BILANZ_SECS[p] || []).includes(nr)), unentziehbar: [] });
  }
  for (const [t, label] of Object.entries(TOPICS)) {
    k.push({ recht: "lesen.thema." + t, art: "lesen", gruppe: "Kommunikation", label: `Mitteilungen: Thema „${label}“`,
      erklaerung: `Liest und schreibt Mitteilungen zum Thema „${label}“.`,
      standard: ALLE_PROFILE.filter((p) => (ROLE_TOPICS[p] || []).includes(t)), unentziehbar: [] });
  }
  for (const s of LESERECHTE_HINTER_SCHALTER) if (leserechtAn(s)) k.push({ recht: s.recht, art: "lesen", gruppe: s.gruppe, label: s.label, erklaerung: s.erklaerung, standard: [...s.standard], unentziehbar: [] });   // n°998 : AUS = le catalogue d'hier
  return k;
}

/** Le standard (règle du code) d'un droit, ou null si le code ne le connaît pas. */
export function standardRollen(recht) {
  const e = rechteKatalog().find((x) => x.recht === recht);
  return e ? [...e.standard] : null;
}

/** L'« Alt » complet : profil → Set des droits que le code lui donne. */
export function standardMatrix() {
  const m = Object.fromEntries(DROLES_MIT_MA.map((d) => [d, new Set()]));
  for (const e of rechteKatalog()) for (const d of e.standard) if (m[d]) m[d].add(e.recht);
  return m;
}

// ============================================================
//  FAUTE-A2-droits-03 · 13.11.2026 (M2.a2-droits, porté par M2.s-droits37, ordre M1)
//  `sonder.verdienst_eigen` n'a AUCUN lecteur (aucun écran, aucune garde serveur) :
//  son Haken ne fait rien. Le label et l'erklaerung le disent (partie 2, train 38) : texte neuf dans la table
//  rechte_katalog par la migration de TEXT_NACH_W4 (scripts/w4/rechte-saat.mjs) ; bloc W4 de 030000 byte-égal.
//  Son STANDARD reste ["mitarbeiter"] (= la saat 20261028030000, parité Alt = Neu
//  des bancs w4) tant que l'interrupteur est AUS. AN (read_from
//  ["rechte:verdienst_eigen_leer"] = "an") : standard [] (= la décision ② de
//  20261028030100, hors prod). Seul effet : le repli du code (rechte.js
//  hatRecht/rollenMitRecht, droits pas encore lus) et la marque « Standard » de
//  l'éditeur ne donnent plus ce droit au Mitarbeiter. Personne ne perd un écran.
//  Fiche : docs/schalter/rechte-verdienst-eigen-leer.md.
// ============================================================
import { schalterAn } from "./schalterKarte.js";   // T40 B : lecteur pur, posé par backendFlag
export const VERDIENST_EIGEN_LEER_SCHALTER = "rechte:verdienst_eigen_leer";
export const VERDIENST_EIGEN_RECHT = "sonder.verdienst_eigen";
function verdienstEigenLeerAn() { try { return schalterAn(VERDIENST_EIGEN_LEER_SCHALTER) === true; } catch { return false; } }
// P48 · 14.11.2026 (train 42, M2.a2-droits) : lohn.urlaubkuerzung_entscheiden est AUSSI à la Geschäftsführung
//  (433790, GF-05) — mais seulement interrupteur de B5 AN (read_from["lohn:urlaub_kuerzung_entscheidung"] = "an"),
//  comme le serveur. AUS : standard [master, lohn] = 433310, octet pour octet. Rien n'est retiré à personne.
export const URLAUB_KUERZUNG_RECHT = "lohn.urlaubkuerzung_entscheiden";
export const URLAUB_KUERZUNG_SCHALTER = "lohn:urlaub_kuerzung_entscheidung";
function urlaubKuerzungGfAn() { try { return schalterAn(URLAUB_KUERZUNG_SCHALTER) === true; } catch { return false; } }
function sonderStandard(s) {
  if (s.recht === VERDIENST_EIGEN_RECHT && verdienstEigenLeerAn()) return [];
  if (s.recht === URLAUB_KUERZUNG_RECHT && urlaubKuerzungGfAn()) return [...new Set([...s.standard, "chefin"])];
  return [...s.standard];
}
