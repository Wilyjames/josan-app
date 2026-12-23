-- =============================================================================
-- 20261223200000 · Z5-SERVER (23.12.2026, compte 4, ordre du Chef « Zwilling ») — LE SOCLE DES LECTURES D'ÉCRAN DU ZWILLING.
-- Clé read_from["zwilling:nach_planspiel_1223"] = "an" (AUS par défaut ; la clé des écrans, posée par Z0). ÉCRITE SEULEMENT : COORD2 seul pose.
--   ① zwilling_schirm_an()            la clé ;
--   ② zwilling_schirm_konto()         la porte des quatre écrans : clé AUS → 55000 ; pas un compte du bureau → 42501 (règle d'aujourd'hui) ;
--   ③ zwilling_schirm_weil(code)      pourquoi une partie manque : « kein_recht », « aus », « fehler » ; jamais un faux 0 ;
--   ④ tagesbericht_mein_zwilling_profil_schritte : 300 ms sur 320 de « Mein Zwilling » au grand volume (la classe de protection
--      jugée pour CHAQUE étape de CHAQUE chaîne, avant de savoir si l'étape est à moi). Clé AN : la même liste, dans le même ordre ;
--      AUS : le corps en vigueur (20261208034200, avec le filtre d'étape 1–8 ou 1–40 trouvé en base) + une ligne en tête ;
--   ⑤ trois index (ordres du jour, ordres de la semaine, faits de la semaine).
-- La liste de noms de jumeau_nr_filter_setzen reçoit nos deux fonctions qui filtrent le numéro d'étape. Aucune table, aucune RLS, aucun droit changé ; rien n'est écrit. RETOUR : supabase/rollback/20261223200000_zwilling_schirm_socle_inverse.sql
-- BANC : src/__tests__/zwilling-schirm-1223/zwilling-schirm-1223-pglite.test.js
-- =============================================================================

create or replace function public.zwilling_schirm_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'zwilling:nach_planspiel_1223' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.zwilling_schirm_an() from public, anon, authenticated;
grant execute on function public.zwilling_schirm_an() to service_role;

create or replace function public.zwilling_schirm_konto()
returns uuid language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid := auth.uid();
begin
  if ich is null or cardinality(public.zwilling_konto_profile(ich)) = 0 then
    raise exception 'Nur für das Büro' using errcode = '42501';
  end if;
  if not public.zwilling_schirm_an() then
    raise exception 'Die neuen Seiten des Zwillings sind ausgeschaltet' using errcode = '55000';
  end if;
  return ich;
end;
$$;
revoke all on function public.zwilling_schirm_konto() from public, anon, authenticated;
grant execute on function public.zwilling_schirm_konto() to service_role;

create or replace function public.zwilling_schirm_weil(p_teil text, p_code text)
returns jsonb language sql immutable security definer set search_path = '' as $$
  select jsonb_build_array(jsonb_build_object('teil', p_teil, 'code', p_code,
    'weil', case p_code when '42501' then 'kein_recht' when '55000' then 'aus' else 'fehler' end));
$$;
revoke all on function public.zwilling_schirm_weil(text, text) from public, anon, authenticated;
grant execute on function public.zwilling_schirm_weil(text, text) to service_role;

-- la paie d'un Ablauf : la règle du client (planspiel1215/host/plan1222/motor/_form.js, istLohnAblauf : marqué paie au catalogue, ou « lohn » dans le nom), jamais montrée par ces écrans ;
-- qui porte un Ablauf : l'id du code d'abord, sinon celui de jumeau_katalog_1216. UNE règle pour toutes nos lectures.
-- l'id d'un Ablauf tel que les tables du serveur l'écrivent : « D4.phasec.lnBuero » → « d4_phasec_ln_buero » ; plus de 40 caractères : motorId (src/lib/zwilling/motorId1217.js, FNV-1a)
create or replace function public.zwilling_schirm_ablauf_id(p_id text)
returns text language plpgsql immutable security definer set search_path = '' as $$
declare
  s text := regexp_replace(lower(regexp_replace(btrim(coalesce(p_id, '')), '([a-z0-9])([A-Z])', '\1_\2', 'g')), '[^a-z0-9]+', '_', 'g');
  h bigint := 2166136261;
begin
  if length(s) <= 40 then return s; end if;
  for i in 1 .. length(s) loop h := ((h # ascii(substr(s, i, 1))) * 16777619) & 4294967295; end loop;
  return regexp_replace(left(s, 31), '_+$', '') || '_' || lpad(to_hex(h), 8, '0');
end;
$$;
revoke all on function public.zwilling_schirm_ablauf_id(text) from public, anon, authenticated;
grant execute on function public.zwilling_schirm_ablauf_id(text) to service_role;
-- traeger : généré par scripts/zwilling-neu-1223/traeger-sql.mjs, ne pas écrire à la main
create or replace function public.zwilling_schirm_lohn(p_ablauf text)
returns boolean language sql immutable security definer set search_path = '' as $$
  select coalesce(p_ablauf, '') ~* '(^|[._])lohn' or coalesce(p_ablauf, '') = any (array[
    'D1.bestaetigung.istzeitNachholen',
    'D2.dokumentation.monatArchiv',
    'D4.verwaltung.einsatzFreigabe',
    'D4.zeitbefund.istFreigabe',
    'D4.zeitbefund.stundenOhnePerson',
    'DL.abwesenheit.auNachreichen',
    'DL.netz.monatsabschlussLohn',
    'DL.netz.vorschuss',
    'DL.verwaltung.mitarbeiterUmbenennenLohnspur',
    'DL.vorschau.monatAbschlussFrist',
    'DL.zeitbefund.sakraMeldungFremd',
    'd1_bestaetigung_istzeit_nachholen',
    'd2_dokumentation_monat_archiv',
    'd4_verwaltung_einsatz_freigabe',
    'd4_zeitbefund_ist_freigabe',
    'd4_zeitbefund_stunden_ohne_person',
    'dl_abwesenheit_au_nachreichen',
    'dl_netz_monatsabschluss_lohn',
    'dl_netz_vorschuss',
    'dl_verwaltung_mitarbeiter_umben_d4d18a12',
    'dl_vorschau_monat_abschluss_frist',
    'dl_zeitbefund_sakra_meldung_fremd']);
$$;
create or replace function public.zwilling_schirm_traeger(p_ablaeufe text[])
returns table (ablauf text, profile jsonb) language plpgsql stable security definer set search_path = '' as $$
begin
  return query with k as materialized (select '{
"D1.abwesenheit.auMahnung":["verwaltung"],
"D1.abwesenheit.entscheiden":["verwaltung"],
"D1.abwesenheit.gespraechTermin":["teamleiter"],
"D1.abwesenheit.krankAusDurchfuehrung":["einsatzleiter"],
"D1.abwesenheit.urlaubAenderungEntscheiden":["verwaltung"],
"D1.app.abwesenheitAbgleich":["einsatzleiter"],
"D1.app.abwesenheitTelefon":["verwaltung"],
"D1.app.aenderungUebertragen":["einsatzleiter"],
"D1.app.antragEntscheidung":["verwaltung"],
"D1.app.arbzgAusnahme":["chefin"],
"D1.app.assistentMeldung":["einsatzleiter"],
"D1.app.assistentPlan":["einsatzleiter"],
"D1.app.baustelleLoeschen":["einsatzleiter"],
"D1.app.baustellenAdressen":["teamleiter"],
"D1.app.bestaetigungRuecknahme":["einsatzleiter"],
"D1.app.demoLadenModule":["master"],
"D1.app.einsatzplanungEntfernen":["einsatzleiter"],
"D1.app.erloesZuordnen":["chefin"],
"D1.app.ersatzKette":["einsatzleiter"],
"D1.app.ersterStart":["einsatzleiter"],
"D1.app.excelImport":["einsatzleiter"],
"D1.app.istZeitEntscheiden":["einsatzleiter"],
"D1.app.josanHandeln":["einsatzleiter"],
"D1.app.kastenAusstatten":["einsatzleiter"],
"D1.app.kastenDuplizieren":["einsatzleiter"],
"D1.app.kontingentFreigabe":["einsatzleiter"],
"D1.app.kostenmodell":["chefin"],
"D1.app.kraftstoffAuswertung":["kraftstoff"],
"D1.app.kraftstoffWoche":["chefin"],
"D1.app.krankmeldung":["einsatzleiter"],
"D1.app.laufendeWoche":["einsatzleiter"],
"D1.app.lnDossier":["lnb"],
"D1.app.lnEskalation":["teamleiter"],
"D1.app.lnKlassisch":["lnb"],
"D1.app.manuelleRechnung":["chefin"],
"D1.app.materialLager":["material"],
"D1.app.materialPlanen":["material"],
"D1.app.materialWoche":["material"],
"D1.app.meinZugang":["einsatzleiter"],
"D1.app.mitAutoPlanen":["kraftstoff"],
"D1.app.mitarbeiterUmbenennen":["verwaltung"],
"D1.app.nachweisVerwaltung":["verwaltung"],
"D1.app.optimierung":["einsatzleiter"],
"D1.app.passwortAendern":["einsatzleiter"],
"D1.app.personEntfernen":["einsatzleiter"],
"D1.app.planKonflikt":["einsatzleiter"],
"D1.app.planMitAssistent":["einsatzleiter"],
"D1.app.planVersand":["einsatzleiter"],
"D1.app.rechnungManuell":["chefin"],
"D1.app.rechnungRegister":["statistiker"],
"D1.app.schichtLoeschen":["einsatzleiter"],
"D1.app.schichtStornieren":["einsatzleiter"],
"D1.app.schichttausch":["einsatzleiter"],
"D1.app.schreibrechte":["master"],
"D1.app.tagDuplizieren":["einsatzleiter"],
"D1.app.unterkunftBedarf":["einsatzleiter"],
"D1.app.wocheAbrechnen":["chefin"],
"D1.app.wocheAnlegen":["einsatzleiter"],
"D1.app.wocheKopieren":["einsatzleiter"],
"D1.app.wochenplanAufbauen":["einsatzleiter"],
"D1.app.zugangEntziehen":["chefin"],
"D1.app.zugangVergeben":["chefin"],
"D1.app.zwilling":["einsatzleiter"],
"D1.befehle.durchfuehrung":["einsatzleiter"],
"D1.befehle.fahrgemeinschaft":["fahrgemeinschaft"],
"D1.befehle.materialAusgabe":["material"],
"D1.befehle.nachtragEinreichen":["projektmanager"],
"D1.befehle.nachtragEntscheiden":["chefin"],
"D1.befehle.schichtAendern":["einsatzleiter"],
"D1.bestaetigung.ablehnungKorrigieren":["einsatzleiter"],
"D1.bestaetigung.abwesenheitKonflikt":["einsatzleiter"],
"D1.bestaetigung.einsatzleitungNimmtAuf":["einsatzleiter"],
"D1.bestaetigung.erinnern":["einsatzleiter"],
"D1.bestaetigung.erinnerungMitteilungenAblegen":["einsatzleiter"],
"D1.bestaetigung.planUmbau":["einsatzleiter"],
"D1.bestaetigung.umbenennen":["verwaltung"],
"D1.bestaetigung.wocheZuruecknehmen":["einsatzleiter"],
"D1.dispoteam.alleMitarbeiter":["einsatzleiter"],
"D1.dispoteam.anfragen":["einsatzleiter"],
"D1.dispoteam.anheften":["teamleiter"],
"D1.dispoteam.aufgabeErledigen":["einsatzleiter"],
"D1.dispoteam.aufgabeGeben":["teamleiter"],
"D1.dispoteam.chatOrdnen":["einsatzleiter"],
"D1.dispoteam.checkinKorrektur":["einsatzleiter"],
"D1.dispoteam.checkinPruefung":["verwaltung"],
"D1.dispoteam.direktnachricht":["einsatzleiter"],
"D1.dispoteam.direktnachrichtEmpfangen":["einsatzleiter"],
"D1.dispoteam.erinnerung":["einsatzleiter"],
"D1.dispoteam.ganzesTeam":["einsatzleiter"],
"D1.dispoteam.mitarbeiterFaden":["einsatzleiter"],
"D1.dispoteam.namenVerwalten":["chefin"],
"D1.dispoteam.profil":["einsatzleiter"],
"D1.dispoteam.schulung":["verwaltung"],
"D1.dispoteam.showroomUebernahme":["einsatzleiter"],
"D1.dispoteam.teamGruppe":["einsatzleiter"],
"D1.dispoteam.umfrage":["einsatzleiter"],
"D1.durchfuehrung.fahrerAusfallKaskade":["einsatzleiter"],
"D1.durchfuehrung.feststellen":["einsatzleiter"],
"D1.durchfuehrung.praesenzKontrolle":["einsatzleiter"],
"D1.einsatzsteuerung.entfernungsMatrix":["einsatzleiter"],
"D1.einsatzsteuerung.mitarbeiterUmbenannt":["verwaltung"],
"D1.einsatzsteuerung.planPerWhatsapp":["einsatzleiter"],
"D1.einsatzsteuerung.planungsregelnEinstellen":["einsatzleiter"],
"D1.einsatzsteuerung.schichtDetailPflegen":["einsatzleiter"],
"D1.einsatzsteuerung.steuerfall":["einsatzleiter"],
"D1.einsatzsteuerung.wochePlanenUndSenden":["einsatzleiter"],
"D1.koordination.aufgabeEskalation":["teamleiter"],
"D1.koordination.aufgabePflegen":["teamleiter"],
"D1.koordination.aufgabeZuweisenUndPruefen":["teamleiter"],
"D1.koordination.befundWiederkehr":["chefin"],
"D1.koordination.berichtGfVerwalten":["chefin"],
"D1.koordination.berichtHochmelden":["kraftstoff"],
"D1.koordination.berichtLesenUndBearbeiten":["teamleiter"],
"D1.koordination.entscheidungKorrigieren":["chefin"],
"D1.koordination.entscheidungsfeld":["chefin"],
"D1.koordination.gfSteuerung":["chefin"],
"D1.koordination.leserBreiteMerken":["chefin"],
"D1.koordination.organisationAkzeptieren":["teamleiter"],
"D1.koordination.organisationVorschlagen":["fuhrpark"],
"D1.koordination.zielRueckmelden":["einsatzleiter"],
"D1.koordination.zielSetzenUndPruefen":["teamleiter"],
"D1.maHeute.autopilotEinspruch":["einsatzleiter"],
"D1.maHeute.terrainEskalation":["chefin"],
"D1.projekte.planLvGlockeSenden":["einsatzleiter"],
"D1.stammdaten.wochenkontingentSetzen":["einsatzleiter"],
"D2.anschlaege.aushangVeroeffentlichen":["projektmanager"],
"D2.anschlaege.erinnern":["projektmanager"],
"D2.bautagebuch.freigabe":["einsatzleiter"],
"D2.dokumentation.erstellenSenden":["verwaltung"],
"D2.dokumentation.schwellen":["chefin"],
"D2.ln.anfordern":["lnb"],
"D2.ln.dossierPhase":["lnb"],
"D2.ln.erloes":["lnb"],
"D2.ln.kanal":["lnb"],
"D2.ln.klaerung":["lnb"],
"D2.ln.korrekturGrundListe":["verwaltung"],
"D2.ln.mahnen":["lnb"],
"D2.ln.nachtragAbrechnen":["lnb"],
"D2.ln.postfachWoche":["lnb"],
"D2.ln.pruefung":["lnb"],
"D2.ln.rechnung":["lnb"],
"D2.ln.rechnungBestaetigen":["lnb"],
"D2.ln.selbstHochladen":["lnb"],
"D2.ln.tankbeleg":["lnb"],
"D2.ln.unterschrift":["lnb"],
"D2.ln.zahlungseingang":["lnb"],
"D2.ln.zeitraum":["lnb"],
"D2.notation.barem":["einsatzleiter"],
"D2.notation.durchfuehrungMalus":["einsatzleiter"],
"D2.notation.objektivePunkte":["einsatzleiter"],
"D2.notation.schuldfrage":["einsatzleiter"],
"D2.notation.stellungnahmeAnfordern":["einsatzleiter"],
"D2.notation.vorschlagEntscheiden":["einsatzleiter"],
"D2.projektierung.besetzung":["einsatzleiter"],
"D2.projektierung.dossierAblegen":["einsatzleiter"],
"D2.projektierung.erinnerungen":["einsatzleiter"],
"D2.projektierung.pflege":["einsatzleiter"],
"D2.projektierung.planErneuern":["einsatzleiter"],
"D2.projektierung.planLesen":["einsatzleiter"],
"D2.projektierung.pruefung":["einsatzleiter"],
"D2.projektierung.schichtAusPlan":["einsatzleiter"],
"D2.projektierung.tafelAufgaben":["einsatzleiter"],
"D2.projektierung.wochenplan":["einsatzleiter"],
"D2.tagesbericht.ablaufEinrichten":["chefin"],
"D2.tagesbericht.ablaufFuehren":["chefin"],
"D2.tagesbericht.auftragAbteilung":["chefin"],
"D2.tagesbericht.auftragGeben":["chefin"],
"D2.tagesbericht.dialogGF":["chefin"],
"D2.tagesbericht.erinnerungNachziehen":["qm"],
"D2.tagesbericht.fristenPflegen":["chefin"],
"D2.tagesbericht.hinweisPflegen":["chefin"],
"D2.tagesbericht.netzEskalationEinstellen":["chefin"],
"D2.tagesbericht.netzLernen":["chefin"],
"D2.tagesbericht.netzPauseFragt":["chefin"],
"D2.tagesbericht.netzSteuern":["chefin"],
"D2.tagesbericht.netzStufenEinstellen":["chefin"],
"D2.tagesbericht.netzVorschlagEntscheiden":["chefin"],
"D2.tagesbericht.signalWegEinstellen":["chefin"],
"D2.tagesbericht.stammPflegen":["chefin"],
"D2.tagesbericht.tagesberichtSchreiben":["teamleiter"],
"D2.tagesbericht.verteilungAlt":["chefin"],
"D2.tagesbericht.vertretungRangPflegen":["chefin"],
"D2.tagesbericht.vertretungRegeln":["chefin"],
"D2.tagesbericht.zieleFuehren":["chefin"],
"D2.tagesbericht.zielgespraech":["chefin"],
"D4.anforderungen.anforderungStellen":["einsatzleiter"],
"D4.antraege.antragKorrigieren":["einsatzleiter"],
"D4.antraege.checkinKorrigieren":["einsatzleiter"],
"D4.antraege.entfallenKaskade":["einsatzleiter"],
"D4.antraege.tauschEntscheiden":["einsatzleiter"],
"D4.arbeitsunfall.verbandbuch":["verwaltung"],
"D4.assistent.auftragMitJa":["einsatzleiter"],
"D4.assistent.auftragsliste":["einsatzleiter"],
"D4.assistent.dauerauftragGeraet":["einsatzleiter"],
"D4.assistent.geste":["einsatzleiter"],
"D4.assistent.lernen":["einsatzleiter"],
"D4.assistent.relais":["einsatzleiter"],
"D4.assistent.szenario":["chefin"],
"D4.audit.auditMappeVorbereiten":["qm"],
"D4.audit.nkAbschlussTl":["teamleiter"],
"D4.audit.nkBewertungQm":["qm"],
"D4.audit.nkMassnahmeEinsatz":["einsatzleiter"],
"D4.audit.nkWirksamkeitQm":["qm"],
"D4.audit.qmNachfassen":["qm"],
"D4.chat.abteilungPostfach":["verwaltung"],
"D4.chat.alleModeration":["chefin"],
"D4.chat.alleProfil":["teamleiter"],
"D4.chat.dispoAntwortet":["einsatzleiter"],
"D4.chat.faedenVerschieben":["einsatzleiter"],
"D4.chat.faktFaden":["qm"],
"D4.chat.gruppeUnterweisung":["einsatzleiter"],
"D4.dateien.auFreigeben":["chefin"],
"D4.dateien.baustelleArchiv":["einsatzleiter"],
"D4.dateien.datencenterStatus":["verwaltung"],
"D4.dateien.dokumentArchiv":["chefin"],
"D4.dateien.dokumentAusgeben":["einsatzleiter"],
"D4.dateien.dokumentKorrektur":["einsatzleiter"],
"D4.dateien.fotoDossier":["einsatzleiter"],
"D4.dateien.lnDigitalManager":["lnb"],
"D4.dateien.lnPostfachAblage":["lnb"],
"D4.dateien.lnRueckbau":["lnb"],
"D4.dateien.speicherFreigeben":["lnb"],
"D4.dateien.tankbelegPostfach":["kraftstoff"],
"D4.datencenter.auffaelligkeitBehandeln":["verwaltung"],
"D4.datencenter.dokumentBearbeitung":["verwaltung"],
"D4.datencenter.dokumentSchicht":["verwaltung"],
"D4.datencenter.nachweisPaket":["verwaltung"],
"D4.datencenter.pflichtDeckung":["verwaltung"],
"D4.datencenter.registerNachfuehrung":["kraftstoff"],
"D4.datencenter.vorschlaegeSuchen":["verwaltung"],
"D4.datencenter.vorschlagKlaeren":["verwaltung"],
"D4.datencenter.zeigerWiederOeffnen":["verwaltung"],
"D4.datencenter.zielZuordnen":["verwaltung"],
"D4.demo.globaleDemo":["master"],
"D4.demo.werksReset":["master"],
"D4.mitteilungen.anAlle":["teamleiter"],
"D4.mitteilungen.fadenArchivieren":["einsatzleiter"],
"D4.mitteilungen.maNachrichtBeantworten":["einsatzleiter"],
"D4.notifications.austrittGlocken":["verwaltung"],
"D4.notifications.demoSeed":["chefin"],
"D4.notifications.glockeDispoBearbeiten":["einsatzleiter"],
"D4.papierkorb.endgueltig":["master"],
"D4.papierkorb.zurueckholen":["chefin"],
"D4.pflichten.deckung":["verwaltung"],
"D4.phasec.akteUndCheckliste":["einsatzleiter"],
"D4.phasec.akteWaehlen":["projektmanager"],
"D4.phasec.checklistePruefen":["qm"],
"D4.phasec.dokumentArchiv":["chefin"],
"D4.phasec.dokumentVersand":["einsatzleiter"],
"D4.phasec.kontrolle":["qm"],
"D4.phasec.lnBuero":["lnb"],
"D4.rechte.jeKonto":["chefin"],
"D4.rechte.rollenRechte":["chefin"],
"D4.rueckgaengig.archivRueckgaengig":["einsatzleiter"],
"D4.rueckgaengig.schichtAvis":["einsatzleiter"],
"D4.smart.bilanzWochenbild":["chefin","teamleiter"],
"D4.smart.dossierAbgleich":["einsatzleiter"],
"D4.smart.dossierFall":["einsatzleiter"],
"D4.smart.kiSchalter":["chefin"],
"D4.smart.radarAblage":["qm"],
"D4.smart.relaisAntwort":["teamleiter"],
"D4.smart.relaisFrage":["einsatzleiter"],
"D4.smart.woerterbuch":["chefin","master"],
"D4.stammdaten.arbzgRegelung":["chefin"],
"D4.stammdaten.austritt":["verwaltung"],
"D4.stammdaten.baustelleArchivieren":["einsatzleiter"],
"D4.stammdaten.baustellenAdressen":["einsatzleiter"],
"D4.stammdaten.funktionsKatalog":["chefin"],
"D4.stammdaten.kontenPflegen":["chefin"],
"D4.stammdaten.kontenPruefen":["verwaltung"],
"D4.stammdaten.neueinstellung":["verwaltung"],
"D4.stammdaten.parameter":["verwaltung"],
"D4.stammdaten.planungNachVertrag":["einsatzleiter"],
"D4.stammdaten.schreibrechte":["chefin"],
"D4.stammdaten.sperrregel":["verwaltung"],
"D4.stammdaten.vorschauHorizont":["teamleiter"],
"D4.statistik.befund":["statistiker"],
"D4.statistik.datevEinstellungen":["statistiker"],
"D4.statistik.eigeneKosten":["statistiker"],
"D4.statistik.entscheidungUmsetzen":["teamleiter"],
"D4.statistik.entscheidungVorschlag":["statistiker"],
"D4.statistik.kostenZuordnung":["statistiker"],
"D4.statistik.kostenmodell":["statistiker"],
"D4.statistik.leistungszeitraum":["statistiker"],
"D4.statistik.wirtschaftsAlarme":["statistiker"],
"D4.statistik.zuordnungenZuruecksetzen":["statistiker"],
"D4.todo.aufgabePruefen":["teamleiter"],
"D4.todo.aufgabeWiederoeffnen":["chefin"],
"D4.todo.aufgabeZuweisen":["teamleiter"],
"D4.todo.berichtAnDieLeitung":["einsatzleiter"],
"D4.todo.fristErinnerung":["teamleiter"],
"D4.todo.selbstAufgabe":["einsatzleiter"],
"D4.todo.vorschlagUebernehmen":["einsatzleiter"],
"D4.todo.zugewieseneAufgabeBearbeiten":["einsatzleiter"],
"D4.verlauf.richtigstellen":["teamleiter"],
"D4.verwaltung.austritt":["verwaltung"],
"D4.verwaltung.austrittDokumente":["verwaltung"],
"D4.verwaltung.dokumentAblauf":["verwaltung"],
"D4.verwaltung.dokumentRegister":["verwaltung"],
"D4.verwaltung.dokumentTypen":["verwaltung"],
"D4.verwaltung.funktionenZuordnen":["verwaltung"],
"D4.verwaltung.kosten":["verwaltung"],
"D4.verwaltung.kundenStamm":["teamleiter"],
"D4.verwaltung.medizinisch":["verwaltung"],
"D4.verwaltung.nachweisAblauf":["verwaltung"],
"D4.verwaltung.neueinstellung":["verwaltung"],
"D4.verwaltung.personalakteDokument":["verwaltung"],
"D4.verwaltung.psaAusgabe":["verwaltung"],
"D4.verwaltung.psaBestand":["verwaltung"],
"D4.verwaltung.schulung":["verwaltung"],
"D4.verwaltung.sicherheitsrisiko":["einsatzleiter"],
"D4.verwaltung.uebertragVerfall":["verwaltung"],
"D4.verwaltung.urlaubAntragWirkung":["verwaltung"],
"D4.verwaltung.urlaubKonto":["verwaltung"],
"D4.zeitMeldung.folge":["einsatzleiter"],
"D4.zeitbefund.abwesenheitZeitraum":["einsatzleiter"],
"D4.zeitbefund.blick":["teamleiter"],
"D4.zeitbefund.durchfuehrungBefund":["einsatzleiter"],
"D4.zeitbefund.istErfassung":["einsatzleiter"],
"D4.zeitbefund.korrektur":["einsatzleiter"],
"D4.zeitbefund.nachtrag":["chefin"],
"D4.zeitbefund.namenUmhaengen":["chefin"],
"D4.zeitbefund.praesenzQualifizieren":["einsatzleiter"],
"D5.assistent.dauerauftragVorbereiten":["einsatzleiter"],
"D5.band.bandHandeln":["einsatzleiter"],
"D5.bilanz.nachtragNoetig":["chefin"],
"D5.chat.problemGemeldet":["einsatzleiter"],
"D5.diagnose.meldungenOhneEmpfaengerZurueckziehen":["master"],
"D5.erfahrung.lehreFesthalten":["teamleiter"],
"D5.fahrgemeinschaft.neuZusammensetzen":["fahrgemeinschaft"],
"D5.fuhrpark.fahrzeugVorschlagUebernehmen":["fuhrpark"],
"D5.geld.lexofficeFreigabe":["kraftstoff"],
"D5.geld.tankbelegZuordnungArchiv":["kraftstoff"],
"D5.ketten.auditProbe":["teamleiter"],
"D5.ketten.aufnahme":["teamleiter"],
"D5.ketten.baustellenende":["teamleiter"],
"D5.ketten.erneuerungFuehrerschein":["einsatzleiter"],
"D5.ketten.erneuerungMaterial":["einsatzleiter"],
"D5.ketten.erneuerungNachweis":["einsatzleiter","teamleiter"],
"D5.ketten.erneuerungTuev":["einsatzleiter"],
"D5.ketten.ersatzAbgelehnt":["einsatzleiter"],
"D5.ketten.ersatzSchichten":["einsatzleiter"],
"D5.ketten.ersatzVorbereiten":["einsatzleiter"],
"D5.ketten.neuerAuftrag":["einsatzleiter"],
"D5.leitstand.ausnahmeOption":["chefin"],
"D5.leitstand.engpassRegelschleife":["chefin"],
"D5.leitstand.vorwarnungMelden":["chefin"],
"D5.leitstand.wocheSichernUndLernen":["chefin"],
"D5.ln.ruecklaufSignal":["lnb"],
"D5.notation.faktVorschlag":["einsatzleiter"],
"D5.q1.kontoFehlt":["master"],
"D5.q2.abwesenheitErsatz":["einsatzleiter"],
"D5.regler.stufe5Schwellen":["chefin"],
"D5.regler.szenarioUebernehmen":["chefin"],
"D5.tagesbericht.naturAlleBestaetigen":["chefin"],
"D5.verhalten.abwesenheitErsatz":["einsatzleiter"],
"D5.verhalten.arbeitsunfallAnGf":["chefin"],
"D5.verwaltung.anforderungErfuellt":["verwaltung"],
"D5.zustand.aufnahme":["verwaltung"],
"D5.zustand.ausfallSchichtOffen":["einsatzleiter"],
"D5.zustand.baustellenende":["einsatzleiter"],
"D5.zustand.lnAbgelehnt":["lnb"],
"D5.zustand.nachweisAblauf":["verwaltung"],
"D5.zustand.neuerAuftrag":["projektmanager"],
"D5.zustand.sinneFaktenMelden":["einsatzleiter"],
"D5.zwilling.machbarkeitPruefen":["projektmanager"],
"D5.zwillingRegler.ablaufKontrolle":["chefin"],
"D5.zwillingRegler.ausfallVertretungRegeln":["chefin"],
"D5.zwillingRegler.ereignisStartAnzeige":["chefin"],
"D5.zwillingRegler.fgSzenarioUebernehmen":["chefin"],
"D5.zwillingRegler.katalogVerteilungSofort":["chefin"],
"D5.zwillingRegler.monatsSollLernen":["chefin"],
"D5.zwillingRegler.planGesendetNachziehen":["einsatzleiter"],
"D5.zwillingRegler.prognoseFotoMerken":["chefin"],
"D5.zwillingRegler.schwellenLernen":["chefin"],
"D5.zwillingRegler.szenarioImPlanUebernehmen":["chefin"],
"D5.zwillingRegler.vertretungVorschlag":["chefin"],
"fahrgemeinschaft.ablauf.austritt":["verwaltung"],
"fahrgemeinschaft.ablauf.einstellungen":["fahrgemeinschaft"],
"fahrgemeinschaft.ablauf.fahrerAusfall":["einsatzleiter"],
"fahrgemeinschaft.ablauf.fahrten":["fahrgemeinschaft"],
"fahrgemeinschaft.ablauf.pflege":["fahrgemeinschaft"],
"fahrgemeinschaft.ablauf.probleme":["fahrgemeinschaft"],
"fahrgemeinschaft.ablauf.storno":["einsatzleiter"],
"fahrgemeinschaft.ablauf.vorschlag":["fahrgemeinschaft"],
"fuhrpark.ablauf.anfrage":["fuhrpark"],
"fuhrpark.ablauf.austritt":["verwaltung"],
"fuhrpark.ablauf.einstellungen":["fuhrpark"],
"fuhrpark.ablauf.flotte":["fuhrpark"],
"fuhrpark.ablauf.reparaturAbschluss":["fuhrpark"],
"fuhrpark.ablauf.reparaturFreigabe":["chefin"],
"fuhrpark.ablauf.schaden":["fuhrpark"],
"kraftstoff.ablauf.einstellungen":["kraftstoff"],
"kraftstoff.ablauf.leitstandBelegverfolgung":["kraftstoff"],
"kraftstoff.ablauf.leitstandEntscheidung":["kraftstoff"],
"kraftstoff.ablauf.leitstandPruefung":["kraftstoff"],
"kraftstoff.ablauf.lexoffice":["kraftstoff"],
"kraftstoff.ablauf.lexofficeSchluessel":["chefin"],
"kraftstoff.ablauf.nachfassen":["qm"],
"kraftstoff.ablauf.papierkorb":["kraftstoff"],
"kraftstoff.ablauf.postfachTankbeleg":["lnb"],
"kraftstoff.ablauf.rueckforderung":["kraftstoff"],
"material.ablauf.ausgabe":["material"],
"material.ablauf.austritt":["verwaltung"],
"material.ablauf.baustellen_qr":["material"],
"material.ablauf.katalog":["material"],
"material.ablauf.miete":["material"],
"material.ablauf.rueckgabe_pruefung":["material"],
"material.ablauf.uebergabe_nachsorge":["material"],
"material.ablauf.uebergabe_nachsorge.chefin":["chefin"],
"material.ablauf.verbrauch":["material"],
"material.ablauf.verlust":["material"],
"projekte.ablauf.akteAnlegen":["lnb"],
"projekte.ablauf.akteWaehlen":["projektmanager"],
"projekte.ablauf.checkliste":["einsatzleiter"],
"projekte.ablauf.kontrolleErfassen":["qm"],
"projekte.ablauf.kontrolleVorbereiten":["einsatzleiter"],
"projekte.ablauf.lnVersand":["lnb"],
"projekte.ablauf.lnVersandEinrichten":["chefin"],
"projekte.ablauf.lvLoseFuehren":["projektmanager"],
"projekte.ablauf.lvVerbrauchAlarm":["projektmanager"],
"projekte.ablauf.machbarkeitAnnehmen":["chefin"],
"projekte.ablauf.mehrleistungBestaetigen":["einsatzleiter"],
"projekte.ablauf.mehrleistungMelden":["einsatzleiter"],
"projekte.ablauf.mehrleistungTerrain":["einsatzleiter"],
"projekte.ablauf.nachtragAbrechnen":["projektmanager"],
"projekte.ablauf.nachtragBeantragen":["projektmanager"],
"projekte.ablauf.nachtragEntscheiden":["chefin"],
"projekte.ablauf.nachtragEntscheidungGF":["chefin"],
"projekte.ablauf.nachtragKreislauf":["projektmanager"],
"projekte.ablauf.nachtragNachweisTerrain":["lnb"],
"projekte.ablauf.projektAbschluss":["projektmanager"],
"projekte.ablauf.projektAnlegenMachbarkeit":["projektmanager"],
"projekte.ablauf.projektAufsetzen":["projektmanager"],
"projekte.ablauf.projektDoku":["projektmanager"],
"projekte.ablauf.projektDokuUnterschrift":["einsatzleiter"],
"projekte.ablauf.projektLoeschen":["projektmanager"],
"projekte.ablauf.projektModusSetzen":["chefin"],
"projekte.ablauf.qmFreigabe":["qm"],
"unterkunft.ablauf.austritt":["verwaltung"],
"unterkunft.ablauf.belegung":["unterkunft"],
"unterkunft.ablauf.einstellungen":["unterkunft"],
"unterkunft.ablauf.entscheidung":["unterkunft"],
"unterkunft.ablauf.haus":["unterkunft"],
"unterkunft.ablauf.kautionSchluessel":["unterkunft"],
"unterkunft.ablauf.problemBuero":["unterkunft"],
"unterkunft.ablauf.vertragZahlung":["unterkunft"],
"unterkunft.ablauf.wochenplanBedarf":["unterkunft"],
"unterkunft.ablauf.zuordnung":["unterkunft"]
}'::jsonb k)
  select x.a, coalesce(k.k -> x.a, (select jsonb_agg(distinct j.profil order by j.profil) from public.jumeau_katalog_1216 j where j.ablauf_id = public.zwilling_schirm_ablauf_id(x.a) and j.profil not in ('system', 'jedes', 'mitarbeiter')))
    from (select distinct u.a from unnest(p_ablaeufe) u(a) where u.a is not null and not public.zwilling_schirm_lohn(u.a)) x, k;
end;
$$;
-- fin traeger
revoke all on function public.zwilling_schirm_traeger(text[]) from public, anon, authenticated;
grant execute on function public.zwilling_schirm_traeger(text[]) to service_role;
revoke all on function public.zwilling_schirm_lohn(text) from public, anon, authenticated;
grant execute on function public.zwilling_schirm_lohn(text) to service_role;

-- ④ le corps en vigueur est celui de 20261208034200 (« profil actif »), tel quel ou passé à 1–40 (la production) : tout autre arrête la pose
do $z5$
declare
  v_m text := (select md5(p.prosrc) from pg_proc p where p.oid = to_regprocedure('public.tagesbericht_mein_zwilling_profil_schritte(uuid,text[])'));
  v_nr text;   -- le filtre du numéro d'étape en vigueur : '[1-8]' (corps du fichier) ou 1 à 40 (la production, où REPRISE a appelé jumeau_nr_filter_setzen(true) : md5 e6110b87…)
begin
  if v_m is null then raise notice '20261223200000 : fonction absente (20261208021500) — rien n''est posé ici'; return; end if;
  if v_m not in ('6ec1ff70f21a5d0a1c6b97bb345f7dba', 'd4bd435a9b899c99d3ed04c5a0523cdf', 'e6110b87e2e6c72e91826650ec095def', '12ae14c38ec98b5e0584956c35da6d6a') then
    raise exception '20261223200000 : tagesbericht_mein_zwilling_profil_schritte porte un corps inconnu (md5 %) — rien n''est écrit', v_m using errcode = '55000';
  end if;
  v_nr := case when v_m in ('e6110b87e2e6c72e91826650ec095def', '12ae14c38ec98b5e0584956c35da6d6a') then '([1-9]|[1-3][0-9]|40)' else '[1-8]' end;
  execute replace($ddl$
-- la version rapide : même corps, les lignes « Z5 1223 » en plus
create or replace function public.tagesbericht_mein_zwilling_profil_schritte_1223(p_ich uuid, p_meine text[])
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_ketten jsonb;
  v_todos jsonb;
  v_roh text;
  v_tmap jsonb;
  v_d jsonb;
  v_s jsonb;
  v_t jsonb;
  v_p jsonb;
  v_id text;
  v_modell text;
  v_nr int;
  v_f text;
  v_k int;
  v_anzahl int;
  v_next jsonb;
  v_kl text;
  v_teile jsonb;
  v_out jsonb := '[]'::jsonb;
  v_mich text[];   -- Z5 1223 : les profils qui comptent pour moi (membre ; sous mein_fokus : le profil actif seul), lus UNE fois
  v_empf boolean := public.netz_profil_empfang_an();   -- Z5 1223 : la clé de netz_profil_traegt, UNE fois
  v_teile_an boolean := public.netz_teile_an();   -- Z5 1223 : UNE fois
  v_memo jsonb := '{}'::jsonb;   -- Z5 1223 : paie ou geld ? jugé une fois par (modèle, étape)
  v_fokus boolean := coalesce((select (c.value::text)::jsonb ->> 'zwilling:mein_fokus_1208' from public.app_config c where c.key = 'read_from'), '') = 'an';   -- lot MZF : la clé (toute autre valeur = AUS)
  v_drole text := (select nullif(p.drole, '') from public.profiles p where p.id = p_ich);   -- lot MZF : mon profil ACTIF
begin
  if p_ich is null then return v_out; end if;
  select coalesce(array_agg(l.p), '{}') into v_mich from unnest(public.netz_profil_liste()) l(p)
   where p_ich = any (public.netz_profil_mitglieder(l.p)) and (not v_fokus or l.p is not distinct from v_drole);
  begin
    v_ketten := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:ketten'), ''), '[]')::jsonb;
  exception when others then v_ketten := null;
  end;
  if jsonb_typeof(v_ketten) is distinct from 'array' then return v_out; end if;
  select a.value into v_roh from public.app_state a where a.key = 'state:koordination';
  begin
    v_todos := case when coalesce(v_roh, '') = '' then '[]'::jsonb else (v_roh::jsonb) -> 'todos' end;
  exception when others then v_todos := null;
  end;
  if jsonb_typeof(v_todos) is distinct from 'array' then return v_out; end if;
  select coalesce(jsonb_object_agg(t.value ->> 'id', t.value), '{}'::jsonb) into v_tmap
    from (select distinct on (e.value ->> 'id') e.value from jsonb_array_elements(v_todos) e(value)
           where jsonb_typeof(e.value) = 'object' and coalesce(e.value ->> 'id', '') like 'kette:funktion\_folge:%'
           order by e.value ->> 'id') t;
  for v_d in select e.value from jsonb_array_elements(v_ketten) e(value) loop
    continue when jsonb_typeof(v_d) is distinct from 'object' or v_d ->> 'kette' is distinct from 'funktion_folge'
      or coalesce(v_d ->> 'id', '') !~ '^funktion_folge:[a-z0-9_]{2,40}:' or jsonb_typeof(v_d #> '{kontext,folge,schritte}') is distinct from 'array';
    continue when (v_d -> 'abgebrochen') is not null and jsonb_typeof(v_d -> 'abgebrochen') <> 'null';
    v_id := v_d ->> 'id';
    v_modell := coalesce(nullif(v_d #>> '{kontext,folge,modell,id}', ''), split_part(v_id, ':', 2));
    continue when v_modell !~ '^[a-z0-9_]{2,40}$';
    v_anzahl := jsonb_array_length(v_d #> '{kontext,folge,schritte}');
    for v_s in select s.value from jsonb_array_elements(v_d #> '{kontext,folge,schritte}') s(value) loop
      continue when jsonb_typeof(v_s) is distinct from 'object' or jsonb_typeof(v_s -> 'nr') is distinct from 'number'
        or (v_s ->> 'nr') !~ '^[1-8]$';
      v_nr := (v_s ->> 'nr')::int;
      v_f := coalesce(v_s ->> 'funktion_id', '');
      continue when v_f = any (coalesce(p_meine, '{}'::text[]));   -- déjà listée par ma fonction (la lecture d'hier)
      v_teile := case when v_teile_an and jsonb_typeof(v_s -> 'teile') = 'array' then v_s -> 'teile' end;
      -- Z5 1223 : d'abord « est-ce à moi ? » et « y a-t-il une tâche ouverte ? », puis seulement la classe de protection (3 ms par étape)
      if v_teile is not null then
        continue when not exists (select 1 from jsonb_array_elements(v_teile) q where jsonb_typeof(q.value) = 'object' and jsonb_typeof(q.value -> 'profil') = 'string' and q.value ->> 'profil' = any (v_mich));
      else
        continue when not coalesce(v_empf and jsonb_typeof(v_s -> 'profil') = 'string' and v_s ->> 'profil' = any (v_mich), false);
        v_t := v_tmap -> ('kette:' || v_id || ':folge_' || v_nr);
        continue when v_t is null or coalesce(v_t ->> 'status', '') in ('erledigt', 'geprueft', 'storniert', 'verworfen');
      end if;
      if not (v_memo ? (v_modell || '#' || v_nr)) then
        v_kl := coalesce(public.netz_schutz_klasse_von(v_modell, v_nr, null), 'neu');
        v_memo := v_memo || jsonb_build_object(v_modell || '#' || v_nr, v_kl in ('paie', 'geld')
          or exists (select 1 from public.netz_schutz_klassen k where k.kategorie in ('paie', 'geld')
                       and ((k.art = 'ablauf' and k.element = v_modell) or (k.art = 'schritt' and k.element = v_modell || '#' || v_nr))));
      end if;
      continue when (v_memo -> (v_modell || '#' || v_nr))::boolean;
      select n.value into v_next from jsonb_array_elements(v_d #> '{kontext,folge,schritte}') n(value)
       where jsonb_typeof(n.value -> 'nr') = 'number' and (n.value ->> 'nr') = (v_nr + 1)::text limit 1;
      if v_teile is not null then
        for v_p, v_k in select q.t, q.o from jsonb_array_elements(v_teile) with ordinality q(t, o) loop
          continue when jsonb_typeof(v_p) is distinct from 'object' or jsonb_typeof(v_p -> 'profil') is distinct from 'string'
            or not (v_p ->> 'profil' = any (v_mich));
          continue when v_fokus and (v_p ->> 'profil') is distinct from v_drole;   -- lot MZF : une partie d'un profil SECONDAIRE (droles) ne compte plus
          v_t := v_tmap -> ('kette:' || v_id || ':folge_' || v_nr || ':teil_' || v_k);
          continue when v_t is null or coalesce(v_t ->> 'status', '') in ('erledigt', 'geprueft', 'storniert', 'verworfen');
          v_out := v_out || jsonb_build_array(jsonb_build_object(
            'kette_id', v_id, 'aufgabe_id', v_t ->> 'id', 'ablauf_id', v_modell,
            'name', coalesce(nullif(v_d #>> '{kontext,folge,modell,name}', ''), (select a.name from public.tagesbericht_ablaeufe a where a.id = v_modell), v_modell),
            'nr', v_nr, 'anzahl', v_anzahl, 'titel', coalesce(nullif(v_p ->> 'titel', ''), v_s ->> 'titel', ''),
            'funktion_id', v_f, 'funktion', (select f.name from public.tagesbericht_funktionen f where f.id = v_f),
            'frist', case when coalesce(v_t ->> 'deadline', '') ~ '^\d{4}-\d{2}-\d{2}' then left(v_t ->> 'deadline', 10) end,
            'naechster', null, 'via', 'teil', 'profil', v_p ->> 'profil', 'teil', v_k, 'teile_anzahl', jsonb_array_length(v_teile)));
        end loop;
      elsif v_empf and v_s ->> 'profil' = any (v_mich) then
        v_t := v_tmap -> ('kette:' || v_id || ':folge_' || v_nr);
        if v_fokus and (v_s ->> 'profil') is distinct from v_drole then v_t := null; end if;   -- lot MZF : un profil SECONDAIRE (droles) ne compte plus
        if v_t is not null and coalesce(v_t ->> 'status', '') not in ('erledigt', 'geprueft', 'storniert', 'verworfen') then
          v_out := v_out || jsonb_build_array(jsonb_build_object(
            'kette_id', v_id, 'aufgabe_id', v_t ->> 'id', 'ablauf_id', v_modell,
            'name', coalesce(nullif(v_d #>> '{kontext,folge,modell,name}', ''), (select a.name from public.tagesbericht_ablaeufe a where a.id = v_modell), v_modell),
            'nr', v_nr, 'anzahl', v_anzahl, 'titel', coalesce(v_s ->> 'titel', ''),
            'funktion_id', v_f, 'funktion', (select f.name from public.tagesbericht_funktionen f where f.id = v_f),
            'frist', case when coalesce(v_t ->> 'deadline', '') ~ '^\d{4}-\d{2}-\d{2}' then left(v_t ->> 'deadline', 10) end,
            'naechster', case when v_next is null then null else jsonb_build_object(
                           'nr', v_nr + 1, 'funktion_id', v_next ->> 'funktion_id',
                           'name', (select f.name from public.tagesbericht_funktionen f where f.id = v_next ->> 'funktion_id')) end,
            'via', 'profil', 'profil', v_s ->> 'profil'));
        end if;
      end if;
      v_next := null;
    end loop;
  end loop;
  return v_out;
end;
$$;
revoke all on function public.tagesbericht_mein_zwilling_profil_schritte_1223(uuid, text[]) from public, anon, authenticated;
grant execute on function public.tagesbericht_mein_zwilling_profil_schritte_1223(uuid, text[]) to service_role;

-- le corps en vigueur + UNE ligne en tête
create or replace function public.tagesbericht_mein_zwilling_profil_schritte(p_ich uuid, p_meine text[])
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_ketten jsonb;
  v_todos jsonb;
  v_roh text;
  v_tmap jsonb;
  v_d jsonb;
  v_s jsonb;
  v_t jsonb;
  v_p jsonb;
  v_id text;
  v_modell text;
  v_nr int;
  v_f text;
  v_k int;
  v_anzahl int;
  v_next jsonb;
  v_kl text;
  v_teile jsonb;
  v_out jsonb := '[]'::jsonb;
  v_fokus boolean := coalesce((select (c.value::text)::jsonb ->> 'zwilling:mein_fokus_1208' from public.app_config c where c.key = 'read_from'), '') = 'an';   -- lot MZF : la clé (toute autre valeur = AUS)
  v_drole text := (select nullif(p.drole, '') from public.profiles p where p.id = p_ich);   -- lot MZF : mon profil ACTIF
begin
  if public.zwilling_schirm_an() then return public.tagesbericht_mein_zwilling_profil_schritte_1223(p_ich, p_meine); end if;   -- Z5 1223 : clé AN → la même liste, jugée une fois par étape (AUS : le corps d'hier, ci-dessous)
  if p_ich is null then return v_out; end if;
  begin
    v_ketten := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:ketten'), ''), '[]')::jsonb;
  exception when others then v_ketten := null;
  end;
  if jsonb_typeof(v_ketten) is distinct from 'array' then return v_out; end if;
  select a.value into v_roh from public.app_state a where a.key = 'state:koordination';
  begin
    v_todos := case when coalesce(v_roh, '') = '' then '[]'::jsonb else (v_roh::jsonb) -> 'todos' end;
  exception when others then v_todos := null;
  end;
  if jsonb_typeof(v_todos) is distinct from 'array' then return v_out; end if;
  select coalesce(jsonb_object_agg(t.value ->> 'id', t.value), '{}'::jsonb) into v_tmap
    from (select distinct on (e.value ->> 'id') e.value from jsonb_array_elements(v_todos) e(value)
           where jsonb_typeof(e.value) = 'object' and coalesce(e.value ->> 'id', '') like 'kette:funktion\_folge:%'
           order by e.value ->> 'id') t;
  for v_d in select e.value from jsonb_array_elements(v_ketten) e(value) loop
    continue when jsonb_typeof(v_d) is distinct from 'object' or v_d ->> 'kette' is distinct from 'funktion_folge'
      or coalesce(v_d ->> 'id', '') !~ '^funktion_folge:[a-z0-9_]{2,40}:' or jsonb_typeof(v_d #> '{kontext,folge,schritte}') is distinct from 'array';
    continue when (v_d -> 'abgebrochen') is not null and jsonb_typeof(v_d -> 'abgebrochen') <> 'null';
    v_id := v_d ->> 'id';
    v_modell := coalesce(nullif(v_d #>> '{kontext,folge,modell,id}', ''), split_part(v_id, ':', 2));
    continue when v_modell !~ '^[a-z0-9_]{2,40}$';
    v_anzahl := jsonb_array_length(v_d #> '{kontext,folge,schritte}');
    for v_s in select s.value from jsonb_array_elements(v_d #> '{kontext,folge,schritte}') s(value) loop
      continue when jsonb_typeof(v_s) is distinct from 'object' or jsonb_typeof(v_s -> 'nr') is distinct from 'number'
        or (v_s ->> 'nr') !~ '^[1-8]$';
      v_nr := (v_s ->> 'nr')::int;
      v_f := coalesce(v_s ->> 'funktion_id', '');
      continue when v_f = any (coalesce(p_meine, '{}'::text[]));   -- déjà listée par ma fonction (la lecture d'hier)
      v_kl := coalesce(public.netz_schutz_klasse_von(v_modell, v_nr, null), 'neu');
      continue when v_kl in ('paie', 'geld')
        or exists (select 1 from public.netz_schutz_klassen k where k.kategorie in ('paie', 'geld')
                     and ((k.art = 'ablauf' and k.element = v_modell) or (k.art = 'schritt' and k.element = v_modell || '#' || v_nr)));
      select n.value into v_next from jsonb_array_elements(v_d #> '{kontext,folge,schritte}') n(value)
       where jsonb_typeof(n.value -> 'nr') = 'number' and (n.value ->> 'nr') = (v_nr + 1)::text limit 1;
      v_teile := case when public.netz_teile_an() and jsonb_typeof(v_s -> 'teile') = 'array' then v_s -> 'teile' end;
      if v_teile is not null then
        for v_p, v_k in select q.t, q.o from jsonb_array_elements(v_teile) with ordinality q(t, o) loop
          continue when jsonb_typeof(v_p) is distinct from 'object' or jsonb_typeof(v_p -> 'profil') is distinct from 'string'
            or not (p_ich = any (public.netz_profil_mitglieder(v_p ->> 'profil')));
          continue when v_fokus and (v_p ->> 'profil') is distinct from v_drole;   -- lot MZF : une partie d'un profil SECONDAIRE (droles) ne compte plus
          v_t := v_tmap -> ('kette:' || v_id || ':folge_' || v_nr || ':teil_' || v_k);
          continue when v_t is null or coalesce(v_t ->> 'status', '') in ('erledigt', 'geprueft', 'storniert', 'verworfen');
          v_out := v_out || jsonb_build_array(jsonb_build_object(
            'kette_id', v_id, 'aufgabe_id', v_t ->> 'id', 'ablauf_id', v_modell,
            'name', coalesce(nullif(v_d #>> '{kontext,folge,modell,name}', ''), (select a.name from public.tagesbericht_ablaeufe a where a.id = v_modell), v_modell),
            'nr', v_nr, 'anzahl', v_anzahl, 'titel', coalesce(nullif(v_p ->> 'titel', ''), v_s ->> 'titel', ''),
            'funktion_id', v_f, 'funktion', (select f.name from public.tagesbericht_funktionen f where f.id = v_f),
            'frist', case when coalesce(v_t ->> 'deadline', '') ~ '^\d{4}-\d{2}-\d{2}' then left(v_t ->> 'deadline', 10) end,
            'naechster', null, 'via', 'teil', 'profil', v_p ->> 'profil', 'teil', v_k, 'teile_anzahl', jsonb_array_length(v_teile)));
        end loop;
      elsif public.netz_profil_traegt(v_s, p_ich) then
        v_t := v_tmap -> ('kette:' || v_id || ':folge_' || v_nr);
        if v_fokus and (v_s ->> 'profil') is distinct from v_drole then v_t := null; end if;   -- lot MZF : un profil SECONDAIRE (droles) ne compte plus
        if v_t is not null and coalesce(v_t ->> 'status', '') not in ('erledigt', 'geprueft', 'storniert', 'verworfen') then
          v_out := v_out || jsonb_build_array(jsonb_build_object(
            'kette_id', v_id, 'aufgabe_id', v_t ->> 'id', 'ablauf_id', v_modell,
            'name', coalesce(nullif(v_d #>> '{kontext,folge,modell,name}', ''), (select a.name from public.tagesbericht_ablaeufe a where a.id = v_modell), v_modell),
            'nr', v_nr, 'anzahl', v_anzahl, 'titel', coalesce(v_s ->> 'titel', ''),
            'funktion_id', v_f, 'funktion', (select f.name from public.tagesbericht_funktionen f where f.id = v_f),
            'frist', case when coalesce(v_t ->> 'deadline', '') ~ '^\d{4}-\d{2}-\d{2}' then left(v_t ->> 'deadline', 10) end,
            'naechster', case when v_next is null then null else jsonb_build_object(
                           'nr', v_nr + 1, 'funktion_id', v_next ->> 'funktion_id',
                           'name', (select f.name from public.tagesbericht_funktionen f where f.id = v_next ->> 'funktion_id')) end,
            'via', 'profil', 'profil', v_s ->> 'profil'));
        end if;
      end if;
      v_next := null;
    end loop;
  end loop;
  return v_out;
end;
$$;
revoke all on function public.tagesbericht_mein_zwilling_profil_schritte(uuid, text[]) from public, anon, authenticated;
grant execute on function public.tagesbericht_mein_zwilling_profil_schritte(uuid, text[]) to service_role;
$ddl$, '[1-8]', v_nr);
end
$z5$;

-- jumeau_nr_filter_setzen (20261217200700, 201100) passe les filtres « [1-8] » à 1–40 fonction par fonction, d'après une liste de noms : nos deux fonctions
-- qui portent ce filtre y entrent, sinon un prochain appel changerait la lecture d'hier sans la nôtre. Une fonction absente est sautée. Rejouable.
do $z5$
declare
  v_f regprocedure := to_regprocedure('public.jumeau_nr_filter_setzen(boolean)');
  v_d text := pg_get_functiondef(v_f);
begin
  if v_d is null or position('profil_schritte_1223' in v_d) > 0 then return; end if;
  if position('''tagesbericht_mein_zwilling_profil_schritte'', ' in v_d) = 0 then raise exception '20261223200000 : la liste de jumeau_nr_filter_setzen est inconnue — rien n''est écrit' using errcode = '55000'; end if;
  execute replace(v_d, '''tagesbericht_mein_zwilling_profil_schritte'', ', '''tagesbericht_mein_zwilling_profil_schritte'', ''tagesbericht_mein_zwilling_profil_schritte_1223'', ''zwilling_schirm_ziele'', ');
end
$z5$;

create index if not exists zwilling_auftraege_ausgefuehrt_1223_idx on public.zwilling_auftraege (ausgefuehrt_am) where ausgefuehrt_am is not null;
create index if not exists zwilling_auftraege_erstellt_1223_idx on public.zwilling_auftraege (erstellt_am);
create index if not exists zwilling_fakten_erste_1223_idx on public.zwilling_fakten (erste_am);
