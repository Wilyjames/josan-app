-- =============================================================================
-- INVERSE de 20261201005140_kraftstoff_lexoffice_revue.sql — M9, 01.12.2026
-- JAMAIS JOUÉ D'OFFICE (acte de M3, à la main), AVANT l'inverse de 20261201005130.
-- REFUSE (55000) :
--   · tant que read_from["kraftstoff:lexoffice_1201"] = "an" (éteindre d'abord) ;
--   · tant qu'une ligne porte le drapeau « POST tenté » sans voucher (le retirer rouvrirait le second voucher, D1), ou
--     une re-Freigabe d'un trocken en attente — sauf accord EXPLICITE : set josan.lexoffice_inverse_erlaubt = 'ja';
-- Rend eintragen, ergebnis, holen(int) (forme 005130) et werte_setzen (forme 005120), mot pour mot ; retire
-- erneut_freigeben, korrigierbar, holen(int, text) et les colonnes post_versucht, trocken_am.
-- =============================================================================
do $inv$
begin
  if coalesce((select value->>'kraftstoff:lexoffice_1201' from public.app_config where key='read_from'),'') = 'an' then
    raise exception 'Inverse 20261201005140 refusé : kraftstoff:lexoffice_1201 est an' using errcode = '55000';
  end if;
  if exists (select 1 from public.kraftstoff_lexoffice_belege
              where (post_versucht and lexoffice_voucher_id is null) or (trocken_am is not null and status <> 'trocken'))
     and coalesce(current_setting('josan.lexoffice_inverse_erlaubt', true), '') <> 'ja' then
    raise exception 'Inverse 20261201005140 refusé : des envois tentés sans voucher ou des re-Freigaben existent (josan.lexoffice_inverse_erlaubt = ja pour forcer)'
      using errcode = '55000';
  end if;
end
$inv$;

drop function if exists public.kraftstoff_lexoffice_erneut_freigeben(text, text, text, numeric);
drop function if exists public.kraftstoff_lexoffice_holen(int, text);

-- la forme de 20261201005130
create or replace function public.kraftstoff_lexoffice_eintragen(p_beleg text, p_teil text, p_betrag_roh text,
  p_am_roh text, p_ocr text, p_dateien text[])
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_schluessel text := coalesce(p_teil, p_beleg);
  v_nr     text;
  v_betrag numeric;
  v_am     timestamptz;
begin
  begin
    v_betrag := round(p_betrag_roh::numeric, 2);
  exception when others then v_betrag := null; end;
  begin
    v_am := p_am_roh::timestamptz;
  exception when others then v_am := null; end;
  v_nr := public.kraftstoff_lexoffice_nummer(v_schluessel, 10);
  if exists (select 1 from public.kraftstoff_lexoffice_belege b where b.voucher_nummer = v_nr
              and (b.beleg_id, coalesce(b.teil_id, '')) is distinct from (p_beleg, coalesce(p_teil, ''))) then
    v_nr := public.kraftstoff_lexoffice_nummer(v_schluessel, 16);   -- collision exclue par l'index unique : on allonge
  end if;
  insert into public.kraftstoff_lexoffice_belege as b
    (beleg_id, teil_id, voucher_nummer, betrag_gesendet, betrag_aktuell, beleg_datum, datei_ids)
  values (p_beleg, p_teil, v_nr, v_betrag, v_betrag, public.kraftstoff_lexoffice_datum(p_ocr, v_am), coalesce(p_dateien, '{}'))
  on conflict (beleg_id, (coalesce(teil_id, ''))) do update
    set betrag_aktuell    = excluded.betrag_aktuell,
        betrag_gesendet   = case when b.status in ('wartet_freigabe', 'verworfen') then excluded.betrag_gesendet else b.betrag_gesendet end,
        beleg_datum       = case when b.status in ('wartet_freigabe', 'verworfen') then excluded.beleg_datum else b.beleg_datum end,
        datei_ids         = case when b.status in ('wartet_freigabe', 'verworfen') then excluded.datei_ids else b.datei_ids end,
        status            = case when b.status = 'verworfen' then 'wartet_freigabe' else b.status end,
        freigegeben_von   = case when b.status = 'verworfen' then null else b.freigegeben_von end,
        freigegeben_am    = case when b.status = 'verworfen' then null else b.freigegeben_am end,
        versuche          = case when b.status = 'verworfen' then 0 else b.versuche end,
        letzter_fehler    = case when b.status = 'verworfen' then null else b.letzter_fehler end,
        zurueckgezogen_am = null,
        aktualisiert_am   = now()
    where b.betrag_aktuell is distinct from excluded.betrag_aktuell
       or b.status = 'verworfen' or b.zurueckgezogen_am is not null
       or (b.status = 'wartet_freigabe' and (b.beleg_datum is distinct from excluded.beleg_datum
                                             or b.datei_ids is distinct from excluded.datei_ids));
end;
$$;
revoke all on function public.kraftstoff_lexoffice_eintragen(text, text, text, text, text, text[]) from public, anon, authenticated, service_role;

create or replace function public.kraftstoff_lexoffice_ergebnis(
  p_id          bigint,
  p_ergebnis    text,
  p_klasse      text default null,
  p_fehler      text default null,
  p_voucher_id  text default null,
  p_hochgeladen jsonb default '{}'::jsonb
)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  r        public.kraftstoff_lexoffice_belege;
  v_fehler text := case when p_fehler ~ '^[A-Za-z0-9_.:-]{1,80}$' then p_fehler else 'fehler' end;
  v_hoch   jsonb;
  v_vid    text;
  v_alle   boolean;
  v_status text;
  v_naechst timestamptz;
begin
  select * into r from public.kraftstoff_lexoffice_belege b where b.id = p_id for update;
  if not found then
    return 'unbekannt';
  end if;
  if r.status not in ('wartet', 'fehler') then   -- jamais pour une ligne pas encore freigegeben, ni déjà close
    return r.status;
  end if;
  v_hoch := r.hochgeladen || case when jsonb_typeof(p_hochgeladen) = 'object' then p_hochgeladen else '{}'::jsonb end;
  v_vid := coalesce(r.lexoffice_voucher_id,                -- un voucher posé ne se remplace jamais
                    case when p_voucher_id ~ '^[0-9a-fA-F-]{36}$' then p_voucher_id end);
  v_alle := not exists (select 1 from unnest(r.datei_ids) x where not (v_hoch ? x));
  if p_ergebnis = 'gesendet' and v_vid is not null and v_alle then
    update public.kraftstoff_lexoffice_belege set status = 'gesendet', lexoffice_voucher_id = v_vid, hochgeladen = v_hoch,
      datei_hochgeladen = true, gesendet_am = coalesce(gesendet_am, now()), letzter_fehler = null, lease_bis = null,
      aktualisiert_am = now() where id = p_id;
    return 'gesendet';
  end if;
  if p_ergebnis = 'trocken' then
    update public.kraftstoff_lexoffice_belege set status = 'trocken', lease_bis = null, aktualisiert_am = now()
     where id = p_id;
    return 'trocken';
  end if;
  -- fehler (ou un « gesendet » incomplet, traité comme une erreur passagère)
  if p_ergebnis = 'gesendet' then v_fehler := 'ergebnis:unvollstaendig'; end if;
  if r.zurueckgezogen_am is not null and v_vid is null then
    v_status := 'verworfen'; v_naechst := r.naechster_versuch;
  elsif coalesce(p_klasse, '') = 'dauerhaft' or r.versuche >= 8 then
    v_status := 'aufgegeben'; v_naechst := r.naechster_versuch;
  elsif coalesce(p_klasse, '') = 'schluessel' then
    v_status := 'fehler'; v_naechst := now() + interval '24 hours';
  else
    v_status := 'fehler';
    v_naechst := now() + case r.versuche when 1 then interval '1 minute' when 2 then interval '5 minutes'
                                         when 3 then interval '15 minutes' when 4 then interval '60 minutes'
                                         else interval '240 minutes' end;
  end if;
  update public.kraftstoff_lexoffice_belege set status = v_status, lexoffice_voucher_id = v_vid, hochgeladen = v_hoch,
    datei_hochgeladen = v_alle, letzter_fehler = v_fehler, naechster_versuch = v_naechst, lease_bis = null,
    aktualisiert_am = now() where id = p_id;
  return v_status;
end;
$$;
revoke all on function public.kraftstoff_lexoffice_ergebnis(bigint, text, text, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.kraftstoff_lexoffice_ergebnis(bigint, text, text, text, text, jsonb) to service_role;

create or replace function public.kraftstoff_lexoffice_holen(p_menge int default 10)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_n int := least(greatest(coalesce(p_menge, 10), 1), 50);
  v jsonb;
begin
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
    select b.id from public.kraftstoff_lexoffice_belege b
     where b.status in ('wartet', 'fehler') and b.naechster_versuch <= now()
       and (b.lease_bis is null or b.lease_bis <= now())
       and (b.zurueckgezogen_am is null or b.lexoffice_voucher_id is not null)
     order by b.naechster_versuch, b.id
     limit v_n
     for update skip locked),
  u as (
    update public.kraftstoff_lexoffice_belege b
       set versuche = b.versuche + 1, lease_bis = now() + interval '10 minutes', aktualisiert_am = now()
      from faellig f where b.id = f.id
    returning b.*)
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', u.id, 'beleg_id', u.beleg_id, 'teil_id', u.teil_id, 'voucher_nummer', u.voucher_nummer, 'betrag', coalesce(u.betrag_manuell, u.betrag_gesendet),
           'beleg_datum', to_char(u.beleg_datum, 'YYYY-MM-DD'), 'kontakt_name', coalesce(u.bezeichnung, public.kraftstoff_lexoffice_name(u.beleg_id)),
           'lexoffice_voucher_id', u.lexoffice_voucher_id, 'datei_ids', to_jsonb(u.datei_ids),
           'hochgeladen', u.hochgeladen, 'versuche', u.versuche) order by u.naechster_versuch, u.id), '[]'::jsonb)
    into v from u;
  return v;
