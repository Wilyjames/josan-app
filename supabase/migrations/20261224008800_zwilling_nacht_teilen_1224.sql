-- =============================================================================
-- 20261224008800_zwilling_nacht_teilen_1224 · ZWILLING-SMART-3 (24.12.2026, ordre du Chef de 15:47, concept accepté à 16:05 :
--   « la nuit il simule demain et la semaine, le matin la solution est prête » ; T3 de prets/SMART-ZWILLING-TIEF-1224.md).
-- CONSTAT (prets/SRV2-NACHT-SERVEUR.md, mesuré) : le calcul de la répétition ne tient pas d'un seul trait dans une fonction du serveur
--   (trois à quatre fois le processeur permis). Avis de SRV2 : d'abord le PARTAGE — le premier bureau ouvert le soir calcule, le serveur
--   garde le résultat pour tous. Aucun calcul au serveur.
-- ICI : une petite table fermée et deux portes.
--   · zwilling_nacht_probe : un jour (tag) → ce que l'appareil gardait déjà pour lui seul (zwillingNacht/merken.js) : les comptes, et pour
--     chaque panne une empreinte courte. AUCUN nom, AUCUN geste, AUCUNE phrase libre : la porte d'écriture ne garde que ces champs.
--   · zwilling_nacht_probe_lesen(tag)      : qui voit le Wochenplan (ansicht.plan) lit le résultat du jour.
--   · zwilling_nacht_probe_schreiben(tag, merk) : la même personne le pose (le dernier calcul gagne). Les jours passés sont retirés ici.
-- CLÉS : zwilling:nacht_probe_1224 ET zwilling:nacht_teilen_1224 « an ». L'une AUS : la lecture rend { an: false }, l'écriture ne garde rien.
-- Aucune tâche pg_cron, aucune fonction Edge, aucun message. La table n'est lisible que par ces portes.
-- INVERSE : supabase/rollback/20261224008800_zwilling_nacht_teilen_1224_inverse.sql · BANC : src/__tests__/zwilling-nacht-1224/teilen-pglite.test.js
-- =============================================================================
create table if not exists public.zwilling_nacht_probe (
  tag           date primary key,
  merk          jsonb not null,
  gerechnet_am  timestamptz not null default now(),
  gerechnet_von uuid
);
comment on table public.zwilling_nacht_probe is 'T3 (24.12.2026) : le résultat partagé de la répétition du Zwilling pour un jour : comptes et empreintes, sans nom. Lu et écrit par zwilling_nacht_probe_lesen / _schreiben seulement.';
alter table public.zwilling_nacht_probe enable row level security;
revoke all on table public.zwilling_nacht_probe from public, anon, authenticated;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is null then return; end if;
  insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
    ('zwilling_nacht_probe', 'system', 'T3 (24.12.2026) : Ergebnis der Probe des Zwillings je Tag (Zahlen und Abdrücke, ohne Namen), neu gerechnet beim nächsten Öffnen.', null, 0)
  on conflict (tabelle) do nothing;
end $kl$;

create or replace function public.zwilling_nacht_teilen_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select (c.value ->> 'zwilling:nacht_probe_1224') = 'an' and (c.value ->> 'zwilling:nacht_teilen_1224') = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.zwilling_nacht_teilen_an() from public, anon, authenticated;

create or replace function public.zwilling_nacht_probe_lesen(p_tag date)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  n public.zwilling_nacht_probe;
begin
  if not public.zwilling_nacht_teilen_an() then
    return jsonb_build_object('an', false);
  end if;
  if (select auth.uid()) is null or not public.hat_recht('ansicht.plan') then
    raise exception 'Keine Berechtigung für den Wochenplan.' using errcode = '42501';
  end if;
  select * into n from public.zwilling_nacht_probe z where z.tag = p_tag;
  if not found then
    return jsonb_build_object('an', true, 'tag', p_tag, 'merk', null);
  end if;
  return jsonb_build_object('an', true, 'tag', n.tag, 'merk', n.merk, 'gerechnet_am', n.gerechnet_am);
