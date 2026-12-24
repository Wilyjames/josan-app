-- Inverse de 20261224009000 : le déclencheur part, holen et les quatre fonctions reprennent les corps d'avant (20261201005150, 20261221950000).
-- ATTENTION : avec cet inverse, seule la clé autopilot:geld_1214 éteinte empêche encore un envoi automatique à Lexoffice.
drop trigger if exists trg_01_lexoffice_nur_mensch on public.kraftstoff_lexoffice_belege;
drop function if exists public.kraftstoff_lexoffice_nur_mensch();

create or replace function public.kraftstoff_lexoffice_holen(p_menge int default 10, p_modus text default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_n int := least(greatest(coalesce(p_menge, 10), 1), 50);
  v_echt boolean := coalesce(p_modus, 'echt') <> 'trocken';
  v jsonb;
begin
  if p_modus is not null and p_modus not in ('trocken', 'echt') then
    raise exception using errcode = '22023', message = 'p_modus: trocken oder echt';
  end if;
  if not public.kraftstoff_lexoffice_an() then
    return '[]'::jsonb;
  end if;
  update public.kraftstoff_lexoffice_belege b
     set status = 'verworfen', lease_bis = null, aktualisiert_am = now()
   where b.status in ('wartet', 'fehler') and b.zurueckgezogen_am is not null and b.lexoffice_voucher_id is null
     and (b.lease_bis is null or b.lease_bis <= now());
  -- un bail expiré après le 8e essai (fonction de bord tombée) : la ligne s'arrête, elle ne tourne pas sans fin
  update public.kraftstoff_lexoffice_belege b
     set status = 'aufgegeben', lease_bis = null, aktualisiert_am = now(),
         letzter_fehler = coalesce(b.letzter_fehler, 'lauf:abgebrochen')
   where b.status in ('wartet', 'fehler') and b.versuche >= 8 and (b.lease_bis is null or b.lease_bis <= now());
  with faellig as (
    select b.id, b.post_versucht as post_vorher from public.kraftstoff_lexoffice_belege b
     where b.status in ('wartet', 'fehler') and b.naechster_versuch <= now()
       and (b.lease_bis is null or b.lease_bis <= now())
       and (b.zurueckgezogen_am is null or b.lexoffice_voucher_id is not null)
       and (v_echt or b.trocken_am is null)   -- D4 : passée en trocken puis re-freigegeben, elle attend la clé
     order by b.naechster_versuch, b.id
     limit v_n
     for update skip locked),
  u as (
    update public.kraftstoff_lexoffice_belege b
       set versuche = b.versuche + 1, lease_bis = now() + interval '10 minutes', aktualisiert_am = now(),
           -- D1 : posé AVANT le POST (la réclamation précède tout appel) — persistant, jamais remis à false
           post_versucht = b.post_versucht or (v_echt and b.lexoffice_voucher_id is null),
           -- N5 : réclamée en mode RÉEL, la ligne n'attend plus la clé — « sobald scharf geschaltet » ne s'affiche plus
           trocken_am = case when v_echt then null else b.trocken_am end
      from faellig f where b.id = f.id
    returning b.*, f.post_vorher)
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', u.id, 'beleg_id', u.beleg_id, 'teil_id', u.teil_id, 'voucher_nummer', u.voucher_nummer, 'betrag', coalesce(u.betrag_manuell, u.betrag_gesendet),
           'beleg_datum', to_char(u.beleg_datum, 'YYYY-MM-DD'), 'kontakt_name', coalesce(u.bezeichnung, public.kraftstoff_lexoffice_name(u.beleg_id)),
           'lexoffice_voucher_id', u.lexoffice_voucher_id, 'datei_ids', to_jsonb(u.datei_ids),
           'hochgeladen', u.hochgeladen, 'versuche', u.versuche, 'suchen', u.post_vorher) order by u.naechster_versuch, u.id), '[]'::jsonb)
    into v from u;
  return v;
end;
$$;
revoke all on function public.kraftstoff_lexoffice_holen(int, text) from public, anon, authenticated;
grant execute on function public.kraftstoff_lexoffice_holen(int, text) to service_role;

create or replace function public.geld_lexoffice_gewarnt_am(b public.kraftstoff_lexoffice_belege)
returns timestamptz language sql stable security definer set search_path = '' as $$
  select case when public.autonomie_ohne_deckel_tx() then public.geld_lexoffice_gewarnt_am_ohne_deckel_1221(b) else public.geld_lexoffice_gewarnt_am_mit_deckel_1221(b) end;
$$;

create or replace function public.geld_lexoffice_freigabe_um(b public.kraftstoff_lexoffice_belege, p_jetzt timestamptz default now())
returns timestamptz language sql stable security definer set search_path = '' as $$
  select case when public.autonomie_ohne_deckel_tx() then public.geld_lexoffice_freigabe_um_ohne_deckel_1221(b, p_jetzt) else public.geld_lexoffice_freigabe_um_mit_deckel_1221(b, p_jetzt) end;
$$;

create or replace function public.geld_lexoffice_auto_freigeben(p_jetzt timestamptz default now())
returns jsonb language sql volatile security definer set search_path = '' as $$
  select case when public.autonomie_ohne_deckel_tx() then public.geld_lexoffice_auto_freigeben_ohne_deckel_1221(p_jetzt) else public.geld_lexoffice_auto_freigeben_mit_deckel_1221(p_jetzt) end;
$$;

create or replace function public.geld_autopilot_heute()
returns jsonb language sql stable security definer set search_path = '' as $$
  select case when public.autonomie_ohne_deckel_tx() then public.geld_autopilot_heute_ohne_deckel_1221() else public.geld_autopilot_heute_mit_deckel_1221() end;
$$;
revoke all on function public.geld_lexoffice_gewarnt_am(public.kraftstoff_lexoffice_belege) from public, anon, authenticated, service_role;
revoke all on function public.geld_lexoffice_freigabe_um(public.kraftstoff_lexoffice_belege, timestamptz) from public, anon, authenticated, service_role;
revoke all on function public.geld_lexoffice_auto_freigeben(timestamptz) from public, anon, authenticated, service_role;
revoke all on function public.geld_autopilot_heute() from public, anon, service_role;
grant execute on function public.geld_autopilot_heute() to authenticated;
