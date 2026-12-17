-- =============================================================================
-- 20261217200500 · REPRISE 17.12.2026 (C7) — FIX-PROFILS LOT 6 · clé `fix:vertretung_recht_1217` (AUS par défaut).
-- Audit 2 (vérifié 1fe6b4e340), B2 / mission point 2 : le suppléant reçoit l'étape mais n'a ni l'écran ni le droit
-- d'écrire pour la faire (rollen_von et hat_recht_fuer ignorent la suppléance).
-- =============================================================================
--  ① public.fix_vertretung_recht_1217_an() → boolean : read_from["fix:vertretung_recht_1217"] = "an".
--  ② public.zwilling_vertretung_recht : le JOURNAL des droits temporaires (konto, profil remplacé, von, bis, grund,
--     erteilt_am, entzogen_am). C'est l'audit : chaque droit accordé y est, avec sa période ; rien n'est jamais effacé.
--  ③ public.zwilling_vertretung_rechte_erteilen(p_tag) → jsonb (service_role ; une fois par jour, ou par REPRISE) : sous la clé,
--     pour chaque profil ABSENT ce jour (zwilling_profil_abwesend) qui a une Vertretung, chaque compte présent de la
--     Vertretung reçoit, POUR CE JOUR SEULEMENT (von = bis = p_tag), les droits du profil remplacé. Jamais pour « lohn »
--     (paie) ni « master » (administration) : ces deux-là restent des gestes humains. Rejouable (pas de doublon).
--  ④ public.rollen_von (corps de 20261031123730 c14, sa dernière définition) : sous la clé, ajoute (fix_vertretung_rollen_dazu,
--     dans les deux branches : union des profils ET rechte_nur_aktives_profil) les rôles des droits
--     temporaires valables aujourd'hui (Berlin). authorize(), hat_recht_fuer() et les policies en héritent. Clé AUS : le corps
--     d'hier, au résultat près.
--  ⑤ public.meine_vertretung_rechte() → jsonb (authenticated) : les profils que l'appelant tient aujourd'hui pour un autre
--     ([{profil, bis}]) — pour que l'écran le dise. Clé AUS : [].
--  ⑥ public.zwilling_vertretung_recht_entziehen(p_id, p_grund) → jsonb (Leitung : zwilling_darf_regeln) : retire un droit
--     avant sa fin ; la ligne reste (entzogen_am, grund).
-- Aucun DELETE, aucune paie lue ni donnée (lohn exclu en ③).
-- INVERSE : supabase/rollback/20261217200500_fix_vertretung_recht_inverse.sql (rollen_von au corps de c14 à l'octet ;
--   fonctions retirées ; le journal reste, pour la trace).
-- =============================================================================

create or replace function public.fix_vertretung_recht_1217_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select c.value ->> 'fix:vertretung_recht_1217' = 'an' from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.fix_vertretung_recht_1217_an() from public, anon;
grant execute on function public.fix_vertretung_recht_1217_an() to authenticated, service_role;

create table if not exists public.zwilling_vertretung_recht (
  id           bigint generated always as identity primary key,
  konto        uuid not null references public.profiles (id),
  profil       text not null check (profil not in ('lohn', 'master')),
  von          date not null,
  bis          date not null check (bis >= von),
  grund        text not null,
  erteilt_am   timestamptz not null default now(),
  entzogen_am  timestamptz,
  entzogen_von uuid,
  entzug_grund text
);
comment on table public.zwilling_vertretung_recht is
  'FIX-PROFILS lot 6 (17.12.2026) : droits temporaires du suppléant, bornés à la période et au profil remplacé. Audit : nie löschen.';
create index if not exists zwilling_vertretung_recht_konto_idx on public.zwilling_vertretung_recht (konto, von, bis) where entzogen_am is null;
create unique index if not exists zwilling_vertretung_recht_tag_idx on public.zwilling_vertretung_recht (konto, profil, von, bis) where entzogen_am is null;
alter table public.zwilling_vertretung_recht enable row level security;
revoke all on table public.zwilling_vertretung_recht from public, anon, authenticated;


-- Les rôles serveur que p_uid tient AUJOURD'HUI (Berlin) pour un profil remplacé, ajoutés à p_rollen (union triée).
create or replace function public.fix_vertretung_rollen_dazu(p_uid uuid, p_role text, p_rollen text[])
returns text[] language sql stable security definer set search_path = '' as $$
  select coalesce(array_agg(distinct r order by r), '{}')
    from (select unnest(p_rollen) as r
          union
          select public.rolle_aus_drole(p_role, g.profil)::text
            from public.zwilling_vertretung_recht g
           where g.konto = p_uid and g.entzogen_am is null
             and (now() at time zone 'Europe/Berlin')::date between g.von and g.bis) x
   where r is not null;
$$;
revoke all on function public.fix_vertretung_rollen_dazu(uuid, text, text[]) from public, anon, authenticated;
grant execute on function public.fix_vertretung_rollen_dazu(uuid, text, text[]) to service_role;

create or replace function public.rollen_von(p_uid uuid)
returns text[]
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_role      text;
  v_rolle     text;
  v_drole     text;
  v_droles    text[];
  v_aktiv     boolean;
  v_out       text[];
  v_nur_aktiv boolean;
