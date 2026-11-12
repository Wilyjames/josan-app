-- =============================================================================
--  AUDIT-SONDES.sql — LES SONDES DE L'AUDIT SUPABASE, EN LECTURE SEULE.
--  Campagne SIM5 · sondes écrites le 24.10.2026 sur pose-deux-lignees 6cea6e7b5
--  RECALÉES le 25.10.2026 sur origin/pose-train12 23e1e03b (trains 11 et 12 posés) :
--  cinq migrations de plus, et les sondes 25/26/28 basculent d'« absent » à « présent ».
--  CORRIGÉES le 25.10.2026 par la MESURE des deux mondes (jouée par la poseuse,
--  seule porteuse des jetons) : sonde 34 recalée, sondes 21 et 37 réparées (les
--  retours chariot), sonde 39 ajoutée. 39 sondes désormais, de 00 à 39 (pas de 38).
--  Attendu : docs/AUDIT-SUPABASE-24-10/INVENTAIRE-ATTENDU.md
--  Écarts  : docs/AUDIT-SUPABASE-24-10/TABLEAU-ECART.md
-- =============================================================================
--
--  CE FICHIER N'ÉCRIT RIEN. Il ne contient que des SELECT : pas un insert, pas
--  un update, pas un delete, pas un DDL, pas un grant, pas un set. Il peut être
--  joué sur la PRODUCTION sans précaution d'écriture. La seule fenêtre qui
--  l'exécute est POSE ; la fenêtre qui l'a écrit n'a touché aucune base.
--
--  LES DEUX MONDES. Le fichier est le MÊME des deux côtés : on le joue une fois
--  sur la PRODUCTION, une fois sur le JUMEAU (staging), et on reporte les deux
--  sorties dans les deux colonnes de TABLEAU-ECART.md. La sonde 00 estampille la
--  sortie du nom du monde, pour qu'aucune colonne ne se trompe de voisine.
--
--  LE REGISTRE N'EST PAS UNE PREUVE.
--  supabase_migrations.schema_migrations ne dit PAS ce qui est appliqué :
--  l'outil de la maison pose par la porte d'API sans rien y inscrire
--  (docs/AUTOPILOT/REPRISE-2026-10-01/memoire/migrations-le-registre-ment.md).
--  Les sondes 01 à 04 lisent le registre pour chiffrer la DETTE DE REGISTRE,
--  jamais pour conclure qu'une migration manque. Le verdict « posée / pas
--  posée » se prend sur l'EFFET — sondes 10 et suivantes.
--
--  LIRE LES SORTIES. Les sondes « liste » rendent 0 ligne quand tout va bien :
--  une ligne rendue EST l'écart. Les sondes « compte » rendent un nombre, à
--  comparer au nombre attendu écrit en commentaire au-dessus.
-- =============================================================================


-- -----------------------------------------------------------------------------
-- SONDE 00 — QUI RÉPOND ? (estampille de la colonne)
-- attendu : une ligne. Le nom de base distingue la production du jumeau ; les
--           deux colonnes du tableau d'écart se nomment par cette sortie.
-- -----------------------------------------------------------------------------
select current_database()                        as basis,
       current_user                              as benutzer,
       inet_server_addr()::text                  as server,
       substring(version() from 'PostgreSQL [0-9.]+') as pg,
       now() at time zone 'UTC'                  as gelesen_utc;

