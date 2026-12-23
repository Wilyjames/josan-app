-- =============================================================================
-- PLANSPIEL-FASSUNG · DIRECT (C2-PROFILE13, 23.12.2026) — LA LECTURE GARDÉE POUR LES 13 AUTRES PROFILS DU BUREAU.
-- La nouvelle page s'ouvre aux 13 autres profils (clé planspiel:fassung_alle_profile_1223). Sans ce fichier, chacun attend un passage entier à chaque
-- ouverture : la politique et la fonction de rangement étaient à la direction seule.
--   · Rien n'est partagé : la place reste « <fassung>.<compte>.<droits> » (20261223120000), calculée par le SERVEUR. Un compte ne lit et ne range que
--     la sienne ; un droit retiré ou un autre profil actif change la place.
--   · planspiel_fassung_platz : une place seulement pour un compte ACTIF du bureau (planspiel_buero_aktiv_1223). Mitarbeiter, compte désactivé : aucune.
--   · Une ligne SANS point (déposée à la main, avec les montants) garde sa règle : sonder.vollzugriff.
--   · planspiel_fassung_ablegen : seule la garde change (tout compte actif du bureau). Tout le reste, à la lettre, comme en 20261223120000.
--   · Ce qu'un compte range est ce que SA page a reçu : lu avec ses droits, les montants déjà retirés (direkt/ohneBetraege.js).
-- Aucune table, aucune colonne, aucun droit semé, aucune ligne touchée. Rejouable.
-- Inverse : supabase/rollback/20261223149000_planspiel_fassung_alle_profile_1223_inverse.sql
-- Banc : src/__tests__/c2-direkt-serveur-1223/fassung-alle-profile-pglite.test.js
-- =============================================================================
create or replace function public.planspiel_fassung_platz()
returns text language sql stable security definer set search_path = '' as $$
  select substr(md5(auth.uid()::text), 1, 12) || '.' || substr(md5(coalesce(
           (select string_agg(distinct rp.permission, ',' order by rp.permission) from public.role_permissions rp
             where rp.rolle::text = any (coalesce(public.rollen_von(auth.uid()), '{}'))), '')
           || '|' || coalesce((select array_to_string(array(select unnest(public.rollen_von(auth.uid())) order by 1), ',')), '')
           || '|' || coalesce((select p.drole::text from public.profiles p where p.id = auth.uid()), '')), 1, 16)
   where auth.uid() is not null and public.planspiel_buero_aktiv_1223();
$$;
revoke all on function public.planspiel_fassung_platz() from public, anon;
grant execute on function public.planspiel_fassung_platz() to authenticated, service_role;
comment on function public.planspiel_fassung_platz() is
  'Planspiel-Fassung (23.12.2026) : der Platz der eigenen letzten Lesung, aus Konto und Stand der Rechte. Gibt nur eine Kennung zurück.';

do $do$
begin
  if to_regclass('public.planspiel_fassung') is null then
    raise notice 'planspiel_fassung fehlt: keine Regel gesetzt'; return;
  end if;
  drop policy if exists planspiel_fassung_lesen on public.planspiel_fassung;
  create policy planspiel_fassung_lesen on public.planspiel_fassung for select to authenticated
    using (case when position('.' in fassung) = 0 then (select public.hat_recht('sonder.vollzugriff'))
                else substr(fassung, position('.' in fassung) + 1) = (select public.planspiel_fassung_platz()) end);
end
$do$;

create or replace function public.planspiel_fassung_ablegen(p_fassung text, p_gelesen timestamptz, p_teile jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid := auth.uid();
  v_platz text;
  v_typ text;
  v_am timestamptz := least(p_gelesen, now());
  v_alt timestamptz;
  v_n int := 0;
  v_da int;
  z record;
begin
  if ich is null or not coalesce(public.planspiel_buero_aktiv_1223(), false) then
    raise exception 'Nur für das Büro' using errcode = '42501';
  end if;
  if coalesce(p_fassung, '') !~ '^[A-Za-z0-9_-]{1,30}$' or p_gelesen is null or p_gelesen < now() - interval '1 day'
     or p_teile is null or jsonb_typeof(p_teile) <> 'object' or octet_length(p_teile::text) > 16777216 then
    raise exception 'Ungültige Angabe' using errcode = '22023';
  end if;
  if (select count(*) from jsonb_object_keys(p_teile)) not between 1 and 40
     or exists (select 1 from jsonb_each(p_teile) e where e.key !~ '^[A-Za-z0-9_]{1,40}$' or e.value in ('null'::jsonb, '""'::jsonb, '{}'::jsonb, '[]'::jsonb)) then
    raise exception 'Ungültige Angabe' using errcode = '22023';
  end if;
  v_platz := p_fassung || '.' || public.planspiel_fassung_platz();
  if v_platz is null then raise exception 'Nur für das Büro' using errcode = '42501'; end if;
  -- deux envois au même instant : l'un après l'autre
  perform pg_advisory_xact_lock(hashtextextended('planspiel_fassung:' || ich::text, 0));
  if exists (select 1 from public.planspiel_fassung f where f.fassung = v_platz and not p_teile ? f.teil) then
    return jsonb_build_object('ok', false, 'grund', 'unvollstaendig');
  end if;
  select max(f.hinterlegt_am) into v_alt from public.planspiel_fassung f where f.fassung = v_platz;
  if v_alt >= v_am then
    return jsonb_build_object('ok', false, 'grund', 'aelter', 'hinterlegt_am', v_alt);
  end if;
  -- inhalt : texte (blocs emballés) ou jsonb, selon la table de h95
  select t.typname into v_typ from pg_catalog.pg_attribute a join pg_catalog.pg_type t on t.oid = a.atttypid
   where a.attrelid = 'public.planspiel_fassung'::regclass and a.attname = 'inhalt' and not a.attisdropped;
  for z in select e.key, case when v_typ in ('text', 'varchar') then coalesce(e.value #>> '{}', '') else e.value::text end inhalt from jsonb_each(p_teile) e loop
    execute format('update public.planspiel_fassung set inhalt = $3::%s, hinterlegt_am = $4 where fassung = $1 and teil = $2', v_typ) using v_platz, z.key, z.inhalt, v_am;
    get diagnostics v_da = row_count;   -- « execute » ne pose pas FOUND
    if v_da = 0 then
      execute format('insert into public.planspiel_fassung (fassung, teil, inhalt, hinterlegt_am) values ($1, $2, $3::%s, $4)', v_typ) using v_platz, z.key, z.inhalt, v_am;
    end if;
    v_n := v_n + 1;
  end loop;
  delete from public.planspiel_fassung f where split_part(f.fassung, '.', 2) = split_part(v_platz, '.', 2) and f.fassung <> v_platz;
  return jsonb_build_object('ok', true, 'teile', v_n, 'hinterlegt_am', v_am);
end;
$$;
revoke all on function public.planspiel_fassung_ablegen(text, timestamptz, jsonb) from public, anon;
grant execute on function public.planspiel_fassung_ablegen(text, timestamptz, jsonb) to authenticated, service_role;
