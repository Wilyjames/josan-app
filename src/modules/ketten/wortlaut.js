// ============================================================
//  LES MOTS DE LA CHAÎNE — code → phrase allemande, et rien d'autre.
//
//  POURQUOI CE FICHIER EXISTE. La logique (`lib/ketten/`) rend des CODES, pas
//  des phrases : un chiffre dans une phrase traduite ne se traduit jamais
//  (`tt()` coupe sur la chaîne entière, donc « 2 Schritte offen » n'a aucune
//  entrée dans les six langues et l'écran rend l'allemand). Les codes se
//  changent en phrases ICI, une seule fois, et `tt()` les traduit.
//
//  AUCUNE PHRASE DE CE FICHIER NE PORTE DE CHIFFRE NI DE NOM. Les nombres et
//  les noms voyagent À CÔTÉ de la phrase, dans leur propre élément de l'écran.
//  C'est la règle, et le banc la mesure sur chaque table.
//
//  IL EST À PART DU COMPOSANT pour la raison de `anker.js` :
//  `react-refresh/only-export-components`. Le composant et le banc citent la
//  même table — une seule table, deux lecteurs.
// ============================================================

/** Les six étapes du §6, par leur code de définition. */
export const SCHRITT_WORT = Object.freeze({
  "kette.schritt.plan_ersetzen": "Ersatz in der Schicht einsetzen",
  "kette.schritt.bestaetigung_anfordern": "Die neue Schicht dem Ersatz vorlegen",
  "kette.schritt.informationen": "Die betroffenen Personen informieren",
  "kette.schritt.dokumente_pruefen": "Einweisung und Dokumentenentwürfe erneut prüfen",
  "kette.schritt.unterkunft_fahrt": "Unterkunft und Fahrgemeinschaft erneut prüfen",
  "kette.schritt.kundeninformation": "Kundeninformation vorbereiten, wenn eine Regel sie verlangt",
  // 02.10.2026 · SMART v1 §6 — la fin de chantier.
  "kette.schritt.ln_abschliessen": "Rückläufe der Leistungsnachweise abschließen",
  "kette.schritt.material_zuruecknehmen": "Material zurücknehmen",
  "kette.schritt.unterkunft_beenden": "Unterkunft beenden",
  "kette.schritt.unterlagen_nachfordern": "Fehlende Unterlagen nachfordern",
  "kette.schritt.abschluss_vorbereiten": "Abschluss vorbereiten", "kette.schritt.lektion_beachten": "Lektion der Baustelle beachten",   // PLAN SMART 12.11 · CH10 : l'étape qu'une leçon exige
  // 07.10.2026 · clause 385 (SMART v2, lot J partie 2) — le nouveau chantier.
  "kette.schritt.baustelle_anlegen": "Baustelle im Wochenplan anlegen",
  "kette.schritt.machbarkeit_entscheiden": "Machbarkeit prüfen und entscheiden",
  "kette.schritt.posten_eroeffnen": "Offene Posten je Funktion eröffnen",
  "kette.schritt.material_planen": "Material planen",
  "kette.schritt.unterkunft_pruefen": "Unterkunft prüfen",
  "kette.schritt.einweisung_vorbereiten": "Einweisung vorbereiten",
  // — l'entrée d'une personne.
  "kette.schritt.stammdaten_anlegen": "Stammdaten anlegen",
  "kette.schritt.pflichtdokumente_einholen": "Pflichtdokumente einholen",
  "kette.schritt.unterweisungen_zuweisen": "Unterweisungen zuweisen",
  "kette.schritt.konto_einladen": "App-Zugang einladen",
  "kette.schritt.planbar_pruefen": "Planbarkeit prüfen",
  // SMART CH8 (12.11.2026) — les chaînes qu'une échéance propose.
  "kette.schritt.nachweis_erneuern": "Erneuerung des Nachweises anstoßen",
  "kette.schritt.nachweis_einsaetze_sichern": "Betroffene Schichten absichern",
  "kette.schritt.tuev_erneuern": "TÜV-Termin vereinbaren",
  "kette.schritt.tuev_einsaetze_sichern": "Fahrten bis zum TÜV absichern",
  "kette.schritt.fuehrerschein_erneuern": "Erneuerung des Führerscheins anstoßen",
  "kette.schritt.fuehrerschein_einsaetze_sichern": "Fahrer für die Schichten absichern",
  "kette.schritt.materialrueckgabe_erneuern": "Rückgabe anfordern oder Ersatz beschaffen",
  "kette.schritt.materialrueckgabe_einsaetze_sichern": "Material für die Schichten absichern",
  "kette.schritt.ersatz_schichten_suchen": "Ersatz für die Schichten suchen",
  "kette.schritt.ersatz_nachweis_pruefen": "Nachweise des Ersatzes prüfen",
  // — l'Audit-Probe.
  "kette.schritt.probe_ziehen": "Audit-Probe ziehen",
  "kette.schritt.luecken_schliessen": "Lücken schließen",
  "kette.schritt.nachweis_paket_erstellen": "Nachweis-Paket erstellen",
  "kette.schritt.meldung_vorbereiten": "Meldung vorbereiten",
});

