-- ============================================================
--  08.11.2026 · suite-w (ordre de A) — wortlaut-532 / K14 ① :
--  aucune migration ne tire un jour par « ::timestamp(tz)::date ».
--
--  20261108250800_waechter_uk_bedarf.sql, _uk_js_berlin_tag, branche
--  « date-heure SANS décalage », écrivait return (p::timestamp)::date.
--  Le résultat était juste (une heure murale de Berlin a pour jour sa
--  partie date), mais la forme est celle que K14 interdit, et le banc la
--  compte.
--
--  POURQUOI PAS « (p::timestamptz at time zone 'Europe/Berlin')::date »
--  sur cette branche : la chaîne n'a pas de décalage, p::timestamptz la
--  lirait dans le fuseau de la SESSION (UTC chez Supabase), puis la
--  décalerait vers Berlin : « 2026-11-08T23:30 » deviendrait le 09.11.
--  dates.js#dayDate (new Date(chaîne)) la lit en heure LOCALE : son jour
--  est sa partie date, sans calcul.
--
--  Remède à l'identique : « perform p::timestamp » garde la validation
--  (une heure impossible, 25:00, lève et rend null comme avant, via
--  « exception when others »), puis le jour est la partie date (left 10),
--  que l'expression régulière de la branche garantit au format AAAA-MM-JJ.
--  Les deux autres branches sont recopiées sans changement.
--
--  NON APPLIQUÉE par suite-w : A la pose, staging d'abord.
-- ============================================================

create or replace function public._uk_js_berlin_tag(p text)
returns date language plpgsql immutable set search_path = '' as $$
begin
  if p is null then return null; end if;
  if p ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then
    return ((p || 'T00:00:00Z')::timestamptz at time zone 'Europe/Berlin')::date;
  elsif p ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}[T ][0-9]{2}:[0-9]{2}(:[0-9]{2}(\.[0-9]+)?)?$' then
    perform p::timestamp;
    return left(p, 10)::date;
  elsif p ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}[T ][0-9]{2}:[0-9]{2}(:[0-9]{2}(\.[0-9]+)?)?(Z|[+-][0-9]{2}:?[0-9]{2})$' then
    return (p::timestamptz at time zone 'Europe/Berlin')::date;
  end if;
  return null;
exception when others then return null;
end $$;
