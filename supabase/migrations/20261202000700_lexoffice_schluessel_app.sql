-- =============================================================================
-- 20261202000700_lexoffice_schluessel_app.sql — M9 (02.12.2026), lot « lexoffice-schluessel-app »
-- (demande de la propriétaire via M3 : saisir ELLE-MÊME la clé API Lexoffice DANS L'APP, plus dans le Dashboard).
-- SOUS INTERRUPTEUR AUS : app_config.read_from["lexoffice:schluessel_app_1202"] = "an".
--
-- UN SECRET EN ÉCRITURE SEULE, JAMAIS RELU EN CLAIR PAR UN CLIENT :
--   ① lexoffice_schluessel_setzen(p_schluessel) : la clé, rognée, 16 à 256 caractères ASCII imprimables, sans espace
--      (22023 sinon), va au Vault sous le NOUVEAU nom « lexoffice_api_schluessel » — vault.create_secret la première
--      fois, vault.update_secret ensuite. Rend { gesetzt, endet_auf (4 derniers caractères), geaendert_am }, rien d'autre.
--   ② lexoffice_schluessel_status() : { gesetzt, endet_auf, geaendert_am }, rien d'autre.
--   ③ lexoffice_schluessel_loeschen() : la valeur devient vide (la ligne du Vault RESTE) → la fonction de bord retombe en
--      mode TROCKEN (si LEXOFFICE_API_KEY de l'Edge est vide aussi).
--   ④ lexoffice_api_schluessel_lesen() : la valeur, pour la fonction de bord lexoffice-tankbeleg (kern 2026-12-02.5) —
--      service_role SEUL (révoquée de public, anon, authenticated). Clé AUS → null (la fonction reste sur l'env / trocken).
-- QUI : ①②③ la Geschäftsführung et l'Administrator — sonder.vollzugriff, jugé au SERVEUR par public.authorize (42501
--  sinon ; aucun rôle « Lexoffice » n'existe dans 005100–005150 : la Freigabe y est kraftstoff.bearbeiten OU
--  sonder.vollzugriff, la clé d'accès est un réglage de la maison → le niveau Administrator seul, pas le Kraftstoff-Manager).
--  Clé AUS → 55000 avant toute lecture. Aucun claim forgé : auth.uid() seul.
-- LA VALEUR N'EST JAMAIS : rendue en entier, écrite dans une table (hors vault.secrets, chiffrée), dans un message
--  d'erreur, un journal ou une trace. La trace (qui, quand, quelle action — jamais la valeur) est la description du secret
--  au Vault : {"quelle":"app","aktion":"gesetzt|entfernt","von":<profil>,"am":<horodatage>}.
-- Le secret « lexoffice_tankbeleg_schluessel » (la clé service_role pour pg_net, 005100) n'est NI lu NI touché ici.
-- CE QUE CE FICHIER NE TOUCHE PAS : aucun objet existant redéfini, aucun droit sur un objet existant, aucune table neuve,
--  aucune donnée ; la paie est inchangée.
-- Bancs : src/__tests__/lexoffice-schluessel-app-1202/ ; fiche docs/schalter/lexoffice-schluessel-app-1202.md
-- Inverse : supabase/rollback/20261202000700_lexoffice_schluessel_app_inverse.sql (jamais joué d'office).
-- Rejouable.
-- =============================================================================

create or replace function public.lexoffice_schluessel_app_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select value->>'lexoffice:schluessel_app_1202' from public.app_config where key='read_from'),'') = 'an'
$$;
revoke all on function public.lexoffice_schluessel_app_an() from public, anon, authenticated, service_role;

-- la porte des trois gestes de l'écran : clé, session, niveau Administrator (GF, Admin)
create or replace function public.lexoffice_schluessel_tor()
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
begin
  if not public.lexoffice_schluessel_app_an() then
    raise exception using errcode = '55000', message = 'Lexoffice-Schlüssel in der App ist nicht eingeschaltet';
  end if;
  if v_uid is null then
    raise exception using errcode = '42501', message = 'Nicht angemeldet';
  end if;
  if not public.authorize('sonder.vollzugriff') then
    raise exception using errcode = '42501', message = 'Keine Berechtigung — nur Geschäftsführung oder Administrator';
  end if;
  return v_uid;
end;
$$;
revoke all on function public.lexoffice_schluessel_tor() from public, anon, authenticated, service_role;

-- l'état, sans la valeur : gesetzt, les 4 derniers caractères, la date de la dernière action (trace du Vault)
create or replace function public.lexoffice_schluessel_zustand()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_zeile jsonb;
  v_wert  text;
  v_spur  jsonb;
  v_am    timestamptz;
begin
  select to_jsonb(s) into v_zeile from vault.decrypted_secrets s where s.name = 'lexoffice_api_schluessel';
  v_wert := coalesce(v_zeile->>'decrypted_secret', '');
  begin
    v_spur := (v_zeile->>'description')::jsonb;
    v_am := (v_spur->>'am')::timestamptz;
  exception when others then
    v_am := null;
  end;
  if v_am is null and v_zeile is not null then
    begin
      v_am := coalesce(v_zeile->>'updated_at', v_zeile->>'created_at')::timestamptz;
    exception when others then
      v_am := null;
    end;
  end if;
  return jsonb_build_object('gesetzt', v_wert <> '',
    'endet_auf', case when v_wert <> '' then right(v_wert, 4) end,
    'geaendert_am', v_am);
end;
$$;
revoke all on function public.lexoffice_schluessel_zustand() from public, anon, authenticated, service_role;

-- ① ---------------------------------------------------------------------------------
create or replace function public.lexoffice_schluessel_setzen(p_schluessel text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid  uuid := public.lexoffice_schluessel_tor();
  v_neu  text := regexp_replace(coalesce(p_schluessel, ''), '^\s+|\s+$', '', 'g');
  v_id   uuid;
  v_am   timestamptz := now();
  v_spur text;
begin
  if v_neu !~ '^[!-~]+$' or char_length(v_neu) not between 16 and 256 then   -- (Postgres : répétition {m,n} ≤ 255)
    raise exception using errcode = '22023', message = 'Ungültiger Schlüssel — 16 bis 256 Zeichen, ohne Leerzeichen';
  end if;
  v_spur := jsonb_build_object('quelle', 'app', 'aktion', 'gesetzt', 'von', v_uid, 'am', v_am)::text;
  perform pg_advisory_xact_lock(hashtext('lexoffice_api_schluessel'));
  select s.id into v_id from vault.secrets s where s.name = 'lexoffice_api_schluessel';
  if v_id is null then
    perform vault.create_secret(v_neu, 'lexoffice_api_schluessel', v_spur);
  else
    perform vault.update_secret(v_id, v_neu, null, v_spur);
  end if;
  return jsonb_build_object('gesetzt', true, 'endet_auf', right(v_neu, 4), 'geaendert_am', v_am);
end;
$$;
revoke all on function public.lexoffice_schluessel_setzen(text) from public, anon, service_role;
grant execute on function public.lexoffice_schluessel_setzen(text) to authenticated;

-- ② ---------------------------------------------------------------------------------
create or replace function public.lexoffice_schluessel_status()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.lexoffice_schluessel_tor();
  return public.lexoffice_schluessel_zustand();
end;
$$;
revoke all on function public.lexoffice_schluessel_status() from public, anon, service_role;
grant execute on function public.lexoffice_schluessel_status() to authenticated;

-- ③ ---------------------------------------------------------------------------------
create or replace function public.lexoffice_schluessel_loeschen()
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid uuid := public.lexoffice_schluessel_tor();
  v_id  uuid;
begin
  perform pg_advisory_xact_lock(hashtext('lexoffice_api_schluessel'));
  select s.id into v_id from vault.secrets s where s.name = 'lexoffice_api_schluessel';
  if v_id is not null then   -- la ligne du Vault reste : seule la valeur devient vide
    perform vault.update_secret(v_id, '', null,
      jsonb_build_object('quelle', 'app', 'aktion', 'entfernt', 'von', v_uid, 'am', now())::text);
  end if;
  return public.lexoffice_schluessel_zustand();
end;
$$;
revoke all on function public.lexoffice_schluessel_loeschen() from public, anon, service_role;
grant execute on function public.lexoffice_schluessel_loeschen() to authenticated;

-- ④ ---------------------------------------------------------------------------------
create or replace function public.lexoffice_api_schluessel_lesen()
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_wert text;
begin
  if not public.lexoffice_schluessel_app_an() then
    return null;
  end if;
  select s.decrypted_secret into v_wert from vault.decrypted_secrets s where s.name = 'lexoffice_api_schluessel';
  return nullif(v_wert, '');
end;
$$;
revoke all on function public.lexoffice_api_schluessel_lesen() from public, anon, authenticated;
grant execute on function public.lexoffice_api_schluessel_lesen() to service_role;
