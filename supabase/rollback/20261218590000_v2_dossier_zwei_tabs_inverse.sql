-- Inverse de 20261218590000_v2_dossier_zwei_tabs.sql : rend à public.zwilling_entscheidung_entscheiden son corps SANS la clause
-- 590000 (corps de 20261218490000 + la clause G7 gardée, qui n'agit que si 20261218540200 est posée — donc le corps d'avant, que
-- 540200 soit posée ou non), puis retire la réservation et la clé. La table public.zwilling_entscheidung_reservierung RESTE.
create or replace function public.zwilling_entscheidung_entscheiden(p_id text, p_option text, p_effekt text, p_auftrag_id uuid default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  e public.zwilling_entscheidungen;
  a public.zwilling_auftraege;
  v_schl text;
begin
  if not public.v2_dossier_an() then raise exception 'Entscheidungsdossier ist aus' using errcode = '55000'; end if;
  ich := public.zwilling_regler_garde();
  select * into e from public.zwilling_entscheidungen where id = p_id for update;
  if not found then raise exception 'Unbekannte Entscheidung' using errcode = '22023'; end if;
  if not exists (select 1 from jsonb_array_elements(e.optionen) x where x ->> 'id' = p_option) then
    raise exception 'Unbekannte Option' using errcode = '22023';
  end if;
  if coalesce(p_effekt, '') not in ('nichts', 'signal', 'vorschlag', 'wartet_ja', 'einspruch_frist') then
    raise exception 'Ungültige Wirkung' using errcode = '22023';
  end if;
  v_schl := 'v2dossier:' || e.id || ':' || p_option;
  if p_effekt in ('nichts', 'signal') then
    if p_auftrag_id is not null then raise exception 'Ohne Auftrag erwartet' using errcode = '22023'; end if;
  else
    if p_auftrag_id is null then raise exception 'Auftrag fehlt' using errcode = '22023'; end if;
    select * into a from public.zwilling_auftraege where id = p_auftrag_id;
    if not found or a.schluessel <> v_schl then raise exception 'Auftrag gehört nicht zu dieser Entscheidung' using errcode = '22023'; end if;
    if public.v2_dossier_paie(a.geste) or public.v2_dossier_paie(a.ablauf)
       or exists (select 1 from public.zwilling_ablauf_domaene d where d.ablauf_id = a.ablauf and d.domaene = 'lohn') then
      raise exception 'Lohn ist tabu' using errcode = '22023';
    end if;
  end if;
  if e.phase = 'entschieden' then
    if e.gewaehlt = p_option and e.effekt = p_effekt and e.auftrag_id is not distinct from p_auftrag_id then
      return public.v2_dossier_zeile(e) || jsonb_build_object('neu', false);
    end if;
    raise exception 'Schon entschieden' using errcode = '22023';
  end if;
  if e.phase <> 'gespeichert' then raise exception 'Entscheidung ist %', e.phase using errcode = '22023'; end if;
  -- G7 (20261218540200), s'il est posé : relecture valide des sources (clé v2audit:g7_vorpruefung_1218 AN seulement)
  if to_regprocedure('public.v2_dossier_vorpruefung_an()') is not null then
    if public.v2_dossier_vorpruefung_an() and not public.v2_dossier_vorgeprueft(e.id) then
      raise exception 'Neu prüfen: Quellen seit der Diagnose geändert oder nicht gelesen' using errcode = '22023';
    end if;
  end if;
  update public.zwilling_entscheidungen set phase = 'entschieden', gewaehlt = p_option, effekt = p_effekt, auftrag_id = p_auftrag_id,
    auftrag_schluessel = case when p_auftrag_id is not null then v_schl end, entschieden_von = ich, entschieden_am = now(),
    verlauf = verlauf || jsonb_build_array(jsonb_build_object('nach', 'entschieden', 'option', p_option, 'wirkung', p_effekt, 'wer', ich, 'zeit', now()))
   where id = e.id returning * into e;
  return public.v2_dossier_zeile(e) || jsonb_build_object('neu', true);
end;
$$;
revoke all on function public.zwilling_entscheidung_entscheiden(text, text, text, uuid) from public, anon;
grant execute on function public.zwilling_entscheidung_entscheiden(text, text, text, uuid) to authenticated, service_role;
drop function if exists public.zwilling_entscheidung_reservieren(text, text);
drop function if exists public.v2_dossier_zwei_tabs_an();