end
$$;
revoke all on function public.zwilling_nacht_probe_lesen(date) from public, anon;
grant execute on function public.zwilling_nacht_probe_lesen(date) to authenticated;

create or replace function public.zwilling_nacht_probe_schreiben(p_tag date, p_merk jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_heute date := (now() at time zone 'Europe/Berlin')::date;
  v_plaene jsonb;
  v_merk jsonb;
begin
  if not public.zwilling_nacht_teilen_an() then
    return jsonb_build_object('an', false, 'gespeichert', false);
  end if;
  if (select auth.uid()) is null or not public.hat_recht('ansicht.plan') then
    raise exception 'Keine Berechtigung für den Wochenplan.' using errcode = '42501';
  end if;
  if p_tag is null or p_tag < v_heute then
    raise exception 'Dieser Tag ist vorbei.' using errcode = '22023';
  end if;
  if p_merk is null or jsonb_typeof(p_merk) <> 'object' or jsonb_typeof(p_merk -> 'zahl') is distinct from 'object'
     or jsonb_typeof(p_merk -> 'plaene') is distinct from 'array' or (p_merk ->> 'tag') is distinct from p_tag::text then
    raise exception 'Das Ergebnis hat nicht die erwartete Form.' using errcode = '22023';
  end if;
  -- seulement les champs connus ; par panne : l'espèce, l'empreinte de l'id, l'état, l'empreinte du plan. Rien de libre n'entre.
  select coalesce(jsonb_agg(jsonb_build_object('art', p ->> 'art', 'id', p ->> 'id', 'zustand', p ->> 'zustand', 'plan', p ->> 'plan')), '[]'::jsonb)
    into v_plaene
    from jsonb_array_elements(p_merk -> 'plaene') p
   where jsonb_typeof(p) = 'object' and (p ->> 'art') in ('person', 'fahrzeug', 'haus') and (p ->> 'zustand') in ('bereit', 'hand', 'teil', 'ohne', 'ruhig')
     and (p ->> 'id') ~ '^[0-9a-z]{1,16}$' and coalesce(p ->> 'plan', '') ~ '^[0-9a-z]{0,16}$';
  v_merk := jsonb_build_object('v', 1, 'heute', v_heute::text, 'tag', p_tag::text,
    'zahl', jsonb_build_object('bereit', coalesce((p_merk #>> '{zahl,bereit}')::int, 0), 'hand', coalesce((p_merk #>> '{zahl,hand}')::int, 0), 'teil', coalesce((p_merk #>> '{zahl,teil}')::int, 0),
                               'ohne', coalesce((p_merk #>> '{zahl,ohne}')::int, 0), 'ruhig', coalesce((p_merk #>> '{zahl,ruhig}')::int, 0)),
    'geprueft', jsonb_build_object('person', coalesce((p_merk #>> '{geprueft,person}')::int, 0), 'fahrzeug', coalesce((p_merk #>> '{geprueft,fahrzeug}')::int, 0), 'haus', coalesce((p_merk #>> '{geprueft,haus}')::int, 0)),
    'plaene', v_plaene);
  insert into public.zwilling_nacht_probe as z (tag, merk, gerechnet_am, gerechnet_von)
  values (p_tag, v_merk, now(), (select auth.uid()))
  on conflict (tag) do update set merk = excluded.merk, gerechnet_am = excluded.gerechnet_am, gerechnet_von = excluded.gerechnet_von;
  delete from public.zwilling_nacht_probe z where z.tag < v_heute;
  return jsonb_build_object('an', true, 'gespeichert', true, 'tag', p_tag);
end
$$;
revoke all on function public.zwilling_nacht_probe_schreiben(date, jsonb) from public, anon;
grant execute on function public.zwilling_nacht_probe_schreiben(date, jsonb) to authenticated;
