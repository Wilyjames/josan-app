-- =============================================================================
-- 20261201005120_kraftstoff_lexoffice_bearbeiten.sql — M9 (01.12.2026), lot « lexoffice-tankbeleg », suite
-- (décision de la propriétaire relayée par M3) : la BEZEICHNUNG (contactName) et le BETRAG envoyés à Lexoffice sont
-- MODIFIABLES par qui libère (Kraftstoff-Manager, GF, Admin), tant que rien n'est parti.
-- SOUS LA MÊME CLÉ : read_from["kraftstoff:lexoffice_1201"] (AUS → 55000).
--
-- CE QUE POSE CE FICHIER (sur les objets NEUFS de 20261201005100 seulement ; aucun objet d'avant ce lot) :
--   ① kraftstoff_lexoffice_belege : bezeichnung (null = le nom de la personne de la Tankanfrage, lu à l'envoi),
--      betrag_manuell (null = le montant geprüft), aenderungen jsonb (journal EN AJOUT :
--      { feld, vorher, nachher, von (profil), am }).
--   ② public.kraftstoff_lexoffice_bearbeiten(beleg, teil, bezeichnung, betrag) : même garde que la Freigabe (clé AUS →
--      55000 ; kraftstoff.bearbeiten ou sonder.vollzugriff, sinon 42501). Modifiable SEULEMENT en « wartet_freigabe » ou
--      en « fehler » sans voucher créé ; sinon 55000 « nicht mehr änderbar » (une fois parti, on vérifie dans Lexoffice).
--      Validation (22023) : Bezeichnung trim, 1–80 caractères, ni \n ni \r ; Betrag > 0, 2 décimales au plus, ≤ 5000.
--      null = champ inchangé. Une valeur identique n'écrit rien (pas de ligne de journal vide).
--   ③ kraftstoff_lexoffice_freigeben(beleg, teil, bezeichnung, betrag) — ATOMIQUE : les deux valeurs facultatives
--      passent par la même validation puis la Freigabe, dans la même transaction. Remplace freigeben(text, text) de
--      005100 (jamais posée hors de ce lot).
--   ④ kraftstoff_lexoffice_holen (redéfinie, même signature) : envoie bezeichnung / betrag_manuell s'ils existent,
--      sinon les valeurs par défaut.
-- CES VALEURS NE NOURRISSENT QUE LE PAYLOAD LEXOFFICE : rien n'écrit state:fuelreq, belegBetrag, un Konto, un
--  Lohnabzug ou le miroir — banc « état identique » (toutes les tables hors kraftstoff_lexoffice_belege).
-- La Bezeichnung modifiée (un nom, en général) est stockée sur la ligne de suivi, lisible par qui lit cette table
--  (Kraftstoff-Manager, GF, Admin, Lohnbuchhaltung) ; jamais dans une erreur ni un journal de la fonction de bord.
-- Bancs : src/__tests__/lexoffice-tankbeleg-1201/ ; fiche docs/schalter/lexoffice-tankbeleg-1201.md
-- Inverse : supabase/rollback/20261201005120_kraftstoff_lexoffice_bearbeiten_inverse.sql (jamais joué d'office).
-- Rejouable.
-- =============================================================================

-- ① ---------------------------------------------------------------------------------
alter table public.kraftstoff_lexoffice_belege add column if not exists bezeichnung text;
alter table public.kraftstoff_lexoffice_belege add column if not exists betrag_manuell numeric(12,2);
alter table public.kraftstoff_lexoffice_belege add column if not exists aenderungen jsonb not null default '[]'::jsonb;
do $$ begin
  alter table public.kraftstoff_lexoffice_belege add constraint kraftstoff_lexoffice_belege_bezeichnung_form
    check (bezeichnung is null or (bezeichnung = btrim(bezeichnung) and char_length(bezeichnung) between 1 and 80
                                   and bezeichnung !~ '[\r\n]'));
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.kraftstoff_lexoffice_belege add constraint kraftstoff_lexoffice_belege_betrag_manuell_form
    check (betrag_manuell is null or (betrag_manuell > 0 and betrag_manuell <= 5000));
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.kraftstoff_lexoffice_belege add constraint kraftstoff_lexoffice_belege_aenderungen_form
    check (jsonb_typeof(aenderungen) = 'array');
exception when duplicate_object then null; end $$;

-- ② ---------------------------------------------------------------------------------
-- Le cœur commun (sans garde de droit : appelé par les deux portes après leur garde). Rend la ligne verrouillée.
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

-- La garde commune des deux portes : clé (55000), compte (42501), droit (42501), unité (22023). Rend l'id de la ligne.
create or replace function public.kraftstoff_lexoffice_tor(p_beleg_id text, p_teil_id text)
returns bigint
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_id bigint;
begin
  if not public.kraftstoff_lexoffice_an() then
    raise exception using errcode = '55000', message = 'Lexoffice-Versand ist nicht eingeschaltet';
  end if;
  if auth.uid() is null then
    raise exception using errcode = '42501', message = 'Nicht angemeldet';
  end if;
  if not (public.authorize('kraftstoff.bearbeiten') or public.authorize('sonder.vollzugriff')) then
    raise exception using errcode = '42501', message = 'Keine Berechtigung — nur der Kraftstoff-Manager (oder die Leitung) gibt an Lexoffice frei';
  end if;
  select b.id into v_id from public.kraftstoff_lexoffice_belege b
   where b.beleg_id = p_beleg_id and coalesce(b.teil_id, '') = coalesce(p_teil_id, '');
  if v_id is null then
    raise exception using errcode = '22023', message = 'Kein Lexoffice-Eintrag zu diesem Tankbeleg';
  end if;
  return v_id;
end;
$$;
revoke all on function public.kraftstoff_lexoffice_tor(text, text) from public, anon, authenticated, service_role;

create or replace function public.kraftstoff_lexoffice_bearbeiten(p_beleg_id text, p_teil_id text default null,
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
  perform public.kraftstoff_lexoffice_werte_setzen(v_id, p_bezeichnung, p_betrag, auth.uid());
  select * into r from public.kraftstoff_lexoffice_belege b where b.id = v_id;
  return jsonb_build_object('beleg_id', r.beleg_id, 'teil_id', r.teil_id, 'status', r.status,
    'bezeichnung', r.bezeichnung, 'betrag_manuell', r.betrag_manuell);
end;
$$;
revoke all on function public.kraftstoff_lexoffice_bearbeiten(text, text, text, numeric) from public, anon, service_role;
grant execute on function public.kraftstoff_lexoffice_bearbeiten(text, text, text, numeric) to authenticated;

-- ③ ---------------------------------------------------------------------------------
drop function if exists public.kraftstoff_lexoffice_freigeben(text, text);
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

-- ④ ---------------------------------------------------------------------------------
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

