// ============================================================
//  SIGNALE V2-1216 (concept:signale_v2_1216) — LA source unique des signaux du jumeau numérique.
//  Ordre de la Chefin (16.12.2026) : tout le jumeau prend en compte les nouveaux Abläufe ET les nouveaux signaux,
//  sans perte de fonction. Session SIGNALE. Fiche : docs/schalter/concept-signale-v2-1216.md ; rapport :
//  docs/signale-1216/RAPPORT.md.
//
//  Ce module est des DONNÉES (aucun import, aucune lecture, aucune écriture). Pour chaque type de signal il dit :
//   · ablauf   : le pas du catalogue tiré du code (« Ablauf#Schritt » de src/modules/planspiel1215/lesen/ablaeufeV2_1216.gen.json)
//                auquel le signal appartient, ou null avec `ohneAblauf` (la raison : technique, communication, hors app) ;
//   · an       : le PROFIL destinataire = le porteur du pas (profil du Schritt dans le catalogue), jamais une personne.
//                Rôles spéciaux, jamais des profils du bureau : "mitarbeiter" (la personne concernée, betroffen),
//                "traeger" (qui porte le pas / l'Aufgabe), "auftraggeber" (qui a donné l'Aufgabe), "jedes" (chaque compte
//                pour lui-même). GF (chefin) et Admin (master) : seulement au 3e palier ou pour LEUR décision (`eigene`).
//   · kanal    : "sofort" (Glocke + Push), "digest" (une fois par jour et par profil, via netz-signal-digest),
//                "still" (visible dans l'app, sans son ni Push) ;
//   · wann     : le moment, en allemand (« du », « Std. ») ; `moment` : sa forme calculable ;
//   · frist    : { wt } (Werktage RP) ou { std } (Std., pas urgent) ; les paliers en découlent (paliersVon) ;
//   · familie  : la famille de doublons (C.4) : UN type par fait ;
//   · vorher   : les sources d'avant (ALT) reprises ou fondues dans ce type.
//  Lohn : aucun signal hors paie ; les signaux de paie ne sont ni lus ni touchés (PAIE_UNVERAENDERT).
//  Un type de notification absent d'ici reste tel qu'aujourd'hui, même clé AN (aucune perte).
// ============================================================

export const SIGNALE_V2_SCHALTER = "concept:signale_v2_1216";

/** La clé, lue dans la carte read_from déjà lue (aucune lecture de plus). Seul « an » allume. */
export function signaleV2An(karte) {
  try { return !!karte && typeof karte === "object" && karte[SIGNALE_V2_SCHALTER] === "an"; } catch { return false; }
}

/** C8 K7 (17.12) : les signaux câblés pour les trous de K6 ne comptent que sous CETTE clé aussi (AUS par défaut). */
export const TROUS_SCHALTER = "hotfix:signal_trous_1217";
/** Un signal porté par une clé de plus (`schalter`) n'est actif que si cette clé est « an » dans la carte. */
export function signalAktiv(s, karte) {
  try { return !!s && (!s.schalter || (!!karte && typeof karte === "object" && karte[s.schalter] === "an")); } catch { return false; }
}

export const KANAELE = Object.freeze(["sofort", "digest", "still"]);
export const SONDER = Object.freeze(["mitarbeiter", "traeger", "auftraggeber", "jedes"]);
export const BUERO = Object.freeze(["chefin", "master", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker", "projektmanager", "lohn", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb", "qm"]);

// Les 11 familles de doublons (annexe B, C.4) : chacune finit en UN type.
export const FAMILIEN = Object.freeze({
  tuev: "TÜV", fuehrerschein: "Führerschein", bestand: "Bestand niedrig", miete: "Mietende", ln_woche: "LN der Woche",
  lv: "Leistungsverzeichnis", bestaetigung: "Bestätigung", kraftstoff_beleg: "Kraftstoff und Beleg", aufgabe: "Aufgabe",
  problem: "Problem auf der Baustelle", nachweis: "Nachweis",
});

const T = (typ, name, ablauf, an, kanal, wann, rest = {}) => Object.freeze({ typ, name, ablauf, an: Object.freeze(an), kanal, wann, ...rest });

