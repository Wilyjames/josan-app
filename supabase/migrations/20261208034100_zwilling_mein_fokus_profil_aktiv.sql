-- =============================================================================
-- 20261208034100 · « MEIN DIGITALER ZWILLING · FOKUS » (2) — LE PROFIL ACTIF SEULEMENT (M3 hotfix, 08.12.2026 ; même clé
-- zwilling:mein_fokus_1208). BROUILLON — POSÉ PAR M3 SEULEMENT, après 20261208034000.
--
-- LE CONSTAT (comptage prod 08.12, M3) : les Vorgänge ouverts ont tous « porteur figé = porteur du jour » ; la cause de la
-- capture n'est donc pas le porteur figé. Le CODE n'a AUCUN repli master / GF : tagesbericht_traeger_am (D1) rend le
-- titulaire, sinon le remplaçant, sinon personne ; netz_motor_traeger l'appelle tel quel. L'autre voie de
-- netz_schritt_ende_meine est le PROFIL de l'étape (lot SP) : netz_profil_mitglieder = comptes Disposition actifs dont
-- `drole` OU `droles` (les profils SECONDAIRES du compte) contient ce profil. Un compte bureau qui porte beaucoup de profils
-- dans `droles` (pour basculer de vue) est membre de Fuhrpark, Kraftstoff, Material, LNB… et reçoit leurs étapes, sans
-- aucune fonction ni attribution à lui. (porteur.sql, partie A, le chiffre : voie 5 / 6.)
--
-- SOUS LA CLÉ AN (AUS : la fonction n'est jamais appelée, netz_schritt_ende_meine rend la liste d'avant) :
--   netz_schritt_fokus_meine garde la voie FONCTION (porteur du jour : titulaire ou remplaçant D1) et ne garde la voie
--   PROFIL / PARTIE que si le profil de l'étape (ou de MA partie encore ouverte) est mon profil ACTIF (`drole`). Les profils
--   secondaires (`droles`) ne font plus recevoir d'étape dans le jumeau. Rien d'autre ne change : cloches, droits de
--   « Erledigt » (netz_schritt_erledigt : un membre par droles peut toujours fermer), Aufgaben, moteur.
-- GARDE md5 : le corps en place de netz_schritt_fokus_meine doit être celui de 20261208034000 (c3f891ba113e3d62a221cae3f9f00437) ou celui de ce
--   fichier (046cc62c33bde74a145823a4ad79c620) ; sinon 55000. Rien n'est écrit dans les données ; 0 DELETE ; aucune lecture de paie.
-- Inverse : supabase/rollback/20261208034100_zwilling_mein_fokus_profil_aktiv_inverse.sql.
-- =============================================================================

do $mf2$
declare
  v_m text;
begin
  if to_regprocedure('public.netz_schritt_fokus_meine(uuid)') is null or to_regprocedure('public.netz_schritt_profil_rolle(text,integer,uuid)') is null then
    raise exception '20261208034100 : 20261208034000 et 20261207210500 doivent être posées avant' using errcode = 'P0001';
  end if;
  select md5(p.prosrc) into v_m from pg_proc p where p.oid = to_regprocedure('public.netz_schritt_fokus_meine(uuid)');
  if v_m not in ('c3f891ba113e3d62a221cae3f9f00437', '046cc62c33bde74a145823a4ad79c620') then
    raise exception '20261208034100 : netz_schritt_fokus_meine porte un corps inconnu (md5 %) — rien n''est écrit', v_m using errcode = '55000';
  end if;
end
$mf2$;

-- ① l'étape est-elle à moi par mon profil ACTIF (drole) — profil de l'étape, ou une de MES parties encore ouverte ?
create or replace function public.netz_schritt_fokus_profil(p_vorgang uuid, p_ablauf text, p_nr int, p_wer uuid)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_drole text;
  v_r jsonb;
  v_s jsonb;
begin
  if p_wer is null or not public.netz_schritt_profil_offen(p_vorgang, p_ablauf, p_nr, p_wer) then
    return false;
  end if;
  select nullif(p.drole, '') into v_drole from public.profiles p where p.id = p_wer;
  if v_drole is null then
    return false;
  end if;
  v_r := public.netz_schritt_profil_rolle(p_ablauf, p_nr, p_wer);
  if v_r ->> 'art' = 'profil' then
    return v_r ->> 'profil' = v_drole;
  end if;
  if v_r ->> 'art' <> 'teile' then
    return false;
  end if;
  select s.value into v_s
    from public.tagesbericht_ablaeufe a,
         jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s(value)
   where a.id = p_ablauf and (s.value ->> 'nr') = p_nr::text
   limit 1;
  return exists (select 1 from jsonb_array_elements_text(v_r -> 'teile') k(t)
                  where (v_s -> 'teile' -> (k.t::int - 1) ->> 'profil') = v_drole
                    and not exists (select 1 from public.netz_schritt_teile_erledigt e where e.vorgang_id = p_vorgang and e.teil = k.t::int));
end;
$$;
revoke all on function public.netz_schritt_fokus_profil(uuid, text, int, uuid) from public, anon, authenticated;
grant execute on function public.netz_schritt_fokus_profil(uuid, text, int, uuid) to service_role;

-- ② la liste sous la clé : le corps de 20261208034000, la voie profil par ① (une seule ligne change)
create or replace function public.netz_schritt_fokus_meine(p_wer uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with offen as (
    select x.* from public.netz_motor_vorgaenge x where x.stand = 'offen' and x.herkunft = 'motor'
  ), traeger as (
    select f.funktion_id, coalesce(public.netz_motor_traeger(f.funktion_id, public.tagesbericht_heute()) ->> 'traeger', '') wer
      from (select distinct o.funktion_id from offen o where o.funktion_id is not null) f
  ), meine as (
    select o.*, case when exists (select 1 from traeger t where t.funktion_id = o.funktion_id and t.wer = p_wer::text) then 'funktion' else 'profil' end via
      from offen o
     where p_wer is not null
       and (exists (select 1 from traeger t where t.funktion_id = o.funktion_id and t.wer = p_wer::text)
            or public.netz_schritt_fokus_profil(o.id, o.ablauf_id, o.nr, p_wer))
  )
  select jsonb_build_object('schritte', coalesce((
    select jsonb_agg(jsonb_build_object('vorgang', x.id, 'ablauf', x.ablauf_id, 'name', coalesce(nullif(b.name, ''), x.ablauf_id), 'nr', x.nr,
             'anzahl', (select count(*) from jsonb_array_elements(case when jsonb_typeof(b.schritte) = 'array' then b.schritte else '[]'::jsonb end) s),
             'titel', (select s ->> 'titel' from jsonb_array_elements(case when jsonb_typeof(b.schritte) = 'array' then b.schritte else '[]'::jsonb end) s where (s ->> 'nr') = x.nr::text limit 1),
             'frist', x.frist, 'via', x.via, 'funktion', coalesce(nullif(f.name, ''), x.funktion_id)) order by x.frist nulls last, x.eroeffnet_am, x.id)
      from meine x
      left join public.tagesbericht_ablaeufe b on b.id = x.ablauf_id
      left join public.tagesbericht_funktionen f on f.id = x.funktion_id), '[]'::jsonb));
$$;
revoke all on function public.netz_schritt_fokus_meine(uuid) from public, anon, authenticated;
grant execute on function public.netz_schritt_fokus_meine(uuid) to service_role;
