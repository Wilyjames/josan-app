// =============================================================================
// scripts/ablaeufe-1216/signale-spec.mjs — ABL-AUDIT 16.12 : LA répartition des signaux par profil (v2-1216).
// Une ligne par type de signal (typ de public.notifications, ou règle de la file). Pour chacun :
//   profile : qui le reçoit (profils du bureau ; "mitarbeiter" = la personne concernée, "traeger" = qui porte le pas)
//   kanal   : "sofort" (Glocke + Push), "digest" (une fois par jour, regroupé), "still" (visible dans l'app, sans sonner)
//   wann    : le moment (après que la donnée existe, avant l'échéance)
//   ablauf  : "id#nr" du catalogue v2-1216, ou null = hors Planspiel (technique, chat, système)
//   grund   : pourquoi ce changement (vide = inchangé)
// « Avant » est lu dans docs/ablaeufe-1216/messung-prod-1216.json (comptes agrégés, 30 jours) par katalog-bauen.mjs.
// Règle de charge : un signal part UNE fois par fait, sur l'événement (pas de sondage) ; un rappel au plus par palier.
// =============================================================================

export const SIGNALE = [
  // ---- Kraftstoff : le profil Kraftstoff n'en recevait AUCUN (0 en 30 jours) -----------------------------------------
  { typ: "kraftstoff_anfrage", profile: ["kraftstoff"], kanal: "sofort", wann: "Beim Eingang der Tankanfrage", ablauf: "tankbeleg#1",
    grund: "Allait à master, verwaltung, einsatzleiter, lnb, material : jamais au profil qui porte tankbeleg#1." },
  { typ: "kraftstoff_freigabe", profile: ["kraftstoff"], kanal: "digest", wann: "Nach der Freigabe, einmal täglich gesammelt", ablauf: "tankbeleg#1",
    grund: "Allait à master, chefin, lohn, teamleiter (≈ 1000 / 30 Tage) : une information de suivi, pas une décision." },
  { typ: "tankbeleg_eingereicht", profile: ["kraftstoff"], kanal: "sofort", wann: "Beim Einreichen des Belegs", ablauf: "tankbeleg#2",
    grund: "Allait à 5 profils sauf Kraftstoff." },
  { typ: "tankbeleg_ergaenzt", profile: ["kraftstoff"], kanal: "still", wann: "Beim Ergänzen des Belegs", ablauf: "tankbeleg#2", grund: "Même fait que tankbeleg_eingereicht : ne sonne pas une 2e fois." },
  { typ: "tankbeleg_doppelt", profile: ["kraftstoff"], kanal: "sofort", wann: "Wenn die Prüfung einen Doppelbeleg findet", ablauf: "tankbeleg#2", grund: "Allait au master seul." },
  { typ: "tankbeleg_mahnung", profile: ["mitarbeiter"], kanal: "sofort", wann: "Werktag 2 nach der Freigabe ohne Beleg (= Frist von tank_beleg_fehlt#1)", ablauf: "tank_beleg_fehlt#1",
    grund: "1re Mahnung à J+3, après la Frist de 2 WT du pas ; la copie au bureau (5 profils) disparaît : le pas est déjà dans « Du bist dran »." },
  { typ: "tankbeleg_fehlt", profile: ["mitarbeiter"], kanal: "sofort", wann: "Einmal, wenn die Frist überschritten ist", ablauf: "tank_beleg_fehlt#1", grund: "" },
  { typ: "tankbeleg_geprueft", profile: ["mitarbeiter"], kanal: "still", wann: "Nach der Prüfung", ablauf: "tankbeleg#2", grund: "Information sans geste : ne sonne plus." },
  { typ: "kraftstoff_anfrage_angenommen", profile: ["mitarbeiter"], kanal: "sofort", wann: "Bei der Entscheidung", ablauf: "tankbeleg#1", grund: "" },
  { typ: "kraftstoff_anfrage_abgelehnt", profile: ["mitarbeiter"], kanal: "sofort", wann: "Bei der Entscheidung", ablauf: "tankbeleg#1", grund: "" },
  // ---- Fuhrpark : 3 signaux reçus en 30 jours ----------------------------------------------------------------------
  { typ: "fz_bedarf", profile: ["fuhrpark"], kanal: "sofort", wann: "Wenn der Wochenplan einen Fahrzeugbedarf ohne Fahrzeug hat", ablauf: "wochenbedarf#1",
    grund: "Allait à master, chefin, material — jamais à Fuhrpark." },
  { typ: "fz_tuev", profile: ["fuhrpark"], kanal: "digest", wann: "60 und 30 Tage vor dem TÜV-Termin (einmal je Stufe)", ablauf: "fahrzeug#1",
    grund: "Allait à master, chefin, material, mitarbeiter ; 4 voies pour le même TÜV (règle, Glocke serveur, palier 60, navigateur) → une seule." },
  { typ: "fahrzeug_tuev", profile: ["fuhrpark"], kanal: "still", wann: "—", ablauf: "fahrzeug#1", grund: "Doublon de fz_tuev : fondu dans fz_tuev." },
  { typ: "fz_protokoll", profile: ["fuhrpark"], kanal: "sofort", wann: "Wenn der Mitarbeiter das Übernahme- oder Rückgabeprotokoll abschickt", ablauf: "fahrzeug_nehmen#2",
    grund: "Allait à master, material, mitarbeiter." },
  { typ: "fuehrerschein_laeuft_ab", profile: ["fuhrpark", "mitarbeiter"], kanal: "digest", wann: "30 Tage vor dem Ablauf (nicht danach)", ablauf: "fuehrerschein_kontrolle#1",
    grund: "Partait une fois le permis expiré ; allait aussi à material." },
  { typ: "fahrzeug_zugeordnet", profile: ["mitarbeiter"], kanal: "sofort", wann: "Bei der Zuordnung", ablauf: "fahrzeug_nehmen#1", grund: "" },
  { typ: "fahrzeug_entzogen", profile: ["mitarbeiter"], kanal: "sofort", wann: "Beim Entzug", ablauf: "fahrzeug_rueckgabe#1", grund: "" },
  // ---- Unterkunft : 0 reçu en 30 jours ----------------------------------------------------------------------------
  { typ: "unterkunft_entscheidung", profile: ["traeger"], kanal: "sofort", wann: "Wenn eine Unterkunft zur Entscheidung steht", ablauf: "unterkunft#2",
    grund: "Allait à 7 profils (dont lohn, qm, lnb) sauf Unterkunft ; va aux deux porteurs du pas (Unterkunft et Kraftstoff : Tankgeld oder Unterkunft)." },
  { typ: "unterkunft_pruefung_kandidat", profile: ["unterkunft"], kanal: "digest", wann: "Einmal täglich", ablauf: "unterkunft#3", grund: "Allait à lnb, master, EL." },
  { typ: "unterkunft_abgewaehlt", profile: ["unterkunft"], kanal: "still", wann: "Bei der Abwahl", ablauf: "unterkunft#3", grund: "Allait à lnb, master, EL." },
  { typ: "unterkunft_freigegeben", profile: ["mitarbeiter"], kanal: "sofort", wann: "Bei der Zuweisung", ablauf: "unterkunft_einzug#2", grund: "Les copies verwaltung / master tombent." },
  // ---- Einsatzleitung : 1762 signaux en 30 jours, 17 lus ------------------------------------------------------------
  { typ: "zuweisung_status", profile: ["einsatzleiter"], kanal: "digest", wann: "Einmal am Morgen: offene Antworten des Wochenplans", ablauf: "wochenplan_bestaetigung#1",
    grund: "≈ 1900 / 30 Tage, une Glocke par réponse, aussi à chefin et master : regroupé en un digest pour le seul porteur du pas." },
  { typ: "bestaetigung_offen", profile: ["einsatzleiter"], kanal: "digest", wann: "Am Tag vor Schichtbeginn, wenn noch offen", ablauf: "wochenplan_bestaetigung#1",
    grund: "Allait aussi à chefin et master ; même fait que zuweisung_status → dans le même digest." },
  { typ: "bestaetigung_erinnerung", profile: ["mitarbeiter"], kanal: "sofort", wann: "Einmal, 24 Std. nach dem Senden ohne Antwort", ablauf: "wochenplan_bestaetigung#1", grund: "" },
  { typ: "ma_absage", profile: ["einsatzleiter"], kanal: "sofort", wann: "Bei der Absage", ablauf: "abwesenheit_ersatz#1", grund: "Les copies chefin / master tombent : elles reviennent par l'escalade si le pas reste ouvert." },
  { typ: "abwesenheit_konflikt", profile: ["einsatzleiter"], kanal: "sofort", wann: "Wenn eine Abwesenheit eine geplante Schicht trifft", ablauf: "abwesenheit_ersatz#1",
    grund: "Allait à EL, master, chefin à égalité (≈ 380 / 30 Tage)." },
  { typ: "schicht_abgelehnt_ohne_ersatz", profile: ["einsatzleiter"], kanal: "sofort", wann: "Bei der Ablehnung", ablauf: "abwesenheit_ersatz#1", grund: "Copies chefin / master → escalade." },
  { typ: "schicht_ohne_ersatz_eskalation", profile: ["teamleiter", "chefin"], kanal: "sofort", wann: "2 Tage vor der Schicht, wenn noch ohne Ersatz", ablauf: "abwesenheit_ersatz#1",
    grund: "Partait à J-1 (trop tard) et allait aussi à lohn." },
  { typ: "ist_abweichung", profile: ["einsatzleiter"], kanal: "digest", wann: "Einmal am Morgen für den Vortag", ablauf: "einsatz_zur_rechnung#1",
    grund: "≈ 340 / 30 Tage à chefin, EL, master à égalité ; 15 lus sur 1986." },
  { typ: "ma_checkin_fehlt", profile: ["einsatzleiter"], kanal: "sofort", wann: "30 Min. nach Schichtbeginn ohne Check-in", ablauf: "wochenplan_bestaetigung#2", grund: "La copie au Mitarbeiter tombe (il a ma_checkin_erinnerung)." },
  { typ: "ma_checkin_erinnerung", profile: ["mitarbeiter"], kanal: "sofort", wann: "Zum Schichtbeginn", ablauf: "wochenplan_bestaetigung#2", grund: "" },
  { typ: "notenvorschlag_offen", profile: ["einsatzleiter"], kanal: "digest", wann: "Einmal täglich", ablauf: "bewertung_stellungnahme#1", grund: "Copies chefin / master tombent." },
  { typ: "material_geplant", profile: ["material"], kanal: "digest", wann: "Einmal täglich", ablauf: "wochenbedarf#1", grund: "Copies master / EL tombent." },
  { typ: "material_vorschlag_entschieden", profile: ["einsatzleiter"], kanal: "still", wann: "Bei der Entscheidung", ablauf: "mietmaterial#1", grund: "Copies chefin / master tombent ; retour à qui a demandé le matériel (mietmaterial#1)." },
  { typ: "einweisung_fehlt", profile: ["einsatzleiter"], kanal: "sofort", wann: "1 Werktag vor Schichtbeginn", ablauf: "sicherungsplan#4", grund: "Partait au début de la Schicht : trop tard." },
  // ---- Mitarbeiter-Dossiers -----------------------------------------------------------------------------------------
  { typ: "dokument_ablauf", profile: ["mitarbeiter", "verwaltung"], kanal: "digest", wann: "30 Tage vor dem Ablauf, einmal", ablauf: "nachweis_ablauf#1",
    grund: "Allait aussi à lohn, qm, master, EL (≈ 2000 / 30 Tage) ; l'EL n'est concerné que si une Schicht est touchée (nachweis_ablauf#2)." },
  { typ: "nachweis_eingereicht", profile: ["verwaltung"], kanal: "sofort", wann: "Beim Einreichen", ablauf: "nachweis_ablauf#3", grund: "Copies master / lohn / qm tombent." },
  { typ: "schicht_zuweisung", profile: ["mitarbeiter"], kanal: "sofort", wann: "Bei der Zuweisung", ablauf: "wochenplan_bestaetigung#1", grund: "Allait aussi à verwaltung, lohn, qm, master : la personne concernée seule." },
  { typ: "antrag_neu", profile: ["traeger"], kanal: "sofort", wann: "Beim Eingang des Antrags", ablauf: "urlaub_antrag#1",
    grund: "Allait à 7 profils ; va au porteur du 1er pas de l'Ablauf du type d'Antrag (Urlaub → verwaltung + teamleiter, Vorschuss → lohn, sonstiger → verwaltung, Auslage → verwaltung)." },
  { typ: "antrag_entschieden", profile: ["mitarbeiter"], kanal: "sofort", wann: "Bei der Entscheidung", ablauf: "urlaub_antrag#3", grund: "" },
  // ---- Aufgaben, LN, Planung ----------------------------------------------------------------------------------------
  { typ: "aufgabe_erinnerung", profile: ["traeger"], kanal: "sofort", wann: "Am Frist-Tag, einmal", ablauf: "aufgabe_delegieren#2", grund: "Allait aussi à master et chefin (≈ 650 / 30 Tage, 20 lus)." },
  { typ: "aufgabe_eskaliert", profile: ["auftraggeber"], kanal: "sofort", wann: "1 Werktag nach der Frist", ablauf: "aufgabe_delegieren#3", grund: "Allait à master et chefin, jamais à qui a donné la tâche." },
  { typ: "kette_schritt_wartet", profile: ["traeger"], kanal: "still", wann: "Wenn ein Schritt an dich übergeben wird", ablauf: "*", grund: "« Wartet auf dich » n'allait qu'à master et EL : il va au porteur du pas, sans sonner (il est dans « Du bist dran »)." },
  { typ: "netz_motor", profile: ["traeger"], kanal: "digest", wann: "Paliers: Frist-Tag, +1 Werktag, +3 Werktage (urgent: +2 Std., +4 Std., +8 Std.)", ablauf: "*",
    grund: "Paliers 1/2/3/5 WT appliqués aussi aux pas urgents (Frist 0) : la GF n'arrivait qu'à J+5 WT." },
  { typ: "ln_eingereicht", profile: ["lnb"], kanal: "sofort", wann: "Beim Einreichen", ablauf: "ln_anforderung#3", grund: "Copies master / EL / projektmanager tombent." },
  { typ: "ln_fehlt", profile: ["lnb"], kanal: "digest", wann: "Wenn der Zeitbefund der Woche bestätigt ist und der LN fehlt", ablauf: "ln_anforderung#2",
    grund: "Partait avant la validation du Zeitbefund (trop tôt) ; 3 voies le lundi (06:30, 06:35, règle) → une." },
  { typ: "ln_digital_zurueckgesetzt", profile: ["lnb"], kanal: "sofort", wann: "Beim Zurücksetzen", ablauf: "ln_anforderung#4", grund: "Copies master / PM / EL tombent." },
  { typ: "ln_abgelehnt_eskalation", profile: ["lnb", "einsatzleiter"], kanal: "sofort", wann: "1 Werktag nach der Ablehnung ohne Klärung", ablauf: "ln_anforderung#4", grund: "La copie master tombe." },
  { typ: "rechnung_fehlt", profile: ["lnb"], kanal: "digest", wann: "1 Werktag nach Wochenabschluss", ablauf: "einsatz_zur_rechnung#4", grund: "Partait sur la semaine en cours, avant qu'une facture puisse exister." },
  { typ: "plan_lv", profile: ["projektmanager"], kanal: "digest", wann: "Einmal täglich", ablauf: "angebot_auftrag#3", grund: "Copies master / EL tombent." },
  { typ: "statistik_daten_unvollstaendig", profile: ["statistiker"], kanal: "digest", wann: "Einmal wöchentlich", ablauf: "projekt_controlling#3", grund: "Allait à master et chefin, jamais au Statistiker." },
  { typ: "anforderung_ueberfaellig", profile: ["traeger"], kanal: "sofort", wann: "1 Werktag nach der Frist", ablauf: "aufgabe_delegieren#2",
    grund: "Les 6 flux partageaient une ligne de catalogue → einsatzleiter + lohn : lohn recevait 6 signaux hors paie." },
  { typ: "bg_anzeige_frist", profile: ["verwaltung", "chefin"], kanal: "sofort", wann: "Am Tag nach dem Unfall (Kalendertage), GF am 2. Kalendertag", ablauf: "arbeitsunfall#2",
    grund: "GF appelée à J+3 (le jour de l'échéance) et Frist comptée en WT au lieu de jours calendaires." },
  { typ: "problem_gemeldet", profile: ["teamleiter", "einsatzleiter"], kanal: "sofort", wann: "Bei der Meldung", ablauf: "problem_baustelle#1", grund: "Hors registre (ni fonction ni lien Netz)." },
  { typ: "nk_frist", profile: ["einsatzleiter"], kanal: "sofort", wann: "1 Werktag vor der Frist der Maßnahme", ablauf: "nichtkonformitaet#2", grund: "S110/S111 démarraient l'Ablauf NK après la Frist ; va à qui met la mesure en œuvre (Einsatzleitung), le QM en escalade." },
  { typ: "material_rueckgabe_faellig", profile: ["mitarbeiter"], kanal: "sofort", wann: "Am Tag nach dem Nutzungsende", ablauf: "material_qr#2", grund: "Signalé à 7 jours pour un pas à Frist 1 WT." },
  // ---- hors Planspiel : technique, communication, système -----------------------------------------------------------
  { typ: "push_fehlt", profile: ["mitarbeiter"], kanal: "digest", wann: "Einmal wöchentlich", ablauf: null, grund: "Technique ; les copies bureau (8 profils) tombent." },
  { typ: "chat_nachricht", profile: ["traeger"], kanal: "sofort", wann: "—", ablauf: null, grund: "" },
  { typ: "team_nachricht", profile: ["mitarbeiter"], kanal: "sofort", wann: "—", ablauf: null, grund: "" },
  { typ: "dispo_nachricht", profile: ["traeger"], kanal: "sofort", wann: "—", ablauf: null, grund: "" },
];

