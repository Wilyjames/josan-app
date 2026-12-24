-- =============================================================================
-- 20261223540400 (A5, 24.12.2026) — RECHTE JE BAUSTELLE : une écriture directe dans la table laisse aussi sa trace. ÉCRITE SEULEMENT : COORD2 pose.
-- AVANT : qui a « Rechte ändern » peut écrire dans v2_baustelle_sicht_1220 sans passer par v2_baustelle_rechte_setzen_1222 ; rien n'allait
--   au Verlauf (trouvé par C4-ABNAHME-2, prets/C4-ABNAHME-2-R33-14.md).
-- APRÈS : le même événement « rechte.geaendert » que la fonction, une ligne par compte touché et par ordre, avec « direkt ». Jamais un nom de chantier.
-- La fonction garde sa seule trace : elle écrit sous le nom de son propriétaire, le déclencheur ne regarde que le rôle « authenticated ».
-- AUCUN DROIT NE CHANGE : mêmes politiques, mêmes grants, rien n'est refusé. Rejouable.
-- INVERSE : supabase/rollback/20261223540400_rechte_baustelle_spur_direkt_1224_inverse.sql
-- =============================================================================
create or replace function public.v2_baustelle_sicht_spur_1224()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_konten uuid[];
  v_konto uuid;
  v_anzahl int;
begin
  if tg_op = 'INSERT' then select array_agg(distinct n.user_id) into v_konten from neu n;
  elsif tg_op = 'DELETE' then select array_agg(distinct a.user_id) into v_konten from alt a;
  else select array_agg(distinct x.user_id) into v_konten from (select n.user_id from neu n union select a.user_id from alt a) x;
  end if;
  foreach v_konto in array coalesce(v_konten, '{}'::uuid[]) loop
    select count(*) into v_anzahl from public.v2_baustelle_sicht_1220 s where s.user_id = v_konto;
    perform public.log_event('rechte.geaendert', 'v2_baustelle_sicht', null,
      jsonb_build_object('konto', v_konto, 'eingeschraenkt', v_anzahl > 0, 'anzahl', nullif(v_anzahl, 0), 'von', auth.uid(), 'direkt', true));
  end loop;
  return null;
end;
$$;
revoke all on function public.v2_baustelle_sicht_spur_1224() from public, anon, authenticated;

drop trigger if exists v2_baustelle_sicht_spur_neu on public.v2_baustelle_sicht_1220;
create trigger v2_baustelle_sicht_spur_neu after insert on public.v2_baustelle_sicht_1220
  referencing new table as neu for each statement when (current_user = 'authenticated') execute function public.v2_baustelle_sicht_spur_1224();
drop trigger if exists v2_baustelle_sicht_spur_weg on public.v2_baustelle_sicht_1220;
create trigger v2_baustelle_sicht_spur_weg after delete on public.v2_baustelle_sicht_1220
  referencing old table as alt for each statement when (current_user = 'authenticated') execute function public.v2_baustelle_sicht_spur_1224();
drop trigger if exists v2_baustelle_sicht_spur_geaendert on public.v2_baustelle_sicht_1220;
create trigger v2_baustelle_sicht_spur_geaendert after update on public.v2_baustelle_sicht_1220
  referencing old table as alt new table as neu for each statement when (current_user = 'authenticated') execute function public.v2_baustelle_sicht_spur_1224();
