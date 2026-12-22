// ============================================================
//  PLANSPIEL 1222 · heute/ — LES TITRES DES PAS (clé fix:planspiel_titel_klar_1222, AUS : le titre d'hier, à l'octet).
//  Au catalogue, une partie des pas de l'app elle-même n'ont que le nom de leur fonction (« Tüv glocke », « Fs60glocke »). Ici leur phrase,
//  tirée du nom de l'Ablauf et du geste. Trouvés par scripts/c2-plan-heute/abweichung.mjs (sorte « Traduction manquante »). Affichage seul.
// ============================================================
import { schalterAn } from "../../../../../lib/schalterKarte.js";
export const TITEL_KLAR_SCHALTER = "fix:planspiel_titel_klar_1222";
export function titelKlarAn(an = schalterAn) { try { return an(TITEL_KLAR_SCHALTER) === true; } catch { return false; } }

export const TITEL = Object.freeze({
  "D2.notation.durchfuehrungMalus#1": "Note einmal senken", "D2.tagesbericht.ablaufEinrichten#4": "Nächsten Schritt als Aufgabe anlegen", "D2.tagesbericht.vertretungRangPflegen#1": "Rang der Vertretung setzen",
  "D5.abwesenheit.auFehlt#1": "Glocke: AU fehlt noch", "D5.antraege.tauschPruefen#1": "Antrag prüfen und das Ergebnis zeigen", "D5.aufbewahrung.s2Purge#1": "Alte Protokolle und Meldungen löschen",
  "D5.band.bandHandeln#1": "Beste Aktion ausführen", "D5.chat.problemGemeldet#1": "Problem an der Schicht festhalten", "D5.diagnose.clientFehlerMelden#1": "Fehler auf dem Gerät merken und anzeigen", "D5.diagnose.clientFehlerMelden#2": "Fehler an den Server melden",
  "D5.fahrgemeinschaft.neuZusammensetzen#1": "Betroffene Fahrgemeinschaft zeigen", "D5.fuhrpark.adacFrist#1": "Glocke: ADAC-Schutz läuft ab", "D5.fuhrpark.fahrzeugVorschlagUebernehmen#1": "Fahrzeug für den Zeitraum zuordnen",
  "D5.fuhrpark.fuehrerscheinFrist#1": "Glocke: Führerschein läuft ab", "D5.fuhrpark.fuehrerscheinFrist#2": "Frühe Glocke: Führerschein läuft ab", "D5.fuhrpark.fuehrerscheinFrist#3": "Glocke zur Frist des Führerscheins",
  "D5.fuhrpark.panneLeitungErinnerung#1": "Leitung an die Pannenrechnung erinnern", "D5.fuhrpark.tuevFrist#1": "Glocke: TÜV läuft ab", "D5.fuhrpark.tuevFrist#3": "Frühe Glocke: TÜV läuft ab", "D5.fuhrpark.tuevFrist#4": "Erledigte TÜV-Glocken zurücknehmen",
  "D5.fuhrpark.versicherungFrist#1": "Glocke: Versicherung endet", "D5.geld.lexofficeFreigabe#1": "Glocke: Tankbelege bereit zur Freigabe", "D5.geld.tankbelegZuordnungArchiv#2": "Zuordnung als erledigt merken",
  "D5.ketten.ersatzAbgelehnt#1": "Nächsten Ersatz fragen", "D5.ketten.ersatzVorbereiten#3": "Informationen zusammenstellen", "D5.ketten.ersatzVorbereiten#12": "Nach einer Absage den nächsten Ersatz fragen",
  "D5.komm.uebergabeOffen#1": "Glocke: Übergabe ist offen", "D5.komm.vertretungGlocke#1": "Glocke: Vertretung", "D5.komm.weitergabeEntscheiden#3": "Glocke zur Weitergabe beenden",
  "D5.kraftstoff.schaetzAlarm#1": "Glocke: Kraftstoff über der Schätzung", "D5.kraftstoff.schaetzWaechter#1": "Glocke zur Schätzung senden und nachführen", "D5.kraftstoff.tankbelegLexoffice#1": "Tankbeleg mit Lexware Office abgleichen", "D5.kraftstoff.tankbelegLexoffice#2": "Tankbeleg an Lexware Office senden",
  "D5.kv.spiegelFehlerAlarm#1": "Speicherfehler melden", "D5.ln.kwFehlt#1": "Glocke ans Büro: Leistungsnachweise der Woche fehlen", "D5.ln.kwFehlt#2": "Glocke in allen Fällen: Leistungsnachweise der Woche fehlen",
  "D5.ln.lnMailVersand#2": "Glocke: Versand nachholen", "D5.ln.lnMailVersand#8": "Glocke zur E-Mail", "D5.ln.ruecklaufSignal#2": "Glocke: Rücklauf ist da", "D5.ln.ruecklaufSignal#4": "Glocke: Rücklauf ist bestätigt",
  "D5.material.bestandNiedrig#1": "Glocke: Bestand ist niedrig", "D5.material.mieteEnde#1": "Glocke: Miete endet", "D5.material.mieteEnde#2": "Glocke zur Rückgabe des Mietmaterials", "D5.material.rueckgabeFaellig#1": "Glocke: Rückgabe ist fällig",
  "D5.mitarbeiter.fristenGlockenTakt#1": "Fristen jeden Tag prüfen", "D5.notation.stellungnahmeErinnern#1": "Mitarbeiter an die Stellungnahme erinnern", "D5.notation.stellungnahmeErinnern#2": "Fehlende Stellungnahme der Disposition melden",
  "D5.notify.glockeZustellen#2": "An die Empfänger verteilen", "D5.plan.abgelehntOhneErsatz#1": "Schicht ohne Ersatz melden", "D5.plan.abgelehntOhneErsatz#2": "Schicht ohne Ersatz der Teamleitung melden", "D5.plan.planungsfallErinnerung#1": "Glocke: Planungsfall ist offen",
  "D5.push.aboFehltErinnern#1": "Glocke: Kein Gerät für Push", "D5.qualitaet.stellungnahmeBewertung#1": "Note des Verursachers senken", "D5.terrain.anforderungAbsender#1": "Absender informieren: Anforderung ist offen", "D5.terrain.anforderungFristErinnerung#1": "Mitarbeiter an die Anforderung erinnern",
  "D5.terrain.anforderungSchliessen#1": "Ankündigen, dass die Anforderung endet", "D5.terrain.anforderungSchliessen#2": "Einspruch einlegen", "D5.unterkunft.fristenGlocken#1": "Glocke zu den Fristen der Unterkunft", "D5.unterkunft.fristenGlocken#2": "Glocke zu einer einzelnen Frist",
  "D5.verwaltung.anforderungErfuellt#2": "Im Verlauf festhalten", "D5.verwaltung.bgUnfallanzeigeFrist#1": "Glocke: Frist der BG-Unfallanzeige", "D5.zustand.lnPlanUpload#1": "Leistungsnachweis als eingereicht melden",
  "D5.zwilling.fuehrerscheinD2#1": "Kontrolle vorschlagen", "D5.zwilling.ketteWocheMahnen#1": "Glocke: Woche ist nicht gesichert", "D5.zwilling.lnRuecklaufRechnung#1": "Rechnung vorschlagen", "D5.zwilling.machbarkeitPruefen#1": "Machbarkeit prüfen",
  "D5.zwilling.netzVorschlagRechnen#1": "Vorschlag schreiben", "D5.zwilling.nkRelance#1": "Ablauf zum offenen Mangel vorschlagen", "D5.zwilling.planSignaleServer#1": "Ablauf zum Problem im Plan vorschlagen", "D5.zwilling.psaBestellung#1": "Bestellung vorschlagen",
  "D5.zwillingRegler.planGesendetNachziehen#2": "Leistungsverzeichnis: Projektmanager informieren", "D5.zwillingRegler.planGesendetNachziehen#3": "Änderung am Plan melden", "D5.zwillingRegler.prognoseFotoMerken#1": "Ist zur Prognose speichern", "D5.zwillingRegler.szenarioImPlanUebernehmen#4": "Szenario als übernommen festhalten",
  "kraftstoff.ablauf.postfachTankbeleg#1": "Tankbeleg hochladen", "projekte.ablauf.nachtragBeantragen#3": "Datum des Antrags festhalten",
});
/** Des Abläufe différents qui portaient le même nom. */
export const NAME = Object.freeze({
  "D1.maTeamB1.dispoFaden": "Mit der Disposition schreiben (Team)", "kraftstoff.ablauf.nachfassen": "Offene Tankanfrage nachfassen (QM, im Kraftstoff)",
  "fahrgemeinschaft.ablauf.start": "Demo-Start (Fahrgemeinschaft)", "fuhrpark.ablauf.start": "Demo-Start (Fuhrpark)", "unterkunft.ablauf.demo": "Demo-Start (Unterkunft)",
});
export const ablaufName = (id, name, an = titelKlarAn()) => (an && NAME[id]) || name;
/** Deux signaux visent un Ablauf d'hier sans reprise dans la table de passage ; le catalogue d'aujourd'hui a bien leur Ablauf. */
export const SIGNAL_ZIEL = Object.freeze({ kette_woche_offen: "D5.zwilling.ketteWocheMahnen", traeger_ohne_recht: "D4.rechte.rollenRechte" });
/** Le titre d'un pas ; AUS ou pas dans la table : `titel` tel quel. */
export const schrittTitel = (ablauf, nr, titel, an = titelKlarAn()) => (an && TITEL[`${ablauf}#${nr}`]) || titel;
