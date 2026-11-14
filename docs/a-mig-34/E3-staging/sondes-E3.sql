-- =============================================================================
-- sondes-E3.sql v1 — A.mig, 14.11.2026. E3 STAGING SEUL (M4 …2452). LECTURE SEULE. Jouer AVANT, puis APRÈS 6a+6b.
-- Testées sur copie locale du schéma prod (après n°9) avec l'état staging du 05.11 reproduit.
-- =============================================================================
select 'E3_ETAT' as sonde,
  (select status::text from public.monatsabschluesse where kanal = 'baustelle' and monat = '2026-08') as statut_2026_08,
  (select wiedergeoeffnet_grund is not null from public.monatsabschluesse where kanal = 'baustelle' and monat = '2026-08') as motif,
  (select count(*) from public.monatsabschluesse m where m.kanal = 'baustelle' and m.monat = '2026-08' and m.status = 'geschlossen'
     and m.daten is null and coalesce(m.notiz, '') like 'SEMIS-213%') as ligne_l8,
  coalesce((select (a.value::jsonb) ? '2026-08' from public.app_state a where a.key = 'state:monatsabschluss'), false) as kv_a_2026_08,
  public.kv_spiegel_an('stammdaten') as miroir_stammdaten,
  public.kvs_stammdaten_paritaet() ->> 'abweichend' as abweichend,
  public.kvs_stammdaten_paritaet() ->> 'fehlt' as fehlt,
  (select count(*) from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p') and not c.relispartition
     and c.relname not in (select tabelle from public.tabellen_klassen)) as sans_classe,
  to_regclass('public.audit_e3_monat_2026_08_sicherung') is not null as sauv_6a,
  to_regclass('public.audit_e3_mitarbeiter_sicherung') is not null as sauv_6b,
  (select count(*) from public.tabellen_klassen where tabelle in ('audit_e3_monat_2026_08_sicherung', 'audit_e3_mitarbeiter_sicherung') and klasse = 'system') as classes_e3,
  (select count(*) from public.event_log where aktion in ('lohn_monat_wieder_geoeffnet', 'kv_spiegel_angeglichen')
     and ref_text in ('2026-08', 'kv_spiegel:stammdaten')) as traces;
-- AVANT attendu (staging 05.11) : geschlossen|f|1|f|f|>0 (120)|0|0|f|f|0|0
--   STOP si ligne_l8 ≠ 1, kv_a_2026_08 = t, miroir_stammdaten = t ou sans_classe ≠ 0 (me le dire).
-- APRÈS 6a+6b attendu :           offen|t|0|f|t|0|0|0|t|t|2|2
-- APRÈS les deux retours :        geschlossen|f|1|f|f|>0|0|0|t|t|2|3   (sauvegardes et classes restent ; +1 trace kv_spiegel ; le retour 6a trace « lohn_monat_geschlossen »)
