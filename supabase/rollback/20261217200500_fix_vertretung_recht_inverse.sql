-- INVERSE de 20261217200500 (FIX-PROFILS lot 6) : rollen_von rendue au corps de 20261031123730 (c14, à l'octet) ; fonctions
-- du lot retirées ; le journal public.zwilling_vertretung_recht reste, pour la trace (aucun DELETE, aucun DROP de table).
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
    return coalesce(
      array_remove(
        array[coalesce(public.rolle_aus_drole(v_role, v_drole)::text, v_rolle)],
        null),
      '{}');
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
  return v_out;
end;
$$;

drop function if exists public.zwilling_vertretung_recht_entziehen(bigint, text);
drop function if exists public.meine_vertretung_rechte();
drop function if exists public.zwilling_vertretung_rechte_erteilen(date);
drop function if exists public.fix_vertretung_rollen_dazu(uuid, text, text[]);
drop function if exists public.fix_vertretung_recht_1217_an();
