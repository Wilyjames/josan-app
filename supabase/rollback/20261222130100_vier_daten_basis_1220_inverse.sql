-- C2-NICHT-GELESEN P6b : inverse de supabase/migrations/20261222130100_vier_daten_basis_1220.sql (= docs/plan-1217/compte3/besoins/concept-v2-vier-daten-basis-1220_inverse.sql, sans changement).
-- ============================================================
--  INVERSE de docs/plan-1217/compte3/besoins/concept-v2-vier-daten-basis-1220.sql (n°105, lot 16, compte 3, 20.12.2026).
--  zwilling_fakten_lesen reprend le corps de 20261219540000 au caractère près ; le déclencheur et sa fonction sont retirés ; les
--  deux colonnes sont retirées (elles ne portent que ce que ce fichier a permis d'écrire : rien d'autre ne les lit).
-- ============================================================

drop trigger if exists zwilling_fakt_vier_daten_1220 on public.zwilling_fakten;
drop function if exists public.zwilling_fakt_vier_daten_1220();

create or replace function public.zwilling_fakten_lesen()
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_tag date;
  meine text[];
  vertr text[];
  v_netz int;
  v_out jsonb;
begin
  ich := public.zwilling_zustand_garde();
  v_tag := (now() at time zone 'Europe/Berlin')::date;
  meine := public.zwilling_verteil_profile(ich);
  vertr := coalesce((select array_agg(e ->> 'profil') from jsonb_array_elements(public.zwilling_vertreten_von(ich, v_tag)) e), '{}'::text[]);
  v_netz := public.zwilling_netz_spiegeln();
  perform public.zwilling_ereignisse_spiegeln();
  with sicht as (
    select z.*, (select k.profile from public.zwilling_katalog k where k.id = z.katalog_id) kp
      from public.zwilling_fakten z
     where z.offen and (z.quelle in ('netz', 'ereignis') or z.letzte_am > now() - interval '24 hours')
  ), meins as (
    select s.* from sicht s
     where (s.inhaber && meine)
        or (not s.geschuetzt and s.inhaber && vertr)
        or (not s.geschuetzt and s.kp is not null and public.zwilling_zeile_profile(s.kp) && (meine || vertr))
  ), neu as (
    insert into public.zwilling_fakt_klingel (fakt_id, profil_id) select m.id, ich from meins m
    on conflict do nothing returning fakt_id
  )
  select coalesce(jsonb_agg(jsonb_build_object('id', m.id, 'quelle', m.quelle, 'herkunft', m.herkunft, 'regel', m.regel, 'katalog_id', m.katalog_id,
           'objekt_art', m.objekt_art, 'objekt_ref', m.objekt_ref, 'titel', m.titel, 'daten', m.daten, 'frist', m.frist, 'schwere', m.schwere,
           'erste_am', m.erste_am, 'neu', m.id in (select fakt_id from neu),
           'fuer_mich', (m.inhaber && meine) or (m.kp is not null and public.zwilling_zeile_profile(m.kp) && meine)) order by m.frist nulls last, m.erste_am), '[]'::jsonb)
    into v_out from meins m;
  return jsonb_build_object('fakten', v_out, 'ich', to_jsonb(meine), 'vertreten', to_jsonb(vertr), 'netz_gelesen', v_netz >= 0, 'gelesen_am', now());
end;
$$;
revoke all on function public.zwilling_fakten_lesen() from public, anon;
grant execute on function public.zwilling_fakten_lesen() to authenticated, service_role;

alter table public.zwilling_fakten drop column if exists wirkung_am;
alter table public.zwilling_fakten drop column if exists gemeldet_am;
