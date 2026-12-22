-- ============================================================
--  VERNETZUNG V4 (17.12.2026, B5) — HÉRITAGE LE LONG D'UNE CHAÎNE. FICHIER GÉNÉRÉ par scripts/vernetzung/ketten-bauen.mjs (--check).
--  Clé : read_from['vernetzung:kette_1217'] = 'an' ET la maîtresse read_from['concept:vernetzung_1217'] = 'an'.
--  ① public.zwilling_ablauf_kette : les 705 Abläufe du catalogue unique, leur chaîne (88 chaînes, null pour un Ablauf seul) et
--     leur drapeau paie. public.zwilling_ablauf_stufe : la ligne propre d'un Ablauf (stufe 0–5, quelle 'eigen' ou 'kette').
--  ② public.vernetzung_kette_an() ; public.vernetzung_stufe redéfinie (corps de 20261217120200) : sous la clé, la ligne de
--     zwilling_ablauf_stufe passe avant la Netz-Steuerung de l'Ablauf, et l'héritage du déclencheur (p_ausgeloest_von)
--     s'applique ; clé AUS : ni ligne propre, ni héritage.
--  ③ public.zwilling_kette_stufe_setzen(p_kette, p_stufe, p_grund) : Geschäftsführung (42501), Grund 3–300 (22023), clé AUS
--     55000 ; pose la ligne « kette » de chaque membre HORS PAIE, sans toucher une ligne « eigen ». Verlauf (art 'autonomie',
--     ziel 'kette:…'). public.zwilling_ablauf_stufe_setzen(p_ablauf, p_stufe, p_grund) : la ligne « eigen » d'un Ablauf hors
--     paie (paie : 0A000, V11). public.zwilling_ablauf_stufen_lesen() : Büro.
--  Aucun DELETE. Inverse : supabase/rollback/20261217120300_vernetzung_kette_inverse.sql (les tables restent).
-- ============================================================

