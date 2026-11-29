-- =============================================================================
-- scripts/betrieb/herkunft-403-releve.sql — LES 403 DE tagesbericht_herkunft_lesen (M3, bus t35p, 29.11) : un relevé en NOMBRES.
-- À JOUER PAR M3 (psql), en prod : la transaction est READ ONLY — Postgres refuse toute écriture.
--
-- CE QUE LA BASE NE GARDE PAS : les réponses HTTP. Un 403 de PostgREST vient d'un 42501 levé dans la fonction
--  (tagesbericht_konto / tagesbericht_vorschlag_konto) : la transaction est annulée, RIEN n'est écrit. Le compte des
--  403 et leurs comptes appelants ne se lisent que dans les journaux de l'API (Supabase, hors de Postgres).
-- CE QU'ELLE GARDE, et que ce relevé sort :
--  1) l'état des deux clés aujourd'hui (an / aus / absent / autre) : tagesbericht:modul, tagesbericht:vorschlag ;
--  2) leurs bascules depuis le 24.11 (event_log, audit de app_config) : l'heure UTC à la minute, avant → après ;
--  3) les comptes par CLASSE DU SERVEUR (l'ordre exact de tagesbericht_konto puis tagesbericht_vorschlag_konto) :
--     inaktiv (refus) · leitung (sonder.vollzugriff : refus de herkunft_lesen) · buero (seul admis) · sonst (pas un
--     compte Büro : refus) — combien, combien vus depuis le 27.11, combien ont un jour du 26 au 29.11, combien de
--     champs portent une marque de provenance.
-- Ce qui ne sort JAMAIS : un nom, un e-mail, un id, un texte de rapport. Des classes, des heures, des nombres.
-- Banc : src/modules/tagesbericht/__tests__/herkunft-403-releve-pglite.test.js.
-- =============================================================================
begin transaction read only;
set local statement_timeout = '30s';

-- 1) les clés, aujourd'hui
select s.schluessel,
       case when c.value is null or not (c.value ? s.schluessel) then 'absent'
            when c.value ->> s.schluessel = 'an' then 'an'
            when c.value ->> s.schluessel = 'aus' then 'aus' else 'andere' end as wert
  from (values ('tagesbericht:modul'), ('tagesbericht:vorschlag')) s(schluessel)
  left join public.app_config c on c.key = 'read_from'
 order by 1;

-- 2) leurs bascules depuis le 24.11 (UTC, à la minute)
with w(x) as (values ('tagesbericht:modul'), ('tagesbericht:vorschlag')),
z as (
  select e.am, w.x as schluessel,
         case when e.typ = 'app_config.update' then e.payload -> 'alt' -> 'value' end as alt_v,
         case when e.typ = 'app_config.update' then e.payload -> 'neu' -> 'value'
              when e.typ = 'app_config.insert' then e.payload -> 'value' end as neu_v
    from public.event_log e cross join w
   where e.tabelle = 'app_config' and e.am >= timestamptz '2026-11-24 00:00:00+00'
     and e.typ in ('app_config.update', 'app_config.insert')
     and coalesce(e.payload -> 'neu' ->> 'key', e.payload ->> 'key') = 'read_from'
), n as (
  select am, schluessel,
         case when alt_v is null or not (alt_v ? schluessel) then 'absent' when alt_v ->> schluessel = 'an' then 'an'
              when alt_v ->> schluessel = 'aus' then 'aus' else 'andere' end as vorher,
         case when neu_v is null or not (neu_v ? schluessel) then 'absent' when neu_v ->> schluessel = 'an' then 'an'
              when neu_v ->> schluessel = 'aus' then 'aus' else 'andere' end as nachher
    from z
)
select to_char(am at time zone 'UTC', 'YYYY-MM-DD HH24:MI') as am_utc, schluessel, vorher, nachher
  from n where vorher <> nachher
 order by am, schluessel;

-- 3) les comptes par classe du serveur
with k as (
  select p.id, p.zuletzt_gesehen_am,
         case when not coalesce(p.aktiv, true) then 'inaktiv'
              when coalesce(public.hat_recht_fuer(p.id, 'sonder.vollzugriff'), false) then 'leitung'
              when p.role = 'disposition' then 'buero'
              else 'sonst' end as klasse
    from public.profiles p
)
select k.klasse,
       count(*)::int as konten,
       count(*) filter (where k.zuletzt_gesehen_am >= timestamptz '2026-11-27 00:00:00+01')::int as gesehen_seit_27_11,
       count(*) filter (where exists (select 1 from public.tagesbericht_tage g where g.profil_id = k.id and g.datum = date '2026-11-26'))::int as tag_26_11,
       count(*) filter (where exists (select 1 from public.tagesbericht_tage g where g.profil_id = k.id and g.datum = date '2026-11-27'))::int as tag_27_11,
       count(*) filter (where exists (select 1 from public.tagesbericht_tage g where g.profil_id = k.id and g.datum = date '2026-11-28'))::int as tag_28_11,
       count(*) filter (where exists (select 1 from public.tagesbericht_tage g where g.profil_id = k.id and g.datum = date '2026-11-29'))::int as tag_29_11,
       coalesce(sum((select count(*) from public.tagesbericht_tage g join public.tagesbericht_eintraege e on e.tag_id = g.id
                      where g.profil_id = k.id and e.herkunft <> '{}'::jsonb)), 0)::int as felder_mit_herkunft
  from k
 group by k.klasse
 order by array_position(array['leitung', 'buero', 'sonst', 'inaktiv'], k.klasse);

rollback;