end;
$$;
revoke all on function public.kraftstoff_lexoffice_holen(int) from public, anon, authenticated;
grant execute on function public.kraftstoff_lexoffice_holen(int) to service_role;

-- la forme de 20261201005120
create or replace function public.kraftstoff_lexoffice_werte_setzen(p_id bigint, p_bezeichnung text, p_betrag numeric, p_von uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  r public.kraftstoff_lexoffice_belege;
  v_bez text := case when p_bezeichnung is null then null else btrim(p_bezeichnung) end;
  v_log jsonb := '[]'::jsonb;
begin
  select * into r from public.kraftstoff_lexoffice_belege b where b.id = p_id for update;
  if not (r.status = 'wartet_freigabe' or (r.status = 'fehler' and r.lexoffice_voucher_id is null)) then
    raise exception using errcode = '55000', message = 'Nicht mehr änderbar — bereits an Lexoffice gesendet (dort prüfen)';
  end if;
  if p_bezeichnung is not null and (char_length(v_bez) not between 1 and 80 or p_bezeichnung ~ '[\r\n]') then
    raise exception using errcode = '22023', message = 'Bezeichnung: 1 bis 80 Zeichen, eine Zeile';
  end if;
  if p_betrag is not null and (p_betrag <= 0 or p_betrag > 5000 or p_betrag <> round(p_betrag, 2)) then
    raise exception using errcode = '22023', message = 'Betrag: größer als 0, höchstens 5000, höchstens 2 Nachkommastellen';
  end if;
  if v_bez is not null and v_bez is distinct from r.bezeichnung then
    v_log := v_log || jsonb_build_object('feld', 'bezeichnung', 'vorher', r.bezeichnung, 'nachher', v_bez, 'von', p_von, 'am', now());
  end if;
  if p_betrag is not null and p_betrag is distinct from r.betrag_manuell then
    v_log := v_log || jsonb_build_object('feld', 'betrag', 'vorher', r.betrag_manuell, 'nachher', p_betrag, 'von', p_von, 'am', now());
  end if;
  if jsonb_array_length(v_log) > 0 then
    update public.kraftstoff_lexoffice_belege
       set bezeichnung = coalesce(v_bez, bezeichnung), betrag_manuell = coalesce(p_betrag, betrag_manuell),
           aenderungen = aenderungen || v_log, aktualisiert_am = now()
     where id = p_id;
  end if;
end;
$$;
revoke all on function public.kraftstoff_lexoffice_werte_setzen(bigint, text, numeric, uuid) from public, anon, authenticated, service_role;

drop function if exists public.kraftstoff_lexoffice_korrigierbar(text);
alter table public.kraftstoff_lexoffice_belege drop column if exists post_versucht;
alter table public.kraftstoff_lexoffice_belege drop column if exists trocken_am;
