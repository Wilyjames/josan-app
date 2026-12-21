-- ============================================================
--  20261201005140 — M9 (01.12) lexoffice-tankbeleg : réserves de la revue M3 (D1, D4, D5, D6). Clé serveur
--  kraftstoff:lexoffice_1201 (AUS = rien ne bouge : holen rend [], les portes 55000). Aucune migration 005100–005130 touchée.
--
--  D1 (MAJEUR, second voucher) : `post_versucht`, drapeau PERSISTANT posé par holen AVANT tout POST (la réclamation
--     précède l'appel ; mode echt, pas de voucher connu) et jamais remis à false — ni par le retrait (verworfen), ni par le
--     retour en wartet_freigabe (versuche = 0), ni par une re-Freigabe. holen le rend (`suchen`, valeur d'AVANT la
--     réclamation) : la fonction de bord cherche alors OBLIGATOIREMENT le voucher par numéro avant tout POST et adopte
--     un voucher trouvé (kern.js). L'écran ne dit jamais « wird nicht gesendet » quand un POST a pu partir.
--  D4 (reprise) : `kraftstoff_lexoffice_erneut_freigeben` — mêmes droits, même garde T12, même clé que la Freigabe.
--     · trocken → wartet : la ligne garde `trocken_am` ; holen en mode TROCKEN ne la prend JAMAIS (elle attend que
--       LEXOFFICE_API_KEY soit posée et LEXOFFICE_MODUS ≠ trocken), holen en mode echt l'envoie ;
--     · aufgegeben dont la cause se corrige (daten:name_fehlt / betrag_ungueltig / datum_ungueltig, datei:*,
--       voucher:400 / 406 / 422 — le contenu) → wartet, valeurs corrigées jointes ; D1 tient : drapeau gardé, recherche
--       forcée si un POST a été tenté. Journal `aenderungen` (feld 'erneut_freigegeben').
--  D5 : werte_setzen refuse (55000) pendant le bail du worker ; accepte aussi trocken et aufgegeben corrigeable (sans voucher).
--  D6 : verworfen redevenu geprueft → bezeichnung et betrag_manuell effacés, consignés au journal.
--  Inverse : supabase/rollback/20261201005140_kraftstoff_lexoffice_revue_inverse.sql (55000 sous la clé).
--  PAIE : aucun lien.
-- ============================================================

alter table public.kraftstoff_lexoffice_belege add column if not exists post_versucht boolean not null default false;
alter table public.kraftstoff_lexoffice_belege add column if not exists trocken_am timestamptz;
-- ce qui a déjà été réclamé en mode réel sans voucher connu a PU partir : le drapeau le dit dès maintenant
update public.kraftstoff_lexoffice_belege set post_versucht = true
 where versuche > 0 and lexoffice_voucher_id is null and status <> 'trocken';
update public.kraftstoff_lexoffice_belege set trocken_am = coalesce(trocken_am, aktualisiert_am) where status = 'trocken';

-- La cause d'un abandon se corrige-t-elle par le contenu ? (codes assainis de kern.js : étape:statut:code)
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

-- D6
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
        -- D6 : la ligne repart de zéro — Bezeichnung et Betrag modifiés s'effacent (la Freigabe repropose le nom par défaut et
        -- le NOUVEAU montant geprüft), consignés au journal (von = null : le système, à la re-Prüfung)
        bezeichnung       = case when b.status = 'verworfen' then null else b.bezeichnung end,
        betrag_manuell    = case when b.status = 'verworfen' then null else b.betrag_manuell end,
        aenderungen       = case when b.status = 'verworfen' then b.aenderungen
                              || case when b.bezeichnung is not null then jsonb_build_array(jsonb_build_object('feld', 'bezeichnung',
                                   'vorher', b.bezeichnung, 'nachher', null, 'von', null, 'am', now(), 'grund', 'neu_geprueft')) else '[]'::jsonb end
                              || case when b.betrag_manuell is not null then jsonb_build_array(jsonb_build_object('feld', 'betrag',
                                   'vorher', b.betrag_manuell, 'nachher', null, 'von', null, 'am', now(), 'grund', 'neu_geprueft')) else '[]'::jsonb end
                            else b.aenderungen end,
        aktualisiert_am   = now()
    where b.betrag_aktuell is distinct from excluded.betrag_aktuell
       or b.status = 'verworfen' or b.zurueckgezogen_am is not null
       or (b.status = 'wartet_freigabe' and (b.beleg_datum is distinct from excluded.beleg_datum
                                             or b.datei_ids is distinct from excluded.datei_ids));
end;
$$;
revoke all on function public.kraftstoff_lexoffice_eintragen(text, text, text, text, text, text[]) from public, anon, authenticated, service_role;

-- trocken_am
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

-- D1 + D4 : holen prend le mode de la fonction de bord
drop function if exists public.kraftstoff_lexoffice_holen(int);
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

-- D5 + D4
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
  if r.lease_bis is not null and r.lease_bis > now() then   -- D5 : jamais pendant le bail du worker
    raise exception using errcode = '55000', message = 'Wird gerade an Lexoffice gesendet — bitte gleich noch einmal';
  end if;
  if r.zurueckgezogen_am is not null or not (r.status in ('wartet_freigabe', 'trocken')
       or (r.status = 'fehler' and r.lexoffice_voucher_id is null)
       or (r.status = 'aufgegeben' and r.lexoffice_voucher_id is null and public.kraftstoff_lexoffice_korrigierbar(r.letzter_fehler))) then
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

-- D4 : la re-Freigabe explicite (trocken, ou aufgegeben corrigeable). Atomique avec les valeurs corrigées.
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
