-- =============================================================================
-- JOSAN · LAGE (S5-LAGE, 23.12.2026) — HILFT JOSAN ? (V5 §12, Ziffer 5)
--   · josan_band_zaehler : combien de phrases de la bande par jour, écran et dimension ont été vues, ouvertes, réglées ensuite,
--     remises à plus tard, refusées ; et combien d'écrans où Josan n'avait rien à dire.
--   · NI COMPTE, NI PROFIL, NI NOM, NI SUJET : la table compte des gestes, elle ne dit pas de qui. Ce n'est pas un suivi des personnes.
--   · josan_band_zaehlen(p_liste) : un paquet, une écriture ; compte actif du bureau. josan_band_messung(p_tage) : le résumé, sans le détail
--     par écran ; Geschäftsführung et Administrator (zwilling_darf_regeln).
-- Clé josan:zwilling_eins_1223 ; éteinte (≠ « an ») : les deux répondent 55000. Dépend de 20261213030000 et suivantes.
-- Inverse : supabase/rollback/20261223361000_josan_band_messung_1223_inverse.sql
-- =============================================================================
create table if not exists public.josan_band_zaehler (
  tag       date not null,
  ort       text not null check (ort ~ '^[a-z0-9_]{1,40}$'),
  dimension text not null check (dimension in ('kompass', 'vorschau', 'radar', 'kette', 'zwilling', 'assistent', 'erfahrung', '-')),
  geste     text not null check (geste in ('gezeigt', 'geoeffnet', 'geloest', 'spaeter', 'abgelehnt', 'sprach', 'still')),
  n         integer not null check (n between 1 and 1000000),
  primary key (tag, ort, dimension, geste)
);
comment on table public.josan_band_zaehler is
  'S5-LAGE (23.12.2026) : Zähler der Hinweise von Josan je Tag, Schirm und Dimension. Ohne Konto, Profil, Name oder Inhalt. Nur über RPC.';
alter table public.josan_band_zaehler enable row level security;
revoke all on table public.josan_band_zaehler from public, anon, authenticated;
do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('josan_band_zaehler', 'betrieb', 'Josan (23.12) : anonyme Zähler der Hinweise, aus dem Betrieb.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;

create or replace function public.josan_eins_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'josan:zwilling_eins_1223' from public.app_config where key = 'read_from'), '') = 'an';
$$;

create or replace function public.josan_band_zaehlen(p_liste jsonb)
returns integer language plpgsql volatile security definer set search_path = '' as $$
declare
  heute date := (now() at time zone 'Europe/Berlin')::date;
  zeilen int;
begin
  if auth.uid() is null or cardinality(public.zwilling_konto_profile(auth.uid())) = 0 then
    raise exception 'Nur für das Büro' using errcode = '42501';
  end if;
  if not public.josan_eins_an() then raise exception 'Ausgeschaltet' using errcode = '55000'; end if;
  if jsonb_typeof(p_liste) is distinct from 'array' or jsonb_array_length(p_liste) not between 1 and 200
     or exists (select 1 from jsonb_array_elements(p_liste) e
                 where jsonb_typeof(e) <> 'object' or coalesce(e ->> 'ort', '') !~ '^[a-z0-9_]{1,40}$'
                    or coalesce(e ->> 'dimension', '') not in ('kompass', 'vorschau', 'radar', 'kette', 'zwilling', 'assistent', 'erfahrung', '-')
                    or coalesce(e ->> 'geste', '') not in ('gezeigt', 'geoeffnet', 'geloest', 'spaeter', 'abgelehnt', 'sprach', 'still')
                    or coalesce(e ->> 'n', '') !~ '^[1-9][0-9]{0,2}$') then
    raise exception 'Ungültige Zählung' using errcode = '22023';
  end if;
  insert into public.josan_band_zaehler as z (tag, ort, dimension, geste, n)
  select heute, e ->> 'ort', e ->> 'dimension', e ->> 'geste', sum((e ->> 'n')::int)::int
    from jsonb_array_elements(p_liste) e group by 1, 2, 3, 4 order by 2, 3, 4
  on conflict (tag, ort, dimension, geste) do update set n = least(1000000, z.n + excluded.n);
  get diagnostics zeilen = row_count;
  return zeilen;
end
$$;

create or replace function public.josan_band_messung(p_tage integer default 28)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  heute date := (now() at time zone 'Europe/Berlin')::date;
  tage  int := least(greatest(coalesce(p_tage, 28), 1), 90);
begin
  if auth.uid() is null or not public.zwilling_darf_regeln(auth.uid()) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if not public.josan_eins_an() then raise exception 'Ausgeschaltet' using errcode = '55000'; end if;
  return (
    with z as (select dimension, geste, n, tag from public.josan_band_zaehler where tag > heute - tage),
         g as (select geste, sum(n)::int n from z group by geste),
         d as (select dimension, jsonb_object_agg(geste, n) w from (select dimension, geste, sum(n)::int n from z where dimension <> '-' group by 1, 2) x group by dimension)
    select jsonb_build_object('tage', tage, 'seit', (select min(tag) from z),
      'summe', coalesce((select jsonb_object_agg(geste, n) from g), '{}'::jsonb),
      'dimensionen', coalesce((select jsonb_object_agg(dimension, w) from d), '{}'::jsonb)));
end
$$;
revoke all on function public.josan_eins_an() from public, anon, authenticated;
revoke all on function public.josan_band_zaehlen(jsonb) from public, anon;
revoke all on function public.josan_band_messung(integer) from public, anon;
grant execute on function public.josan_eins_an() to service_role;
grant execute on function public.josan_band_zaehlen(jsonb) to authenticated, service_role;
grant execute on function public.josan_band_messung(integer) to authenticated, service_role;
