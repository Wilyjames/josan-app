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
  "kette.schritt.abschluss_vorbereiten": "Abschluss vorbereiten",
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
  "kette.wirkung.abschluss_vorbereiten": "Eine Aufgabe geht an die zuständige Stelle. Sie entscheidet selbst.",
  "kette.wirkung.kundeninformation": "Eine Aufgabe geht an das berechtigte Profil. Es sendet selbst, mit seinem Recht.",
});

/** Ce qui ne se défait pas, et pourquoi. */
export const UNUMKEHRBAR_WORT = Object.freeze({
  "kette.unumkehrbar.nachricht": "Eine gesendete Nachricht wird nicht gelöscht.",
  "kette.unumkehrbar.version": "Eine neue Version bleibt erhalten; bestehende Unterschriften werden nicht übernommen.",
  "kette.unumkehrbar.kunde": "Eine an den Auftraggeber gesendete Information wird nicht gelöscht.",
  "kette.unumkehrbar.kein_weg": "Für diesen Schritt ist kein Rückweg gebaut.",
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
  warum: "Warum",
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
