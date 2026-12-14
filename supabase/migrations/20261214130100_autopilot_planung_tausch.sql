-- =============================================================================
-- 20261214130100 · Z1 · AUTO-PLAN lot 2 (14.12.2026) — LE TAUSCH ACCORDÉ S'INSCRIT SEUL AU PLAN : SA TRACE « automatisch ».
-- Les deux clés read_from["autopilot:plan_1214"] ET read_from["zwilling:autopilot_1214"] à « an » ET le niveau « plan » ≥ 4
-- (autopilot_darf('plan', 4), interface AUTO 20261214120400), sinon AUS (la fonction rend {an:false} et n'écrit rien). Le geste lui-même vit dans le navigateur de la Disposition
-- (src/modules/autopilotPlanung/tauschAuto.js) : seul l'hôte tient les semaines et leur écriture. Le serveur ne
-- reçoit ici que la TRACE de ce que l'autopilote a fait, pour la carte « Heute automatisch erledigt ».
--
-- CE QUE POSE CETTE MIGRATION (additive ; aucune table effacée, aucune ligne effacée, aucun DELETE) :
--  ① un index unique partiel sur autopilot_planung_spur (art, objekt) pour art = 'tausch_umgesetzt' : un Antrag ne
--     compte qu'une fois, même si deux bureaux ouverts l'annoncent ;
--  ② public.autopilot_planung_melden(p_art text, p_objekt text) — la trace venue du navigateur : bureau de la
--     Disposition ACTIF seulement (42501 sinon), art sur liste fermée (« tausch_umgesetzt »), objet = l'identifiant
--     de l'Antrag (jamais un nom), raison et profil FIXÉS ici (le navigateur ne les écrit pas).
-- Rien n'est lu des Anträge (le magasin porte aussi les Vorschüsse : la paie n'est pas lue). Aucune cloche.
-- PAIE : aucune table de paie lue ni écrite. Aucune clé interdite lue. Destinataires : aucun (trace seulement).
-- INVERSE : supabase/rollback/20261214130100_autopilot_planung_tausch_inverse.sql (② retirée, ① retiré, lignes gardées).
-- =============================================================================

create unique index if not exists autopilot_planung_spur_tausch_einmal
  on public.autopilot_planung_spur (art, objekt) where art = 'tausch_umgesetzt';

create or replace function public.autopilot_planung_melden(p_art text, p_objekt text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_ich uuid := auth.uid();
  v_n int;
begin
  if v_ich is null or not exists (select 1 from public.profiles p where p.id = v_ich and p.role::text = 'disposition'
                                                                      and coalesce(p.aktiv, false)) then
    raise exception 'Keine Berechtigung — nur das aktive Büro der Disposition' using errcode = '42501';
  end if;
  if not public.autopilot_darf('plan', 4) then   -- agir seul : niveau ≥ 4 du réglage unique (interface AUTO)
    return pg_catalog.jsonb_build_object('an', false);
  end if;
  if p_art is distinct from 'tausch_umgesetzt' then
    raise exception 'Unbekannte Art' using errcode = '22023';
  end if;
  if p_objekt is null or p_objekt !~ '^[A-Za-z0-9_:.-]{1,120}$' then
    raise exception 'Ungültiges Objekt' using errcode = '22023';
  end if;
  insert into public.autopilot_planung_spur (art, grund, profil, anzahl, objekt)
  values ('tausch_umgesetzt', 'Schichttausch genehmigt — automatisch im Plan eingetragen', 'dispo:einsatzleiter', 1, p_objekt)
  on conflict (art, objekt) where art = 'tausch_umgesetzt' do nothing;
  get diagnostics v_n = row_count;
  return pg_catalog.jsonb_build_object('an', true, 'neu', v_n > 0);
end;
$$;
revoke all on function public.autopilot_planung_melden(text, text) from public, anon;
grant execute on function public.autopilot_planung_melden(text, text) to authenticated, service_role;
comment on function public.autopilot_planung_melden(text, text) is
  'AUTO-PLAN lot 2 (14.12.2026) : Spur « automatisch » eines vom Autopiloten im Plan eingetragenen Schichttauschs (nur aktive Disposition, nur unter autopilot:plan_1214 + zwilling:autopilot_1214).';