/** L'effet annoncé AVANT le oui (§10). Aucune ne promet plus que la porte. */
export const WIRKUNG_WORT = Object.freeze({
  "kette.wirkung.plan_ersetzen": "Der Wochenplan wird geschrieben, nach Verschmelzung mit dem Stand des Servers.",
  "kette.wirkung.bestaetigung_anfordern": "Eine Glocke fragt nach der Bestätigung. Die Antwort gibt die Person selbst.",
  "kette.wirkung.informationen": "Eine Nachricht geht an die zuständigen Stellen. Gesendet bleibt gesendet.",
  "kette.wirkung.dokumente_pruefen": "Ein unterschriebenes Dokument erhält eine neue Version. Die Unterschriften bleiben auf der alten.",
  "kette.wirkung.unterkunft_fahrt": "Je eine Aufgabe geht an die Unterkunft und an die Fahrgemeinschaft. Jede Stelle entscheidet selbst.",
  // 02.10.2026 · les cinq tâches de la fin de chantier : la phrase de la maison.
  "kette.wirkung.ln_abschliessen": "Eine Aufgabe geht an die zuständige Stelle. Sie entscheidet selbst.",
  "kette.wirkung.material_zuruecknehmen": "Eine Aufgabe geht an die zuständige Stelle. Sie entscheidet selbst.",
  "kette.wirkung.unterkunft_beenden": "Eine Aufgabe geht an die zuständige Stelle. Sie entscheidet selbst.",
  "kette.wirkung.unterlagen_nachfordern": "Eine Aufgabe geht an die zuständige Stelle. Sie entscheidet selbst.",
  "kette.wirkung.abschluss_vorbereiten": "Eine Aufgabe geht an die zuständige Stelle. Sie entscheidet selbst.", "kette.wirkung.lektion_beachten": "Eine Aufgabe geht an die zuständige Stelle: die Lektion dieses Kunden beachten. Sie entscheidet selbst.",   // CH10
  "kette.wirkung.kundeninformation": "Eine Aufgabe geht an das berechtigte Profil. Es sendet selbst, mit seinem Recht.",
  // 07.10.2026 · clause 385 — les trois chaînes du lot J partie 2 : la phrase
  // de la maison, sauf deux étapes qui ont quelque chose de plus à dire.
  ...Object.fromEntries(["baustelle_anlegen", "machbarkeit_entscheiden", "posten_eroeffnen",
    "material_planen", "unterkunft_pruefen", "einweisung_vorbereiten", "stammdaten_anlegen",
    "pflichtdokumente_einholen", "unterweisungen_zuweisen", "planbar_pruefen", "probe_ziehen",
    "luecken_schliessen", "nachweis_paket_erstellen",
    // SMART CH8 (12.11.2026) — les chaînes qu'une échéance propose.
    "nachweis_erneuern", "nachweis_einsaetze_sichern", "tuev_erneuern", "tuev_einsaetze_sichern",
    "fuehrerschein_erneuern", "fuehrerschein_einsaetze_sichern", "materialrueckgabe_erneuern",
    "materialrueckgabe_einsaetze_sichern", "ersatz_schichten_suchen", "ersatz_nachweis_pruefen"].map((c) =>
    ["kette.wirkung." + c, "Eine Aufgabe geht an die zuständige Stelle. Sie entscheidet selbst."])),
  "kette.wirkung.konto_einladen": "Eine Aufgabe geht an das berechtigte Profil. Es lädt selbst ein, mit seinem Recht; eine verschickte Einladung lässt sich nicht zurückholen.",
  "kette.wirkung.meldung_vorbereiten": "Eine Aufgabe geht an die zuständige Stelle. Für diesen Schritt gibt es in der App keine Tür: er geschieht außerhalb.",
});

