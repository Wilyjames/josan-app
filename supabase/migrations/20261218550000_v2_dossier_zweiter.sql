-- =============================================================================
-- 20261218550000_v2_dossier_zweiter (plan 1217, B, AUDIT §17 lot K1, 18.12.2026) — LE SECOND RESPONSABLE D'UN DOSSIER DE DÉCISION.
-- Concept 17.1 L6 (l. 1307 « Un second responsable retrouve le dossier »), 11.3 (passation). Le dossier stocké existe déjà
-- (R6, 20261218490000) : ce fichier n'ajoute QUE le second responsable. Clé v2audit:k1_zweiter_1218 (app_config.read_from),
-- AUS par défaut, AVEC le dossier stocké (public.v2_dossier_an()).
--  ① table public.zwilling_entscheidung_zweite : un second responsable par dossier ; qui l'a nommé (auth.uid) et quand (now)
--    posés par le serveur ; chaque changement AJOUTÉ au verlauf (jamais réécrit).
--  ② public.zwilling_entscheidung_zweiter_setzen(p_id, p_zweiter) : seulement le premier responsable (qui a stocké ou décidé le
--    dossier) ou la Leitung (chefin, master) ; le second est un compte du Büro, autre que le premier ; dossier « verworfen » refusé.
--  ③ public.zwilling_entscheidungen_meine() : les dossiers dont je suis le premier ou le second responsable (200 au plus), avec
--    mon rôle — le second responsable RETROUVE le dossier.
--  ④ public.zwilling_entscheidung_zweite_lesen(p_ids text[]) : le second responsable de ces dossiers (200 ids au plus).
--  Garde du Büro (zwilling_regler_garde) ; clé AUS (ou dossier AUS) : 55000 avant toute lecture.
-- Aucune fonction existante redéfinie (R6, G3, G6 intactes), aucune porte de droits, aucun DELETE, aucune paie.
-- Inverse : supabase/rollback/20261218550000_v2_dossier_zweiter_inverse.sql (la table reste : nie löschen).
-- =============================================================================

