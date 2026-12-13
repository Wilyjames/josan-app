-- =============================================================================
-- 20261213630200 · MESURE 268 — Lohn « Keine fehlende AU nach 3 Tagen » (clé zwilling:messung_alles_1213).
-- Source EXISTANTE, lue CÔTÉ SERVEUR et en agrégé : state:antraege (les absences). Seuls des FAITS D'ABSENCE :
--  · un cas = une Krankmeldung accordée (typ « krank », status « genehmigt », non supprimée) SANS AU déposée (fileId vide
--    et auVorhanden ≠ true) dont le début date d'au moins 3 jours calendaires (Berlin), dossier non clos (fin + 30 jours) —
--    la règle de _au_fehlt_soll (20261130170000, corps 20261213200300), recopiée sans changer un délai ;
--  · les faits agrégés des 28 derniers jours : nombre d'absences de ce type et jours d'absence (dans la fenêtre).
--  Ni nom, ni motif, ni pièce, ni diagnostic : le cas porte une référence hachée et le nombre de jours. Aucune donnée de
--  paie. AbwesenheitenView.jsx n'est pas touché ; aucune clé de santé n'est lue.
-- ADDITIF : une fonction neuve. Inverse : supabase/rollback/20261213630200_zwilling_messung_au_inverse.sql.
-- =============================================================================
create or replace function public.zwilling_messung_q_au_3t(p_profil text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_heute date := (now() at time zone 'Europe/Berlin')::date;
  v_d0 date := (now() at time zone 'Europe/Berlin')::date - 27;
  v_a jsonb; a jsonb;
  v_von date; v_bis date;
  v_basis int := 0; v_anz int := 0; v_tage int := 0;
  v_f jsonb := '[]'::jsonb;
begin
  if p_profil is distinct from 'lohn' or not public.zwilling_messung_darf(p_profil) then
    raise exception 'Nur für das Lohnbüro' using errcode = '42501';
  end if;
  v_a := public.zwilling_messung_kv('state:antraege');
  if v_a is null or jsonb_typeof(v_a) <> 'array' then return null; end if;
  for a in select x from jsonb_array_elements(v_a) x where jsonb_typeof(x) = 'object' loop
    if a -> 'typ' is distinct from '"krank"'::jsonb or a -> 'status' is distinct from '"genehmigt"'::jsonb then continue; end if;
    if public.zwilling_messung_weg(a -> 'deletedAt') then continue; end if;
    if jsonb_typeof(a -> 'id') not in ('string', 'number') or coalesce(a ->> 'id', '') = '' then continue; end if;
    v_von := public.zwilling_messung_tag(a -> 'von');
    if v_von is null then continue; end if;
    v_bis := coalesce(case when coalesce(a ->> 'bis', '') <> '' then public.zwilling_messung_tag(a -> 'bis') end, v_von);
    v_basis := v_basis + 1;
    if v_bis >= v_d0 and v_von <= v_heute then
      v_anz := v_anz + 1;
      v_tage := v_tage + (least(v_bis, v_heute) - greatest(v_von, v_d0) + 1);
    end if;
    if a -> 'auVorhanden' = 'true'::jsonb then continue; end if;
    if a -> 'fileId' is not null and jsonb_typeof(a -> 'fileId') <> 'null'
       and (jsonb_typeof(a -> 'fileId') <> 'string' or btrim(a ->> 'fileId', E' \t\r\n\f\v') <> '') then continue; end if;
    if v_heute - v_von < 3 or v_heute - v_bis > 30 then continue; end if;
    v_f := v_f || jsonb_build_array(jsonb_build_object('id', 'au:' || md5(a ->> 'id'),
      'text', 'Abwesenheit ohne AU-Bescheinigung seit ' || (v_heute - v_von) || ' Tagen', 'seit', to_char(v_von, 'YYYY-MM-DD')));
  end loop;
  return jsonb_build_object('basis', v_basis, 'faelle', v_f,
    'fakten', jsonb_build_object('abwesenheiten_28t', v_anz, 'tage_28t', v_tage));
end;
$$;
revoke all on function public.zwilling_messung_q_au_3t(text) from public, anon, authenticated;
grant execute on function public.zwilling_messung_q_au_3t(text) to service_role;