/** Ce qui ne se défait pas, et pourquoi. */
export const UNUMKEHRBAR_WORT = Object.freeze({
  "kette.unumkehrbar.nachricht": "Eine gesendete Nachricht wird nicht gelöscht.",
  "kette.unumkehrbar.version": "Eine neue Version bleibt erhalten; bestehende Unterschriften werden nicht übernommen.",
  "kette.unumkehrbar.kunde": "Eine an den Auftraggeber gesendete Information wird nicht gelöscht.",
  "kette.unumkehrbar.kein_weg": "Für diesen Schritt ist kein Rückweg gebaut.",
  // 07.10.2026 · clause 385 : l invitation de la chaîne d entrée (lot J partie 2).
  "kette.unumkehrbar.einladung": "Eine verschickte Einladung lässt sich nicht zurückholen; sie läuft ab oder wird ersetzt.",
});

/** Les cinq états d'une étape. `blockiert` n'est pas `fehlgeschlagen` : l'un
 *  attend une condition, l'autre a buté sur une porte. */
export const STAND_WORT = Object.freeze({
  erledigt: "erledigt",
  fehlgeschlagen: "fehlgeschlagen",
  blockiert: "blockiert",
  zu_genehmigen: "noch zu genehmigen",
  offen: "offen",
});

/** FAUTE-A2-partiels-18 (audit 13.11) : les mots de l'état d'une CHAÎNE (kette.js ketteStand), que la
 *  pastille de l'en-tête montrait en code brut. */
export const KETTE_STAND_WORT = Object.freeze({
  vorbereitet: "vorbereitet, noch nichts ausgeführt",
  teilweise: "teilweise ausgeführt",
  abgebrochen: "abgebrochen",
});

/** La pastille d'un état. `blockiert` et `zu_genehmigen` sont BLEUS : ni verts
 *  (ce serait un faux vert), ni rouges (ce serait un reproche à quelqu'un). */
export const STAND_FARBE = Object.freeze({
  erledigt: "gruen",
  fehlgeschlagen: "rot",
  blockiert: "blau",
  zu_genehmigen: "blau",
  offen: "grau",
});

/** Comment le remplaçant se montre (garde-fou ④ du §6). */
export const SICHTBAR_WORT = Object.freeze({
  bestaetigt: "bestätigt",
  im_plan_unbestaetigt: "im Plan, noch nicht bestätigt",
  im_plan_abgelehnt: "im Plan, abgelehnt",
  nicht_im_plan: "nicht im Plan",
  nicht_bewertet: "nicht bewertet",
});

export const SICHTBAR_FARBE = Object.freeze({
  bestaetigt: "gruen",
  im_plan_unbestaetigt: "orange",
  im_plan_abgelehnt: "rot",
  nicht_im_plan: "grau",
  nicht_bewertet: "blau",
});

/** La disponibilité d'un candidat. */
export const VERFUEGBAR_WORT = Object.freeze({
  frei: "frei",
  will_arbeiten: "möchte arbeiten",
  nicht_verfuegbar: "nicht verfügbar",
  nicht_bewertet: "nicht bewertet",
});

