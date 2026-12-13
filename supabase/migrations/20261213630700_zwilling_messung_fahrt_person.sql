-- =============================================================================
-- 20261213630700 · MESURE 315 — Fahrgemeinschaft « Jede geplante Person mit bestätigter Fahrt » (clé
-- zwilling:messung_alles_1213). Les réponses de la Mitarbeiter-App EXISTENT, elles n'étaient pas lues :
-- state:fahrgemeinschaften, chaque Fahrgemeinschaft porte empfangen{wer: horodatage} (« Ich komme ») et absagen{wer: …}
-- (« Kann nicht mitfahren ») ; wer = maId, sinon le nom en minuscules (repository.js, empfangBestaetigen).
-- Un cas = un Mitfahrer d'une Fahrgemeinschaft d'aujourd'hui ou de demain (Berlin), non abgelehnt, sans « Ich komme »,
-- ou qui a répondu « Kann nicht mitfahren » (il lui faut une autre Fahrt). Aucun nom rendu : une référence hachée.
-- Base : les personnes eingeteilt dans une Fahrgemeinschaft (le croisement avec le Wochenplan est le travail de la règle
-- fahrt_nach_planaenderung, déjà mesurée par l'objectif voisin).
-- ADDITIF : une fonction neuve. Inverse : supabase/rollback/20261213630700_zwilling_messung_fahrt_person_inverse.sql.
-- =============================================================================
create or replace function public.zwilling_messung_q_fahrt_person(p_profil text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_heute date := (now() at time zone 'Europe/Berlin')::date;
  v_g jsonb; g jsonb; p jsonb; v_tag date; v_wer text;
  v_basis int := 0;
  v_f jsonb := '[]'::jsonb;
begin
  if p_profil is distinct from 'fahrgemeinschaft' or not public.zwilling_messung_darf(p_profil) then
    raise exception 'Nur für die Fahrgemeinschaften' using errcode = '42501';
  end if;
  v_g := public.zwilling_messung_kv('state:fahrgemeinschaften');
  if v_g is null or jsonb_typeof(v_g -> 'fahrgemeinschaften') <> 'array' then return null; end if;
  for g in select x from jsonb_array_elements(v_g -> 'fahrgemeinschaften') x where jsonb_typeof(x) = 'object' loop
    if coalesce(g ->> 'status', '') in ('Abgelehnt', 'Storniert') or public.zwilling_messung_weg(g -> 'deletedAt') then continue; end if;
    if jsonb_typeof(g -> 'mitfahrer') <> 'array' then continue; end if;
    v_tag := public.zwilling_messung_tag(g -> 'datum');
    for p in select y from jsonb_array_elements(g -> 'mitfahrer') y where jsonb_typeof(y) = 'object' loop
      v_wer := coalesce(nullif(btrim(p ->> 'maId'), ''), nullif(lower(btrim(p ->> 'name')), ''));
      if v_wer is null then continue; end if;
      v_basis := v_basis + 1;
      if v_tag is null or v_tag < v_heute or v_tag > v_heute + 1 then continue; end if;
      if coalesce(g #>> array['absagen', v_wer], '') <> '' then
        v_f := v_f || jsonb_build_array(jsonb_build_object('id', 'fahrt:' || md5(coalesce(g ->> 'id', '') || '|' || v_wer),
          'text', 'Mitfahrt abgesagt — Fahrt fehlt', 'tag', to_char(v_tag, 'YYYY-MM-DD')));
      elsif coalesce(g #>> array['empfangen', v_wer], '') = '' then
        v_f := v_f || jsonb_build_array(jsonb_build_object('id', 'fahrt:' || md5(coalesce(g ->> 'id', '') || '|' || v_wer),
          'text', 'Mitfahrt ohne „Ich komme“', 'tag', to_char(v_tag, 'YYYY-MM-DD')));
      end if;
    end loop;
  end loop;
  return jsonb_build_object('basis', v_basis, 'faelle', v_f);
end;
$$;
revoke all on function public.zwilling_messung_q_fahrt_person(text) from public, anon, authenticated;
grant execute on function public.zwilling_messung_q_fahrt_person(text) to service_role;
