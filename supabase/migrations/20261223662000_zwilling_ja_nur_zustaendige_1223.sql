-- =============================================================================
-- 20261223662000 · RECHTE-1223 — « JA, NEIN, EINSPRUCH » : NUR WER ZUSTÄNDIG IST (Auftrag des Chefs, 23.12.2026, 14:53).
-- Vorher : jedes Büro-Profil konnte am Server zu jedem Auftrag des Zwillings Ja oder Nein sagen (Beleg : scripts/c2-rollen16/auftrag-ja-bank.mjs).
-- Nachher, Schalter zwilling:ja_nur_zustaendige_1223 AN : das zuständige Profil des Ablaufs, seine Vertretung, die Einsatzleitung, die Geschäftsführung,
--   der Administrator. Lohn einer Person : nur Lohn, Geschäftsführung, Administrator. Alle anderen lesen, mit dem Satz « Das entscheidet: … ».
-- EINE Stelle : vernetzung_auftrag_schritt. Ja, Nein, Einspruch, « Vorschlag übernehmen » (140000) und die Seite des Planspiels laufen alle durch sie.
--   Ausführen, Rückgängig und der Server selbst (Frist abgelaufen, Aufräumen) bleiben wie gestern.
-- Unbekannter Ablauf : Einsatzleitung, Geschäftsführung, Administrator.
-- Dazu : die Pause des Netzes (netz_pause_fragt_setzen) stellt nur der Administrator ein (planspiel:rechte_1223), wie das Fortsetzen.
-- Schalter AUS : dieselben Antworten wie gestern. Voraussetzung : 20261223661200. NUR GESCHRIEBEN : COORD2 setzt sie.
-- ZURÜCK : supabase/rollback/20261223662000_zwilling_ja_nur_zustaendige_1223_inverse.sql · BANK : scripts/c2-rollen16/ja-zustaendig-bank.mjs
-- =============================================================================