create table if not exists public.zwilling_ablauf_kette (
  ablauf_id text primary key,
  kette     text,
  paie      boolean not null default false
);
comment on table public.zwilling_ablauf_kette is 'VERNETZUNG V4 (17.12.2026) : chaque Ablauf du catalogue unique et sa chaîne (graphe weiter). Généré.';
alter table public.zwilling_ablauf_kette enable row level security;
revoke all on table public.zwilling_ablauf_kette from public, anon, authenticated;
insert into public.zwilling_ablauf_kette (ablauf_id, kette, paie) values
  ('D1.abwesenheit.auMahnung', 'kette:D1.abwesenheit.auMahnung', false),
  ('D1.abwesenheit.auNachreichen', 'kette:D1.abwesenheit.auMahnung', false),
  ('D1.abwesenheit.entscheiden', 'kette:D1.abwesenheit.entscheiden', false),
  ('D1.abwesenheit.gespraechBestaetigen', 'kette:D1.abwesenheit.entscheiden', false),
  ('D1.abwesenheit.gespraechTermin', 'kette:D1.abwesenheit.entscheiden', false),
  ('D1.abwesenheit.krankAusDurchfuehrung', 'kette:D1.abwesenheit.entscheiden', false),
  ('D1.abwesenheit.maAntragZurueckziehen', 'kette:D1.abwesenheit.entscheiden', false),
  ('D1.abwesenheit.maUrlaubAenderung', 'kette:D1.abwesenheit.entscheiden', false),
  ('D1.abwesenheit.urlaubAenderungEntscheiden', 'kette:D1.abwesenheit.entscheiden', false),
  ('D1.app.abwesenheitAbgleich', 'kette:D1.app.abwesenheitAbgleich', false),
  ('D1.app.abwesenheitTelefon', 'kette:D1.app.abwesenheitTelefon', false),
  ('D1.app.aenderungUebertragen', null, false),
  ('D1.app.antragEntscheidung', 'kette:D1.app.abwesenheitTelefon', false),
  ('D1.app.arbzgAusnahme', 'kette:D1.app.arbzgAusnahme', false),
  ('D1.app.assistentMeldung', null, false),
  ('D1.app.assistentPlan', 'kette:D1.app.assistentPlan', false),
  ('D1.app.baustelleLoeschen', 'kette:D1.app.baustelleLoeschen', false),
  ('D1.app.baustellenAdressen', 'kette:D1.app.baustellenAdressen', false),
  ('D1.app.bestaetigungRuecknahme', 'kette:D1.app.bestaetigungRuecknahme', false),
  ('D1.app.demoLadenModule', null, false),
  ('D1.app.einsatzplanungEntfernen', null, false),
  ('D1.app.erloesZuordnen', 'kette:D1.app.erloesZuordnen', false),
  ('D1.app.ersatzKette', 'kette:D1.app.ersatzKette', false),
  ('D1.app.ersterStart', 'kette:D1.app.arbzgAusnahme', false),
  ('D1.app.excelImport', 'kette:D1.app.arbzgAusnahme', false),
  ('D1.app.istZeitEntscheiden', null, false),
  ('D1.app.josanHandeln', null, false),
  ('D1.app.kastenAusstatten', null, false),
  ('D1.app.kastenDuplizieren', 'kette:D1.app.kastenDuplizieren', false),
  ('D1.app.kontingentFreigabe', 'kette:D1.app.arbzgAusnahme', false),
  ('D1.app.kostenmodell', null, false),
  ('D1.app.kraftstoffAuswertung', 'kette:D1.app.baustellenAdressen', false),
  ('D1.app.kraftstoffWoche', null, false),
  ('D1.app.krankmeldung', 'kette:D1.app.abwesenheitTelefon', false),
  ('D1.app.laufendeWoche', null, false),
  ('D1.app.lnDossier', null, false),
  ('D1.app.lnEskalation', 'kette:D1.app.lnEskalation', false),
  ('D1.app.lnKlassisch', 'kette:D1.app.lnEskalation', false),
  ('D1.app.maAntragSonstige', 'kette:D1.abwesenheit.entscheiden', false),
  ('D1.app.maDispoChat', 'kette:D1.app.maDispoChat', false),
  ('D1.app.maErsteinrichtung', 'kette:D1.app.maErsteinrichtung', false),
  ('D1.app.maFahrgemeinschaft', null, false),
  ('D1.app.maFahrzeug', null, false),
  ('D1.app.maKrank', 'kette:D1.abwesenheit.entscheiden', false),
  ('D1.app.maMaterialNichtErhalten', null, false),
  ('D1.app.maNachweise', 'kette:D1.app.maNachweise', false),
  ('D1.app.maProfilPflegen', 'kette:D1.app.maErsteinrichtung', false),
  ('D1.app.maSchichtAntwort', 'kette:D1.app.ersatzKette', false),
  ('D1.app.maUnterkunftProblem', null, false),
  ('D1.app.maUrlaub', 'kette:D1.abwesenheit.entscheiden', false),
  ('D1.app.maVerfuegbarkeit', 'kette:D1.app.arbzgAusnahme', false),
  ('D1.app.maZeitMeldung', 'kette:D1.app.maZeitMeldung', false),
  ('D1.app.manuelleRechnung', null, false),
  ('D1.app.materialLager', null, false),
  ('D1.app.materialPlanen', 'kette:D1.app.arbzgAusnahme', false),
  ('D1.app.materialWoche', null, false),
  ('D1.app.meinZugang', 'kette:D1.app.meinZugang', false),
  ('D1.app.mitAutoPlanen', 'kette:D1.app.arbzgAusnahme', false),
  ('D1.app.mitarbeiterUmbenennen', null, false),
  ('D1.app.nachweisVerwaltung', 'kette:D1.app.maNachweise', false),
  ('D1.app.optimierung', null, false),
  ('D1.app.passwortAendern', null, false),
  ('D1.app.personEntfernen', 'kette:D1.app.abwesenheitAbgleich', false),
  ('D1.app.planKonflikt', null, false),
  ('D1.app.planMitAssistent', null, false),
  ('D1.app.planVersand', 'kette:D1.app.bestaetigungRuecknahme', false),
  ('D1.app.rechnungManuell', 'kette:D1.app.lnEskalation', false),
  ('D1.app.rechnungRegister', 'kette:D1.app.erloesZuordnen', false),
  ('D1.app.schichtLoeschen', 'kette:D1.app.baustelleLoeschen', false),
  ('D1.app.schichtStornieren', 'kette:D1.app.schichtStornieren', false),
  ('D1.app.schichttausch', null, false),
  ('D1.app.schreibrechte', null, false),
  ('D1.app.tagDuplizieren', null, false),
  ('D1.app.unterkunftBedarf', null, false),
  ('D1.app.wocheAbrechnen', null, false),
  ('D1.app.wocheAnlegen', 'kette:D1.app.arbzgAusnahme', false),
  ('D1.app.wocheKopieren', 'kette:D1.app.assistentPlan', false),
  ('D1.app.wochenplanAufbauen', 'kette:D1.app.arbzgAusnahme', false),
  ('D1.app.zugangEntziehen', null, false),
  ('D1.app.zugangVergeben', 'kette:D1.app.meinZugang', false),
  ('D1.app.zwilling', null, false),
  ('D1.befehle.durchfuehrung', null, false),
  ('D1.befehle.fahrgemeinschaft', 'kette:D1.befehle.fahrgemeinschaft', false),
  ('D1.befehle.materialAusgabe', null, false),
  ('D1.befehle.nachtragEinreichen', 'kette:D1.befehle.nachtragEinreichen', false),
  ('D1.befehle.nachtragEntscheiden', 'kette:D1.befehle.nachtragEinreichen', false),
  ('D1.befehle.schichtAendern', 'kette:D1.app.assistentPlan', false),
  ('D1.befehle.tankAnfrage', 'kette:D1.befehle.fahrgemeinschaft', false),
  ('D1.bestaetigung.ablehnungKorrigieren', 'kette:D1.app.assistentPlan', false),
  ('D1.bestaetigung.abwesenheitKonflikt', 'kette:D1.app.assistentPlan', false),
  ('D1.bestaetigung.einsatzleitungNimmtAuf', 'kette:D1.app.assistentPlan', false),
  ('D1.bestaetigung.erinnern', 'kette:D1.app.assistentPlan', false),
  ('D1.bestaetigung.erinnerungMitteilungenAblegen', null, false),
  ('D1.bestaetigung.istzeitNachholen', null, true),
  ('D1.bestaetigung.maAntwortet', 'kette:D1.app.assistentPlan', false),
  ('D1.bestaetigung.planUmbau', null, false),
  ('D1.bestaetigung.umbenennen', null, false),
  ('D1.bestaetigung.wocheBestaetigen', 'kette:D1.app.assistentPlan', false),
  ('D1.bestaetigung.wocheZuruecknehmen', 'kette:D1.app.assistentPlan', false),
  ('D1.bestaetigung.wochenprojektionSetzen', null, false),
  ('D1.dispoteam.alleMitarbeiter', 'kette:D1.dispoteam.alleMitarbeiter', false),
  ('D1.dispoteam.anfragen', null, false),
  ('D1.dispoteam.anheften', null, false),
  ('D1.dispoteam.aufgabeErledigen', 'kette:D1.dispoteam.aufgabeErledigen', false),
  ('D1.dispoteam.aufgabeGeben', 'kette:D1.dispoteam.aufgabeErledigen', false),
  ('D1.dispoteam.chatOrdnen', null, false),
  ('D1.dispoteam.checkinKorrektur', 'kette:D1.dispoteam.checkinKorrektur', false),
  ('D1.dispoteam.checkinPruefung', 'kette:D1.dispoteam.checkinKorrektur', false),
  ('D1.dispoteam.direktnachricht', 'kette:D1.dispoteam.direktnachricht', false),
  ('D1.dispoteam.direktnachrichtEmpfangen', 'kette:D1.dispoteam.direktnachricht', false),
  ('D1.dispoteam.erinnerung', 'kette:D1.dispoteam.direktnachricht', false),
  ('D1.dispoteam.ganzesTeam', null, false),
  ('D1.dispoteam.mitarbeiterFaden', 'kette:D1.app.maDispoChat', false),
  ('D1.dispoteam.namenVerwalten', 'kette:D1.dispoteam.namenVerwalten', false),
  ('D1.dispoteam.profil', 'kette:D1.dispoteam.namenVerwalten', false),
  ('D1.dispoteam.schulung', null, false),
  ('D1.dispoteam.showroomUebernahme', null, false),
  ('D1.dispoteam.teamGruppe', null, false),
  ('D1.dispoteam.umfrage', null, false),
  ('D1.durchfuehrung.fahrerAusfallKaskade', null, false),
  ('D1.durchfuehrung.feststellen', 'kette:D1.app.assistentPlan', false),
  ('D1.durchfuehrung.praesenzKontrolle', 'kette:D1.app.assistentPlan', false),
  ('D1.durchfuehrung.sakraMeldung', 'kette:D1.app.assistentPlan', false),
  ('D1.einsatzsteuerung.entfernungsMatrix', null, false),
  ('D1.einsatzsteuerung.mitarbeiterUmbenannt', null, false),
  ('D1.einsatzsteuerung.planPerWhatsapp', 'kette:D1.app.assistentPlan', false),
  ('D1.einsatzsteuerung.planungsregelnEinstellen', null, false),
  ('D1.einsatzsteuerung.schichtDetailPflegen', 'kette:D1.app.assistentPlan', false),
  ('D1.einsatzsteuerung.steuerfall', null, false),
  ('D1.einsatzsteuerung.wochePlanenUndSenden', 'kette:D1.app.assistentPlan', false),
  ('D1.koordination.aufgabeEskalation', 'kette:D1.koordination.aufgabeEskalation', false),
  ('D1.koordination.aufgabePflegen', null, false),
  ('D1.koordination.aufgabeZuweisenUndPruefen', 'kette:D1.koordination.aufgabeEskalation', false),
  ('D1.koordination.befundWiederkehr', 'kette:D1.koordination.aufgabeEskalation', false),
  ('D1.koordination.berichtGfVerwalten', 'kette:D1.koordination.aufgabeEskalation', false),
  ('D1.koordination.berichtHochmelden', 'kette:D1.koordination.aufgabeEskalation', false),
  ('D1.koordination.berichtLesenUndBearbeiten', 'kette:D1.koordination.aufgabeEskalation', false),
  ('D1.koordination.entscheidungKorrigieren', 'kette:D1.koordination.aufgabeEskalation', false),
  ('D1.koordination.entscheidungsfeld', 'kette:D1.koordination.aufgabeEskalation', false),
  ('D1.koordination.gfSteuerung', null, false),
  ('D1.koordination.leserBreiteMerken', null, false),
  ('D1.koordination.organisationAkzeptieren', 'kette:D1.koordination.aufgabeEskalation', false),
  ('D1.koordination.organisationVorschlagen', 'kette:D1.koordination.aufgabeEskalation', false),
  ('D1.koordination.zielRueckmelden', 'kette:D1.koordination.zielRueckmelden', false),
  ('D1.koordination.zielSetzenUndPruefen', 'kette:D1.koordination.zielRueckmelden', false),
  ('D1.ma-einreichen.antragEinreichen', 'kette:D1.abwesenheit.entscheiden', false),
  ('D1.ma-profil.fahrgemeinschaft', null, false),
  ('D1.ma-profil.fahrzeug', null, false),
  ('D1.ma-profil.meineDaten', null, false),
  ('D1.ma-profil.nachweise', null, false),
  ('D1.ma-profil.unterkunft', null, false),
  ('D1.ma.istZeit', null, false),
  ('D1.ma.leistungsnachweis', 'kette:D1.app.lnEskalation', false),
  ('D1.ma.psaAusgabe', null, false),
  ('D1.ma.schichtTag', null, false),
  ('D1.ma.wocheBestaetigen', 'kette:D1.app.bestaetigungRuecknahme', false),
  ('D1.maB3.materialUebergabe', null, false),
  ('D1.maB3.tankAnfrage', null, false),
  ('D1.maB3.tankBeleg', null, false),
  ('D1.maB3.tankNotfall', null, false),
  ('D1.maDesign2.kannNicht', 'kette:D1.app.arbzgAusnahme', false),
  ('D1.maDesign2.planAntworten', 'kette:D1.app.arbzgAusnahme', false),
  ('D1.maDesign2.zeitMeldung', 'kette:D1.app.maZeitMeldung', false),
  ('D1.maHeute.autopilotEinspruch', null, false),
  ('D1.maHeute.fahrgemeinschaft', null, false),
  ('D1.maHeute.schichtDurchfuehren', 'kette:D1.maHeute.schichtDurchfuehren', false),
  ('D1.maHeute.terrainEskalation', null, false),
  ('D1.maTeamB1.dispoFaden', 'kette:D1.app.maDispoChat', false),
  ('D1.maTeamB1.fuerDich', null, false),
  ('D1.maTeamB1.pushProbeSenden', null, false),
  ('D1.maTeamB1.teamChat', null, false),
  ('D1.maTeamB2.gruppe', null, false),
  ('D1.maTeamB2.sakraKanal', null, false),
  ('D1.maTeamB2.schwarzesBrett', null, false),
  ('D1.projekte.planLvGlockeSenden', null, false),
  ('D1.stammdaten.wochenkontingentSetzen', null, false),
  ('D2.anschlaege.aushangVeroeffentlichen', 'kette:D2.anschlaege.aushangVeroeffentlichen', false),
  ('D2.anschlaege.erinnern', 'kette:D2.anschlaege.aushangVeroeffentlichen', false),
  ('D2.anschlaege.lesebestaetigung', 'kette:D2.anschlaege.aushangVeroeffentlichen', false),
  ('D2.bautagebuch.eintrag', 'kette:D2.bautagebuch.eintrag', false),
  ('D2.bautagebuch.freigabe', 'kette:D2.bautagebuch.eintrag', false),
  ('D2.dokumentation.erstellenSenden', 'kette:D2.bautagebuch.eintrag', false),
  ('D2.dokumentation.monatArchiv', null, true),
  ('D2.dokumentation.schwellen', null, false),
  ('D2.ln.anfordern', 'kette:D2.ln.anfordern', false),
  ('D2.ln.dossierPhase', null, false),
  ('D2.ln.einreichung', 'kette:D2.ln.anfordern', false),
  ('D2.ln.erloes', null, false),
  ('D2.ln.kanal', null, false),
  ('D2.ln.klaerung', 'kette:D2.ln.anfordern', false),
  ('D2.ln.korrekturGrundListe', null, false),
  ('D2.ln.mahnen', 'kette:D2.ln.anfordern', false),
  ('D2.ln.nachtragAbrechnen', 'kette:D2.ln.nachtragAbrechnen', false),
  ('D2.ln.postfachWoche', null, false),
  ('D2.ln.pruefung', 'kette:D2.ln.anfordern', false),
  ('D2.ln.rechnung', 'kette:D2.ln.anfordern', false),
  ('D2.ln.rechnungBestaetigen', 'kette:D2.ln.anfordern', false),
  ('D2.ln.selbstHochladen', 'kette:D2.ln.anfordern', false),
  ('D2.ln.tankbeleg', null, false),
  ('D2.ln.unterschrift', 'kette:D2.ln.anfordern', false),
  ('D2.ln.zahlungseingang', 'kette:D2.ln.anfordern', false),
  ('D2.ln.zeitraum', 'kette:D2.ln.anfordern', false),
  ('D2.notation.barem', null, false),
  ('D2.notation.durchfuehrungMalus', 'kette:D2.notation.durchfuehrungMalus', false),
  ('D2.notation.objektivePunkte', null, false),
  ('D2.notation.puenktlichkeitVorschlag', 'kette:D2.notation.durchfuehrungMalus', false),
  ('D2.notation.schuldfrage', 'kette:D2.notation.schuldfrage', false),
  ('D2.notation.stellungnahmeAnfordern', 'kette:D2.notation.schuldfrage', false),
  ('D2.notation.stellungnahmeBeantworten', 'kette:D2.notation.schuldfrage', false),
  ('D2.notation.vorschlagEntscheiden', 'kette:D2.notation.durchfuehrungMalus', false),
  ('D2.projektierung.besetzung', 'kette:D2.projektierung.besetzung', false),
  ('D2.projektierung.dossierAblegen', null, false),
  ('D2.projektierung.erinnerungen', 'kette:D2.projektierung.erinnerungen', false),
  ('D2.projektierung.pflege', null, false),
  ('D2.projektierung.planErneuern', 'kette:D2.projektierung.erinnerungen', false),
  ('D2.projektierung.planLesen', 'kette:D2.projektierung.erinnerungen', false),
  ('D2.projektierung.pruefung', 'kette:D2.projektierung.erinnerungen', false),
  ('D2.projektierung.schichtAusPlan', 'kette:D2.projektierung.besetzung', false),
  ('D2.projektierung.tafelAufgaben', 'kette:D2.projektierung.erinnerungen', false),
  ('D2.projektierung.wochenplan', 'kette:D2.projektierung.erinnerungen', false),
  ('D2.tagesbericht.ablaufEinrichten', 'kette:D2.tagesbericht.ablaufEinrichten', false),
  ('D2.tagesbericht.ablaufFuehren', 'kette:D2.tagesbericht.ablaufEinrichten', false),
  ('D2.tagesbericht.ablaufSchritt', 'kette:D2.tagesbericht.ablaufEinrichten', false),
  ('D2.tagesbericht.auftragAbteilung', 'kette:D2.tagesbericht.auftragAbteilung', false),
  ('D2.tagesbericht.auftragAnnehmen', 'kette:D2.tagesbericht.auftragAbteilung', false),
  ('D2.tagesbericht.auftragGeben', 'kette:D2.tagesbericht.auftragAbteilung', false),
  ('D2.tagesbericht.datenschutzSelbst', null, false),
  ('D2.tagesbericht.dialogAntworten', 'kette:D2.tagesbericht.dialogAntworten', false),
  ('D2.tagesbericht.dialogGF', 'kette:D2.tagesbericht.dialogAntworten', false),
  ('D2.tagesbericht.erinnerungNachziehen', 'kette:D2.tagesbericht.dialogAntworten', false),
  ('D2.tagesbericht.fristErledigen', 'kette:D2.tagesbericht.fristErledigen', false),
  ('D2.tagesbericht.fristenPflegen', 'kette:D2.tagesbericht.fristErledigen', false),
  ('D2.tagesbericht.hinweisBestaetigen', 'kette:D2.tagesbericht.hinweisBestaetigen', false),
  ('D2.tagesbericht.hinweisPflegen', 'kette:D2.tagesbericht.hinweisBestaetigen', false),
  ('D2.tagesbericht.netzEskalationEinstellen', 'kette:D2.tagesbericht.ablaufEinrichten', false),
  ('D2.tagesbericht.netzLernen', 'kette:D2.tagesbericht.ablaufEinrichten', false),
  ('D2.tagesbericht.netzPauseFragt', 'kette:D2.tagesbericht.ablaufEinrichten', false),
  ('D2.tagesbericht.netzSchrittErledigen', 'kette:D2.tagesbericht.ablaufEinrichten', false),
  ('D2.tagesbericht.netzSteuern', 'kette:D2.tagesbericht.ablaufEinrichten', false),
  ('D2.tagesbericht.netzStufenEinstellen', 'kette:D2.tagesbericht.ablaufEinrichten', false),
  ('D2.tagesbericht.netzVorschlagEntscheiden', 'kette:D2.tagesbericht.ablaufEinrichten', false),
  ('D2.tagesbericht.signalWegEinstellen', 'kette:D2.tagesbericht.ablaufEinrichten', false),
  ('D2.tagesbericht.stammPflegen', null, false),
  ('D2.tagesbericht.tagesberichtSchreiben', 'kette:D2.tagesbericht.dialogAntworten', false),
  ('D2.tagesbericht.uebergabe', 'kette:D2.tagesbericht.uebergabe', false),
  ('D2.tagesbericht.uebergabeAbwesenheit', 'kette:D2.tagesbericht.uebergabeAbwesenheit', false),
  ('D2.tagesbericht.uebergabeUebernehmen', 'kette:D2.tagesbericht.uebergabeAbwesenheit', false),
  ('D2.tagesbericht.verteilungAlt', null, false),
  ('D2.tagesbericht.vertretungAbsagen', 'kette:D2.tagesbericht.uebergabe', false),
  ('D2.tagesbericht.vertretungRangPflegen', null, false),
  ('D2.tagesbericht.vertretungRegeln', 'kette:D2.tagesbericht.uebergabe', false),
  ('D2.tagesbericht.weitergabe', null, false),
  ('D2.tagesbericht.zielStandMelden', 'kette:D2.tagesbericht.zielStandMelden', false),
  ('D2.tagesbericht.zieleFuehren', 'kette:D2.tagesbericht.zielStandMelden', false),
  ('D2.tagesbericht.zielgespraech', 'kette:D2.tagesbericht.zielStandMelden', false),
  ('D2.tagesbericht.zielgespraechPerson', 'kette:D2.tagesbericht.zielStandMelden', false),
  ('D4.anforderungen.anforderungStellen', 'kette:D4.anforderungen.anforderungStellen', false),
  ('D4.anforderungen.fuerDichBeantworten', 'kette:D4.anforderungen.anforderungStellen', false),
  ('D4.antraege.antragKorrigieren', 'kette:D2.ln.anfordern', false),
  ('D4.antraege.checkin', 'kette:D4.antraege.checkin', false),
  ('D4.antraege.checkinKorrigieren', 'kette:D4.antraege.checkin', false),
  ('D4.antraege.entfallenKaskade', 'kette:D1.app.schichtStornieren', false),
  ('D4.antraege.tauschBeantragen', 'kette:D2.ln.anfordern', false),
  ('D4.antraege.tauschEntscheiden', 'kette:D2.ln.anfordern', false),
  ('D4.antraege.tauschKollegeZusage', 'kette:D2.ln.anfordern', false),
  ('D4.antraege.vorschussStellen', 'kette:D4.antraege.vorschussStellen', false),
  ('D4.arbeitsunfall.melden', 'kette:D1.abwesenheit.entscheiden', false),
  ('D4.arbeitsunfall.verbandbuch', 'kette:D1.abwesenheit.entscheiden', false),
  ('D4.assistent.auftragMitJa', 'kette:D4.assistent.auftragMitJa', false),
  ('D4.assistent.auftragsliste', null, false),
  ('D4.assistent.dauerauftragGeraet', 'kette:D4.assistent.auftragMitJa', false),
  ('D4.assistent.geste', null, false),
  ('D4.assistent.lernen', null, false),
  ('D4.assistent.relais', null, false),
  ('D4.assistent.szenario', 'kette:D4.assistent.auftragMitJa', false),
  ('D4.audit.auditMappeVorbereiten', 'kette:D4.audit.auditMappeVorbereiten', false),
  ('D4.audit.nkAbschlussTl', 'kette:D4.audit.auditMappeVorbereiten', false),
  ('D4.audit.nkBewertungQm', 'kette:D4.audit.auditMappeVorbereiten', false),
  ('D4.audit.nkErklaerungMa', 'kette:D4.audit.auditMappeVorbereiten', false),
  ('D4.audit.nkMassnahmeEinsatz', 'kette:D4.audit.auditMappeVorbereiten', false),
  ('D4.audit.nkMeldungMitarbeiter', null, false),
  ('D4.audit.nkWirksamkeitQm', 'kette:D4.audit.auditMappeVorbereiten', false),
  ('D4.audit.qmNachfassen', null, false),
  ('D4.chat.abteilungPostfach', 'kette:D4.chat.abteilungPostfach', false),
  ('D4.chat.alleKanal', 'kette:D1.dispoteam.alleMitarbeiter', false),
  ('D4.chat.alleModeration', 'kette:D1.dispoteam.alleMitarbeiter', false),
  ('D4.chat.alleProfil', null, false),
  ('D4.chat.dispoAntwortet', 'kette:D4.chat.abteilungPostfach', false),
  ('D4.chat.faedenVerschieben', 'kette:D1.app.kastenDuplizieren', false),
  ('D4.chat.faktFaden', null, false),
  ('D4.chat.gruppeBestaetigung', 'kette:D4.chat.gruppeBestaetigung', false),
  ('D4.chat.gruppeUnterweisung', 'kette:D4.chat.gruppeBestaetigung', false),
  ('D4.chat.maEingang', 'kette:D1.abwesenheit.entscheiden', false),
  ('D4.chat.maImFaden', 'kette:D4.chat.abteilungPostfach', false),
  ('D4.chat.maKorrigiert', 'kette:D4.chat.abteilungPostfach', false),
  ('D4.chat.maSchreibt', 'kette:D4.chat.abteilungPostfach', false),
  ('D4.chat.maTeamHeute', 'kette:D1.maHeute.schichtDurchfuehren', false),
  ('D4.dateien.auFreigeben', 'kette:D4.dateien.auFreigeben', false),
  ('D4.dateien.baustelleArchiv', 'kette:D4.dateien.baustelleArchiv', false),
  ('D4.dateien.datencenterStatus', 'kette:D4.dateien.baustelleArchiv', false),
  ('D4.dateien.dokumentArchiv', 'kette:D4.dateien.dokumentArchiv', false),
  ('D4.dateien.dokumentAusgeben', 'kette:D4.dateien.dokumentArchiv', false),
  ('D4.dateien.dokumentKorrektur', 'kette:D4.dateien.dokumentArchiv', false),
  ('D4.dateien.dokumentSakra', 'kette:D4.dateien.dokumentArchiv', false),
  ('D4.dateien.fotoDossier', null, false),
  ('D4.dateien.lnDigitalManager', 'kette:D4.dateien.dokumentArchiv', false),
  ('D4.dateien.lnPostfachAblage', 'kette:D4.dateien.lnPostfachAblage', false),
  ('D4.dateien.lnRueckbau', 'kette:D4.dateien.lnPostfachAblage', false),
  ('D4.dateien.speicherFreigeben', 'kette:D4.dateien.auFreigeben', false),
  ('D4.dateien.tankbelegPostfach', null, false),
  ('D4.datencenter.auffaelligkeitBehandeln', null, false),
  ('D4.datencenter.dokumentBearbeitung', null, false),
  ('D4.datencenter.dokumentSchicht', null, false),
  ('D4.datencenter.nachweisPaket', null, false),
  ('D4.datencenter.pflichtDeckung', null, false),
  ('D4.datencenter.registerNachfuehrung', 'kette:D4.datencenter.registerNachfuehrung', false),
  ('D4.datencenter.vorschlaegeSuchen', 'kette:D4.datencenter.registerNachfuehrung', false),
  ('D4.datencenter.vorschlagKlaeren', 'kette:D4.datencenter.registerNachfuehrung', false),
  ('D4.datencenter.zeigerWiederOeffnen', 'kette:D4.datencenter.registerNachfuehrung', false),
  ('D4.datencenter.zielZuordnen', null, false),
  ('D4.demo.globaleDemo', null, false),
  ('D4.demo.werksReset', null, false),
  ('D4.mitteilungen.anAlle', null, false),
  ('D4.mitteilungen.fadenArchivieren', null, false),
  ('D4.mitteilungen.maNachrichtBeantworten', null, false),
  ('D4.notifications.austrittGlocken', null, false),
  ('D4.notifications.demoSeed', null, false),
  ('D4.notifications.glockeDispoBearbeiten', 'kette:D4.notifications.glockeDispoBearbeiten', false),
  ('D4.notifications.glockeMaQuittieren', null, false),
  ('D4.notifications.meldungAnDispo', 'kette:D4.notifications.glockeDispoBearbeiten', false),
  ('D4.notifications.pushEinrichten', null, false),
  ('D4.notifications.quittungKorrigieren', null, false),
  ('D4.notifications.schichtAvisEntscheiden', null, false),
  ('D4.notifications.sitzungZustellung', null, false),
  ('D4.papierkorb.endgueltig', 'kette:D4.papierkorb.endgueltig', false),
  ('D4.papierkorb.zurueckholen', 'kette:D4.papierkorb.endgueltig', false),
  ('D4.pflichten.deckung', null, false),
  ('D4.phasec.akteUndCheckliste', 'kette:D4.phasec.akteUndCheckliste', false),
  ('D4.phasec.akteWaehlen', 'kette:D4.phasec.akteUndCheckliste', false),
  ('D4.phasec.checklistePruefen', 'kette:D4.phasec.akteUndCheckliste', false),
  ('D4.phasec.dokumentArchiv', 'kette:D4.phasec.akteUndCheckliste', false),
  ('D4.phasec.dokumentVersand', 'kette:D4.phasec.akteUndCheckliste', false),
  ('D4.phasec.kontrolle', 'kette:D4.phasec.akteUndCheckliste', false),
  ('D4.phasec.lnBuero', 'kette:D4.phasec.akteUndCheckliste', false),
  ('D4.rechte.jeKonto', null, false),
  ('D4.rechte.rollenRechte', null, false),
  ('D4.rueckgaengig.archivRueckgaengig', null, false),
  ('D4.rueckgaengig.schichtAvis', null, false),
  ('D4.smart.bilanzWochenbild', null, false),
  ('D4.smart.dossierAbgleich', 'kette:D4.smart.dossierAbgleich', false),
  ('D4.smart.dossierFall', 'kette:D4.smart.dossierAbgleich', false),
  ('D4.smart.kiSchalter', null, false),
  ('D4.smart.radarAblage', 'kette:D4.audit.auditMappeVorbereiten', false),
  ('D4.smart.relaisAntwort', 'kette:D4.smart.relaisAntwort', false),
  ('D4.smart.relaisFrage', 'kette:D4.smart.relaisAntwort', false),
  ('D4.smart.woerterbuch', null, false),
  ('D4.stammdaten.arbzgRegelung', null, false),
  ('D4.stammdaten.austritt', null, false),
  ('D4.stammdaten.baustelleArchivieren', null, false),
  ('D4.stammdaten.baustellenAdressen', null, false),
  ('D4.stammdaten.funktionsKatalog', null, false),
  ('D4.stammdaten.kontenPflegen', 'kette:D4.stammdaten.kontenPflegen', false),
  ('D4.stammdaten.kontenPruefen', 'kette:D4.stammdaten.kontenPflegen', false),
  ('D4.stammdaten.neueinstellung', 'kette:D4.stammdaten.kontenPflegen', false),
  ('D4.stammdaten.parameter', null, false),
  ('D4.stammdaten.planungNachVertrag', null, false),
  ('D4.stammdaten.schreibrechte', null, false),
  ('D4.stammdaten.sperrregel', null, false),
  ('D4.stammdaten.vorschauHorizont', null, false),
  ('D4.statistik.befund', 'kette:D4.statistik.befund', false),
  ('D4.statistik.datevEinstellungen', null, false),
  ('D4.statistik.eigeneKosten', 'kette:D4.statistik.befund', false),
  ('D4.statistik.entscheidungUmsetzen', 'kette:D4.statistik.befund', false),
  ('D4.statistik.entscheidungVorschlag', 'kette:D4.statistik.befund', false),
  ('D4.statistik.kostenZuordnung', 'kette:D4.statistik.befund', false),
  ('D4.statistik.kostenmodell', null, false),
  ('D4.statistik.leistungszeitraum', 'kette:D4.statistik.befund', false),
  ('D4.statistik.wirtschaftsAlarme', 'kette:D4.statistik.befund', false),
  ('D4.statistik.zuordnungenZuruecksetzen', null, false),
  ('D4.todo.aufgabePruefen', 'kette:D4.todo.aufgabePruefen', false),
  ('D4.todo.aufgabeWiederoeffnen', 'kette:D4.todo.aufgabePruefen', false),
  ('D4.todo.aufgabeZuweisen', 'kette:D4.todo.aufgabePruefen', false),
  ('D4.todo.berichtAnDieLeitung', null, false),
  ('D4.todo.fristErinnerung', 'kette:D4.todo.aufgabePruefen', false),
  ('D4.todo.selbstAufgabe', null, false),
  ('D4.todo.vorschlagUebernehmen', null, false),
  ('D4.todo.zugewieseneAufgabeBearbeiten', 'kette:D4.todo.aufgabePruefen', false),
  ('D4.verlauf.richtigstellen', null, false),
  ('D4.verwaltung.austritt', null, false),
  ('D4.verwaltung.austrittDokumente', null, false),
  ('D4.verwaltung.dokumentAblauf', 'kette:D4.verwaltung.dokumentAblauf', false),
  ('D4.verwaltung.dokumentRegister', 'kette:D4.verwaltung.dokumentAblauf', false),
  ('D4.verwaltung.dokumentTypen', 'kette:D4.verwaltung.dokumentTypen', false),
  ('D4.verwaltung.einsatzFreigabe', 'kette:D1.abwesenheit.entscheiden', true),
  ('D4.verwaltung.funktionenZuordnen', null, false),
  ('D4.verwaltung.kosten', null, false),
  ('D4.verwaltung.kundenStamm', null, false),
  ('D4.verwaltung.medizinisch', 'kette:D4.verwaltung.dokumentAblauf', false),
  ('D4.verwaltung.nachweisAblauf', 'kette:D4.verwaltung.dokumentTypen', false),
  ('D4.verwaltung.neueinstellung', 'kette:D4.verwaltung.dokumentTypen', false),
  ('D4.verwaltung.personalakteDokument', 'kette:D4.verwaltung.dokumentAblauf', false),
  ('D4.verwaltung.psaAusgabe', 'kette:D4.verwaltung.psaAusgabe', false),
  ('D4.verwaltung.psaAusgabeUnterschrift', 'kette:D4.verwaltung.psaAusgabe', false),
  ('D4.verwaltung.psaBestand', 'kette:D4.verwaltung.psaAusgabe', false),
  ('D4.verwaltung.schulung', null, false),
  ('D4.verwaltung.sicherheitsrisiko', 'kette:D4.verwaltung.sicherheitsrisiko', false),
  ('D4.verwaltung.uebertragVerfall', 'kette:D4.verwaltung.uebertragVerfall', false),
  ('D4.verwaltung.urlaubAntragWirkung', 'kette:D1.abwesenheit.entscheiden', false),
  ('D4.verwaltung.urlaubKonto', 'kette:D4.verwaltung.uebertragVerfall', false),
  ('D4.zeitMeldung.folge', 'kette:D1.app.maZeitMeldung', false),
  ('D4.zeitMeldung.nachmelden', 'kette:D1.app.maZeitMeldung', false),
  ('D4.zeitMeldung.reklamieren', 'kette:D1.app.maZeitMeldung', false),
  ('D4.zeitbefund.abwesenheitZeitraum', 'kette:D4.zeitbefund.abwesenheitZeitraum', false),
  ('D4.zeitbefund.blick', 'kette:D4.zeitbefund.abwesenheitZeitraum', false),
  ('D4.zeitbefund.durchfuehrungBefund', 'kette:D4.zeitbefund.abwesenheitZeitraum', false),
  ('D4.zeitbefund.istErfassung', 'kette:D4.zeitbefund.abwesenheitZeitraum', false),
  ('D4.zeitbefund.istFreigabe', 'kette:D4.zeitbefund.abwesenheitZeitraum', true),
  ('D4.zeitbefund.korrektur', 'kette:D4.zeitbefund.abwesenheitZeitraum', false),
  ('D4.zeitbefund.lohnAbrechnung', 'kette:D4.zeitbefund.abwesenheitZeitraum', true),
  ('D4.zeitbefund.nachtrag', 'kette:D4.zeitbefund.abwesenheitZeitraum', false),
  ('D4.zeitbefund.namenUmhaengen', null, false),
  ('D4.zeitbefund.praesenzQualifizieren', 'kette:D4.zeitbefund.abwesenheitZeitraum', false),
  ('D4.zeitbefund.sakraMeldung', 'kette:D4.zeitbefund.abwesenheitZeitraum', false),
  ('D4.zeitbefund.stundenOhnePerson', null, true),
  ('D5.abwesenheit.auFehlt', 'kette:D5.abwesenheit.auFehlt', false),
  ('D5.antraege.tauschPruefen', null, false),
  ('D5.assistent.dauerauftragVorbereiten', 'kette:D4.assistent.auftragMitJa', false),
  ('D5.aufbewahrung.s2Purge', null, false),
  ('D5.autopilotPlanung.tauschImPlanEintragen', 'kette:D2.ln.anfordern', false),
  ('D5.band.bandHandeln', 'kette:D2.ln.anfordern', false),
  ('D5.bestaetigung.erinnerungUndRisiko', null, false),
  ('D5.bestaetigung.wochenplanBestaetigungErinnern', 'kette:D2.ln.anfordern', false),
  ('D5.bilanz.nachtragNoetig', null, false),
  ('D5.chat.problemGemeldet', null, false),
  ('D5.datencenter.anfrageErledigen', null, false),
  ('D5.diagnose.clientFehlerMelden', null, false),
  ('D5.diagnose.meldungenOhneEmpfaengerZurueckziehen', null, false),
  ('D5.diagnose.vorhersageFesthalten', null, false),
  ('D5.dispo.wiedervorlageZurMinute', 'kette:D5.dispo.wiedervorlageZurMinute', false),
  ('D5.dokumente.ablaufPruefen', 'kette:D2.ln.anfordern', false),
  ('D5.durchfuehrung.gesammeltFeststellen', null, false),
  ('D5.erfahrung.lehreFesthalten', null, false),
  ('D5.fahrgemeinschaft.neuZusammensetzen', null, false),
  ('D5.fuhrpark.adacFrist', 'kette:D2.ln.anfordern', false),
  ('D5.fuhrpark.fahrzeugVorschlagUebernehmen', null, false),
  ('D5.fuhrpark.fuehrerscheinFrist', 'kette:D2.ln.anfordern', false),
  ('D5.fuhrpark.panneLeitungErinnerung', 'kette:D2.ln.anfordern', false),
  ('D5.fuhrpark.tuevFrist', null, false),
  ('D5.fuhrpark.versicherungFrist', null, false),
  ('D5.geld.lexofficeAbgleich', 'kette:D5.geld.lexofficeAbgleich', false),
  ('D5.geld.lexofficeFreigabe', null, false),
  ('D5.geld.tankbelegZuordnungArchiv', null, false),
  ('D5.hygiene.aufbewahrungInventar', null, false),
  ('D5.ketten.auditProbe', null, false),
  ('D5.ketten.aufnahme', 'kette:D2.ln.anfordern', false),
  ('D5.ketten.baustellenende', null, false),
  ('D5.ketten.erneuerungFuehrerschein', 'kette:D2.ln.anfordern', false),
  ('D5.ketten.erneuerungMaterial', 'kette:D2.ln.anfordern', false),
  ('D5.ketten.erneuerungNachweis', 'kette:D2.ln.anfordern', false),
  ('D5.ketten.erneuerungTuev', 'kette:D2.ln.anfordern', false),
  ('D5.ketten.ersatzAbgelehnt', 'kette:D5.ketten.ersatzAbgelehnt', false),
  ('D5.ketten.ersatzSchichten', 'kette:D2.ln.anfordern', false),
  ('D5.ketten.ersatzVorbereiten', 'kette:D5.ketten.ersatzAbgelehnt', false),
  ('D5.ketten.neuerAuftrag', null, false),
  ('D5.komm.uebergabeOffen', null, false),
  ('D5.komm.vertretungGlocke', null, false),
  ('D5.komm.weitergabeEntscheiden', null, false),
  ('D5.koordination.anfrageAlsAufgabe', null, false),
  ('D5.kraftstoff.schaetzAlarm', 'kette:D2.ln.anfordern', false),
  ('D5.kraftstoff.schaetzWaechter', 'kette:D2.ln.anfordern', false),
  ('D5.kraftstoff.tankbelegLexoffice', 'kette:D5.geld.lexofficeAbgleich', false),
  ('D5.kv.spiegelFehlerAlarm', null, false),
  ('D5.leitstand.ausnahmeOption', null, false),
  ('D5.leitstand.engpassRegelschleife', null, false),
  ('D5.leitstand.vorwarnungMelden', null, false),
  ('D5.leitstand.wocheSichernUndLernen', 'kette:D5.leitstand.wocheSichernUndLernen', false),
  ('D5.ln.klaerungFrist', null, false),
  ('D5.ln.kwFehlt', null, false),
  ('D5.ln.lnMailVersand', 'kette:D2.ln.anfordern', false),
  ('D5.ln.ruecklaufSignal', 'kette:D2.ln.anfordern', false),
  ('D5.material.bestandNiedrig', 'kette:D2.ln.anfordern', false),
  ('D5.material.mieteEnde', 'kette:D2.ln.anfordern', false),
  ('D5.material.rueckgabeFaellig', 'kette:D2.ln.anfordern', false),
  ('D5.messung.stundenAbgleich', null, false),
  ('D5.mitarbeiter.fristenGlockenTakt', 'kette:D2.ln.anfordern', false),
  ('D5.netz.motorTick', 'kette:D2.ln.anfordern', false),
  ('D5.notation.faktVorschlag', 'kette:D2.notation.durchfuehrungMalus', false),
  ('D5.notation.stellungnahmeErinnern', null, false),
  ('D5.notify.autoTaeglich', null, false),
  ('D5.notify.glockeZustellen', 'kette:D5.dispo.wiedervorlageZurMinute', false),
  ('D5.plan.abgelehntOhneErsatz', null, false),
  ('D5.plan.planungsfallErinnerung', null, false),
  ('D5.plan.zuweisungBestaetigung', 'kette:D2.ln.anfordern', false),
  ('D5.psa.ausgabeUnterschrift', null, false),
  ('D5.push.aboFehltErinnern', null, false),
  ('D5.q1.kontoFehlt', null, false),
  ('D5.q2.abwesenheitErsatz', 'kette:D2.ln.anfordern', false),
  ('D5.q2.aushangRisiko', null, false),
  ('D5.qualitaet.stellungnahmeBewertung', null, false),
  ('D5.regler.stufe5Schwellen', null, false),
  ('D5.regler.szenarioUebernehmen', null, false),
  ('D5.system.dateiWaisen', null, false),
  ('D5.system.sicherungTaeglich', null, false),
  ('D5.tagesbericht.autoErinnerung', null, false),
  ('D5.tagesbericht.naturAlleBestaetigen', 'kette:D2.ln.anfordern', false),
  ('D5.tagesbericht.vorbelegen', null, false),
  ('D5.terrain.anforderungAbsender', 'kette:D5.terrain.anforderungAbsender', false),
  ('D5.terrain.anforderungFristErinnerung', 'kette:D5.terrain.anforderungAbsender', false),
  ('D5.terrain.anforderungSchliessen', 'kette:D5.terrain.anforderungAbsender', false),
  ('D5.unterkunft.fristenGlocken', 'kette:D2.ln.anfordern', false),
  ('D5.verhalten.abwesenheitErsatz', null, false),
  ('D5.verhalten.arbeitsunfallAnGf', null, false),
  ('D5.verlauf.archivKopieTaeglich', null, false),
  ('D5.verlauf.rueckweg', null, false),
  ('D5.verwaltung.anforderungErfuellt', null, false),
  ('D5.verwaltung.bgUnfallanzeigeFrist', null, false),
  ('D5.vorausblick.nachweisVorEinsatz', null, false),
  ('D5.zugaenge.austrittKontoDeaktivieren', null, false),
  ('D5.zustand.aufnahme', 'kette:D2.ln.anfordern', false),
  ('D5.zustand.ausfallSchichtOffen', 'kette:D2.ln.anfordern', false),
  ('D5.zustand.baustellenende', 'kette:D2.ln.anfordern', false),
  ('D5.zustand.lnAbgelehnt', 'kette:D2.ln.anfordern', false),
  ('D5.zustand.lnPlanUpload', 'kette:D2.ln.anfordern', false),
  ('D5.zustand.nachweisAblauf', 'kette:D2.ln.anfordern', false),
  ('D5.zustand.neuerAuftrag', 'kette:D2.ln.anfordern', false),
  ('D5.zustand.sinneFaktenMelden', 'kette:D2.ln.anfordern', false),
  ('D5.zwilling.fuehrerscheinD2', 'kette:D2.ln.anfordern', false),
  ('D5.zwilling.ketteWocheMahnen', 'kette:D5.leitstand.wocheSichernUndLernen', false),
  ('D5.zwilling.lnRuecklaufRechnung', 'kette:D2.ln.anfordern', false),
  ('D5.zwilling.machbarkeitPruefen', null, false),
  ('D5.zwilling.netzVorschlagRechnen', 'kette:D2.ln.anfordern', false),
  ('D5.zwilling.nkRelance', 'kette:D2.ln.anfordern', false),
  ('D5.zwilling.planSignaleServer', 'kette:D2.ln.anfordern', false),
  ('D5.zwilling.psaBestellung', 'kette:D2.ln.anfordern', false),
  ('D5.zwillingMa.kettenbruchErkennen', null, false),
  ('D5.zwillingRegler.ablaufKontrolle', null, false),
  ('D5.zwillingRegler.ausfallVertretungRegeln', null, false),
  ('D5.zwillingRegler.ereignisStartAnzeige', 'kette:D2.ln.anfordern', false),
  ('D5.zwillingRegler.fgSzenarioUebernehmen', null, false),
  ('D5.zwillingRegler.katalogVerteilungSofort', null, false),
  ('D5.zwillingRegler.monatsSollLernen', null, false),
  ('D5.zwillingRegler.planGesendetNachziehen', null, false),
  ('D5.zwillingRegler.prognoseFotoMerken', null, false),
  ('D5.zwillingRegler.schwellenLernen', null, false),
  ('D5.zwillingRegler.stoerungMelden', 'kette:D4.verwaltung.sicherheitsrisiko', false),
  ('D5.zwillingRegler.szenarioImPlanUebernehmen', null, false),
  ('D5.zwillingRegler.vertretungVorschlag', null, false),
  ('DL.abwesenheit.auNachreichen', 'kette:D5.abwesenheit.auFehlt', true),
  ('DL.dateien.lohnExportAblegen', 'kette:DL.dateien.lohnExportAblegen', true),
  ('DL.lohn.abrechnungAblegen', null, true),
  ('DL.lohn.abrechnungLoeschenGlocke', null, true),
  ('DL.lohn.abwesenheitHinweise', null, true),
  ('DL.lohn.ausgleichFolgemonat', 'kette:DL.lohn.ausgleichFolgemonat', true),
  ('DL.lohn.azkEinstellungenPflegen', null, true),
  ('DL.lohn.azkKorrektur', null, true),
  ('DL.lohn.azkMonatsentscheid', null, true),
  ('DL.lohn.baustelleLoeschenLohnmonatSperre', null, true),
  ('DL.lohn.bueroDatevExport', 'kette:DL.lohn.bueroDatevExport', true),
  ('DL.lohn.bueroKonditionSetzen', 'kette:DL.lohn.bueroKonditionSetzen', true),
  ('DL.lohn.bueroMonatSchliessen', 'kette:DL.lohn.bueroDatevExport', true),
  ('DL.lohn.bueroMonatUebernehmen', 'kette:DL.lohn.bueroMonatUebernehmen', true),
  ('DL.lohn.bueroPersonalPflegen', 'kette:DL.lohn.bueroKonditionSetzen', true),
  ('DL.lohn.bueroStundenErfassen', 'kette:DL.lohn.bueroMonatUebernehmen', true),
  ('DL.lohn.bueroStundenPruefen', null, true),
  ('DL.lohn.datevPnrPflegen', null, true),
  ('DL.lohn.einsatzbereichUmstellen', null, true),
  ('DL.lohn.einstellungSetzen', null, true),
  ('DL.lohn.feiertageListePflegen', null, true),
  ('DL.lohn.freigabe', 'kette:DL.dateien.lohnExportAblegen', true),
  ('DL.lohn.freigabeZuruecknehmen', null, true),
  ('DL.lohn.fuhrparkAbzugEntscheiden', 'kette:D4.antraege.vorschussStellen', true),
  ('DL.lohn.istzeitFehltHinweis', null, true),
  ('DL.lohn.klaerungFall', 'kette:DL.dateien.lohnExportAblegen', true),
  ('DL.lohn.klaerungRueckweg', null, true),
  ('DL.lohn.klaerungUeberfaellig', null, true),
  ('DL.lohn.konditionDatiertWirken', 'kette:DL.lohn.konditionDatiertWirken', true),
  ('DL.lohn.konditionSetzen', 'kette:DL.lohn.konditionDatiertWirken', true),
  ('DL.lohn.konditionenPflegen', null, true),
  ('DL.lohn.kraftstoffAbzugEntscheiden', 'kette:D4.antraege.vorschussStellen', true),
  ('DL.lohn.kraftstoffNachreichenGutschrift', null, true),
  ('DL.lohn.lohnExport', 'kette:DL.dateien.lohnExportAblegen', true),
  ('DL.lohn.lohnRechnen', null, true),
  ('DL.lohn.lohnmonatAbrechnen', 'kette:D4.antraege.vorschussStellen', true),
  ('DL.lohn.mindestGrundPflicht', null, true),
  ('DL.lohn.monatAbschluss', 'kette:DL.lohn.ausgleichFolgemonat', true),
  ('DL.lohn.monatsabschlussOeffnen', 'kette:DL.lohn.ausgleichFolgemonat', true),
  ('DL.lohn.monatsgrundlagenKorrigieren', null, true),
  ('DL.lohn.nachweisAusgeben', 'kette:DL.dateien.lohnExportAblegen', true),
  ('DL.lohn.pruefAnomalien', 'kette:D2.ln.anfordern', true),
  ('DL.lohn.rechnungsausgangImport', null, true),
  ('DL.lohn.sammelFreigabe', 'kette:DL.dateien.lohnExportAblegen', true),
  ('DL.lohn.sonderfaelleUmhaengen', null, true),
  ('DL.lohn.sonderfallAufheben', null, true),
  ('DL.lohn.sonderfallSetzen', null, true),
  ('DL.lohn.stundenAbrechnen', null, true),
  ('DL.lohn.uezUmwandeln', null, true),
  ('DL.lohn.urlaubKuerzungEntscheiden', null, true),
  ('DL.lohn.vertragVerlaufNachtragen', null, true),
  ('DL.lohn.vorschussAbziehen', 'kette:D4.antraege.vorschussStellen', true),
  ('DL.lohn.vorschussEntscheiden', 'kette:D4.antraege.vorschussStellen', true),
  ('DL.lohnmonat.schreibversuchGeschlossen', null, true),
  ('DL.lohnsaetze.stundensaetzeSpeichern', null, true),
  ('DL.lohnsaetze.tabellenAbgleichen', null, true),
  ('DL.netz.lohnSchrittZuteilen', null, true),
  ('DL.netz.monatsabschlussLohn', null, true),
  ('DL.netz.vorschuss', null, true),
  ('DL.statistik.lohnkostenAblegen', 'kette:DL.lohn.ausgleichFolgemonat', true),
  ('DL.statistik.lohnkostenBeimAbschluss', 'kette:DL.lohn.ausgleichFolgemonat', true),
  ('DL.statistik.lohnkostenJeBaustelle', null, true),
  ('DL.tagesbericht.lohnSignalZuteilen', null, true),
  ('DL.verwaltung.mitarbeiterUmbenennenLohnspur', null, true),
  ('DL.vorschau.monatAbschlussFrist', null, true),
  ('DL.zeitbefund.sakraMeldungFremd', 'kette:D4.zeitbefund.abwesenheitZeitraum', true),
  ('fahrgemeinschaft.ablauf.aktualitaet', 'kette:fahrgemeinschaft.ablauf.aktualitaet', false),
  ('fahrgemeinschaft.ablauf.austritt', 'kette:fahrgemeinschaft.ablauf.aktualitaet', false),
  ('fahrgemeinschaft.ablauf.autopilot', 'kette:fahrgemeinschaft.ablauf.aktualitaet', false),
  ('fahrgemeinschaft.ablauf.einstellungen', null, false),
  ('fahrgemeinschaft.ablauf.fahrerAusfall', 'kette:fahrgemeinschaft.ablauf.aktualitaet', false),
  ('fahrgemeinschaft.ablauf.fahrten', 'kette:fahrgemeinschaft.ablauf.aktualitaet', false),
  ('fahrgemeinschaft.ablauf.maAntwort', 'kette:fahrgemeinschaft.ablauf.aktualitaet', false),
  ('fahrgemeinschaft.ablauf.pflege', 'kette:fahrgemeinschaft.ablauf.aktualitaet', false),
  ('fahrgemeinschaft.ablauf.probleme', 'kette:fahrgemeinschaft.ablauf.aktualitaet', false),
  ('fahrgemeinschaft.ablauf.start', null, false),
  ('fahrgemeinschaft.ablauf.storno', 'kette:fahrgemeinschaft.ablauf.aktualitaet', false),
  ('fahrgemeinschaft.ablauf.vorschlag', 'kette:fahrgemeinschaft.ablauf.aktualitaet', false),
  ('fuhrpark.ablauf.anfrage', 'kette:fuhrpark.ablauf.anfrage', false),
  ('fuhrpark.ablauf.austritt', 'kette:fahrgemeinschaft.ablauf.aktualitaet', false),
  ('fuhrpark.ablauf.einstellungen', null, false),
  ('fuhrpark.ablauf.flotte', 'kette:fuhrpark.ablauf.anfrage', false),
  ('fuhrpark.ablauf.lesen', null, false),
  ('fuhrpark.ablauf.maFahrzeug', 'kette:fuhrpark.ablauf.anfrage', false),
  ('fuhrpark.ablauf.reparaturAbschluss', 'kette:fuhrpark.ablauf.anfrage', false),
  ('fuhrpark.ablauf.reparaturFreigabe', 'kette:fuhrpark.ablauf.anfrage', false),
  ('fuhrpark.ablauf.schaden', 'kette:fuhrpark.ablauf.anfrage', false),
  ('fuhrpark.ablauf.start', null, false),
  ('fuhrpark.ablauf.waechter', 'kette:fuhrpark.ablauf.anfrage', false),
  ('kraftstoff.ablauf.einstellungen', 'kette:D4.antraege.vorschussStellen', false),
  ('kraftstoff.ablauf.leitstandBelegverfolgung', 'kette:D4.antraege.vorschussStellen', false),
  ('kraftstoff.ablauf.leitstandEntscheidung', 'kette:D4.antraege.vorschussStellen', false),
  ('kraftstoff.ablauf.leitstandPruefung', 'kette:D4.antraege.vorschussStellen', false),
  ('kraftstoff.ablauf.lexoffice', 'kette:D4.antraege.vorschussStellen', false),
  ('kraftstoff.ablauf.lexofficeSchluessel', 'kette:D4.antraege.vorschussStellen', false),
  ('kraftstoff.ablauf.maAnfrage', 'kette:D4.antraege.vorschussStellen', false),
  ('kraftstoff.ablauf.maBeleg', 'kette:D4.antraege.vorschussStellen', false),
  ('kraftstoff.ablauf.nachfassen', 'kette:D4.antraege.vorschussStellen', false),
  ('kraftstoff.ablauf.papierkorb', 'kette:D4.antraege.vorschussStellen', false),
  ('kraftstoff.ablauf.postfachTankbeleg', 'kette:D4.antraege.vorschussStellen', false),
  ('kraftstoff.ablauf.rueckforderung', 'kette:D4.antraege.vorschussStellen', false),
  ('kraftstoff.ablauf.system', 'kette:D4.antraege.vorschussStellen', false),
  ('material.ablauf.ausgabe', 'kette:material.ablauf.ausgabe', false),
  ('material.ablauf.austritt', 'kette:material.ablauf.ausgabe', false),
  ('material.ablauf.baustellen_qr', 'kette:material.ablauf.ausgabe', false),
  ('material.ablauf.fehlschlag_automatisch', 'kette:material.ablauf.ausgabe', false),
  ('material.ablauf.katalog', 'kette:material.ablauf.ausgabe', false),
  ('material.ablauf.ma_rueckgabe', 'kette:material.ablauf.ausgabe', false),
  ('material.ablauf.ma_selbstbedienung', 'kette:material.ablauf.ausgabe', false),
  ('material.ablauf.ma_uebernahme', 'kette:material.ablauf.ausgabe', false),
  ('material.ablauf.miete', null, false),
  ('material.ablauf.rueckgabe_nachsenden', 'kette:material.ablauf.ausgabe', false),
  ('material.ablauf.rueckgabe_pruefung', 'kette:material.ablauf.ausgabe', false),
  ('material.ablauf.system', 'kette:material.ablauf.ausgabe', false),
  ('material.ablauf.uebergabe_nachsorge', 'kette:material.ablauf.ausgabe', false),
  ('material.ablauf.uebergabe_nachsorge.chefin', 'kette:material.ablauf.ausgabe', false),
  ('material.ablauf.verbrauch', null, false),
  ('material.ablauf.verlust', 'kette:material.ablauf.ausgabe', false),
  ('projekte.ablauf.akteAnlegen', 'kette:D4.audit.auditMappeVorbereiten', false),
  ('projekte.ablauf.akteWaehlen', 'kette:D4.audit.auditMappeVorbereiten', false),
  ('projekte.ablauf.checkliste', 'kette:D4.audit.auditMappeVorbereiten', false),
  ('projekte.ablauf.kontrolleErfassen', 'kette:D4.audit.auditMappeVorbereiten', false),
  ('projekte.ablauf.kontrolleVorbereiten', 'kette:D4.audit.auditMappeVorbereiten', false),
  ('projekte.ablauf.lnVersand', 'kette:D2.ln.nachtragAbrechnen', false),
  ('projekte.ablauf.lnVersandEinrichten', 'kette:D2.ln.nachtragAbrechnen', false),
  ('projekte.ablauf.lvLoseFuehren', 'kette:D2.ln.nachtragAbrechnen', false),
  ('projekte.ablauf.lvVerbrauchAlarm', 'kette:D2.ln.nachtragAbrechnen', false),
  ('projekte.ablauf.machbarkeitAnnehmen', 'kette:D2.ln.nachtragAbrechnen', false),
  ('projekte.ablauf.mehrleistungBestaetigen', 'kette:D2.ln.nachtragAbrechnen', false),
  ('projekte.ablauf.mehrleistungMelden', 'kette:D2.ln.nachtragAbrechnen', false),
  ('projekte.ablauf.mehrleistungTerrain', 'kette:D2.ln.nachtragAbrechnen', false),
  ('projekte.ablauf.nachtragAbrechnen', 'kette:D2.ln.nachtragAbrechnen', false),
  ('projekte.ablauf.nachtragBeantragen', 'kette:D2.ln.nachtragAbrechnen', false),
  ('projekte.ablauf.nachtragEntscheiden', 'kette:D2.ln.nachtragAbrechnen', false),
  ('projekte.ablauf.nachtragEntscheidungGF', 'kette:D2.ln.nachtragAbrechnen', false),
  ('projekte.ablauf.nachtragKreislauf', 'kette:D2.ln.nachtragAbrechnen', false),
  ('projekte.ablauf.nachtragNachweisTerrain', 'kette:D2.ln.nachtragAbrechnen', false),
  ('projekte.ablauf.projektAbschluss', null, false),
  ('projekte.ablauf.projektAnlegenMachbarkeit', 'kette:D2.ln.nachtragAbrechnen', false),
  ('projekte.ablauf.projektAufsetzen', 'kette:D2.ln.nachtragAbrechnen', false),
  ('projekte.ablauf.projektDoku', 'kette:projekte.ablauf.projektDoku', false),
  ('projekte.ablauf.projektDokuUnterschrift', 'kette:projekte.ablauf.projektDoku', false),
  ('projekte.ablauf.projektLoeschen', null, false),
  ('projekte.ablauf.projektModusSetzen', 'kette:D2.ln.nachtragAbrechnen', false),
  ('projekte.ablauf.qmFreigabe', 'kette:D4.audit.auditMappeVorbereiten', false),
  ('unterkunft.ablauf.austritt', 'kette:unterkunft.ablauf.austritt', false),
  ('unterkunft.ablauf.belegung', 'kette:unterkunft.ablauf.austritt', false),
  ('unterkunft.ablauf.demo', null, false),
  ('unterkunft.ablauf.einstellungen', null, false),
  ('unterkunft.ablauf.entscheidung', 'kette:unterkunft.ablauf.austritt', false),
  ('unterkunft.ablauf.haus', 'kette:unterkunft.ablauf.austritt', false),
  ('unterkunft.ablauf.kautionSchluessel', 'kette:unterkunft.ablauf.austritt', false),
  ('unterkunft.ablauf.problemBuero', 'kette:unterkunft.ablauf.austritt', false),
  ('unterkunft.ablauf.problemMa', 'kette:unterkunft.ablauf.austritt', false),
  ('unterkunft.ablauf.vertragZahlung', 'kette:unterkunft.ablauf.austritt', false),
  ('unterkunft.ablauf.waechter', 'kette:unterkunft.ablauf.austritt', false),
  ('unterkunft.ablauf.wochenplanBedarf', 'kette:unterkunft.ablauf.austritt', false),
  ('unterkunft.ablauf.zuordnung', 'kette:unterkunft.ablauf.austritt', false)