-- =============================================================================
--  A. LE REGISTRE — dette de registre, JAMAIS un verdict (voir l'en-tête)
-- =============================================================================

-- SONDE 01 — le registre existe-t-il, et que compte-t-il ?
-- attendu : une ligne. Le dépôt porte 156 migrations (151 + les 5 du 24.10 au
--           soir, recalage du 25.10) ; le registre en
--           comptera MOINS (dette connue, mesurée 77 en prod / 103 au jumeau le
--           08.10.2026 — supabase/migrations/20261008120000_w477_register_luegt_nicht_mehr.sql:10).
--           Un compte ÉGAL à 151 serait aussi une information : le registre aurait été rattrapé.
-- source  : supabase/migrations/20261008120000_w477_register_luegt_nicht_mehr.sql:65
select count(*)        as zeilen,
       min(version)    as erste,
       max(version)    as letzte,
       156             as depot_migrationen
  from supabase_migrations.schema_migrations;

-- SONDE 02 — les migrations du dépôt ABSENTES du registre (dette de registre)
-- attendu : une liste non vide, et ce n'est PAS un manque. Chaque ligne veut dire
--           « le registre ne la connaît pas » — l'effet seul tranche (sondes 10+).
-- source  : docs/AUTOPILOT/REPRISE-2026-10-01/memoire/migrations-le-registre-ment.md
with depot(version) as (values
    ('20260717000000'), ('20260717000001'), ('20260717000002'), ('20260717000003'), ('20260717000004'), ('20260717000005'),
    ('20260717100000'), ('20260717100001'), ('20260717100002'), ('20260717200000'), ('20260717200001'), ('20260717200002'),
    ('20260717300000'), ('20260717300001'), ('20260717300002'), ('20260717350000'), ('20260717360000'), ('20260718400000'),
    ('20260718500000'), ('20260718700000'), ('20260718990000'), ('20260718991000'), ('20260719000000'), ('20260724100000'),
    ('20260724110000'), ('20260724120000'), ('20260724130000'), ('20260724140000'), ('20260724150000'), ('20260724160000'),
    ('20260724170000'), ('20260724180000'), ('20260724190000'), ('20260724200000'), ('20260724210000'), ('20260724220000'),
    ('20260724230000'), ('20260724240000'), ('20260724250000'), ('20260806000000'), ('20260807000000'), ('20260809000000'),
    ('20260809000100'), ('20260813120000'), ('20260827120000'), ('20260827140000'), ('20260828070000'), ('20260828100000'),
    ('20260828110000'), ('20260828120000'), ('20260902140000'), ('20260902180000'), ('20260902190000'), ('20260903031700'),
    ('20260903090000'), ('20260903091000'), ('20260903092000'), ('20260904120000'), ('20260905093000'), ('20260905130000'),
    ('20260905150000'), ('20260906235500'), ('20260907100000'), ('20260911100000'), ('20260912070000'), ('20260912120000'),
    ('20260912130000'), ('20260912135000'), ('20260912140000'), ('20260912150000'), ('20260912160000'), ('20260912170000'),
    ('20260912180000'), ('20260912190000'), ('20260912200000'), ('20260912210000'), ('20260912220000'), ('20260912230000'),
    ('20260912240000'), ('20260912250000'), ('20260912260000'), ('20260912270000'), ('20260912280000'), ('20260912290000'),
    ('20260912300000'), ('20260912310000'), ('20260912320000'), ('20260912330000'), ('20260912340000'), ('20260912350000'),
    ('20260912360000'), ('20260912370000'), ('20260912380000'), ('20260912390000'), ('20260912400000'), ('20260913100000'),
    ('20260913110000'), ('20260913160000'), ('20260913170000'), ('20260924070000'), ('20260924100000'), ('20260925090000'),
    ('20260925090100'), ('20260929001000'), ('20260929002000'), ('20260929003000'), ('20260929004000'), ('20260929005000'),
    ('20260929010000'), ('20260929011000'), ('20260930120000'), ('20261001010000'), ('20261001120000'), ('20261001120100'),
    ('20261001120200'), ('20261001180000'), ('20261007050000'), ('20261008100000'), ('20261008110000'), ('20261008120000'),
    ('20261009150000'), ('20261010100000'), ('20261010110000'), ('20261010120000'), ('20261010130000'), ('20261010140000'),
    ('20261010150000'), ('20261011140000'), ('20261014170000'), ('20261016090000'), ('20261016091000'), ('20261016150000'),
    ('20261016170000'), ('20261018110000'), ('20261021225500'), ('20261021234500'), ('20261021235000'), ('20261022000500'),
    ('20261022130000'), ('20261022220000'), ('20261022221000'), ('20261022223000'), ('20261022224000'), ('20261022233000'),
    ('20261023000000'), ('20261023001500'), ('20261023002000'), ('20261023030000'), ('20261023040000'), ('20261024120000'),
    ('20261024150000'),
    -- RECALAGE 25.10 — les cinq migrations venues avec les trains 11 et 12 :
    ('20261024180000'), ('20261024181000'), ('20261024182000'), ('20261024220000'),
    ('20261024230000')
)
select d.version
  from depot d
  left join supabase_migrations.schema_migrations r on r.version = d.version
 where r.version is null
 order by 1;

-- SONDE 03 — les versions du REGISTRE inconnues du dépôt
-- attendu : 0 ligne. Une ligne = une migration posée hors dépôt (console, main
--           humaine) : à nommer immédiatement, c'est le cas le plus grave.
with depot(version) as (values
    ('20260717000000'), ('20260717000001'), ('20260717000002'), ('20260717000003'), ('20260717000004'), ('20260717000005'),
    ('20260717100000'), ('20260717100001'), ('20260717100002'), ('20260717200000'), ('20260717200001'), ('20260717200002'),
    ('20260717300000'), ('20260717300001'), ('20260717300002'), ('20260717350000'), ('20260717360000'), ('20260718400000'),
    ('20260718500000'), ('20260718700000'), ('20260718990000'), ('20260718991000'), ('20260719000000'), ('20260724100000'),
    ('20260724110000'), ('20260724120000'), ('20260724130000'), ('20260724140000'), ('20260724150000'), ('20260724160000'),
    ('20260724170000'), ('20260724180000'), ('20260724190000'), ('20260724200000'), ('20260724210000'), ('20260724220000'),
    ('20260724230000'), ('20260724240000'), ('20260724250000'), ('20260806000000'), ('20260807000000'), ('20260809000000'),
    ('20260809000100'), ('20260813120000'), ('20260827120000'), ('20260827140000'), ('20260828070000'), ('20260828100000'),
    ('20260828110000'), ('20260828120000'), ('20260902140000'), ('20260902180000'), ('20260902190000'), ('20260903031700'),
    ('20260903090000'), ('20260903091000'), ('20260903092000'), ('20260904120000'), ('20260905093000'), ('20260905130000'),
    ('20260905150000'), ('20260906235500'), ('20260907100000'), ('20260911100000'), ('20260912070000'), ('20260912120000'),
    ('20260912130000'), ('20260912135000'), ('20260912140000'), ('20260912150000'), ('20260912160000'), ('20260912170000'),
    ('20260912180000'), ('20260912190000'), ('20260912200000'), ('20260912210000'), ('20260912220000'), ('20260912230000'),
    ('20260912240000'), ('20260912250000'), ('20260912260000'), ('20260912270000'), ('20260912280000'), ('20260912290000'),
    ('20260912300000'), ('20260912310000'), ('20260912320000'), ('20260912330000'), ('20260912340000'), ('20260912350000'),
    ('20260912360000'), ('20260912370000'), ('20260912380000'), ('20260912390000'), ('20260912400000'), ('20260913100000'),
    ('20260913110000'), ('20260913160000'), ('20260913170000'), ('20260924070000'), ('20260924100000'), ('20260925090000'),
    ('20260925090100'), ('20260929001000'), ('20260929002000'), ('20260929003000'), ('20260929004000'), ('20260929005000'),
    ('20260929010000'), ('20260929011000'), ('20260930120000'), ('20261001010000'), ('20261001120000'), ('20261001120100'),
    ('20261001120200'), ('20261001180000'), ('20261007050000'), ('20261008100000'), ('20261008110000'), ('20261008120000'),
    ('20261009150000'), ('20261010100000'), ('20261010110000'), ('20261010120000'), ('20261010130000'), ('20261010140000'),
    ('20261010150000'), ('20261011140000'), ('20261014170000'), ('20261016090000'), ('20261016091000'), ('20261016150000'),
    ('20261016170000'), ('20261018110000'), ('20261021225500'), ('20261021234500'), ('20261021235000'), ('20261022000500'),
    ('20261022130000'), ('20261022220000'), ('20261022221000'), ('20261022223000'), ('20261022224000'), ('20261022233000'),
    ('20261023000000'), ('20261023001500'), ('20261023002000'), ('20261023030000'), ('20261023040000'), ('20261024120000'),
    ('20261024150000'),
    -- RECALAGE 25.10 — les cinq migrations venues avec les trains 11 et 12 :
    ('20261024180000'), ('20261024181000'), ('20261024182000'), ('20261024220000'),
    ('20261024230000')
)
select r.version, r.name
  from supabase_migrations.schema_migrations r
  left join depot d on d.version = r.version
 where d.version is null
 order by 1;

-- SONDE 04 — les sept migrations du 24.10, par version (la collision est TRANCHÉE)
-- attendu : AU PLUS sept lignes, et 20261024120000 doit nommer le TEAMLEITER.
--           ⚠ RECALAGE 25.10 : la collision de version signalée le 24.10 est
--           RÉSOLUE À LA SOURCE — `t11_divergenz_gezielt_aufheben` a été
--           renuméroté 20261024230000 (commit fa86ec7d sur origin/pose-train12,
--           « après la w477 posée (220000), sinon l'outil la saute en silence »).
--           Une ligne 20261024120000 nommant « divergenz » serait donc désormais
--           la pose de l'ANCIEN fichier, celui qu'il ne faut pas poser.
-- source  : INVENTAIRE-ATTENDU.md §0 bis, « la collision de version, tranchée »
select version, name
  from supabase_migrations.schema_migrations
 where version in ('20261024120000','20261024150000','20261024180000',
                   '20261024181000','20261024182000','20261024220000',
                   '20261024230000')
 order by 1;

-- =============================================================================
--  B. LES COMPTES BRUTS — l'ordre de grandeur, pas le verdict
-- =============================================================================

-- SONDE 05 — le schéma public en neuf nombres
-- attendu, d'après les sources (INVENTAIRE-ATTENDU.md §0) :
--   RECALÉ 25.10 (origin/pose-train12) — seule 20261024230000 change ces
--   nombres ; les quatre autres migrations du 24.10 au soir sont des grants ou
--   des données, sans DDL :
--   tabellen 233 · rls_an 231 · funktionen >= 282 (+2 : divergenz_marke_aufheben
--   et divergenz_quelle_aufheben ; les surcharges comptent à part)
--   policies 386 · trigger 202 · enums 103 · views 6
--   indexe >= 364 (+1 : divergenz_marken_offen_quelle_idx)
--   spalten ~3032 (+1 : divergenz_marken.quelle ; indicatif, le dépôt pose aussi
--   des colonnes hors `add column`)
-- Un écart de COMPTE n'est pas un verdict : il dit où regarder. Le verdict est
-- aux sondes nominatives qui suivent.
select
  (select count(*) from pg_class c join pg_namespace ns on ns.oid=c.relnamespace
    where ns.nspname='public' and c.relkind='r')                                   as tabellen,
  (select count(*) from pg_class c join pg_namespace ns on ns.oid=c.relnamespace
    where ns.nspname='public' and c.relkind='r' and c.relrowsecurity)              as rls_an,
  (select count(*) from information_schema.columns where table_schema='public')    as spalten,
  (select count(*) from pg_proc pr join pg_namespace ns on ns.oid=pr.pronamespace
    where ns.nspname='public')                                                     as funktionen,
  (select count(*) from pg_policies where schemaname='public')                     as policies,
  (select count(*) from pg_trigger tg join pg_class c on c.oid=tg.tgrelid
     join pg_namespace ns on ns.oid=c.relnamespace
    where ns.nspname='public' and not tg.tgisinternal)                             as trigger,
  (select count(*) from pg_type ty join pg_namespace ns on ns.oid=ty.typnamespace
    where ns.nspname='public' and ty.typtype='e')                                  as enums,
  (select count(*) from pg_class c join pg_namespace ns on ns.oid=c.relnamespace
    where ns.nspname='public' and c.relkind='v')                                   as views,
  (select count(*) from pg_indexes where schemaname='public')                      as indexe;

-- =============================================================================
--  C. L'EFFET, NOMMÉ — ici se prennent les verdicts
-- =============================================================================

-- SONDE 06 — les 233 tables attendues : lesquelles MANQUENT ?
-- attendu : 0 ligne. Une ligne = une table que les sources posent et que la base n'a pas.
-- source  : INVENTAIRE-ATTENDU.md §2 — chaque table y cite la migration qui la crée.
with soll(tabelle) as (values
    ('agg_kosten_baustelle'), ('agg_kraftstoff'), ('agg_ma_stunden'), ('akten'),
    ('anschlaege'), ('anschlag_lesungen'), ('ansprechpartner'), ('anwesenheit_befunde'),
    ('anwesenheit_selbstmeldungen'), ('anzeige_standard'), ('app_config'), ('app_state'),
    ('app_state_bereich_override'), ('app_state_bereich_standard'), ('app_state_dispo_profil'), ('app_state_lesematrix'),
    ('app_state_matrix_schalter'), ('app_state_schreibmatrix'), ('app_state_signal'), ('ausgangsdokumente'),
    ('barem_gewichte'), ('bareme'), ('baustellen'), ('baustellen_fotos'),
    ('baustellen_hinweise'), ('baustellen_loeschlaeufe'), ('baustellen_loeschungen'), ('bericht_anlagen'),
    ('bericht_kennzahlen'), ('berichte'), ('bestaetigung_erinnerungen'), ('buero_abschluss_verlauf'),
    ('buero_konditionen'), ('buero_monatsabschluss'), ('buero_zeiten'), ('checkin_korrekturen'),
    ('checkins'), ('datei_bearbeitung'), ('dateien'), ('datencenter_ansicht'),
    ('datencenter_dokument_overlay'), ('distanz_matrix'), ('divergenz_marken'), ('dokument_archiv'),
    ('dokument_typen'), ('dokumentation_gliederung'), ('dokumentation_nummernkreise'), ('dokumentation_schwellen'),
    ('dokumentationen'), ('dokumentkatalog'), ('dokumentregister'), ('dokumentregister_zeiger'),
    ('durchfuehrung_befunde'), ('einsatz_kontrollen'), ('erinnerungen'), ('event_idempotenz'),
    ('event_log'), ('event_log_default'), ('fahrgemeinschaft_fahrt_mitfahrer'), ('fahrgemeinschaft_fahrten'),
    ('fahrgemeinschaft_probleme'), ('fahrgemeinschaft_regeln'), ('fahrgemeinschaft_teilnehmer'), ('fahrgemeinschaft_vorschlaege'),
    ('fahrgemeinschaften'), ('fahrzeug_anfragen'), ('fahrzeug_dokumente'), ('fahrzeug_ereignisse'),
    ('fahrzeug_kosten'), ('fahrzeug_protokolle'), ('fahrzeug_versicherungen'), ('fahrzeug_zuordnungen'),
    ('fahrzeuge'), ('finanz_ausgaben'), ('fuehrerscheine'), ('geo_cache'),
    ('interne_post'), ('interne_post_empfaenger'), ('ist_zeiten'), ('kaskade_zweige'),
    ('kaskaden'), ('konversation_teilnehmer'), ('konversationen'), ('kosten_positionen'),
    ('kosten_zuordnungen'), ('kostenmodell_saetze'), ('kraftstoff_anfragen'), ('kraftstoff_belegverluste'),
    ('kraftstoff_lohnabzuege'), ('kraftstoff_nachrichten'), ('kraftstoff_rueckzahlungen'), ('kraftstoff_tageskosten'),
    ('kraftstoff_transaktionen'), ('kraftstoff_umwege'), ('kraftstoff_wochen'), ('kunden_katalog_preise'),
    ('leistungsnachweise'), ('ln_ablehnungen'), ('ln_ablehnungsgruende'), ('ln_anfrage_empfaenger'),
    ('ln_anfrage_mahnungen'), ('ln_anfragen'), ('ln_baustellen'), ('ln_dateien'),
    ('ln_entscheidungen'), ('ln_klaerung_dateien'), ('ln_klaerungen'), ('ln_postfach_abschluesse'),
    ('ln_schichten'), ('ln_zeitraum_freigaben'), ('lohn_abrechnungen'), ('lohn_abrechnungsstand'),
    ('lohn_exporte'), ('lohn_feiertage'), ('lohn_freigaben'), ('lohn_funktionszusaetze'),
    ('lohn_klaerungsfaelle'), ('lohn_konfig'), ('lohn_nachweis_azk'), ('lohn_stundensaetze'),
    ('lohn_vma_regeln'), ('lohn_zuschlagsregeln'), ('ma_bewertung_ereignisse'), ('ma_dokumente'),
    ('ma_funktionen'), ('ma_konten'), ('ma_konto_bewegungen'), ('ma_nachweise'),
    ('ma_noten_vorschlaege'), ('ma_verfuegbarkeit'), ('material_bestand'), ('material_bewegungen'),
    ('material_journal'), ('material_katalog'), ('material_qr_kategorien'), ('material_rueckgaben'),
    ('material_stammdaten_tombstones'), ('material_vorschlag_entscheidungen'), ('medizinisch_zugriffe'), ('mitarbeiter'),
    ('mitteilungen'), ('monatsabschluesse'), ('monatsabschluss_kennzahlen'), ('monatsabschluss_verlauf'),
    ('nachricht_lesungen'), ('nachrichten'), ('nachtraege'), ('nachtrag_dateien'),
    ('nachtrag_verlauf'), ('notation_regeln'), ('notification_quittungen'), ('notifications'),
    ('personalakte_dokumente'), ('plan_bloecke'), ('plan_datum_reparatur'), ('plan_spalten_rechte'),
    ('plan_wochen'), ('planungs_faelle'), ('presence'), ('profilbilder'),
    ('profiles'), ('projekt_anummern'), ('projekt_baustellen'), ('projekt_preise'),
    ('projekt_soll_material'), ('projekt_soll_stunden'), ('projekte'), ('psa_artikel'),
    ('psa_bestellungen'), ('psa_quittungen'), ('push_subscriptions'), ('push_uhr'),
    ('rechnung_handzuordnungen'), ('rechnung_register_importe'), ('rechnung_register_zeilen'), ('rechnung_zuordnungen'),
    ('rechnungen'), ('reset_protokolle'), ('role_permissions'), ('sakra_kanal_dateien'),
    ('sakra_kanal_empfaenger'), ('sakra_kanal_lesungen'), ('sakra_kanal_nachrichten'), ('schicht_bestaetigungen'),
    ('schicht_zeilen'), ('schichten'), ('schulungen'), ('sentinelle_konstate'),
    ('showroom_antworten'), ('showroom_beitraege'), ('sicherung_tabellen'), ('sicherungen'),
    ('sonstige_antraege'), ('statistik_eigene_kosten'), ('statistik_entscheidung_verlauf'), ('statistik_entscheidungen'),
    ('statistik_kosten_aufteilung'), ('statistik_kostenmodell'), ('statistik_wirtschaftsregeln'), ('stellungnahme_antworten'),
    ('stellungnahme_verursacher'), ('stellungnahmen'), ('steuerfall_antworten'), ('tabellen_klassen'),
    ('tankbeleg_zuordnungen'), ('tankbelege'), ('todo_dateien'), ('todo_mitwirkende'),
    ('todo_nachrichten'), ('todo_status_verlauf'), ('todo_unteraufgaben'), ('todos'),
    ('unterkuenfte'), ('unterkunft_belegungen'), ('unterkunft_betten'), ('unterkunft_regeln'),
    ('unterkunft_vertraege'), ('unterkunft_zahlungen'), ('unterkunft_zahlungseingaenge'), ('unterkunft_zuordnungen'),
    ('urlaub_buchungen'), ('urlaub_freigaben'), ('urlaub_konto'), ('whatsapp_rueckmeldungen'),
    ('whatsapp_rueckmeldungen_17_07'), ('wiederherstellung_abbrueche'), ('wochen_abschluesse'), ('wochen_abschluss_verlauf'),
    ('wochen_bestaetigungen'), ('wochenplan_versand'), ('zeitbefunde'), ('ziele'),
    ('zuweisungen')
)
select s.tabelle
  from soll s
  left join pg_class c on c.relname = s.tabelle and c.relkind = 'r'
    and c.relnamespace = 'public'::regnamespace
 where c.oid is null
 order by 1;

-- SONDE 07 — les tables de la base INCONNUES des sources
-- attendu : 0 ligne. Une ligne = une table née hors dépôt (ou survivante d'un drop manqué).
with soll(tabelle) as (values
    ('agg_kosten_baustelle'), ('agg_kraftstoff'), ('agg_ma_stunden'), ('akten'),
    ('anschlaege'), ('anschlag_lesungen'), ('ansprechpartner'), ('anwesenheit_befunde'),
    ('anwesenheit_selbstmeldungen'), ('anzeige_standard'), ('app_config'), ('app_state'),
    ('app_state_bereich_override'), ('app_state_bereich_standard'), ('app_state_dispo_profil'), ('app_state_lesematrix'),
    ('app_state_matrix_schalter'), ('app_state_schreibmatrix'), ('app_state_signal'), ('ausgangsdokumente'),
    ('barem_gewichte'), ('bareme'), ('baustellen'), ('baustellen_fotos'),
    ('baustellen_hinweise'), ('baustellen_loeschlaeufe'), ('baustellen_loeschungen'), ('bericht_anlagen'),
    ('bericht_kennzahlen'), ('berichte'), ('bestaetigung_erinnerungen'), ('buero_abschluss_verlauf'),
    ('buero_konditionen'), ('buero_monatsabschluss'), ('buero_zeiten'), ('checkin_korrekturen'),
    ('checkins'), ('datei_bearbeitung'), ('dateien'), ('datencenter_ansicht'),
    ('datencenter_dokument_overlay'), ('distanz_matrix'), ('divergenz_marken'), ('dokument_archiv'),
    ('dokument_typen'), ('dokumentation_gliederung'), ('dokumentation_nummernkreise'), ('dokumentation_schwellen'),
    ('dokumentationen'), ('dokumentkatalog'), ('dokumentregister'), ('dokumentregister_zeiger'),
    ('durchfuehrung_befunde'), ('einsatz_kontrollen'), ('erinnerungen'), ('event_idempotenz'),
    ('event_log'), ('event_log_default'), ('fahrgemeinschaft_fahrt_mitfahrer'), ('fahrgemeinschaft_fahrten'),
    ('fahrgemeinschaft_probleme'), ('fahrgemeinschaft_regeln'), ('fahrgemeinschaft_teilnehmer'), ('fahrgemeinschaft_vorschlaege'),
    ('fahrgemeinschaften'), ('fahrzeug_anfragen'), ('fahrzeug_dokumente'), ('fahrzeug_ereignisse'),
    ('fahrzeug_kosten'), ('fahrzeug_protokolle'), ('fahrzeug_versicherungen'), ('fahrzeug_zuordnungen'),
    ('fahrzeuge'), ('finanz_ausgaben'), ('fuehrerscheine'), ('geo_cache'),
    ('interne_post'), ('interne_post_empfaenger'), ('ist_zeiten'), ('kaskade_zweige'),
    ('kaskaden'), ('konversation_teilnehmer'), ('konversationen'), ('kosten_positionen'),
    ('kosten_zuordnungen'), ('kostenmodell_saetze'), ('kraftstoff_anfragen'), ('kraftstoff_belegverluste'),
    ('kraftstoff_lohnabzuege'), ('kraftstoff_nachrichten'), ('kraftstoff_rueckzahlungen'), ('kraftstoff_tageskosten'),
    ('kraftstoff_transaktionen'), ('kraftstoff_umwege'), ('kraftstoff_wochen'), ('kunden_katalog_preise'),
    ('leistungsnachweise'), ('ln_ablehnungen'), ('ln_ablehnungsgruende'), ('ln_anfrage_empfaenger'),
    ('ln_anfrage_mahnungen'), ('ln_anfragen'), ('ln_baustellen'), ('ln_dateien'),
    ('ln_entscheidungen'), ('ln_klaerung_dateien'), ('ln_klaerungen'), ('ln_postfach_abschluesse'),
    ('ln_schichten'), ('ln_zeitraum_freigaben'), ('lohn_abrechnungen'), ('lohn_abrechnungsstand'),
    ('lohn_exporte'), ('lohn_feiertage'), ('lohn_freigaben'), ('lohn_funktionszusaetze'),
    ('lohn_klaerungsfaelle'), ('lohn_konfig'), ('lohn_nachweis_azk'), ('lohn_stundensaetze'),
    ('lohn_vma_regeln'), ('lohn_zuschlagsregeln'), ('ma_bewertung_ereignisse'), ('ma_dokumente'),
    ('ma_funktionen'), ('ma_konten'), ('ma_konto_bewegungen'), ('ma_nachweise'),
    ('ma_noten_vorschlaege'), ('ma_verfuegbarkeit'), ('material_bestand'), ('material_bewegungen'),
    ('material_journal'), ('material_katalog'), ('material_qr_kategorien'), ('material_rueckgaben'),
    ('material_stammdaten_tombstones'), ('material_vorschlag_entscheidungen'), ('medizinisch_zugriffe'), ('mitarbeiter'),
    ('mitteilungen'), ('monatsabschluesse'), ('monatsabschluss_kennzahlen'), ('monatsabschluss_verlauf'),
    ('nachricht_lesungen'), ('nachrichten'), ('nachtraege'), ('nachtrag_dateien'),
    ('nachtrag_verlauf'), ('notation_regeln'), ('notification_quittungen'), ('notifications'),
    ('personalakte_dokumente'), ('plan_bloecke'), ('plan_datum_reparatur'), ('plan_spalten_rechte'),
    ('plan_wochen'), ('planungs_faelle'), ('presence'), ('profilbilder'),
    ('profiles'), ('projekt_anummern'), ('projekt_baustellen'), ('projekt_preise'),
    ('projekt_soll_material'), ('projekt_soll_stunden'), ('projekte'), ('psa_artikel'),
    ('psa_bestellungen'), ('psa_quittungen'), ('push_subscriptions'), ('push_uhr'),
    ('rechnung_handzuordnungen'), ('rechnung_register_importe'), ('rechnung_register_zeilen'), ('rechnung_zuordnungen'),
    ('rechnungen'), ('reset_protokolle'), ('role_permissions'), ('sakra_kanal_dateien'),
    ('sakra_kanal_empfaenger'), ('sakra_kanal_lesungen'), ('sakra_kanal_nachrichten'), ('schicht_bestaetigungen'),
    ('schicht_zeilen'), ('schichten'), ('schulungen'), ('sentinelle_konstate'),
    ('showroom_antworten'), ('showroom_beitraege'), ('sicherung_tabellen'), ('sicherungen'),
    ('sonstige_antraege'), ('statistik_eigene_kosten'), ('statistik_entscheidung_verlauf'), ('statistik_entscheidungen'),
    ('statistik_kosten_aufteilung'), ('statistik_kostenmodell'), ('statistik_wirtschaftsregeln'), ('stellungnahme_antworten'),
    ('stellungnahme_verursacher'), ('stellungnahmen'), ('steuerfall_antworten'), ('tabellen_klassen'),
    ('tankbeleg_zuordnungen'), ('tankbelege'), ('todo_dateien'), ('todo_mitwirkende'),
    ('todo_nachrichten'), ('todo_status_verlauf'), ('todo_unteraufgaben'), ('todos'),
    ('unterkuenfte'), ('unterkunft_belegungen'), ('unterkunft_betten'), ('unterkunft_regeln'),
    ('unterkunft_vertraege'), ('unterkunft_zahlungen'), ('unterkunft_zahlungseingaenge'), ('unterkunft_zuordnungen'),
    ('urlaub_buchungen'), ('urlaub_freigaben'), ('urlaub_konto'), ('whatsapp_rueckmeldungen'),
    ('whatsapp_rueckmeldungen_17_07'), ('wiederherstellung_abbrueche'), ('wochen_abschluesse'), ('wochen_abschluss_verlauf'),
    ('wochen_bestaetigungen'), ('wochenplan_versand'), ('zeitbefunde'), ('ziele'),
    ('zuweisungen')
)
select c.relname as tabelle, c.relrowsecurity as rls
  from pg_class c
  left join soll s on s.tabelle = c.relname
 where c.relkind = 'r' and c.relnamespace = 'public'::regnamespace
   and s.tabelle is null
 order by 1;

-- SONDE 08 — les tables SANS RLS
-- attendu : exactement DEUX lignes, et ce sont celles-ci —
--             profiles  (née en supabase/migrations/20260717000000_baseline_dev.sql:109)
--             whatsapp_rueckmeldungen_17_07  (née hors dépôt)
--           Une TROISIÈME ligne est un trou de droits : toute table de données
--           du schéma public doit porter RLS (clause n°388, la ghost-policy).
-- source  : INVENTAIRE-ATTENDU.md §2 · supabase/migrations/20260828110000_n388_geisterpolicy_authenticated_all.sql
select c.relname as tabelle
  from pg_class c
 where c.relkind = 'r' and c.relnamespace = 'public'::regnamespace
   and not c.relrowsecurity
 order by 1;

-- SONDE 09 — les 280 fonctions / RPC attendues : lesquelles MANQUENT ?
-- attendu : 0 ligne. Une ligne = une RPC que les sources posent et que la base n'a pas —
-- attendu :           c'est le vrai manque (NIE_GESETZT), celui qu'une porte REST révélera.
-- source  : INVENTAIRE-ATTENDU.md §4 — chaque fonction y cite sa dernière pose.
with soll(funktion) as (values
    ('agg_kosten_baustelle_delta'), ('agg_kraftstoff_delta'), ('agg_ma_stunden_delta'), ('als_array'),
    ('als_objekt'), ('anfrage_ablehnen'), ('anfrage_annehmen'), ('anschlag_lesung_unveraenderlich'),
    ('app_speicher_statistik'), ('app_state_bereich_droles'), ('app_state_dokumentregel_wache'), ('app_state_drole'),
    ('app_state_grundschluessel'), ('app_state_ist_lohn'), ('app_state_ist_personal'), ('app_state_lesbar'),
    ('app_state_lese_urteil'), ('app_state_matrix_urteil'), ('app_state_override_uebernehmen'), ('app_state_schreibbar'),
    ('app_state_schreibrechte_garde'), ('app_state_signal_setzen'), ('audit_zeile'), ('aufrechnung_freischalten'),
    ('authorize'), ('baustelle_schluessel'), ('baustelle_tabellen_loeschen'), ('baustellen_loeschlauf_oeffnen'),
    ('baustellen_loeschlauf_schliessen'), ('baustellen_loeschlauf_schreiben'), ('benachrichtige_mitarbeiter'), ('benachrichtige_profil'),
    ('benachrichtige_rolle'), ('bericht_abteilung_rolle'), ('bestaetigung_erinnerung_setzen'), ('bestaetigung_stufe'),
    ('betriebsdaten_zaehlen'), ('buero_freigabe_frei'), ('buero_monat_offen'), ('buero_tag_nicht_doppelt'),
    ('checkin_basis'), ('custom_access_token_hook'), ('datei_basis'), ('direkt_konversation_oeffnen'),
    ('divergenz_aufheben'), ('divergenz_marke_aufheben'), ('divergenz_offen'),
    ('divergenz_quelle_aufheben'), ('divergenz_setzen'), ('dokument_ist_medizinisch'),
    ('dokument_medizinisch_oeffnen'), ('dokument_status_wert'), ('dokument_typ_gedeckt'), ('dokumentation_naechste_nummer'),
    ('dokumente_ablauf_pruefen'), ('dsgvo_export'), ('eigene_leser_id'), ('eigene_meldungs_kanaele'),
    ('eigene_mitarbeiter_id'), ('eigener_namens_schluessel'), ('erinnerungen_verarbeiten'), ('erzwinge_created_by'),
    ('event_log_partition_anlegen'), ('event_log_partitionen_vorbereiten'), ('fahrzeug_zuordnung_sync'), ('fg_teilnehmer_schutz'),
    ('funktions_code'), ('funktionszusatz_quelle'), ('glocke_empfaenger'), ('glocke_senden'),
    ('glocke_uebernehmen'), ('glocke_zeit'), ('glocke_zurueckziehen'), ('hat_zuweisung_auf_baustelle'),
    ('interne_post_basis'), ('ist_eigene_fahrgemeinschaft'), ('ist_eigene_fahrt'), ('ist_eigene_kraftstoff_anfrage'),
    ('ist_eigene_kraftstoff_transaktion'), ('ist_eigene_zuweisung'), ('ist_eigener_name'), ('ist_eigener_tankbeleg'),
    ('ist_im_gleichen_schicht'), ('ist_kollege'), ('ist_monat'), ('ist_sakra_auf_schicht_key'),
    ('ist_sakra_funktion'), ('ist_teilnehmer'), ('jwt_rolle'), ('jwt_rollen'),
    ('kaskade_absicht'), ('kaskade_schliessen'), ('kaskade_zweig_markieren'), ('kosten_position_basis'),
    ('kosten_position_vorschlag'), ('kosten_zuordnung_ablehnen'), ('kosten_zuordnung_bestaetigen'), ('kosten_zuordnung_manuell'),
    ('kosten_zuordnung_verbuchung'), ('kosten_zuordnung_zuruecksetzen'), ('kraftstoff_anfrage_einreichen'), ('kraftstoff_anfrage_verbuchung'),
    ('kraftstoff_baustelle_verbuchung'), ('kv_baustelle_id'), ('kv_datum'), ('kv_json'),
    ('kv_mitarbeiter_id'), ('kv_tag'), ('kv_ts'), ('ln_anfordern'),
    ('ln_baustellen_neu_berechnen'), ('ln_einreichen'), ('ln_erfassen'), ('ln_eskalation_rolle'),
    ('ln_neu_zuordnen'), ('ln_pruefen'), ('ln_sakra_profil'), ('ln_schichten_haken'),
    ('ln_schichten_neu_berechnen'), ('ln_verantwortliche_melden'), ('ln_zeitraum_vorschlag'), ('ln_zeitraum_zuordnen'),
    ('ln_zuordnung_bestaetigen'), ('ln_zuordnung_manuell'), ('ln_zustaendig'), ('log_event'),
    ('lohn_ma_uuid'), ('lohnklaerung_nur_die_antwort'), ('lohnsaetze_aus_bloc'), ('lohnsaetze_uebernehmen'),
    ('lohnsatz_quelle'), ('lohnsatz_schreiben'), ('ma_bewertung_recalc'), ('ma_dokument_planbar_sync'),
    ('ma_dokument_status_setzen'), ('ma_gesperrte_funktionen'), ('ma_konto_bewegung_anwenden'), ('ma_konto_bewegung_unveraenderlich'),
    ('ma_konto_schutz'), ('ma_von_name'), ('ma_von_source'), ('ma_voraussetzung_offen'),
    ('material_journal_unveraenderlich'), ('meine_lohnabrechnungen'), ('mitarbeiter_fiche_version_hoch'), ('mitarbeiter_planbar_setzen'),
    ('mitteilung_schutz'), ('monat_nicht_in_der_zukunft'), ('nachricht_basis'), ('namens_schluessel'),
    ('netto_minuten'), ('notification_update_schutz'), ('notification_upsert'), ('plan_datum_befund'),
    ('plan_datum_bericht'), ('plan_datum_reparatur_zurueck'), ('plan_datum_reparieren'), ('plan_kasten_hash'),
    ('plan_montag'), ('plan_montag_aus_tag'), ('plan_slug'), ('plan_struktur_hash'),
    ('plan_woche_lesen'), ('plan_woche_schreiben'), ('planung_lesequelle'), ('presence_genehmigt_pruefen'),
    ('profiles_rolle_setzen'), ('protokoll_unveraenderlich'), ('pruefe_spalten_rechte'), ('pruefe_spalten_rechte_plan_zusatz'),
    ('push_dispatch_tor'), ('push_endpoint_erlaubt'), ('push_ergebnis_melden'), ('push_faellige_beanspruchen'),
    ('push_geraet_austragen'), ('push_geraet_eintragen'), ('push_kette_bereit'), ('push_probe_anfordern'),
    ('push_uhr_melden'), ('push_uhr_ticken'), ('rechnung_import_vorschlag'), ('rechnung_nr_zuordnen'),
    ('rechnung_vorschlag_generieren'), ('rechnung_zeitraum_zuordnen'), ('rechnung_zuordnen'), ('rechnung_zuordnung_bestaetigen'),
    ('rechnung_zuordnung_erloes'), ('reprise_durchfuehrung_aus_kv'), ('reprise_lohn_buero_aus_kv'), ('reprise_lohn_buero_pruefen'),
    ('reprise_material_aus_kv'), ('reset_protokoll_schreiben'), ('rolle_aus_drole'), ('rolle_v2'),
    ('rpc_schicht_antwort'), ('rueckmeldung_entscheid_schutz'), ('schicht_ablehnen'), ('schicht_bestaetigen'),
    ('schicht_chat_archivieren'), ('schicht_konversation_sichern'), ('schicht_pendeln'), ('schicht_storno_benachrichtigen'),
    ('schicht_team_entfernen'), ('schicht_team_sync'), ('schicht_version_erhoehen'), ('schicht_version_sync'),
    ('schicht_zaehlt'), ('sd_austritt_ablegen'), ('sd_bool'), ('sd_datum'),
    ('sd_fiche_ablegen'), ('sd_liste'), ('sd_objekt'), ('sd_text'),
    ('sd_zahl'), ('sentinelle_konstatieren'), ('setze_config_meta'), ('setze_geaendert_am'),
    ('setze_updated_at'), ('sicherung_ablegen'), ('sicherung_tabellen_schreiben'), ('sieht_anschlag'),
    ('spalte_erlaubt'), ('spalte_pruefen'), ('stammdaten_fiche_schreiben'), ('stammdaten_fichen_lesen'),
    ('stammdaten_regel'), ('stellungnahme_aktiv_sync'), ('stellungnahme_schuld_bewertung'), ('stellungnahme_verursacher_bewertung'),
    ('tankbeleg_baustelle_zuordnen'), ('tankbeleg_einreichen'), ('tankbeleg_pruefen'), ('tankbeleg_stufe_sync'),
    ('teilnehmer_direkt_limit'), ('todo_rolle_aus_kv'), ('todo_rueckmeldung'), ('todo_zuweisung_melden'),
    ('uebernahme_antraege'), ('uebernahme_anzeige_standard'), ('uebernahme_bestaetigungen'), ('uebernahme_chat_notif_dateien'),
    ('uebernahme_erinnerungen'), ('uebernahme_kontrolle'), ('uebernahme_ln_kv'), ('uebernahme_ln_und_rechnungen'),
    ('uebernahme_ln_und_rechnungen_zuruecknehmen'), ('uebernahme_lnanfragen_kv'), ('uebernahme_lnklaerung_kv'), ('uebernahme_notation'),
    ('uebernahme_personalakte'), ('uebernahme_plan_index'), ('uebernahme_plan_woche'), ('uebernahme_planung_schichten'),
    ('uebernahme_planungsfaelle'), ('uebernahme_qualis'), ('uebernahme_rechnreg_kv'), ('uebernahme_rechnungzuordnung_kv'),
    ('uebernahme_rueckmeldungen'), ('uebernahme_sakrakanal_kv'), ('uebernahme_sonstige_antraege'), ('uebernahme_stammdaten'),
    ('uebernahme_tankbelegzuordnung_kv'), ('uebernahme_verf_wa_psaq_showroom'), ('uebernahme_verwaltung'), ('uebernahme_verwaltung_personal_notation'),
    ('uebernahme_zuruecknehmen'), ('verlauf_schreiben'), ('werksreset_tabellen'), ('whatsapp_eingang_benachrichtigen'),
    ('whatsapp_rueckmeldung_erfassen'), ('whatsapp_rueckmeldung_validieren'), ('wiederherstellung_tabellen'), ('woche_bestaetigen'),
    ('ziel_rolle_aus_kv'), ('zuverlaessigkeit_neu'), ('zuweisung_antwort_anwenden'), ('zuweisung_basis'),
    ('zuweisung_benachrichtigen'), ('zuweisung_deadline_reset'), ('zuweisung_ln_anfordern'), ('zuweisung_verbuchung')
)
select s.funktion
  from soll s
  left join pg_proc pr on pr.proname = s.funktion
    and pr.pronamespace = 'public'::regnamespace
 where pr.oid is null
 order by 1;

-- SONDE 10 — les fonctions de la base INCONNUES des sources
-- attendu : 0 ligne. Une ligne = une fonction posée à la main, ou une ancienne signature
-- attendu :           qu'un `drop function` n'a pas emportée.
with soll(funktion) as (values
    ('agg_kosten_baustelle_delta'), ('agg_kraftstoff_delta'), ('agg_ma_stunden_delta'), ('als_array'),
    ('als_objekt'), ('anfrage_ablehnen'), ('anfrage_annehmen'), ('anschlag_lesung_unveraenderlich'),
    ('app_speicher_statistik'), ('app_state_bereich_droles'), ('app_state_dokumentregel_wache'), ('app_state_drole'),
    ('app_state_grundschluessel'), ('app_state_ist_lohn'), ('app_state_ist_personal'), ('app_state_lesbar'),
    ('app_state_lese_urteil'), ('app_state_matrix_urteil'), ('app_state_override_uebernehmen'), ('app_state_schreibbar'),
    ('app_state_schreibrechte_garde'), ('app_state_signal_setzen'), ('audit_zeile'), ('aufrechnung_freischalten'),
    ('authorize'), ('baustelle_schluessel'), ('baustelle_tabellen_loeschen'), ('baustellen_loeschlauf_oeffnen'),
    ('baustellen_loeschlauf_schliessen'), ('baustellen_loeschlauf_schreiben'), ('benachrichtige_mitarbeiter'), ('benachrichtige_profil'),
    ('benachrichtige_rolle'), ('bericht_abteilung_rolle'), ('bestaetigung_erinnerung_setzen'), ('bestaetigung_stufe'),
    ('betriebsdaten_zaehlen'), ('buero_freigabe_frei'), ('buero_monat_offen'), ('buero_tag_nicht_doppelt'),
    ('checkin_basis'), ('custom_access_token_hook'), ('datei_basis'), ('direkt_konversation_oeffnen'),
    ('divergenz_aufheben'), ('divergenz_marke_aufheben'), ('divergenz_offen'),
    ('divergenz_quelle_aufheben'), ('divergenz_setzen'), ('dokument_ist_medizinisch'),
    ('dokument_medizinisch_oeffnen'), ('dokument_status_wert'), ('dokument_typ_gedeckt'), ('dokumentation_naechste_nummer'),
    ('dokumente_ablauf_pruefen'), ('dsgvo_export'), ('eigene_leser_id'), ('eigene_meldungs_kanaele'),
    ('eigene_mitarbeiter_id'), ('eigener_namens_schluessel'), ('erinnerungen_verarbeiten'), ('erzwinge_created_by'),
    ('event_log_partition_anlegen'), ('event_log_partitionen_vorbereiten'), ('fahrzeug_zuordnung_sync'), ('fg_teilnehmer_schutz'),
    ('funktions_code'), ('funktionszusatz_quelle'), ('glocke_empfaenger'), ('glocke_senden'),
    ('glocke_uebernehmen'), ('glocke_zeit'), ('glocke_zurueckziehen'), ('hat_zuweisung_auf_baustelle'),
    ('interne_post_basis'), ('ist_eigene_fahrgemeinschaft'), ('ist_eigene_fahrt'), ('ist_eigene_kraftstoff_anfrage'),
    ('ist_eigene_kraftstoff_transaktion'), ('ist_eigene_zuweisung'), ('ist_eigener_name'), ('ist_eigener_tankbeleg'),
    ('ist_im_gleichen_schicht'), ('ist_kollege'), ('ist_monat'), ('ist_sakra_auf_schicht_key'),
    ('ist_sakra_funktion'), ('ist_teilnehmer'), ('jwt_rolle'), ('jwt_rollen'),
    ('kaskade_absicht'), ('kaskade_schliessen'), ('kaskade_zweig_markieren'), ('kosten_position_basis'),
    ('kosten_position_vorschlag'), ('kosten_zuordnung_ablehnen'), ('kosten_zuordnung_bestaetigen'), ('kosten_zuordnung_manuell'),
    ('kosten_zuordnung_verbuchung'), ('kosten_zuordnung_zuruecksetzen'), ('kraftstoff_anfrage_einreichen'), ('kraftstoff_anfrage_verbuchung'),
    ('kraftstoff_baustelle_verbuchung'), ('kv_baustelle_id'), ('kv_datum'), ('kv_json'),
    ('kv_mitarbeiter_id'), ('kv_tag'), ('kv_ts'), ('ln_anfordern'),
    ('ln_baustellen_neu_berechnen'), ('ln_einreichen'), ('ln_erfassen'), ('ln_eskalation_rolle'),
    ('ln_neu_zuordnen'), ('ln_pruefen'), ('ln_sakra_profil'), ('ln_schichten_haken'),
    ('ln_schichten_neu_berechnen'), ('ln_verantwortliche_melden'), ('ln_zeitraum_vorschlag'), ('ln_zeitraum_zuordnen'),
    ('ln_zuordnung_bestaetigen'), ('ln_zuordnung_manuell'), ('ln_zustaendig'), ('log_event'),
    ('lohn_ma_uuid'), ('lohnklaerung_nur_die_antwort'), ('lohnsaetze_aus_bloc'), ('lohnsaetze_uebernehmen'),
    ('lohnsatz_quelle'), ('lohnsatz_schreiben'), ('ma_bewertung_recalc'), ('ma_dokument_planbar_sync'),
    ('ma_dokument_status_setzen'), ('ma_gesperrte_funktionen'), ('ma_konto_bewegung_anwenden'), ('ma_konto_bewegung_unveraenderlich'),
    ('ma_konto_schutz'), ('ma_von_name'), ('ma_von_source'), ('ma_voraussetzung_offen'),
    ('material_journal_unveraenderlich'), ('meine_lohnabrechnungen'), ('mitarbeiter_fiche_version_hoch'), ('mitarbeiter_planbar_setzen'),
    ('mitteilung_schutz'), ('monat_nicht_in_der_zukunft'), ('nachricht_basis'), ('namens_schluessel'),
    ('netto_minuten'), ('notification_update_schutz'), ('notification_upsert'), ('plan_datum_befund'),
    ('plan_datum_bericht'), ('plan_datum_reparatur_zurueck'), ('plan_datum_reparieren'), ('plan_kasten_hash'),
    ('plan_montag'), ('plan_montag_aus_tag'), ('plan_slug'), ('plan_struktur_hash'),
    ('plan_woche_lesen'), ('plan_woche_schreiben'), ('planung_lesequelle'), ('presence_genehmigt_pruefen'),
    ('profiles_rolle_setzen'), ('protokoll_unveraenderlich'), ('pruefe_spalten_rechte'), ('pruefe_spalten_rechte_plan_zusatz'),
    ('push_dispatch_tor'), ('push_endpoint_erlaubt'), ('push_ergebnis_melden'), ('push_faellige_beanspruchen'),
    ('push_geraet_austragen'), ('push_geraet_eintragen'), ('push_kette_bereit'), ('push_probe_anfordern'),
    ('push_uhr_melden'), ('push_uhr_ticken'), ('rechnung_import_vorschlag'), ('rechnung_nr_zuordnen'),
    ('rechnung_vorschlag_generieren'), ('rechnung_zeitraum_zuordnen'), ('rechnung_zuordnen'), ('rechnung_zuordnung_bestaetigen'),
    ('rechnung_zuordnung_erloes'), ('reprise_durchfuehrung_aus_kv'), ('reprise_lohn_buero_aus_kv'), ('reprise_lohn_buero_pruefen'),
    ('reprise_material_aus_kv'), ('reset_protokoll_schreiben'), ('rolle_aus_drole'), ('rolle_v2'),
    ('rpc_schicht_antwort'), ('rueckmeldung_entscheid_schutz'), ('schicht_ablehnen'), ('schicht_bestaetigen'),
    ('schicht_chat_archivieren'), ('schicht_konversation_sichern'), ('schicht_pendeln'), ('schicht_storno_benachrichtigen'),
    ('schicht_team_entfernen'), ('schicht_team_sync'), ('schicht_version_erhoehen'), ('schicht_version_sync'),
    ('schicht_zaehlt'), ('sd_austritt_ablegen'), ('sd_bool'), ('sd_datum'),
    ('sd_fiche_ablegen'), ('sd_liste'), ('sd_objekt'), ('sd_text'),
    ('sd_zahl'), ('sentinelle_konstatieren'), ('setze_config_meta'), ('setze_geaendert_am'),
    ('setze_updated_at'), ('sicherung_ablegen'), ('sicherung_tabellen_schreiben'), ('sieht_anschlag'),
    ('spalte_erlaubt'), ('spalte_pruefen'), ('stammdaten_fiche_schreiben'), ('stammdaten_fichen_lesen'),
    ('stammdaten_regel'), ('stellungnahme_aktiv_sync'), ('stellungnahme_schuld_bewertung'), ('stellungnahme_verursacher_bewertung'),
    ('tankbeleg_baustelle_zuordnen'), ('tankbeleg_einreichen'), ('tankbeleg_pruefen'), ('tankbeleg_stufe_sync'),
    ('teilnehmer_direkt_limit'), ('todo_rolle_aus_kv'), ('todo_rueckmeldung'), ('todo_zuweisung_melden'),
    ('uebernahme_antraege'), ('uebernahme_anzeige_standard'), ('uebernahme_bestaetigungen'), ('uebernahme_chat_notif_dateien'),
    ('uebernahme_erinnerungen'), ('uebernahme_kontrolle'), ('uebernahme_ln_kv'), ('uebernahme_ln_und_rechnungen'),
    ('uebernahme_ln_und_rechnungen_zuruecknehmen'), ('uebernahme_lnanfragen_kv'), ('uebernahme_lnklaerung_kv'), ('uebernahme_notation'),
    ('uebernahme_personalakte'), ('uebernahme_plan_index'), ('uebernahme_plan_woche'), ('uebernahme_planung_schichten'),
    ('uebernahme_planungsfaelle'), ('uebernahme_qualis'), ('uebernahme_rechnreg_kv'), ('uebernahme_rechnungzuordnung_kv'),
    ('uebernahme_rueckmeldungen'), ('uebernahme_sakrakanal_kv'), ('uebernahme_sonstige_antraege'), ('uebernahme_stammdaten'),
    ('uebernahme_tankbelegzuordnung_kv'), ('uebernahme_verf_wa_psaq_showroom'), ('uebernahme_verwaltung'), ('uebernahme_verwaltung_personal_notation'),
    ('uebernahme_zuruecknehmen'), ('verlauf_schreiben'), ('werksreset_tabellen'), ('whatsapp_eingang_benachrichtigen'),
    ('whatsapp_rueckmeldung_erfassen'), ('whatsapp_rueckmeldung_validieren'), ('wiederherstellung_tabellen'), ('woche_bestaetigen'),
    ('ziel_rolle_aus_kv'), ('zuverlaessigkeit_neu'), ('zuweisung_antwort_anwenden'), ('zuweisung_basis'),
    ('zuweisung_benachrichtigen'), ('zuweisung_deadline_reset'), ('zuweisung_ln_anfordern'), ('zuweisung_verbuchung')
)
select pr.proname as funktion,
       pg_get_function_identity_arguments(pr.oid) as argumente
  from pg_proc pr
  left join soll s on s.funktion = pr.proname
 where pr.pronamespace = 'public'::regnamespace
   and s.funktion is null
 order by 1, 2;

-- SONDE 11 — les 386 policies RLS attendues : lesquelles MANQUENT ?
-- attendu : 0 ligne. Une ligne = une policy absente : la table reste fermée là où elle
-- attendu :           devait s'ouvrir, ou — pire — ouverte là où une policy restrictive manque.
-- source  : INVENTAIRE-ATTENDU.md §5 — chaque policy y cite sa dernière pose.
with soll(tabelle, policy) as (values
    ('akten', 'akten_schreiben'), ('akten', 'akten_select'), ('anschlaege', 'anschlaege_delete'), ('anschlaege', 'anschlaege_insert'),
    ('anschlaege', 'anschlaege_select'), ('anschlaege', 'anschlaege_update'), ('anschlag_lesungen', 'anschlag_lesungen_insert'), ('anschlag_lesungen', 'anschlag_lesungen_select'),
    ('ansprechpartner', 'ansprechpartner_schreiben'), ('ansprechpartner', 'ansprechpartner_select'), ('anwesenheit_befunde', 'anwesenheit_befunde_leitung'), ('anwesenheit_befunde', 'anwesenheit_befunde_sakra_insert'),
    ('anwesenheit_befunde', 'anwesenheit_befunde_sakra_update'), ('anwesenheit_befunde', 'anwesenheit_befunde_select'), ('anwesenheit_selbstmeldungen', 'anwesenheit_selbst_eigene'), ('anwesenheit_selbstmeldungen', 'anwesenheit_selbst_select'),
    ('anzeige_standard', 'anzeige_standard_lesen'), ('app_config', 'app_config_schreiben'), ('app_config', 'app_config_select'), ('app_state', 'app_state_aendern'),
    ('app_state', 'app_state_einfuegen'), ('app_state', 'app_state_lesen'), ('app_state_signal', 'app_state_signal_lesen'), ('ausgangsdokumente', 'ausgangsdokumente_schreiben'),
    ('ausgangsdokumente', 'ausgangsdokumente_select'), ('bareme', 'bareme_unveraenderlich'), ('baustellen', 'baustellen_schreiben'), ('baustellen', 'baustellen_select'),
    ('baustellen_fotos', 'baustellen_fotos_schreiben'), ('baustellen_fotos', 'baustellen_fotos_select'), ('baustellen_hinweise', 'baustellen_hinweise_delete'), ('baustellen_hinweise', 'baustellen_hinweise_insert'),
    ('baustellen_hinweise', 'baustellen_hinweise_select'), ('baustellen_hinweise', 'baustellen_hinweise_update'), ('baustellen_loeschlaeufe', 'baustellen_loeschlaeufe_select'), ('baustellen_loeschungen', 'baustellen_loeschungen_select'),
    ('berichte', 'berichte_delete'), ('berichte', 'berichte_insert'), ('berichte', 'berichte_select'), ('berichte', 'berichte_update'),
    ('bestaetigung_erinnerungen', 'bestaetigung_erinnerungen_schreiben'), ('bestaetigung_erinnerungen', 'bestaetigung_erinnerungen_select'), ('buero_abschluss_verlauf', 'buero_abschluss_verlauf_kein_loeschen'), ('buero_monatsabschluss', 'buero_monatsabschluss_kein_loeschen'),
    ('checkin_korrekturen', 'checkin_korrekturen_insert'), ('checkin_korrekturen', 'checkin_korrekturen_select'), ('checkins', 'checkins_insert'), ('checkins', 'checkins_select'),
    ('datei_bearbeitung', 'datei_bearbeitung_schreiben'), ('datei_bearbeitung', 'datei_bearbeitung_select'), ('dateien', 'dateien_insert'), ('dateien', 'dateien_select'),
    ('dateien', 'dateien_select_eigenes_portrait'), ('datencenter_ansicht', 'datencenter_ansicht_eigen'), ('datencenter_dokument_overlay', 'datencenter_overlay_schreiben'), ('datencenter_dokument_overlay', 'datencenter_overlay_select'),
    ('distanz_matrix', 'distanz_matrix_schreiben'), ('distanz_matrix', 'distanz_matrix_select'), ('divergenz_marken', 'divergenz_marken_select'), ('dokument_archiv', 'dokument_archiv_schreiben'),
    ('dokument_archiv', 'dokument_archiv_select'), ('dokument_typen', 'dokument_typen_schreiben'), ('dokument_typen', 'dokument_typen_select'), ('dokumentation_schwellen', 'dokumentation_schwellen_schreiben'),
    ('dokumentation_schwellen', 'dokumentation_schwellen_select'), ('dokumentkatalog', 'dokumentkatalog_schreiben'), ('dokumentkatalog', 'dokumentkatalog_select'), ('dokumentregister', 'dokumentregister_schreiben'),
    ('dokumentregister', 'dokumentregister_select'), ('dokumentregister_zeiger', 'dokumentregister_zeiger_schreiben'), ('dokumentregister_zeiger', 'dokumentregister_zeiger_select'), ('durchfuehrung_befunde', 'durchfuehrung_befunde_schreiben'),
    ('durchfuehrung_befunde', 'durchfuehrung_befunde_select'), ('einsatz_kontrollen', 'einsatz_kontrollen_schreiben'), ('einsatz_kontrollen', 'einsatz_kontrollen_select'), ('erinnerungen', 'erinnerungen_select'),
    ('event_log', 'event_log_select'), ('event_log_default', 'event_log_select'), ('fahrgemeinschaft_fahrt_mitfahrer', 'fg_fahrt_mitfahrer_schreiben'), ('fahrgemeinschaft_fahrt_mitfahrer', 'fg_fahrt_mitfahrer_select'),
    ('fahrgemeinschaft_fahrten', 'fg_fahrten_schreiben'), ('fahrgemeinschaft_fahrten', 'fg_fahrten_select'), ('fahrgemeinschaft_probleme', 'fg_probleme_schreiben'), ('fahrgemeinschaft_probleme', 'fg_probleme_select'),
    ('fahrgemeinschaft_regeln', 'fg_regeln_schreiben'), ('fahrgemeinschaft_regeln', 'fg_regeln_select'), ('fahrgemeinschaft_teilnehmer', 'fg_teilnehmer_eigene_zusage'), ('fahrgemeinschaft_teilnehmer', 'fg_teilnehmer_schreiben'),
    ('fahrgemeinschaft_teilnehmer', 'fg_teilnehmer_select'), ('fahrgemeinschaft_vorschlaege', 'fg_vorschlaege_schreiben'), ('fahrgemeinschaft_vorschlaege', 'fg_vorschlaege_select'), ('fahrgemeinschaften', 'fahrgemeinschaften_schreiben'),
    ('fahrgemeinschaften', 'fahrgemeinschaften_select'), ('fahrzeug_anfragen', 'fahrzeug_anfragen_insert'), ('fahrzeug_anfragen', 'fahrzeug_anfragen_select'), ('fahrzeug_anfragen', 'fahrzeug_anfragen_update'),
    ('fahrzeug_dokumente', 'fahrzeug_dokumente_schreiben'), ('fahrzeug_dokumente', 'fahrzeug_dokumente_select'), ('fahrzeug_ereignisse', 'fahrzeug_ereignisse_schreiben'), ('fahrzeug_ereignisse', 'fahrzeug_ereignisse_select'),
    ('fahrzeug_kosten', 'fahrzeug_kosten_schreiben'), ('fahrzeug_kosten', 'fahrzeug_kosten_select'), ('fahrzeug_protokolle', 'fahrzeug_protokolle_insert'), ('fahrzeug_protokolle', 'fahrzeug_protokolle_select'),
    ('fahrzeug_versicherungen', 'fahrzeug_versicherungen_schreiben'), ('fahrzeug_versicherungen', 'fahrzeug_versicherungen_select'), ('fahrzeug_zuordnungen', 'fahrzeug_zuordnungen_schreiben'), ('fahrzeug_zuordnungen', 'fahrzeug_zuordnungen_select'),
    ('fahrzeuge', 'fahrzeuge_schreiben'), ('fahrzeuge', 'fahrzeuge_select'), ('finanz_ausgaben', 'finanz_ausgaben_delete'), ('finanz_ausgaben', 'finanz_ausgaben_insert'),
    ('finanz_ausgaben', 'finanz_ausgaben_select'), ('finanz_ausgaben', 'finanz_ausgaben_update'), ('fuehrerscheine', 'fuehrerscheine_schreiben'), ('fuehrerscheine', 'fuehrerscheine_select'),
    ('interne_post', 'interne_post_insert'), ('interne_post', 'interne_post_select'), ('interne_post_empfaenger', 'interne_post_empfaenger_insert'), ('interne_post_empfaenger', 'interne_post_empfaenger_lesung'),
    ('interne_post_empfaenger', 'interne_post_empfaenger_select'), ('ist_zeiten', 'ist_zeiten_eigene'), ('ist_zeiten', 'ist_zeiten_eigene_update'), ('ist_zeiten', 'ist_zeiten_leitung'),
    ('ist_zeiten', 'ist_zeiten_select'), ('kaskade_zweige', 'kaskade_zweige_select'), ('kaskaden', 'kaskaden_select'), ('konversation_teilnehmer', 'konversation_teilnehmer_lesung'),
    ('konversation_teilnehmer', 'konversation_teilnehmer_select'), ('konversationen', 'konversationen_select'), ('kosten_positionen', 'kosten_positionen_schreiben'), ('kosten_positionen', 'kosten_positionen_select'),
    ('kosten_zuordnungen', 'kosten_zuordnungen_select'), ('kostenmodell_saetze', 'kostenmodell_saetze_delete'), ('kostenmodell_saetze', 'kostenmodell_saetze_insert'), ('kostenmodell_saetze', 'kostenmodell_saetze_select'),
    ('kostenmodell_saetze', 'kostenmodell_saetze_update'), ('kraftstoff_anfragen', 'kraftstoff_anfragen_select'), ('kraftstoff_belegverluste', 'kraftstoff_belegverluste_schreiben'), ('kraftstoff_belegverluste', 'kraftstoff_belegverluste_select'),
    ('kraftstoff_lohnabzuege', 'kraftstoff_lohnabzuege_schreiben'), ('kraftstoff_lohnabzuege', 'kraftstoff_lohnabzuege_select'), ('kraftstoff_nachrichten', 'kraftstoff_nachrichten_insert'), ('kraftstoff_nachrichten', 'kraftstoff_nachrichten_select'),
    ('kraftstoff_rueckzahlungen', 'kraftstoff_rueckzahlungen_schreiben'), ('kraftstoff_rueckzahlungen', 'kraftstoff_rueckzahlungen_select'), ('kraftstoff_tageskosten', 'kraftstoff_tageskosten_schreiben'), ('kraftstoff_tageskosten', 'kraftstoff_tageskosten_select'),
    ('kraftstoff_transaktionen', 'kraftstoff_transaktionen_select'), ('kraftstoff_umwege', 'kraftstoff_umwege_select'), ('kraftstoff_wochen', 'kraftstoff_wochen_schreiben'), ('kraftstoff_wochen', 'kraftstoff_wochen_select'),
    ('kunden_katalog_preise', 'kunden_katalog_preise_schreiben'), ('kunden_katalog_preise', 'kunden_katalog_preise_select'), ('leistungsnachweise', 'leistungsnachweise_select'), ('ln_ablehnungen', 'ln_ablehnungen_select'),
    ('ln_ablehnungsgruende', 'ln_ablehnungsgruende_schreiben'), ('ln_ablehnungsgruende', 'ln_ablehnungsgruende_select'), ('ln_anfrage_empfaenger', 'ln_anfrage_empfaenger_schreiben'), ('ln_anfrage_empfaenger', 'ln_anfrage_empfaenger_select'),
    ('ln_anfrage_mahnungen', 'ln_anfrage_mahnungen_schreiben'), ('ln_anfrage_mahnungen', 'ln_anfrage_mahnungen_select'), ('ln_anfragen', 'ln_anfragen_schreiben'), ('ln_anfragen', 'ln_anfragen_select'),
    ('ln_baustellen', 'ln_baustellen_select'), ('ln_dateien', 'ln_dateien_schreiben'), ('ln_dateien', 'ln_dateien_select'), ('ln_entscheidungen', 'ln_entscheidungen_schreiben'),
    ('ln_entscheidungen', 'ln_entscheidungen_select'), ('ln_klaerung_dateien', 'ln_klaerung_dateien_schreiben'), ('ln_klaerung_dateien', 'ln_klaerung_dateien_select'), ('ln_klaerungen', 'ln_klaerungen_antworten'),
    ('ln_klaerungen', 'ln_klaerungen_schreiben'), ('ln_klaerungen', 'ln_klaerungen_select'), ('ln_postfach_abschluesse', 'ln_postfach_abschluesse_schreiben'), ('ln_postfach_abschluesse', 'ln_postfach_abschluesse_select'),
    ('ln_schichten', 'ln_schichten_select'), ('ln_zeitraum_freigaben', 'ln_zeitraum_freigaben_schreiben'), ('ln_zeitraum_freigaben', 'ln_zeitraum_freigaben_select'), ('lohn_abrechnungen', 'lohn_abrechnungen_insert'),
    ('lohn_abrechnungen', 'lohn_abrechnungen_select'), ('lohn_abrechnungen', 'lohn_abrechnungen_update'), ('ma_bewertung_ereignisse', 'ma_bewertung_schreiben'), ('ma_bewertung_ereignisse', 'ma_bewertung_select'),
    ('ma_dokumente', 'ma_dokumente_schreiben'), ('ma_dokumente', 'ma_dokumente_select'), ('ma_funktionen', 'ma_funktionen_schreiben'), ('ma_funktionen', 'ma_funktionen_select'),
    ('ma_konten', 'ma_konten_select'), ('ma_konto_bewegungen', 'ma_konto_bewegungen_select'), ('ma_nachweise', 'ma_nachweise_schreiben'), ('ma_nachweise', 'ma_nachweise_select'),
    ('ma_noten_vorschlaege', 'ma_noten_vorschlaege_schreiben'), ('ma_noten_vorschlaege', 'ma_noten_vorschlaege_select'), ('ma_verfuegbarkeit', 'ma_verfuegbarkeit_eigene'), ('ma_verfuegbarkeit', 'ma_verfuegbarkeit_select'),
    ('ma_verfuegbarkeit', 'ma_verfuegbarkeit_verwaltung'), ('material_bestand', 'material_bestand_schreiben'), ('material_bestand', 'material_bestand_select'), ('material_bewegungen', 'material_bewegungen_delete'),
    ('material_bewegungen', 'material_bewegungen_insert'), ('material_bewegungen', 'material_bewegungen_select'), ('material_bewegungen', 'material_bewegungen_update'), ('material_journal', 'material_journal_insert'),
    ('material_journal', 'material_journal_select'), ('material_katalog', 'material_katalog_planen_insert'), ('material_katalog', 'material_katalog_schreiben'), ('material_katalog', 'material_katalog_select'),
    ('material_qr_kategorien', 'material_qr_schreiben'), ('material_qr_kategorien', 'material_qr_select'), ('material_rueckgaben', 'material_rueckgaben_einreichen'), ('material_rueckgaben', 'material_rueckgaben_loeschen'),
    ('material_rueckgaben', 'material_rueckgaben_pruefen'), ('material_rueckgaben', 'material_rueckgaben_select'), ('material_stammdaten_tombstones', 'material_tombstones_schreiben'), ('material_stammdaten_tombstones', 'material_tombstones_select'),
    ('material_vorschlag_entscheidungen', 'material_vorschlag_schreiben'), ('material_vorschlag_entscheidungen', 'material_vorschlag_select'), ('medizinisch_zugriffe', 'medizinisch_zugriffe_insert'), ('medizinisch_zugriffe', 'medizinisch_zugriffe_select'),
    ('mitarbeiter', 'mitarbeiter_migration_insert'), ('mitarbeiter', 'mitarbeiter_schreiben'), ('mitarbeiter', 'mitarbeiter_select'), ('mitteilungen', 'mitteilungen_insert'),
    ('mitteilungen', 'mitteilungen_select'), ('mitteilungen', 'mitteilungen_update'), ('monatsabschluesse', 'monatsabschluesse_kein_loeschen'), ('monatsabschluss_kennzahlen', 'monatsabschluss_kennzahlen_kein_loeschen'),
    ('monatsabschluss_verlauf', 'monatsabschluss_verlauf_kein_loeschen'), ('nachricht_lesungen', 'nachricht_lesungen_eigene'), ('nachricht_lesungen', 'nachricht_lesungen_select'), ('nachrichten', 'nachrichten_insert'),
    ('nachrichten', 'nachrichten_select'), ('nachrichten', 'nachrichten_update'), ('nachtraege', 'nachtraege_delete'), ('nachtraege', 'nachtraege_insert'),
    ('nachtraege', 'nachtraege_select'), ('nachtraege', 'nachtraege_update_einreichen'), ('nachtraege', 'nachtraege_update_entscheiden'), ('notation_regeln', 'notation_regeln_insert'),
    ('notation_regeln', 'notation_regeln_select'), ('notification_quittungen', 'notification_quittungen_eigene'), ('notifications', 'notifications_select'), ('notifications', 'notifications_update'),
    ('personalakte_dokumente', 'personalakte_dokumente_schreiben'), ('personalakte_dokumente', 'personalakte_dokumente_select'), ('plan_bloecke', 'plan_bloecke_delete'), ('plan_bloecke', 'plan_bloecke_insert'),
    ('plan_bloecke', 'plan_bloecke_select'), ('plan_bloecke', 'plan_bloecke_update'), ('plan_spalten_rechte', 'plan_spalten_rechte_schreiben'), ('plan_spalten_rechte', 'plan_spalten_rechte_select'),
    ('plan_wochen', 'plan_wochen_delete'), ('plan_wochen', 'plan_wochen_insert'), ('plan_wochen', 'plan_wochen_select'), ('plan_wochen', 'plan_wochen_update'),
    ('planungs_faelle', 'planungs_faelle_schreiben'), ('planungs_faelle', 'planungs_faelle_select'), ('presence', 'presence_delete'), ('presence', 'presence_insert'),
    ('presence', 'presence_select'), ('presence', 'presence_update'), ('profilbilder', 'profilbilder_schreiben'), ('profilbilder', 'profilbilder_select'),
    ('psa_artikel', 'psa_artikel_schreiben'), ('psa_artikel', 'psa_artikel_select'), ('psa_bestellungen', 'psa_bestellungen_schreiben'), ('psa_bestellungen', 'psa_bestellungen_select'),
    ('psa_quittungen', 'psa_quittungen_schreiben'), ('psa_quittungen', 'psa_quittungen_select'), ('push_subscriptions', 'push_subscriptions_eigene_lesen'), ('rechnung_handzuordnungen', 'rechnung_handzuordnungen_delete'),
    ('rechnung_handzuordnungen', 'rechnung_handzuordnungen_insert'), ('rechnung_handzuordnungen', 'rechnung_handzuordnungen_select'), ('rechnung_handzuordnungen', 'rechnung_handzuordnungen_update'), ('rechnung_register_importe', 'rechnung_register_importe_schreiben'),
    ('rechnung_register_importe', 'rechnung_register_importe_select'), ('rechnung_register_zeilen', 'rechnung_register_zeilen_schreiben'), ('rechnung_register_zeilen', 'rechnung_register_zeilen_select'), ('rechnung_zuordnungen', 'rechnung_zuordnungen_select'),
    ('rechnungen', 'rechnungen_insert'), ('rechnungen', 'rechnungen_select'), ('reset_protokolle', 'reset_protokolle_select'), ('role_permissions', 'role_permissions_schreiben'),
    ('role_permissions', 'role_permissions_select'), ('sakra_kanal_dateien', 'sakra_kanal_dateien_schreiben'), ('sakra_kanal_dateien', 'sakra_kanal_dateien_select'), ('sakra_kanal_empfaenger', 'sakra_kanal_empfaenger_schreiben'),
    ('sakra_kanal_empfaenger', 'sakra_kanal_empfaenger_select'), ('sakra_kanal_lesungen', 'sakra_kanal_lesungen_eigene'), ('sakra_kanal_lesungen', 'sakra_kanal_lesungen_eigene_loeschen'), ('sakra_kanal_lesungen', 'sakra_kanal_lesungen_select'),
    ('sakra_kanal_nachrichten', 'sakra_kanal_nachrichten_insert'), ('sakra_kanal_nachrichten', 'sakra_kanal_nachrichten_pinnen'), ('sakra_kanal_nachrichten', 'sakra_kanal_nachrichten_select'), ('schicht_bestaetigungen', 'schicht_bestaetigungen_delete'),
    ('schicht_bestaetigungen', 'schicht_bestaetigungen_insert'), ('schicht_bestaetigungen', 'schicht_bestaetigungen_select'), ('schicht_bestaetigungen', 'schicht_bestaetigungen_update'), ('schicht_zeilen', 'schicht_zeilen_delete'),
    ('schicht_zeilen', 'schicht_zeilen_insert'), ('schicht_zeilen', 'schicht_zeilen_select'), ('schicht_zeilen', 'schicht_zeilen_update'), ('schichten', 'schichten_delete'),
    ('schichten', 'schichten_insert'), ('schichten', 'schichten_select'), ('schichten', 'schichten_update'), ('schulungen', 'schulungen_eigene_select'),
    ('schulungen', 'schulungen_schreiben'), ('schulungen', 'schulungen_select'), ('sentinelle_konstate', 'sentinelle_konstate_select'), ('showroom_antworten', 'showroom_antworten_insert'),
    ('showroom_antworten', 'showroom_antworten_select'), ('showroom_antworten', 'showroom_antworten_update'), ('showroom_beitraege', 'showroom_beitraege_insert'), ('showroom_beitraege', 'showroom_beitraege_select'),
    ('showroom_beitraege', 'showroom_beitraege_update'), ('sicherungen', 'sicherungen_select'), ('sonstige_antraege', 'sonstige_antraege_insert'), ('sonstige_antraege', 'sonstige_antraege_select'),
    ('sonstige_antraege', 'sonstige_antraege_update'), ('statistik_wirtschaftsregeln', 'statistik_wirtschaftsregeln_schreiben'), ('statistik_wirtschaftsregeln', 'statistik_wirtschaftsregeln_select'), ('stellungnahme_antworten', 'stellungnahme_antworten_eigene'),
    ('stellungnahme_antworten', 'stellungnahme_antworten_erfassen'), ('stellungnahme_antworten', 'stellungnahme_antworten_select'), ('stellungnahme_verursacher', 'stellungnahme_verursacher_schreiben'), ('stellungnahme_verursacher', 'stellungnahme_verursacher_select'),
    ('stellungnahmen', 'stellungnahmen_schreiben'), ('stellungnahmen', 'stellungnahmen_select'), ('steuerfall_antworten', 'steuerfall_antworten_insert'), ('steuerfall_antworten', 'steuerfall_antworten_select'),
    ('tabellen_klassen', 'tabellen_klassen_select'), ('tankbeleg_zuordnungen', 'tankbeleg_zuordnungen_schreiben'), ('tankbeleg_zuordnungen', 'tankbeleg_zuordnungen_select'), ('tankbelege', 'tankbelege_ln_select'),
    ('tankbelege', 'tankbelege_select'), ('todos', 'todos_delete'), ('todos', 'todos_insert_selbst'), ('todos', 'todos_insert_zuweisen'),
    ('todos', 'todos_select'), ('todos', 'todos_update'), ('unterkuenfte', 'unterkuenfte_schreiben'), ('unterkuenfte', 'unterkuenfte_select'),
    ('unterkunft_belegungen', 'unterkunft_belegungen_schreiben'), ('unterkunft_belegungen', 'unterkunft_belegungen_select'), ('unterkunft_betten', 'unterkunft_betten_schreiben'), ('unterkunft_betten', 'unterkunft_betten_select'),
    ('unterkunft_regeln', 'unterkunft_regeln_schreiben'), ('unterkunft_regeln', 'unterkunft_regeln_select'), ('unterkunft_vertraege', 'unterkunft_vertraege_insert'), ('unterkunft_vertraege', 'unterkunft_vertraege_select'),
    ('unterkunft_vertraege', 'unterkunft_vertraege_update'), ('unterkunft_zahlungen', 'unterkunft_zahlungen_schreiben'), ('unterkunft_zahlungen', 'unterkunft_zahlungen_select'), ('unterkunft_zahlungseingaenge', 'unterkunft_zahlungseingaenge_schreiben'),
    ('unterkunft_zahlungseingaenge', 'unterkunft_zahlungseingaenge_select'), ('unterkunft_zuordnungen', 'unterkunft_zuordnungen_schreiben'), ('unterkunft_zuordnungen', 'unterkunft_zuordnungen_select'), ('urlaub_buchungen', 'urlaub_buchungen_schreiben'),
    ('urlaub_buchungen', 'urlaub_buchungen_select'), ('urlaub_freigaben', 'urlaub_freigaben_anfordern'), ('urlaub_freigaben', 'urlaub_freigaben_entscheiden'), ('urlaub_freigaben', 'urlaub_freigaben_select'),
    ('urlaub_konto', 'urlaub_konto_schreiben'), ('urlaub_konto', 'urlaub_konto_select'), ('whatsapp_rueckmeldungen', 'whatsapp_rueckmeldungen_delete'), ('whatsapp_rueckmeldungen', 'whatsapp_rueckmeldungen_insert'),
    ('whatsapp_rueckmeldungen', 'whatsapp_rueckmeldungen_select'), ('whatsapp_rueckmeldungen', 'whatsapp_rueckmeldungen_update'), ('wiederherstellung_abbrueche', 'wiederherstellung_abbrueche_select'), ('wochen_abschluesse', 'wochen_abschluesse_kein_loeschen'),
    ('wochen_abschluss_verlauf', 'wochen_abschluss_verlauf_kein_loeschen'), ('wochen_bestaetigungen', 'wochen_bestaetigungen_schreiben'), ('wochen_bestaetigungen', 'wochen_bestaetigungen_select'), ('wochenplan_versand', 'wochenplan_versand_schreiben'),
    ('wochenplan_versand', 'wochenplan_versand_select'), ('zeitbefunde', 'zeitbefunde_schreiben'), ('zeitbefunde', 'zeitbefunde_select'), ('ziele', 'ziele_rueckmeldung'),
    ('ziele', 'ziele_schreiben'), ('ziele', 'ziele_select'), ('zuweisungen', 'zuweisungen_delete'), ('zuweisungen', 'zuweisungen_insert'),
    ('zuweisungen', 'zuweisungen_select'), ('zuweisungen', 'zuweisungen_update')
)
select s.tabelle, s.policy
  from soll s
  left join pg_policies pp
    on pp.schemaname = 'public' and pp.tablename = s.tabelle and pp.policyname = s.policy
 where pp.policyname is null
 order by 1, 2;

-- SONDE 12 — les policies de la base INCONNUES des sources
-- attendu : 0 ligne. Une ligne = un droit rouvert à la main. C'est exactement la dérive que
-- attendu :           la garde des migrations appelle « droit rouvert à la console ».
-- source  : scripts/v10/balayage/migrations-wache.mjs:428
with soll(tabelle, policy) as (values
    ('akten', 'akten_schreiben'), ('akten', 'akten_select'), ('anschlaege', 'anschlaege_delete'), ('anschlaege', 'anschlaege_insert'),
    ('anschlaege', 'anschlaege_select'), ('anschlaege', 'anschlaege_update'), ('anschlag_lesungen', 'anschlag_lesungen_insert'), ('anschlag_lesungen', 'anschlag_lesungen_select'),
    ('ansprechpartner', 'ansprechpartner_schreiben'), ('ansprechpartner', 'ansprechpartner_select'), ('anwesenheit_befunde', 'anwesenheit_befunde_leitung'), ('anwesenheit_befunde', 'anwesenheit_befunde_sakra_insert'),
    ('anwesenheit_befunde', 'anwesenheit_befunde_sakra_update'), ('anwesenheit_befunde', 'anwesenheit_befunde_select'), ('anwesenheit_selbstmeldungen', 'anwesenheit_selbst_eigene'), ('anwesenheit_selbstmeldungen', 'anwesenheit_selbst_select'),
    ('anzeige_standard', 'anzeige_standard_lesen'), ('app_config', 'app_config_schreiben'), ('app_config', 'app_config_select'), ('app_state', 'app_state_aendern'),
    ('app_state', 'app_state_einfuegen'), ('app_state', 'app_state_lesen'), ('app_state_signal', 'app_state_signal_lesen'), ('ausgangsdokumente', 'ausgangsdokumente_schreiben'),
    ('ausgangsdokumente', 'ausgangsdokumente_select'), ('bareme', 'bareme_unveraenderlich'), ('baustellen', 'baustellen_schreiben'), ('baustellen', 'baustellen_select'),
    ('baustellen_fotos', 'baustellen_fotos_schreiben'), ('baustellen_fotos', 'baustellen_fotos_select'), ('baustellen_hinweise', 'baustellen_hinweise_delete'), ('baustellen_hinweise', 'baustellen_hinweise_insert'),
    ('baustellen_hinweise', 'baustellen_hinweise_select'), ('baustellen_hinweise', 'baustellen_hinweise_update'), ('baustellen_loeschlaeufe', 'baustellen_loeschlaeufe_select'), ('baustellen_loeschungen', 'baustellen_loeschungen_select'),
    ('berichte', 'berichte_delete'), ('berichte', 'berichte_insert'), ('berichte', 'berichte_select'), ('berichte', 'berichte_update'),
    ('bestaetigung_erinnerungen', 'bestaetigung_erinnerungen_schreiben'), ('bestaetigung_erinnerungen', 'bestaetigung_erinnerungen_select'), ('buero_abschluss_verlauf', 'buero_abschluss_verlauf_kein_loeschen'), ('buero_monatsabschluss', 'buero_monatsabschluss_kein_loeschen'),
    ('checkin_korrekturen', 'checkin_korrekturen_insert'), ('checkin_korrekturen', 'checkin_korrekturen_select'), ('checkins', 'checkins_insert'), ('checkins', 'checkins_select'),
    ('datei_bearbeitung', 'datei_bearbeitung_schreiben'), ('datei_bearbeitung', 'datei_bearbeitung_select'), ('dateien', 'dateien_insert'), ('dateien', 'dateien_select'),
    ('dateien', 'dateien_select_eigenes_portrait'), ('datencenter_ansicht', 'datencenter_ansicht_eigen'), ('datencenter_dokument_overlay', 'datencenter_overlay_schreiben'), ('datencenter_dokument_overlay', 'datencenter_overlay_select'),
    ('distanz_matrix', 'distanz_matrix_schreiben'), ('distanz_matrix', 'distanz_matrix_select'), ('divergenz_marken', 'divergenz_marken_select'), ('dokument_archiv', 'dokument_archiv_schreiben'),
    ('dokument_archiv', 'dokument_archiv_select'), ('dokument_typen', 'dokument_typen_schreiben'), ('dokument_typen', 'dokument_typen_select'), ('dokumentation_schwellen', 'dokumentation_schwellen_schreiben'),
    ('dokumentation_schwellen', 'dokumentation_schwellen_select'), ('dokumentkatalog', 'dokumentkatalog_schreiben'), ('dokumentkatalog', 'dokumentkatalog_select'), ('dokumentregister', 'dokumentregister_schreiben'),
    ('dokumentregister', 'dokumentregister_select'), ('dokumentregister_zeiger', 'dokumentregister_zeiger_schreiben'), ('dokumentregister_zeiger', 'dokumentregister_zeiger_select'), ('durchfuehrung_befunde', 'durchfuehrung_befunde_schreiben'),
    ('durchfuehrung_befunde', 'durchfuehrung_befunde_select'), ('einsatz_kontrollen', 'einsatz_kontrollen_schreiben'), ('einsatz_kontrollen', 'einsatz_kontrollen_select'), ('erinnerungen', 'erinnerungen_select'),
    ('event_log', 'event_log_select'), ('event_log_default', 'event_log_select'), ('fahrgemeinschaft_fahrt_mitfahrer', 'fg_fahrt_mitfahrer_schreiben'), ('fahrgemeinschaft_fahrt_mitfahrer', 'fg_fahrt_mitfahrer_select'),
    ('fahrgemeinschaft_fahrten', 'fg_fahrten_schreiben'), ('fahrgemeinschaft_fahrten', 'fg_fahrten_select'), ('fahrgemeinschaft_probleme', 'fg_probleme_schreiben'), ('fahrgemeinschaft_probleme', 'fg_probleme_select'),
    ('fahrgemeinschaft_regeln', 'fg_regeln_schreiben'), ('fahrgemeinschaft_regeln', 'fg_regeln_select'), ('fahrgemeinschaft_teilnehmer', 'fg_teilnehmer_eigene_zusage'), ('fahrgemeinschaft_teilnehmer', 'fg_teilnehmer_schreiben'),
    ('fahrgemeinschaft_teilnehmer', 'fg_teilnehmer_select'), ('fahrgemeinschaft_vorschlaege', 'fg_vorschlaege_schreiben'), ('fahrgemeinschaft_vorschlaege', 'fg_vorschlaege_select'), ('fahrgemeinschaften', 'fahrgemeinschaften_schreiben'),
    ('fahrgemeinschaften', 'fahrgemeinschaften_select'), ('fahrzeug_anfragen', 'fahrzeug_anfragen_insert'), ('fahrzeug_anfragen', 'fahrzeug_anfragen_select'), ('fahrzeug_anfragen', 'fahrzeug_anfragen_update'),
    ('fahrzeug_dokumente', 'fahrzeug_dokumente_schreiben'), ('fahrzeug_dokumente', 'fahrzeug_dokumente_select'), ('fahrzeug_ereignisse', 'fahrzeug_ereignisse_schreiben'), ('fahrzeug_ereignisse', 'fahrzeug_ereignisse_select'),
    ('fahrzeug_kosten', 'fahrzeug_kosten_schreiben'), ('fahrzeug_kosten', 'fahrzeug_kosten_select'), ('fahrzeug_protokolle', 'fahrzeug_protokolle_insert'), ('fahrzeug_protokolle', 'fahrzeug_protokolle_select'),
    ('fahrzeug_versicherungen', 'fahrzeug_versicherungen_schreiben'), ('fahrzeug_versicherungen', 'fahrzeug_versicherungen_select'), ('fahrzeug_zuordnungen', 'fahrzeug_zuordnungen_schreiben'), ('fahrzeug_zuordnungen', 'fahrzeug_zuordnungen_select'),
    ('fahrzeuge', 'fahrzeuge_schreiben'), ('fahrzeuge', 'fahrzeuge_select'), ('finanz_ausgaben', 'finanz_ausgaben_delete'), ('finanz_ausgaben', 'finanz_ausgaben_insert'),
    ('finanz_ausgaben', 'finanz_ausgaben_select'), ('finanz_ausgaben', 'finanz_ausgaben_update'), ('fuehrerscheine', 'fuehrerscheine_schreiben'), ('fuehrerscheine', 'fuehrerscheine_select'),
    ('interne_post', 'interne_post_insert'), ('interne_post', 'interne_post_select'), ('interne_post_empfaenger', 'interne_post_empfaenger_insert'), ('interne_post_empfaenger', 'interne_post_empfaenger_lesung'),
    ('interne_post_empfaenger', 'interne_post_empfaenger_select'), ('ist_zeiten', 'ist_zeiten_eigene'), ('ist_zeiten', 'ist_zeiten_eigene_update'), ('ist_zeiten', 'ist_zeiten_leitung'),
    ('ist_zeiten', 'ist_zeiten_select'), ('kaskade_zweige', 'kaskade_zweige_select'), ('kaskaden', 'kaskaden_select'), ('konversation_teilnehmer', 'konversation_teilnehmer_lesung'),
    ('konversation_teilnehmer', 'konversation_teilnehmer_select'), ('konversationen', 'konversationen_select'), ('kosten_positionen', 'kosten_positionen_schreiben'), ('kosten_positionen', 'kosten_positionen_select'),
    ('kosten_zuordnungen', 'kosten_zuordnungen_select'), ('kostenmodell_saetze', 'kostenmodell_saetze_delete'), ('kostenmodell_saetze', 'kostenmodell_saetze_insert'), ('kostenmodell_saetze', 'kostenmodell_saetze_select'),
    ('kostenmodell_saetze', 'kostenmodell_saetze_update'), ('kraftstoff_anfragen', 'kraftstoff_anfragen_select'), ('kraftstoff_belegverluste', 'kraftstoff_belegverluste_schreiben'), ('kraftstoff_belegverluste', 'kraftstoff_belegverluste_select'),
    ('kraftstoff_lohnabzuege', 'kraftstoff_lohnabzuege_schreiben'), ('kraftstoff_lohnabzuege', 'kraftstoff_lohnabzuege_select'), ('kraftstoff_nachrichten', 'kraftstoff_nachrichten_insert'), ('kraftstoff_nachrichten', 'kraftstoff_nachrichten_select'),
    ('kraftstoff_rueckzahlungen', 'kraftstoff_rueckzahlungen_schreiben'), ('kraftstoff_rueckzahlungen', 'kraftstoff_rueckzahlungen_select'), ('kraftstoff_tageskosten', 'kraftstoff_tageskosten_schreiben'), ('kraftstoff_tageskosten', 'kraftstoff_tageskosten_select'),
    ('kraftstoff_transaktionen', 'kraftstoff_transaktionen_select'), ('kraftstoff_umwege', 'kraftstoff_umwege_select'), ('kraftstoff_wochen', 'kraftstoff_wochen_schreiben'), ('kraftstoff_wochen', 'kraftstoff_wochen_select'),
    ('kunden_katalog_preise', 'kunden_katalog_preise_schreiben'), ('kunden_katalog_preise', 'kunden_katalog_preise_select'), ('leistungsnachweise', 'leistungsnachweise_select'), ('ln_ablehnungen', 'ln_ablehnungen_select'),
    ('ln_ablehnungsgruende', 'ln_ablehnungsgruende_schreiben'), ('ln_ablehnungsgruende', 'ln_ablehnungsgruende_select'), ('ln_anfrage_empfaenger', 'ln_anfrage_empfaenger_schreiben'), ('ln_anfrage_empfaenger', 'ln_anfrage_empfaenger_select'),
    ('ln_anfrage_mahnungen', 'ln_anfrage_mahnungen_schreiben'), ('ln_anfrage_mahnungen', 'ln_anfrage_mahnungen_select'), ('ln_anfragen', 'ln_anfragen_schreiben'), ('ln_anfragen', 'ln_anfragen_select'),
    ('ln_baustellen', 'ln_baustellen_select'), ('ln_dateien', 'ln_dateien_schreiben'), ('ln_dateien', 'ln_dateien_select'), ('ln_entscheidungen', 'ln_entscheidungen_schreiben'),
    ('ln_entscheidungen', 'ln_entscheidungen_select'), ('ln_klaerung_dateien', 'ln_klaerung_dateien_schreiben'), ('ln_klaerung_dateien', 'ln_klaerung_dateien_select'), ('ln_klaerungen', 'ln_klaerungen_antworten'),
    ('ln_klaerungen', 'ln_klaerungen_schreiben'), ('ln_klaerungen', 'ln_klaerungen_select'), ('ln_postfach_abschluesse', 'ln_postfach_abschluesse_schreiben'), ('ln_postfach_abschluesse', 'ln_postfach_abschluesse_select'),
    ('ln_schichten', 'ln_schichten_select'), ('ln_zeitraum_freigaben', 'ln_zeitraum_freigaben_schreiben'), ('ln_zeitraum_freigaben', 'ln_zeitraum_freigaben_select'), ('lohn_abrechnungen', 'lohn_abrechnungen_insert'),
    ('lohn_abrechnungen', 'lohn_abrechnungen_select'), ('lohn_abrechnungen', 'lohn_abrechnungen_update'), ('ma_bewertung_ereignisse', 'ma_bewertung_schreiben'), ('ma_bewertung_ereignisse', 'ma_bewertung_select'),
    ('ma_dokumente', 'ma_dokumente_schreiben'), ('ma_dokumente', 'ma_dokumente_select'), ('ma_funktionen', 'ma_funktionen_schreiben'), ('ma_funktionen', 'ma_funktionen_select'),
    ('ma_konten', 'ma_konten_select'), ('ma_konto_bewegungen', 'ma_konto_bewegungen_select'), ('ma_nachweise', 'ma_nachweise_schreiben'), ('ma_nachweise', 'ma_nachweise_select'),
    ('ma_noten_vorschlaege', 'ma_noten_vorschlaege_schreiben'), ('ma_noten_vorschlaege', 'ma_noten_vorschlaege_select'), ('ma_verfuegbarkeit', 'ma_verfuegbarkeit_eigene'), ('ma_verfuegbarkeit', 'ma_verfuegbarkeit_select'),
    ('ma_verfuegbarkeit', 'ma_verfuegbarkeit_verwaltung'), ('material_bestand', 'material_bestand_schreiben'), ('material_bestand', 'material_bestand_select'), ('material_bewegungen', 'material_bewegungen_delete'),
    ('material_bewegungen', 'material_bewegungen_insert'), ('material_bewegungen', 'material_bewegungen_select'), ('material_bewegungen', 'material_bewegungen_update'), ('material_journal', 'material_journal_insert'),
    ('material_journal', 'material_journal_select'), ('material_katalog', 'material_katalog_planen_insert'), ('material_katalog', 'material_katalog_schreiben'), ('material_katalog', 'material_katalog_select'),
    ('material_qr_kategorien', 'material_qr_schreiben'), ('material_qr_kategorien', 'material_qr_select'), ('material_rueckgaben', 'material_rueckgaben_einreichen'), ('material_rueckgaben', 'material_rueckgaben_loeschen'),
    ('material_rueckgaben', 'material_rueckgaben_pruefen'), ('material_rueckgaben', 'material_rueckgaben_select'), ('material_stammdaten_tombstones', 'material_tombstones_schreiben'), ('material_stammdaten_tombstones', 'material_tombstones_select'),
    ('material_vorschlag_entscheidungen', 'material_vorschlag_schreiben'), ('material_vorschlag_entscheidungen', 'material_vorschlag_select'), ('medizinisch_zugriffe', 'medizinisch_zugriffe_insert'), ('medizinisch_zugriffe', 'medizinisch_zugriffe_select'),
    ('mitarbeiter', 'mitarbeiter_migration_insert'), ('mitarbeiter', 'mitarbeiter_schreiben'), ('mitarbeiter', 'mitarbeiter_select'), ('mitteilungen', 'mitteilungen_insert'),
    ('mitteilungen', 'mitteilungen_select'), ('mitteilungen', 'mitteilungen_update'), ('monatsabschluesse', 'monatsabschluesse_kein_loeschen'), ('monatsabschluss_kennzahlen', 'monatsabschluss_kennzahlen_kein_loeschen'),
    ('monatsabschluss_verlauf', 'monatsabschluss_verlauf_kein_loeschen'), ('nachricht_lesungen', 'nachricht_lesungen_eigene'), ('nachricht_lesungen', 'nachricht_lesungen_select'), ('nachrichten', 'nachrichten_insert'),
    ('nachrichten', 'nachrichten_select'), ('nachrichten', 'nachrichten_update'), ('nachtraege', 'nachtraege_delete'), ('nachtraege', 'nachtraege_insert'),
    ('nachtraege', 'nachtraege_select'), ('nachtraege', 'nachtraege_update_einreichen'), ('nachtraege', 'nachtraege_update_entscheiden'), ('notation_regeln', 'notation_regeln_insert'),
    ('notation_regeln', 'notation_regeln_select'), ('notification_quittungen', 'notification_quittungen_eigene'), ('notifications', 'notifications_select'), ('notifications', 'notifications_update'),
    ('personalakte_dokumente', 'personalakte_dokumente_schreiben'), ('personalakte_dokumente', 'personalakte_dokumente_select'), ('plan_bloecke', 'plan_bloecke_delete'), ('plan_bloecke', 'plan_bloecke_insert'),
    ('plan_bloecke', 'plan_bloecke_select'), ('plan_bloecke', 'plan_bloecke_update'), ('plan_spalten_rechte', 'plan_spalten_rechte_schreiben'), ('plan_spalten_rechte', 'plan_spalten_rechte_select'),
    ('plan_wochen', 'plan_wochen_delete'), ('plan_wochen', 'plan_wochen_insert'), ('plan_wochen', 'plan_wochen_select'), ('plan_wochen', 'plan_wochen_update'),
    ('planungs_faelle', 'planungs_faelle_schreiben'), ('planungs_faelle', 'planungs_faelle_select'), ('presence', 'presence_delete'), ('presence', 'presence_insert'),
    ('presence', 'presence_select'), ('presence', 'presence_update'), ('profilbilder', 'profilbilder_schreiben'), ('profilbilder', 'profilbilder_select'),
    ('psa_artikel', 'psa_artikel_schreiben'), ('psa_artikel', 'psa_artikel_select'), ('psa_bestellungen', 'psa_bestellungen_schreiben'), ('psa_bestellungen', 'psa_bestellungen_select'),
    ('psa_quittungen', 'psa_quittungen_schreiben'), ('psa_quittungen', 'psa_quittungen_select'), ('push_subscriptions', 'push_subscriptions_eigene_lesen'), ('rechnung_handzuordnungen', 'rechnung_handzuordnungen_delete'),
    ('rechnung_handzuordnungen', 'rechnung_handzuordnungen_insert'), ('rechnung_handzuordnungen', 'rechnung_handzuordnungen_select'), ('rechnung_handzuordnungen', 'rechnung_handzuordnungen_update'), ('rechnung_register_importe', 'rechnung_register_importe_schreiben'),
    ('rechnung_register_importe', 'rechnung_register_importe_select'), ('rechnung_register_zeilen', 'rechnung_register_zeilen_schreiben'), ('rechnung_register_zeilen', 'rechnung_register_zeilen_select'), ('rechnung_zuordnungen', 'rechnung_zuordnungen_select'),
    ('rechnungen', 'rechnungen_insert'), ('rechnungen', 'rechnungen_select'), ('reset_protokolle', 'reset_protokolle_select'), ('role_permissions', 'role_permissions_schreiben'),
    ('role_permissions', 'role_permissions_select'), ('sakra_kanal_dateien', 'sakra_kanal_dateien_schreiben'), ('sakra_kanal_dateien', 'sakra_kanal_dateien_select'), ('sakra_kanal_empfaenger', 'sakra_kanal_empfaenger_schreiben'),
    ('sakra_kanal_empfaenger', 'sakra_kanal_empfaenger_select'), ('sakra_kanal_lesungen', 'sakra_kanal_lesungen_eigene'), ('sakra_kanal_lesungen', 'sakra_kanal_lesungen_eigene_loeschen'), ('sakra_kanal_lesungen', 'sakra_kanal_lesungen_select'),
    ('sakra_kanal_nachrichten', 'sakra_kanal_nachrichten_insert'), ('sakra_kanal_nachrichten', 'sakra_kanal_nachrichten_pinnen'), ('sakra_kanal_nachrichten', 'sakra_kanal_nachrichten_select'), ('schicht_bestaetigungen', 'schicht_bestaetigungen_delete'),
    ('schicht_bestaetigungen', 'schicht_bestaetigungen_insert'), ('schicht_bestaetigungen', 'schicht_bestaetigungen_select'), ('schicht_bestaetigungen', 'schicht_bestaetigungen_update'), ('schicht_zeilen', 'schicht_zeilen_delete'),
    ('schicht_zeilen', 'schicht_zeilen_insert'), ('schicht_zeilen', 'schicht_zeilen_select'), ('schicht_zeilen', 'schicht_zeilen_update'), ('schichten', 'schichten_delete'),
    ('schichten', 'schichten_insert'), ('schichten', 'schichten_select'), ('schichten', 'schichten_update'), ('schulungen', 'schulungen_eigene_select'),
    ('schulungen', 'schulungen_schreiben'), ('schulungen', 'schulungen_select'), ('sentinelle_konstate', 'sentinelle_konstate_select'), ('showroom_antworten', 'showroom_antworten_insert'),
    ('showroom_antworten', 'showroom_antworten_select'), ('showroom_antworten', 'showroom_antworten_update'), ('showroom_beitraege', 'showroom_beitraege_insert'), ('showroom_beitraege', 'showroom_beitraege_select'),
    ('showroom_beitraege', 'showroom_beitraege_update'), ('sicherungen', 'sicherungen_select'), ('sonstige_antraege', 'sonstige_antraege_insert'), ('sonstige_antraege', 'sonstige_antraege_select'),
    ('sonstige_antraege', 'sonstige_antraege_update'), ('statistik_wirtschaftsregeln', 'statistik_wirtschaftsregeln_schreiben'), ('statistik_wirtschaftsregeln', 'statistik_wirtschaftsregeln_select'), ('stellungnahme_antworten', 'stellungnahme_antworten_eigene'),
    ('stellungnahme_antworten', 'stellungnahme_antworten_erfassen'), ('stellungnahme_antworten', 'stellungnahme_antworten_select'), ('stellungnahme_verursacher', 'stellungnahme_verursacher_schreiben'), ('stellungnahme_verursacher', 'stellungnahme_verursacher_select'),
    ('stellungnahmen', 'stellungnahmen_schreiben'), ('stellungnahmen', 'stellungnahmen_select'), ('steuerfall_antworten', 'steuerfall_antworten_insert'), ('steuerfall_antworten', 'steuerfall_antworten_select'),
    ('tabellen_klassen', 'tabellen_klassen_select'), ('tankbeleg_zuordnungen', 'tankbeleg_zuordnungen_schreiben'), ('tankbeleg_zuordnungen', 'tankbeleg_zuordnungen_select'), ('tankbelege', 'tankbelege_ln_select'),
    ('tankbelege', 'tankbelege_select'), ('todos', 'todos_delete'), ('todos', 'todos_insert_selbst'), ('todos', 'todos_insert_zuweisen'),
    ('todos', 'todos_select'), ('todos', 'todos_update'), ('unterkuenfte', 'unterkuenfte_schreiben'), ('unterkuenfte', 'unterkuenfte_select'),
    ('unterkunft_belegungen', 'unterkunft_belegungen_schreiben'), ('unterkunft_belegungen', 'unterkunft_belegungen_select'), ('unterkunft_betten', 'unterkunft_betten_schreiben'), ('unterkunft_betten', 'unterkunft_betten_select'),
    ('unterkunft_regeln', 'unterkunft_regeln_schreiben'), ('unterkunft_regeln', 'unterkunft_regeln_select'), ('unterkunft_vertraege', 'unterkunft_vertraege_insert'), ('unterkunft_vertraege', 'unterkunft_vertraege_select'),
    ('unterkunft_vertraege', 'unterkunft_vertraege_update'), ('unterkunft_zahlungen', 'unterkunft_zahlungen_schreiben'), ('unterkunft_zahlungen', 'unterkunft_zahlungen_select'), ('unterkunft_zahlungseingaenge', 'unterkunft_zahlungseingaenge_schreiben'),
    ('unterkunft_zahlungseingaenge', 'unterkunft_zahlungseingaenge_select'), ('unterkunft_zuordnungen', 'unterkunft_zuordnungen_schreiben'), ('unterkunft_zuordnungen', 'unterkunft_zuordnungen_select'), ('urlaub_buchungen', 'urlaub_buchungen_schreiben'),
    ('urlaub_buchungen', 'urlaub_buchungen_select'), ('urlaub_freigaben', 'urlaub_freigaben_anfordern'), ('urlaub_freigaben', 'urlaub_freigaben_entscheiden'), ('urlaub_freigaben', 'urlaub_freigaben_select'),
    ('urlaub_konto', 'urlaub_konto_schreiben'), ('urlaub_konto', 'urlaub_konto_select'), ('whatsapp_rueckmeldungen', 'whatsapp_rueckmeldungen_delete'), ('whatsapp_rueckmeldungen', 'whatsapp_rueckmeldungen_insert'),
    ('whatsapp_rueckmeldungen', 'whatsapp_rueckmeldungen_select'), ('whatsapp_rueckmeldungen', 'whatsapp_rueckmeldungen_update'), ('wiederherstellung_abbrueche', 'wiederherstellung_abbrueche_select'), ('wochen_abschluesse', 'wochen_abschluesse_kein_loeschen'),
    ('wochen_abschluss_verlauf', 'wochen_abschluss_verlauf_kein_loeschen'), ('wochen_bestaetigungen', 'wochen_bestaetigungen_schreiben'), ('wochen_bestaetigungen', 'wochen_bestaetigungen_select'), ('wochenplan_versand', 'wochenplan_versand_schreiben'),
    ('wochenplan_versand', 'wochenplan_versand_select'), ('zeitbefunde', 'zeitbefunde_schreiben'), ('zeitbefunde', 'zeitbefunde_select'), ('ziele', 'ziele_rueckmeldung'),
    ('ziele', 'ziele_schreiben'), ('ziele', 'ziele_select'), ('zuweisungen', 'zuweisungen_delete'), ('zuweisungen', 'zuweisungen_insert'),
    ('zuweisungen', 'zuweisungen_select'), ('zuweisungen', 'zuweisungen_update')
)
select pp.tablename as tabelle, pp.policyname as policy, pp.cmd, pp.roles::text as rollen
  from pg_policies pp
  left join soll s on s.tabelle = pp.tablename and s.policy = pp.policyname
 where pp.schemaname = 'public' and s.policy is null
 order by 1, 2;

-- SONDE 13 — la COMMANDE de chaque policy a-t-elle dérivé ? (select devenu all, etc.)
-- attendu : 0 ligne. Une ligne = une policy présente des deux côtés mais qui n'ouvre plus
-- attendu :           le même geste. Un `select` devenu `all` est une écriture offerte.
-- source  : INVENTAIRE-ATTENDU.md §5, colonne « cmd »
with soll(tabelle, policy, cmd) as (values
    ('akten', 'akten_schreiben', 'ALL'), ('akten', 'akten_select', 'SELECT'), ('anschlaege', 'anschlaege_delete', 'DELETE'), ('anschlaege', 'anschlaege_insert', 'INSERT'),
    ('anschlaege', 'anschlaege_select', 'SELECT'), ('anschlaege', 'anschlaege_update', 'UPDATE'), ('anschlag_lesungen', 'anschlag_lesungen_insert', 'INSERT'), ('anschlag_lesungen', 'anschlag_lesungen_select', 'SELECT'),
    ('ansprechpartner', 'ansprechpartner_schreiben', 'ALL'), ('ansprechpartner', 'ansprechpartner_select', 'SELECT'), ('anwesenheit_befunde', 'anwesenheit_befunde_leitung', 'ALL'), ('anwesenheit_befunde', 'anwesenheit_befunde_sakra_insert', 'INSERT'),
    ('anwesenheit_befunde', 'anwesenheit_befunde_sakra_update', 'UPDATE'), ('anwesenheit_befunde', 'anwesenheit_befunde_select', 'SELECT'), ('anwesenheit_selbstmeldungen', 'anwesenheit_selbst_eigene', 'ALL'), ('anwesenheit_selbstmeldungen', 'anwesenheit_selbst_select', 'SELECT'),
    ('anzeige_standard', 'anzeige_standard_lesen', 'SELECT'), ('app_config', 'app_config_schreiben', 'ALL'), ('app_config', 'app_config_select', 'SELECT'), ('app_state', 'app_state_aendern', 'UPDATE'),
    ('app_state', 'app_state_einfuegen', 'INSERT'), ('app_state', 'app_state_lesen', 'SELECT'), ('app_state_signal', 'app_state_signal_lesen', 'SELECT'), ('ausgangsdokumente', 'ausgangsdokumente_schreiben', 'ALL'),
    ('ausgangsdokumente', 'ausgangsdokumente_select', 'SELECT'), ('bareme', 'bareme_unveraenderlich', 'UPDATE'), ('baustellen', 'baustellen_schreiben', 'ALL'), ('baustellen', 'baustellen_select', 'SELECT'),
    ('baustellen_fotos', 'baustellen_fotos_schreiben', 'ALL'), ('baustellen_fotos', 'baustellen_fotos_select', 'SELECT'), ('baustellen_hinweise', 'baustellen_hinweise_delete', 'DELETE'), ('baustellen_hinweise', 'baustellen_hinweise_insert', 'INSERT'),
    ('baustellen_hinweise', 'baustellen_hinweise_select', 'SELECT'), ('baustellen_hinweise', 'baustellen_hinweise_update', 'UPDATE'), ('baustellen_loeschlaeufe', 'baustellen_loeschlaeufe_select', 'SELECT'), ('baustellen_loeschungen', 'baustellen_loeschungen_select', 'SELECT'),
    ('berichte', 'berichte_delete', 'DELETE'), ('berichte', 'berichte_insert', 'INSERT'), ('berichte', 'berichte_select', 'SELECT'), ('berichte', 'berichte_update', 'UPDATE'),
    ('bestaetigung_erinnerungen', 'bestaetigung_erinnerungen_schreiben', 'ALL'), ('bestaetigung_erinnerungen', 'bestaetigung_erinnerungen_select', 'SELECT'), ('buero_abschluss_verlauf', 'buero_abschluss_verlauf_kein_loeschen', 'DELETE'), ('buero_monatsabschluss', 'buero_monatsabschluss_kein_loeschen', 'DELETE'),
    ('checkin_korrekturen', 'checkin_korrekturen_insert', 'INSERT'), ('checkin_korrekturen', 'checkin_korrekturen_select', 'SELECT'), ('checkins', 'checkins_insert', 'INSERT'), ('checkins', 'checkins_select', 'SELECT'),
    ('datei_bearbeitung', 'datei_bearbeitung_schreiben', 'ALL'), ('datei_bearbeitung', 'datei_bearbeitung_select', 'SELECT'), ('dateien', 'dateien_insert', 'INSERT'), ('dateien', 'dateien_select', 'SELECT'),
    ('dateien', 'dateien_select_eigenes_portrait', 'SELECT'), ('datencenter_ansicht', 'datencenter_ansicht_eigen', 'ALL'), ('datencenter_dokument_overlay', 'datencenter_overlay_schreiben', 'ALL'), ('datencenter_dokument_overlay', 'datencenter_overlay_select', 'SELECT'),
    ('distanz_matrix', 'distanz_matrix_schreiben', 'ALL'), ('distanz_matrix', 'distanz_matrix_select', 'SELECT'), ('divergenz_marken', 'divergenz_marken_select', 'SELECT'), ('dokument_archiv', 'dokument_archiv_schreiben', 'ALL'),
    ('dokument_archiv', 'dokument_archiv_select', 'SELECT'), ('dokument_typen', 'dokument_typen_schreiben', 'ALL'), ('dokument_typen', 'dokument_typen_select', 'SELECT'), ('dokumentation_schwellen', 'dokumentation_schwellen_schreiben', 'ALL'),
    ('dokumentation_schwellen', 'dokumentation_schwellen_select', 'SELECT'), ('dokumentkatalog', 'dokumentkatalog_schreiben', 'ALL'), ('dokumentkatalog', 'dokumentkatalog_select', 'SELECT'), ('dokumentregister', 'dokumentregister_schreiben', 'ALL'),
    ('dokumentregister', 'dokumentregister_select', 'SELECT'), ('dokumentregister_zeiger', 'dokumentregister_zeiger_schreiben', 'ALL'), ('dokumentregister_zeiger', 'dokumentregister_zeiger_select', 'SELECT'), ('durchfuehrung_befunde', 'durchfuehrung_befunde_schreiben', 'ALL'),
    ('durchfuehrung_befunde', 'durchfuehrung_befunde_select', 'SELECT'), ('einsatz_kontrollen', 'einsatz_kontrollen_schreiben', 'ALL'), ('einsatz_kontrollen', 'einsatz_kontrollen_select', 'SELECT'), ('erinnerungen', 'erinnerungen_select', 'SELECT'),
    ('event_log', 'event_log_select', 'SELECT'), ('event_log_default', 'event_log_select', 'SELECT'), ('fahrgemeinschaft_fahrt_mitfahrer', 'fg_fahrt_mitfahrer_schreiben', 'ALL'), ('fahrgemeinschaft_fahrt_mitfahrer', 'fg_fahrt_mitfahrer_select', 'SELECT'),
    ('fahrgemeinschaft_fahrten', 'fg_fahrten_schreiben', 'ALL'), ('fahrgemeinschaft_fahrten', 'fg_fahrten_select', 'SELECT'), ('fahrgemeinschaft_probleme', 'fg_probleme_schreiben', 'ALL'), ('fahrgemeinschaft_probleme', 'fg_probleme_select', 'SELECT'),
    ('fahrgemeinschaft_regeln', 'fg_regeln_schreiben', 'ALL'), ('fahrgemeinschaft_regeln', 'fg_regeln_select', 'SELECT'), ('fahrgemeinschaft_teilnehmer', 'fg_teilnehmer_eigene_zusage', 'UPDATE'), ('fahrgemeinschaft_teilnehmer', 'fg_teilnehmer_schreiben', 'ALL'),
    ('fahrgemeinschaft_teilnehmer', 'fg_teilnehmer_select', 'SELECT'), ('fahrgemeinschaft_vorschlaege', 'fg_vorschlaege_schreiben', 'ALL'), ('fahrgemeinschaft_vorschlaege', 'fg_vorschlaege_select', 'SELECT'), ('fahrgemeinschaften', 'fahrgemeinschaften_schreiben', 'ALL'),
    ('fahrgemeinschaften', 'fahrgemeinschaften_select', 'SELECT'), ('fahrzeug_anfragen', 'fahrzeug_anfragen_insert', 'INSERT'), ('fahrzeug_anfragen', 'fahrzeug_anfragen_select', 'SELECT'), ('fahrzeug_anfragen', 'fahrzeug_anfragen_update', 'UPDATE'),
    ('fahrzeug_dokumente', 'fahrzeug_dokumente_schreiben', 'ALL'), ('fahrzeug_dokumente', 'fahrzeug_dokumente_select', 'SELECT'), ('fahrzeug_ereignisse', 'fahrzeug_ereignisse_schreiben', 'ALL'), ('fahrzeug_ereignisse', 'fahrzeug_ereignisse_select', 'SELECT'),
    ('fahrzeug_kosten', 'fahrzeug_kosten_schreiben', 'ALL'), ('fahrzeug_kosten', 'fahrzeug_kosten_select', 'SELECT'), ('fahrzeug_protokolle', 'fahrzeug_protokolle_insert', 'INSERT'), ('fahrzeug_protokolle', 'fahrzeug_protokolle_select', 'SELECT'),
    ('fahrzeug_versicherungen', 'fahrzeug_versicherungen_schreiben', 'ALL'), ('fahrzeug_versicherungen', 'fahrzeug_versicherungen_select', 'SELECT'), ('fahrzeug_zuordnungen', 'fahrzeug_zuordnungen_schreiben', 'ALL'), ('fahrzeug_zuordnungen', 'fahrzeug_zuordnungen_select', 'SELECT'),
    ('fahrzeuge', 'fahrzeuge_schreiben', 'ALL'), ('fahrzeuge', 'fahrzeuge_select', 'SELECT'), ('finanz_ausgaben', 'finanz_ausgaben_delete', 'DELETE'), ('finanz_ausgaben', 'finanz_ausgaben_insert', 'INSERT'),
    ('finanz_ausgaben', 'finanz_ausgaben_select', 'SELECT'), ('finanz_ausgaben', 'finanz_ausgaben_update', 'UPDATE'), ('fuehrerscheine', 'fuehrerscheine_schreiben', 'ALL'), ('fuehrerscheine', 'fuehrerscheine_select', 'SELECT'),
    ('interne_post', 'interne_post_insert', 'INSERT'), ('interne_post', 'interne_post_select', 'SELECT'), ('interne_post_empfaenger', 'interne_post_empfaenger_insert', 'INSERT'), ('interne_post_empfaenger', 'interne_post_empfaenger_lesung', 'UPDATE'),
    ('interne_post_empfaenger', 'interne_post_empfaenger_select', 'SELECT'), ('ist_zeiten', 'ist_zeiten_eigene', 'INSERT'), ('ist_zeiten', 'ist_zeiten_eigene_update', 'UPDATE'), ('ist_zeiten', 'ist_zeiten_leitung', 'ALL'),
    ('ist_zeiten', 'ist_zeiten_select', 'SELECT'), ('kaskade_zweige', 'kaskade_zweige_select', 'SELECT'), ('kaskaden', 'kaskaden_select', 'SELECT'), ('konversation_teilnehmer', 'konversation_teilnehmer_lesung', 'UPDATE'),
    ('konversation_teilnehmer', 'konversation_teilnehmer_select', 'SELECT'), ('konversationen', 'konversationen_select', 'SELECT'), ('kosten_positionen', 'kosten_positionen_schreiben', 'ALL'), ('kosten_positionen', 'kosten_positionen_select', 'SELECT'),
    ('kosten_zuordnungen', 'kosten_zuordnungen_select', 'SELECT'), ('kostenmodell_saetze', 'kostenmodell_saetze_delete', 'DELETE'), ('kostenmodell_saetze', 'kostenmodell_saetze_insert', 'INSERT'), ('kostenmodell_saetze', 'kostenmodell_saetze_select', 'SELECT'),
    ('kostenmodell_saetze', 'kostenmodell_saetze_update', 'UPDATE'), ('kraftstoff_anfragen', 'kraftstoff_anfragen_select', 'SELECT'), ('kraftstoff_belegverluste', 'kraftstoff_belegverluste_schreiben', 'ALL'), ('kraftstoff_belegverluste', 'kraftstoff_belegverluste_select', 'SELECT'),
    ('kraftstoff_lohnabzuege', 'kraftstoff_lohnabzuege_schreiben', 'ALL'), ('kraftstoff_lohnabzuege', 'kraftstoff_lohnabzuege_select', 'SELECT'), ('kraftstoff_nachrichten', 'kraftstoff_nachrichten_insert', 'INSERT'), ('kraftstoff_nachrichten', 'kraftstoff_nachrichten_select', 'SELECT'),
    ('kraftstoff_rueckzahlungen', 'kraftstoff_rueckzahlungen_schreiben', 'ALL'), ('kraftstoff_rueckzahlungen', 'kraftstoff_rueckzahlungen_select', 'SELECT'), ('kraftstoff_tageskosten', 'kraftstoff_tageskosten_schreiben', 'ALL'), ('kraftstoff_tageskosten', 'kraftstoff_tageskosten_select', 'SELECT'),
    ('kraftstoff_transaktionen', 'kraftstoff_transaktionen_select', 'SELECT'), ('kraftstoff_umwege', 'kraftstoff_umwege_select', 'SELECT'), ('kraftstoff_wochen', 'kraftstoff_wochen_schreiben', 'ALL'), ('kraftstoff_wochen', 'kraftstoff_wochen_select', 'SELECT'),
    ('kunden_katalog_preise', 'kunden_katalog_preise_schreiben', 'ALL'), ('kunden_katalog_preise', 'kunden_katalog_preise_select', 'SELECT'), ('leistungsnachweise', 'leistungsnachweise_select', 'SELECT'), ('ln_ablehnungen', 'ln_ablehnungen_select', 'SELECT'),
    ('ln_ablehnungsgruende', 'ln_ablehnungsgruende_schreiben', 'ALL'), ('ln_ablehnungsgruende', 'ln_ablehnungsgruende_select', 'SELECT'), ('ln_anfrage_empfaenger', 'ln_anfrage_empfaenger_schreiben', 'ALL'), ('ln_anfrage_empfaenger', 'ln_anfrage_empfaenger_select', 'SELECT'),
    ('ln_anfrage_mahnungen', 'ln_anfrage_mahnungen_schreiben', 'ALL'), ('ln_anfrage_mahnungen', 'ln_anfrage_mahnungen_select', 'SELECT'), ('ln_anfragen', 'ln_anfragen_schreiben', 'ALL'), ('ln_anfragen', 'ln_anfragen_select', 'SELECT'),
    ('ln_baustellen', 'ln_baustellen_select', 'SELECT'), ('ln_dateien', 'ln_dateien_schreiben', 'ALL'), ('ln_dateien', 'ln_dateien_select', 'SELECT'), ('ln_entscheidungen', 'ln_entscheidungen_schreiben', 'ALL'),
    ('ln_entscheidungen', 'ln_entscheidungen_select', 'SELECT'), ('ln_klaerung_dateien', 'ln_klaerung_dateien_schreiben', 'ALL'), ('ln_klaerung_dateien', 'ln_klaerung_dateien_select', 'SELECT'), ('ln_klaerungen', 'ln_klaerungen_antworten', 'UPDATE'),
    ('ln_klaerungen', 'ln_klaerungen_schreiben', 'ALL'), ('ln_klaerungen', 'ln_klaerungen_select', 'SELECT'), ('ln_postfach_abschluesse', 'ln_postfach_abschluesse_schreiben', 'ALL'), ('ln_postfach_abschluesse', 'ln_postfach_abschluesse_select', 'SELECT'),
    ('ln_schichten', 'ln_schichten_select', 'SELECT'), ('ln_zeitraum_freigaben', 'ln_zeitraum_freigaben_schreiben', 'ALL'), ('ln_zeitraum_freigaben', 'ln_zeitraum_freigaben_select', 'SELECT'), ('lohn_abrechnungen', 'lohn_abrechnungen_insert', 'INSERT'),
    ('lohn_abrechnungen', 'lohn_abrechnungen_select', 'SELECT'), ('lohn_abrechnungen', 'lohn_abrechnungen_update', 'UPDATE'), ('ma_bewertung_ereignisse', 'ma_bewertung_schreiben', 'ALL'), ('ma_bewertung_ereignisse', 'ma_bewertung_select', 'SELECT'),
    ('ma_dokumente', 'ma_dokumente_schreiben', 'ALL'), ('ma_dokumente', 'ma_dokumente_select', 'SELECT'), ('ma_funktionen', 'ma_funktionen_schreiben', 'ALL'), ('ma_funktionen', 'ma_funktionen_select', 'SELECT'),
    ('ma_konten', 'ma_konten_select', 'SELECT'), ('ma_konto_bewegungen', 'ma_konto_bewegungen_select', 'SELECT'), ('ma_nachweise', 'ma_nachweise_schreiben', 'ALL'), ('ma_nachweise', 'ma_nachweise_select', 'SELECT'),
    ('ma_noten_vorschlaege', 'ma_noten_vorschlaege_schreiben', 'ALL'), ('ma_noten_vorschlaege', 'ma_noten_vorschlaege_select', 'SELECT'), ('ma_verfuegbarkeit', 'ma_verfuegbarkeit_eigene', 'ALL'), ('ma_verfuegbarkeit', 'ma_verfuegbarkeit_select', 'SELECT'),
    ('ma_verfuegbarkeit', 'ma_verfuegbarkeit_verwaltung', 'ALL'), ('material_bestand', 'material_bestand_schreiben', 'ALL'), ('material_bestand', 'material_bestand_select', 'SELECT'), ('material_bewegungen', 'material_bewegungen_delete', 'DELETE'),
    ('material_bewegungen', 'material_bewegungen_insert', 'INSERT'), ('material_bewegungen', 'material_bewegungen_select', 'SELECT'), ('material_bewegungen', 'material_bewegungen_update', 'UPDATE'), ('material_journal', 'material_journal_insert', 'INSERT'),
    ('material_journal', 'material_journal_select', 'SELECT'), ('material_katalog', 'material_katalog_planen_insert', 'INSERT'), ('material_katalog', 'material_katalog_schreiben', 'ALL'), ('material_katalog', 'material_katalog_select', 'SELECT'),
    ('material_qr_kategorien', 'material_qr_schreiben', 'ALL'), ('material_qr_kategorien', 'material_qr_select', 'SELECT'), ('material_rueckgaben', 'material_rueckgaben_einreichen', 'INSERT'), ('material_rueckgaben', 'material_rueckgaben_loeschen', 'DELETE'),
    ('material_rueckgaben', 'material_rueckgaben_pruefen', 'UPDATE'), ('material_rueckgaben', 'material_rueckgaben_select', 'SELECT'), ('material_stammdaten_tombstones', 'material_tombstones_schreiben', 'ALL'), ('material_stammdaten_tombstones', 'material_tombstones_select', 'SELECT'),
    ('material_vorschlag_entscheidungen', 'material_vorschlag_schreiben', 'ALL'), ('material_vorschlag_entscheidungen', 'material_vorschlag_select', 'SELECT'), ('medizinisch_zugriffe', 'medizinisch_zugriffe_insert', 'INSERT'), ('medizinisch_zugriffe', 'medizinisch_zugriffe_select', 'SELECT'),
    ('mitarbeiter', 'mitarbeiter_migration_insert', 'INSERT'), ('mitarbeiter', 'mitarbeiter_schreiben', 'ALL'), ('mitarbeiter', 'mitarbeiter_select', 'SELECT'), ('mitteilungen', 'mitteilungen_insert', 'INSERT'),
    ('mitteilungen', 'mitteilungen_select', 'SELECT'), ('mitteilungen', 'mitteilungen_update', 'UPDATE'), ('monatsabschluesse', 'monatsabschluesse_kein_loeschen', 'DELETE'), ('monatsabschluss_kennzahlen', 'monatsabschluss_kennzahlen_kein_loeschen', 'DELETE'),
    ('monatsabschluss_verlauf', 'monatsabschluss_verlauf_kein_loeschen', 'DELETE'), ('nachricht_lesungen', 'nachricht_lesungen_eigene', 'ALL'), ('nachricht_lesungen', 'nachricht_lesungen_select', 'SELECT'), ('nachrichten', 'nachrichten_insert', 'INSERT'),
    ('nachrichten', 'nachrichten_select', 'SELECT'), ('nachrichten', 'nachrichten_update', 'UPDATE'), ('nachtraege', 'nachtraege_delete', 'DELETE'), ('nachtraege', 'nachtraege_insert', 'INSERT'),
    ('nachtraege', 'nachtraege_select', 'SELECT'), ('nachtraege', 'nachtraege_update_einreichen', 'UPDATE'), ('nachtraege', 'nachtraege_update_entscheiden', 'UPDATE'), ('notation_regeln', 'notation_regeln_insert', 'INSERT'),
    ('notation_regeln', 'notation_regeln_select', 'SELECT'), ('notification_quittungen', 'notification_quittungen_eigene', 'ALL'), ('notifications', 'notifications_select', 'SELECT'), ('notifications', 'notifications_update', 'UPDATE'),
    ('personalakte_dokumente', 'personalakte_dokumente_schreiben', 'ALL'), ('personalakte_dokumente', 'personalakte_dokumente_select', 'SELECT'), ('plan_bloecke', 'plan_bloecke_delete', 'DELETE'), ('plan_bloecke', 'plan_bloecke_insert', 'INSERT'),
    ('plan_bloecke', 'plan_bloecke_select', 'SELECT'), ('plan_bloecke', 'plan_bloecke_update', 'UPDATE'), ('plan_spalten_rechte', 'plan_spalten_rechte_schreiben', 'ALL'), ('plan_spalten_rechte', 'plan_spalten_rechte_select', 'SELECT'),
    ('plan_wochen', 'plan_wochen_delete', 'DELETE'), ('plan_wochen', 'plan_wochen_insert', 'INSERT'), ('plan_wochen', 'plan_wochen_select', 'SELECT'), ('plan_wochen', 'plan_wochen_update', 'UPDATE'),
    ('planungs_faelle', 'planungs_faelle_schreiben', 'ALL'), ('planungs_faelle', 'planungs_faelle_select', 'SELECT'), ('presence', 'presence_delete', 'DELETE'), ('presence', 'presence_insert', 'INSERT'),
    ('presence', 'presence_select', 'SELECT'), ('presence', 'presence_update', 'UPDATE'), ('profilbilder', 'profilbilder_schreiben', 'ALL'), ('profilbilder', 'profilbilder_select', 'SELECT'),
    ('psa_artikel', 'psa_artikel_schreiben', 'ALL'), ('psa_artikel', 'psa_artikel_select', 'SELECT'), ('psa_bestellungen', 'psa_bestellungen_schreiben', 'ALL'), ('psa_bestellungen', 'psa_bestellungen_select', 'SELECT'),
    ('psa_quittungen', 'psa_quittungen_schreiben', 'ALL'), ('psa_quittungen', 'psa_quittungen_select', 'SELECT'), ('push_subscriptions', 'push_subscriptions_eigene_lesen', 'SELECT'), ('rechnung_handzuordnungen', 'rechnung_handzuordnungen_delete', 'DELETE'),
    ('rechnung_handzuordnungen', 'rechnung_handzuordnungen_insert', 'INSERT'), ('rechnung_handzuordnungen', 'rechnung_handzuordnungen_select', 'SELECT'), ('rechnung_handzuordnungen', 'rechnung_handzuordnungen_update', 'UPDATE'), ('rechnung_register_importe', 'rechnung_register_importe_schreiben', 'ALL'),
    ('rechnung_register_importe', 'rechnung_register_importe_select', 'SELECT'), ('rechnung_register_zeilen', 'rechnung_register_zeilen_schreiben', 'ALL'), ('rechnung_register_zeilen', 'rechnung_register_zeilen_select', 'SELECT'), ('rechnung_zuordnungen', 'rechnung_zuordnungen_select', 'SELECT'),
    ('rechnungen', 'rechnungen_insert', 'INSERT'), ('rechnungen', 'rechnungen_select', 'SELECT'), ('reset_protokolle', 'reset_protokolle_select', 'SELECT'), ('role_permissions', 'role_permissions_schreiben', 'ALL'),
    ('role_permissions', 'role_permissions_select', 'SELECT'), ('sakra_kanal_dateien', 'sakra_kanal_dateien_schreiben', 'ALL'), ('sakra_kanal_dateien', 'sakra_kanal_dateien_select', 'SELECT'), ('sakra_kanal_empfaenger', 'sakra_kanal_empfaenger_schreiben', 'ALL'),
    ('sakra_kanal_empfaenger', 'sakra_kanal_empfaenger_select', 'SELECT'), ('sakra_kanal_lesungen', 'sakra_kanal_lesungen_eigene', 'INSERT'), ('sakra_kanal_lesungen', 'sakra_kanal_lesungen_eigene_loeschen', 'DELETE'), ('sakra_kanal_lesungen', 'sakra_kanal_lesungen_select', 'SELECT'),
    ('sakra_kanal_nachrichten', 'sakra_kanal_nachrichten_insert', 'INSERT'), ('sakra_kanal_nachrichten', 'sakra_kanal_nachrichten_pinnen', 'UPDATE'), ('sakra_kanal_nachrichten', 'sakra_kanal_nachrichten_select', 'SELECT'), ('schicht_bestaetigungen', 'schicht_bestaetigungen_delete', 'DELETE'),
    ('schicht_bestaetigungen', 'schicht_bestaetigungen_insert', 'INSERT'), ('schicht_bestaetigungen', 'schicht_bestaetigungen_select', 'SELECT'), ('schicht_bestaetigungen', 'schicht_bestaetigungen_update', 'UPDATE'), ('schicht_zeilen', 'schicht_zeilen_delete', 'DELETE'),
    ('schicht_zeilen', 'schicht_zeilen_insert', 'INSERT'), ('schicht_zeilen', 'schicht_zeilen_select', 'SELECT'), ('schicht_zeilen', 'schicht_zeilen_update', 'UPDATE'), ('schichten', 'schichten_delete', 'DELETE'),
    ('schichten', 'schichten_insert', 'INSERT'), ('schichten', 'schichten_select', 'SELECT'), ('schichten', 'schichten_update', 'UPDATE'), ('schulungen', 'schulungen_eigene_select', 'SELECT'),
    ('schulungen', 'schulungen_schreiben', 'ALL'), ('schulungen', 'schulungen_select', 'SELECT'), ('sentinelle_konstate', 'sentinelle_konstate_select', 'SELECT'), ('showroom_antworten', 'showroom_antworten_insert', 'INSERT'),
    ('showroom_antworten', 'showroom_antworten_select', 'SELECT'), ('showroom_antworten', 'showroom_antworten_update', 'UPDATE'), ('showroom_beitraege', 'showroom_beitraege_insert', 'INSERT'), ('showroom_beitraege', 'showroom_beitraege_select', 'SELECT'),
    ('showroom_beitraege', 'showroom_beitraege_update', 'UPDATE'), ('sicherungen', 'sicherungen_select', 'SELECT'), ('sonstige_antraege', 'sonstige_antraege_insert', 'INSERT'), ('sonstige_antraege', 'sonstige_antraege_select', 'SELECT'),
    ('sonstige_antraege', 'sonstige_antraege_update', 'UPDATE'), ('statistik_wirtschaftsregeln', 'statistik_wirtschaftsregeln_schreiben', 'ALL'), ('statistik_wirtschaftsregeln', 'statistik_wirtschaftsregeln_select', 'SELECT'), ('stellungnahme_antworten', 'stellungnahme_antworten_eigene', 'INSERT'),
    ('stellungnahme_antworten', 'stellungnahme_antworten_erfassen', 'ALL'), ('stellungnahme_antworten', 'stellungnahme_antworten_select', 'SELECT'), ('stellungnahme_verursacher', 'stellungnahme_verursacher_schreiben', 'ALL'), ('stellungnahme_verursacher', 'stellungnahme_verursacher_select', 'SELECT'),
    ('stellungnahmen', 'stellungnahmen_schreiben', 'ALL'), ('stellungnahmen', 'stellungnahmen_select', 'SELECT'), ('steuerfall_antworten', 'steuerfall_antworten_insert', 'INSERT'), ('steuerfall_antworten', 'steuerfall_antworten_select', 'SELECT'),
    ('tabellen_klassen', 'tabellen_klassen_select', 'SELECT'), ('tankbeleg_zuordnungen', 'tankbeleg_zuordnungen_schreiben', 'ALL'), ('tankbeleg_zuordnungen', 'tankbeleg_zuordnungen_select', 'SELECT'), ('tankbelege', 'tankbelege_ln_select', 'SELECT'),
    ('tankbelege', 'tankbelege_select', 'SELECT'), ('todos', 'todos_delete', 'DELETE'), ('todos', 'todos_insert_selbst', 'INSERT'), ('todos', 'todos_insert_zuweisen', 'INSERT'),
    ('todos', 'todos_select', 'SELECT'), ('todos', 'todos_update', 'UPDATE'), ('unterkuenfte', 'unterkuenfte_schreiben', 'ALL'), ('unterkuenfte', 'unterkuenfte_select', 'SELECT'),
    ('unterkunft_belegungen', 'unterkunft_belegungen_schreiben', 'ALL'), ('unterkunft_belegungen', 'unterkunft_belegungen_select', 'SELECT'), ('unterkunft_betten', 'unterkunft_betten_schreiben', 'ALL'), ('unterkunft_betten', 'unterkunft_betten_select', 'SELECT'),
    ('unterkunft_regeln', 'unterkunft_regeln_schreiben', 'ALL'), ('unterkunft_regeln', 'unterkunft_regeln_select', 'SELECT'), ('unterkunft_vertraege', 'unterkunft_vertraege_insert', 'INSERT'), ('unterkunft_vertraege', 'unterkunft_vertraege_select', 'SELECT'),
    ('unterkunft_vertraege', 'unterkunft_vertraege_update', 'UPDATE'), ('unterkunft_zahlungen', 'unterkunft_zahlungen_schreiben', 'ALL'), ('unterkunft_zahlungen', 'unterkunft_zahlungen_select', 'SELECT'), ('unterkunft_zahlungseingaenge', 'unterkunft_zahlungseingaenge_schreiben', 'ALL'),
    ('unterkunft_zahlungseingaenge', 'unterkunft_zahlungseingaenge_select', 'SELECT'), ('unterkunft_zuordnungen', 'unterkunft_zuordnungen_schreiben', 'ALL'), ('unterkunft_zuordnungen', 'unterkunft_zuordnungen_select', 'SELECT'), ('urlaub_buchungen', 'urlaub_buchungen_schreiben', 'ALL'),
    ('urlaub_buchungen', 'urlaub_buchungen_select', 'SELECT'), ('urlaub_freigaben', 'urlaub_freigaben_anfordern', 'INSERT'), ('urlaub_freigaben', 'urlaub_freigaben_entscheiden', 'UPDATE'), ('urlaub_freigaben', 'urlaub_freigaben_select', 'SELECT'),
    ('urlaub_konto', 'urlaub_konto_schreiben', 'ALL'), ('urlaub_konto', 'urlaub_konto_select', 'SELECT'), ('whatsapp_rueckmeldungen', 'whatsapp_rueckmeldungen_delete', 'DELETE'), ('whatsapp_rueckmeldungen', 'whatsapp_rueckmeldungen_insert', 'INSERT'),
    ('whatsapp_rueckmeldungen', 'whatsapp_rueckmeldungen_select', 'SELECT'), ('whatsapp_rueckmeldungen', 'whatsapp_rueckmeldungen_update', 'UPDATE'), ('wiederherstellung_abbrueche', 'wiederherstellung_abbrueche_select', 'SELECT'), ('wochen_abschluesse', 'wochen_abschluesse_kein_loeschen', 'DELETE'),
    ('wochen_abschluss_verlauf', 'wochen_abschluss_verlauf_kein_loeschen', 'DELETE'), ('wochen_bestaetigungen', 'wochen_bestaetigungen_schreiben', 'ALL'), ('wochen_bestaetigungen', 'wochen_bestaetigungen_select', 'SELECT'), ('wochenplan_versand', 'wochenplan_versand_schreiben', 'ALL'),
    ('wochenplan_versand', 'wochenplan_versand_select', 'SELECT'), ('zeitbefunde', 'zeitbefunde_schreiben', 'ALL'), ('zeitbefunde', 'zeitbefunde_select', 'SELECT'), ('ziele', 'ziele_rueckmeldung', 'UPDATE'),
    ('ziele', 'ziele_schreiben', 'ALL'), ('ziele', 'ziele_select', 'SELECT'), ('zuweisungen', 'zuweisungen_delete', 'DELETE'), ('zuweisungen', 'zuweisungen_insert', 'INSERT'),
    ('zuweisungen', 'zuweisungen_select', 'SELECT'), ('zuweisungen', 'zuweisungen_update', 'UPDATE')
)
select s.tabelle, s.policy, s.cmd as soll_cmd, pp.cmd as ist_cmd
  from soll s
  join pg_policies pp
    on pp.schemaname = 'public' and pp.tablename = s.tabelle and pp.policyname = s.policy
 where upper(pp.cmd) <> s.cmd
 order by 1, 2;

-- SONDE 14 — les 202 triggers attendus : lesquels MANQUENT ?
-- attendu : 0 ligne. Une ligne = un trigger absent : la règle serveur ne se déclenche plus.
-- source  : INVENTAIRE-ATTENDU.md §6
with soll(tabelle, trigger) as (values
    ('anschlaege', 'trg_90_updated_at'), ('anschlaege', 'trg_99_audit'), ('anschlag_lesungen', 'trg_00_unveraenderlich'), ('ansprechpartner', 'trg_90_updated_at'),
    ('ansprechpartner', 'trg_99_audit'), ('app_config', 'trg_90_config_meta'), ('app_config', 'trg_99_audit'), ('app_state', 'app_state_override_trg'),
    ('app_state', 'app_state_schreibrechte_garde_trg'), ('app_state', 'trg_10_dokumentregel_wache'), ('app_state', 'trg_20_lohnklaerung_nur_die_antwort'), ('app_state', 'trg_90_app_state_signal'),
    ('baustellen', 'trg_90_updated_at'), ('baustellen', 'trg_99_audit'), ('baustellen_fotos', 'trg_90_updated_at'), ('baustellen_fotos', 'trg_99_audit'),
    ('baustellen_hinweise', 'trg_90_updated_at'), ('baustellen_hinweise', 'trg_99_audit'), ('berichte', 'trg_20_abteilung_rolle'), ('buero_zeiten', 'trg_10_monat_offen'),
    ('buero_zeiten', 'trg_11_freigabe_frei'), ('buero_zeiten', 'trg_12_kein_doppelter_tag'), ('checkins', 'trg_05_basis'), ('checkins', 'trg_99_audit'),
    ('datei_bearbeitung', 'trg_90_updated_at'), ('dateien', 'trg_04_basis'), ('dateien', 'trg_90_updated_at'), ('dateien', 'trg_99_audit'),
    ('dokument_archiv', 'trg_90_updated_at'), ('dokument_archiv', 'trg_99_audit'), ('dokument_typen', 'trg_90_updated_at'), ('dokument_typen', 'trg_99_audit'),
    ('erinnerungen', 'trg_50_tankbeleg_stufe'), ('erinnerungen', 'trg_90_updated_at'), ('fahrgemeinschaft_teilnehmer', 'trg_10_teilnehmer_schutz'), ('fahrzeug_anfragen', 'trg_04_created_by'),
    ('fahrzeug_anfragen', 'trg_99_audit'), ('fahrzeug_dokumente', 'trg_04_created_by'), ('fahrzeug_dokumente', 'trg_99_audit'), ('fahrzeug_ereignisse', 'trg_04_created_by'),
    ('fahrzeug_ereignisse', 'trg_90_updated_at'), ('fahrzeug_ereignisse', 'trg_99_audit'), ('fahrzeug_kosten', 'trg_04_created_by'), ('fahrzeug_kosten', 'trg_90_updated_at'),
    ('fahrzeug_kosten', 'trg_99_audit'), ('fahrzeug_protokolle', 'trg_00_unveraenderlich'), ('fahrzeug_protokolle', 'trg_04_created_by'), ('fahrzeug_protokolle', 'trg_99_audit'),
    ('fahrzeug_versicherungen', 'trg_04_created_by'), ('fahrzeug_versicherungen', 'trg_90_updated_at'), ('fahrzeug_versicherungen', 'trg_99_audit'), ('fahrzeug_zuordnungen', 'trg_99_audit'),
    ('fahrzeuge', 'trg_04_created_by'), ('fahrzeuge', 'trg_50_zuordnung'), ('fahrzeuge', 'trg_90_updated_at'), ('fahrzeuge', 'trg_99_audit'),
    ('finanz_ausgaben', 'trg_90_updated_at'), ('finanz_ausgaben', 'trg_99_audit'), ('fuehrerscheine', 'trg_90_updated_at'), ('fuehrerscheine', 'trg_99_audit'),
    ('geo_cache', 'trg_90_updated_at'), ('interne_post', 'trg_04_basis'), ('interne_post', 'trg_90_updated_at'), ('kaskade_zweige', 'trg_90_updated_at'),
    ('kaskaden', 'trg_90_updated_at'), ('konversation_teilnehmer', 'trg_04_direkt_limit'), ('konversationen', 'trg_90_updated_at'), ('konversationen', 'trg_99_audit'),
    ('kosten_positionen', 'trg_05_basis'), ('kosten_positionen', 'trg_40_vorschlag'), ('kosten_positionen', 'trg_90_updated_at'), ('kosten_positionen', 'trg_99_audit'),
    ('kosten_zuordnungen', 'trg_45_verbuchung'), ('kosten_zuordnungen', 'trg_90_updated_at'), ('kosten_zuordnungen', 'trg_99_audit'), ('kostenmodell_saetze', 'trg_90_updated_at'),
    ('kostenmodell_saetze', 'trg_99_audit'), ('kraftstoff_anfragen', 'trg_20_verbuchung'), ('kraftstoff_anfragen', 'trg_25_kosten_baustelle'), ('kraftstoff_anfragen', 'trg_90_updated_at'),
    ('kraftstoff_anfragen', 'trg_99_audit'), ('kraftstoff_belegverluste', 'trg_90_updated_at'), ('kraftstoff_belegverluste', 'trg_99_audit'), ('kraftstoff_lohnabzuege', 'trg_90_updated_at'),
    ('kraftstoff_lohnabzuege', 'trg_99_audit'), ('kraftstoff_nachrichten', 'trg_04_created_by'), ('kraftstoff_nachrichten', 'trg_99_audit'), ('kraftstoff_rueckzahlungen', 'trg_90_updated_at'),
    ('kraftstoff_rueckzahlungen', 'trg_99_audit'), ('kraftstoff_transaktionen', 'trg_90_updated_at'), ('kraftstoff_transaktionen', 'trg_99_audit'), ('kraftstoff_umwege', 'trg_99_audit'),
    ('kraftstoff_wochen', 'trg_90_updated_at'), ('leistungsnachweise', 'trg_90_updated_at'), ('leistungsnachweise', 'trg_99_audit'), ('ln_ablehnungen', 'trg_99_audit'),
    ('ln_anfrage_mahnungen', 'trg_99_audit'), ('ln_anfragen', 'trg_90_updated_at'), ('ln_anfragen', 'trg_99_audit'), ('ln_entscheidungen', 'trg_99_audit'),
    ('ln_klaerungen', 'trg_90_updated_at'), ('ln_klaerungen', 'trg_99_audit'), ('ln_zeitraum_freigaben', 'trg_90_updated_at'), ('ln_zeitraum_freigaben', 'trg_99_audit'),
    ('lohn_stundensaetze', 'trg_90_geaendert_am'), ('ma_bewertung_ereignisse', 'trg_50_recalc'), ('ma_bewertung_ereignisse', 'trg_99_audit'), ('ma_dokumente', 'trg_05_status'),
    ('ma_dokumente', 'trg_60_planbar'), ('ma_dokumente', 'trg_90_updated_at'), ('ma_dokumente', 'trg_99_audit'), ('ma_konten', 'trg_00_saldo_schutz'),
    ('ma_konto_bewegungen', 'trg_00_unveraenderlich'), ('ma_konto_bewegungen', 'trg_50_saldo'), ('ma_konto_bewegungen', 'trg_99_audit'), ('material_bestand', 'trg_90_updated_at'),
    ('material_bestand', 'trg_99_audit'), ('material_bewegungen', 'trg_00_spalten_check'), ('material_bewegungen', 'trg_04_created_by'), ('material_bewegungen', 'trg_90_updated_at'),
    ('material_bewegungen', 'trg_99_audit'), ('material_journal', 'trg_00_unveraenderlich'), ('material_katalog', 'trg_90_updated_at'), ('material_katalog', 'trg_99_audit'),
    ('mitarbeiter', 'trg_05_fiche_version'), ('mitarbeiter', 'trg_90_updated_at'), ('mitarbeiter', 'trg_99_audit'), ('mitteilungen', 'trg_00_schutz'),
    ('mitteilungen', 'trg_90_updated_at'), ('monatsabschluesse', 'trg_20_kein_zukunftsmonat'), ('nachrichten', 'trg_04_nachricht_basis'), ('nachrichten', 'trg_90_updated_at'),
    ('notification_quittungen', 'trg_90_updated_at'), ('notifications', 'trg_00_schutz'), ('plan_spalten_rechte', 'trg_99_audit'), ('planungs_faelle', 'trg_90_updated_at'),
    ('planungs_faelle', 'trg_99_audit'), ('presence', 'trg_60_presence_konflikt'), ('presence', 'trg_90_updated_at'), ('presence', 'trg_99_audit'),
    ('profilbilder', 'trg_90_updated_at'), ('profilbilder', 'trg_99_audit'), ('profiles', 'profiles_rolle_folgt_drole'), ('rechnung_handzuordnungen', 'trg_90_updated_at'),
    ('rechnung_handzuordnungen', 'trg_99_audit'), ('rechnung_register_importe', 'trg_99_audit'), ('rechnung_zuordnungen', 'trg_45_erloes'), ('rechnung_zuordnungen', 'trg_99_audit'),
    ('rechnungen', 'trg_04_created_by'), ('rechnungen', 'trg_50_vorschlag'), ('rechnungen', 'trg_90_updated_at'), ('rechnungen', 'trg_99_audit'),
    ('role_permissions', 'trg_99_audit'), ('sakra_kanal_nachrichten', 'trg_04_created_by'), ('sakra_kanal_nachrichten', 'trg_90_updated_at'), ('sakra_kanal_nachrichten', 'trg_99_audit'),
    ('schichten', 'trg_00_spalten_check'), ('schichten', 'trg_01_spalten_check_zusatz'), ('schichten', 'trg_04_created_by'), ('schichten', 'trg_10_version'),
    ('schichten', 'trg_50_version_sync'), ('schichten', 'trg_70_storno_benachrichtigung'), ('schichten', 'trg_74_chat_archiv'), ('schichten', 'trg_90_updated_at'),
    ('schichten', 'trg_99_audit'), ('schulungen', 'trg_90_updated_at'), ('schulungen', 'trg_99_audit'), ('sonstige_antraege', 'trg_90_updated_at'),
    ('sonstige_antraege', 'trg_99_audit'), ('stellungnahme_verursacher', 'trg_50_schuld_bewertung'), ('stellungnahme_verursacher', 'trg_99_audit'), ('stellungnahmen', 'trg_60_stell_aktiv'),
    ('stellungnahmen', 'trg_90_updated_at'), ('stellungnahmen', 'trg_99_audit'), ('tankbeleg_zuordnungen', 'trg_04_created_by'), ('tankbeleg_zuordnungen', 'trg_90_updated_at'),
    ('tankbeleg_zuordnungen', 'trg_99_audit'), ('tankbelege', 'trg_90_updated_at'), ('tankbelege', 'trg_99_audit'), ('todos', 'trg_20_todo_rolle'),
    ('todos', 'trg_60_rueckmeldung'), ('todos', 'trg_60_zuweisung'), ('todos', 'trg_90_updated_at'), ('todos', 'trg_99_audit'),
    ('urlaub_konto', 'trg_90_updated_at'), ('urlaub_konto', 'trg_99_audit'), ('whatsapp_rueckmeldungen', 'trg_00_entscheid_schutz'), ('whatsapp_rueckmeldungen', 'trg_70_eingang'),
    ('whatsapp_rueckmeldungen', 'trg_90_updated_at'), ('whatsapp_rueckmeldungen', 'trg_99_audit'), ('ziele', 'trg_20_ziel_rolle'), ('zuweisungen', 'trg_00_spalten_check'),
    ('zuweisungen', 'trg_04_created_by'), ('zuweisungen', 'trg_05_basis'), ('zuweisungen', 'trg_06_deadline_reset'), ('zuweisungen', 'trg_20_verbuchung'),
    ('zuweisungen', 'trg_70_benachrichtigung'), ('zuweisungen', 'trg_72_ln_anfordern'), ('zuweisungen', 'trg_74_chat_team'), ('zuweisungen', 'trg_74_chat_team_del'),
    ('zuweisungen', 'trg_90_updated_at'), ('zuweisungen', 'trg_99_audit')
)
select s.tabelle, s.trigger
  from soll s
  left join (select c.relname as tabelle, tg.tgname as trigger
               from pg_trigger tg join pg_class c on c.oid = tg.tgrelid
              where c.relnamespace = 'public'::regnamespace and not tg.tgisinternal) ist
    on ist.tabelle = s.tabelle and ist.trigger = s.trigger
 where ist.trigger is null
 order by 1, 2;

-- SONDE 15 — les triggers de la base INCONNUS des sources
-- attendu : 0 ligne.
with soll(tabelle, trigger) as (values
    ('anschlaege', 'trg_90_updated_at'), ('anschlaege', 'trg_99_audit'), ('anschlag_lesungen', 'trg_00_unveraenderlich'), ('ansprechpartner', 'trg_90_updated_at'),
    ('ansprechpartner', 'trg_99_audit'), ('app_config', 'trg_90_config_meta'), ('app_config', 'trg_99_audit'), ('app_state', 'app_state_override_trg'),
    ('app_state', 'app_state_schreibrechte_garde_trg'), ('app_state', 'trg_10_dokumentregel_wache'), ('app_state', 'trg_20_lohnklaerung_nur_die_antwort'), ('app_state', 'trg_90_app_state_signal'),
    ('baustellen', 'trg_90_updated_at'), ('baustellen', 'trg_99_audit'), ('baustellen_fotos', 'trg_90_updated_at'), ('baustellen_fotos', 'trg_99_audit'),
    ('baustellen_hinweise', 'trg_90_updated_at'), ('baustellen_hinweise', 'trg_99_audit'), ('berichte', 'trg_20_abteilung_rolle'), ('buero_zeiten', 'trg_10_monat_offen'),
    ('buero_zeiten', 'trg_11_freigabe_frei'), ('buero_zeiten', 'trg_12_kein_doppelter_tag'), ('checkins', 'trg_05_basis'), ('checkins', 'trg_99_audit'),
    ('datei_bearbeitung', 'trg_90_updated_at'), ('dateien', 'trg_04_basis'), ('dateien', 'trg_90_updated_at'), ('dateien', 'trg_99_audit'),
    ('dokument_archiv', 'trg_90_updated_at'), ('dokument_archiv', 'trg_99_audit'), ('dokument_typen', 'trg_90_updated_at'), ('dokument_typen', 'trg_99_audit'),
    ('erinnerungen', 'trg_50_tankbeleg_stufe'), ('erinnerungen', 'trg_90_updated_at'), ('fahrgemeinschaft_teilnehmer', 'trg_10_teilnehmer_schutz'), ('fahrzeug_anfragen', 'trg_04_created_by'),
    ('fahrzeug_anfragen', 'trg_99_audit'), ('fahrzeug_dokumente', 'trg_04_created_by'), ('fahrzeug_dokumente', 'trg_99_audit'), ('fahrzeug_ereignisse', 'trg_04_created_by'),
    ('fahrzeug_ereignisse', 'trg_90_updated_at'), ('fahrzeug_ereignisse', 'trg_99_audit'), ('fahrzeug_kosten', 'trg_04_created_by'), ('fahrzeug_kosten', 'trg_90_updated_at'),
    ('fahrzeug_kosten', 'trg_99_audit'), ('fahrzeug_protokolle', 'trg_00_unveraenderlich'), ('fahrzeug_protokolle', 'trg_04_created_by'), ('fahrzeug_protokolle', 'trg_99_audit'),
    ('fahrzeug_versicherungen', 'trg_04_created_by'), ('fahrzeug_versicherungen', 'trg_90_updated_at'), ('fahrzeug_versicherungen', 'trg_99_audit'), ('fahrzeug_zuordnungen', 'trg_99_audit'),
    ('fahrzeuge', 'trg_04_created_by'), ('fahrzeuge', 'trg_50_zuordnung'), ('fahrzeuge', 'trg_90_updated_at'), ('fahrzeuge', 'trg_99_audit'),
    ('finanz_ausgaben', 'trg_90_updated_at'), ('finanz_ausgaben', 'trg_99_audit'), ('fuehrerscheine', 'trg_90_updated_at'), ('fuehrerscheine', 'trg_99_audit'),
    ('geo_cache', 'trg_90_updated_at'), ('interne_post', 'trg_04_basis'), ('interne_post', 'trg_90_updated_at'), ('kaskade_zweige', 'trg_90_updated_at'),
    ('kaskaden', 'trg_90_updated_at'), ('konversation_teilnehmer', 'trg_04_direkt_limit'), ('konversationen', 'trg_90_updated_at'), ('konversationen', 'trg_99_audit'),
    ('kosten_positionen', 'trg_05_basis'), ('kosten_positionen', 'trg_40_vorschlag'), ('kosten_positionen', 'trg_90_updated_at'), ('kosten_positionen', 'trg_99_audit'),
    ('kosten_zuordnungen', 'trg_45_verbuchung'), ('kosten_zuordnungen', 'trg_90_updated_at'), ('kosten_zuordnungen', 'trg_99_audit'), ('kostenmodell_saetze', 'trg_90_updated_at'),
    ('kostenmodell_saetze', 'trg_99_audit'), ('kraftstoff_anfragen', 'trg_20_verbuchung'), ('kraftstoff_anfragen', 'trg_25_kosten_baustelle'), ('kraftstoff_anfragen', 'trg_90_updated_at'),
    ('kraftstoff_anfragen', 'trg_99_audit'), ('kraftstoff_belegverluste', 'trg_90_updated_at'), ('kraftstoff_belegverluste', 'trg_99_audit'), ('kraftstoff_lohnabzuege', 'trg_90_updated_at'),
    ('kraftstoff_lohnabzuege', 'trg_99_audit'), ('kraftstoff_nachrichten', 'trg_04_created_by'), ('kraftstoff_nachrichten', 'trg_99_audit'), ('kraftstoff_rueckzahlungen', 'trg_90_updated_at'),
    ('kraftstoff_rueckzahlungen', 'trg_99_audit'), ('kraftstoff_transaktionen', 'trg_90_updated_at'), ('kraftstoff_transaktionen', 'trg_99_audit'), ('kraftstoff_umwege', 'trg_99_audit'),
    ('kraftstoff_wochen', 'trg_90_updated_at'), ('leistungsnachweise', 'trg_90_updated_at'), ('leistungsnachweise', 'trg_99_audit'), ('ln_ablehnungen', 'trg_99_audit'),
    ('ln_anfrage_mahnungen', 'trg_99_audit'), ('ln_anfragen', 'trg_90_updated_at'), ('ln_anfragen', 'trg_99_audit'), ('ln_entscheidungen', 'trg_99_audit'),
    ('ln_klaerungen', 'trg_90_updated_at'), ('ln_klaerungen', 'trg_99_audit'), ('ln_zeitraum_freigaben', 'trg_90_updated_at'), ('ln_zeitraum_freigaben', 'trg_99_audit'),
    ('lohn_stundensaetze', 'trg_90_geaendert_am'), ('ma_bewertung_ereignisse', 'trg_50_recalc'), ('ma_bewertung_ereignisse', 'trg_99_audit'), ('ma_dokumente', 'trg_05_status'),
    ('ma_dokumente', 'trg_60_planbar'), ('ma_dokumente', 'trg_90_updated_at'), ('ma_dokumente', 'trg_99_audit'), ('ma_konten', 'trg_00_saldo_schutz'),
    ('ma_konto_bewegungen', 'trg_00_unveraenderlich'), ('ma_konto_bewegungen', 'trg_50_saldo'), ('ma_konto_bewegungen', 'trg_99_audit'), ('material_bestand', 'trg_90_updated_at'),
    ('material_bestand', 'trg_99_audit'), ('material_bewegungen', 'trg_00_spalten_check'), ('material_bewegungen', 'trg_04_created_by'), ('material_bewegungen', 'trg_90_updated_at'),
    ('material_bewegungen', 'trg_99_audit'), ('material_journal', 'trg_00_unveraenderlich'), ('material_katalog', 'trg_90_updated_at'), ('material_katalog', 'trg_99_audit'),
    ('mitarbeiter', 'trg_05_fiche_version'), ('mitarbeiter', 'trg_90_updated_at'), ('mitarbeiter', 'trg_99_audit'), ('mitteilungen', 'trg_00_schutz'),
    ('mitteilungen', 'trg_90_updated_at'), ('monatsabschluesse', 'trg_20_kein_zukunftsmonat'), ('nachrichten', 'trg_04_nachricht_basis'), ('nachrichten', 'trg_90_updated_at'),
    ('notification_quittungen', 'trg_90_updated_at'), ('notifications', 'trg_00_schutz'), ('plan_spalten_rechte', 'trg_99_audit'), ('planungs_faelle', 'trg_90_updated_at'),
    ('planungs_faelle', 'trg_99_audit'), ('presence', 'trg_60_presence_konflikt'), ('presence', 'trg_90_updated_at'), ('presence', 'trg_99_audit'),
    ('profilbilder', 'trg_90_updated_at'), ('profilbilder', 'trg_99_audit'), ('profiles', 'profiles_rolle_folgt_drole'), ('rechnung_handzuordnungen', 'trg_90_updated_at'),
    ('rechnung_handzuordnungen', 'trg_99_audit'), ('rechnung_register_importe', 'trg_99_audit'), ('rechnung_zuordnungen', 'trg_45_erloes'), ('rechnung_zuordnungen', 'trg_99_audit'),
    ('rechnungen', 'trg_04_created_by'), ('rechnungen', 'trg_50_vorschlag'), ('rechnungen', 'trg_90_updated_at'), ('rechnungen', 'trg_99_audit'),
    ('role_permissions', 'trg_99_audit'), ('sakra_kanal_nachrichten', 'trg_04_created_by'), ('sakra_kanal_nachrichten', 'trg_90_updated_at'), ('sakra_kanal_nachrichten', 'trg_99_audit'),
    ('schichten', 'trg_00_spalten_check'), ('schichten', 'trg_01_spalten_check_zusatz'), ('schichten', 'trg_04_created_by'), ('schichten', 'trg_10_version'),
    ('schichten', 'trg_50_version_sync'), ('schichten', 'trg_70_storno_benachrichtigung'), ('schichten', 'trg_74_chat_archiv'), ('schichten', 'trg_90_updated_at'),
    ('schichten', 'trg_99_audit'), ('schulungen', 'trg_90_updated_at'), ('schulungen', 'trg_99_audit'), ('sonstige_antraege', 'trg_90_updated_at'),
    ('sonstige_antraege', 'trg_99_audit'), ('stellungnahme_verursacher', 'trg_50_schuld_bewertung'), ('stellungnahme_verursacher', 'trg_99_audit'), ('stellungnahmen', 'trg_60_stell_aktiv'),
    ('stellungnahmen', 'trg_90_updated_at'), ('stellungnahmen', 'trg_99_audit'), ('tankbeleg_zuordnungen', 'trg_04_created_by'), ('tankbeleg_zuordnungen', 'trg_90_updated_at'),
    ('tankbeleg_zuordnungen', 'trg_99_audit'), ('tankbelege', 'trg_90_updated_at'), ('tankbelege', 'trg_99_audit'), ('todos', 'trg_20_todo_rolle'),
    ('todos', 'trg_60_rueckmeldung'), ('todos', 'trg_60_zuweisung'), ('todos', 'trg_90_updated_at'), ('todos', 'trg_99_audit'),
    ('urlaub_konto', 'trg_90_updated_at'), ('urlaub_konto', 'trg_99_audit'), ('whatsapp_rueckmeldungen', 'trg_00_entscheid_schutz'), ('whatsapp_rueckmeldungen', 'trg_70_eingang'),
    ('whatsapp_rueckmeldungen', 'trg_90_updated_at'), ('whatsapp_rueckmeldungen', 'trg_99_audit'), ('ziele', 'trg_20_ziel_rolle'), ('zuweisungen', 'trg_00_spalten_check'),
    ('zuweisungen', 'trg_04_created_by'), ('zuweisungen', 'trg_05_basis'), ('zuweisungen', 'trg_06_deadline_reset'), ('zuweisungen', 'trg_20_verbuchung'),
    ('zuweisungen', 'trg_70_benachrichtigung'), ('zuweisungen', 'trg_72_ln_anfordern'), ('zuweisungen', 'trg_74_chat_team'), ('zuweisungen', 'trg_74_chat_team_del'),
    ('zuweisungen', 'trg_90_updated_at'), ('zuweisungen', 'trg_99_audit')
)
select c.relname as tabelle, tg.tgname as trigger
  from pg_trigger tg
  join pg_class c on c.oid = tg.tgrelid
  left join soll s on s.tabelle = c.relname and s.trigger = tg.tgname
 where c.relnamespace = 'public'::regnamespace and not tg.tgisinternal
   and s.trigger is null
 order by 1, 2;

-- SONDE 16 — les 434 COLONNES CLEFS (ajoutées après la naissance de leur table)
-- attendu : 0 ligne. Une ligne = une colonne manquante sur une table qui, elle, existe :
-- attendu :           c'est l'état TEILWEISE, le plus dangereux, parce que la table répond
-- attendu :           et que seule la colonne se tait.
-- source  : INVENTAIRE-ATTENDU.md §3 — chaque colonne y cite la migration qui l'ajoute.
-- source  : docs/AUTOPILOT/REPRISE-2026-10-01/memoire/migrations-le-registre-ment.md (les trois états)
with soll(tabelle, spalte) as (values
    ('app_state', 'version'), ('checkins', 'baustelle_text'), ('checkins', 'korrigiert'), ('checkins', 'minuten'),
    ('checkins', 'mitarbeiter_id'), ('checkins', 'source_key'), ('checkins', 'start_soll'), ('checkins', 'stufe'),
    ('dateien', 'inhalt'), ('dateien', 'name'), ('dateien', 'source_key'),
    ('divergenz_marken', 'quelle'), ('dokument_typen', 'deleted_at'),
    ('dokument_typen', 'geloescht_grund'), ('dokument_typen', 'geloescht_von'), ('dokument_typen', 'pflicht'), ('event_log', 'akteur_name'),
    ('event_log', 'aktion'), ('event_log', 'archiviert_am'), ('event_log', 'datei_ids'), ('event_log', 'demo'),
    ('event_log', 'domaene'), ('event_log', 'grund'), ('event_log', 'nachher'), ('event_log', 'quelle_key'),
    ('event_log', 'ref_text'), ('event_log', 'vorher'), ('fahrzeug_anfragen', 'fahrzeug_id'), ('fahrzeug_anfragen', 'kennzeichen'),
    ('fahrzeug_ereignisse', 'foto_id'), ('fahrzeug_ereignisse', 'meldung_mitarbeiter_id'), ('fahrzeug_ereignisse', 'meldung_von'), ('fahrzeug_ereignisse', 'panne_status'),
    ('fahrzeug_ereignisse', 'rechnung_datei_id'), ('fahrzeug_ereignisse', 'rechnung_datei_name'), ('fahrzeug_ereignisse', 'source_key'), ('fahrzeug_kosten', 'bezeichnung'),
    ('fahrzeug_kosten', 'ereignis_id'), ('fahrzeug_kosten', 'source_key'), ('fahrzeug_protokolle', 'kennzeichen'), ('fahrzeug_protokolle', 'mitarbeiter_id_vorher'),
    ('fahrzeug_protokolle', 'widerruf_grund'), ('fahrzeug_protokolle', 'widerruf_ts'), ('fahrzeug_protokolle', 'widerruf_von'), ('fahrzeug_protokolle', 'widerrufen'),
    ('fahrzeug_zuordnungen', 'beendet_am'), ('fahrzeug_zuordnungen', 'beendet_grund'), ('fahrzeug_zuordnungen', 'beendet_von'), ('fahrzeug_zuordnungen', 'grund'),
    ('fahrzeug_zuordnungen', 'mitarbeiter_name'), ('fahrzeug_zuordnungen', 'source_key'), ('fahrzeug_zuordnungen', 'zugeordnet_am'), ('fahrzeug_zuordnungen', 'zugeordnet_von'),
    ('fahrzeuge', 'adac'), ('fahrzeuge', 'adac_bis'), ('fahrzeuge', 'adac_nummer'), ('fahrzeuge', 'name'),
    ('geo_cache', 'art'), ('geo_cache', 'getroffen_am'), ('geo_cache', 'quelle'), ('konversationen', 'abteilung_id'),
    ('konversationen', 'archiv_grund'), ('konversationen', 'archiviert_von'), ('konversationen', 'block_index'), ('konversationen', 'mitarbeiter_id'),
    ('konversationen', 'source_key'), ('konversationen', 'tag_index'), ('konversationen', 'woche_tag'), ('kosten_positionen', 'deleted_at'),
    ('kosten_positionen', 'geloescht_grund'), ('kosten_positionen', 'geloescht_von'), ('kosten_positionen', 'psa_bestellung_id'), ('kosten_zuordnungen', 'betrag'),
    ('kosten_zuordnungen', 'datum'), ('kosten_zuordnungen', 'entschieden_von_name'), ('kosten_zuordnungen', 'grund'), ('kosten_zuordnungen', 'kosten_schluessel'),
    ('kosten_zuordnungen', 'vorschlag_baustelle_name'), ('kosten_zuordnungen', 'ziel_baustelle_name'), ('kraftstoff_anfragen', 'bearbeiter_name'), ('kraftstoff_anfragen', 'beleg_verlust'),
    ('kraftstoff_anfragen', 'datei_name'), ('kraftstoff_anfragen', 'fehlendes_geld'), ('kraftstoff_anfragen', 'freigegeben_fuer'), ('kraftstoff_anfragen', 'km_einfach'),
    ('kraftstoff_anfragen', 'ma_name'), ('kraftstoff_anfragen', 'schicht_info'), ('kraftstoff_anfragen', 'schicht_source_key'), ('kraftstoff_anfragen', 'source_key'),
    ('kraftstoff_anfragen', 'verbucht_bs_betrag'), ('kraftstoff_anfragen', 'verbucht_bs_id'), ('kraftstoff_anfragen', 'verbucht_bs_tag'), ('kraftstoff_anfragen', 'ziel_adresse'),
    ('kraftstoff_transaktionen', 'gesendet_von_name'), ('kraftstoff_transaktionen', 'mitarbeiter_id'), ('kraftstoff_transaktionen', 'source_key'), ('kraftstoff_umwege', 'source_key'),
    ('leistungsnachweise', 'baustelle_text'), ('leistungsnachweise', 'bis_datum'), ('leistungsnachweise', 'block_index'), ('leistungsnachweise', 'kanal'),
    ('leistungsnachweise', 'pruefer_name'), ('leistungsnachweise', 'quelle'), ('leistungsnachweise', 'tag_index'), ('leistungsnachweise', 'v2kv'),
    ('leistungsnachweise', 'von_datum'), ('leistungsnachweise', 'week_tag'), ('leistungsnachweise', 'wer_name'), ('leistungsnachweise', 'zuordnung_bestaetigt_am'),
    ('leistungsnachweise', 'zuordnung_bestaetigt_von'), ('leistungsnachweise', 'zuordnung_typ'), ('ln_ablehnungen', 'akteur_name'), ('ln_ablehnungen', 'grund_code'),
    ('ln_ablehnungen', 'source_key'), ('ma_bewertung_ereignisse', 'monat'), ('ma_bewertung_ereignisse', 'ruecknahme_grund'), ('ma_bewertung_ereignisse', 'source_key'),
    ('ma_bewertung_ereignisse', 'zurueckgenommen_am'), ('ma_bewertung_ereignisse', 'zurueckgenommen_von'), ('ma_dokumente', 'archiviert_grund'), ('ma_dokumente', 'geloescht_von'),
    ('ma_dokumente', 'pruefung_am'), ('ma_dokumente', 'pruefung_status'), ('ma_dokumente', 'pruefung_wer'), ('ma_konto_bewegungen', 'ref_source_key'),
    ('ma_konto_bewegungen', 'source_key'), ('ma_konto_bewegungen', 'zugeordnet_am'), ('ma_konto_bewegungen', 'zugeordnet_von'), ('ma_noten_vorschlaege', 'source_key'),
    ('material_bewegungen', 'absender'), ('material_bewegungen', 'abweichung_grund'), ('material_bewegungen', 'annahme'), ('material_bewegungen', 'annahme_korrigiert_grund'),
    ('material_bewegungen', 'annahme_korrigiert_von'), ('material_bewegungen', 'annahme_von'), ('material_bewegungen', 'artikel_id'), ('material_bewegungen', 'baustelle_name'),
    ('material_bewegungen', 'einheit'), ('material_bewegungen', 'einheit_nr'), ('material_bewegungen', 'empfaenger'), ('material_bewegungen', 'empfaenger_geplant'),
    ('material_bewegungen', 'empfaenger_id'), ('material_bewegungen', 'empfaenger_mitarbeiter_id'), ('material_bewegungen', 'empfaenger_name'), ('material_bewegungen', 'empfang_bestaetigt'),
    ('material_bewegungen', 'empfang_foto_id'), ('material_bewegungen', 'empfang_maengel'), ('material_bewegungen', 'empfang_notiz'), ('material_bewegungen', 'empfang_zustand'),
    ('material_bewegungen', 'erste_annahme'), ('material_bewegungen', 'erste_menge_erhalten'), ('material_bewegungen', 'fehlgeschlagen'), ('material_bewegungen', 'fehlschlag_von'),
    ('material_bewegungen', 'foto_id'), ('material_bewegungen', 'foto_name'), ('material_bewegungen', 'freigegeben_von'), ('material_bewegungen', 'gebucht_am'),
    ('material_bewegungen', 'geplant_fuer'), ('material_bewegungen', 'grund'), ('material_bewegungen', 'kv_rest'), ('material_bewegungen', 'menge_abgelehnt'),
    ('material_bewegungen', 'menge_erhalten'), ('material_bewegungen', 'nach_baustelle'), ('material_bewegungen', 'pruef_notiz'), ('material_bewegungen', 'pruef_ts'),
    ('material_bewegungen', 'pruefer'), ('material_bewegungen', 'quelle'), ('material_bewegungen', 'rueckgabe_eingereicht_ts'), ('material_bewegungen', 'rueckgabe_id'),
    ('material_bewegungen', 'source_key'), ('material_bewegungen', 'storniert'), ('material_bewegungen', 'storniert_ts'), ('material_bewegungen', 'storniert_von'),
    ('material_bewegungen', 'storno_von'), ('material_bewegungen', 'transfer_id'), ('material_bewegungen', 'typ'), ('material_bewegungen', 'uebergabe_art'),
    ('material_bewegungen', 'von_baustelle'), ('material_bewegungen', 'wer'), ('material_bewegungen', 'wochentag'), ('material_bewegungen', 'zeilen_index'),
    ('material_bewegungen', 'zustand'), ('material_katalog', 'bestand_gesamt'), ('material_katalog', 'gruppe'), ('material_katalog', 'kategorie'),
    ('material_katalog', 'kv_erstellt_am'), ('material_katalog', 'lager'), ('material_katalog', 'notiz'), ('material_katalog', 'preis'),
    ('material_katalog', 'qr_anzahl'), ('material_katalog', 'source_key'), ('material_katalog', 'stammdatum'), ('material_katalog', 'standort'),
    ('mitarbeiter', 'fiche_version'), ('mitarbeiter', 'geburtstag'), ('mitarbeiter', 'gesperrte_funktionen'), ('mitarbeiter', 'getragene_felder'),
    ('mitarbeiter', 'notfall_name'), ('mitarbeiter', 'notfall_tel'), ('mitarbeiter', 'personalnr'), ('mitarbeiter', 'pin'),
    ('mitarbeiter', 'setup_ok'), ('mitarbeiter', 'sprache'), ('mitarbeiter', 'steuerklasse'), ('mitarbeiter', 'urlaub_tage'),
    ('mitarbeiter', 'vertrag'), ('mitarbeiter', 'weitere'), ('nachrichten', 'bearbeitet_am'), ('nachrichten', 'bearbeitet_von'),
    ('nachrichten', 'datei_name'), ('nachrichten', 'datei_source_id'), ('nachrichten', 'sende_schluessel'), ('nachrichten', 'source_id'),
    ('nachrichten', 'von_ma_id'), ('nachrichten', 'von_name'), ('nachrichten', 'von_rolle'), ('nachrichten', 'zurueckgezogen'),
    ('nachrichten', 'zurueckgezogen_am'), ('nachrichten', 'zurueckgezogen_von'), ('notifications', 'abgelehnt_am'), ('notifications', 'ablehnung_grund'),
    ('notifications', 'absender_id'), ('notifications', 'an'), ('notifications', 'daten'), ('notifications', 'deadline'),
    ('notifications', 'push_beansprucht_bis'), ('notifications', 'push_ergebnis'), ('notifications', 'push_naechster_versuch'), ('notifications', 'push_rest'),
    ('notifications', 'push_versuche'), ('notifications', 'quelle_id'), ('notifications', 'source_id'), ('notifications', 'ziel'),
    ('notifications', 'zurueckgezogen_am'), ('plan_bloecke', 'inhalt_hash'), ('plan_bloecke', 'kasten'), ('plan_bloecke', 'material'),
    ('plan_bloecke', 'zeilen_anzahl'), ('plan_wochen', 'kopf'), ('plan_wochen', 'struktur_hash'), ('plan_wochen', 'version'),
    ('planungs_faelle', 'created_by'), ('planungs_faelle', 'kv_id'), ('planungs_faelle', 'mitarbeiter_id'), ('planungs_faelle', 'name'),
    ('planungs_faelle', 'namens_schluessel'), ('planungs_faelle', 'quelle'), ('planungs_faelle', 'schicht_id'), ('planungs_faelle', 'schicht_key'),
    ('planungs_faelle', 'woche_id'), ('planungs_faelle', 'woche_tag'), ('planungs_faelle', 'wochentag'), ('presence', 'abzug_betrag'),
    ('presence', 'abzug_monat'), ('presence', 'archiviert_grund'), ('presence', 'deleted_at'), ('presence', 'detail'),
    ('presence', 'entschieden_am'), ('presence', 'fname'), ('presence', 'freigegeben'), ('presence', 'name_erfasst'),
    ('presence', 'quelle'), ('presence', 'source_key'), ('profiles', 'avatar_datei_id'), ('profiles', 'avatar_key'),
    ('profiles', 'avatar_path'), ('profiles', 'dispo_seit'), ('profiles', 'droles'), ('profiles', 'einstellungen'),
    ('profiles', 'mitarbeiter_uuid'), ('profiles', 'name'), ('profiles', 'rolle'), ('profiles', 'zuletzt_gesehen_am'),
    ('push_subscriptions', 'abgelehnt_am'), ('push_subscriptions', 'zuletzt_bestaetigt_am'), ('rechnung_zuordnungen', 'abgelehnt_am'), ('rechnung_zuordnungen', 'abgelehnt_von'),
    ('rechnung_zuordnungen', 'abgelehnt_von_name'), ('rechnung_zuordnungen', 'akteur_name'), ('rechnung_zuordnungen', 'anr'), ('rechnung_zuordnungen', 'baustelle_text'),
    ('rechnung_zuordnungen', 'block_index'), ('rechnung_zuordnungen', 'kasten_key'), ('rechnung_zuordnungen', 'modus'), ('rechnung_zuordnungen', 'rechnung_nr'),
    ('rechnung_zuordnungen', 'source_key'), ('rechnung_zuordnungen', 'verbucht_baustelle_id'), ('rechnung_zuordnungen', 'verbucht_erloes'), ('rechnung_zuordnungen', 'verbucht_tag'),
    ('rechnung_zuordnungen', 'week_tag'), ('rechnung_zuordnungen', 'zr_bis'), ('rechnung_zuordnungen', 'zr_von'), ('rechnungen', 'anr'),
    ('rechnungen', 'ausgang_ref'), ('rechnungen', 'bezahlt'), ('rechnungen', 'bis_datum'), ('rechnungen', 'register_zeile_id'),
    ('rechnungen', 'source_ausgang'), ('rechnungen', 'von_datum'), ('schicht_zeilen', 'lnw_buchstabe'), ('schicht_zeilen', 'roh'),
    ('schicht_zeilen', 'zweitfunktion'), ('schichten', 'ansprechpartner'), ('schichten', 'auftrag_nr'), ('schichten', 'belegt'),
    ('schichten', 'block_id'), ('schichten', 'block_index'), ('schichten', 'kritisch_v1'), ('schichten', 'kunde'),
    ('schichten', 'ln_nr'), ('schichten', 'ln_status'), ('schichten', 'lohn_nr'), ('schichten', 'projekt_nr'),
    ('schichten', 'rechnung_nr'), ('schichten', 'roh'), ('schichten', 'sap_nr'), ('schichten', 'share_id'),
    ('schichten', 'sid'), ('schichten', 'status_v1'), ('schichten', 'treffpunkt'), ('schichten', 'uhrzeit_text'),
    ('schichten', 'woche_id'), ('schichten', 'wochentag'), ('schulungen', 'baustelle_id'), ('schulungen', 'baustelle_text'),
    ('schulungen', 'bezahlt'), ('schulungen', 'bezahlt_am'), ('schulungen', 'bezahlt_von'), ('schulungen', 'bis'),
    ('schulungen', 'deleted_at'), ('schulungen', 'geloescht_grund'), ('schulungen', 'geloescht_von'), ('schulungen', 'von'),
    ('sonstige_antraege', 'abzug_betrag'), ('sonstige_antraege', 'abzug_monat'), ('sonstige_antraege', 'betreff'), ('sonstige_antraege', 'deleted_at'),
    ('sonstige_antraege', 'entfallen_am'), ('sonstige_antraege', 'entfallen_grund'), ('sonstige_antraege', 'entfallen_von'), ('sonstige_antraege', 'entschieden_am'),
    ('sonstige_antraege', 'geloescht_grund'), ('sonstige_antraege', 'kollege_antwort'), ('sonstige_antraege', 'kollege_antwort_am'), ('sonstige_antraege', 'name_erfasst'),
    ('sonstige_antraege', 'schicht_ref'), ('sonstige_antraege', 'umgesetzt_am'), ('sonstige_antraege', 'umgesetzt_von'), ('stellungnahme_verursacher', 'begruendung'),
    ('stellungnahme_verursacher', 'entschieden_am'), ('stellungnahme_verursacher', 'entschieden_von'), ('stellungnahme_verursacher', 'ereignis_id'), ('stellungnahme_verursacher', 'schuld'),
    ('stellungnahmen', 'baustelle_text'), ('stellungnahmen', 'schicht_ref'), ('tankbeleg_zuordnungen', 'anr'), ('tankbeleg_zuordnungen', 'automatisch'),
    ('tankbeleg_zuordnungen', 'baustelle'), ('tankbeleg_zuordnungen', 'baustelle_id'), ('tankbeleg_zuordnungen', 'baustelle_key'), ('tankbeleg_zuordnungen', 'beleg_id'),
    ('tankbeleg_zuordnungen', 'beleg_key'), ('tankbeleg_zuordnungen', 'betrag_anteil'), ('tankbeleg_zuordnungen', 'block_index'), ('tankbeleg_zuordnungen', 'created_at'),
    ('tankbeleg_zuordnungen', 'created_by'), ('tankbeleg_zuordnungen', 'freigegeben_am'), ('tankbeleg_zuordnungen', 'freigegeben_von'), ('tankbeleg_zuordnungen', 'id'),
    ('tankbeleg_zuordnungen', 'kasten_key'), ('tankbeleg_zuordnungen', 'modus'), ('tankbeleg_zuordnungen', 'note'), ('tankbeleg_zuordnungen', 'source_key'),
    ('tankbeleg_zuordnungen', 'status'), ('tankbeleg_zuordnungen', 'tankbeleg_id'), ('tankbeleg_zuordnungen', 'ts'), ('tankbeleg_zuordnungen', 'updated_at'),
    ('tankbeleg_zuordnungen', 'von'), ('tankbeleg_zuordnungen', 'week_tag'), ('tankbeleg_zuordnungen', 'zeitraum_bis'), ('tankbeleg_zuordnungen', 'zeitraum_von'),
    ('tankbeleg_zuordnungen', 'zugeordnet_am'), ('tankbelege', 'baustelle_id'), ('tankbelege', 'dateien'), ('tankbelege', 'geprueft_von_name'),
    ('tankbelege', 'km_stand'), ('tankbelege', 'note'), ('tankbelege', 'ocr_nicht_gelesen'), ('tankbelege', 'ocr_tickets'),
    ('tankbelege', 'source_key'), ('tankbelege', 'tankstelle'), ('tankbelege', 'trajekt_real'), ('todos', 'besitzer_kv'),
    ('todos', 'besitzer_name'), ('todos', 'geprueft_am'), ('todos', 'geprueft_von'), ('todos', 'gesetzt_von'),
    ('todos', 'kv_id'), ('todos', 'nachbesserung'), ('todos', 'vorschlag_key'), ('urlaub_konto', 'basis_anspruch'),
    ('urlaub_konto', 'basis_genommen'), ('urlaub_konto', 'basis_uebertrag'), ('urlaub_konto', 'geaendert_am'), ('urlaub_konto', 'geaendert_von'),
    ('urlaub_konto', 'korrektur_tage'), ('urlaub_konto', 'source_key'), ('urlaub_konto', 'uebertrag_verfall_grund'), ('urlaub_konto', 'uebertrag_verfallen_am'),
    ('whatsapp_rueckmeldungen', 'angewendet'), ('whatsapp_rueckmeldungen', 'antwort'), ('whatsapp_rueckmeldungen', 'created_at'), ('whatsapp_rueckmeldungen', 'created_by'),
    ('whatsapp_rueckmeldungen', 'empfangen_am'), ('whatsapp_rueckmeldungen', 'entscheid_grund'), ('whatsapp_rueckmeldungen', 'entschieden_am'), ('whatsapp_rueckmeldungen', 'entschieden_von'),
    ('whatsapp_rueckmeldungen', 'erfasst_am'), ('whatsapp_rueckmeldungen', 'erfasst_von'), ('whatsapp_rueckmeldungen', 'grund'), ('whatsapp_rueckmeldungen', 'id'),
    ('whatsapp_rueckmeldungen', 'kv_id'), ('whatsapp_rueckmeldungen', 'mitarbeiter_id'), ('whatsapp_rueckmeldungen', 'name'), ('whatsapp_rueckmeldungen', 'namens_schluessel'),
    ('whatsapp_rueckmeldungen', 'quelle'), ('whatsapp_rueckmeldungen', 'schicht_id'), ('whatsapp_rueckmeldungen', 'schicht_key'), ('whatsapp_rueckmeldungen', 'status'),
    ('whatsapp_rueckmeldungen', 'uebersprungen'), ('whatsapp_rueckmeldungen', 'umfang'), ('whatsapp_rueckmeldungen', 'updated_at'), ('whatsapp_rueckmeldungen', 'woche_id'),
    ('whatsapp_rueckmeldungen', 'woche_tag'), ('zuweisungen', 'ablehnungsgrund')
)
select s.tabelle, s.spalte
  from soll s
  join pg_class c on c.relname = s.tabelle and c.relkind = 'r'
    and c.relnamespace = 'public'::regnamespace
  left join information_schema.columns ic
    on ic.table_schema = 'public' and ic.table_name = s.tabelle and ic.column_name = s.spalte
 where ic.column_name is null
 order by 1, 2;

-- SONDE 17 — les 103 types énumérés attendus : lesquels MANQUENT ?
-- attendu : 0 ligne.
-- source  : INVENTAIRE-ATTENDU.md §7
with soll(typ) as (values
    ('abschluss_kanal'), ('anschlag_quelle'), ('anwesenheit_befund'), ('anwesenheit_quelle'),
    ('anwesenheit_selbst'), ('barem_strategie'), ('baustelle_status'), ('bericht_status'),
    ('bestaetigung_quelle'), ('bewertung_quelle'), ('bild_inhaber_art'), ('buero_lohn_modus'),
    ('buero_zeit_kategorie'), ('checkin_quelle'), ('datei_status'), ('distanz_art'),
    ('distanz_lage'), ('dokument_kategorie'), ('dokument_pruefung_status'), ('dokument_status'),
    ('durchfuehrung_befund'), ('erinnerung_typ'), ('fahrzeug_ereignis_typ'), ('fahrzeug_kosten_typ'),
    ('fahrzeug_status'), ('fahrzeug_typ'), ('freigabe_status'), ('fz_anfrage_status'),
    ('ist_status'), ('kaskade_zweig_status'), ('konto_bewegung_grund'), ('kontroll_entscheidung'),
    ('konversation_status'), ('konversation_typ'), ('kosten_kategorie'), ('kosten_rhythmus'),
    ('kosten_verteilung'), ('kosten_wirkung'), ('kosten_zuordnung_status'), ('kraftstoff_lohnabzug_status'),
    ('kraftstoff_rueckzahlung_status'), ('kraftstoff_status'), ('ln_anfrage_status'), ('ln_entscheidung_art'),
    ('ln_kanal'), ('ln_klaerung_status'), ('ln_quelle'), ('ln_status'),
    ('ln_zuordnung_typ'), ('lohn_export_kanal'), ('lohn_export_stand'), ('lohn_freigabe_status'),
    ('lohn_klaerung_status'), ('lohn_satz_art'), ('material_annahme'), ('material_bewegung_typ'),
    ('material_entscheidung'), ('material_richtung'), ('material_rueckgabe_status'), ('material_status'),
    ('mitteilung_richtung'), ('monat_status'), ('monatsstand'), ('nachtrag_status'),
    ('nachtrag_typ'), ('notenvorschlag_status'), ('notification_prioritaet'), ('ocr_status'),
    ('panne_status'), ('planungs_fall_quelle'), ('planungs_fall_status'), ('post_empfaenger_art'),
    ('presence_status'), ('presence_typ'), ('protokoll_art'), ('psa_bestell_status'),
    ('rechnung_quelle'), ('rechnung_status'), ('rechnung_zuordnung_typ'), ('rolle'),
    ('rueckmeldung_status'), ('rueckmeldung_umfang'), ('sakra_nachricht_typ'), ('schicht_status'),
    ('schuld_status'), ('sentinelle_art'), ('sicherung_art'), ('sonstiger_antrag_status'),
    ('sonstiger_antrag_typ'), ('stellungnahme_status'), ('tankbeleg_status'), ('tankbeleg_zuordnung_modus'),
    ('tankbeleg_zuordnung_status'), ('todo_organisation_status'), ('todo_quelle'), ('todo_status'),
    ('verfuegbarkeit_wert'), ('versicherung_status'), ('vma_modus'), ('whatsapp_antwort'),
    ('ziel_status'), ('zuordnung_modus'), ('zuweisung_status')
)
select s.typ
  from soll s
  left join pg_type ty on ty.typname = s.typ and ty.typtype = 'e'
    and ty.typnamespace = 'public'::regnamespace
 where ty.oid is null
 order by 1;

-- SONDE 18 — les VALEURS de chaque énumération, côte à côte
-- attendu : une ligne par énumération, et la même liste de valeurs dans les deux
--           mondes. Une valeur de plus d'un côté = un `alter type add value`
--           joué dans un seul monde ; elle ne se retire pas.
-- source  : INVENTAIRE-ATTENDU.md §7, colonne « valeurs »
select ty.typname as typ,
       string_agg(e.enumlabel, ',' order by e.enumsortorder) as werte,
       count(*) as anzahl
  from pg_type ty
  join pg_enum e on e.enumtypid = ty.oid
 where ty.typnamespace = 'public'::regnamespace
 group by ty.typname
 order by 1;

-- SONDE 19 — les 6 vues attendues
-- attendu : 0 ligne.
-- source  : INVENTAIRE-ATTENDU.md §8
with soll(view) as (values
    ('ma_dokumente_meta'), ('mitarbeiter_bewertung'), ('notation_regeln_stand'), ('stats_rentabilitaet_baustelle'),
    ('team_kontakte'), ('urlaub_stand')
)
select s.view
  from soll s
  left join pg_class c on c.relname = s.view and c.relkind in ('v','m')
    and c.relnamespace = 'public'::regnamespace
 where c.oid is null
 order by 1;

-- SONDE 20 — les 363 index nommés attendus : lesquels MANQUENT ?
-- attendu : 0 ligne. Un index absent ne casse rien tout de suite — il casse le jour de la
-- attendu :           charge, et le jumeau ne le dira pas s'il l'a, lui.
-- source  : INVENTAIRE-ATTENDU.md §9
with soll(indexname) as (values
    ('akten_schluessel_idx'), ('anschlaege_created_idx'), ('anschlaege_gueltig_idx'), ('anschlaege_zielgruppen_idx'),
    ('anschlag_lesungen_leser_idx'), ('anschlag_lesungen_ma_idx'), ('ansprechpartner_baustelle_idx'), ('anwesenheit_befunde_fehlt_idx'),
    ('anwesenheit_befunde_ma_idx'), ('anwesenheit_befunde_schicht_idx'), ('anwesenheit_selbst_ma_idx'), ('anwesenheit_selbst_schicht_idx'),
    ('app_state_key_prefix_idx'), ('ausgangsdokumente_akte_idx'), ('ausgangsdokumente_baustelle_idx'), ('ausgangsdokumente_wurzel_idx'),
    ('bareme_ab_tag_idx'), ('baustellen_fotos_datei_idx'), ('baustellen_fotos_kasten_idx'), ('baustellen_fotos_korb_idx'),
    ('baustellen_hinweise_baustelle_idx'), ('baustellen_hinweise_woche_idx'), ('baustellen_loeschlaeufe_am_idx'), ('baustellen_loeschlaeufe_unvollstaendig_idx'),
    ('baustellen_loeschungen_name_idx'), ('berichte_abteilung_idx'), ('berichte_rolle_idx'), ('berichte_status_idx'),
    ('bestaetigung_erinnerungen_woche_idx'), ('buero_abschluss_verlauf_monat_idx'), ('buero_konditionen_ma_idx'), ('buero_konditionen_uuid_idx'),
    ('buero_zeiten_abwesenheit_einmal_idx'), ('buero_zeiten_ma_idx'), ('buero_zeiten_monat_idx'), ('buero_zeiten_papierkorb_idx'),
    ('buero_zeiten_uuid_idx'), ('checkin_korrekturen_checkin_idx'), ('checkins_ma_idx'), ('datei_bearbeitung_status_idx'),
    ('dateien_ref_idx'), ('dateien_source_key_unique'), ('datencenter_overlay_papierkorb_idx'), ('distanz_matrix_offen_idx'),
    ('divergenz_marken_offen_quelle_idx'),
    ('dokument_archiv_baustelle_idx'), ('dokument_archiv_kategorie_idx'), ('dokumentationen_abteilung_idx'), ('dokumentationen_nummer_idx'),
    ('dokumentregister_kategorie_idx'), ('dokumentregister_modul_idx'), ('dokumentregister_quellen_idx'), ('dokumentregister_zeiger_offen_idx'),
    ('dokumentregister_zeiger_wurzel_idx'), ('dokumentregister_zeiger_ziel_idx'), ('durchfuehrung_befunde_datum_idx'), ('durchfuehrung_befunde_ma_idx'),
    ('durchfuehrung_befunde_schicht_idx'), ('einsatz_kontrollen_schicht_idx'), ('einsatz_kontrollen_status_idx'), ('erinnerungen_faellig_idx'),
    ('erinnerungen_ref_idx'), ('event_log_akteur_name_idx'), ('event_log_aktion_idx'), ('event_log_am_brin'),
    ('event_log_domaene_idx'), ('event_log_lebendig_idx'), ('event_log_ref_idx'), ('fahrgemeinschaften_status_idx'),
    ('fahrgemeinschaften_tag_idx'), ('fahrzeug_anfragen_fahrzeug_idx'), ('fahrzeug_anfragen_status_idx'), ('fahrzeug_dokumente_fz_idx'),
    ('fahrzeug_ereignisse_fahrzeug_idx'), ('fahrzeug_ereignisse_panne_idx'), ('fahrzeug_kosten_ereignis_idx'), ('fahrzeug_kosten_fahrzeug_idx'),
    ('fahrzeug_protokolle_fz_idx'), ('fahrzeug_protokolle_ma_idx'), ('fahrzeug_versicherungen_fz_idx'), ('fahrzeug_versicherungen_police_uniq'),
    ('fahrzeug_zuordnungen_fahrzeug_idx'), ('fahrzeug_zuordnungen_ma_idx'), ('fahrzeug_zuordnungen_offen_uniq'), ('fg_fahrt_mitfahrer_konto_idx'),
    ('fg_fahrt_mitfahrer_ma_idx'), ('fg_fahrt_mitfahrer_name_idx'), ('fg_fahrten_aktiv_idx'), ('fg_fahrten_korb_idx'),
    ('fg_fahrten_tag_idx'), ('fg_probleme_kein_stapel_idx'), ('fg_probleme_offen_idx'), ('fg_teilnehmer_konto_idx'),
    ('fg_teilnehmer_ma_idx'), ('fg_teilnehmer_name_idx'), ('fg_vorschlaege_tag_idx'), ('finanz_ausgaben_baustelle_idx'),
    ('finanz_ausgaben_datum_idx'), ('finanz_ausgaben_typ_idx'), ('geo_cache_art_idx'), ('interne_post_empfaenger_idx'),
    ('interne_post_von_idx'), ('ist_zeiten_ma_idx'), ('ist_zeiten_schicht_idx'), ('ist_zeiten_status_idx'),
    ('kaskade_zweige_offen_idx'), ('kaskaden_art_idx'), ('kaskaden_offen_idx'), ('kaskaden_offen_unik'),
    ('konversation_teilnehmer_profil_idx'), ('konversationen_abteilung_idx'), ('konversationen_baustelle_idx'), ('konversationen_ref_idx'),
    ('konversationen_schicht_unique'), ('konversationen_source_key_unique'), ('konversationen_tag_idx'), ('konversationen_typ_status_idx'),
    ('kosten_positionen_baustelle_idx'), ('kosten_positionen_datum_idx'), ('kosten_zuordnungen_schluessel_uidx'), ('kosten_zuordnungen_status_idx'),
    ('kosten_zuordnungen_ziel_idx'), ('kostenmodell_saetze_kat_funktion_unik'), ('kraftstoff_anfragen_ma_idx'), ('kraftstoff_anfragen_schicht_idx'),
    ('kraftstoff_anfragen_status_idx'), ('kraftstoff_belegverluste_monat_uniq'), ('kraftstoff_belegverluste_tx_idx'), ('kraftstoff_lohnabzuege_monat_idx'),
    ('kraftstoff_lohnabzuege_offen_uniq'), ('kraftstoff_nachrichten_tx_idx'), ('kraftstoff_rueckzahlungen_ma_idx'), ('kraftstoff_rueckzahlungen_offen_uniq'),
    ('kraftstoff_tageskosten_tag_idx'), ('kraftstoff_tageskosten_tag_uniq'), ('kraftstoff_transaktionen_ma_idx'), ('kraftstoff_umwege_anfrage_idx'),
    ('leistungsnachweise_baustelle_idx'), ('leistungsnachweise_kasten_tag_uidx'), ('leistungsnachweise_sakra_idx'), ('leistungsnachweise_status_idx'),
    ('leistungsnachweise_woche_idx'), ('leistungsnachweise_zeitraum_idx'), ('ln_ablehnungen_ln_idx'), ('ln_anfrage_empfaenger_anfrage_idx'),
    ('ln_anfrage_empfaenger_ma_idx'), ('ln_anfrage_mahnungen_anfrage_idx'), ('ln_anfragen_kasten_idx'), ('ln_anfragen_offen_uidx'),
    ('ln_baustellen_baustelle_idx'), ('ln_dateien_ln_idx'), ('ln_entscheidungen_art_idx'), ('ln_entscheidungen_ln_idx'),
    ('ln_klaerung_dateien_klaerung_idx'), ('ln_klaerungen_offen_idx'), ('ln_klaerungen_schicht_idx'), ('ln_postfach_abschluesse_kw_idx'),
    ('ln_schichten_schicht_idx'), ('ln_zeitraum_freigaben_box_uidx'), ('lohn_abrechnungen_ma_idx'), ('lohn_abrechnungen_monat_idx'),
    ('lohn_abrechnungen_uuid_idx'), ('lohn_abrechnungsstand_ma_idx'), ('lohn_abrechnungsstand_monat_idx'), ('lohn_exporte_aktuell_idx'),
    ('lohn_exporte_ma_idx'), ('lohn_exporte_monat_idx'), ('lohn_freigaben_ma_idx'), ('lohn_freigaben_monat_idx'),
    ('lohn_klaerungsfaelle_ma_idx'), ('lohn_klaerungsfaelle_offen_idx'), ('lohn_nachweis_azk_ma_idx'), ('lohn_stundensaetze_gueltig_idx'),
    ('lohn_stundensaetze_ma_idx'), ('lohn_stundensaetze_uuid_idx'), ('lohn_zuschlagsregeln_aktiv_idx'), ('ma_bewertung_ma_idx'),
    ('ma_dokumente_ablauf_idx'), ('ma_dokumente_ma_idx'), ('ma_dokumente_typ_idx'), ('ma_dokumente_ungeprueft_idx'),
    ('ma_funktionen_funktion_idx'), ('ma_konto_bewegungen_ma_idx'), ('ma_konto_bewegungen_ref_idx'), ('ma_nachweise_ablauf_idx'),
    ('ma_nachweise_ma_idx'), ('ma_noten_vorschlaege_ma_idx'), ('ma_noten_vorschlaege_offen_idx'), ('ma_noten_vorschlaege_ref_uniq'),
    ('ma_verfuegbarkeit_tag_idx'), ('material_bewegungen_baustelle_idx'), ('material_bewegungen_bstname_idx'), ('material_bewegungen_einheit_idx'),
    ('material_bewegungen_empfaenger_idx'), ('material_bewegungen_material_idx'), ('material_bewegungen_offen_idx'), ('material_bewegungen_schicht_idx'),
    ('material_bewegungen_source_key_idx'), ('material_bewegungen_ts_idx'), ('material_bewegungen_typ_idx'), ('material_journal_artikel_idx'),
    ('material_journal_zeit_idx'), ('material_journal_ziel_idx'), ('material_rueckgaben_ma_idx'), ('material_rueckgaben_mat_idx'),
    ('material_rueckgaben_status_idx'), ('material_vorschlag_status_idx'), ('medizinisch_zugriffe_dok_idx'), ('medizinisch_zugriffe_ma_idx'),
    ('mitarbeiter_namens_schluessel_idx'), ('mitteilungen_ma_idx'), ('mitteilungen_ma_uuid_idx'), ('mitteilungen_offen_dispo_idx'),
    ('mitteilungen_offen_ma_idx'), ('monatsabschluss_verlauf_idx'), ('nachricht_lesungen_leser_idx'), ('nachrichten_gepinnt_idx'),
    ('nachrichten_konversation_idx'), ('nachrichten_sende_schluessel_unique'), ('nachrichten_source_id_unique'), ('nachtraege_projekt_idx'),
    ('nachtraege_status_idx'), ('nachtrag_verlauf_nachtrag_idx'), ('notation_regeln_aktuell_idx'), ('notification_quittungen_leser_idx'),
    ('notification_quittungen_notif_idx'), ('notifications_absender_zeit_idx'), ('notifications_an_idx'), ('notifications_empfaenger_idx'),
    ('notifications_push_offen_idx'), ('notifications_quelle_idx'), ('notifications_quelle_uq'), ('notifications_ref_idx'),
    ('notifications_source_id_unique'), ('notifications_ungelesen_idx'), ('plan_bloecke_baustelle_idx'), ('plan_bloecke_woche_idx'),
    ('plan_datum_reparatur_lauf_idx'), ('plan_wochen_monday_idx'), ('plan_wochen_rang_idx'), ('planungs_faelle_kv_id_idx'),
    ('planungs_faelle_offen_abwesenheit_idx'), ('planungs_faelle_woche_idx'), ('presence_ma_zeitraum_idx'), ('presence_offen_idx'),
    ('profilbilder_ma_idx'), ('profiles_email_lower_unik'), ('projekt_soll_material_projekt_idx'), ('projekte_kunde_idx'),
    ('projekte_pnr_idx'), ('psa_artikel_unter_mindest_idx'), ('psa_bestellungen_artikel_idx'), ('psa_bestellungen_status_idx'),
    ('psa_quittungen_zuweisung_idx'), ('push_subscriptions_profile_idx'), ('rechnung_handzuordnungen_baustelle_idx'), ('rechnung_register_importe_aktiv_uidx'),
    ('rechnung_register_zeilen_anr_idx'), ('rechnung_register_zeilen_baustelle_idx'), ('rechnung_register_zeilen_nummer_idx'), ('rechnung_zuordnungen_abgelehnt_idx'),
    ('rechnung_zuordnungen_baustelle_idx'), ('rechnung_zuordnungen_kasten_idx'), ('rechnung_zuordnungen_nr_idx'), ('rechnung_zuordnungen_offen_idx'),
    ('rechnung_zuordnungen_rechnung_idx'), ('rechnungen_anr_idx'), ('rechnungen_kunde_idx'), ('rechnungen_status_idx'),
    ('reset_protokolle_am_idx'), ('sakra_kanal_dateien_nachricht_idx'), ('sakra_kanal_empfaenger_ma_idx'), ('sakra_kanal_empfaenger_nachricht_idx'),
    ('sakra_kanal_lesungen_nachricht_idx'), ('sakra_kanal_nachrichten_gepinnt_idx'), ('sakra_kanal_nachrichten_schicht_idx'), ('sakra_kanal_nachrichten_zeit_idx'),
    ('schicht_bestaetigungen_ma_idx'), ('schicht_bestaetigungen_schicht_idx'), ('schicht_bestaetigungen_status_idx'), ('schicht_bestaetigungen_woche_idx'),
    ('schicht_zeilen_abgerechnet_idx'), ('schicht_zeilen_abgerechnet_name_idx'), ('schicht_zeilen_gemeldet_idx'), ('schicht_zeilen_gemeldet_name_idx'),
    ('schicht_zeilen_schicht_idx'), ('schichten_baustelle_idx'), ('schichten_block_idx'), ('schichten_datum_idx'),
    ('schichten_sid_idx'), ('schichten_woche_block_tag_idx'), ('schichten_woche_idx'), ('schulungen_ma_idx'),
    ('schulungen_zeitraum_idx'), ('sentinelle_konstate_art_idx'), ('sentinelle_konstate_schluessel_idx'), ('showroom_antworten_beitrag_idx'),
    ('showroom_beitraege_zeit_idx'), ('sicherungen_art_idx'), ('sicherungen_welt_idx'), ('sonstige_antraege_ma_idx'),
    ('sonstige_antraege_offen_idx'), ('statistik_eigene_kosten_datum_idx'), ('statistik_eigene_kosten_offen_idx'), ('statistik_entscheidung_verlauf_idx'),
    ('statistik_entscheidungen_baustelle_idx'), ('statistik_entscheidungen_status_idx'), ('stellungnahme_verursacher_offen_idx'), ('stellungnahmen_baustelle_idx'),
    ('stellungnahmen_offen_idx'), ('steuerfall_antworten_fall_idx'), ('tankbeleg_zuordnungen_baustelle_idx'), ('tankbeleg_zuordnungen_beleg_idx'),
    ('tankbeleg_zuordnungen_beleg_kasten_unique'), ('tankbeleg_zuordnungen_kasten_idx'), ('tankbeleg_zuordnungen_offen_idx'), ('tankbeleg_zuordnungen_ziel_uniq'),
    ('tankbelege_baustelle_idx'), ('tankbelege_status_idx'), ('todo_nachrichten_todo_idx'), ('todo_status_verlauf_todo_idx'),
    ('todo_unteraufgaben_todo_idx'), ('todos_besitzer_idx'), ('todos_besitzer_rolle_idx'), ('todos_kv_id_uidx'),
    ('todos_vorschlag_key_uidx'), ('unterkuenfte_baustelle_idx'), ('unterkuenfte_status_idx'), ('unterkunft_belegungen_bett_idx'),
    ('unterkunft_belegungen_haus_idx'), ('unterkunft_belegungen_ma_idx'), ('unterkunft_betten_haus_idx'), ('unterkunft_vertraege_haus_idx'),
    ('unterkunft_vertraege_status_idx'), ('unterkunft_zahlungen_faellig_idx'), ('unterkunft_zahlungen_haus_idx'), ('unterkunft_zahlungen_monat_idx'),
    ('unterkunft_zahlungseingaenge_haus_idx'), ('unterkunft_zahlungseingaenge_monat_idx'), ('unterkunft_zuordnungen_baustelle_idx'), ('unterkunft_zuordnungen_haus_idx'),
    ('unterkunft_zuordnungen_offen_idx'), ('urlaub_buchungen_antrag_idx'), ('urlaub_buchungen_ma_jahr_idx'), ('urlaub_freigaben_ma_idx'),
    ('urlaub_freigaben_offen_idx'), ('whatsapp_rueckmeldungen_ma_idx'), ('whatsapp_rueckmeldungen_offen_idx'), ('whatsapp_rueckmeldungen_status_idx'),
    ('whatsapp_rueckmeldungen_woche_idx'), ('whatsapp_rueckmeldungen_zuweisung_idx'), ('wiederherstellung_abbrueche_offen_idx'), ('wochen_abschluss_verlauf_idx'),
    ('wochen_bestaetigungen_ma_idx'), ('wochen_bestaetigungen_woche_idx'), ('wochenplan_versand_ma_idx'), ('wochenplan_versand_woche_idx'),
    ('zeitbefunde_ma_idx'), ('zeitbefunde_schluessel_idx'), ('zeitbefunde_tag_idx'), ('ziele_rolle_idx'),
    ('ziele_status_idx'), ('zuweisungen_mitarbeiter_idx'), ('zuweisungen_schicht_idx')
)
select s.indexname
  from soll s
  left join pg_indexes pi on pi.schemaname = 'public' and pi.indexname = s.indexname
 where pi.indexname is null
 order by 1;

-- =============================================================================
--  D. LES DEUX MIGRATIONS DU 24.10 DÉJÀ POSÉES
-- =============================================================================

-- SONDE 21 — la RPC du lot Weg-Toleranz est-elle là, et sous quelle signature ?
-- attendu : UNE ligne, et une seule. Deux lignes = l'ancienne signature a survécu
--           à côté de la neuve, et PostgREST peut appeler l'une pour l'autre.
-- source  : supabase/migrations/20261024150000_kraftstoff_weg_toleranz_rpc.sql:43
select pr.proname                                      as funktion,
       pg_get_function_identity_arguments(pr.oid)      as argumente,
       -- ⚠ CORRIGÉ 25.10 : `replace(…, chr(13), '')` AVANT le md5. Même défaut
       -- que la sonde 37 — les corps des deux mondes ne diffèrent que par des
       -- retours chariot, et l'empreinte brute criait un écart qui n'existe pas.
       md5(replace(pg_get_functiondef(pr.oid), chr(13), '')) as koerper_abdruck
  from pg_proc pr
 where pr.pronamespace = 'public'::regnamespace
   and pr.proname = 'kraftstoff_anfrage_einreichen'
 order by 2;

-- SONDE 22 — la matrice des droits serveur, en trois nombres
-- attendu : zeilen 175 · teamleiter 17 · teamleiter_verboten 0
--           (175 et 17 calculés sur les cinq migrations qui écrivent la table :
--            20261016090000:222, 20261018110000:16 et :37, 20261022233000,
--            20261023001500:45, 20261024120000:35)
--           teamleiter_verboten > 0 = le `delete` du 24.10 n'est pas passé, ou
--           une des six lignes est revenue : le Teamleiter ÉCRIT ce que l'écran
--           lui refuse — « la porte écran n'est pas la porte réseau » (n°403).
--           ⚠ RECALAGE 25.10 : INCHANGÉ. Les trois migrations de données du
--           24.10 au soir (20261024180000, …181000, …182000) écrivent
--           `app_state_schreibmatrix` — PAS `app_state_bereich_standard`. Elles
--           ne touchent donc aucun des trois nombres de cette sonde.
--           ⚠ TROU DE COUVERTURE NOMMÉ : aucune des 38 sondes ne compte
--           `app_state_schreibmatrix`. Les trois migrations y déplacent
--           state:antraege, state:qualis et state:statistik de `abwesenheit` vers
--           `antraege`, puis réinsèrent la paire (state:antraege, abwesenheit) :
--           +1 ligne nette, et aucune sonde ne la verra.
-- source  : supabase/migrations/20261024120000_sim5_teamleiter_nur_lesen_standard.sql:35
select (select count(*) from public.app_state_bereich_standard)                   as zeilen,
       (select count(*) from public.app_state_bereich_standard
         where drole = 'teamleiter')                                              as teamleiter,
       (select count(*) from public.app_state_bereich_standard
         where drole = 'teamleiter'
           and bereich in ('plan','material','nachtrag','abwesenheit','notation','projekte'))
                                                                                  as teamleiter_verboten;

-- SONDE 23 — les domaines d'écriture du Teamleiter, nommés
-- attendu : exactement ces 17 lignes, dans cet ordre —
--           antraege, dateien, dokumentation, durchfuehrung, entscheidung,
--           entscheidung_vorschlag, erfahrung, kette, ln_anforderung, meldungen,
--           nichtkonformitaet, nichtkonformitaet_abschluss,
--           nichtkonformitaet_massnahme, nichtkonformitaet_melden, qm_freigabe,
--           sakra, zeitbefund
--           ⚠ RECALAGE 25.10 : TOUJOURS 17, ET `material` N'EST PAS REVENU.
--           Le 24.10 on l'attendait « avec le train 11 ». Les trains 11 ET 12
--           sont posés (origin/pose-train12 23e1e03b) et AUCUNE de leurs
--           migrations n'écrit `app_state_bereich_standard` : les six seules qui
--           l'écrivent sont celles du 24.10 midi et avant. L'insert Q5
--           `('material','teamleiter')` n'a jamais été écrit.
--           CONSÉQUENCE À NOMMER : `MATERIAL_SCHREIBT` nomme le Teamleiter côté
--           code (commit 12b30f83e), la matrice serveur ne le nomme pas. L'écran
--           offre l'écriture, le réseau la refuse — n°403 pris à l'envers.
-- source  : INVENTAIRE-ATTENDU.md §10.2 et §0 bis
select bereich
  from public.app_state_bereich_standard
 where drole = 'teamleiter'
 order by 1;

-- SONDE 24 — les surcharges d'Administrateur qui touchent le Teamleiter
-- attendu : à LIRE, pas à juger. Le retrait du 24.10 ne concerne que le STANDARD :
--           une surcharge qui recoche le Teamleiter doit continuer de valoir.
--           Une surcharge présente d'un seul côté explique un écart de droits
--           sans qu'aucune migration ait dérivé.
-- source  : supabase/migrations/20261016090000_bugs947_001_app_state_rechte_serverseitig.sql:164
select bereich, droles
  from public.app_state_bereich_override
 where droles @> array['teamleiter']::text[]
 order by 1;

-- =============================================================================
--  E. CE QUI N'EST PAS ENCORE POSÉ — le train 11
--  Ici l'attendu est INVERSE : une présence est l'écart.
-- =============================================================================

-- SONDE 25 — la colonne `quelle` de la marque de divergence
-- attendu : ⚠ RECALÉ 25.10 — L'ATTENDU A BASCULÉ. UNE ligne : `quelle`, `text`.
--           Le 24.10 l'attendu était 0 ligne (train 11 dehors). Le train 11 est
--           POSÉ : la migration vit maintenant DANS supabase/migrations/ sous le
--           numéro 20261024230000. ZÉRO ligne est désormais l'ÉCART, et c'est un
--           écart TEILWEISE si les portes de la sonde 26 sont là sans la colonne.
-- source  : supabase/migrations/20261024230000_t11_divergenz_gezielt_aufheben.sql:55
--           (dans la tête posée depuis le train 12, commit f896dd40)
select column_name, data_type
  from information_schema.columns
 where table_schema = 'public' and table_name = 'divergenz_marken'
   and column_name = 'quelle';

-- SONDE 26 — les trois portes de levée, par signature
-- attendu : ⚠ RECALÉ 25.10, ET L'ATTENDU DU 24.10 ÉTAIT FAUX.
--           Le filtre est `proname like 'divergenz%'` : il rend TOUTES les
--           fonctions du préfixe, pas seulement les portes de levée. L'attendu
--           « UNE SEULE ligne » du 24.10 oubliait `divergenz_offen` et
--           `divergenz_setzen`, qui existent depuis le 12.09 (INVENTAIRE §4,
--           l. 954-955). Un relevé à trois lignes aurait été lu comme un écart :
--           c'est un faux rouge, et il est corrigé ici avant la mesure.
--           ATTENDU AVANT LE TRAIN 11 (pour mémoire) : TROIS lignes —
--             divergenz_aufheben(text, text) · divergenz_offen(uuid)
--             divergenz_setzen(text, text, text, jsonb, jsonb)
--           ATTENDU MAINTENANT (train 11 posé) : CINQ lignes —
--             divergenz_aufheben(text, text, integer)   ← bornée
--             divergenz_marke_aufheben(uuid, text, text)
--             divergenz_offen(…)                        ← inchangée
--             divergenz_quelle_aufheben(text, text, text)
--             divergenz_setzen(…)                       ← signature reposée
--           LE VERDICT SE PREND SUR UNE SEULE LIGNE : si
--           `divergenz_aufheben(text, text)` SURVIT à côté de la forme à trois
--           arguments (donc SIX lignes), le « lever tout » non borné reste
--           ouvert — c'est exactement le défaut que le train 11 vient fermer, et
--           son `drop function` ne l'a pas emporté.
-- source  : …20261024230000_t11_divergenz_gezielt_aufheben.sql:109, :143, :192, :194
--           et INVENTAIRE-ATTENDU.md §4, l. 953-955
select pr.proname                                 as funktion,
       pg_get_function_identity_arguments(pr.oid) as argumente
  from pg_proc pr
 where pr.pronamespace = 'public'::regnamespace
   and pr.proname like 'divergenz%'
 order by 1, 2;

-- SONDE 27 — les marques de divergence OUVERTES
-- attendu : seize en production (mesure du 24.10, citée par l'en-tête de
--           …t11_divergenz_gezielt_aufheben.sql). ⚠ RECALAGE 25.10 : ce nombre
--           est une mesure de PRODUCTION du 24.10, jamais re-mesurée ; au JUMEAU
--           il n'a jamais été mesuré du tout, et rien ne dit qu'il vaut seize.
--           Le train 11 n'en lève AUCUNE :
--           le même nombre doit se retrouver après la pose. Un nombre qui BAISSE
--           à la pose = une levée non signée, et c'est précisément ce que la
--           migration existe pour empêcher.
-- source  : supabase/migrations/20260912280000_k2_divergenzmarke.sql:9
select count(*) filter (where aufgehoben_am is null) as offen,
       count(*) filter (where aufgehoben_am is not null) as aufgehoben,
       count(*)                                          as alle
  from public.divergenz_marken;

-- SONDE 28 — l'index partiel du train 11
-- attendu : ⚠ RECALÉ 25.10 — UNE ligne. Le train 11 est posé ; 0 ligne est
--           désormais l'ÉCART. Un index absent pendant que la colonne `quelle`
--           de la sonde 25 est là = TEILWEISE : la migration a pris à moitié.
-- source  : …20261024230000_t11_divergenz_gezielt_aufheben.sql:61
select indexname, indexdef
  from pg_indexes
 where schemaname = 'public'
   and indexname = 'divergenz_marken_offen_quelle_idx';

-- SONDE 29 — le SQL Q5 « teamleiter » : `material` est-il revenu ?
-- attendu : ⚠ RECALÉ 25.10 — ENCORE 0 LIGNE, ET L'ATTENDU NE BASCULE PAS.
--           Le 24.10 on attendait UNE ligne « après le train 11 ». Les trains 11
--           et 12 sont posés et le fichier .sql n'existe TOUJOURS nulle part :
--           balayage des 156 migrations de origin/pose-train12, aucune n'insère
--           ('material','teamleiter') dans app_state_bereich_standard.
--           0 ligne reste donc l'attendu — mais ce n'est plus « normal » : c'est
--           une DETTE DE POSE nommée. Le code tranche (MATERIAL_SCHREIBT porte le
--           Teamleiter, commit 12b30f83e), la matrice serveur dit le contraire.
--           Cette sonde EST la recette du SQL qui reste à écrire.
-- source  : INVENTAIRE-ATTENDU.md §10.2 et §0 bis
select bereich, drole
  from public.app_state_bereich_standard
 where drole = 'teamleiter' and bereich = 'material';

-- SONDE 30 — les cinq domaines d'ÉCRITURE de la paie restent fermés au Teamleiter
-- attendu : 0 ligne, AUJOURD'HUI ET APRÈS LE TRAIN 11. « Inclut le Lohn » ne
--           porte que la LECTURE, et la lecture ne vit pas dans cette table :
--           elle vit dans les vues (DISPO_ALLOW, roles.js:570). Une ligne ici
--           serait une écriture de paie ouverte par malentendu.
-- source  : INVENTAIRE-ATTENDU.md §10.2, ligne « Q5 / Q3 re-visée »
select bereich
  from public.app_state_bereich_standard
 where drole = 'teamleiter'
   and bereich in ('lohn','lohn_abzuege','lohn_export','abschluss','buero')
 order by 1;

-- SONDE 31 — le monde JUMEAU-SEULEMENT : les deux schémas photo
-- attendu : 0 ligne en PRODUCTION, DEUX lignes au JUMEAU —
--           be_schluss_photo, be_schluss_photo_kopie
--           C'est la seule asymétrie VOULUE entre les deux mondes. Deux lignes en
--           production = une pose croisée ; 0 ligne au jumeau = le jumeau a perdu
--           son appareil photo et ne peut plus servir de témoin.
-- source  : supabase/nur-staging/20260924150000_be_schluss_photo_der_tabellen.sql:112
select nspname as schema
  from pg_namespace
 where nspname in ('be_schluss_photo','be_schluss_photo_kopie')
 order by 1;

-- =============================================================================
--  F. LES EMPREINTES — un nombre par monde, à comparer d'un coup d'œil
-- =============================================================================

-- SONDE 32 — empreinte des DROITS DE TABLE (anon + authenticated)
-- attendu : la MÊME empreinte des deux côtés. Deux empreintes différentes = un
--           grant diverge ; la sonde 33 dit alors lequel.
--           Une empreinte qui bouge SANS migration nouvelle est une DÉRIVE —
--           réglage console, droit rouvert à la main.
-- source  : scripts/v10/balayage/migrations-wache.mjs:627 et :428
select md5(string_agg(zeile, E'\n' order by zeile)) as rechte_abdruck,
       count(*)                                     as zeilen
  from (select grantee || '|' || table_name || '|' || privilege_type as zeile
          from information_schema.role_table_grants
         where table_schema = 'public'
           and grantee in ('anon','authenticated')) t;

-- SONDE 33 — les droits de table, ligne à ligne (le détail de la précédente)
-- attendu : à comparer ligne à ligne entre les deux mondes. `anon` ne doit porter
--           aucun privilège d'écriture : la révocation du 27.08 est générale.
-- source  : supabase/migrations/20260827140000_anon_execute_widerrufen.sql:177
select grantee, table_name, privilege_type
  from information_schema.role_table_grants
 where table_schema = 'public'
   and grantee in ('anon','authenticated')
 order by 1, 2, 3;

-- SONDE 34 — `anon` peut-il EXÉCUTER quelque chose ?
-- attendu : 0 ligne. La révocation du 27.08 retire l'exécution à `anon` sur tout
--           le schéma public. Une ligne = une fonction rouverte à l'anonyme.
--           ⚠ MESURÉ LE 25.10, LES DEUX MONDES : **0 ligne DES DEUX CÔTÉS**,
--           empreinte des droits `109bf6c5…` identique. L'attendu est donc
--           **0 partout**, et il n'y a AUCUNE asymétrie à cet endroit.
--           CE QUE J'AVAIS ÉCRIT LE 25.10 AU MATIN ÉTAIT PÉRIMÉ, et la cause
--           mérite d'être retenue : j'attendais SEPT lignes en production sur la
--           foi du message du commit 73690aba, « POSEE AU STAGING SEULEMENT ».
--           C'était vrai à l'heure où ce message a été écrit, et faux ensuite :
--           le correctif 20261024220000 a été posé EN PRODUCTION le 24.10 à
--           20 h 45 UTC, sur le mot direct de le propriétaire.
--           ⇒ **UN MESSAGE DE COMMIT DATE DE SON ÉCRITURE.** Il dit ce qui était
--           vrai à cette minute, jamais ce qui est vrai aujourd'hui. Seule une
--           mesure dit l'état d'un monde — c'est la leçon que cette sonde porte
--           désormais, et elle valait pour mon propre attendu.
--           Les sept fonctions app_state_* restent le contrôle que l'en-tête du
--           correctif demande de rejouer après pose (…w477_rueckfall…sql:52).
--           ⚠ Cette sonde ne regarde que `anon`, et la sonde 32 n'empreinte que
--           les droits de TABLE : le point aveugle sur l'EXECUTE de
--           `authenticated` est désormais couvert par la **SONDE 39**.
-- source  : supabase/migrations/20260827140000_anon_execute_widerrufen.sql:178
--           et supabase/migrations/20261024220000_w477_rueckfall_app_state_funktionen.sql
select pr.proname as funktion,
       pg_get_function_identity_arguments(pr.oid) as argumente
  from pg_proc pr
 where pr.pronamespace = 'public'::regnamespace
   and has_function_privilege('anon', pr.oid, 'execute')
 order by 1, 2;

-- SONDE 35 — empreinte des POLICIES (nom, geste, rôles, clauses)
-- attendu : la MÊME empreinte des deux côtés. Elle attrape ce que les sondes
--           nominatives ne voient pas : une clause `using` réécrite sous un nom
--           de policy inchangé.
-- source  : scripts/v10/balayage/migrations-wache.mjs:631
select md5(string_agg(zeile, E'\n' order by zeile)) as policy_abdruck,
       count(*)                                     as zeilen
  from (select tablename || '|' || policyname || '|' || cmd || '|' || roles::text
               || '|' || coalesce(qual, '') || '|' || coalesce(with_check, '') as zeile
          from pg_policies
         where schemaname = 'public') t;

-- SONDE 36 — empreinte du SCHÉMA (table, colonne, type, nullable)
-- attendu : la MÊME empreinte des deux côtés. Un type de colonne élargi d'un seul
--           côté ne manque à aucune liste nominative : seule l'empreinte le dit.
-- source  : scripts/v10/balayage/migrations-wache.mjs:645
select md5(string_agg(zeile, E'\n' order by zeile)) as schema_abdruck,
       count(*)                                     as spalten
  from (select table_name || '|' || column_name || '|' || data_type
               || '|' || is_nullable as zeile
          from information_schema.columns
         where table_schema = 'public') t;

-- SONDE 37 — empreinte des CORPS DE FONCTION
-- attendu : la MÊME empreinte des deux côtés. C'est l'empreinte de corps dont
--           parle la coordination ; une RPC reposée avec un corps d'hier la fait
--           bouger sans qu'aucun nom ne manque.
--           ⚠ CORRIGÉ 25.10 — CETTE SONDE NE POUVAIT PAS ÊTRE VERTE, PAR
--           CONSTRUCTION. Mesure des deux mondes : 61 corps « différents », et
--           ils ne diffèrent QUE par des retours chariot (`\r`). Témoin
--           `kv_ts(p text)` : empreintes brutes différentes, empreintes sans
--           `\r` IDENTIQUES des deux côtés (`07324fc2…`). Le `replace(…,
--           chr(13), '')` ci-dessous est le correctif ; sans lui, la sonde
--           produisait un rouge permanent — un faux rouge coûte aussi cher
--           qu'un faux vert. La sonde 21 portait le même défaut, corrigée aussi.
select md5(string_agg(zeile, E'\n' order by zeile)) as koerper_abdruck,
       count(*)                                     as funktionen
  from (select pr.proname || '|' || pg_get_function_identity_arguments(pr.oid)
               || '|' || md5(replace(pg_get_functiondef(pr.oid), chr(13), '')) as zeile
          from pg_proc pr
         where pr.pronamespace = 'public'::regnamespace
           and pr.prokind = 'f') t;

-- SONDE 39 — empreinte de l'EXÉCUTION pour `authenticated` (LE POINT AVEUGLE DE W477)
-- POURQUOI ELLE EXISTE. La sonde 32 n'empreinte que les droits de TABLE ; la
--           sonde 34 ne regarde que `anon`. Entre les deux, les droits
--           d'EXÉCUTION de `authenticated` n'étaient empreints par AUCUNE sonde
--           — or c'est exactement ce que le correctif w477 accorde, et w477a
--           récidivé TROIS fois. Une perte d'`execute` pour `authenticated` d'un
--           seul côté passait sous toutes les sondes. Trou nommé le 25.10 au
--           matin, confirmé par la mesure, comblé ici.
-- attendu : la MÊME empreinte des deux côtés, et `noch_offen_fuer_public` à ZÉRO.
--           MESURÉ le 25.10 par la poseuse (les deux mondes) : **219 droits,
--           identiques aux deux mondes, 0 fonction encore ouverte à `public`**,
--           empreinte `e81c4b7f4a8ca53862f0743db85f8091`.
--           ⚠ RÉSERVE SUR CETTE EMPREINTE, et elle est honnête : le md5 dépend du
--           format exact de la ligne agrégée, et la requête de la poseuse n'est
--           pas celle écrite ici. Les deux nombres (219 · 0) sont, eux,
--           indépendants du format : ce sont eux qui valent comme attendu tant
--           que CETTE sonde n'a pas été jouée une première fois. Au premier
--           relevé, remplacer l'empreinte ci-dessus par celle qu'elle rend.
-- `proacl is null` EST la récidive w477 : un proacl nul veut dire « EXECUTE à
--           PUBLIC par défaut », ce que Postgres rend à chaque `create function`.
--           C'est le mécanisme même du n°367 (27.08) et de w477.
select md5(string_agg(zeile, E'\n' order by zeile))          as execute_abdruck,
       count(*)                                              as rechte,
       count(*) filter (where offen_fuer_public)             as noch_offen_fuer_public
  from (select pr.proname || '|' || pg_get_function_identity_arguments(pr.oid) as zeile,
               (pr.proacl is null
                 or exists (select 1 from aclexplode(pr.proacl) a
                             where a.grantee = 0 and a.privilege_type = 'EXECUTE')) as offen_fuer_public
          from pg_proc pr
         where pr.pronamespace = 'public'::regnamespace
           and has_function_privilege('authenticated', pr.oid, 'execute')) t;

-- =============================================================================
--  FIN — 39 sondes : 00 à 37, puis 39. (Il n'y a PAS de sonde 38 : le numéro 39
--  a été donné par la coordination pour nommer le point aveugle de w477, et on
--  ne renumérote pas un relevé déjà cité.)
--  Aucune écriture, aucun DDL : les 39 instructions commencent par SELECT ou
--  WITH, et toutes passent un vrai moteur PostgreSQL (banc-sondes.mjs).
--  Le relevé se reporte dans TABLEAU-ECART.md, une ligne par sonde.
-- =============================================================================
