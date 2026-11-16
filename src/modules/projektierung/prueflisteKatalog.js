// ============================================================
//  PROJEKTIERUNG · LA LISTE DE CONTRÔLE DU VORDRUCK 132.0118V10 (catalogue)
//
//  Un point par rubrique du Sicherungsplan : est-elle remplie, s'accorde-t-elle
//  avec les autres, s'accorde-t-elle avec ce que le module a calculé ?
//  Ce fichier ne porte que des DONNÉES : la question (allemand, texte d'écran),
//  la gravité, le mode, la source. Le calcul vit dans pruefliste.js, sous le
//  nom donné par `pruefung`.
//
//  Numérotation : celle que le module lit déjà (siplaModell.js) — Kopf ;
//  1 (1.2 à 1.5) ; 2 (2.1, 2.2, 2.3, 2.8, 2.9, 2.10 à 2.16) ; 3 (3.1 à 3.8) ;
//  Anlagen ; Unterschriften (dont l'Abschnitt 4).
//
//  `bereits` : les codes d'alerte que le module rend DÉJÀ pour ce point
//  (pruefungen.js, siplaModell.js, regeln.js, systeme.js…). La liste ne refait
//  pas ces contrôles : elle regarde si l'alerte est sortie (elle fait alors
//  l'écart). `verweis` : les alertes du module qui touchent la même rubrique
//  sans en décider (rappels) : citées avec le point, sans changer son état.
//
//  Sources :
//    [V]  Vordruck 132.0118V10 « Sicherungsplan » (éditions du 16.01.2023 et
//         Version 2.0) : chaque rubrique citée par son numéro.
//    [R]  DGUV Regel 101-024, 4.5 et Anhang 4 (Sicherheitsfrist,
//         Annäherungsstrecke) — déjà la source de regeln.js.
//    [H]  La hiérarchie des mesures : le Vordruck lui-même range les mesures
//         de 2.1 et 2.2 par rang (1 = la plus haute) et porte, en regard de
//         chacune, la colonne « Ausschlusskriterium » (procédé RIMINI de la
//         Ril 132.0118) ; le principe légal est ArbSchG § 4 Nr. 5 (les mesures
//         individuelles passent après les autres). Le module ne LIT pas les
//         cases « Ausschlusskriterium » : le point est donc à cocher par le
//         Prüfer, jamais décidé en silence.
// ============================================================

/** Mêmes valeurs que HINWEIS_ART de dossier.js (un banc le vérifie). */
export const SCHWERE = Object.freeze({ SPERREND: "sperrend", ZU_QUITTIEREN: "zu_quittieren", INFO: "info" });
export const MODUS = Object.freeze({ AUTOMATISCH: "automatisch", PRUEFER: "pruefer" });
export const ZUSTAND_PUNKT = Object.freeze({ ERFUELLT: "erfuellt", OFFEN: "offen", NICHT_ZUTREFFEND: "nicht_zutreffend", ABWEICHUNG: "abweichung" });

export const ABSCHNITTE = Object.freeze([
  { id: "kopf", titel: "Kopf des Sicherungsplans" },
  { id: "1", titel: "1 Arbeitsstelle (Angaben des ausführenden Unternehmens)" },
  { id: "2", titel: "2 Angaben der anmeldenden Stelle" },
  { id: "3", titel: "3 Sicherungsplanung" },
  { id: "anlagen", titel: "Anlagen" },
  { id: "unterschriften", titel: "Unterschriften" },
]);

const V = (nr) => `Vordruck 132.0118V10, ${nr}`;
const Q_RANG = "Vordruck 132.0118V10, 2.1 und 2.2: Sicherungsmaßnahmen in Rangfolge mit Spalte „Ausschlusskriterium“ (Auswahlverfahren RIMINI der Ril 132.0118); ArbSchG § 4 Nr. 5";
const Q_31 = "Vordruck 132.0118V10, Tabelle zu Punkt 3.1; DGUV Regel 101-024, 4.5.7 und Anhang 4; Rechnung des Moduls (regeln.js)";
const Q_AS = "DGUV Regel 101-024, 4.5.9 und Anhang 4";

