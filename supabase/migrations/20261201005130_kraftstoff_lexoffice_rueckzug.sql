-- ============================================================
--  20261201005130 — M9 (01.12) lexoffice-tankbeleg : une acceptation RETIRÉE ne part pas (hotfix mehrere-belege,
--  revue M3 : un Teil décidé se redécide — geprueft → abgelehnt → geprueft, betragGeprueft corrigé, `entscheidungen[]` ;
--  « ersetzen stellvertretend » archive les Teile dans `ersetzteTeile` et laisse UN Teil neuf ; « Beleg ablehnen »
--  range les Teile dans `ablehnungen[*].teile`). Clé serveur kraftstoff:lexoffice_1201 (AUS = le déclencheur n'agit pas).
--
--  RÈGLES (unité = un Beleg sans Teile, ou un Teil) :
--   · une unité qui CESSE d'être geprueft (Teil abgelehnt / rouvert / retiré de teile[] par ersetzen ou Beleg ablehnen ;
--     Beleg sans Teile qui quitte « geprueft ») : sa ligne est marquée `zurueckgezogen_am` ; si rien n'est parti
--     (wartet_freigabe, ou wartet / fehler sans voucher et sans bail en cours) elle devient « verworfen » : ni Freigabe
--     (55000), ni réclamation, ni envoi. Si un voucher existe déjà : le statut reste, l'écran dit « Nicht mehr
--     angenommen — in Lexoffice prüfen » (rien n'est annulé chez Lexware : aucune règle d'annulation n'est codée) ;
--   · une unité REDEVENUE geprueft : la MÊME ligne (ON CONFLICT, jamais un second voucher). « verworfen » → de nouveau
--     « wartet_freigabe » (nouvelle Freigabe humaine, valeurs actuelles) ; déjà envoyée → seul betrag_aktuell bouge
--     (« Betrag geändert — in Lexoffice prüfen ») ;
--   · un montant geprüft CORRIGÉ sans changer de statut (geprueft → geprueft) : betrag_aktuell suit (et, tant que pas
--     freigegeben, le montant à envoyer). Jamais d'insertion par ce chemin (rien d'avant l'allumage n'entre) ;
--   · un Teil de remplacement (ersetzen) a un id NEUF : geprüft, il est une unité neuve (son voucher, TB-sha(id)).
--  Le bail : une ligne en cours d'envoi (lease_bis futur) n'est jamais basculée sous les pieds du worker ; ergebnis la
--  ferme en « verworfen » si l'envoi échoue sans voucher, holen ne la reprend plus (sauf pour finir les pièces d'un
--  voucher déjà posé), et un bail expiré la ferme.
--  Inverse : supabase/rollback/20261201005130_kraftstoff_lexoffice_rueckzug_inverse.sql (55000 sous la clé).
--  PAIE : aucun lien. Aucun droit client nouveau.
-- ============================================================

-- ① statut « verworfen » et la marque du retrait ------------------------------------------------
alter table public.kraftstoff_lexoffice_belege drop constraint if exists kraftstoff_lexoffice_belege_status_check;
alter table public.kraftstoff_lexoffice_belege add constraint kraftstoff_lexoffice_belege_status_check
  check (status in ('wartet_freigabe', 'wartet', 'gesendet', 'fehler', 'trocken', 'aufgegeben', 'verworfen'));
alter table public.kraftstoff_lexoffice_belege add column if not exists zurueckgezogen_am timestamptz;

