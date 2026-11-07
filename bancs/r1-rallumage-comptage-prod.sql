-- Comptage LECTURE SEULE (aucune écriture) : ce que le 1er passage après rallumage enverrait maintenant.
-- À lancer par A en prod APRÈS la pose des migrations 20261106120600/150200, AVANT erinnerung_server=an.
with k as (select
  (select regexp_replace(value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb from public.app_state where key = 'state:wa') wa,
  (select regexp_replace(value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb from public.app_state where key = 'state:conf2') conf2,
  coalesce((select regexp_replace(value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb from public.app_state where key = 'state:conf'), '{}'::jsonb) conf,
  coalesce((select regexp_replace(value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb from public.app_state where key = 'state:antraege'), '[]'::jsonb) antr,
  coalesce((select regexp_replace(value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb -> 'urlaubFreigaben' from public.app_state where key = 'state:verwaltung'), '{}'::jsonb) frei),
p as (select o.tag, o.ma_id, min(o.gesendet) g
        from k, public.bestaetigung_offen_anwesend(now(), k.wa, k.conf2, k.conf, k.antr, k.frei) o
       where o.ma_id is not null group by o.tag, o.ma_id),
s as (select ma_id, ((now() at time zone 'Europe/Berlin')::date - (g at time zone 'Europe/Berlin')::date) tage from p)
select count(*) as cloches, count(distinct ma_id) as personnes,
       count(*) filter (where tage >= 3) as letzte_direkt, count(*) filter (where tage between 1 and 2) as stufe1,
       count(*) filter (where tage < 1) as noch_nicht,
       (select max(c) from (select count(*) c from s where tage >= 1 group by ma_id) x) as max_pro_person
  from s;
