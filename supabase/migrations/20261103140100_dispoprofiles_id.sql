-- ============================================================
--  20261103140100 · DISPO-TEAM — L'ANNUAIRE DISPO PORTE L'ID DU COMPTE.
--
--  BEFUND (coordination, 03.11.2026, décision (b)) : la présence du Dispo-Team
--  vit dans le canal Realtime privé `dispo-praesenz` (20261103140000), dont la
--  clé est l'ID du compte (profiles.id = auth.uid()) et dont la charge ne porte
--  plus aucune adresse. Or state:dispoprofiles — l'annuaire que le client lit
--  pour nommer ses collègues — ne connaît que { email, drole } (+ nom, tél. …,
--  posés par KontoView) : le trigger de 20261029165000 n'y met pas l'ID. Un
--  collègue en ligne ne se rattachait donc à son entrée que par un nom unique,
--  et restait sinon « sans adresse », impossible à écrire.
--
--  WAS :
--   ① public.dispo_verzeichnis_folgen() (trigger trg_96_dispo_verzeichnis,
--      inchangé) — MOT POUR MOT 20261029165000, plus le champ `id` :
--        · une entrée qui naît porte { email, drole, id } ;
--        · une entrée existante reçoit `id` s'il manque ou diffère (et drole
--          suit comme avant sur un UPDATE) ; le reste de l'entrée ne bouge pas ;
--        · rien d'autre ne change : rien n'est retiré, version +1 seulement
--          quand l'annuaire change, un Mitarbeiter n'y entre jamais.
--   ② remplissage une fois, rejouable : pour chaque entrée SANS `id` dont la
--      clé (e-mail minuscule) désigne EXACTEMENT UN profil non-Mitarbeiter, on
--      AJOUTE `id`. Aucune autre entrée, aucun autre champ n'est touché ; une
--      adresse portée par deux profils reste sans id (pas de devinette).
--  NICHT GEÄNDERT : la lecture de la clé — app_state_lesematrix
--  (state:dispoprofiles | config.write, scharf) et app_state_eigen_spec
--  (lesen_mit dispo.kollegen_lesen : une session Mitarbeiter n'a AUCUNE part ;
--  tel/geburtstag d'un autre sans config.write) restent tels quels. Aucune
--  policy, aucun droit, aucune forme de clé ; le miroir dispo_profile garde
--  l'entrée entière dans `daten` (20261026230300).
--
--  Rejouable : create or replace ; le remplissage n'écrit que ce qui manque.
--  Banc : src/__tests__/w4/dispoprofiles-id-pglite.test.js.
--
--  ROLLBACK :
--    la fonction dispo_verzeichnis_folgen() de 20261029165000 rejouée telle
--    quelle (le trigger reste) ; les champs `id` déjà posés sont inoffensifs
--    (le client lit l'id quand il existe) — pour les retirer :
--    update public.app_state set value = (select coalesce(jsonb_object_agg(k, v - 'id'), '{}'::jsonb)
--      from jsonb_each(value::jsonb) e(k, v))::text, version = version + 1
--     where key = 'state:dispoprofiles' and value ~ '^\s*\{';
-- ============================================================

create or replace function public.dispo_verzeichnis_folgen()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_em   text := lower(btrim(coalesce(new.email, '')));
  v_id   text := new.id::text;
  v_alt  jsonb;
  v_neu  jsonb;
  v_ein  jsonb;
begin
  if v_em = '' or coalesce(new.role, '') = 'mitarbeiter' or coalesce(btrim(new.drole), '') = '' then
    return null;
  end if;
  if tg_op = 'UPDATE' and old.drole is not distinct from new.drole and old.email is not distinct from new.email then
    return null;
  end if;
  insert into public.app_state (key, value, version) values ('state:dispoprofiles', '{}', 1)
  on conflict (key) do nothing;
  select case when value ~ '^\s*\{' then value::jsonb else null end into v_alt
    from public.app_state where key = 'state:dispoprofiles' for update;
  if v_alt is null then return null; end if;   -- forme inattendue : on ne touche pas
  if v_alt ? v_em then
    v_ein := v_alt -> v_em;
    if tg_op = 'UPDATE' and (v_ein ->> 'drole') is distinct from new.drole then
      v_ein := v_ein || jsonb_build_object('drole', new.drole);
    end if;
    if jsonb_typeof(v_ein) = 'object' and (v_ein ->> 'id') is distinct from v_id then
      v_ein := v_ein || jsonb_build_object('id', v_id);
    end if;
    if v_ein = (v_alt -> v_em) then return null; end if;
    v_neu := jsonb_set(v_alt, array[v_em], v_ein);
  else
    v_neu := v_alt || jsonb_build_object(v_em, jsonb_build_object('email', new.email, 'drole', new.drole, 'id', v_id));
  end if;
  update public.app_state
     set value = v_neu::text, version = coalesce(version, 0) + 1, updated_at = now()
   where key = 'state:dispoprofiles';
  return null;
end;
$$;
revoke all on function public.dispo_verzeichnis_folgen() from public, anon, authenticated;
comment on function public.dispo_verzeichnis_folgen() is
  'R3.4 + Dispo-Team 03.11.2026 : profils Dispo → state:dispoprofiles (entrée absente créée avec id, drole suivi, id posé), dans la transaction du profil.';

-- ② Remplissage : `id` ajouté aux seules entrées qui n'en ont pas et dont
--    l'adresse désigne un seul profil non-Mitarbeiter. Rejouable.
do $$
declare
  v_alt jsonb;
  v_neu jsonb;
begin
  select case when value ~ '^\s*\{' then value::jsonb else null end into v_alt
    from public.app_state where key = 'state:dispoprofiles' for update;
  if v_alt is null then return; end if;
  select coalesce(jsonb_object_agg(e.k,
           case when jsonb_typeof(e.v) = 'object' and not (e.v ? 'id') and p.id is not null
                then e.v || jsonb_build_object('id', p.id::text) else e.v end), '{}'::jsonb)
    into v_neu
    from jsonb_each(v_alt) e(k, v)
    left join lateral (
      select (array_agg(x.id))[1] as id
        from public.profiles x
       where lower(btrim(coalesce(x.email, ''))) = e.k
         and coalesce(x.role, '') <> 'mitarbeiter'
      having count(*) = 1
    ) p on true;
  if v_neu is distinct from v_alt then
    update public.app_state
       set value = v_neu::text, version = coalesce(version, 0) + 1, updated_at = now()
     where key = 'state:dispoprofiles';
  end if;
end $$;
