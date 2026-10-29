-- =============================================================================
-- KOLLISIONS-SPUR (29.10.2026, K3-KOLLISION-SPUR ; Koordinator #20 6491754570,
-- Vorschlag K3-STORAGE #36 6491728180 §5) — LE COMPTE DES COLLISIONS PAR CLÉ
-- Vormals Nummer 20261030411000 (umnummeriert, Koordinator #36 6492491890 : nach
-- den in Prod eingespielten 20261031010000/…010100 ; Bereich 0900xx).
-- =============================================================================
-- Un CAS sur app_state qui touche 0 ligne ne déclenche aucun trigger ; une RPC
-- qui répond {ok:false, grund:'kollision'} n'écrit rien. Le client rejoue
-- (`mitWiederholung`, storage.js) et la collision ne laisse AUCUNE trace au
-- serveur : la mesure (scripts/kollision/messung.mjs) ne voit que celles qui
-- ont atteint une file d'attente. Cette migration pose le compteur, rien d'autre :
--   · kv_kollision_zaehler (schluessel_gefaltet, tag, n) : le NOM PLIÉ de la
--     clé, le jour (Europe/Berlin), le nombre. Ni valeur, ni auteur, ni uid.
--     RLS sans aucune policy : authenticated ne lit ni n'écrit ; service_role
--     n'a que SELECT (la mesure) ; écriture par la seule RPC.
--   · kollision_schluessel_falten(text) : le pli de messung.mjs (FALTEN_SQL :
--     plan:praesenz:<Woche>, chat:konv:<id>, file:<id>, foto:<id>, geo:<id>,
--     geoadr:<id>, route:<id>, state:eventlog_<Tranche>, demo: à part), puis
--     tout uuid → <id>, toute adresse → <mail>, tout nombre de 6 chiffres et
--     plus → <n>. Une clé illisible (trop longue, caractère hors
--     [A-Za-z0-9_:.<>-]) rend NULL et ne compte pas.
--   · kollision_zaehlen(p_keys text[]) : SECURITY DEFINER, au plus 20 clés,
--     upsert n = n + 1 par clé. N'agit QUE si app_config.kollision_spur = 'an' ;
--     absent ou autre valeur : AUS (le défaut), rien n'est écrit.
--
-- Additive : une table, deux fonctions neuves. Aucun droit existant touché,
-- role_permissions intact (règle 6491613069), aucun recht neuf : la RPC est
-- ouverte à tout compte connecté, comme l'écriture qu'elle compte. Le Schalter
-- n'est PAS posé ici (absent = AUS) ; il s'allume par app_config (config.write).
--
-- ROLLBACK :
--   delete from public.app_config where key = 'kollision_spur';
--   drop function if exists public.kollision_zaehlen(text[]);
--   drop function if exists public.kollision_schluessel_falten(text);
--   delete from public.tabellen_klassen where tabelle = 'kv_kollision_zaehler';
--   drop table if exists public.kv_kollision_zaehler;
-- =============================================================================
create table if not exists public.kv_kollision_zaehler (
  schluessel_gefaltet text not null check (char_length(schluessel_gefaltet) between 1 and 120),
  tag date not null,
  n bigint not null default 0 check (n >= 0),
  primary key (schluessel_gefaltet, tag)
);

alter table public.kv_kollision_zaehler enable row level security;
revoke all on table public.kv_kollision_zaehler from public, anon, authenticated, service_role;
grant select on table public.kv_kollision_zaehler to service_role;

-- Klasse (Entscheid Koordinator #36 6493869369) : technische Messung wie event_idempotenz,
-- presence, geo_cache — keine Betriebsdaten des Inhabers.
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key) values
  ('kv_kollision_zaehler', 'system', 'Compteur technique des collisions : mesure, pas de donnee metier.', null)
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

create or replace function public.kollision_schluessel_falten(p_key text)
returns text
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  v_demo boolean;
  k text;
begin
  if p_key is null or char_length(p_key) = 0 or char_length(p_key) > 200 then
    return null;
  end if;
  v_demo := p_key like 'demo:%';
  k := regexp_replace(p_key, '^demo:', '');
  k := case
    when k like 'plan:praesenz:%' then 'plan:praesenz:<Woche>'
    when k like 'chat:konv:%' then 'chat:konv:<id>'
    when k like 'file:%' then 'file:<id>'
    when k like 'foto:%' then 'foto:<id>'
    when k like 'geo:%' then 'geo:<id>'
    when k like 'geoadr:%' then 'geoadr:<id>'
    when k like 'route:%' then 'route:<id>'
    when k ~ '^state:eventlog_(live|archiv)_' then 'state:eventlog_<Tranche>'
    else k
  end;
  k := regexp_replace(k, '[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}', '<id>', 'g');
  k := regexp_replace(k, '[^:]+@[^:]+', '<mail>', 'g');
  k := regexp_replace(k, '[0-9]{6,}', '<n>', 'g');
  k := (case when v_demo then 'demo:' else '' end) || k;
  if char_length(k) > 120 or k !~ '^[A-Za-z0-9_:.<>-]+$' then
    return null;
  end if;
  return k;
end;
$$;

revoke all on function public.kollision_schluessel_falten(text) from public, anon, authenticated, service_role;

create or replace function public.kollision_zaehlen(p_keys text[])
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_n int := 0;
begin
  if auth.uid() is null then
    raise exception 'kollision_zaehlen: nicht angemeldet' using errcode = '42501';
  end if;
  if coalesce((select value #>> '{}' from public.app_config where key = 'kollision_spur'), 'aus') <> 'an' then
    return jsonb_build_object('ok', true, 'spur', 'aus', 'gezaehlt', 0);
  end if;
  if coalesce(cardinality(p_keys), 0) > 20 then
    raise exception 'kollision_zaehlen: höchstens 20 Schlüssel je Aufruf' using errcode = '22023';
  end if;
  with f as (
    select public.kollision_schluessel_falten(k) s from unnest(coalesce(p_keys, '{}'::text[])) k
  ), g as (
    select s, count(*) c from f where s is not null group by s
  ), ins as (
    insert into public.kv_kollision_zaehler (schluessel_gefaltet, tag, n)
    select s, (now() at time zone 'Europe/Berlin')::date, c from g
    on conflict (schluessel_gefaltet, tag) do update set n = public.kv_kollision_zaehler.n + excluded.n
    returning 1
  )
  select coalesce(sum(c), 0)::int into v_n from g;
  return jsonb_build_object('ok', true, 'spur', 'an', 'gezaehlt', v_n);
end;
$$;

revoke all on function public.kollision_zaehlen(text[]) from public, anon, authenticated;
grant execute on function public.kollision_zaehlen(text[]) to authenticated, service_role;

comment on table public.kv_kollision_zaehler is
  'Kollisions-Spur (29.10) : Kollisionen je gefaltetem Schlüssel und Tag. Kein Inhalt, kein Autor. Schreiben nur über kollision_zaehlen, Lesen service_role.';
comment on function public.kollision_zaehlen(text[]) is
  'Kollisions-Spur (29.10) : zählt bis zu 20 Schlüssel (im Server gefaltet), nur bei app_config.kollision_spur = ''an''.';