export const SIGNALE = Object.freeze([
  // ---- Kraftstoff : 0 signal reçu en 30 jours, ses 5 signaux allaient à 5 autres profils ---------------------------------
  T("kraftstoff_anfrage", "Neue Tankanfrage", "kraftstoff_ablauf_leitstand_entscheidung#1", ["kraftstoff"], "sofort", "Beim Eingang der Tankanfrage",
    { moment: { art: "ereignis" }, frist: { std: 4 }, familie: "kraftstoff_beleg", vorher: ["glocke:kraftstoff_anfrage", "regel:kraftstoff_offen", "regel:anforderung_ueberfaellig_kraftstoff"],
      grund: "Ging an master, verwaltung, einsatzleiter, lnb, material, nie an Kraftstoff, den Träger der Entscheidung." }),
  T("kraftstoff_freigabe", "Tankfreigabe erteilt", "kraftstoff_ablauf_leitstand_entscheidung#1", ["kraftstoff"], "digest", "Nach der Freigabe, einmal am Tag gesammelt",
    { moment: { art: "ereignis" }, vorher: ["glocke:kraftstoff_freigabe"], grund: "Ging an master, chefin, lohn, teamleiter (1 041 in 30 Tagen): eine Nachverfolgung, keine Entscheidung. Lohn bekommt kein Signal außerhalb der Lohnabrechnung." }),
  T("tankbeleg_eingereicht", "Tankbeleg eingereicht", "kraftstoff_ablauf_leitstand_pruefung#1", ["kraftstoff"], "sofort", "Beim Einreichen des Belegs",
    { moment: { art: "ereignis" }, frist: { wt: 2 }, familie: "kraftstoff_beleg", vorher: ["glocke:tankbeleg_eingereicht"], grund: "Ging an 5 Profile, nur nicht an Kraftstoff." }),
  T("tankbeleg_ergaenzt", "Tankbeleg ergänzt", "kraftstoff_ablauf_leitstand_pruefung#1", ["kraftstoff"], "still", "Beim Ergänzen des Belegs",
    { moment: { art: "ereignis" }, familie: "kraftstoff_beleg", vorher: ["glocke:tankbeleg_ergaenzt"], grund: "Derselbe Beleg wie „Tankbeleg eingereicht“: klingelt kein zweites Mal." }),
  T("tankbeleg_doppelt", "Möglicher Doppelbeleg", "kraftstoff_ablauf_leitstand_belegverfolgung#5", ["kraftstoff"], "sofort", "Wenn die Prüfung einen Doppelbeleg findet",
    { moment: { art: "ereignis" }, vorher: ["glocke:tankbeleg_doppelt"], grund: "Ging nur an master." }),
  T("kraftstoff_nachricht", "Nachricht zum Tankbeleg", "kraftstoff_ablauf_leitstand_belegverfolgung#2", ["kraftstoff"], "sofort", "Wenn der Mitarbeiter zum Beleg schreibt",
    { moment: { art: "ereignis" }, vorher: ["glocke:kraftstoff_nachricht"], grund: "Ging an 5 Profile, nicht an Kraftstoff." }),
  T("tankbeleg_mahnung", "Tankbeleg fehlt noch", "kraftstoff_ablauf_ma_beleg#2", ["mitarbeiter"], "sofort", "Am Frist-Tag (2 Werktage nach der Freigabe), wenn der Beleg fehlt",
    { moment: { art: "frist" }, frist: { wt: 2 }, nachfasser: "kraftstoff", nachfasserAblauf: "kraftstoff_ablauf_leitstand_belegverfolgung#1", familie: "kraftstoff_beleg",
      vorher: ["glocke:tankbeleg_mahnung", "glocke:tankbeleg_fehlt", "regel:beleg_fehlt", "server:waechter-uhr#ks_beleg"],
      grund: "Die 1. Mahnung kam an Tag 3/7/14, nach der Frist von 2 Werktagen; die Kopien an 5 Büro-Profile fallen weg: Kraftstoff kommt auf der 2. Stufe." }),
  T("kraftstoff_entschieden", "Tankanfrage entschieden", "kraftstoff_ablauf_ma_anfrage#1", ["mitarbeiter"], "sofort", "Bei der Entscheidung über deine Anfrage",
    { moment: { art: "ereignis" }, vorher: ["glocke:kraftstoff_anfrage_angenommen", "glocke:kraftstoff_anfrage_abgelehnt", "glocke:kraftstoff_freigabe_korrigiert"], grund: "Unverändert an die betroffene Person; ein Typ statt drei." }),
  T("tankbeleg_rueckmeldung", "Rückmeldung zu deinem Tankbeleg", "kraftstoff_ablauf_ma_beleg#2", ["mitarbeiter"], "sofort", "Wenn dein Beleg abgelehnt wird, eine Korrektur oder Differenz hat",
    { moment: { art: "ereignis" }, vorher: ["glocke:tankbeleg_abgelehnt", "glocke:tankbeleg_korrektur", "glocke:tankbeleg_differenz"], grund: "Unverändert an die betroffene Person (ein Handgriff nötig)." }),
  T("tankbeleg_geprueft", "Tankbeleg geprüft", "kraftstoff_ablauf_ma_beleg#1", ["mitarbeiter"], "still", "Nach der Prüfung",
    { moment: { art: "ereignis" }, vorher: ["glocke:tankbeleg_geprueft", "glocke:tankbeleg_doppelt_verworfen", "glocke:tankbeleg_doppelt_freigegeben"], grund: "Nur zur Kenntnis, kein Handgriff: klingelt nicht mehr." }),
  T("lexoffice_freigabe", "Freigabe für Lexoffice", "kraftstoff_ablauf_lexoffice#2", ["kraftstoff"], "sofort", "Wenn ein geprüfter Beleg auf die Freigabe wartet",
    { moment: { art: "ereignis" }, vorher: ["server:geld-lexoffice-auto-freigabe", "glocke:geld_autopilot_lexoffice_hinweis", "glocke:geld_autopilot_lexoffice_bereit", "glocke:geld_autopilot_lexoffice"], grund: "Die Freigabe bleibt menschlich (Kraftstoff); keine Kopie an GF/Admin." }),
  T("startpunkt_geaendert", "Startpunkt geändert", "d1_app_mit_auto_planen#1", ["kraftstoff"], "still", "Wenn ein Mitarbeiter seinen Startpunkt ändert",
    { moment: { art: "ereignis" }, vorher: ["glocke:startpunkt_geaendert"], grund: "Ging an master und einsatzleiter; Kraftstoff pflegt die Spalte „mit Auto“. Nur zur Kenntnis." }),

  // ---- Fuhrpark : 3 signaux reçus en 30 jours, ses signaux allaient à Material, master, chefin --------------------------
  T("fz_tuev", "TÜV wird fällig", "fuhrpark_ablauf_flotte#2", ["fuhrpark"], "digest", "60, 30 und 7 Tage vor dem TÜV-Termin, je einmal",
    { moment: { art: "vor_frist", tage: [60, 30, 7] }, familie: "tuev",
      vorher: ["regel:fahrzeug_tuev_laeuft_ab", "server:fuhrpark-glocken", "server:fuhrpark-tuev-60", "server:n3-fz-tuev-sortie", "glocke:fahrzeug_tuev", "glocke:fz_tuev", "browser:FuhrparkWaechter"],
      grund: "4 Wege für denselben TÜV (Regel, Server-Glocke, 60-Tage-Lauf, Browser) → einer. Ging an master, chefin, material. Die Rücknahme bei erneuertem TÜV bleibt." }),
  T("fuehrerschein_laeuft_ab", "Führerschein läuft ab", "fuhrpark_ablauf_flotte#1", ["fuhrpark", "mitarbeiter"], "digest", "60, 30 und 7 Tage vor dem Ablauf, je einmal (nicht erst danach)",
    { moment: { art: "vor_frist", tage: [60, 30, 7] }, familie: "fuehrerschein",
      vorher: ["regel:fuehrerschein_laeuft_ab", "server:fuhrpark-fristen", "server:fuhrpark-fs-60", "glocke:fz_fuehrerschein", "browser:FuehrerscheinWaechter"],
      grund: "Die Regel kam erst nach dem Ablauf (C.2) ; 4 Wege → einer ; Material fällt weg." }),
  T("adac_laeuft_ab", "ADAC-Schutz läuft ab", "fuhrpark_ablauf_flotte#2", ["fuhrpark"], "digest", "30 und 7 Tage vor dem Ablauf, je einmal",
    { moment: { art: "vor_frist", tage: [30, 7] }, vorher: ["regel:adac_laeuft_ab", "server:fuhrpark-adac", "glocke:fz_adac"], grund: "Unverändert an Fuhrpark; als Sammelmeldung." }),
  T("fz_bedarf", "Fahrzeug fehlt im Wochenplan", "fuhrpark_ablauf_anfrage#1", ["fuhrpark"], "sofort", "Wenn der Wochenplan einen Fahrzeugbedarf ohne Fahrzeug hat",
    { moment: { art: "daten" }, frist: { wt: 1 }, vorher: ["glocke:fz_bedarf", "regel:fahrzeug_bedarf"], grund: "Ging an master, chefin, material, nie an Fuhrpark." }),
  T("fz_anfrage", "Fahrzeug angefragt", "fuhrpark_ablauf_anfrage#2", ["fuhrpark"], "sofort", "Beim Eingang der Anfrage",
    { moment: { art: "ereignis" }, frist: { wt: 1 }, vorher: ["glocke:fz_anfrage"], grund: "Unverändert an Fuhrpark." }),
  T("fz_panne", "Panne gemeldet", "fuhrpark_ablauf_schaden#2", ["fuhrpark"], "sofort", "Bei der Meldung",
    { moment: { art: "ereignis" }, frist: { std: 4 }, vorher: ["glocke:fz_panne"], grund: "Unverändert an Fuhrpark; dringend: Stufen in Std." }),
  T("fz_protokoll", "Fahrzeugprotokoll eingegangen", "fuhrpark_ablauf_flotte#7", ["fuhrpark"], "sofort", "Wenn der Mitarbeiter das Übernahme- oder Rückgabeprotokoll abschickt",
    { moment: { art: "ereignis" }, frist: { wt: 1 }, vorher: ["glocke:fz_protokoll"], grund: "Ging an master, material und den Mitarbeiter: Fuhrpark unterschreibt das Protokoll." }),
  T("fahrzeug_zuordnung", "Fahrzeug zugeordnet oder entzogen", "fuhrpark_ablauf_ma_fahrzeug#2", ["mitarbeiter"], "sofort", "Bei der Zuordnung oder dem Entzug",
    { moment: { art: "ereignis" }, vorher: ["glocke:fahrzeug_zugeordnet", "glocke:fahrzeug_entzogen"], grund: "Unverändert an die betroffene Person; ein Typ statt zwei." }),

  // ---- Unterkunft : 0 reçu en 30 jours, ses signaux allaient à 7 autres profils ------------------------------------------
  T("unterkunft_entscheidung", "Unterkunft zur Entscheidung", "unterkunft_ablauf_entscheidung#1", ["unterkunft"], "sofort", "Wenn eine Unterkunft gebraucht wird oder zur Entscheidung steht",
    { moment: { art: "daten" }, frist: { wt: 2 }, vorher: ["glocke:unterkunft_entscheidung", "regel:unterkunft_fehlt"], grund: "Ging an 7 Profile (auch lohn, qm, lnb), nie an Unterkunft." }),
  T("unterkunft_pruefung", "Unterkunft zu prüfen", "unterkunft_ablauf_entscheidung#3", ["unterkunft"], "digest", "Einmal am Tag",
    { moment: { art: "daten" }, vorher: ["glocke:unterkunft_pruefung_kandidat"], grund: "Ging an lnb, master, einsatzleiter." }),
  T("unterkunft_abgewaehlt", "Unterkunft abgewählt", "unterkunft_ablauf_entscheidung#2", ["unterkunft"], "still", "Bei der Abwahl",
    { moment: { art: "ereignis" }, vorher: ["glocke:unterkunft_abgewaehlt"], grund: "Nur zur Kenntnis; ging an lnb, master, einsatzleiter." }),
  T("unterkunft_freigegeben", "Unterkunft zugewiesen", "unterkunft_ablauf_belegung#1", ["mitarbeiter"], "sofort", "Bei der Zuweisung",
    { moment: { art: "ereignis" }, vorher: ["glocke:unterkunft_freigegeben", "glocke:uk-belegt"], grund: "Die Kopien an verwaltung und master fallen weg." }),
  T("unterkunft_vertrag_frist", "Frist eines Unterkunftsvertrags", "unterkunft_ablauf_haus#4", ["unterkunft"], "digest", "60 Tage vor Vertragsende oder Kündigungsfrist, dann am Frist-Tag",
    { moment: { art: "vor_frist", tage: [60, 0] }, vorher: ["server:unterkunft-fristen-glocken", "glocke:unterkunft_zahlung_faellig", "glocke:unterkunft_zahlung_ueberfaellig", "glocke:unterkunft_vertrag_ablauf", "glocke:unterkunft_kuendigungsfrist"], grund: "Ging auch an Verwaltung: Unterkunft führt den Vertrag." }),
  T("unterkunft_problem", "Problem in der Unterkunft", "unterkunft_ablauf_problem_buero#1", ["unterkunft"], "sofort", "Bei der Meldung",
    { moment: { art: "ereignis" }, frist: { std: 8 }, vorher: ["glocke:unterkunft_problem", "glocke:uk-bett-doppelt"], grund: "Ging an Unterkunft, Verwaltung und Einsatzleitung: Unterkunft übernimmt das Problem." }),

  // ---- Einsatzleitung : 1 762 Glocken en 30 jours, 17 lues -----------------------------------------------------------------
  T("zuweisung_status", "Antworten auf den Wochenplan", "d1_bestaetigung_einsatzleitung_nimmt_auf#2", ["einsatzleiter"], "digest", "Einmal am Morgen: die Antworten seit gestern",
    { moment: { art: "ereignis" }, vorher: ["glocke:zuweisung_status"], grund: "1 904 in 30 Tagen, eine Glocke je Antwort, auch an chefin und master: gesammelt für den Träger." }),
  T("bestaetigung_offen", "Bestätigung noch offen", "d1_bestaetigung_erinnern#1", ["einsatzleiter"], "digest", "Am Morgen 1 Werktag vor Schichtbeginn, wenn noch offen",
    { moment: { art: "vor_frist", werktage: 1 }, frist: { wt: 1 }, familie: "bestaetigung",
      vorher: ["glocke:bestaetigung_offen", "regel:schicht_unbestaetigt", "regel:anforderung_ueberfaellig_bestaetigung", "server:bestaetigung-ep-erinnern", "server:erinnerungen-verarbeiten"],
      grund: "4 Wege für dieselbe offene Antwort → einer; die Kopien an chefin und master fallen weg." }),
  T("bestaetigung_erinnerung", "Erinnerung: Schicht bestätigen", "d1_bestaetigung_ma_antwortet#1", ["mitarbeiter"], "sofort", "Einmal, 24 Std. nach dem Senden ohne Antwort",
    { moment: { art: "nach_ereignis", std: 24 }, vorher: ["glocke:bestaetigung_erinnerung"], grund: "Unverändert." }),
  T("schicht_zuweisung", "Neue Schicht", "d1_ma_woche_bestaetigen#1", ["mitarbeiter"], "sofort", "Bei der Zuweisung",
    { moment: { art: "ereignis" }, vorher: ["glocke:schicht_zuweisung"], grund: "Ging auch an verwaltung, lohn, qm, master: nur noch an die betroffene Person." }),
  T("schicht_aenderung", "Deine Schicht hat sich geändert", "d1_ma_woche_bestaetigen#1", ["mitarbeiter"], "sofort", "Wenn du aus einer Schicht genommen wirst oder die Baustelle storniert ist",
    { moment: { art: "ereignis" }, vorher: ["glocke:schicht_entfernt", "glocke:baustelle_storniert", "glocke:schicht_aenderung", "glocke:schicht_geaendert", "glocke:schicht_storniert"], grund: "Unverändert an die betroffene Person; ein Typ." }),
  T("schicht_erfasst", "Schicht erfasst", "d1_ma_schicht_tag#1", ["mitarbeiter"], "still", "Wenn die Durchführung festgehalten ist",
    { moment: { art: "ereignis" }, vorher: ["glocke:schicht_erfasst", "glocke:nachweis_erzeugt"], grund: "Nur zur Kenntnis: klingelt nicht mehr." }),
  T("ma_absage", "Absage eines Mitarbeiters", "d1_app_ersatz_kette#1", ["einsatzleiter"], "sofort", "Bei der Absage",
    { moment: { art: "ereignis" }, frist: { std: 4 }, vorher: ["glocke:ma_absage", "glocke:ma_kann_nicht"], grund: "Die Kopien an chefin und master fallen weg: sie kommen über die 3. Stufe, wenn kein Ersatz da ist." }),
  T("abwesenheit_konflikt", "Abwesenheit trifft eine Schicht", "d1_bestaetigung_abwesenheit_konflikt#1", ["einsatzleiter"], "sofort", "Wenn eine Abwesenheit eine geplante Schicht trifft",
    { moment: { art: "daten" }, frist: { wt: 1 }, vorher: ["glocke:abwesenheit_konflikt"], grund: "Ging zu gleichen Teilen an einsatzleiter, master, chefin (385 in 30 Tagen)." }),
  T("schicht_ohne_ersatz", "Schicht abgelehnt, ohne Ersatz", "d1_app_ersatz_kette#1", ["einsatzleiter"], "sofort", "Bei der Ablehnung; wieder 2 Werktage vor der Schicht, wenn noch ohne Ersatz",
    { moment: { art: "vor_frist", werktage: 2 }, frist: { std: 8 },
      vorher: ["glocke:schicht_abgelehnt_ohne_ersatz", "glocke:schicht_ohne_ersatz_eskalation", "server:l1-abgelehnt-ohne-ersatz"],
      grund: "Die Eskalation kam erst am Vortag (C.2) und ging auch an lohn: jetzt 2 Werktage vorher, die GF auf der 3. Stufe." }),
  T("planungsfall_offen", "Planungsfall offen", "d1_bestaetigung_abwesenheit_konflikt#2", ["einsatzleiter"], "digest", "Einmal am Morgen",
    { moment: { art: "daten" }, vorher: ["server:planungsfall-offen-erinnern"], grund: "Unverändert an die Einsatzleitung; als Sammelmeldung." }),
  T("ist_abweichung", "Ist weicht vom Plan ab", "d1_app_ist_zeit_entscheiden#1", ["einsatzleiter"], "digest", "Einmal am Morgen für den Vortag",
    { moment: { art: "daten" }, frist: { wt: 1 }, vorher: ["glocke:ist_abweichung"], grund: "336 in 30 Tagen zu gleichen Teilen an chefin, einsatzleiter, master; 15 von 1 986 gelesen." }),
  T("checkin_fehlt", "Check-in fehlt", "d1_durchfuehrung_praesenz_kontrolle#1", ["einsatzleiter"], "sofort", "30 Min. nach Schichtbeginn ohne Check-in",
    { moment: { art: "nach_ereignis", std: 0.5 }, frist: { std: 1 }, vorher: ["glocke:ma_checkin_fehlt"], grund: "Die Kopie an den Mitarbeiter fällt weg: er hat seine eigene Erinnerung." }),
  T("checkin_erinnerung", "Erinnerung: Check-in", "d1_ma_schicht_tag#1", ["mitarbeiter"], "sofort", "Zum Schichtbeginn",
    { moment: { art: "ereignis" }, vorher: ["glocke:ma_checkin_erinnerung", "glocke:ma_feierabend_erinnerung"], grund: "Unverändert." }),
  T("einweisung_fehlt", "Einweisung fehlt", "d1_einsatzsteuerung_schicht_detail_pflegen#11", ["einsatzleiter"], "sofort", "1 Werktag vor Schichtbeginn",
    { moment: { art: "vor_frist", werktage: 1 }, frist: { wt: 1 }, vorher: ["regel:einweisung_fehlt"], grund: "Kam erst zu Schichtbeginn (C.2)." }),
  T("tausch_offen", "Schichttausch offen", "d1_app_schichttausch#1", ["einsatzleiter"], "sofort", "Wenn ein genehmigter Tausch noch nicht im Plan steht",
    { moment: { art: "daten" }, frist: { wt: 1 }, vorher: ["regel:tausch_offen"], grund: "Catalogue v: master fällt weg." }),
  T("notenvorschlag_offen", "Bewertung offen", "d2_notation_vorschlag_entscheiden#2", ["einsatzleiter"], "digest", "Einmal am Tag",
    { moment: { art: "daten" }, vorher: ["glocke:notenvorschlag_offen"], grund: "Die Kopien an chefin und master fallen weg." }),
  T("stellungnahme_frist", "Stellungnahme offen", "d2_notation_schuldfrage#1", ["einsatzleiter"], "digest", "Wenn die Frist der Stellungnahme in 3 Tagen oder weniger endet",
    { moment: { art: "vor_frist", tage: [3] }, vorher: ["server:l2-fristen-glocken#stellungnahme", "glocke:stellungnahme_erinnerung", "glocke:stellungnahme_ohne_antwort"], grund: "Ging an Mitarbeiter und Einsatzleitung: die Einsatzleitung beantwortet die Stellungnahme." }),
  T("fahrt_nach_planaenderung", "Fahrt nach Planänderung prüfen", "fahrgemeinschaft_ablauf_pflege#1", ["fahrgemeinschaft"], "sofort", "Wenn eine Planänderung eine Fahrt trifft",
    { moment: { art: "daten" }, frist: { std: 8 }, vorher: ["regel:fahrt_nach_planaenderung"], grund: "Catalogue v: einsatzleiter fällt weg." }),
  T("fahrgemeinschaft_problem", "Problem in der Fahrgemeinschaft", "fahrgemeinschaft_ablauf_probleme#1", ["fahrgemeinschaft"], "sofort", "Bei der Meldung",
    { moment: { art: "ereignis" }, frist: { std: 4 }, vorher: ["glocke:fg_problem"], grund: "Ging an Fahrgemeinschaft und Einsatzleitung: Fahrgemeinschaft klärt." }),
  T("fahrgemeinschaft_info", "Fahrgemeinschaft: Neuigkeit", "fahrgemeinschaft_ablauf_ma_antwort#1", ["mitarbeiter"], "sofort", "Bei Zusage, Absage oder Bestätigung",
    { moment: { art: "ereignis" }, vorher: ["glocke:fg-empfang", "glocke:fahrgemeinschaft_bestaetigt", "glocke:fg-abgelehnt"], grund: "Unverändert an die betroffenen Personen." }),

  // ---- Problème sur le chantier (famille 10 : 5 départs vers problem_baustelle) -------------------------------------------
  T("problem_gemeldet", "Problem auf der Baustelle", "d1_app_dossier#1", ["einsatzleiter"], "sofort", "Bei der Meldung",
    { moment: { art: "ereignis" }, frist: { std: 4 }, familie: "problem",
      vorher: ["regel:schicht_problem", "regel:problem_gemeldet", "glocke:ma_problem", "glocke:schicht_problem", "glocke:bautagebuch"],
      grund: "5 Wege → einer ; die Regel ging an teamleiter (Träger: Einsatzleitung, catalogue v), qm fällt weg." }),
  T("ma_notfall", "Notfall eines Mitarbeiters", "d1_app_dossier#1", ["einsatzleiter"], "sofort", "Sofort bei der Meldung",
    { moment: { art: "ereignis" }, frist: { std: 1 }, vorher: ["glocke:ma_notfall"], grund: "Ein Notfall ist kein „Problem“: eigener Typ, Stufen in Std." }),
  // C2-CHAT-EREIGNIS (compte 2) : le fait « chat_problem » du serveur (20261219503600) ; sous zwilling:chat_ereignis_1219 (AUS).
  // La source « regel:problem_gemeldet » reste à problem_gemeldet (①, une source = un type) : ici aucun « vorher ».
  T("chat_problem", "Problem im Chat gemeldet", "d1_app_dossier#1", ["einsatzleiter"], "sofort", "Wenn im Chat ein Problem einer Baustelle gemeldet wird",
    { moment: { art: "ereignis" }, frist: { std: 4 }, schalter: "zwilling:chat_ereignis_1219",
      grund: "Gleiche Frist wie „Problem auf der Baustelle“: die Einsatzleitung legt das Dossier an (③ Träger des Schritts); der Projektmanager liest den Fakt im Zwilling, ohne eigenen Signal." }),

  // ---- Aufgaben (famille 9) -------------------------------------------------------------------------------------------------
  T("aufgabe_faellig", "Aufgabe fällig", "d1_app_ln_eskalation#1", ["traeger"], "sofort", "Am Frist-Tag, einmal; danach die Stufen",
    { moment: { art: "frist" }, frist: { wt: 0 }, familie: "aufgabe", traegerGrund: "Träger = die Abteilung, der die Aufgabe zugewiesen ist (besitzerRolle), kein fester Profil.",
      stufen: [{ nach: 0, an: "traeger" }, { nach: 1, an: "auftraggeber" }, { nach: 3, an: "chefin" }],
      vorher: ["glocke:aufgabe_erinnerung", "glocke:aufgabe_eskaliert", "regel:aufgabe_ueberfaellig", "server:notify-auto-taeglich", "server:l7-aufgabe-eskalation", "server:waechter-uhr#aufgabe"],
      grund: "4 Wege → einer ; ging an master und chefin (864 in 30 Tagen, 20 gelesen) statt an Träger und Auftraggeber." }),
  T("aufgabe_blockiert", "Aufgabe blockiert", "d1_koordination_aufgabe_zuweisen_und_pruefen#1", ["auftraggeber"], "sofort", "Wenn die Aufgabe mit Grund blockiert wird",
    { moment: { art: "ereignis" }, traegerGrund: "Wer die Aufgabe gestellt hat, entscheidet weiter.", vorher: ["regel:aufgabe_blockiert"], grund: "Ging an teamleiter (catalogue v), nicht an wer die Aufgabe gestellt hat." }),
  T("aufgabe_info", "Aufgabe: Neuigkeit", "d1_koordination_aufgabe_zuweisen_und_pruefen#1", ["traeger"], "sofort", "Bei Zuweisung, Rückmeldung oder Urteil",
    { moment: { art: "ereignis" }, traegerGrund: "Die Abteilung der Aufgabe, bzw. wer sie gestellt hat (Rückmeldung).", vorher: ["glocke:aufgabe_zugewiesen", "glocke:aufgabe_rueckmeldung", "glocke:aufgabe_geloescht", "glocke:todo_zugewiesen", "glocke:todo_organisation", "glocke:todo_erledigt"], grund: "Unverändert." }),
  T("anforderung_erinnerung", "Anforderung: Antwort fehlt", "d1_ma_team_b1_fuer_dich#1", ["mitarbeiter"], "sofort", "2 Std. vor der Frist der Anforderung",
    { moment: { art: "vor_frist", std: 2 }, vorher: ["server:team-anforderung-auto-erinnern"], grund: "Unverändert; der Lauf wird stündlich statt alle 15 Min. (Fristen in Tagen)." }),
  T("anforderung_ueberfaellig", "Anforderung überfällig", "d1_dispoteam_anfragen#2", ["einsatzleiter"], "digest", "1 Werktag nach der Frist der Anforderung, einmal",
    { moment: { art: "nach_frist", werktage: 1 }, frist: { wt: 1 },
      vorher: ["regel:anforderung_ueberfaellig_verfuegbarkeit", "regel:anforderung_ueberfaellig_anschlaege", "regel:anforderung_ueberfaellig_checkliste"],
      grund: "Die 6 Ströme teilten eine Katalogzeile (einsatzleiter + lohn): lohn bekam 6 Signale außerhalb der Lohnabrechnung. Bestätigung, LN und Kraftstoff gehen in ihre eigene Familie." }),

  // ---- LN-Management (famille 5 : LN de la semaine, 3 voies le lundi) -------------------------------------------------------
  T("ln_fehlt", "LN fehlt", "d1_app_ln_klassisch#2", ["lnb"], "digest", "Wenn der Zeitbefund des Tages freigegeben ist und der LN fehlt; montags einmal für die Vorwoche",
    { moment: { art: "daten" }, frist: { wt: 2 }, familie: "ln_woche",
      vorher: ["regel:ln_fehlt", "server:ln-offenbach-ln-fehlt", "server:n3-ln-kw-fehlt-alle", "glocke:ln_kw_fehlt", "regel:anforderung_ueberfaellig_ln", "regel:ln_zeitbefund_offen"],
      grund: "Kam vor der Freigabe des Zeitbefunds (C.1) ; 3 Wege am Montag (06:30, 06:35, Regel) → einer ; die Kopie an chefin fällt weg." }),
  T("ln_klaerung", "LN abgelehnt, Klärung offen", "d2_ln_klaerung#1", ["lnb"], "sofort", "Bei der Ablehnung; Frist 2 Werktage ohne Feiertage RP",
    { moment: { art: "ereignis" }, frist: { wt: 2 }, vorher: ["regel:ln_abgelehnt", "glocke:ln_abgelehnt_eskalation", "glocke:ln_abgelehnt", "server:l3-klaerung-fristen", "glocke:ln_klaerung_ueberfaellig"],
      grund: "Die Frist zählte Feiertage als Werktage (C.1) ; master fällt weg." }),
  T("ln_eingereicht", "LN eingereicht", "d1_app_ln_klassisch#3", ["lnb"], "sofort", "Beim Einreichen",
    { moment: { art: "ereignis" }, frist: { wt: 1 }, vorher: ["glocke:ln_eingereicht", "regel:ln_ruecklauf_zu_pruefen", "glocke:ln_ruecklauf_eingegangen"], grund: "Die Kopien an master, einsatzleiter, projektmanager fallen weg." }),
  T("ln_zuordnung", "LN zuordnen", "d2_ln_erloes#1", ["lnb"], "sofort", "Wenn ein Scan ohne Zuordnung oder mit abweichender Zuordnung ankommt",
    { moment: { art: "daten" }, frist: { wt: 1 }, vorher: ["regel:ln_scan_ohne_zuordnung", "regel:ln_zuordnung_abweichung"], grund: "Unverändert an LN-Management; ein Typ." }),
  T("ln_korrektur", "LN-Korrektur angefordert", "d2_ln_dossier_phase#1", ["lnb"], "sofort", "Wenn eine Korrektur angefordert ist",
    { moment: { art: "ereignis" }, frist: { wt: 1 }, vorher: ["regel:ln_korrektur_angefordert", "glocke:ln_digital_zurueckgesetzt"], grund: "Die Kopien an master, projektmanager, einsatzleiter fallen weg." }),
  T("ln_unterschrift_fehlt", "LN-Unterschrift fehlt", "d1_ma_leistungsnachweis#1", ["mitarbeiter"], "sofort", "2 und 4 Tage nach dem Einsatz ohne Unterschrift",
    { moment: { art: "nach_ereignis", tage: [2, 4] }, nachfasser: "lnb", nachfasserAblauf: "d1_app_ln_klassisch#1", vorher: ["regel:ln_unterschrift_fehlt", "server:ma-fristen-glocken#ln", "glocke:ln_unterschrift_angefordert"],
      grund: "Die Regel bei LN-Management und die Glocke beim Mitarbeiter meldeten dasselbe: der Mitarbeiter zuerst, LN-Management auf der 2. Stufe." }),
  // C8 K2 (17.12, décision de la coordination) : à qui peut régler le Empfänger — le pas 4 de « LN-Versand einrichten » est à la Chefin (master par auch)
  T("ln_freigabe_ohne_empfaenger", "LN-Freigabe ohne Empfänger", "projekte_ablauf_ln_versand_einrichten#4", ["chefin"], "digest", "Wenn ein freigegebener LN keinen Empfänger hat",
    { moment: { art: "daten" }, eigene: true, vorher: ["regel:ln_freigabe_ohne_empfaenger"], grund: "Ging an lnb, dann an den Projektmanager ; den Empfänger legt laut Code die Geschäftsführung fest (LN-Versand einrichten, Schritt 4)." }),
  T("ln_abrechenbar", "LN abrechenbar", "d1_app_ln_klassisch#9", ["lnb"], "still", "Wenn ein LN akzeptiert ist",
    { moment: { art: "ereignis" }, vorher: ["glocke:ln_abrechenbar", "glocke:ln_akzeptiert", "glocke:ln_ruecklauf_bestaetigt"], grund: "Nur zur Kenntnis." }),
  T("rechnung_fehlt", "Rechnung zur Woche fehlt", "d1_app_ln_klassisch#9", ["lnb"], "digest", "1 Werktag nach dem akzeptierten LN der Woche, nicht in der laufenden Woche",
    { moment: { art: "nach_ereignis", werktage: 1 }, frist: { wt: 2 }, vorher: ["regel:rechnung_fehlt"], grund: "Kam schon in der laufenden Woche, bevor eine Rechnung entstehen kann (C.1) ; master fällt weg." }),
  T("rechnung_ueberfaellig", "Rechnung überfällig", "d1_app_manuelle_rechnung#1", ["chefin"], "digest", "Wenn eine erfasste Rechnung über das Zahlungsziel ist",
    { moment: { art: "nach_frist", werktage: 0 }, eigene: true, vorher: ["regel:rechnung_ueberfaellig"], grund: "Die GF setzt laut Code bezahlt/offen: ihre eigene Entscheidung. Jetzt im Register." }),

  // ---- Projektmanager, Statistiker, GF --------------------------------------------------------------------------------------
  T("lv_alarm", "Leistungsverzeichnis fast aufgebraucht", "d1_befehle_nachtrag_einreichen#1", ["projektmanager"], "digest", "Einmal am Morgen, wenn Rest/Soll unter der Schwelle ist",
    { moment: { art: "daten" }, familie: "lv", vorher: ["regel:lv_alarm", "server:n3-lv-verbrauch", "browser:lv-alarm"], grund: "3 Wege → einer ; die Kopie an chefin fällt weg." }),
  T("plan_lv", "Leistungsverzeichnis im Plan", "projekte_ablauf_lv_lose_fuehren#2", ["projektmanager"], "digest", "Einmal am Tag",
    { moment: { art: "daten" }, vorher: ["glocke:plan_lv"], grund: "Die Kopien an master und einsatzleiter fallen weg." }),
  T("stunden_ohne_lv", "Stunden ohne LV-Position", "projekte_ablauf_projekt_aufsetzen#3", ["projektmanager"], "digest", "Einmal am Tag",
    { moment: { art: "daten" }, vorher: ["regel:stunden_ohne_lv"], grund: "Hors registre: jetzt mit Ablauf." }),
  T("nachtrag_eingereicht", "Nachtrag zur Entscheidung", "d1_befehle_nachtrag_entscheiden#1", ["chefin"], "sofort", "Beim Einreichen",
    { moment: { art: "ereignis" }, frist: { wt: 3 }, eigene: true, vorher: ["glocke:nachtrag_eingereicht"], grund: "Unverändert: die Entscheidung der GF." }),
  T("nachtrag_entschieden", "Nachtrag entschieden", "d1_befehle_nachtrag_einreichen#1", ["projektmanager"], "sofort", "Bei der Entscheidung",
    { moment: { art: "ereignis" }, vorher: ["glocke:nachtrag_entschieden"], grund: "Unverändert." }),
  T("statistik_daten_unvollstaendig", "Daten für die Statistik unvollständig", "d4_statistik_befund#1", ["statistiker"], "digest", "Einmal in der Woche",
    { moment: { art: "daten" }, vorher: ["glocke:statistik_daten_unvollstaendig"], grund: "Ging an master und chefin, nie an den Statistiker." }),
  T("bericht_kritisch", "Kritischer Bericht", "d1_koordination_bericht_lesen_und_bearbeiten#1", ["teamleiter"], "sofort", "Wenn ein Bericht als kritisch gemeldet wird",
    { moment: { art: "ereignis" }, frist: { std: 8 }, vorher: ["regel:bericht_kritisch", "glocke:bericht_gemeldet"], grund: "Ging an die GF ; Berichte liest laut Code der Teamleiter, die GF kommt auf der 3. Stufe." }),
  T("tagesbericht_braucht_gf", "Tagesbericht braucht die GF", "d1_koordination_entscheidungsfeld#1", ["chefin"], "sofort", "Wenn ein Tagesbericht eine Entscheidung der GF anfordert",
    { moment: { art: "ereignis" }, eigene: true, vorher: ["glocke:tagesbericht_braucht_gf"], grund: "Unverändert: die Entscheidung der GF." }),
  T("kette_woche_offen", "Kette der Woche nicht festgehalten", "zwillingregler_roh#1", ["master"], "digest", "Montags, wenn die Kette der Vorwoche fehlt",
    { moment: { art: "daten" }, eigene: true, vorher: ["server:zwilling-kette-woche-mahnen", "glocke:zwilling_kette_woche_fehlt"], grund: "Ging an chefin und master ; festhalten tut laut Code der Admin." }),
  T("traeger_ohne_recht", "Träger ohne Recht", "lib_rechte#1", ["master"], "digest", "Wenn ein Träger eines Schritts das Recht nicht hat",
    { moment: { art: "daten" }, eigene: true, vorher: ["regel:traeger_ohne_recht"], grund: "Rechte setzt der Admin: seine eigene Entscheidung. Jetzt im Register." }),

  // ---- Verwaltung, Nachweise (famille 11), Anträge ------------------------------------------------------------------------
  T("dokument_ablauf", "Nachweis läuft ab", "d1_app_dokument_ablauf#1", ["verwaltung", "mitarbeiter"], "digest", "30 und 7 Tage vor dem Ablauf, je einmal",
    { moment: { art: "vor_frist", tage: [30, 7] }, familie: "nachweis",
      vorher: ["glocke:dokument_ablauf", "regel:nachweis_laeuft_ab", "server:dokumente-ablauf", "server:ma-fristen-glocken#dok", "glocke:eskalation_dokument_ablauf"],
      grund: "Ging auch an lohn, qm, master, einsatzleiter (2 031 in 30 Tagen) ; 3 Wege → einer." }),
  T("nachweis_blockiert_einsatz", "Nachweis fehlt für einen Einsatz", "d1_app_dokument_ablauf#1", ["verwaltung"], "sofort", "Wenn ein fehlender oder abgelaufener Nachweis eine geplante Schicht trifft",
    { moment: { art: "daten" }, frist: { wt: 1 }, familie: "nachweis", vorher: ["regel:pflicht_vor_einsatz", "regel:ma_nicht_planbar", "glocke:nicht_planbar", "glocke:dokument_planbar"],
      grund: "Zwei Regeln für denselben Fakt (drahtT15 „doublon“) → einer ; chefin und einsatzleiter fallen weg." }),
  T("nachweis_eingereicht", "Nachweis eingereicht", "d4_verwaltung_personalakte_dokument#2", ["verwaltung"], "sofort", "Beim Einreichen",
    { moment: { art: "ereignis" }, frist: { wt: 2 }, vorher: ["glocke:nachweis_eingereicht", "glocke:ma_nachweis_eingereicht"], grund: "Die Kopien an master, lohn, qm fallen weg." }),
  T("dokument_auffaelligkeit", "Auffälligkeit in einem Dokument", "d4_verwaltung_personalakte_dokument#2", ["verwaltung"], "digest", "Einmal am Tag",
    { moment: { art: "daten" }, vorher: ["regel:dokument_auffaelligkeit"], grund: "Drei verschiedene Ziele (teamleiter, master, verwaltung) → der Träger." }),
  // C2-STAMMDATEN-QUALITAET (compte 2) : des Stammdaten incomplets bloquent « bereit » ; sous concept:v2_stammqualitaet_1219 (AUS).
  T("stammdaten_unvollstaendig", "Stammdaten unvollständig", null, ["verwaltung", "einsatzleiter"], "digest", "Einmal am Tag, solange Pflichtangaben eines Mitarbeiters fehlen",
    { moment: { art: "daten" }, frist: { wt: 5 }, schalter: "concept:v2_stammqualitaet_1219", ende: "Pflichtangaben ergänzt",
      ohneAblauf: "Die Liste der fehlenden Stammdaten (v2/stammqualitaet) ist eine Lesung des Zwillings, kein Schritt im Katalog.",
      grund: "Verwaltung pflegt die Stammdaten, die Disposition plant damit: beide sehen, was fehlt. Frist 7 Tage = 5 Werktage." }),
  T("unterweisung_faellig", "Unterweisung fällig", "d1_ma_team_b2_gruppe#1", ["mitarbeiter"], "sofort", "14 und 3 Tage vorher und am Tag",
    { moment: { art: "vor_frist", tage: [14, 3, 0] }, vorher: ["server:ma-fristen-glocken#unterweisung", "glocke:unterweisung_faellig"], grund: "Unverändert." }),
  T("psa_ausgabe", "PSA-Ausgabe unterschreiben", "d1_ma_psa_ausgabe#1", ["mitarbeiter"], "sofort", "Am Morgen nach der Ausgabe, wenn noch nicht unterschrieben",
    { moment: { art: "daten" }, vorher: ["server:psa-ausgabe-erinnern"], grund: "Unverändert." }),
  T("abwesenheit_offen", "Abwesenheit zu bearbeiten", "d1_app_antrag_entscheidung#1", ["verwaltung"], "sofort", "Beim Eingang",
    { moment: { art: "ereignis" }, frist: { wt: 2 }, vorher: ["regel:abwesenheit_offen", "glocke:antrag_neu#urlaub", "glocke:antrag_neu#sonstige"],
      grund: "antrag_neu ging an 7 Profile ; die Regel an einsatzleiter und lohn (catalogue v). Der Träger entscheidet: Verwaltung." }),
  T("gespraech_angefragt", "Mitarbeitergespräch angefragt", "d1_abwesenheit_gespraech_termin#1", ["teamleiter"], "sofort", "Beim Eingang",
    { moment: { art: "ereignis" }, frist: { wt: 3 }, vorher: ["glocke:antrag_neu#gespraech"], grund: "Ging auch an chefin: der Teamleiter legt den Termin fest." }),
  T("krankmeldung_neu", "Krankmeldung eingegangen", "d1_app_krankmeldung#1", ["einsatzleiter"], "sofort", "Beim Eingang",
    { moment: { art: "ereignis" }, frist: { std: 2 }, vorher: ["glocke:antrag_neu#krank"], grund: "Unverändert an die Einsatzleitung (Ersatz am selben Tag) ; Stufen in Std." }),
  T("au_fehlt", "AU-Bescheinigung fehlt", "d1_abwesenheit_au_mahnung#1", ["verwaltung"], "digest", "Am Morgen, wenn die AU fehlt",
    { moment: { art: "daten" }, vorher: ["server:au-fehlt-server"], grund: "Ging an „Büro“ ; Träger: Verwaltung." }),
  T("antrag_entschieden", "Antrag entschieden", "d1_ma_einreichen_antrag_einreichen#1", ["mitarbeiter"], "sofort", "Bei der Entscheidung",
    { moment: { art: "ereignis" }, vorher: ["glocke:antrag_entschieden", "glocke:urlaub_storniert"], grund: "Unverändert." }),
  T("kontrolle_offen", "Baustellenkontrolle offen", "d4_phasec_checkliste_pruefen#1", ["qm"], "digest", "Einmal am Tag",
    { moment: { art: "daten" }, vorher: ["regel:kontrolle_offen"], grund: "Besitzer Verwaltung fehlte im Katalog (master, chefin, einsatzleiter, qm): laut Code prüft QM den Punkt." }),
  T("bg_anzeige_frist", "Frist der BG-Unfallanzeige", null, ["verwaltung"], "sofort", "Am Tag des Unfalls ; Frist 3 Kalendertage",
    { moment: { art: "ereignis" }, frist: { std: 72 }, stufen: [{ nach: 0, an: "traeger" }, { nach: 24, an: "vertretung" }, { nach: 48, an: "chefin" }],
      ohneAblauf: "Die BG-Anzeige selbst geschieht außerhalb der App (kein Schritt im Katalog aus dem Code).",
      vorher: ["regel:bg_anzeige_frist", "server:n3-bg-frist", "glocke:arbeitsunfall_bg_frist"], grund: "Die GF kam am Tag der Frist (C.2) ; die Frist zählte Werktage statt Kalendertage. Jetzt die GF nach 48 Std." }),

  // ---- QM ---------------------------------------------------------------------------------------------------------------------
  T("nk_bewertung_offen", "Nichtkonformität zu bewerten", "d4_audit_nk_bewertung_qm#1", ["qm"], "sofort", "Wenn eine Nichtkonformität gemeldet ist",
    { moment: { art: "ereignis" }, frist: { wt: 2 }, vorher: ["regel:nk_bewertung_offen"], grund: "Catalogue v: master fällt weg." }),
  T("nk_frist", "Frist einer Maßnahme (Nichtkonformität)", "d4_audit_nk_bewertung_qm#1", ["qm"], "sofort", "1 Werktag vor der Frist der Maßnahme",
    { moment: { art: "vor_frist", werktage: 1 }, frist: { wt: 1 }, vorher: ["regel:nk_frist_ueberschritten", "regel:nk_wirksamkeit_offen", "server:autopilot-verw-nk-fristen"],
      grund: "S110/S111 starteten den Ablauf erst nach der Frist (C.2): jetzt vorher." }),

  // ---- Material (familles 3 et 4) ---------------------------------------------------------------------------------------------
  T("material_nicht_bereit", "Material nicht bereit", "d1_app_material_woche#2", ["material"], "sofort", "Wenn Material für eine geplante Schicht nicht bereit ist",
    { moment: { art: "daten" }, frist: { std: 8 }, vorher: ["regel:material_nicht_bereit", "glocke:mat-nicht-erhalten"], grund: "Unverändert an Material ; ein Typ." }),
  T("bestand_niedrig", "Bestand niedrig", "d1_app_material_lager#1", ["material"], "digest", "Einmal am Morgen, wenn der Bestand unter dem Mindestbestand ist",
    { moment: { art: "daten" }, familie: "bestand", vorher: ["regel:bestand_niedrig", "glocke:material_bestand_niedrig", "server:material-bestand", "server:autopilot-res-psa"],
      grund: "4 Wege → einer ; master fällt weg ; stündlich → einmal am Tag." }),
  T("miete_ende", "Mietmaterial: Ende naht", "material_ablauf_miete#2", ["material"], "digest", "3 Tage vorher, am Tag und wenn überfällig",
    { moment: { art: "vor_frist", tage: [3, 0] }, familie: "miete", vorher: ["regel:miete_ende", "server:material-miete-ende", "server:l2-fristen-glocken#miete", "glocke:mat_miete_ende", "glocke:material_miete_rueckgabe_faellig"],
      grund: "Zwei Läufe für dasselbe Mietende → einer." }),
  T("kaution_offen", "Kaution offen", "material_ablauf_miete#3", ["material"], "digest", "Wenn eine Kaution nach der Rückgabe offen ist",
    { moment: { art: "daten" }, vorher: ["server:l2-fristen-glocken#kaution", "glocke:material_miete_kaution_offen"], grund: "Unverändert." }),
  T("material_rueckgabe_faellig", "Material zurückgeben", "material_ablauf_ma_rueckgabe#1", ["mitarbeiter"], "sofort", "1 Werktag nach dem Nutzungsende",
    { moment: { art: "nach_frist", werktage: 1 }, frist: { wt: 1 }, nachfasser: "material", nachfasserAblauf: "material_ablauf_rueckgabe_pruefung#1",
      vorher: ["glocke:material_rueckgabe_faellig", "regel:material_rueckgabe_ueberfaellig", "server:waechter-uhr#material"],
      grund: "Kam nach 7 Tagen bei einer Frist von 1 Werktag (C.3)." }),
  T("material_geplant", "Material geplant", "d1_app_material_woche#1", ["material"], "digest", "Einmal am Tag",
    { moment: { art: "daten" }, vorher: ["glocke:material_geplant"], grund: "Die Kopien an master und einsatzleiter fallen weg." }),
  T("material_info", "Material: Neuigkeit", "material_ablauf_ma_uebernahme#1", ["mitarbeiter"], "still", "Bei Ausgabe oder angenommener Rückgabe",
    { moment: { art: "ereignis" }, vorher: ["glocke:material_ausgegeben", "glocke:material_rueckgabe_akzeptiert"], grund: "Nur zur Kenntnis." }),
  T("material_vorschlag_entschieden", "Materialvorschlag entschieden", "d1_app_material_planen#1", ["material"], "still", "Bei der Entscheidung",
    { moment: { art: "ereignis" }, vorher: ["glocke:material_vorschlag_entschieden"], grund: "Ging an einsatzleiter, chefin, master ; nur zur Kenntnis." }),

  // ---- Le Zwilling lui-même ---------------------------------------------------------------------------------------------------
  T("kette_schritt_wartet", "Ein Schritt wartet auf dich", "*", ["traeger"], "still", "Wenn ein Schritt an dich übergeben wird",
    { moment: { art: "ereignis" }, traegerGrund: "Wer den Schritt trägt (Profil des Schritts im Katalog).", vorher: ["regel:kette_schritt_wartet"],
      grund: "„Wartet auf dich“ ging nur an master und einsatzleiter ; er steht schon in „Du bist dran“: ohne Ton." }),
  // C2-MAXALTER (compte 2, concept 13.3) : une source obligatoire au-delà de son maxAlter ; sous concept:v2_maxalter_1219 (AUS).
  T("quelle_veraltet", "Quelle veraltet", null, ["traeger"], "digest", "Wenn eine Pflichtquelle älter als ihr Höchstalter ist (30 Min., 24 Std. oder 7 Tage je Quelle)",
    { moment: { art: "daten" }, schalter: "concept:v2_maxalter_1219", ende: "Quelle neu gelesen",
      traegerGrund: "Das Profil, das die Quelle pflegt (Eigentümer der Quelle im Register anschluss/quellen.js).",
      ohneAblauf: "Technik der Lesung: das Alter einer Quelle ist kein Schritt im Katalog.",
      grund: "Eine veraltete Pflichtquelle zählt nicht mehr als gelesen (concept 13.3): der Verdikt kann nicht mehr „bereit“ sagen. Der Eigentümer liest sie neu." }),
  T("netz_motor", "Erinnerung des Zwillings", "*", ["traeger"], "digest", "Stufen: Frist-Tag, +1 Werktag, +3 Werktage (dringend: +0, +4, +8 Std.)",
    { moment: { art: "frist" }, traegerGrund: "Wer den Schritt trägt ; Stufe 2 die Vertretung, Stufe 3 die GF.", vorher: ["glocke:netz_motor", "server:netz-motor"],
      grund: "Stufen 1/2/3/5 Werktage auch für dringende Schritte (C.3): die GF kam erst nach 5 Werktagen." }),
  T("vertretung_meldet", "Vertretung übernimmt", "d2_tagesbericht_vertretung_absagen#1",   /* ROUGES 1218 : le pas du code (D2 relu, même geste repository.js:531) ; bases posées : 20261218460000 */ ["traeger"], "digest", "Wenn die Vertretung übernimmt oder 3 Tage nichts geschieht",
    { moment: { art: "nach_ereignis", tage: [3] }, traegerGrund: "Die Vertretung des Profils, sonst die Leitung.", vorher: ["server:komm-autopilot-1214", "glocke:tagesbericht_weitergabe", "glocke:tagesbericht_weitergabe_entschieden"], grund: "Unverändert ; als Sammelmeldung." }),
  // C8 K4 (17.12, Chefin : « seuls les profils du bureau donnent les Tagesberichte ») : les profils du bureau qui ont la page
  // « Mein Tagesbericht » (tagesberichtMenue, compte disposition) — pas la GF (20261127110000) ; Lohn aussi (décision du 17.12 :
  // il écrit son Tagesbericht et doit être relancé ; seul signal de Lohn, rien de la paie n'est lu ni signalé) ;
  // chacun relancé pour SON rapport seulement (la cloche du serveur est adressée « konto:<id> », jamais au profil)
  T("tagesbericht_erinnerung", "Tagesbericht offen", "d2_tagesbericht_tagesbericht_schreiben#1",
    ["teamleiter", "master", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb", "projektmanager", "qm", "lohn"],
    "digest", "16:00 Uhr, wenn der Tag nicht erfasst ist",
    { moment: { art: "daten" }, eigene: true, traegerGrund: "Jedes Büroprofil nur für seinen eigenen Tagesbericht des Tages; die Geschäftsführung schreibt keinen.", vorher: ["glocke:tagesbericht_erinnerung", "server:tagesbericht-auto-erinnerung"],
      grund: "Zwei Uhrzeiten (16:00 und 07:30) → eine Sammelmeldung." }),

  // C8 K7 (17.12) : la question relayée par Josan (src/lib/assistent/staffelstab.js relaisVorschlagen, typ « assistent_relais »,
  // « dispo:<profil compétent> ») était déjà une cloche, sans place dans le plan ; ici rattachée au pas qui y répond. Sous la
  // clé hotfix:signal_trous_1217 seulement. Aucune ligne au serveur (signale_v2_plan) : une ligne sans profil ferait tomber les
  // questions relayées à « dispo:master » (règle de signale_v2_vor_einfuegen : master seulement pour ses décisions).
  T("assistent_relais", "Weitergegebene Frage", "d4_smart_relais_antwort#1", ["traeger"], "sofort", "Wenn Josan dir eine Frage weitergibt, die nur du beantworten kannst",
    { moment: { art: "ereignis" }, schalter: TROUS_SCHALTER, traegerGrund: "Das Profil, an das Josan die Frage weitergibt (im Katalog: Teamleiter).",
      grund: "Die Glocke gab es schon (assistent_relais), ohne Platz im Plan: jetzt dem Schritt „Weitergegebene Frage beantworten“ zugeordnet; kein Eintrag beim Server." }),
  // R4 (18.12, fenêtre DOSSIER, LOT E) : un dossier de décision stocké (R6) dont l'ordre de la Vernetzung attend un Ja, court
  // dans son délai d'Einspruch ou a échoué — le lien mène à SON dossier (« ?v2dossier=ent-… », V2Ausfuehrung.jsx / stand.js
  // dossierAdresse). Sous la clé concept:v2_ausfuehrung_1218 seulement ; aucune source d'avant reprise ; aucune ligne au serveur.
  T("entscheidung_auftrag", "Entscheidung wartet auf dich", "d1_ma_heute_autopilot_einspruch#1", ["traeger"], "sofort", "Wenn ein entschiedener Auftrag auf dein Ja wartet, seine Einspruchsfrist läuft oder er scheitert",
    { moment: { art: "ereignis" }, frist: { std: 24 }, schalter: "concept:v2_ausfuehrung_1218", link: "?v2dossier=<ent-…>",
      traegerGrund: "Das Profil, das den automatischen Schritt stoppen kann (im Katalog: Einsatzleitung).",
      grund: "Neu (R4): ein Signal je Entscheidungsdossier, mit dem Link auf sein Dossier; Frist 24 Std. = Einspruchsfrist des Gestes." }),

  // BESOIN C2 B2 (C2-PILOT, reprise/c2-pilot-1219 @ 74f401a856, v2/pilot/plan.js SIGNAL_ANHALTEN) : le pilote V2 s'arrête —
  // la GF décide seule (eigene). Sous la clé concept:v2_pilot_1219 seulement ; aucune source d'avant ; aucune ligne au serveur.
  T("v2_pilot_anhalten", "V2-Pilot angehalten", null, ["chefin"], "sofort", "Sobald ein Anhaltegrund gezählt ist",
    { moment: { art: "ereignis" }, frist: { std: 4 }, eigene: true, schalter: "concept:v2_pilot_1219",
      ohneAblauf: "Technisch: Pilot-Steuerung der V2, eigene Entscheidung der Geschäftsführung (kein Schritt im Katalog).",
      grund: "Neu (C2-PILOT, concept 17.3/17.4): ein gezählter Anhaltegrund stoppt den Pilot; die GF entscheidet binnen 4 Std., ob er weiterläuft." }),

  // BESOIN C2 B3 (DOSSIER) remplacé par le patch 04 du compte 2 (même signal, AVEC le pas d1_app_dossier#2) — C2-VERGLEICH (compte 2, R11) : un écart important sans décision motivée ; sous concept:v2_vergleich_1219 (AUS).
  T("v2_vergleich_abweichung", "Abweichung Plan/Ist ohne Entscheidung", "d1_app_dossier#2", ["einsatzleiter"], "digest", "Wenn ein wichtiger Unterschied zwischen Zwilling und Wirklichkeit keine begründete Entscheidung hat, einmal am Tag gesammelt",
    { moment: { art: "daten" }, frist: { wt: 1 }, schalter: "concept:v2_vergleich_1219", ende: "Entscheidung mit Grund im Dossier festgehalten",
      grund: "Der Vergleich (src/modules/v2/vergleich) zählt die Abweichungen; die Einsatzleitung hält die Entscheidung im Dossier fest. Die GF kommt auf der 3. Stufe, nicht als zweite Empfängerin (③)." }),

  // BESOIN C2 B4 (C2-168-APPELANT F29, reprise/c2-168-appelant-1219 @ 9b3f90e410) : une Freigabe de la GF est invalidée par un
  // nouveau calcul — c'est sa propre décision (eigene) ; la Disposition voit avec. Sous la clé concept:v2_neuberechnen_1219.
  T("v2_freigabe_neu_pruefen", "Freigabe neu prüfen", null, ["chefin", "einsatzleiter"], "sofort", "Wenn eine Neuberechnung eine freigegebene Operation ungültig macht",
    { moment: { art: "ereignis" }, eigene: true, schalter: "concept:v2_neuberechnen_1219",
      ohneAblauf: "Neuberechnung des Zwillings (concept 16.8): die Freigabe selbst ist kein Schritt im Katalog.",
      grund: "Neu (C2-168): die Freigabe galt für eine andere Rechnung; die GF gibt neu frei oder zieht zurück, die Disposition sieht mit." }),

  // BESOIN C2 B5 (C2-RESSOURCE-RETOUR F30, reprise/c2-ressource-retour-1219 @ cc7122dbab) : une ressource en panne redevient
  // disponible. Sous la clé concept:v2_ressource_rueckkehr_1219 seulement ; aucune source d'avant ; aucune ligne au serveur.
  T("ressource_zurueck", "Ressource wieder einsatzbereit", null, ["einsatzleiter", "fuhrpark"], "digest", "Wenn eine ausgefallene Ressource wieder verfügbar ist, einmal am Tag gesammelt",
    { moment: { art: "daten" }, frist: { wt: 1 }, schalter: "concept:v2_ressource_rueckkehr_1219",
      ohneAblauf: "Rückkehr einer Ressource (concept 7.8, Rückkehr erkannt im Zwilling): kein Schritt im Katalog.",
      grund: "Neu (C2-RESSOURCE-RETOUR): die Disposition kann die Ressource wieder einplanen, der Fuhrpark bestätigt; eine Information, kein Notfall." }),

  // C2-SIGNALE (compte 2, concept 12.3) : les quatre entrées de la vague 1, telles que src/modules/v2/propagation/signalEintraege.js
  // les prépare (V2_SIGNAL_EINTRAEGE), RECOPIÉES ici et non importées (le module n'importe rien, banc ⑦). Sous la clé
  // concept:v2_signal_eintraege_1219 (AUS par défaut) : absentes de toute lecture tant qu'elle n'est pas « an ».
  // Destinataire = le porteur du pas (③) : la Teamleitung, citée en plus par la vague 1, voit le dossier dans l'app, sans signal.
  T("lektion_revision", "Lektion zur Revision fällig", null, ["einsatzleiter", "statistiker"], "digest", "Am Revisionstag der Lektion (12 Wochen nach der Annahme, Europe/Berlin), einmal am Tag gesammelt",
    { moment: { art: "frist" }, frist: { wt: 5 }, schalter: "concept:v2_signal_eintraege_1219", ende: "Lektion bestätigt, angepasst oder zurückgezogen",
      ohneAblauf: "Gedächtnis des Zwillings (concept 15.2): die Revision einer Lektion ist kein Schritt im Katalog.",
      grund: "Eine Lektion ohne Revision bleibt stillschweigend gültig: der Einsatzleiter entscheidet, die Statistik liefert die Zahlen; eine Information, kein Notfall." }),
  T("v2_falsch_bereit", "Als bereit gemeldet, war es nicht", "d1_app_dossier#4", ["einsatzleiter"], "digest", "Wenn eine als „bereit“ gemeldete Lage sich als nicht bereit erweist, einmal am Tag gesammelt",
    { moment: { art: "daten" }, frist: { wt: 1 }, schalter: "concept:v2_signal_eintraege_1219", ende: "Dossier wieder geöffnet und die Ursache vermerkt",
      grund: "Jede falsche Bereitschaft ist ein Messfehler des Zwillings (concept 18.6, Soll 0): die Einsatzleitung öffnet das Dossier wieder; die GF erst auf der 3. Stufe." }),
  T("v2_nachweis_neu_pruefen", "Machbarkeitsnachweis neu prüfen", "d1_app_dossier_abgleich#1", ["einsatzleiter"], "still", "Wenn sich eine Annahme des Machbarkeitsnachweises ändert; 1 Werktag vor der ersten gefährdeten Frist",
    { moment: { art: "vor_frist", werktage: 1 }, frist: { wt: 1 }, schalter: "concept:v2_signal_eintraege_1219", ende: "Nachweis neu gerechnet und bestätigt",
      grund: "Der Nachweis geht an die Disposition (concept 7.9, die Einsatzleitung trägt den Abgleich); er steht schon im Bildschirm: ohne Ton, aber mit Frist vor der ersten gefährdeten Schicht." }),
  T("team_posten_ohne_loesung", "Posten ohne Lösung", "d1_app_ersatz_kette#1", ["einsatzleiter"], "sofort", "Bei der Feststellung; wieder 2 Werktage vor der Schicht, wenn noch ohne Lösung",
    { moment: { art: "vor_frist", werktage: 2 }, frist: { std: 8 }, schalter: "concept:v2_signal_eintraege_1219", ende: "Posten besetzt (Zusage) oder Schicht umgeplant",
      grund: "Gleicher Fall wie eine Schicht ohne Ersatz (concept 7.6/7.7): sofort an die Einsatzleitung, wieder 2 Werktage vorher, die GF auf der 3. Stufe." }),

  // ---- hors Planspiel : technique et communication (aucun pas du catalogue) ---------------------------------------------------
  T("push_fehlt", "Push ist nicht eingerichtet", null, ["jedes"], "still", "Montags, solange Push fehlt",
    { moment: { art: "daten" }, ohneAblauf: "Technik: betrifft jedes Konto selbst.", vorher: ["glocke:push_fehlt", "server:push-abo-erinnerung", "glocke:push_probe"], grund: "Ohne Push hilft ein Push-Ton nicht: still." }),
  T("kv_spiegel_fehler", "Technischer Fehler im Speicher-Spiegel", null, ["master"], "sofort", "Wenn der Spiegel einen Fehler meldet",
    { moment: { art: "ereignis" }, eigene: true, ohneAblauf: "Technik: nur der Admin kann es beheben.", vorher: ["server:kv-spiegel-fehler-alarm", "glocke:kv_spiegel_fehler"], grund: "Unverändert." }),
  T("dauerauftrag", "Dauerauftrag fällig", null, ["traeger"], "sofort", "Wenn ein Dauerauftrag fällig ist",
    { moment: { art: "frist" }, ohneAblauf: "Ein selbst gesetzter Auftrag, kein Ablauf.", traegerGrund: "Wer den Dauerauftrag trägt.", vorher: ["server:smart-dauerauftraege"], grund: "Unverändert." }),
  T("nachricht", "Neue Nachricht", null, ["traeger"], "sofort", "Bei jeder Nachricht",
    { moment: { art: "ereignis" }, ohneAblauf: "Kommunikation (Chat, Team, Dispo), kein Ablauf.", traegerGrund: "Wer angeschrieben wird.",
      vorher: ["glocke:chat_nachricht", "glocke:team_nachricht", "glocke:dispo_nachricht", "glocke:mitteilung", "glocke:whatsapp_eingang"], grund: "Unverändert." }),
]);

/** Les signaux de paie : ni lus, ni touchés, ni routés (règle dure). Ils restent EXACTEMENT ceux d'aujourd'hui, clé AN comprise. */
export const PAIE_UNVERAENDERT = Object.freeze([
  "regel:lohn_ist_abweichung", "regel:lohn_abrechnung_ungesehen", "regel:monat_nicht_abschliessbar", "glocke:ma_ist_lohn_korrigiert", "glocke:antrag_neu#vorschuss",
]);

/** Tout l'avant (annexe B + types de Glocken mesurés en prod sur 30 jours) : chaque source est reprise, fondue ou gardée pour la paie. */
export const ALT = Object.freeze([
  // 52 règles de la file + 2 du registre serveur (annexe B §A)
  ..."schicht_problem ln_fehlt ln_abgelehnt schicht_unbestaetigt kraftstoff_offen beleg_fehlt ma_nicht_planbar aufgabe_ueberfaellig einweisung_fehlt kontrolle_offen abwesenheit_offen material_nicht_bereit unterkunft_fehlt lohn_ist_abweichung fahrt_nach_planaenderung bericht_kritisch aufgabe_blockiert lohn_abrechnung_ungesehen ln_scan_ohne_zuordnung ln_freigabe_ohne_empfaenger ln_unterschrift_fehlt ln_ruecklauf_zu_pruefen ln_zuordnung_abweichung pflicht_vor_einsatz ln_korrektur_angefordert nachweis_laeuft_ab fahrzeug_tuev_laeuft_ab fuehrerschein_laeuft_ab material_rueckgabe_ueberfaellig monat_nicht_abschliessbar nk_wirksamkeit_offen nk_frist_ueberschritten dokument_auffaelligkeit kette_schritt_wartet nk_bewertung_offen anforderung_ueberfaellig_bestaetigung anforderung_ueberfaellig_ln anforderung_ueberfaellig_kraftstoff anforderung_ueberfaellig_verfuegbarkeit anforderung_ueberfaellig_anschlaege anforderung_ueberfaellig_checkliste tausch_offen lv_alarm bestand_niedrig fahrzeug_bedarf rechnung_fehlt rechnung_ueberfaellig bg_anzeige_frist stunden_ohne_lv traeger_ohne_recht problem_gemeldet ln_zeitbefund_offen adac_laeuft_ab miete_ende"
    .split(" ").map((x) => `regel:${x}`),
  // 34 émetteurs serveur (annexe B §B.3) ; waechter-uhr, ma-fristen et l2-fristen portent plusieurs familles
  ..."fuhrpark-glocken fuhrpark-tuev-60 n3-fz-tuev-sortie fuhrpark-fristen fuhrpark-fs-60 fuhrpark-adac material-miete-ende l2-fristen-glocken#miete l2-fristen-glocken#kaution l2-fristen-glocken#stellungnahme material-bestand unterkunft-fristen-glocken ma-fristen-glocken#dok ma-fristen-glocken#unterweisung ma-fristen-glocken#ln dokumente-ablauf notify-auto-taeglich waechter-uhr#aufgabe waechter-uhr#ks_beleg waechter-uhr#material erinnerungen-verarbeiten bestaetigung-ep-erinnern l1-abgelehnt-ohne-ersatz planungsfall-offen-erinnern team-anforderung-auto-erinnern au-fehlt-server psa-ausgabe-erinnern l3-klaerung-fristen ln-offenbach-ln-fehlt n3-ln-kw-fehlt-alle n3-bg-frist n3-lv-verbrauch zwilling-kette-woche-mahnen tagesbericht-auto-erinnerung push-abo-erinnerung smart-dauerauftraege kv-spiegel-fehler-alarm komm-autopilot-1214 geld-lexoffice-auto-freigabe netz-motor l7-aufgabe-eskalation autopilot-verw-nk-fristen autopilot-res-psa"
    .split(" ").map((x) => `server:${x}`),
  // les gardiens du navigateur (annexe B C.4)
  "browser:FuhrparkWaechter", "browser:FuehrerscheinWaechter", "browser:lv-alarm",
]);

// ---- paliers ----------------------------------------------------------------------------------------------------------------
/** Les paliers d'un signal : frist en Std. → +0 / +4 / +8 Std. ; sinon +0 / +1 / +3 Werktage (porteur, Vertretung, GF).
 *  Pour la personne concernée (mitarbeiter), le 2e palier va au profil qui fait le suivi (nachfasser). */
export function paliersVon(s) {
  if (!s) return null;
  if (Array.isArray(s.stufen)) return { einheit: s.frist && s.frist.std != null ? "Std." : "Werktage", stufen: s.stufen };
  const zweite = s.nachfasser || "vertretung";
  if (s.frist && s.frist.std != null) return { einheit: "Std.", stufen: [{ nach: 0, an: "traeger" }, { nach: 4, an: zweite }, { nach: 8, an: "chefin" }] };
  return { einheit: "Werktage", stufen: [{ nach: 0, an: "traeger" }, { nach: 1, an: zweite }, { nach: 3, an: "chefin" }] };
}

/** L'ancien barème, pour mémoire et pour le banc (reglerSimulation.js:108). */
export const PALIERS_VORHER = Object.freeze({ einheit: "Werktage", stufen: [1, 2, 3, 5], text: "1/2/3/5 Werktage nach der Frist, für alle Schritte" });

// ---- lectures pures -----------------------------------------------------------------------------------------------------------
const PAR_TYP = new Map(SIGNALE.map((s) => [s.typ, s]));
const PAR_VORHER = new Map(SIGNALE.flatMap((s) => (s.vorher || []).map((v) => [v, s])));

export function signalVon(typ) { return PAR_TYP.get(typ) || null; }

/** Le type v2 auquel une source d'avant (« glocke:<typ> », « regel:<id> », « server:<job> ») appartient, ou null. */
export function neuVon(quelle) { return PAR_VORHER.get(quelle) || null; }

/** Le canal d'un type de notification sous la clé ; AUS ou type inconnu → null (= comme aujourd'hui). */
export function kanalFuer(notifTyp, karte) {
  if (!signaleV2An(karte)) return null;
  const s = PAR_VORHER.get(`glocke:${notifTyp}`) || PAR_TYP.get(notifTyp);
  return s && signalAktiv(s, karte) ? s.kanal : null;
}

/** Les signaux qu'un profil du bureau reçoit (1er palier), clé AN ; AUS → null. Jamais Lohn hors paie. */
export function signaleFuerProfil(profil, karte) {
  if (!signaleV2An(karte)) return null;
  if (typeof profil !== "string" || !profil) return [];
  if (profil === "lohn") return SIGNALE.filter((s) => s.an.includes("lohn") && signalAktiv(s, karte));   // C8 K4 (décision du 17.12) : seulement ce qui le nomme — la relance de son Tagesbericht ; jamais « * »
  return SIGNALE.filter((s) => signalAktiv(s, karte) && (s.an.includes(profil) || (s.ablauf === "*" && BUERO.includes(profil))));
}

/** Les destinataires (profils) d'une règle de la file sous la clé ; AUS ou règle inconnue → null (= comme aujourd'hui). */
export function empfaengerFuerRegel(regelId, karte) {
  if (!signaleV2An(karte)) return null;
  const s = PAR_VORHER.get(`regel:${regelId}`);
  if (!s || !signalAktiv(s, karte)) return null;
  return s.an.filter((p) => BUERO.includes(p));
}

/** La forme que lit le Planspiel (lesen/signale.js · planEintrag) : { typ, name, profile, kanal, wann, ablauf }.
 *  C8 K7 : un signal porté par une clé de plus n'y est que si la carte `karte` l'allume. */
export function planspielPlan(karte = null) {
  // « * » (chaque pas) : les profils du bureau qui portent des pas, jamais Lohn (ses pas sont des titres, jamais joués)
  const jederSchritt = BUERO.filter((p) => p !== "lohn");
  return SIGNALE.filter((s) => signalAktiv(s, karte)).map((s) => ({ typ: s.typ, name: s.name, profile: s.ablauf === "*" ? [...jederSchritt] : [...s.an], kanal: s.kanal, wann: s.wann, ablauf: s.ablauf }));
}