on conflict (ablauf_id) do update set kette = excluded.kette, paie = excluded.paie;

create table if not exists public.zwilling_ablauf_stufe (
  ablauf_id   text primary key references public.zwilling_ablauf_kette (ablauf_id),
  stufe       int not null check (stufe between 0 and 5),
  quelle      text not null check (quelle in ('eigen', 'kette')),
  gesetzt_von uuid,
  gesetzt_am  timestamptz not null default now(),
  grund       text
);
comment on table public.zwilling_ablauf_stufe is 'VERNETZUNG V4 (17.12.2026) : niveau propre (eigen) ou de chaîne (kette) d''un Ablauf. Nie löschen.';
alter table public.zwilling_ablauf_stufe enable row level security;
revoke all on table public.zwilling_ablauf_stufe from public, anon, authenticated;

create or replace function public.vernetzung_kette_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select (c.value ->> 'concept:vernetzung_1217') = 'an' from public.app_config c where c.key = 'read_from'), false)
     and coalesce((select (c.value ->> 'vernetzung:kette_1217') = 'an' from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.vernetzung_kette_an() from public, anon, authenticated;
grant execute on function public.vernetzung_kette_an() to service_role;

create or replace function public.zwilling_ablauf_stufen_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
begin
  if not public.vernetzung_kette_an() then raise exception 'Ketten-Regler ist aus' using errcode = '55000'; end if;
  ich := public.zwilling_regler_garde();
  return jsonb_build_object(
    'stufen', coalesce((select jsonb_object_agg(s.ablauf_id, jsonb_build_object('stufe', s.stufe, 'quelle', s.quelle)) from public.zwilling_ablauf_stufe s), '{}'::jsonb),
    'darf', coalesce(public.zwilling_regler_leitung(ich) = 'chefin', false));
end;
$$;
revoke all on function public.zwilling_ablauf_stufen_lesen() from public, anon;
grant execute on function public.zwilling_ablauf_stufen_lesen() to authenticated, service_role;

create or replace function public.zwilling_kette_stufe_setzen(p_kette text, p_stufe int, p_grund text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  g text := btrim(coalesce(p_grund, ''));
  v_vorher jsonb;
  v_n int;
  v_eigen int;
  v_paie int;
begin
  if not public.vernetzung_kette_an() then raise exception 'Ketten-Regler ist aus' using errcode = '55000'; end if;
  ich := public.zwilling_regler_garde();
  if public.zwilling_regler_leitung(ich) is distinct from 'chefin' then
    raise exception 'Nur die Geschäftsführung stellt eine Kette ein' using errcode = '42501';
  end if;
  if char_length(g) < 3 or char_length(g) > 300 then raise exception 'Grund fehlt (3 bis 300 Zeichen)' using errcode = '22023'; end if;
  if p_kette is null or not exists (select 1 from public.zwilling_ablauf_kette where kette = p_kette) then
    raise exception 'Unbekannte Kette' using errcode = '22023';
  end if;
  if p_stufe is null or p_stufe < 0 or p_stufe > 5 then raise exception 'Ungültige Stufe' using errcode = '22023'; end if;
  select coalesce(jsonb_object_agg(k.ablauf_id, s.stufe), '{}'::jsonb) into v_vorher
    from public.zwilling_ablauf_kette k left join public.zwilling_ablauf_stufe s on s.ablauf_id = k.ablauf_id
   where k.kette = p_kette and not k.paie and coalesce(s.quelle, 'kette') = 'kette';
  insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle, gesetzt_von, gesetzt_am, grund)
  select k.ablauf_id, p_stufe, 'kette', ich, now(), g from public.zwilling_ablauf_kette k
   where k.kette = p_kette and not k.paie
  on conflict (ablauf_id) do update set stufe = excluded.stufe, gesetzt_von = excluded.gesetzt_von, gesetzt_am = excluded.gesetzt_am, grund = excluded.grund
   where public.zwilling_ablauf_stufe.quelle = 'kette';
  get diagnostics v_n = row_count;
  select count(*) into v_eigen from public.zwilling_ablauf_kette k join public.zwilling_ablauf_stufe s on s.ablauf_id = k.ablauf_id
   where k.kette = p_kette and s.quelle = 'eigen';
  select count(*) into v_paie from public.zwilling_ablauf_kette k where k.kette = p_kette and k.paie;
  insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
  values ('autonomie', p_kette, v_vorher, jsonb_build_object('stufe', p_stufe), g, ich, 'chefin');
  return jsonb_build_object('kette', p_kette, 'stufe', p_stufe, 'gesetzt', v_n, 'eigen', v_eigen, 'lohn', v_paie);
end;
$$;
revoke all on function public.zwilling_kette_stufe_setzen(text, int, text) from public, anon;
grant execute on function public.zwilling_kette_stufe_setzen(text, int, text) to authenticated, service_role;

create or replace function public.zwilling_ablauf_stufe_setzen(p_ablauf text, p_stufe int, p_grund text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  g text := btrim(coalesce(p_grund, ''));
  k record;
  v_alt int;
begin
  if not public.vernetzung_kette_an() then raise exception 'Ketten-Regler ist aus' using errcode = '55000'; end if;
  ich := public.zwilling_regler_garde();
  if public.zwilling_regler_leitung(ich) is distinct from 'chefin' then
    raise exception 'Nur die Geschäftsführung stellt einen Ablauf ein' using errcode = '42501';
  end if;
  if char_length(g) < 3 or char_length(g) > 300 then raise exception 'Grund fehlt (3 bis 300 Zeichen)' using errcode = '22023'; end if;
  select * into k from public.zwilling_ablauf_kette where ablauf_id = p_ablauf;
  if not found then raise exception 'Unbekannter Ablauf' using errcode = '22023'; end if;
  if k.paie then raise exception 'Lohn bleibt beim Menschen' using errcode = '0A000'; end if;
  if p_stufe is null or p_stufe < 0 or p_stufe > 5 then raise exception 'Ungültige Stufe' using errcode = '22023'; end if;
  select stufe into v_alt from public.zwilling_ablauf_stufe where ablauf_id = p_ablauf;
  insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle, gesetzt_von, gesetzt_am, grund) values (p_ablauf, p_stufe, 'eigen', ich, now(), g)
  on conflict (ablauf_id) do update set stufe = excluded.stufe, quelle = 'eigen', gesetzt_von = excluded.gesetzt_von, gesetzt_am = excluded.gesetzt_am, grund = excluded.grund;
  insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
  values ('autonomie', 'ablauf:' || p_ablauf, jsonb_build_object('stufe', v_alt), jsonb_build_object('stufe', p_stufe, 'quelle', 'eigen'), g, ich, 'chefin');
  return jsonb_build_object('ablauf', p_ablauf, 'stufe', p_stufe, 'vorher', v_alt, 'quelle', 'eigen');
end;
$$;
revoke all on function public.zwilling_ablauf_stufe_setzen(text, int, text) from public, anon;
grant execute on function public.zwilling_ablauf_stufe_setzen(text, int, text) to authenticated, service_role;

-- ② le lecteur unique : corps de 20261217120200, la ligne propre et l'héritage sous la clé ----------------------------------
create or replace function public.vernetzung_stufe(p_ablauf text, p_schritt text default null, p_katalog_id text default null,
                                                   p_domaene text default null, p_ausgeloest_von text default null, p_tiefe int default 0)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_stufe int; v_quelle text; v_ohne boolean := false; v_deckel int; v_dq text;
  v_netz int; v_schutz text; v_erb jsonb;
begin
  -- 1 · le pas
  if p_schritt is not null then
    select s.stufe, s.schutz into v_netz, v_schutz from public.netz_motor_stufen s
     where s.art = 'schritt' and s.element = p_schritt and s.aktion = 'alle';
    if v_netz is not null then
      v_stufe := public.vernetzung_netz_zu_stufe(v_netz); v_ohne := v_netz = 3; v_quelle := 'schritt';
      v_deckel := case when v_schutz = 'paie' then public.vernetzung_schutz_wert('V3.netz.paie', 0) when v_schutz is not null then public.vernetzung_schutz_wert('V3.netz.schutz', 2) else 4 end; v_dq := 'schritt';
    end if;
  end if;
  -- 2 · la Katalogzeile
  if v_stufe is null and p_katalog_id is not null then
    select a.stufe into v_stufe from public.zwilling_autonomie a where a.katalog_id = p_katalog_id;
    if v_stufe is not null then v_quelle := 'katalogzeile'; end if;
  end if;
  -- 3 · l'Ablauf : sa ligne propre (V4, zwilling_ablauf_stufe, clé vernetzung:kette_1217), sinon sa Netz-Steuerung
  if v_stufe is null and p_ablauf is not null and public.vernetzung_kette_an() then
    select s.stufe into v_stufe from public.zwilling_ablauf_stufe s where s.ablauf_id = p_ablauf;
    if v_stufe is not null then v_quelle := 'ablauf'; end if;
  end if;
  if v_stufe is null and p_ablauf is not null then
    v_netz := null; v_schutz := null;
    select s.stufe, s.schutz into v_netz, v_schutz from public.netz_motor_stufen s
     where s.art = 'ablauf' and s.element = p_ablauf and s.aktion = 'alle';
    if v_netz is not null then
      v_stufe := public.vernetzung_netz_zu_stufe(v_netz); v_ohne := v_netz = 3; v_quelle := 'ablauf';
      if v_deckel is null then v_deckel := case when v_schutz = 'paie' then public.vernetzung_schutz_wert('V3.netz.paie', 0) when v_schutz is not null then public.vernetzung_schutz_wert('V3.netz.schutz', 2) else 4 end; v_dq := 'ablauf'; end if;
    end if;
  end if;
  -- 4 · la chaîne
  if v_stufe is null and p_ausgeloest_von is not null and p_tiefe < 10 and p_ausgeloest_von is distinct from p_ablauf and public.vernetzung_kette_an() then
    v_erb := public.vernetzung_stufe(p_ausgeloest_von, null, null, null, null, p_tiefe + 1);
    if (v_erb ->> 'quelle') not in ('domaene', 'standard') then
      v_stufe := (v_erb ->> 'stufe')::int; v_ohne := coalesce((v_erb ->> 'ohne_einspruch')::boolean, false); v_quelle := 'kette';
    end if;
  end if;
  -- 5 · le domaine (la paie n'en a pas)
  if v_stufe is null and p_domaene is not null and p_domaene <> 'lohn' then
    v_stufe := public.autopilot_stufe(p_domaene);
    if v_stufe is not null then v_quelle := 'domaene'; end if;
  end if;
  -- 6 · le défaut
  if v_stufe is null then
    v_stufe := coalesce((select case when k.art = 'aktion' then 2 else 1 end from public.zwilling_katalog k where k.id = p_katalog_id), 1);
    v_quelle := 'standard';
  end if;
  -- plafond
  if v_deckel is null and p_katalog_id is not null then
    v_deckel := public.zwilling_autonomie_grenze(p_katalog_id); if v_deckel is not null then v_dq := 'katalogzeile'; end if;
  end if;
  if v_deckel is null and p_domaene = 'lohn' then v_deckel := 0; v_dq := 'lohn'; end if;
  if v_deckel is null then v_deckel := 5; v_dq := 'keiner'; end if;
  return jsonb_build_object('stufe', v_stufe, 'quelle', v_quelle, 'deckel', v_deckel, 'deckel_quelle', v_dq,
    'wirksam', least(v_stufe, v_deckel), 'ohne_einspruch', v_ohne and least(v_stufe, v_deckel) >= 4);
end;
$$;