begin
  if p_uid is null then return null; end if;
  select p.role, p.rolle::text, p.drole, coalesce(p.droles, '{}'), coalesce(p.aktiv, true)
    into v_role, v_rolle, v_drole, v_droles, v_aktiv
    from public.profiles p where p.id = p_uid;
  if not found then return null; end if;
  if not v_aktiv then return '{}'; end if;
  if v_role = 'mitarbeiter' then return array['mitarbeiter']; end if;

  -- C14 (Inhaber, 30.10.2026) — le schalter. Clé absente = AUS = le
  -- comportement d'avant, mot pour mot. Seul le Deploy la pose.
  -- Lecture en TEXTE, jamais `::boolean` : une valeur inattendue (« an », une
  -- faute de frappe) ferait sinon tomber CHAQUE contrôle de droits avec une
  -- exception. Ici, tout ce qui n'est pas un mot d'ouverture connu vaut AUS.
  v_nur_aktiv := coalesce(
    (select value #>> '{}' from public.app_config
      where key = 'rechte_nur_aktives_profil'), 'false') in ('true', 'an', 'on', '1');

  if v_nur_aktiv then
    -- SCHALTER AN : seul le profil ACTIF compte. Les autres profils du compte
    -- (`droles`) sont retirés tant que celui-ci est actif (⚠ retrait voulu).
    -- Correspondance inconnue (null) → repli sur `profiles.rolle`, jamais '{}'.
    v_out := coalesce(
      array_remove(
        array[coalesce(public.rolle_aus_drole(v_role, v_drole)::text, v_rolle)],
        null),
      '{}');
    -- FIX-PROFILS B2 : clé AUS → ce return, mot pour mot ce qu'il rendait.
    if not public.fix_vertretung_recht_1217_an() then return v_out; end if;
    return public.fix_vertretung_rollen_dazu(p_uid, v_role, v_out);
  end if;

  -- SCHALTER AUS : l'UNION d'aujourd'hui, inchangée (20261028030000).
  select coalesce(array_agg(distinct r order by r), '{}') into v_out
    from (
      select v_rolle as r
      union
      select public.rolle_aus_drole(v_role, d)::text
        from unnest(array[v_drole] || v_droles) as t(d)
    ) x
   where r is not null;
  -- FIX-PROFILS B2 (fix:vertretung_recht_1217) : clé AN, les rôles du profil remplacé, le temps de l'absence seulement
  if public.fix_vertretung_recht_1217_an() then
    v_out := public.fix_vertretung_rollen_dazu(p_uid, v_role, v_out);
  end if;
  return v_out;
end;
$$;


create or replace function public.zwilling_vertretung_rechte_erteilen(p_tag date default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_tag date := coalesce(p_tag, (now() at time zone 'Europe/Berlin')::date);
  r record;
  k uuid;
  n int := 0;
begin
  if not public.fix_vertretung_recht_1217_an() then
    return jsonb_build_object('erteilt', 0, 'grund', 'Schlüssel fix:vertretung_recht_1217 aus');
  end if;
  for r in select v.profil, v.vertretung from public.zwilling_vertretung v
            where v.vertretung is not null and v.profil not in ('lohn', 'master')
              and public.zwilling_profil_abwesend(v.profil, v_tag) loop
    foreach k in array public.zwilling_verteil_konten(r.vertretung) loop
      if public.zwilling_konto_abwesend(k, v_tag) then continue; end if;
            insert into public.zwilling_vertretung_recht (konto, profil, von, bis, grund)
      values (k, r.profil, v_tag, v_tag, 'Vertretung: ' || r.profil || ' abwesend')
      on conflict do nothing;
      if found then n := n + 1; end if;
    end loop;
  end loop;
  return jsonb_build_object('erteilt', n, 'tag', v_tag);
end;
$$;
revoke all on function public.zwilling_vertretung_rechte_erteilen(date) from public, anon, authenticated;
grant execute on function public.zwilling_vertretung_rechte_erteilen(date) to service_role;

create or replace function public.meine_vertretung_rechte()
returns jsonb language sql stable security definer set search_path = '' as $$
  select case when not public.fix_vertretung_recht_1217_an() or auth.uid() is null then '[]'::jsonb
    else coalesce((select jsonb_agg(jsonb_build_object('profil', g.profil, 'bis', g.bis) order by g.profil)
                     from public.zwilling_vertretung_recht g
                    where g.konto = auth.uid() and g.entzogen_am is null
                      and (now() at time zone 'Europe/Berlin')::date between g.von and g.bis), '[]'::jsonb) end;
$$;
revoke all on function public.meine_vertretung_rechte() from public, anon;
grant execute on function public.meine_vertretung_rechte() to authenticated, service_role;

create or replace function public.zwilling_vertretung_recht_entziehen(p_id bigint, p_grund text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid := auth.uid();
begin
  if ich is null or not public.zwilling_darf_regeln(ich) then
    raise exception 'Nur Geschäftsführung oder Administrator' using errcode = '42501';
  end if;
  if nullif(btrim(coalesce(p_grund, '')), '') is null then raise exception 'Grund fehlt' using errcode = '22023'; end if;
  update public.zwilling_vertretung_recht g set entzogen_am = now(), entzogen_von = ich, entzug_grund = btrim(p_grund)
   where g.id = p_id and g.entzogen_am is null;
  return jsonb_build_object('id', p_id, 'entzogen', found);
end;
$$;
revoke all on function public.zwilling_vertretung_recht_entziehen(bigint, text) from public, anon;
grant execute on function public.zwilling_vertretung_recht_entziehen(bigint, text) to authenticated, service_role;

-- C8 17.12 : la classe de chaque table neuve (garde lot-d-feld-merge : « die Welt ist vollständig klassiert »). Métadonnée, sans effet sur l'app.
do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('zwilling_vertretung_recht', 'system', 'FIX-PROFILS lot 6 (17.12) : befristete Rechte der Vertretung je Tag und Profil (Audit), nie gelöscht.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;
