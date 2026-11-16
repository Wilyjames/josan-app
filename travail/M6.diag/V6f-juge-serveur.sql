-- =============================================================================
--  V6.f (16.11.2026, DIAG) — JUGES SERVEUR de la vague V6 (13 clés read_from :
--  12 « an », 1 « ein »). À jouer au STAGING, APRÈS la pose de V6.
--  LECTURE SEULE : trois SELECT. Rien n'est écrit, la carte n'est pas touchée.
--  Aucun compte de test nécessaire, aucun secret.
--  Source : code 8b2c35a640, banc m6/diag-v6f-1116 @1118004709 (src/__tests__/v6f/).
--
--  Aucune des 13 clés n'est lue par le serveur au gel (ni fonction SQL, ni edge) :
--  le serveur ne tranche AUCUN geste de V6, il n'y a donc pas de juge de session.
--  Mesuré sur PGlite (toutes les migrations du gel) : la pose n'écrit que
--  app_config (+ event_log / audit_kette) ; les verdicts lesbar/schreibbar des
--  17 profils sont identiques avant et après.
-- =============================================================================

-- J1 · LA CARTE. Attendu : 0 ligne (les 13 clés à leur valeur).
with v6(k, w) as (values
    ('abschluss.durchfuehrung_pflicht', 'an'),
    ('abschluss.erzwungen_mit_notiz', 'an'),
    ('abschluss:lohnkosten_beim_abschluss', 'an'),
    ('abwesenheit:krank_df_zuruecknehmen', 'an'),
    ('fuhrpark:bussgeld_abzug', 'an'),
    ('lohn.aussendienst_monatssperre', 'ein'),
    ('lohn:azk_lesefehler_sperre', 'an'),
    ('lohn:azk_vormonat_grund_folgemonat', 'an'),
    ('lohn:buero_freigabe_tueren', 'an'),
    ('lohn:bulletin_bis_heute', 'an'),
    ('lohn:freigabe_sperre_lesefehler', 'an'),
    ('lohn:pruef_vertrag_volumen', 'an'),
    ('lohn:vma_regel_geschlossen', 'an'))
select v6.k, v6.w as soll, c.value ->> v6.k as ist
  from v6, public.app_config c
 where c.key = 'read_from' and (c.value ->> v6.k) is distinct from v6.w;

-- J2 · LE COMPTE. Attendu au staging : 831 (cible CTRL 3288451ab1ca). En prod ce serait 828 (815 + 13).
select count(*) as schluessel from public.app_config c, jsonb_object_keys(c.value) k where c.key = 'read_from';

-- J3 · LE SERVEUR NE LIT AUCUNE DES 13 CLÉS. Attendu : 0 ligne.
--  (Une ligne = une fonction du staging que le gel n'a pas : à me signaler.)
select p.oid::regprocedure::text as funktion, v.k
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace,
       (values ('abschluss.durchfuehrung_pflicht'), ('abschluss.erzwungen_mit_notiz'), ('abschluss:lohnkosten_beim_abschluss'),
               ('abwesenheit:krank_df_zuruecknehmen'), ('fuhrpark:bussgeld_abzug'), ('lohn.aussendienst_monatssperre'),
               ('lohn:azk_lesefehler_sperre'), ('lohn:azk_vormonat_grund_folgemonat'), ('lohn:buero_freigabe_tueren'),
               ('lohn:bulletin_bis_heute'), ('lohn:freigabe_sperre_lesefehler'), ('lohn:pruef_vertrag_volumen'),
               ('lohn:vma_regel_geschlossen')) v(k)
 where n.nspname not in ('pg_catalog', 'information_schema') and p.prosrc like '%' || v.k || '%';
