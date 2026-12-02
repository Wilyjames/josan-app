-- =============================================================================
-- INVERSE de 20261201005150_kraftstoff_lexoffice_uebernahme.sql — M9, 01.12.2026
-- JAMAIS JOUÉ D'OFFICE (acte de M3, à la main), AVANT l'inverse de 20261201005140. Ensuite : redéployer la fonction de
-- bord de 149d1cd358 (celle-ci envoie p_adoption, que ergebnis(6 arguments) ne connaît pas).
-- AVANT DE LA JOUER (3e revue M3, R2) : la clé CLIENT kraftstoff:lexoffice_status_1201 doit être AUS — l'écran lit
-- adoptiert_am, betrag_lexoffice, name_abweichend, pruefen_grund, que cette inverse retire.
-- REFUSE (55000) :
--   · tant que read_from["kraftstoff:lexoffice_1201"] = "an" (éteindre d'abord) ;
--   · tant qu'une ligne porte une adoption à vérifier (adoptiert_am) — sauf accord EXPLICITE :
--     set josan.lexoffice_inverse_erlaubt = 'ja';
-- Rend korrigierbar, ergebnis(6), holen et erneut_freigeben dans leur forme de 005140, mot pour mot ; retire
-- erneut_moeglich et les colonnes adoptiert_am, betrag_lexoffice, name_abweichend, pruefen_grund.
-- =============================================================================
do $inv$
begin
  if coalesce((select value->>'kraftstoff:lexoffice_1201' from public.app_config where key='read_from'),'') = 'an' then
    raise exception 'Inverse 20261201005150 refusé : kraftstoff:lexoffice_1201 est an' using errcode = '55000';
  end if;
  if exists (select 1 from public.kraftstoff_lexoffice_belege where adoptiert_am is not null)
     and coalesce(current_setting('josan.lexoffice_inverse_erlaubt', true), '') <> 'ja' then
    raise exception 'Inverse 20261201005150 refusé : des vouchers adoptés restent à vérifier (josan.lexoffice_inverse_erlaubt = ja pour forcer)'
      using errcode = '55000';
  end if;
end
$inv$;

drop function if exists public.kraftstoff_lexoffice_ergebnis(bigint, text, text, text, text, jsonb, jsonb);

-- la forme de 20261201005140
create or replace function public.kraftstoff_lexoffice_korrigierbar(p_fehler text)
returns boolean
language sql
immutable
security definer
set search_path = ''
as $$
  select coalesce(p_fehler ~ '^(daten:(name_fehlt|betrag_ungueltig|datum_ungueltig)$|datei:|voucher:(400|406|422):)', false)
$$;
revoke all on function public.kraftstoff_lexoffice_korrigierbar(text) from public, anon, authenticated, service_role;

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
    update public.kraftstoff_lexoffice_belege set status = 'trocken', trocken_am = now(), lease_bis = null, aktualisiert_am = now()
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
           post_versucht = b.post_versucht or (v_echt and b.lexoffice_voucher_id is null)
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

create or replace function public.kraftstoff_lexoffice_erneut_freigeben(p_beleg_id text, p_teil_id text default null,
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
  if r.lease_bis is not null and r.lease_bis > now() then
    raise exception using errcode = '55000', message = 'Wird gerade an Lexoffice gesendet — bitte gleich noch einmal';
  end if;
  if r.zurueckgezogen_am is not null or not (r.status = 'trocken'
       or (r.status = 'aufgegeben' and public.kraftstoff_lexoffice_korrigierbar(r.letzter_fehler))) then
    raise exception using errcode = '55000', message = 'Nicht erneut freigebbar — nur ein Testlauf oder ein korrigierbarer Fehler';
  end if;
  if p_bezeichnung is not null or p_betrag is not null then
    perform public.kraftstoff_lexoffice_werte_setzen(v_id, p_bezeichnung, p_betrag, auth.uid());
  end if;
  update public.kraftstoff_lexoffice_belege
     set status = 'wartet', versuche = 0, naechster_versuch = now(), letzter_fehler = null, lease_bis = null,
         betrag_gesendet = case when lexoffice_voucher_id is null then betrag_aktuell else betrag_gesendet end,
         freigegeben_von = auth.uid(), freigegeben_am = now(), aktualisiert_am = now(),
         aenderungen = aenderungen || jsonb_build_array(jsonb_build_object('feld', 'erneut_freigegeben', 'vorher', r.status,
           'nachher', 'wartet', 'von', auth.uid(), 'am', now(), 'grund', coalesce(r.letzter_fehler, r.status)))
   where id = v_id;
  return jsonb_build_object('beleg_id', r.beleg_id, 'teil_id', r.teil_id, 'status', 'wartet', 'vorher', r.status);
end;
$$;
revoke all on function public.kraftstoff_lexoffice_erneut_freigeben(text, text, text, numeric) from public, anon, service_role;
grant execute on function public.kraftstoff_lexoffice_erneut_freigeben(text, text, text, numeric) to authenticated;

drop function if exists public.kraftstoff_lexoffice_erneut_moeglich(text);
alter table public.kraftstoff_lexoffice_belege drop constraint if exists kraftstoff_lexoffice_belege_pruefen_grund_form;
alter table public.kraftstoff_lexoffice_belege drop column if exists adoptiert_am;
alter table public.kraftstoff_lexoffice_belege drop column if exists betrag_lexoffice;
alter table public.kraftstoff_lexoffice_belege drop column if exists name_abweichend;
alter table public.kraftstoff_lexoffice_belege drop column if exists pruefen_grund;