const S = SCHWERE.SPERREND;
const Q = SCHWERE.ZU_QUITTIEREN;
const I = SCHWERE.INFO;
const P = (id, abschnitt, rubrik, frage, schwere, pruefung, quelle, mehr = {}) => Object.freeze({
  id, abschnitt, rubrik, frage, schwere, modus: mehr.pruefer ? MODUS.PRUEFER : MODUS.AUTOMATISCH, pruefung, quelle, bereits: Object.freeze(mehr.bereits || []), verweis: Object.freeze(mehr.verweis || []),
});
const PRUEFER = { pruefer: true };

export const PRUEFPUNKTE = Object.freeze([
  // ── Kopf ──────────────────────────────────────────────────
  P("kopf_nummer", "kopf", "Kopf", "Trägt der Plan eine Sicherungsplan-Nummer?", S, "kopfNummer", V("Kopf"), { bereits: ["kein_sicherungsplan"] }),
  P("kopf_betra", "kopf", "Kopf", "Ist die Betra-Nummer genannt oder wird der Plan ohne Betra geführt?", Q, "kopfBetra", V("Kopf")),
  P("kopf_ausgabe", "kopf", "Kopf", "Ist die Ausgabe des Vordrucks bekannt?", I, "nurCodes", V("Fußzeile"), { bereits: ["ausgabe_unbekannt"] }),
  P("kopf_gueltigkeit", "kopf", "Kopf", "Sind „In Kraft ab“ und „Außer Kraft ab“ mit Datum und Uhrzeit eingetragen und liegt der Beginn vor dem Ende?", S, "kopfGueltigkeit", V("Kopf")),
  P("kopf_eingang", "kopf", "Kopf", "Liegt das Eingangsdatum nicht nach dem Beginn der Gültigkeit?", Q, "kopfEingang", V("Kopf")),
  P("kopf_dauer", "kopf", "Kopf / 1.4", "Liegt die Dauer der Arbeiten (1.4) innerhalb der Gültigkeit des Plans?", Q, "gueltigkeitDauer", V("Kopf und 1.4")),

  // ── 1 Arbeitsstelle ───────────────────────────────────────
  P("a1_vorhanden", "1", "1", "Ist der Abschnitt 1 vorhanden?", S, "a1Vorhanden", V("Abschnitt 1")),
  P("a1_arbeiten", "1", "1.2", "Ist die Art der Arbeiten beschrieben?", Q, "a1Arbeiten", V("1.2")),
  P("a1_ort", "1", "1.3", "Ist „Bahnhof“ oder „Freie Strecke“ angekreuzt und die Betriebsstelle bzw. die VzG-Strecke genannt?", Q, "a1Ort", V("1.3")),
  P("a1_km", "1", "1.3", "Sind von km und bis km eingetragen und ist von km kleiner als bis km?", Q, "a1Km", V("1.3")),
  P("a1_km_betriebsstelle", "1", "1.3", "Liegen von km und bis km innerhalb der genannten Betriebsstelle bzw. Strecke?", Q, "a1KmBetriebsstelle", V("1.3"), PRUEFER),
  P("a1_km_gleise", "1", "1.3 / 2.1 / 2.2", "Decken die Kilometerangaben der Gleise (2.1, 2.2) den Bereich der Arbeitsstelle (1.3)?", Q, "a1KmGleise", V("1.3, 2.1 und 2.2"), { verweis: ["km_mehrere_abschnitte"] }),
  P("a1_art", "1", "1.3", "Ist die Art der Arbeitsstelle angekreuzt (fest, wandernd, punktuell) und mit ihren Angaben versehen?", Q, "a1Art", V("1.3"), { bereits: ["laenge_wandernd_fehlt", "arbeitsort_ausserhalb"] }),
  P("a1_dauer", "1", "1.4", "Ist die Dauer der Arbeiten eingetragen?", Q, "a1Dauer", V("1.4")),
  P("a1_beschaeftigte", "1", "1.5", "Ist die Zahl der gleichzeitig anwesenden Beschäftigten genannt?", I, "a1Beschaeftigte", V("1.5")),
  P("a1_raeumzeit", "1", "1.5", "Ist die Räumzeit des Arbeitsgleises eingetragen und in die Sicherheitsfrist übernommen?", Q, "a1Raeumzeit", V("1.5"), { bereits: ["raeumzeit_nicht_in_frist", "raeumzeit_fehlt", "erhoehung_sicherheitsfrist_angekreuzt"] }),
  P("a1_stoerschall", "1", "1.5", "Sind Maschinen und Störschallpegel genannt und bleibt das Warnsignal darüber?", Q, "nurCodes", V("1.5"), { bereits: ["stoerschall_zu_hoch"] }),

  // ── 2 Angaben der anmeldenden Stelle ──────────────────────
  P("b_agl", "2", "2.1", "Ist ein Arbeitsgleis beschrieben oder ausdrücklich „kein Arbeitsgleis vorhanden“ erklärt?", S, "gleisOderKeins", V("2.1")),
  P("b_ngl", "2", "2.2", "Ist jedes Nachbargleis beschrieben oder ausdrücklich „kein Nachbargleis vorhanden“ erklärt?", S, "nachbarOderKeins", V("2.2")),
  P("b_massnahme", "2", "2.1 / 2.2", "Ist je Gleis genau eine Sicherungsmaßnahme angekreuzt?", S, "nurCodes", V("2.1 und 2.2"), { bereits: ["mehrere_massnahmen_angekreuzt", "keine_massnahme_angekreuzt"] }),
  P("b_massnahme_regel", "2", "2.1 / 2.2", "Ist die angekreuzte Maßnahme zugelassen und mit ihren Unterkästchen eindeutig?", S, "nurCodes", V("2.1 und 2.2"), { bereits: ["agl_massnahme_ohne_regel", "ngl_massnahme_ohne_regel", "agl_2_beide_unterkaestchen", "persoenliches_warngeraet_nicht_zugelassen", "gleisart_unbekannt"] }),
  P("b_rangfolge", "2", "2.1 / 2.2", "Ist für jede höherrangige, nicht gewählte Sicherungsmaßnahme ein Ausschlusskriterium angekreuzt (Begründung der niedrigeren Maßnahme)?", Q, "rangfolge", Q_RANG, PRUEFER),
  P("b_gesperrt_nachbar", "2", "2.1 / 2.2", "Gesperrtes Gleis: ist dort keine Warnung gefordert und jedes Nachbargleis mit einer Maßnahme behandelt?", S, "gesperrtNachbar", V("2.1 und 2.2")),
  P("b_unternehmen", "2", "2.3", "Ist das Sicherungsunternehmen genannt?", Q, "sicherungsunternehmen", V("2.3"), { bereits: ["anderes_sicherungsunternehmen"] }),
  P("b_vzul", "2", "2.8", "Ist die zulässige Geschwindigkeit für jedes Gleis eingetragen und eindeutig?", Q, "vzulJeGleis", V("2.8"), { bereits: ["gleis_mit_zwei_geschwindigkeiten"] }),
  P("b_fahrten", "2", "2.9", "Ist für jedes Gleis angegeben, ob Fahrten stattfinden?", Q, "fahrtenJeGleis", V("2.9"), { bereits: ["warnung_ohne_fahrten"] }),
  P("b_v_offen", "2", "2.9", "Ist für jedes nicht gesperrte Gleis die Geschwindigkeit während der Arbeiten eingetragen?", S, "vJeOffenesGleis", V("2.9"), { bereits: ["geschwindigkeit_2_9_fehlt", "geschwindigkeit_fehlt", "geschwindigkeit_ueber_grenze"] }),
  P("b_v_vzul", "2", "2.8 / 2.9", "Liegt die Geschwindigkeit während der Arbeiten nicht über der zulässigen Geschwindigkeit?", Q, "nurCodes", V("2.8 und 2.9"), { bereits: ["geschwindigkeit_ueber_vzul"] }),
  P("b_gesperrt_fahrten", "2", "2.1 / 2.9", "Stimmt die Sperrung (2.1, 2.2) mit der Angabe „Fahrten: Nein“ (2.9) überein?", Q, "gesperrtFahrten", V("2.1, 2.2 und 2.9")),
  P("b_210", "2", "2.10", "Ist die Lage des Sicherheitsraums festgelegt?", Q, "text210", V("2.10")),
  P("b_211", "2", "2.11", "Sind die Sicherungsmaßnahmen für den Weg zur und von der Arbeitsstelle angeordnet?", Q, "text211", V("2.11")),
  P("b_212", "2", "2.12", "Ist die Ausschaltung einzelner ATWS-Ketten geregelt oder als „entfällt“ gekennzeichnet?", I, "text212", V("2.12"), { verweis: ["ketten_ausschaltung_vorgesehen"] }),
  P("b_213", "2", "2.13", "Besondere Sicherungsmaßnahme angekreuzt: ist sie in 2.13 beschrieben?", S, "text213", V("2.2 und 2.13"), { bereits: ["besondere_massnahme_2_13"] }),
  P("b_214", "2", "2.14", "Zusätzliche Maßnahmen angekreuzt (2.2): sind sie in 2.14 beschrieben?", Q, "text214", V("2.2 und 2.14"), { verweis: ["vorgabe_beachten"] }),
  P("b_215", "2", "2.15", "Feste Absperrung zwischen 121 km/h und 160 km/h: sind die ergänzenden Regelungen in 2.15 eingetragen?", Q, "text215", V("2.15"), { verweis: ["feste_absperrung_121_160", "feste_absperrung_ueber_160"] }),
  P("b_216", "2", "2.16", "Sind die weiteren Angaben (2.16) in der Projektierung berücksichtigt?", I, "text216", V("2.16"), { verweis: ["vorgabe_beachten"] }),

  // ── 3 Sicherungsplanung ───────────────────────────────────
  P("c_31_rechenbar", "3", "3.1", "Lässt sich die Tabelle zu 3.1 für jedes Gleis berechnen?", S, "tabelleRechenbar", Q_31, { bereits: ["raeumzeit_fehlt", "sicherheitsfrist_fehlt", "frist_ausserhalb_tabelle", "la_geschwindigkeit_ueber_tabelle", "parameter_ausserhalb_regel"] }),
  P("c_31_as", "3", "3.1", "Hat jedes gewarnte Gleis eine Sicherheitsfrist und eine Annäherungsstrecke?", S, "annaeherungJeWarngleis", Q_AS),
  P("c_31_abgleich", "3", "3.1", "Stimmen die Werte der Tabelle 3.1 im Plan mit den vom Modul berechneten Werten überein?", S, "tabelleAbgleich", Q_31),
  P("c_neben", "3", "3", "Stimmt „Arbeiten neben dem Gleis“ in Abschnitt 3 mit Abschnitt 1.3 überein?", Q, "nebenDemGleis", V("1.3 und 3")),
  P("c_32", "3", "3.2", "Zusätzliche Warnsignalgeber auf Fahrzeugen angekreuzt: sind die Fahrzeuge in 3.2 genannt?", Q, "text32", V("2.2, 2.16 und 3.2")),
  P("c_33", "3", "3.3", "Ist Abschnitt 3.3 ausgefüllt oder als „entfällt“ gekennzeichnet?", I, "immer", V("3.3"), PRUEFER),
  P("c_34", "3", "3.4", "Ist der Sicherheitsraum (3.4) festgelegt und stimmt er mit 2.10 überein?", Q, "text34", V("2.10 und 3.4")),
  P("c_35", "3", "3.5", "Warnsystem gefordert: verweist 3.5 auf die Projektierung und liegt ein Blatt vor?", S, "text35", V("3.5")),
  P("c_36", "3", "3.6", "Warnsystem gefordert: ist 3.6 ausgefüllt (Kennzeichnung der Warnbereichsgrenzen oder „entfällt“)?", S, "text36", V("2.12 und 3.6"), { bereits: ["warnbereichsgrenzen_kennzeichnung_fehlt"] }),
  P("c_37", "3", "3.7", "Absperrposten gewählt: ist 3.7 ausgefüllt?", Q, "text37", V("3.7"), { bereits: ["absperrposten_agl_nicht_gesperrt"], verweis: ["absperrposten_zuordnung_begruenden"] }),
  P("c_38", "3", "3.8", "Stimmt 3.8 (Weg zur Arbeitsstelle) mit 2.11 überein?", Q, "text38", V("2.11 und 3.8")),
  P("c_system", "3", "3.5", "Hält das gewählte Warnsystem seine Grenzen ein?", S, "nurCodes", "Liste der Systemgrenzen des gewählten Warnsystems", { bereits: ["system_profil_unbekannt", "system_abstand_fehlt", "system_nicht_fuer_einschaltung", "warnbereich_ueber_systemgrenze", "warngeber_ueber_systemgrenze", "einschaltstellen_ueber_systemgrenze", "detektor_geschwindigkeit_ueberschritten", "kabel_ueber_systemgrenze", "einschaltung_waehlen"] }),

  // ── Anlagen ───────────────────────────────────────────────
  P("d_projektierung", "anlagen", "Anlagen", "Warnsystem oder Sicherungsposten gewählt: liegt die Projektierung als Anlage vor und ist sie im Feld „Anlagen“ genannt?", S, "anlageProjektierung", V("3.5 und Anlagen")),
  P("d_skizze", "anlagen", "Anlagen", "Liegt die bemaßte Skizze zu Abschnitt 1.3 als Anlage bei?", Q, "anlageSkizze", V("1.3")),
  P("d_fa", "anlagen", "Anlagen", "Feste Absperrung gewählt: ist ihre Planung berechnet?", Q, "anlageFesteAbsperrung", V("2.2 Nr. 2 und 3"), { bereits: ["fa_abstand_unter_1_90", "fa_gbm_gleisabstand_unter_5", "fa_holm_ueber_3_20", "fa_oeffnung_ausserhalb"] }),
  P("d_anlage3", "anlagen", "Anlagen", "Ausschaltung von ATWS-Ketten vorgesehen: ist die Anlage 3 (Einweisung in die Abschaltung) beigefügt?", S, "anlage3", V("2.12 und Anlage 3"), PRUEFER),
  P("d_vollstaendig", "anlagen", "Anlagen", "Sind alle im Feld „Anlagen“ genannten Anlagen beigefügt und lesbar?", Q, "anlagenGenannt", V("Anlagen"), PRUEFER),

  // ── Unterschriften (vom Modul nicht gelesen) ──────────────
  P("u_bzs", "unterschriften", "Abschnitt 2", "Hat die anmeldende Stelle „für die sachliche Richtigkeit“ mit Datum unterschrieben?", S, "immer", V("Abschnitt 2, Unterschrift"), PRUEFER),
  P("u_fristunterschreitung", "unterschriften", "Abschnitt 2", "Bei Fristunterschreitung: ist der zugehörige Abschnitt ausgefüllt?", I, "immer", V("Abschnitt 2, „Nur bei Fristunterschreitung auszufüllen“"), PRUEFER),
  P("u_planung", "unterschriften", "Abschnitt 3", "Hat der für die Sicherungsplanung Verantwortliche mit Datum unterschrieben?", S, "immer", V("Abschnitt 3, Unterschrift"), PRUEFER),
  P("u_durchfuehrung", "unterschriften", "Abschnitt 4", "Ist der Abschnitt 4 (Durchführung der Sicherungsmaßnahmen) für die Übernahme vorbereitet?", Q, "immer", V("Abschnitt 4"), PRUEFER),
]);

export const punktVon = (id) => PRUEFPUNKTE.find((p) => p.id === id) || null;
