-- =============================================================================
-- 20261224018000 · CONCEPT 1 N° 6 (25.12.2026, ZWILLING-SMART-3) — « LN ANFORDERN » : EIN AUFTRAG, DESSEN GRUND WEG IST, SCHLIESST SICH SELBST.
--   Nach 20261223158000. Inverse : supabase/rollback/20261224018000_zwilling_fund_neu_lesen_1225_inverse.sql.
--   zwilling_auftrag_hebung_halt() nahm nur die sieben gehobenen Schritte an. Jetzt auch die Schritte, die von sich aus bis Stufe 4 gehen und deren Fund die App
--   vor dem Schreiben neu liest (FUND_NEU_LESEN in src/lib/vernetzung/plafonds1223.js ; der Banktest vergleicht die Listen). Ein Schritt : « LN anfordern ».
--   Für ihn gilt nur « fakt_weg » : ist der Nachweis inzwischen da, wird der Auftrag nach 24 Stunden mit Begründung zurückgezogen. « plafond_aus » bleibt den sieben.
--   Ohne diese Migration geht auch nichts hinaus ; der Auftrag bliebe nur liegen. Rechte, Schalter und die Funktion zwilling_auftraege_heben() : unverändert.
-- =============================================================================
create or replace function public.zwilling_fund_neu_gesten()
returns text[] language sql immutable set search_path = '' as $$
  select array['ln.ln.anfordern.lnAnfordern'];
$$;
revoke all on function public.zwilling_fund_neu_gesten() from public, anon, authenticated;
grant execute on function public.zwilling_fund_neu_gesten() to service_role;

create or replace function public.zwilling_auftrag_hebung_halt(p_id uuid, p_grund text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  a public.zwilling_auftraege;
  v_seit timestamptz;
begin
  if not public.vernetzung_ausfuehrer_an() then raise exception 'Ausführer ist aus' using errcode = '55000'; end if;
  perform public.zwilling_regler_garde();
  select * into a from public.zwilling_auftraege where id = p_id for update;
  if not found then raise exception 'Unbekannter Auftrag' using errcode = '22023'; end if;
  if a.status <> 'faellig' or a.stufe <> 4 or not (a.geste = any (public.zwilling_plafonds_gesten())
     or (p_grund = 'fakt_weg' and a.geste = any (public.zwilling_fund_neu_gesten()))) then
    raise exception 'Auftrag passt nicht' using errcode = '22023';
  end if;
  if p_grund = 'plafond_aus' then
    if public.zwilling_blockaden_schalter('zwilling:plafonds_1223') then raise exception 'Schalter ist an' using errcode = '22023'; end if;
    update public.zwilling_auftraege set status = 'wartet_ja', stufe = 3, einspruch_bis = null, entschieden_von = null, entschieden_am = null where id = p_id returning * into a;
  elsif p_grund = 'fakt_weg' then
    v_seit := (a.ergebnis ->> 'fakt_fehlt_seit')::timestamptz;
    if v_seit is null then
      update public.zwilling_auftraege set ergebnis = coalesce(ergebnis, '{}'::jsonb) || jsonb_build_object('fakt_fehlt_seit', now()) where id = p_id returning * into a;
    elsif v_seit <= now() - interval '24 hours' then
      update public.zwilling_auftraege set status = 'verworfen', stufe = 3, entschieden_von = null, entschieden_am = now(), ergebnis = jsonb_build_object('selbst_zu', 'fakt_weg'),
             grund = 'Automatisch zurückgezogen: Der Grund besteht nicht mehr, nichts wurde geschrieben.' where id = p_id returning * into a;
    end if;
  else
    raise exception 'Unbekannter Grund' using errcode = '22023';
  end if;
  return public.vernetzung_auftrag_zeile(a);
end;
$$;
revoke all on function public.zwilling_auftrag_hebung_halt(uuid, text) from public, anon;
grant execute on function public.zwilling_auftrag_hebung_halt(uuid, text) to authenticated, service_role;