-- ② le retrait d'une unité ----------------------------------------------------------------------
create or replace function public.kraftstoff_lexoffice_zurueckziehen(p_beleg text, p_teil text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.kraftstoff_lexoffice_belege b
     set zurueckgezogen_am = coalesce(b.zurueckgezogen_am, now()),
         status = case when b.status = 'wartet_freigabe'
                         or (b.status in ('wartet', 'fehler') and b.lexoffice_voucher_id is null
                             and (b.lease_bis is null or b.lease_bis <= now()))
                       then 'verworfen' else b.status end,
         lease_bis = case when b.status in ('wartet', 'fehler') and b.lexoffice_voucher_id is null
                               and (b.lease_bis is null or b.lease_bis <= now()) then null else b.lease_bis end,
         aktualisiert_am = now()
   where b.beleg_id = p_beleg and coalesce(b.teil_id, '') = coalesce(p_teil, '')
     and b.zurueckgezogen_am is null;
end;
$$;
revoke all on function public.kraftstoff_lexoffice_zurueckziehen(text, text) from public, anon, authenticated, service_role;

-- ③ un montant geprüft corrigé (sans changer de statut) : la ligne EXISTANTE suit, jamais d'insertion ----------
create or replace function public.kraftstoff_lexoffice_betrag_folgen(p_beleg text, p_teil text, p_betrag_roh text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_betrag numeric;
begin
  begin
    v_betrag := round(p_betrag_roh::numeric, 2);
  exception when others then v_betrag := null; end;
  update public.kraftstoff_lexoffice_belege b
     set betrag_aktuell  = v_betrag,
         betrag_gesendet = case when b.status = 'wartet_freigabe' then v_betrag else b.betrag_gesendet end,
         aktualisiert_am = now()
   where b.beleg_id = p_beleg and coalesce(b.teil_id, '') = coalesce(p_teil, '')
     and b.betrag_aktuell is distinct from v_betrag;
end;
$$;
revoke all on function public.kraftstoff_lexoffice_betrag_folgen(text, text, text) from public, anon, authenticated, service_role;

-- ④ eintragen : une ligne « verworfen » qui redevient geprueft repart en wartet_freigabe (valeurs actuelles, nouvelle
--    Freigabe) ; une ligne déjà envoyée ne note que le montant ; la marque du retrait s'efface. Jamais une 2e ligne.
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

-- ⑤ le déclencheur : entrée en geprueft (comme avant), montant corrigé, et SORTIE de geprueft (retrait) ------------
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
    -- Teile d'avant qui ne sont plus geprueft (abgelehnt, rouverts, ou sortis de teile[] : ersetzteTeile, ablehnungen)
    if jsonb_array_length(v_alt) > 0 then
      for t in select o from jsonb_array_elements(v_alt) o
                where jsonb_typeof(o) = 'object' and coalesce(o ->> 'id', '') <> '' and o ->> 'status' = 'geprueft'
                  and not exists (select 1 from jsonb_array_elements(v_neu) x
                                   where jsonb_typeof(x) = 'object' and x ->> 'id' = o ->> 'id' and x ->> 'status' = 'geprueft')
      loop
        perform public.kraftstoff_lexoffice_zurueckziehen(new.eintrag_id, t ->> 'id');
      end loop;
    end if;
    if jsonb_array_length(v_neu) > 0 then
      -- entrée en geprueft (id neuf compris : un Teil de remplacement)
      for t in select x from jsonb_array_elements(v_neu) x
                where jsonb_typeof(x) = 'object' and coalesce(x ->> 'id', '') <> '' and x ->> 'status' = 'geprueft'
                  and not exists (select 1 from jsonb_array_elements(v_alt) o
                                   where jsonb_typeof(o) = 'object' and o ->> 'id' = x ->> 'id' and o ->> 'status' = 'geprueft')
      loop
        perform public.kraftstoff_lexoffice_eintragen(new.eintrag_id, t ->> 'id', t ->> 'betragGeprueft', t ->> 'geprueftAm',
          t -> 'ocrTickets' -> 0 ->> 'datum', public.kraftstoff_lexoffice_dateien(t));
      end loop;
      -- geprueft → geprueft, montant corrigé
      for t in select x from jsonb_array_elements(v_neu) x
                where jsonb_typeof(x) = 'object' and coalesce(x ->> 'id', '') <> '' and x ->> 'status' = 'geprueft'
                  and exists (select 1 from jsonb_array_elements(v_alt) o
                               where jsonb_typeof(o) = 'object' and o ->> 'id' = x ->> 'id' and o ->> 'status' = 'geprueft'
                                 and (o ->> 'betragGeprueft') is distinct from (x ->> 'betragGeprueft'))
      loop
        perform public.kraftstoff_lexoffice_betrag_folgen(new.eintrag_id, t ->> 'id', t ->> 'betragGeprueft');
      end loop;
    elsif new.status = 'geprueft' and old.status is distinct from 'geprueft' then
      perform public.kraftstoff_lexoffice_eintragen(new.eintrag_id, null, d ->> 'belegBetrag', d ->> 'geprueftAm',
        d -> 'ocrTickets' -> 0 ->> 'datum', public.kraftstoff_lexoffice_dateien(d));
    elsif old.status = 'geprueft' and new.status is distinct from 'geprueft' then
      perform public.kraftstoff_lexoffice_zurueckziehen(new.eintrag_id, null);
    elsif new.status = 'geprueft' and (d ->> 'belegBetrag') is distinct from (old.daten ->> 'belegBetrag') then
      perform public.kraftstoff_lexoffice_betrag_folgen(new.eintrag_id, null, d ->> 'belegBetrag');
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
             or (old.status = 'geprueft' and new.status is distinct from 'geprueft')
             or (new.status = 'geprueft' and (new.daten ->> 'belegBetrag') is distinct from (old.daten ->> 'belegBetrag'))
             or (new.daten -> 'teile') is distinct from (old.daten -> 'teile')))
  execute function public.kraftstoff_lexoffice_einreihen();

-- ⑥ la Freigabe refuse une unité retirée (55000) ; le reste comme 20261201005120 -----------------------------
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

-- ⑦ holen : une unité retirée n'est plus réclamée (sauf pour finir les pièces d'un voucher déjà posé) ; un bail
--    expiré sur une unité retirée sans voucher la ferme en « verworfen ». Le reste comme 20261201005120.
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

-- ⑧ ergebnis : une unité retirée pendant l'envoi, qui échoue SANS voucher, se ferme en « verworfen » (jamais de
--    nouvel essai) ; réussie, elle reste « gesendet » avec sa marque (l'écran demande de vérifier dans Lexoffice).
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
