-- =============================================================================
-- INVERSE de 20261201005120_kraftstoff_lexoffice_bearbeiten.sql — M9, 01.12.2026
-- JAMAIS JOUÉ D'OFFICE (acte de M3, à la main), AVANT l'inverse de 20261201005110 / 005100.
-- REFUSE (55000) :
--   · tant que read_from["kraftstoff:lexoffice_1201"] = "an" (éteindre d'abord) ;
--   · tant qu'une ligne porte une valeur modifiée (bezeichnung, betrag_manuell) ou un journal non vide — sauf accord
--     EXPLICITE dans la même session : set josan.lexoffice_inverse_erlaubt = 'ja';
-- Rend freigeben(text, text) et holen dans leur forme de 005100 ; retire bearbeiten et les deux aides ; retire les trois
-- colonnes et leurs contraintes.
-- =============================================================================
do $inv$
begin
  if coalesce((select value->>'kraftstoff:lexoffice_1201' from public.app_config where key='read_from'),'') = 'an' then
    raise exception 'Inverse 20261201005120 refusé : kraftstoff:lexoffice_1201 est an' using errcode = '55000';
  end if;
  if exists (select 1 from public.kraftstoff_lexoffice_belege
              where bezeichnung is not null or betrag_manuell is not null or aenderungen <> '[]'::jsonb)
     and coalesce(current_setting('josan.lexoffice_inverse_erlaubt', true), '') <> 'ja' then
    raise exception 'Inverse 20261201005120 refusé : des valeurs Lexoffice modifiées existent (josan.lexoffice_inverse_erlaubt = ja pour forcer)'
      using errcode = '55000';
  end if;
end
$inv$;

drop function if exists public.kraftstoff_lexoffice_freigeben(text, text, text, numeric);
drop function if exists public.kraftstoff_lexoffice_bearbeiten(text, text, text, numeric);
drop function if exists public.kraftstoff_lexoffice_tor(text, text);
drop function if exists public.kraftstoff_lexoffice_werte_setzen(bigint, text, numeric, uuid);

-- la forme de 20261201005100
create or replace function public.kraftstoff_lexoffice_freigeben(p_beleg_id text, p_teil_id text default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  r public.kraftstoff_lexoffice_belege;
begin
  if not public.kraftstoff_lexoffice_an() then
    raise exception using errcode = '55000', message = 'Lexoffice-Versand ist nicht eingeschaltet';
  end if;
  if v_uid is null then
    raise exception using errcode = '42501', message = 'Nicht angemeldet';
  end if;
  if not (public.authorize('kraftstoff.bearbeiten') or public.authorize('sonder.vollzugriff')) then
    raise exception using errcode = '42501', message = 'Keine Berechtigung — nur der Kraftstoff-Manager (oder die Leitung) gibt an Lexoffice frei';
  end if;
  select * into r from public.kraftstoff_lexoffice_belege b
   where b.beleg_id = p_beleg_id and coalesce(b.teil_id, '') = coalesce(p_teil_id, '') for update;
  if not found then
    raise exception using errcode = '22023', message = 'Kein Lexoffice-Eintrag zu diesem Tankbeleg';
  end if;
  if r.status <> 'wartet_freigabe' then
    return jsonb_build_object('beleg_id', r.beleg_id, 'teil_id', r.teil_id, 'status', r.status, 'schon', true);
  end if;
  update public.kraftstoff_lexoffice_belege
     set status = 'wartet', betrag_gesendet = betrag_aktuell, freigegeben_von = v_uid, freigegeben_am = now(),
         naechster_versuch = now(), aktualisiert_am = now()
   where id = r.id;
  return jsonb_build_object('beleg_id', r.beleg_id, 'teil_id', r.teil_id, 'status', 'wartet', 'schon', false);
end;
$$;
revoke all on function public.kraftstoff_lexoffice_freigeben(text, text) from public, anon, service_role;
grant execute on function public.kraftstoff_lexoffice_freigeben(text, text) to authenticated;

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
           'id', u.id, 'beleg_id', u.beleg_id, 'teil_id', u.teil_id, 'voucher_nummer', u.voucher_nummer, 'betrag', u.betrag_gesendet,
           'beleg_datum', to_char(u.beleg_datum, 'YYYY-MM-DD'), 'kontakt_name', public.kraftstoff_lexoffice_name(u.beleg_id),
           'lexoffice_voucher_id', u.lexoffice_voucher_id, 'datei_ids', to_jsonb(u.datei_ids),
           'hochgeladen', u.hochgeladen, 'versuche', u.versuche) order by u.naechster_versuch, u.id), '[]'::jsonb)
    into v from u;
  return v;
end;
$$;
revoke all on function public.kraftstoff_lexoffice_holen(int) from public, anon, authenticated;
grant execute on function public.kraftstoff_lexoffice_holen(int) to service_role;

alter table public.kraftstoff_lexoffice_belege drop constraint if exists kraftstoff_lexoffice_belege_bezeichnung_form;
alter table public.kraftstoff_lexoffice_belege drop constraint if exists kraftstoff_lexoffice_belege_betrag_manuell_form;
alter table public.kraftstoff_lexoffice_belege drop constraint if exists kraftstoff_lexoffice_belege_aenderungen_form;
alter table public.kraftstoff_lexoffice_belege drop column if exists aenderungen;
alter table public.kraftstoff_lexoffice_belege drop column if exists betrag_manuell;
alter table public.kraftstoff_lexoffice_belege drop column if exists bezeichnung;
