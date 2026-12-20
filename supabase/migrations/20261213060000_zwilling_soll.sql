-- =============================================================================
-- 20261213060000 · ZWILLING — LE SOLL DE LA LEITUNG POUR LA CHAÎNE DE L'HEURE (Z1, étape 3, 13.12.2026 ;
-- clé zwilling:stundenkette_1213). Fiche : docs/schalter/zwilling-stundenkette-1213.md.
--
-- Le Soll est DÉDUIT par le client (6 sources, concept ch. 4) ; ce fichier ne garde que la source de rang 1 : ce que la
-- Leitung a confirmé ou remplacé, en un geste. Rien n'est saisi d'autre ; l'Ist n'est jamais saisi.
-- ADDITIF : deux tables neuves (RLS armée, aucun accès direct), quatre fonctions. Aucune table existante n'est modifiée,
-- aucune table de paie lue. Rien n'est jamais effacé : « zurück zum abgeleiteten Wert » pose `aktiv = false`.
-- Dépend de 20261213030000 (zwilling_konto_profile, zwilling_darf_regeln).
-- AUS (clé absente ou ≠ « an ») : les portes répondent 55000.
-- =============================================================================

create table if not exists public.zwilling_soll (
  ziel          text primary key check (ziel ~ '^(gesamt|glied:[1-7]|bedingung:[a-z_]{2,30})$'),
  wert          numeric not null check (wert >= 0),
  einheit       text not null check (einheit in ('anteil', 'stunden', 'faelle')),
  art           text not null check (art in ('bestaetigt', 'ersetzt')),
  abgeleitet    jsonb,
  aktiv         boolean not null default true,
  geaendert_am  timestamptz not null default now(),
  geaendert_von uuid
);
comment on table public.zwilling_soll is
  'Z1 (13.12.2026) : le Soll de la chaîne de l''heure confirmé ou remplacé par la Leitung (rang 1). Nur über RPC. Nie löschen.';
alter table public.zwilling_soll enable row level security;
revoke all on table public.zwilling_soll from public, anon, authenticated;

create table if not exists public.zwilling_soll_verlauf (
  id         bigint generated always as identity primary key,
  ziel       text not null,
  vorher     jsonb,
  nachher    jsonb,
  von        uuid,
  von_profil text,
  am         timestamptz not null default now()
);
comment on table public.zwilling_soll_verlauf is 'Z1 (13.12.2026) : chaque geste sur un Soll — qui, quand, avant, après. Nie löschen.';
alter table public.zwilling_soll_verlauf enable row level security;
revoke all on table public.zwilling_soll_verlauf from public, anon, authenticated;

create or replace function public.zwilling_stundenkette_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'zwilling:stundenkette_1213' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.zwilling_stundenkette_an() from public, anon, authenticated;
grant execute on function public.zwilling_stundenkette_an() to service_role;

-- le garde : un compte du bureau, actif ; la clé allumée
create or replace function public.zwilling_soll_garde()
returns uuid language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid := auth.uid();
begin
  if ich is null or cardinality(public.zwilling_konto_profile(ich)) = 0 then
    raise exception 'Nur für das Büro' using errcode = '42501';
  end if;
  if not public.zwilling_stundenkette_an() then
    raise exception 'Die Stundenkette ist ausgeschaltet' using errcode = '55000';
  end if;
  return ich;
end;
$$;
revoke all on function public.zwilling_soll_garde() from public, anon, authenticated;
grant execute on function public.zwilling_soll_garde() to service_role;

-- lire : les Soll actifs de la Leitung, et si l'appelant peut les régler
create or replace function public.zwilling_soll_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
begin
  ich := public.zwilling_soll_garde();
  return jsonb_build_object(
    'soll', coalesce((select jsonb_agg(jsonb_build_object('ziel', s.ziel, 'wert', s.wert, 'einheit', s.einheit, 'art', s.art,
              'abgeleitet', s.abgeleitet, 'stand', s.geaendert_am) order by s.ziel)
              from public.zwilling_soll s where s.aktiv), '[]'::jsonb),
    'darf_regeln', public.zwilling_darf_regeln(ich),
    'gelesen_am', now());
end;
$$;
revoke all on function public.zwilling_soll_lesen() from public, anon;
grant execute on function public.zwilling_soll_lesen() to authenticated, service_role;

-- un geste : « bestaetigen » (le Soll déduit devient celui de la Leitung) · « ersetzen » (une autre valeur) ·
-- « zuruecksetzen » (retour au Soll déduit : aktiv = false, la ligne reste). Geschäftsführung et Administrator seulement.
create or replace function public.zwilling_soll_setzen(p_ziel text, p_geste text, p_wert numeric default null, p_einheit text default null,
  p_abgeleitet jsonb default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_alt public.zwilling_soll%rowtype;
  v_profil text;
begin
  ich := public.zwilling_soll_garde();
  if not public.zwilling_darf_regeln(ich) then raise exception 'Nur Geschäftsführung oder Administrator' using errcode = '42501'; end if;
  if p_ziel is null or p_ziel !~ '^(gesamt|glied:[1-7]|bedingung:[a-z_]{2,30})$' or p_geste not in ('bestaetigen', 'ersetzen', 'zuruecksetzen') then
    raise exception 'Ungültige Angabe' using errcode = '22023';
  end if;
  if p_geste <> 'zuruecksetzen' and (p_wert is null or p_wert < 0 or p_einheit not in ('anteil', 'stunden', 'faelle')
     or (p_einheit = 'anteil' and p_wert > 1)) then
    raise exception 'Ungültiger Wert' using errcode = '22023';
  end if;
  v_profil := case when 'chefin' = any (public.zwilling_konto_profile(ich)) then 'chefin' else 'master' end;
  select * into v_alt from public.zwilling_soll where ziel = p_ziel for update;
  if p_geste = 'zuruecksetzen' then
    update public.zwilling_soll set aktiv = false, geaendert_am = now(), geaendert_von = ich where ziel = p_ziel;
  else
    insert into public.zwilling_soll (ziel, wert, einheit, art, abgeleitet, aktiv, geaendert_am, geaendert_von)
    values (p_ziel, p_wert, p_einheit, case when p_geste = 'bestaetigen' then 'bestaetigt' else 'ersetzt' end, p_abgeleitet, true, now(), ich)
    on conflict (ziel) do update set wert = excluded.wert, einheit = excluded.einheit, art = excluded.art, abgeleitet = excluded.abgeleitet,
      aktiv = true, geaendert_am = excluded.geaendert_am, geaendert_von = excluded.geaendert_von;
  end if;
  insert into public.zwilling_soll_verlauf (ziel, vorher, nachher, von, von_profil)
  values (p_ziel, case when v_alt.ziel is null then null else jsonb_build_object('wert', v_alt.wert, 'art', v_alt.art, 'aktiv', v_alt.aktiv) end,
          jsonb_build_object('geste', p_geste, 'wert', p_wert, 'einheit', p_einheit), ich, v_profil);
  return jsonb_build_object('ziel', p_ziel, 'geste', p_geste, 'wert', p_wert);
end;
$$;
revoke all on function public.zwilling_soll_setzen(text, text, numeric, text, jsonb) from public, anon;
grant execute on function public.zwilling_soll_setzen(text, text, numeric, text, jsonb) to authenticated, service_role;
