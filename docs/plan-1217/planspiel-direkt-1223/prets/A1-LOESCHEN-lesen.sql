-- A1 (23.12.2026) — LECTURE SEULE. Combien d'effacements du Wochenplan se sont arrêtés à moitié avant 5cebb117ec1 ?
-- Le résultat ne porte que des nombres et des mois : ni nom, ni Baustelle, ni personne.
-- Limite : le journal garde un nombre borné d'entrées ; les plus vieilles ont pu en sortir. Le compte est donc un minimum.
begin transaction read only;
with journal as (
  select e.x as e
  from public.app_state s
  cross join lateral jsonb_array_elements(case when left(ltrim(s.value::text), 1) = '[' then (s.value::text)::jsonb else '[]'::jsonb end) as e(x)
  where s.key = 'state:kaskade_journal' and e.x ->> 'art' = 'baustelle_geloescht'
), fall as (
  select substr(e ->> 'begonnenAm', 1, 7) as monat,
         (e ->> 'offen') = 'true' as offen,
         (e -> 'fehler' -> 'tabellen') is not null as server_nein,
         (e -> 'fehler' -> 'tabellen' ->> 'grund') ~* 'darf keinen|42501|permission' as recht_fehlt,
         (e -> 'erledigt' -> 'speicher') is not null as lot_gelaufen,
         (e -> 'erledigt' -> 'dateien') is not null as dateien_gelaufen,
         case when (e -> 'fehler' -> 'chat' -> 'angaben' ->> 'verschoben') ~ '^\d+$'
              then (e -> 'fehler' -> 'chat' -> 'angaben' ->> 'verschoben')::int else 0 end as chats_bewegt
  from journal
)
select monat,
       count(*)                                                                      as loeschungen,
       count(*) filter (where server_nein)                                           as vom_server_abgelehnt,
       count(*) filter (where server_nein and recht_fehlt)                           as davon_ohne_recht,
       count(*) filter (where server_nein and not lot_gelaufen)                      as halb_stehen_geblieben,
       count(*) filter (where server_nein and not lot_gelaufen and dateien_gelaufen) as davon_dateien_schon_weg,
       coalesce(sum(chats_bewegt) filter (where server_nein and not lot_gelaufen), 0) as chats_bewegt,
       count(*) filter (where offen)                                                 as noch_offen
from fall group by monat order by monat;
rollback;
