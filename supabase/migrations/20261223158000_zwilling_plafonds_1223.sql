-- =============================================================================
-- 20261223158000 · C2-PLAFONDS (ordre du Chef, 23.12.2026) — SEPT PETITS PAS PARTENT SEULS, clé zwilling:plafonds_1223 (AUS). À poser par COORD2.
--   ① zwilling_plafonds_gesten() : la liste fermée des sept gestes (la même que src/lib/vernetzung/plafonds1223.js ; le banc compare).
--   ② zwilling_auftraege_heben(clés) : un ordre qui attendait déjà un Ja pour un de ces pas reçoit le délai d'Einspruch de 24 h, si la clé est
--      AN et si le niveau réglé permet 4. Sans cela, l'ancien ordre bloquerait le nouveau (même clé).
--   ③ zwilling_auftrag_hebung_halt(id, raison) : l'app n'a pas exécuté. « fakt_weg » : noté, puis retiré avec sa raison si le fait manque encore
--      24 h plus tard. « plafond_aus » (clé rééteinte) : l'ordre redevient une question Ja / Nein.
-- DROITS : vernetzung_ausfuehrer_an + zwilling_regler_garde, comme les ordres. Jamais la paie. Aucun DELETE.
-- Dépend de 20261223140000 (zwilling_blockaden_schalter, zwilling_blockaden_lohn). Inverse : supabase/rollback/…_inverse.sql
-- =============================================================================
create or replace function public.zwilling_plafonds_gesten()
returns text[] language sql immutable set search_path = '' as $$
  select array['pl.anforderungen.anforderungStellen.anforderungErinnern', 'qm.nachfassen', 'vw.nachweisAblauf.dokumentAnfordern',
               'vw.nachweisAblauf.dokumentLoeschen', 'vw.psaAusgabe.psaBestandZurueckbuchen', 'dc.zeigerSchliessen', 'dateien.fotoLoeschen'];
$$;
revoke all on function public.zwilling_plafonds_gesten() from public, anon, authenticated;
grant execute on function public.zwilling_plafonds_gesten() to service_role;

create or replace function public.zwilling_auftraege_heben(p_schluessel text[])
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  n int;
begin
  if not public.vernetzung_ausfuehrer_an() then raise exception 'Ausführer ist aus' using errcode = '55000'; end if;
  perform public.zwilling_regler_garde();
  if not public.zwilling_blockaden_schalter('zwilling:plafonds_1223') then raise exception 'Schalter ist aus' using errcode = '55000'; end if;
  if coalesce(cardinality(p_schluessel), 0) > 1000 then raise exception 'Zu viele Schlüssel' using errcode = '22023'; end if;
  update public.zwilling_auftraege a
     set stufe = 4, status = 'einspruch_frist', einspruch_bis = now() + interval '24 hours'
   where a.schluessel = any (p_schluessel) and a.status = 'wartet_ja' and a.stufe = 3
     and a.geste = any (public.zwilling_plafonds_gesten()) and not public.zwilling_blockaden_lohn(a.ablauf)
     and coalesce((public.vernetzung_stufe(a.ablauf, a.schritt, null, (select d.domaene from public.zwilling_ablauf_domaene d where d.ablauf_id = a.ablauf), null, 0) ->> 'wirksam')::int, 0) >= 4;
  get diagnostics n = row_count;
  return jsonb_build_object('gehoben', n);
end;
$$;
revoke all on function public.zwilling_auftraege_heben(text[]) from public, anon;
grant execute on function public.zwilling_auftraege_heben(text[]) to authenticated, service_role;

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
  if a.status <> 'faellig' or a.stufe <> 4 or not (a.geste = any (public.zwilling_plafonds_gesten())) then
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
