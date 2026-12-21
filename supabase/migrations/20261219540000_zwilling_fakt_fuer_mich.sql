-- ============================================================
--  V2-MZ · A53-2 (19.12.2026) — E-9 « für mein Profil » dans la liste commune (AUDIT-FINAL-V2 l.263).
--  zwilling_fakten_lesen sert aussi les faits d'un profil que je COUVRE (Vertretung) : sans dire lequel est le mien,
--  l'écran ne peut pas filtrer. Ce fichier : le corps de 20261213121300 au caractère près + UN champ par fait,
--  `fuer_mich` = le fait est à un de MES profils de distribution (titulaire, ou profil du catalogue) — pas à celui que
--  je couvre. Aucune garde touchée, aucune ligne écrite de plus, aucun fait de plus ni de moins servi.
--  Client : la clé fix:v2_a53_rueckweg_1219 (AUS : le champ n'est pas lu, l'écran d'hier) ; champ absent (fichier non
--  posé) → le filtre n'est pas proposé (rien d'affirmé). Inverse : supabase/rollback/20261219540000_zwilling_fakt_fuer_mich_inverse.sql.
-- ============================================================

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