create or replace function public.v2_dossier_zweiter_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select public.v2_dossier_an()
     and coalesce((select value ->> 'v2audit:k1_zweiter_1218' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.v2_dossier_zweiter_an() from public, anon, authenticated;
grant execute on function public.v2_dossier_zweiter_an() to service_role;

-- ① la table ---------------------------------------------------------------------------------------------------------------------
create table if not exists public.zwilling_entscheidung_zweite (
  entscheidung_id text primary key references public.zwilling_entscheidungen (id),
  zweiter         uuid not null,
  gesetzt_von     uuid,
  gesetzt_am      timestamptz not null default now(),
  verlauf         jsonb not null default '[]'::jsonb check (jsonb_typeof(verlauf) = 'array')
);
comment on table public.zwilling_entscheidung_zweite is 'V2 AUDIT §17 K1 (18.12.2026) : zweite verantwortliche Person eines Entscheidungsdossiers (wer, von wem, wann; Verlauf). Nie löschen.';
alter table public.zwilling_entscheidung_zweite enable row level security;   -- aucune politique : seules les fonctions security definer y touchent
revoke all on table public.zwilling_entscheidung_zweite from public, anon, authenticated;
create index if not exists zwilling_entscheidung_zweite_wer_idx on public.zwilling_entscheidung_zweite (zweiter);

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is null then return; end if;
  insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung)
  values ('zwilling_entscheidung_zweite', 'betrieb', 'V2 AUDIT §17 K1 (18.12) : zweite verantwortliche Person der Entscheidungsdossiers im Betrieb.', null, 0)
  on conflict (tabelle) do nothing;
end
$kl$;

create or replace function public.v2_dossier_zweite_zeile(z public.zwilling_entscheidung_zweite)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('entscheidung_id', z.entscheidung_id, 'zweiter', z.zweiter, 'gesetzt_von', z.gesetzt_von,
    'gesetzt_am', z.gesetzt_am, 'verlauf', z.verlauf);
$$;
revoke all on function public.v2_dossier_zweite_zeile(public.zwilling_entscheidung_zweite) from public, anon, authenticated;

-- ② setzen ---------------------------------------------------------------------------------------------------------------------
create or replace function public.zwilling_entscheidung_zweiter_setzen(p_id text, p_zweiter uuid)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  e public.zwilling_entscheidungen;
  z public.zwilling_entscheidung_zweite;
begin
  if not public.v2_dossier_zweiter_an() then raise exception 'Zweite verantwortliche Person ist aus' using errcode = '55000'; end if;
  ich := public.zwilling_regler_garde();
  select * into e from public.zwilling_entscheidungen where id = p_id for update;
  if not found then raise exception 'Unbekannte Entscheidung' using errcode = '22023'; end if;
  if e.phase = 'verworfen' then raise exception 'Entscheidung ist verworfen' using errcode = '22023'; end if;
  if ich is distinct from e.erstellt_von and ich is distinct from e.entschieden_von and public.zwilling_regler_leitung(ich) is null then
    raise exception 'Nur die verantwortliche Person oder die Leitung' using errcode = '42501';
  end if;
  if p_zweiter is null or cardinality(public.zwilling_konto_profile(p_zweiter)) = 0 then
    raise exception 'Zweite Person muss ein Büro-Konto sein' using errcode = '22023';
  end if;
  if p_zweiter = e.erstellt_von then raise exception 'Zweite Person muss eine andere Person sein' using errcode = '22023'; end if;
  select * into z from public.zwilling_entscheidung_zweite where entscheidung_id = e.id for update;
  if found and z.zweiter = p_zweiter then return public.v2_dossier_zweite_zeile(z) || jsonb_build_object('neu', false); end if;
  if found then
    update public.zwilling_entscheidung_zweite set zweiter = p_zweiter, gesetzt_von = ich, gesetzt_am = now(),
      verlauf = verlauf || jsonb_build_array(jsonb_build_object('vorher', z.zweiter, 'nachher', p_zweiter, 'wer', ich, 'zeit', now()))
     where entscheidung_id = e.id returning * into z;
  else
    insert into public.zwilling_entscheidung_zweite (entscheidung_id, zweiter, gesetzt_von, verlauf)
    values (e.id, p_zweiter, ich, jsonb_build_array(jsonb_build_object('vorher', null, 'nachher', p_zweiter, 'wer', ich, 'zeit', now())))
    returning * into z;
  end if;
  return public.v2_dossier_zweite_zeile(z) || jsonb_build_object('neu', true);
end;
$$;

-- ③ meine : les dossiers dont je suis le premier ou le second responsable --------------------------------------------------------
create or replace function public.zwilling_entscheidungen_meine()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
begin
  if not public.v2_dossier_zweiter_an() then raise exception 'Zweite verantwortliche Person ist aus' using errcode = '55000'; end if;
  ich := public.zwilling_regler_garde();
  return coalesce((select jsonb_agg(public.v2_dossier_zeile(x.e) || jsonb_build_object('rolle', x.rolle, 'zweiter', x.zweiter)
                                    order by (x.e).erstellt_am desc, (x.e).id)
                     from (select e, case when e.erstellt_von = ich or e.entschieden_von = ich then 'erster' else 'zweiter' end as rolle,
                                  z.zweiter
                             from public.zwilling_entscheidungen e
                             left join public.zwilling_entscheidung_zweite z on z.entscheidung_id = e.id
                            where e.erstellt_von = ich or e.entschieden_von = ich or z.zweiter = ich
                            order by e.erstellt_am desc, e.id limit 200) x), '[]'::jsonb);
end;
$$;

-- ④ lesen ------------------------------------------------------------------------------------------------------------------------
create or replace function public.zwilling_entscheidung_zweite_lesen(p_ids text[])
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
begin
  if not public.v2_dossier_zweiter_an() then raise exception 'Zweite verantwortliche Person ist aus' using errcode = '55000'; end if;
  ich := public.zwilling_regler_garde();
  if cardinality(coalesce(p_ids, '{}')) > 200 then raise exception 'Zu viele Dossiers' using errcode = '22023'; end if;
  return coalesce((select jsonb_agg(public.v2_dossier_zweite_zeile(z) order by z.entscheidung_id)
                     from public.zwilling_entscheidung_zweite z where z.entscheidung_id = any (coalesce(p_ids, '{}'))), '[]'::jsonb);
end;
$$;

revoke all on function public.zwilling_entscheidung_zweiter_setzen(text, uuid) from public, anon;
revoke all on function public.zwilling_entscheidungen_meine() from public, anon;
revoke all on function public.zwilling_entscheidung_zweite_lesen(text[]) from public, anon;
grant execute on function public.zwilling_entscheidung_zweiter_setzen(text, uuid) to authenticated, service_role;
grant execute on function public.zwilling_entscheidungen_meine() to authenticated, service_role;
grant execute on function public.zwilling_entscheidung_zweite_lesen(text[]) to authenticated, service_role;