export const VERFUEGBAR_FARBE = Object.freeze({
  frei: "gruen",
  will_arbeiten: "gruen",
  nicht_verfuegbar: "rot",
  nicht_bewertet: "blau",
});

/**
 * D'OÙ L'ÉCRAN LE SAIT. Un écran qui montre autre chose que la vérité du
 * magasin accuse quelqu'un à tort : quand il dit qu'un homme est indisponible,
 * il dit sa source. `null` est une source NON LUE, et elle a sa propre phrase —
 * ce n'est pas la même chose que « la source dit non ».
 */
export const QUELLE_WORT = Object.freeze({
  plan: "Quelle: der Wochenplan",
  bestaetigung: "Quelle: die Bestätigungen",
  verfuegbarkeit: "Quelle: die Verfügbarkeitsmeldung der Person",
});

export const QUELLE_UNGELESEN = "Quelle nicht gelesen: hier steht keine Aussage.";

/** Les refus d'une étape, par le code que la logique rend. Les textes
 *  allemands vivent dans `lib/ketten/kette.js` (une seule vérité) ; cette table
 *  ne porte que les mots d'ÉCRAN qui les accompagnent. */
export const SCHIRM_WORT = Object.freeze({
  titel: "Ersatz vorbereiten",
  vorschau: "Die Kette, bevor Sie Ja sagen",
  unumkehrbar: "Was nicht rückgängig zu machen ist",
  eigenesJa: "Diese Schritte behalten ihr eigenes Ja",
  ohneRecht: "Dieses Profil darf diesen Schritt nicht freigeben",
  kandidaten: "Mögliche Vertretungen",
  warum: "Warum", waehlen: "Als Ersatz wählen",
  gesperrt: "Von der Planungs-Tür ausgeschlossen, und hier ist der Grund",
  nachgereiht: "ohne hinterlegten Schein: hinter den Titelträgern",
  start: "Ersatz bestätigen und Kette starten",
  startHinweis: "Dieses Ja gilt nur für den Schritt, den der Knopf nennt. Jeder weitere Schritt behält sein eigenes Ja, solange die Geschäftsführung die Sammel-Freigabe nicht entschieden hat.",
  stand: "Was erledigt ist, und was offen bleibt",
  dossierOffen: "Das Dossier bleibt offen, bis die angekündigten Bedingungen wirklich erfüllt sind.",
  dossierFertig: "Alle angekündigten Bedingungen sind erfüllt.",
  nichtBewertet: "Nicht bewertet: die Quelle wurde nicht gelesen.",
  keineKandidaten: "Keine Vertretung vorgeschlagen.",
  freigegebenVon: "Freigegeben von",
  wiederholen: "Wiederholen",
  zurueckziehen: "Zurückziehen",
  ausfuehren: "Ausführen",
  jaGeben: "Ja geben",
  tor: "Tür",
  zielTor: "Die zuständige Stelle geht durch",
  traeger: "Zuständig",
  vorbedingung: "Vorbedingung",
});

// ============================================================
//  K3/fn-kette · « KETTE ABBRECHEN » ET « SCHRITT WIEDERHOLEN ».
//  Aucun nombre ni nom dans ces phrases (piège ①) : le motif saisi et le nom
//  de l'étape vivent dans leur propre élément.
// ============================================================
export const STEUER_WORT = Object.freeze({
  abbrechen: "Kette abbrechen",
  abbrechenFrage: "Diese Kette wirklich abbrechen? Was schon erledigt ist, bleibt erledigt: nichts wird rückgängig gemacht. Weitere Schritte werden nicht mehr ausgeführt.",
  grund: "Grund des Abbruchs (Pflicht)",
  grundFehlt: "Ohne Grund wird die Kette nicht abgebrochen.",
  abbrechenJa: "Ja, Kette abbrechen",
  nein: "Nein, zurück",
  wiederholen: "Schritt wiederholen",
  wiederholenFrage: "Diesen fehlgeschlagenen Schritt noch einmal ausführen? Das frühere Ja bleibt gültig; der Versuch wird im Verlauf festgehalten.",
  wiederholenJa: "Ja, Schritt wiederholen",
  abgebrochen: "Diese Kette wurde abgebrochen.",
  abgebrochenVon: "Abgebrochen von",
  abgebrochenGrund: "Grund",
});

