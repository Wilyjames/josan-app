-- =============================================================================
-- INVERSE de 20261201005130_kraftstoff_lexoffice_rueckzug.sql — M9, 01.12.2026
-- JAMAIS JOUÉ D'OFFICE (acte de M3, à la main), AVANT l'inverse de 20261201005120.
-- REFUSE (55000) :
--   · tant que read_from["kraftstoff:lexoffice_1201"] = "an" (éteindre d'abord) ;
--   · tant qu'une ligne est « verworfen » ou porte la marque d'un retrait (zurueckgezogen_am) — sauf accord EXPLICITE
--     dans la même session : set josan.lexoffice_inverse_erlaubt = 'ja'; (les lignes « verworfen » deviennent alors
--     « aufgegeben », letzter_fehler 'rueckzug:inverse' : elles ne partiront jamais).
-- Rend eintragen, einreihen, le déclencheur trg_96, ergebnis (forme 005100), freigeben et holen (forme 005120) ;
-- retire zurueckziehen, betrag_folgen, la colonne zurueckgezogen_am et le statut « verworfen ».
-- Corps rendus copiés MOT POUR MOT des migrations 005100 / 005120 (banc (7) : l'inverse les rend à l'identique).
-- =============================================================================
do $inv$
begin
  if coalesce((select value->>'kraftstoff:lexoffice_1201' from public.app_config where key='read_from'),'') = 'an' then
    raise exception 'Inverse 20261201005130 refusé : kraftstoff:lexoffice_1201 est an' using errcode = '55000';
  end if;
  if exists (select 1 from public.kraftstoff_lexoffice_belege where status = 'verworfen' or zurueckgezogen_am is not null)
     and coalesce(current_setting('josan.lexoffice_inverse_erlaubt', true), '') <> 'ja' then
    raise exception 'Inverse 20261201005130 refusé : des retraits Lexoffice existent (josan.lexoffice_inverse_erlaubt = ja pour forcer)'
      using errcode = '55000';
  end if;
end
$inv$;

update public.kraftstoff_lexoffice_belege set status = 'aufgegeben', letzter_fehler = 'rueckzug:inverse', lease_bis = null,
  aktualisiert_am = now() where status = 'verworfen';
alter table public.kraftstoff_lexoffice_belege drop constraint if exists kraftstoff_lexoffice_belege_status_check;
alter table public.kraftstoff_lexoffice_belege add constraint kraftstoff_lexoffice_belege_status_check
  check (status in ('wartet_freigabe', 'wartet', 'gesendet', 'fehler', 'trocken', 'aufgegeben'));

-- la forme de 20261201005100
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
    set betrag_aktuell  = excluded.betrag_aktuell,
        -- pas encore freigegeben : la Freigabe enverra l'ÉTAT ACTUEL (montant, date, pièces) ; après : rien que le montant noté
        betrag_gesendet = case when b.status = 'wartet_freigabe' then excluded.betrag_gesendet else b.betrag_gesendet end,
        beleg_datum     = case when b.status = 'wartet_freigabe' then excluded.beleg_datum else b.beleg_datum end,
        datei_ids       = case when b.status = 'wartet_freigabe' then excluded.datei_ids else b.datei_ids end,
        aktualisiert_am = now()
    where b.betrag_aktuell is distinct from excluded.betrag_aktuell
       or (b.status = 'wartet_freigabe' and (b.beleg_datum is distinct from excluded.beleg_datum
                                             or b.datei_ids is distinct from excluded.datei_ids));
end;
$$;
revoke all on function public.kraftstoff_lexoffice_eintragen(text, text, text, text, text, text[]) from public, anon, authenticated, service_role;

create or replace function public.kraftstoff_lexoffice_einreihen()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  d       jsonb := new.daten;
  v_neu   jsonb := case when jsonb_typeof(new.daten -> 'teile') = 'array' then new.daten -> 'teile' else '[]'::jsonb end;
  v_alt   jsonb := case when jsonb_typeof(old.daten -> 'teile') = 'array' then old.daten -> 'teile' else '[]'::jsonb end;
  t       jsonb;
begin
  if not public.kraftstoff_lexoffice_an() then
    return null;
  end if;
  begin
    if jsonb_array_length(v_neu) > 0 then
      for t in select x from jsonb_array_elements(v_neu) x
                where jsonb_typeof(x) = 'object' and coalesce(x ->> 'id', '') <> '' and x ->> 'status' = 'geprueft'
                  and not exists (select 1 from jsonb_array_elements(v_alt) o
                                   where jsonb_typeof(o) = 'object' and o ->> 'id' = x ->> 'id' and o ->> 'status' = 'geprueft')
      loop
        perform public.kraftstoff_lexoffice_eintragen(new.eintrag_id, t ->> 'id', t ->> 'betragGeprueft', t ->> 'geprueftAm',
          t -> 'ocrTickets' -> 0 ->> 'datum', public.kraftstoff_lexoffice_dateien(t));
      end loop;
    elsif new.status = 'geprueft' and old.status is distinct from 'geprueft' then
      perform public.kraftstoff_lexoffice_eintragen(new.eintrag_id, null, d ->> 'belegBetrag', d ->> 'geprueftAm',
        d -> 'ocrTickets' -> 0 ->> 'datum', public.kraftstoff_lexoffice_dateien(d));
    end if;
  exception when others then
    raise warning 'kraftstoff_lexoffice_einreihen: %', sqlstate;   -- jamais l'écriture du KV arrêtée
  end;
  return null;
end;
$$;
revoke all on function public.kraftstoff_lexoffice_einreihen() from public, anon, authenticated, service_role;

drop trigger if exists trg_96_kraftstoff_lexoffice on public.kraftstoff_kv_eintraege;
create trigger trg_96_kraftstoff_lexoffice
  after update on public.kraftstoff_kv_eintraege
  for each row
  when (new.quelle = 'state:fuelreq' and new.teil = 'belege'
        and ((new.status = 'geprueft' and old.status is distinct from 'geprueft')
             or (new.daten -> 'teile') is distinct from (old.daten -> 'teile')))
  execute function public.kraftstoff_lexoffice_einreihen();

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
  if coalesce(p_klasse, '') = 'dauerhaft' or r.versuche >= 8 then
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

-- la forme de 20261201005120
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
  -- un bail expiré après le 8e essai (fonction de bord tombée) : la ligne s'arrête, elle ne tourne pas sans fin
  update public.kraftstoff_lexoffice_belege b
     set status = 'aufgegeben', lease_bis = null, aktualisiert_am = now(),
         letzter_fehler = coalesce(b.letzter_fehler, 'lauf:abgebrochen')
   where b.status in ('wartet', 'fehler') and b.versuche >= 8 and (b.lease_bis is null or b.lease_bis <= now());
  with faellig as (
    select b.id from public.kraftstoff_lexoffice_belege b
     where b.status in ('wartet', 'fehler') and b.naechster_versuch <= now()
       and (b.lease_bis is null or b.lease_bis <= now())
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

drop function if exists public.kraftstoff_lexoffice_zurueckziehen(text, text);
drop function if exists public.kraftstoff_lexoffice_betrag_folgen(text, text, text);
alter table public.kraftstoff_lexoffice_belege drop column if exists zurueckgezogen_am;
