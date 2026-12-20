-- =============================================================================
-- INVERSE de 20261208033000_kraftstoff_lexoffice_streng.sql — M3, 08.12.2026
-- JAMAIS JOUÉE D'OFFICE (acte de M3, à la main).
-- AVANT : la clé kraftstoff:lexoffice_streng_1208 AUS (client et fonction de bord la lisent).
-- REFUSE (55000) tant que read_from["kraftstoff:lexoffice_streng_1208"] = "an" (éteindre d'abord).
-- Rend kraftstoff_lexoffice_doch_senden et kraftstoff_lexoffice_schon_da_melden de 20261208032000 et
-- kraftstoff_lexoffice_freigeben de 20261201005130 à l'octet, retire les trois fonctions neuves. Aucune donnée touchée. Rejouable.
-- =============================================================================
do $inv$
begin
  if coalesce((select value->>'kraftstoff:lexoffice_streng_1208' from public.app_config where key='read_from'),'') = 'an' then
    raise exception 'Inverse 20261208033000 refusé : kraftstoff:lexoffice_streng_1208 est an' using errcode = '55000';
  end if;
end
$inv$;

create or replace function public.kraftstoff_lexoffice_doch_senden(p_beleg_id text, p_teil_id text default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_id bigint := public.kraftstoff_lexoffice_tor(p_beleg_id, p_teil_id);
  r public.kraftstoff_lexoffice_belege;
begin
  if not public.kraftstoff_lexoffice_schon_da_an() then
    raise exception using errcode = '55000', message = 'Lexoffice-Abgleich ist nicht eingeschaltet';
  end if;
  select * into r from public.kraftstoff_lexoffice_belege b where b.id = v_id for update;
  if r.status <> 'bereits_in_lexoffice' or r.erledigt_am is not null or r.zurueckgezogen_am is not null then
    raise exception using errcode = '55000', message = 'Nur ein Beleg „bereits in Lexoffice“, der nicht erledigt ist, kann doch gesendet werden';
  end if;
  update public.kraftstoff_lexoffice_belege
     set status = 'wartet', doch_senden = true, versuche = 0, naechster_versuch = now(), letzter_fehler = null, lease_bis = null,
         betrag_gesendet = case when lexoffice_voucher_id is null then betrag_aktuell else betrag_gesendet end,
         freigegeben_von = auth.uid(), freigegeben_am = now(), aktualisiert_am = now(),
         aenderungen = aenderungen || jsonb_build_array(jsonb_build_object('feld', 'doch_senden', 'vorher', r.status,
           'nachher', 'wartet', 'von', auth.uid(), 'am', now(), 'grund', coalesce(r.schon_da_nummer, 'ohne_nummer')))
   where id = v_id;
  return jsonb_build_object('beleg_id', r.beleg_id, 'teil_id', r.teil_id, 'status', 'wartet', 'doch_senden', true);
end;
$$;
revoke all on function public.kraftstoff_lexoffice_doch_senden(text, text) from public, anon, service_role;
grant execute on function public.kraftstoff_lexoffice_doch_senden(text, text) to authenticated;

create or replace function public.kraftstoff_lexoffice_schon_da_melden(p_id bigint, p_treffer jsonb, p_quelle text)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  r public.kraftstoff_lexoffice_belege;
  v_ok boolean;
  v_vid text; v_nr text; v_datum date; v_betrag numeric; v_anzahl int;
begin
  if p_quelle is null or p_quelle not in ('versand', 'abgleich') then
    raise exception using errcode = '22023', message = 'p_quelle: versand oder abgleich';
  end if;
  if not (public.kraftstoff_lexoffice_an() and public.kraftstoff_lexoffice_schon_da_an()) then
    raise exception using errcode = '55000', message = 'Lexoffice-Abgleich ist nicht eingeschaltet';
  end if;
  select * into r from public.kraftstoff_lexoffice_belege b where b.id = p_id for update;
  if not found then
    return 'unbekannt';
  end if;
  if p_quelle = 'versand' then
    -- la ligne réclamée par CE passage (bail en cours), sans voucher : rien n'a été créé
    v_ok := r.status in ('wartet', 'fehler') and r.lexoffice_voucher_id is null and r.lease_bis is not null and not r.doch_senden;
  else
    v_ok := public.kraftstoff_lexoffice_abgleichbar(r);
  end if;
  if not v_ok then
    return r.status;
  end if;
  if jsonb_typeof(p_treffer) is distinct from 'object' then
    -- aucun voucher semblable : seul l'Abgleich à blanc le note
    if p_quelle = 'abgleich' then
      update public.kraftstoff_lexoffice_belege set abgleich_am = now(), abgleich_treffer = false, aktualisiert_am = now() where id = p_id;
    end if;
    return r.status;
  end if;
  v_vid := case when (p_treffer ->> 'voucher_id') ~ '^[0-9a-fA-F-]{36}$' then lower(p_treffer ->> 'voucher_id') end;
  v_nr := case when (p_treffer ->> 'nummer') ~ '^[A-Za-z0-9 _./#-]{1,40}$' then p_treffer ->> 'nummer' end;
  begin
    v_datum := case when (p_treffer ->> 'datum') ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then (p_treffer ->> 'datum')::date end;
  exception when others then v_datum := null; end;
  v_betrag := case when (p_treffer ->> 'betrag') ~ '^[0-9]{1,7}(\.[0-9]{1,2})?$' then (p_treffer ->> 'betrag')::numeric end;
  v_anzahl := case when (p_treffer ->> 'anzahl') ~ '^[0-9]{1,2}$' then greatest(1, (p_treffer ->> 'anzahl')::int) else 1 end;
  update public.kraftstoff_lexoffice_belege
     set status = 'bereits_in_lexoffice', schon_da_vorher = r.status, schon_da_am = now(),
         schon_da_voucher_id = v_vid, schon_da_nummer = v_nr, schon_da_datum = v_datum, schon_da_betrag = v_betrag,
         schon_da_name_gleich = case when jsonb_typeof(p_treffer -> 'name_gleich') = 'boolean' then (p_treffer ->> 'name_gleich')::boolean end,
         schon_da_anzahl = v_anzahl, abgleich_am = case when p_quelle = 'abgleich' then now() else abgleich_am end,
         abgleich_treffer = case when p_quelle = 'abgleich' then true else abgleich_treffer end,
         lease_bis = null, letzter_fehler = null, aktualisiert_am = now()
   where id = p_id;
  return 'bereits_in_lexoffice';
end;
$$;
revoke all on function public.kraftstoff_lexoffice_schon_da_melden(bigint, jsonb, text) from public, anon, authenticated;
grant execute on function public.kraftstoff_lexoffice_schon_da_melden(bigint, jsonb, text) to service_role;

-- la Freigabe de 20261201005130
create or replace function public.kraftstoff_lexoffice_freigeben(p_beleg_id text, p_teil_id text default null,
  p_bezeichnung text default null, p_betrag numeric default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_id bigint := public.kraftstoff_lexoffice_tor(p_beleg_id, p_teil_id);
  r public.kraftstoff_lexoffice_belege;
begin
  select * into r from public.kraftstoff_lexoffice_belege b where b.id = v_id for update;
  if r.status = 'verworfen' then
    raise exception using errcode = '55000', message = 'Nicht mehr angenommen — dieser Tankbeleg wird nicht an Lexoffice gesendet';
  end if;
  if r.status <> 'wartet_freigabe' then
    -- déjà libérée : rend l'état, jamais un second envoi ; des valeurs jointes ne passent plus
    return jsonb_build_object('beleg_id', r.beleg_id, 'teil_id', r.teil_id, 'status', r.status, 'schon', true);
  end if;
  if p_bezeichnung is not null or p_betrag is not null then
    perform public.kraftstoff_lexoffice_werte_setzen(v_id, p_bezeichnung, p_betrag, auth.uid());
  end if;
  update public.kraftstoff_lexoffice_belege
     set status = 'wartet', betrag_gesendet = betrag_aktuell, freigegeben_von = auth.uid(), freigegeben_am = now(),
         naechster_versuch = now(), aktualisiert_am = now()
   where id = v_id;
  return jsonb_build_object('beleg_id', r.beleg_id, 'teil_id', r.teil_id, 'status', 'wartet', 'schon', false);
end;
$$;
revoke all on function public.kraftstoff_lexoffice_freigeben(text, text, text, numeric) from public, anon, service_role;
grant execute on function public.kraftstoff_lexoffice_freigeben(text, text, text, numeric) to authenticated;

drop function if exists public.kraftstoff_lexoffice_vorab_holen(int);
drop function if exists public.kraftstoff_lexoffice_streng_auftrag(text, text);
drop function if exists public.kraftstoff_lexoffice_streng_an();