// ============================================================
//  11.11.2026 · AUDIT DU DOMAINE — LES ÉCHECS D'EXÉCUTION ONT UNE PHRASE.
//  Un exécuteur de la porte rend `{ fehler: { code } }` sans texte pour cinq
//  échecs : l'étape passait au rouge sans dire pourquoi, et l'hôte se taisait.
//  Mêmes règles que le reste du fichier : aucun chiffre, aucun nom.
// ============================================================
export const FEHLER_WORT = Object.freeze({
  ersatz_ohne_kennung: "Der Ersatz ist in den Stammdaten nicht eindeutig hinterlegt: die Bestätigung hat keinen Empfänger.",
  woche_nicht_gelesen: "Der Wochenplan wurde auf dieser Seite nicht gelesen: der Schritt schreibt nichts.",
  plan_nicht_gespeichert: "Der Wochenplan wurde nicht gespeichert. Bitte erneut versuchen.",
  meldung_nicht_zurueck: "Die Nachricht konnte nicht zurückgezogen werden.",
  aufgabe_nicht_zurueck: "Die Aufgabe konnte nicht zurückgenommen werden.",
  unbekannt: "Der Schritt ist fehlgeschlagen. Die Tür hat keinen Grund genannt.",
});

/** La phrase d'un refus ou d'un échec d'étape : le mot de son code quand la
 *  table le connaît, sinon le texte que la porte a rendu, sinon le code nu
 *  (laid et honnête). Vide quand il n'y a rien à dire. */
export const fehlerText = (f) => (f && (FEHLER_WORT[f.code] || f.text || f.code)) || "";

// ============================================================
//  11.11.2026 · REVUE DU DOMAINE (D-3) — PLUS AUCUN NOM TECHNIQUE À L'ÉCRAN.
//  La porte, le domaine, le motif d'exclusion et la précondition d'une étape
//  sont des CODES de la logique (`planungRepository.writeWeekZusammengefuehrt`,
//  `plan`, `dokument`, `plan_geschrieben`). L'écran les peignait tels quels.
//  Le code reste dans les données ; l'écran dit son mot. Un code que ces
//  tables ne connaissent pas reste affiché nu (laid et honnête, comme `wort`).
// ============================================================
export const TUER_WORT = Object.freeze({
  "planungRepository.writeWeekZusammengefuehrt": "Wochenplan speichern",
  "notificationsRepository.sende": "Nachricht an eine Person",
  "notificationsRepository.sendeAlle": "Nachricht an mehrere Personen",
  "dokumentAblage.nachfuehren": "Dokumentablage nachführen",
  "dokumentAblage.versenden": "Dokument versenden",
  "todoRepository.todoSpeichern": "Aufgabe anlegen",
  "unterkunftRepository.zuordnen / fahrgemeinschaft": "Unterkunft und Fahrgemeinschaft zuordnen",
  // Les portes CIBLES des chaînes à tâches (`zielTor`) qui portent un nom de
  // code ; celles qui nomment déjà un écran (« Akte », « Datencenter »…) passent.
  "materialRepository.rueckgabe": "Material zurückgeben",
  unterkunftRepository: "Unterkunft",
  "unterkunftRepository.kandidatHinzufuegen": "Unterkunft: Person vormerken",
  verwaltungRepository: "Verwaltung",
  "verwaltungRepository · Dokumente & Scheine": "Verwaltung · Dokumente & Scheine",
  "verwaltungRepository.schulungSpeichern": "Verwaltung: Schulung eintragen",
  "admin-accounts (darfMitarbeiterEinladen)": "Zugänge: Mitarbeiter einladen",
  "lib/audit/probe.js#auditProbe": "Audit-Probe",
  "lib/dokument/nachweisPaket.js#nachweisPaketErstellen": "Nachweispaket erstellen",
  "lib/zwilling/machbarkeit.js#machbarkeit": "Machbarkeit prüfen",
  "modules/verwaltung/logic.js#maPlanbar": "Planbarkeit der Person prüfen",
});
export const BEREICH_WORT = Object.freeze({
  plan: "Wochenplan", meldungen: "Nachrichten", dateien: "Dateien",
  koordination: "Koordination", "dokument-senden": "Dokumentversand", kette: "Handlungsketten",
});
// Les motifs de la porte de planification : LES MÊMES mots que la ligne
// « Gesperrt » du Wochenplan (App.jsx, CODE_WORT, S35 — aucun libellé neuf).
export const GESPERRT_WORT = Object.freeze({
  dokument: "Dokument", abwesend: "abwesend", schulung: "Schulung",
  nicht_verfuegbar: "nicht verfügbar", unbekannt: "nicht bekannt", kein_datum: "Bitte Datum wählen.",
});
export const VORBEDINGUNG_WORT = Object.freeze({
  abwesenheit_belegt: "Abwesenheit belegt",
  ersatz_planbar: "Ersatz planbar",
  plan_basis_frisch: "Wochenplan seit dem Ja unverändert",
  plan_geschrieben: "Ersatz im Wochenplan eingetragen",
  kundenregel_geprueft: "Kundenregel geprüft",
});

