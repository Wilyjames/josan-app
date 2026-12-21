-- ============================================================
--  11.11.2026 · M3.perf-team · numéro 20261111431000 accordé par A (bus
--  20261111T231218Z-A-M3_perf-team-gs80). Non posé : A pose staging puis prod.
--
--  team_buendel_lesen(p_aufrufe jsonb) : UNE requête pour les lectures que
--  l'ouverture de Kommunikation › Team lance ensemble (18 portes de
--  TEAM_LESER, src/lib/frische.js, + leurs replis d'avant « _schlank »).
--
--  · LECTURE SEULE : n'appelle que des fonctions de lecture déjà posées, liste
--    FERMÉE ci-dessous. Toute autre fonction → erreur 42883 pour CET appel.
--  · SECURITY INVOKER : chaque lecture tourne avec les droits de l'appelant,
--    exactement comme si elle était appelée seule (aucun droit nouveau).
--  · Chaque appel a son bloc BEGIN/EXCEPTION : un refus n'emporte pas les autres.
--  · Réponse : un tableau json, un élément par appel, dans l'ordre reçu :
--      { "ok": true,  "d": <ce que PostgREST aurait rendu pour cet appel seul> }
--      { "ok": false, "code", "message", "details", "hint" }
--    Fonction « returns table » : json_agg des lignes ([] si aucune), comme
--    PostgREST. Fonction « returns jsonb » : la valeur telle quelle.
--  · Un IF par porte (chaque appel planifié seul) : une porte absente d'une base
--    ne fait tomber que son propre appel (42883).
--  · Arguments : ceux de la porte seule ; un argument absent prend le défaut de
--    la fonction. Au plus 40 appels.
--  Retour arrière : read_from["lesen:team_buendel"] retiré (le client rappelle
--  les portes une par une) ; la fonction peut rester.
-- ============================================================
create or replace function public.team_buendel_lesen(p_aufrufe jsonb)
returns json
language plpgsql
volatile
security invoker
set search_path = public, pg_temp
as $$
declare
  z jsonb;
  f text;
  x jsonb;
  erg json;
  aus json[] := '{}';
  st text; msg text; det text; hnt text;
begin
  if jsonb_typeof(p_aufrufe) is distinct from 'array' or jsonb_array_length(p_aufrufe) > 40 then
    raise exception 'team_buendel_lesen: p_aufrufe (tableau de 40 appels au plus)' using errcode = '22023';
  end if;
  for z in select value from jsonb_array_elements(p_aufrufe) loop
    f := z->>'f';
    x := coalesce(z->'a', '{}'::jsonb);
    begin
      if jsonb_typeof(x) is distinct from 'object' then
        raise exception 'team_buendel_lesen: a' using errcode = '22023';
      end if;
      if f = 'alle_kanal_profil_lesen_schlank' then erg := to_json(public.alle_kanal_profil_lesen_schlank());
      elsif f = 'alle_kanal_profil_lesen' then erg := to_json(public.alle_kanal_profil_lesen());
      elsif f = 'team_anforderungen_lesen' then erg := to_json(public.team_anforderungen_lesen(case when x ? 'p_mit_zurueckgezogenen' then (x->>'p_mit_zurueckgezogenen')::boolean else false end));
      elsif f = 'team_eingaenge_lesen' then erg := to_json(public.team_eingaenge_lesen((x->>'p_seit')::timestamptz));
      elsif f = 'dispo_team_konten' then erg := (select coalesce(json_agg(t), '[]'::json) from public.dispo_team_konten() t);
      elsif f = 'team_namen_lesen' then erg := to_json(public.team_namen_lesen(x->>'p_quelle', (x->>'p_gruppe')::uuid));
      elsif f = 'dispo_gruppe_seit_lesen' then erg := to_json(public.dispo_gruppe_seit_lesen((x->>'p_seit')::timestamptz));
      elsif f = 'dispo_chat_angeheftet_lesen' then erg := to_json(public.dispo_chat_angeheftet_lesen());
      elsif f = 'dispo_chat_termine_lesen' then erg := (select coalesce(json_agg(t), '[]'::json) from public.dispo_chat_termine_lesen(x->>'p_faden') t);
      elsif f = 'team_alle_zitate' then erg := to_json(public.team_alle_zitate((x->>'p_seit')::timestamptz));
      elsif f = 'team_alle_geburtstage_heute' then erg := to_json(public.team_alle_geburtstage_heute());
      elsif f = 'team_reaktionen_lesen' then erg := (select coalesce(json_agg(t), '[]'::json) from public.team_reaktionen_lesen(x->>'p_schluessel') t);
      elsif f = 'team_chat_merker_lesen' then erg := to_json(public.team_chat_merker_lesen());
      elsif f = 'team_chat_archiv_lesen' then erg := to_json(public.team_chat_archiv_lesen());
      elsif f = 'dispo_dm_stumm_lesen' then erg := to_json(public.dispo_dm_stumm_lesen());
      elsif f = 'dispo_chat_umfragen_lesen' then erg := (select coalesce(json_agg(t), '[]'::json) from public.dispo_chat_umfragen_lesen(x->>'p_faden') t);
      elsif f = 'team_bearbeitet_lesen' then erg := to_json(public.team_bearbeitet_lesen(x->>'p_quelle', (x->>'p_gruppe')::uuid));
      elsif f = 'team_gruppen_meine_schlank' then erg := to_json(public.team_gruppen_meine_schlank());
      elsif f = 'team_gruppen_meine' then erg := to_json(public.team_gruppen_meine());
      elsif f = 'team_alle_lesen' then erg := to_json(public.team_alle_lesen((x->>'p_seit')::timestamptz));
      else raise exception 'team_buendel_lesen: % hors liste', coalesce(f, '?') using errcode = '42883';
      end if;
      aus := aus || json_build_object('ok', true, 'd', erg);
    exception when others then
      get stacked diagnostics st = returned_sqlstate, msg = message_text, det = pg_exception_detail, hnt = pg_exception_hint;
      aus := aus || json_build_object('ok', false, 'code', st, 'message', msg, 'details', nullif(det, ''), 'hint', nullif(hnt, ''));
    end;
  end loop;
  return coalesce(array_to_json(aus), '[]'::json);
end
$$;

comment on function public.team_buendel_lesen(jsonb) is
  'M3.perf-team 11.11 : lecture groupée de l''ouverture Team (liste fermée de portes de lecture, invoker, un bloc par appel). Client : read_from["lesen:team_buendel"].';

revoke all on function public.team_buendel_lesen(jsonb) from public, anon;
grant execute on function public.team_buendel_lesen(jsonb) to authenticated, service_role;