/** Les escalades (paliers) par nature de Frist. */
export const PALIERS = Object.freeze({
  normal: { einheit: "Werktage", stufen: [{ nach: 0, an: "traeger" }, { nach: 1, an: "vertretung" }, { nach: 3, an: "chefin" }] },
  dringend: { einheit: "Std.", stufen: [{ nach: 2, an: "traeger" }, { nach: 4, an: "vertretung" }, { nach: 8, an: "chefin" }] },
  vorher: { avant: "1/2/3/5 Werktage nach der Frist, für alle Schritte (reglerSimulation.js:108)" },
});

/** Le nom allemand de chaque signal, tel que le Planspiel l'affiche (« du », simple). */
export const SIGNAL_NAMEN = Object.freeze({
  kraftstoff_anfrage: "Neue Tankanfrage", kraftstoff_freigabe: "Tankfreigabe erteilt", tankbeleg_eingereicht: "Tankbeleg eingereicht",
  tankbeleg_ergaenzt: "Tankbeleg ergänzt", tankbeleg_doppelt: "Möglicher Doppelbeleg", tankbeleg_mahnung: "Tankbeleg fehlt noch (Mahnung)",
  tankbeleg_fehlt: "Tankbeleg fehlt", tankbeleg_geprueft: "Tankbeleg geprüft", kraftstoff_anfrage_angenommen: "Tankanfrage angenommen",
  kraftstoff_anfrage_abgelehnt: "Tankanfrage abgelehnt", fz_bedarf: "Fahrzeug fehlt im Wochenplan", fz_tuev: "TÜV wird fällig",
  fahrzeug_tuev: "TÜV wird fällig (alt)", fz_protokoll: "Fahrzeugprotokoll eingegangen", fuehrerschein_laeuft_ab: "Führerschein läuft ab",
  fahrzeug_zugeordnet: "Fahrzeug zugeordnet", fahrzeug_entzogen: "Fahrzeug entzogen", unterkunft_entscheidung: "Unterkunft zur Entscheidung",
  unterkunft_pruefung_kandidat: "Unterkunft zu prüfen", unterkunft_abgewaehlt: "Unterkunft abgewählt", unterkunft_freigegeben: "Unterkunft zugewiesen",
  zuweisung_status: "Antworten auf den Wochenplan", bestaetigung_offen: "Bestätigung noch offen", bestaetigung_erinnerung: "Erinnerung: Schicht bestätigen",
  ma_absage: "Absage eines Mitarbeiters", abwesenheit_konflikt: "Abwesenheit trifft eine Schicht", schicht_abgelehnt_ohne_ersatz: "Schicht abgelehnt, ohne Ersatz",
  schicht_ohne_ersatz_eskalation: "Schicht weiter ohne Ersatz", ist_abweichung: "Ist weicht vom Plan ab", ma_checkin_fehlt: "Check-in fehlt",
  ma_checkin_erinnerung: "Erinnerung: Check-in", notenvorschlag_offen: "Bewertung offen", material_geplant: "Material geplant",
  material_vorschlag_entschieden: "Materialvorschlag entschieden", einweisung_fehlt: "Einweisung fehlt", dokument_ablauf: "Nachweis läuft ab",
  nachweis_eingereicht: "Nachweis eingereicht", schicht_zuweisung: "Neue Schicht", antrag_neu: "Neuer Antrag", antrag_entschieden: "Antrag entschieden",
  aufgabe_erinnerung: "Aufgabe heute fällig", aufgabe_eskaliert: "Aufgabe überfällig", kette_schritt_wartet: "Ein Schritt wartet auf dich",
  netz_motor: "Erinnerung des Zwillings", ln_eingereicht: "LN eingereicht", ln_fehlt: "LN fehlt", ln_digital_zurueckgesetzt: "Digitaler LN zurückgesetzt",
  ln_abgelehnt_eskalation: "LN abgelehnt und nicht geklärt", rechnung_fehlt: "Rechnung zur Woche fehlt", plan_lv: "Leistungsverzeichnis im Plan",
  statistik_daten_unvollstaendig: "Daten für die Statistik unvollständig", anforderung_ueberfaellig: "Anforderung überfällig", bg_anzeige_frist: "Frist der BG-Unfallanzeige",
  problem_gemeldet: "Problem auf der Baustelle", nk_frist: "Frist einer Maßnahme (Nichtkonformität)", material_rueckgabe_faellig: "Material zurückgeben",
  push_fehlt: "Push ist nicht eingerichtet", chat_nachricht: "Neue Chat-Nachricht", team_nachricht: "Neue Team-Nachricht", dispo_nachricht: "Neue Nachricht der Dispo",
});