// ============================================================
//  11.11.2026 · REVUE (D-2, TRANCHÉ) — « ZURÜCKZIEHEN » DEMANDE SON OUI ET SON MOTIF,
//  comme « Kette abbrechen » : le retour réécrit le Wochenplan ou rappelle
//  une demande ; un tap égaré ne doit plus le faire, et le Verlauf garde le
//  vrai motif au lieu du mot fixe « Zurückgezogen ».
// ============================================================
export const ZURUECK_WORT = Object.freeze({
  frage: "Diesen erledigten Schritt wirklich zurückziehen? Was er geschrieben hat, wird zurückgenommen; der Schritt wartet danach wieder auf sein Ja.",
  grund: "Grund der Rücknahme (Pflicht)",
  grundFehlt: "Ohne Grund wird nichts zurückgenommen.",
  ja: "Ja, zurückziehen",
});

// 11.11.2026 · revue (D-1, TRANCHÉ) : une chaîne interrompue le reste (son
// identifiant est celui de sa Schicht ou de son Akte) ; l'écran le DIT, et
// dit où finir le travail, au lieu de laisser croire à un oubli de bouton.
export const ABGEBROCHEN_WEITER = "Eine abgebrochene Kette wird nicht wieder geöffnet. Was noch fehlt, bitte direkt im zuständigen Bereich erledigen, zum Beispiel im Wochenplan.";

/** FAUTE-A2-partiels-12 (audit 13.11) : un « Ja » (ou un Start) qui n'a RIEN posé, faute de droit, se dit.
 *  La porte rend alors `{ gegeben: [], verweigert: [...] }` (freigeben) ou un `plan.ohneRecht` (starten), sans
 *  `refus` : l'écran n'affichait rien. → le texte, ou "" quand quelque chose a été posé ou était déjà là. */
const VERWEIGERT_WORT = Object.freeze({
  falsche_rolle: "Dieses Profil darf diesen Schritt nicht freigeben.",
  schon_erledigt: "Dieser Schritt ist schon erledigt.",
  unbekannt: "Dieser Schritt ist unbekannt.",
});
export function nichtsGegebenText(r) {
  if (!r || !Array.isArray(r.gegeben) || r.gegeben.length || (Array.isArray(r.schon) && r.schon.length)) return "";
  const v = Array.isArray(r.verweigert) ? r.verweigert : [];
  if (v.length) return VERWEIGERT_WORT[v[0] && v[0].grund] || VERWEIGERT_WORT.falsche_rolle;
  const ohne = r.plan && Array.isArray(r.plan.ohneRecht) ? r.plan.ohneRecht : [];
  if (ohne.length) return "Dieses Profil darf den Kern dieser Kette nicht freigeben — nichts gestartet.";
  return "";
}