create table if not exists public.zwilling_ablauf_zustaendig (
  ablauf_id text not null,
  profil    text not null,
  primary key (ablauf_id, profil)
);
comment on table public.zwilling_ablauf_zustaendig is 'RECHTE-1223 : welches Profil über einen Ablauf entscheidet. Gebaut von scripts/c2-rollen16/ja-zustaendig-bauen.py. Nur über Funktionen.';
alter table public.zwilling_ablauf_zustaendig enable row level security;
revoke all on table public.zwilling_ablauf_zustaendig from public, anon, authenticated;
do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('zwilling_ablauf_zustaendig', 'referenz', 'RECHTE-1223 : wer über einen Ablauf entscheidet; kommt aus der Migration.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;
insert into public.zwilling_ablauf_zustaendig (ablauf_id, profil)
select unnest(x.a), x.p from (values
-- ⟦liste⟧
  ('chefin', array['D1.app.arbzgAusnahme', 'D1.app.erloesZuordnen', 'D1.app.kostenmodell', 'D1.app.kraftstoffWoche', 'D1.app.manuelleRechnung', 'D1.app.rechnungManuell', 'D1.app.wocheAbrechnen', 'D1.app.zugangEntziehen', 'D1.app.zugangVergeben', 'D1.befehle.nachtragEntscheiden', 'D1.dispoteam.namenVerwalten', 'D1.koordination.befundWiederkehr', 'D1.koordination.berichtGfVerwalten', 'D1.koordination.entscheidungKorrigieren', 'D1.koordination.entscheidungsfeld', 'D1.koordination.gfSteuerung', 'D1.koordination.leserBreiteMerken', 'D1.maHeute.terrainEskalation', 'D2.dokumentation.schwellen', 'D2.tagesbericht.ablaufEinrichten', 'D2.tagesbericht.ablaufFuehren', 'D2.tagesbericht.auftragAbteilung', 'D2.tagesbericht.auftragGeben', 'D2.tagesbericht.dialogGF', 'D2.tagesbericht.fristenPflegen', 'D2.tagesbericht.hinweisPflegen', 'D2.tagesbericht.netzEskalationEinstellen', 'D2.tagesbericht.netzLernen', 'D2.tagesbericht.netzPauseFragt', 'D2.tagesbericht.netzSteuern', 'D2.tagesbericht.netzStufenEinstellen', 'D2.tagesbericht.netzVorschlagEntscheiden', 'D2.tagesbericht.signalWegEinstellen', 'D2.tagesbericht.stammPflegen', 'D2.tagesbericht.verteilungAlt', 'D2.tagesbericht.vertretungRangPflegen', 'D2.tagesbericht.vertretungRegeln', 'D2.tagesbericht.zieleFuehren', 'D2.tagesbericht.zielgespraech', 'D4.assistent.szenario', 'D4.chat.alleModeration', 'D4.dateien.auFreigeben', 'D4.dateien.dokumentArchiv', 'D4.notifications.demoSeed', 'D4.papierkorb.zurueckholen', 'D4.phasec.dokumentArchiv', 'D4.rechte.jeKonto', 'D4.rechte.rollenRechte', 'D4.smart.bilanzWochenbild', 'D4.smart.kiSchalter', 'D4.smart.woerterbuch', 'D4.stammdaten.arbzgRegelung', 'D4.stammdaten.funktionsKatalog', 'D4.stammdaten.kontenPflegen', 'D4.stammdaten.schreibrechte', 'D4.todo.aufgabeWiederoeffnen', 'D4.zeitbefund.nachtrag', 'D4.zeitbefund.namenUmhaengen', 'D5.bilanz.nachtragNoetig', 'D5.fuhrpark.panneLeitungErinnerung', 'D5.leitstand.ausnahmeOption', 'D5.leitstand.engpassRegelschleife', 'D5.leitstand.vorwarnungMelden', 'D5.leitstand.wocheSichernUndLernen', 'D5.regler.stufe5Schwellen', 'D5.regler.szenarioUebernehmen', 'D5.tagesbericht.naturAlleBestaetigen', 'D5.verhalten.arbeitsunfallAnGf', 'D5.zwillingRegler.ablaufKontrolle', 'D5.zwillingRegler.ausfallVertretungRegeln', 'D5.zwillingRegler.ereignisStartAnzeige', 'D5.zwillingRegler.fgSzenarioUebernehmen', 'D5.zwillingRegler.katalogVerteilungSofort', 'D5.zwillingRegler.monatsSollLernen', 'D5.zwillingRegler.prognoseFotoMerken', 'D5.zwillingRegler.schwellenLernen', 'D5.zwillingRegler.szenarioImPlanUebernehmen', 'D5.zwillingRegler.vertretungVorschlag', 'fuhrpark.ablauf.reparaturFreigabe', 'kraftstoff.ablauf.lexofficeSchluessel', 'material.ablauf.uebergabe_nachsorge.chefin', 'projekte.ablauf.lnVersandEinrichten', 'projekte.ablauf.machbarkeitAnnehmen', 'projekte.ablauf.nachtragEntscheiden', 'projekte.ablauf.nachtragEntscheidungGF', 'projekte.ablauf.projektModusSetzen']),
  ('einsatzleiter', array['D1.abwesenheit.krankAusDurchfuehrung', 'D1.app.abwesenheitAbgleich', 'D1.app.aenderungUebertragen', 'D1.app.assistentMeldung', 'D1.app.assistentPlan', 'D1.app.baustelleLoeschen', 'D1.app.bestaetigungRuecknahme', 'D1.app.einsatzplanungEntfernen', 'D1.app.ersatzKette', 'D1.app.ersterStart', 'D1.app.excelImport', 'D1.app.istZeitEntscheiden', 'D1.app.josanHandeln', 'D1.app.kastenAusstatten', 'D1.app.kastenDuplizieren', 'D1.app.kontingentFreigabe', 'D1.app.krankmeldung', 'D1.app.laufendeWoche', 'D1.app.meinZugang', 'D1.app.optimierung', 'D1.app.passwortAendern', 'D1.app.personEntfernen', 'D1.app.planKonflikt', 'D1.app.planMitAssistent', 'D1.app.planVersand', 'D1.app.schichtLoeschen', 'D1.app.schichtStornieren', 'D1.app.schichttausch', 'D1.app.tagDuplizieren', 'D1.app.unterkunftBedarf', 'D1.app.wocheAnlegen', 'D1.app.wocheKopieren', 'D1.app.wochenplanAufbauen', 'D1.app.zwilling', 'D1.befehle.durchfuehrung', 'D1.befehle.schichtAendern', 'D1.bestaetigung.ablehnungKorrigieren', 'D1.bestaetigung.abwesenheitKonflikt', 'D1.bestaetigung.einsatzleitungNimmtAuf', 'D1.bestaetigung.erinnern', 'D1.bestaetigung.erinnerungMitteilungenAblegen', 'D1.bestaetigung.planUmbau', 'D1.bestaetigung.wocheZuruecknehmen', 'D1.dispoteam.alleMitarbeiter', 'D1.dispoteam.anfragen', 'D1.dispoteam.aufgabeErledigen', 'D1.dispoteam.chatOrdnen', 'D1.dispoteam.checkinKorrektur', 'D1.dispoteam.direktnachricht', 'D1.dispoteam.direktnachrichtEmpfangen', 'D1.dispoteam.erinnerung', 'D1.dispoteam.ganzesTeam', 'D1.dispoteam.mitarbeiterFaden', 'D1.dispoteam.profil', 'D1.dispoteam.showroomUebernahme', 'D1.dispoteam.teamGruppe', 'D1.dispoteam.umfrage', 'D1.durchfuehrung.fahrerAusfallKaskade', 'D1.durchfuehrung.feststellen', 'D1.durchfuehrung.praesenzKontrolle', 'D1.einsatzsteuerung.entfernungsMatrix', 'D1.einsatzsteuerung.planPerWhatsapp', 'D1.einsatzsteuerung.planungsregelnEinstellen', 'D1.einsatzsteuerung.schichtDetailPflegen', 'D1.einsatzsteuerung.steuerfall', 'D1.einsatzsteuerung.wochePlanenUndSenden', 'D1.koordination.zielRueckmelden', 'D1.maHeute.autopilotEinspruch', 'D1.projekte.planLvGlockeSenden', 'D1.stammdaten.wochenkontingentSetzen', 'D2.bautagebuch.freigabe', 'D2.notation.barem', 'D2.notation.durchfuehrungMalus', 'D2.notation.objektivePunkte', 'D2.notation.schuldfrage', 'D2.notation.stellungnahmeAnfordern', 'D2.notation.vorschlagEntscheiden', 'D2.projektierung.besetzung', 'D2.projektierung.dossierAblegen', 'D2.projektierung.erinnerungen', 'D2.projektierung.pflege', 'D2.projektierung.planErneuern', 'D2.projektierung.planLesen', 'D2.projektierung.pruefung', 'D2.projektierung.schichtAusPlan', 'D2.projektierung.tafelAufgaben', 'D2.projektierung.wochenplan', 'D4.anforderungen.anforderungStellen', 'D4.antraege.antragKorrigieren', 'D4.antraege.checkinKorrigieren', 'D4.antraege.entfallenKaskade', 'D4.antraege.tauschEntscheiden', 'D4.assistent.auftragMitJa', 'D4.assistent.auftragsliste', 'D4.assistent.dauerauftragGeraet', 'D4.assistent.geste', 'D4.assistent.lernen', 'D4.assistent.relais', 'D4.audit.nkMassnahmeEinsatz', 'D4.chat.dispoAntwortet', 'D4.chat.faedenVerschieben', 'D4.chat.gruppeUnterweisung', 'D4.dateien.baustelleArchiv', 'D4.dateien.dokumentAusgeben', 'D4.dateien.dokumentKorrektur', 'D4.dateien.fotoDossier', 'D4.mitteilungen.fadenArchivieren', 'D4.mitteilungen.maNachrichtBeantworten', 'D4.notifications.glockeDispoBearbeiten', 'D4.phasec.akteUndCheckliste', 'D4.phasec.dokumentVersand', 'D4.rueckgaengig.archivRueckgaengig', 'D4.rueckgaengig.schichtAvis', 'D4.smart.dossierAbgleich', 'D4.smart.dossierFall', 'D4.smart.relaisFrage', 'D4.stammdaten.baustelleArchivieren', 'D4.stammdaten.baustellenAdressen', 'D4.stammdaten.planungNachVertrag', 'D4.todo.berichtAnDieLeitung', 'D4.todo.selbstAufgabe', 'D4.todo.vorschlagUebernehmen', 'D4.todo.zugewieseneAufgabeBearbeiten', 'D4.verwaltung.sicherheitsrisiko', 'D4.zeitMeldung.folge', 'D4.zeitbefund.abwesenheitZeitraum', 'D4.zeitbefund.durchfuehrungBefund', 'D4.zeitbefund.istErfassung', 'D4.zeitbefund.korrektur', 'D4.zeitbefund.praesenzQualifizieren', 'D5.antraege.tauschPruefen', 'D5.assistent.dauerauftragVorbereiten', 'D5.autopilotPlanung.tauschImPlanEintragen', 'D5.band.bandHandeln', 'D5.bestaetigung.erinnerungUndRisiko', 'D5.bestaetigung.wochenplanBestaetigungErinnern', 'D5.chat.problemGemeldet', 'D5.durchfuehrung.gesammeltFeststellen', 'D5.ketten.baustellenende', 'D5.ketten.erneuerungFuehrerschein', 'D5.ketten.erneuerungMaterial', 'D5.ketten.erneuerungNachweis', 'D5.ketten.erneuerungTuev', 'D5.ketten.ersatzAbgelehnt', 'D5.ketten.ersatzSchichten', 'D5.ketten.ersatzVorbereiten', 'D5.ketten.neuerAuftrag', 'D5.koordination.anfrageAlsAufgabe', 'D5.notation.faktVorschlag', 'D5.notation.stellungnahmeErinnern', 'D5.plan.abgelehntOhneErsatz', 'D5.plan.planungsfallErinnerung', 'D5.plan.zuweisungBestaetigung', 'D5.q2.abwesenheitErsatz', 'D5.qualitaet.stellungnahmeBewertung', 'D5.terrain.anforderungAbsender', 'D5.terrain.anforderungFristErinnerung', 'D5.terrain.anforderungSchliessen', 'D5.verhalten.abwesenheitErsatz', 'D5.zustand.ausfallSchichtOffen', 'D5.zustand.baustellenende', 'D5.zustand.sinneFaktenMelden', 'D5.zwilling.planSignaleServer', 'D5.zwillingRegler.planGesendetNachziehen', 'D5.zwillingRegler.stoerungMelden', 'fahrgemeinschaft.ablauf.fahrerAusfall', 'fahrgemeinschaft.ablauf.storno', 'projekte.ablauf.checkliste', 'projekte.ablauf.kontrolleVorbereiten', 'projekte.ablauf.mehrleistungBestaetigen', 'projekte.ablauf.mehrleistungMelden', 'projekte.ablauf.mehrleistungTerrain', 'projekte.ablauf.projektDokuUnterschrift']),
  ('fahrgemeinschaft', array['D1.befehle.fahrgemeinschaft', 'D5.fahrgemeinschaft.neuZusammensetzen', 'fahrgemeinschaft.ablauf.aktualitaet', 'fahrgemeinschaft.ablauf.autopilot', 'fahrgemeinschaft.ablauf.einstellungen', 'fahrgemeinschaft.ablauf.fahrten', 'fahrgemeinschaft.ablauf.pflege', 'fahrgemeinschaft.ablauf.probleme', 'fahrgemeinschaft.ablauf.vorschlag']),
  ('fuhrpark', array['D1.koordination.organisationVorschlagen', 'D5.fuhrpark.adacFrist', 'D5.fuhrpark.fahrzeugVorschlagUebernehmen', 'D5.fuhrpark.fuehrerscheinFrist', 'D5.fuhrpark.tuevFrist', 'D5.fuhrpark.versicherungFrist', 'D5.zwilling.fuehrerscheinD2', 'fuhrpark.ablauf.anfrage', 'fuhrpark.ablauf.einstellungen', 'fuhrpark.ablauf.flotte', 'fuhrpark.ablauf.lesen', 'fuhrpark.ablauf.reparaturAbschluss', 'fuhrpark.ablauf.schaden', 'fuhrpark.ablauf.waechter']),
  ('kraftstoff', array['D1.app.kraftstoffAuswertung', 'D1.app.mitAutoPlanen', 'D1.koordination.berichtHochmelden', 'D4.dateien.tankbelegPostfach', 'D4.datencenter.registerNachfuehrung', 'D5.geld.lexofficeFreigabe', 'D5.geld.tankbelegZuordnungArchiv', 'D5.kraftstoff.schaetzAlarm', 'D5.kraftstoff.schaetzWaechter', 'D5.kraftstoff.tankbelegLexoffice', 'kraftstoff.ablauf.einstellungen', 'kraftstoff.ablauf.leitstandBelegverfolgung', 'kraftstoff.ablauf.leitstandEntscheidung', 'kraftstoff.ablauf.leitstandPruefung', 'kraftstoff.ablauf.lexoffice', 'kraftstoff.ablauf.papierkorb', 'kraftstoff.ablauf.rueckforderung', 'kraftstoff.ablauf.system']),
  ('lnb', array['D1.app.lnDossier', 'D1.app.lnKlassisch', 'D2.ln.anfordern', 'D2.ln.dossierPhase', 'D2.ln.erloes', 'D2.ln.kanal', 'D2.ln.klaerung', 'D2.ln.mahnen', 'D2.ln.nachtragAbrechnen', 'D2.ln.postfachWoche', 'D2.ln.pruefung', 'D2.ln.rechnung', 'D2.ln.rechnungBestaetigen', 'D2.ln.selbstHochladen', 'D2.ln.tankbeleg', 'D2.ln.unterschrift', 'D2.ln.zahlungseingang', 'D2.ln.zeitraum', 'D4.dateien.lnDigitalManager', 'D4.dateien.lnPostfachAblage', 'D4.dateien.lnRueckbau', 'D4.dateien.speicherFreigeben', 'D4.phasec.lnBuero', 'D5.ln.klaerungFrist', 'D5.ln.kwFehlt', 'D5.ln.lnMailVersand', 'D5.ln.ruecklaufSignal', 'D5.zustand.lnAbgelehnt', 'D5.zwilling.lnRuecklaufRechnung', 'kraftstoff.ablauf.postfachTankbeleg', 'projekte.ablauf.akteAnlegen', 'projekte.ablauf.lnVersand', 'projekte.ablauf.nachtragNachweisTerrain']),
  ('lohn', array['DL.lohn.abrechnungAblegen', 'DL.lohn.azkMonatsentscheid', 'DL.lohn.freigabe', 'DL.lohn.klaerungFall', 'DL.lohn.konditionDatiertWirken', 'DL.lohn.lohnRechnen', 'DL.lohn.monatAbschluss', 'DL.lohn.monatsabschlussOeffnen', 'DL.lohn.vorschussEntscheiden', 'DL.lohnmonat.schreibversuchGeschlossen', 'DL.lohnsaetze.stundensaetzeSpeichern']),
  ('master', array['D1.app.demoLadenModule', 'D1.app.schreibrechte', 'D4.demo.globaleDemo', 'D4.demo.werksReset', 'D4.papierkorb.endgueltig', 'D4.smart.woerterbuch', 'D5.aufbewahrung.s2Purge', 'D5.diagnose.clientFehlerMelden', 'D5.diagnose.meldungenOhneEmpfaengerZurueckziehen', 'D5.dispo.wiedervorlageZurMinute', 'D5.hygiene.aufbewahrungInventar', 'D5.kv.spiegelFehlerAlarm', 'D5.netz.motorTick', 'D5.notify.glockeZustellen', 'D5.push.aboFehltErinnern', 'D5.q1.kontoFehlt', 'D5.system.dateiWaisen', 'D5.system.sicherungTaeglich', 'D5.verlauf.archivKopieTaeglich', 'D5.verlauf.rueckweg', 'D5.zwilling.netzVorschlagRechnen', 'D5.zwillingRegler.katalogVerteilungSofort', 'fahrgemeinschaft.ablauf.start', 'fuhrpark.ablauf.start', 'kraftstoff.ablauf.system', 'material.ablauf.system', 'unterkunft.ablauf.demo']),
  ('material', array['D1.app.materialLager', 'D1.app.materialPlanen', 'D1.app.materialWoche', 'D1.befehle.materialAusgabe', 'D5.material.bestandNiedrig', 'D5.material.mieteEnde', 'D5.material.rueckgabeFaellig', 'material.ablauf.ausgabe', 'material.ablauf.baustellen_qr', 'material.ablauf.fehlschlag_automatisch', 'material.ablauf.katalog', 'material.ablauf.miete', 'material.ablauf.rueckgabe_nachsenden', 'material.ablauf.rueckgabe_pruefung', 'material.ablauf.system', 'material.ablauf.uebergabe_nachsorge', 'material.ablauf.verbrauch', 'material.ablauf.verlust']),
  ('projektmanager', array['D1.befehle.nachtragEinreichen', 'D2.anschlaege.aushangVeroeffentlichen', 'D2.anschlaege.erinnern', 'D4.phasec.akteWaehlen', 'D5.ketten.neuerAuftrag', 'D5.zustand.neuerAuftrag', 'D5.zwilling.machbarkeitPruefen', 'projekte.ablauf.akteWaehlen', 'projekte.ablauf.lvLoseFuehren', 'projekte.ablauf.lvVerbrauchAlarm', 'projekte.ablauf.nachtragAbrechnen', 'projekte.ablauf.nachtragBeantragen', 'projekte.ablauf.nachtragKreislauf', 'projekte.ablauf.projektAbschluss', 'projekte.ablauf.projektAnlegenMachbarkeit', 'projekte.ablauf.projektAufsetzen', 'projekte.ablauf.projektDoku', 'projekte.ablauf.projektLoeschen']),
  ('qm', array['D2.tagesbericht.erinnerungNachziehen', 'D4.audit.auditMappeVorbereiten', 'D4.audit.nkBewertungQm', 'D4.audit.nkWirksamkeitQm', 'D4.audit.qmNachfassen', 'D4.chat.faktFaden', 'D4.phasec.checklistePruefen', 'D4.phasec.kontrolle', 'D4.smart.radarAblage', 'D5.ketten.auditProbe', 'D5.q2.aushangRisiko', 'D5.zwilling.nkRelance', 'D5.zwillingRegler.stoerungMelden', 'kraftstoff.ablauf.nachfassen', 'projekte.ablauf.kontrolleErfassen', 'projekte.ablauf.qmFreigabe']),
  ('statistiker', array['D1.app.rechnungRegister', 'D4.statistik.befund', 'D4.statistik.datevEinstellungen', 'D4.statistik.eigeneKosten', 'D4.statistik.entscheidungVorschlag', 'D4.statistik.kostenZuordnung', 'D4.statistik.kostenmodell', 'D4.statistik.leistungszeitraum', 'D4.statistik.wirtschaftsAlarme', 'D4.statistik.zuordnungenZuruecksetzen', 'D5.diagnose.vorhersageFesthalten', 'D5.geld.lexofficeAbgleich', 'D5.messung.stundenAbgleich']),
  ('teamleiter', array['D1.abwesenheit.gespraechTermin', 'D1.app.baustellenAdressen', 'D1.app.lnEskalation', 'D1.dispoteam.anheften', 'D1.dispoteam.aufgabeGeben', 'D1.koordination.aufgabeEskalation', 'D1.koordination.aufgabePflegen', 'D1.koordination.aufgabeZuweisenUndPruefen', 'D1.koordination.berichtLesenUndBearbeiten', 'D1.koordination.organisationAkzeptieren', 'D1.koordination.zielSetzenUndPruefen', 'D2.tagesbericht.tagesberichtSchreiben', 'D4.audit.nkAbschlussTl', 'D4.chat.alleProfil', 'D4.mitteilungen.anAlle', 'D4.smart.bilanzWochenbild', 'D4.smart.relaisAntwort', 'D4.stammdaten.vorschauHorizont', 'D4.statistik.entscheidungUmsetzen', 'D4.todo.aufgabePruefen', 'D4.todo.aufgabeZuweisen', 'D4.todo.fristErinnerung', 'D4.verlauf.richtigstellen', 'D4.verwaltung.kundenStamm', 'D4.zeitbefund.blick', 'D5.erfahrung.lehreFesthalten', 'D5.ketten.auditProbe', 'D5.ketten.aufnahme', 'D5.ketten.baustellenende', 'D5.ketten.erneuerungNachweis', 'D5.komm.uebergabeOffen', 'D5.komm.vertretungGlocke', 'D5.komm.weitergabeEntscheiden', 'D5.plan.abgelehntOhneErsatz', 'D5.tagesbericht.autoErinnerung', 'D5.tagesbericht.vorbelegen', 'D5.zwilling.ketteWocheMahnen', 'D5.zwillingMa.kettenbruchErkennen']),
  ('unterkunft', array['D5.unterkunft.fristenGlocken', 'unterkunft.ablauf.belegung', 'unterkunft.ablauf.einstellungen', 'unterkunft.ablauf.entscheidung', 'unterkunft.ablauf.haus', 'unterkunft.ablauf.kautionSchluessel', 'unterkunft.ablauf.problemBuero', 'unterkunft.ablauf.vertragZahlung', 'unterkunft.ablauf.waechter', 'unterkunft.ablauf.wochenplanBedarf', 'unterkunft.ablauf.zuordnung']),
  ('verwaltung', array['D1.abwesenheit.auMahnung', 'D1.abwesenheit.entscheiden', 'D1.abwesenheit.urlaubAenderungEntscheiden', 'D1.app.abwesenheitTelefon', 'D1.app.antragEntscheidung', 'D1.app.mitarbeiterUmbenennen', 'D1.app.nachweisVerwaltung', 'D1.bestaetigung.umbenennen', 'D1.dispoteam.checkinPruefung', 'D1.dispoteam.schulung', 'D1.einsatzsteuerung.mitarbeiterUmbenannt', 'D2.dokumentation.erstellenSenden', 'D2.ln.korrekturGrundListe', 'D4.arbeitsunfall.verbandbuch', 'D4.chat.abteilungPostfach', 'D4.dateien.datencenterStatus', 'D4.datencenter.auffaelligkeitBehandeln', 'D4.datencenter.dokumentBearbeitung', 'D4.datencenter.dokumentSchicht', 'D4.datencenter.nachweisPaket', 'D4.datencenter.pflichtDeckung', 'D4.datencenter.vorschlaegeSuchen', 'D4.datencenter.vorschlagKlaeren', 'D4.datencenter.zeigerWiederOeffnen', 'D4.datencenter.zielZuordnen', 'D4.notifications.austrittGlocken', 'D4.pflichten.deckung', 'D4.stammdaten.austritt', 'D4.stammdaten.kontenPruefen', 'D4.stammdaten.neueinstellung', 'D4.stammdaten.parameter', 'D4.stammdaten.sperrregel', 'D4.verwaltung.austritt', 'D4.verwaltung.austrittDokumente', 'D4.verwaltung.dokumentAblauf', 'D4.verwaltung.dokumentRegister', 'D4.verwaltung.dokumentTypen', 'D4.verwaltung.funktionenZuordnen', 'D4.verwaltung.kosten', 'D4.verwaltung.medizinisch', 'D4.verwaltung.nachweisAblauf', 'D4.verwaltung.neueinstellung', 'D4.verwaltung.personalakteDokument', 'D4.verwaltung.psaAusgabe', 'D4.verwaltung.psaBestand', 'D4.verwaltung.schulung', 'D4.verwaltung.uebertragVerfall', 'D4.verwaltung.urlaubAntragWirkung', 'D4.verwaltung.urlaubKonto', 'D5.abwesenheit.auFehlt', 'D5.datencenter.anfrageErledigen', 'D5.dokumente.ablaufPruefen', 'D5.ketten.aufnahme', 'D5.mitarbeiter.fristenGlockenTakt', 'D5.notify.autoTaeglich', 'D5.psa.ausgabeUnterschrift', 'D5.verwaltung.anforderungErfuellt', 'D5.verwaltung.bgUnfallanzeigeFrist', 'D5.vorausblick.nachweisVorEinsatz', 'D5.zugaenge.austrittKontoDeaktivieren', 'D5.zustand.aufnahme', 'D5.zustand.nachweisAblauf', 'D5.zwilling.psaBestellung', 'fahrgemeinschaft.ablauf.austritt', 'fuhrpark.ablauf.austritt', 'material.ablauf.austritt', 'unterkunft.ablauf.austritt'])
-- ⟦/liste⟧
) as x(p, a)
on conflict do nothing;

create or replace function public.zwilling_ja_zustaendige_an()
returns boolean language sql stable security definer set search_path = '' as $f$
  select coalesce((select c.value ->> 'zwilling:ja_nur_zustaendige_1223' from public.app_config c where c.key = 'read_from'), '') = 'an';
$f$;
create or replace function public.zwilling_ja_lohn(p_ablauf text, p_schritt text, p_geste text)
returns boolean language sql stable security definer set search_path = '' as $f$
  select concat_ws(' ', p_ablauf, p_schritt, p_geste) ~* 'lohn|gehalt|vorschuss|pfaendung|(^|[^a-z])paie'
      or exists (select 1 from public.zwilling_ablauf_domaene d where d.ablauf_id = p_ablauf and d.domaene = 'lohn');
$f$;
-- die zuständigen Profile eines Ablaufs, ohne die drei, die immer dürfen
create or replace function public.zwilling_ja_profile(p_ablauf text, p_schritt text, p_geste text)
returns text[] language sql stable security definer set search_path = '' as $f$
  select case when public.zwilling_ja_lohn(p_ablauf, p_schritt, p_geste) then array['lohn']
    else coalesce((select array_agg(z.profil order by z.profil) from public.zwilling_ablauf_zustaendig z where z.ablauf_id = p_ablauf), '{}'::text[]) end;
$f$;
-- Darf dieses Konto entscheiden ? Unabhängig vom Schalter : so zählt die Leseprobe in der Produktion vor dem Einschalten.
create or replace function public.zwilling_ja_darf_fuer(p_uid uuid, p_ablauf text, p_schritt text, p_geste text)
returns boolean language plpgsql stable security definer set search_path = '' as $f$
declare
  meine text[] := public.zwilling_konto_profile(p_uid);
  wer text[];
  ersetzt text[] := '{}';
begin
  if meine && array['master', 'chefin'] then return true; end if;
  if public.zwilling_ja_lohn(p_ablauf, p_schritt, p_geste) then return 'lohn' = any (meine); end if;
  if 'einsatzleiter' = any (meine) then return true; end if;
  wer := public.zwilling_ja_profile(p_ablauf, p_schritt, p_geste);
  if wer && meine then return true; end if;
  if exists (select 1 from public.zwilling_vertretung v where v.profil = any (wer) and v.vertretung = any (meine)) then return true; end if;
  if cardinality(meine) > 0 and exists (select 1 from public.zwilling_profil_traeger t where t.konto = p_uid and t.profil = any (wer) and t.entfernt_am is null) then return true; end if;
  if to_regprocedure('public.zwilling_ersetzt_profile(uuid)') is not null then   -- 141000 : Profile ohne aktives Konto
    execute 'select public.zwilling_ersetzt_profile($1)' into ersetzt using p_uid;
  end if;
  return coalesce(wer && ersetzt, false);
end
$f$;
create or replace function public.zwilling_ja_satz(p_ablauf text, p_schritt text, p_geste text)
returns text language sql stable security definer set search_path = '' as $f$
  select 'Das entscheidet: ' || string_agg(w.name, ', ' order by w.o) || '.'
    from (select u.o, case u.p when 'master' then 'Administrator' when 'chefin' then 'Geschäftsführung' when 'teamleiter' then 'Teamleiter' when 'einsatzleiter' then 'Einsatzleitung'
        when 'statistiker' then 'Statistik und Kosten' when 'kraftstoff' then 'Kraftstoff' when 'fuhrpark' then 'Fuhrpark' when 'verwaltung' then 'Verwaltung' when 'lohn' then 'Lohnbuchhaltung'
        when 'material' then 'Materialwirtschaft' when 'lnb' then 'LN-Management' when 'projektmanager' then 'Projektmanager' when 'unterkunft' then 'Unterkunft'
        when 'fahrgemeinschaft' then 'Fahrgemeinschaft' when 'qm' then 'Qualitätsmanagement' else u.p end as name
      from (select p, min(o) o from unnest(public.zwilling_ja_profile(p_ablauf, p_schritt, p_geste)
              || case when public.zwilling_ja_lohn(p_ablauf, p_schritt, p_geste) then array['chefin'] else array['einsatzleiter', 'chefin'] end) with ordinality x(p, o)
             where p <> 'master' group by p) u) w;
$f$;
-- die Wache : nur für eine Person ; der Server selbst (Frist, Aufräumen) läuft durch
create or replace function public.zwilling_ja_garde(a public.zwilling_auftraege, p_nach text)
returns void language plpgsql stable security definer set search_path = '' as $f$
begin
  if auth.uid() is null or p_nach not in ('faellig', 'abgelehnt', 'einspruch', 'verworfen') or not public.zwilling_ja_zustaendige_an() then return; end if;
  -- das Dossier nimmt seinen eigenen, gerade angelegten Auftrag zurück (zwei Fenster) : keine Entscheidung
  if p_nach in ('verworfen', 'abgelehnt', 'einspruch') and a.schluessel like 'v2dossier:%' and a.erstellt_von = auth.uid() then return; end if;
  if not public.zwilling_ja_darf_fuer(auth.uid(), a.ablauf, a.schritt, a.geste) then
    raise exception '%', public.zwilling_ja_satz(a.ablauf, a.schritt, a.geste) using errcode = '42501';
  end if;
end
$f$;
-- was die Schirme lesen : darf ich, und sonst wer
create or replace function public.zwilling_ja_zeile(a public.zwilling_auftraege)
returns jsonb language sql stable security definer set search_path = '' as $f$
  select case when a.status in ('vorschlag', 'wartet_ja', 'einspruch_frist', 'fehler') and auth.uid() is not null and public.zwilling_ja_zustaendige_an()
    then jsonb_build_object('darf_entscheiden', public.zwilling_ja_darf_fuer(auth.uid(), a.ablauf, a.schritt, a.geste), 'entscheidet', public.zwilling_ja_satz(a.ablauf, a.schritt, a.geste))
    else '{}'::jsonb end;
$f$;
revoke all on function public.zwilling_ja_zustaendige_an(), public.zwilling_ja_lohn(text, text, text), public.zwilling_ja_profile(text, text, text), public.zwilling_ja_darf_fuer(uuid, text, text, text),
  public.zwilling_ja_satz(text, text, text), public.zwilling_ja_garde(public.zwilling_auftraege, text), public.zwilling_ja_zeile(public.zwilling_auftraege) from public, anon, authenticated;
grant execute on function public.zwilling_ja_darf_fuer(uuid, text, text, text) to service_role;

do $do$
declare r record; v_def text; v_n int;
begin
  for r in select * from (values
    ('vernetzung_auftrag_schritt(uuid,text[],text,text,jsonb)', $r$  if p_nach = 'faellig' and a.status = 'einspruch_frist' and a.einspruch_bis > now() then$r$, $r$  perform public.zwilling_ja_garde(a, p_nach);   -- 662000
  if p_nach = 'faellig' and a.status = 'einspruch_frist' and a.einspruch_bis > now() then$r$),
    ('vernetzung_auftrag_zeile(public.zwilling_auftraege)', $r$and a.entschieden_von = (select auth.uid()));$r$, $r$and a.entschieden_von = (select auth.uid())) || public.zwilling_ja_zeile(a) /* 662000 */;$r$),
    ('netz_pause_fragt_setzen()', $r$  perform public.planspiel_stopp_garde();   -- RECHTE-1223 : der Satz$r$, $r$  perform public.planspiel_tief_garde();   -- 662000 : nur der Administrator$r$),
    ('netz_pause_fragt_status()', $r$when v_max <= 1 then 'fragt_schon' end);$r$, $r$when v_max <= 1 then 'fragt_schon' end)
    || case when public.planspiel_rechte_an() and not public.planspiel_darf_fuer(auth.uid(), 'planspiel.tief') then jsonb_build_object('darf', false, 'entscheidet', 'Das entscheidet: Administrator.') else '{}'::jsonb end;   -- 662000$r$),
    ('v2_dossier_zeile(public.zwilling_entscheidungen)', $r$'rueckgaengig_am', a.rueckgaengig_am)$r$, $r$'rueckgaengig_am', a.rueckgaengig_am) || public.zwilling_ja_zeile(a) /* 662000 */$r$)
  ) as t(name, alt, neu) loop
    v_def := pg_get_functiondef(('public.' || r.name)::regprocedure);
    if position(r.neu in v_def) > 0 then continue; end if;   -- schon gesetzt
    v_n := (length(v_def) - length(replace(v_def, r.alt, ''))) / length(r.alt);
    if v_n <> 1 then raise exception '662000: % hat einen anderen Text als erwartet (% Stellen)', r.name, v_n; end if;
    execute replace(v_def, r.alt, r.neu);
  end loop;
end
$do$;
