-- =============================================================================
-- PERF 03.11.2026 (audit Prod, pg_stat_statements) — LA PORTE DES TABLES NE
-- RECOMPOSE PLUS state:zeitbefunde À CHAQUE LECTURE, ET lohnsaetze SORT DE dual.
-- =============================================================================
-- BEFUND (Prod uvtruhrykxkvjutbzkup, 03.11., lecture seule, EXPLAIN ANALYZE) :
--  kv_tabellen_lesen : 21 k appels Ø 93 ms (max 7,9 s) ; versionnée 33 k Ø 46 ms.
--  Clé par clé, un appel = app_state_lesbar (13–20 ms, hors de ce lot) + le chemin :
--   · state:zeitbefunde (read_from kvs:zeitbefunde = tables, 89 Ko) : lignes
--     « eigen » (table zeitbefunde) → kvl_quelle_sql NULL → l'ANCIEN chemin,
--     kvl_zusammensetzen(kvl_zeilen(…)) à chaque lecture : 36–47 ms (porte
--     entière 50–57 ms pour un compte qui lit la clé). Jamais gardé : zeitbefunde
--     n'est pas dans kvl_gemerkt_domaenen.
--   · fuelreq / fuhrpark : déjà gardés (kv_lese_wert, 130100) — 4,6–6,7 ms ;
--     le reste de leurs 22–40 ms = app_state_lesbar + la PART du Mitarbeiter.
--   · state:lohnsaetze (kvs:lohnsaetze = dual) : recomposition (9–11 ms) PLUS
--     comparaison jsonb à chaque lecture, pour rendre… la valeur du KV.
--     kv_lese_abweichungen : 4 « spiegel » (v2844…v3786, la dernière le
--     30.10 11:04, APRÈS kvs:lohnsaetze:seit = 29.10 14:25). Aujourd'hui (v3927)
--     recomposition ≡ KV en jsonb, mais PAS octet pour octet.
--   · state:verwaltung (369 ms) N'EST PAS un chemin tables : kvl_domaene = NULL
--     (read_from « verwaltung » = interrupteur de module, pas kvs:) ; les 375 ms
--     sont la PART (app_state_eigen_lesen, 209 Ko projetés) des comptes à qui
--     app_state_lesbar refuse la clé — hors de ce lot (droits).
--  Parité mesurée en Prod (lecture seule, md5) : le texte de l'ancien chemin
--  pour state:zeitbefunde = bf578e5f65507898bec7438aa297405a = le KV, et le
--  chemin groupé ci-dessous (kvl_wert_sql sur la source zeitbefunde) donne
--  le MÊME md5, 89 380 octets.
--
-- WAS :
--  ① kvl_quelle_sql : la source groupée de zeitbefunde (les MÊMES lignes que
--    kvl_zeilen : daten non nul ; identité befund_schluessel, unique par
--    zeitbefunde_schluessel_idx ; zv = tableoid:ctid:xmin). La recomposition
--    passe alors par kvl_wert_sql (même texte, 130000) et, avec ②, par la
--    mémoire de 130100 : clé (schluessel) × kv_version × « stand » (spec,
--    heure de la forme, nombre et empreinte des lignes) — toute écriture du
--    KV OU du miroir change la version ou l'empreinte, le lecteur suivant
--    recompose. Le premier lecteur d'une version paie, les suivants non.
--  ② kvl_gemerkt_domaenen + 'zeitbefunde' (une ligne de plus dans kv_lese_wert,
--    ≈ 90 Ko). kvl_eigen_teil ne change pas de comportement : il exige en plus
--    un projecteur pur (material) pour la part du MA.
--  ③ read_from : kvs:lohnsaetze dual → kv (le geste RÜCKWEG de
--    scripts/w4/lese-schalter.mjs : la clé et « :seit » retirées). Pourquoi
--    pas tables : la règle de bascule refuse tables après une abweichung
--    depuis dual (4, dont une après :seit) et le texte n'est pas identique
--    octet pour octet. En dual la porte RENDAIT DÉJÀ la valeur du KV : en kv
--    le navigateur lit app_state directement — MÊME valeur, par construction ;
--    sans recomposition, sans comparaison, sans forme tenue à l'écriture.
--    (Audit collisions 03.11 : 157 auto-collisions sur lohnsaetze en dual.)
--  CE QUI NE CHANGE PAS : kv_tabellen_lesen, kvl_tabellen_text, kvl_wert_sql,
--  les droits, le Schreibpfad, les miroirs, la part du Mitarbeiter.
--  Bancs : src/__tests__/perf-0311/perf-lese-form-cache-pglite.test.js.
-- REJOUABLE : create or replace ; ③ ne touche que kvs:lohnsaetze = 'dual'.
-- ROLLBACK :
--   rejouer kvl_quelle_sql de 20261030130000 et kvl_gemerkt_domaenen de
--   20261030130100 (create or replace) ;
--   delete from public.kv_lese_wert where schluessel = 'state:zeitbefunde';
--   lohnsaetze en dual : node scripts/w4/lese-schalter.mjs schalten --dom lohnsaetze --modus dual …
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create or replace function public.kvl_quelle_sql(p_domaene text)
returns text
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select case
    when q.zeilen = 'kv4' then
      format('select t.teil, t.eintrag_id, t.daten, t.tableoid::text || '':'' || t.ctid::text || '':'' || t.xmin::text as zv '
             'from public.%I t where t.quelle = $1', q.tabelle)
    when q.domaene = 'fuhrpark' then
      'select t.teil, t.eintrag_id, t.daten, t.tableoid::text || '':'' || t.ctid::text || '':'' || t.xmin::text as zv '
      'from public.fuhrpark_kv_eintraege t where t.quelle = $1 '
      'union all '
      'select ''fahrzeuge'', f.source_key, f.daten, f.tableoid::text || '':'' || f.ctid::text || '':'' || f.xmin::text '
      'from public.fahrzeuge f where f.daten is not null'
    -- 03.11.2026 PERF : les lignes de kvl_zeilen('zeitbefunde', …), à l'identique ($1 nommé pour son type)
    when q.domaene = 'zeitbefunde' then
      'select ''''::text as teil, z.befund_schluessel as eintrag_id, z.daten, '
      'z.tableoid::text || '':'' || z.ctid::text || '':'' || z.xmin::text as zv '
      'from public.zeitbefunde z where z.daten is not null and $1::text is not null'
  end
  from public.kv_lese_quellen q
 where q.domaene = p_domaene
   and not exists (select 1 from jsonb_array_elements(q.spec) s
                    where coalesce(s ->> 'form', '') not in ('liste', 'objekt', 'wert'))
   -- plusieurs parties : chacune nomme sa clé (une clé nulle faisait lever l'ancien chemin)
   and not exists (select 1 from jsonb_array_elements(q.spec) s
                    where jsonb_array_length(q.spec) > 1 and s -> 'pfad' ->> 0 is null)
$$;
revoke all on function public.kvl_quelle_sql(text) from public, anon, authenticated;

-- ② ---------------------------------------------------------------------------
create or replace function public.kvl_gemerkt_domaenen()
returns text[]
language sql
immutable
set search_path = public, pg_temp
as $$ select array['material', 'bestaetigungen', 'bestaetigungen_v1', 'fuelreq', 'fuhrpark', 'notation', 'zeitbefunde'] $$;
revoke all on function public.kvl_gemerkt_domaenen() from public, anon, authenticated;

-- ③ ---------------------------------------------------------------------------
update public.app_config
   set value = value - 'kvs:lohnsaetze' - 'kvs:lohnsaetze:seit'
 where key = 'read_from'
   and value ->> 'kvs:lohnsaetze' = 'dual';
