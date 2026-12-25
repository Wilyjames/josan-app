-- =============================================================================
-- 20261224022900 · PHOTO ET DOCUMENT DANS LE FIL D'UN SEUL MITARBEITER ET DANS LE SAKRA-KANAL (25.12.2026, ordre relayé par COORD)
-- =============================================================================
-- CONSTAT : depuis le 25.12. une photo part dans « Ganzes Team », « Alle Mitarbeiter » et les groupes (20261111410000). Les deux autres fils
--  (Dispo ↔ un Mitarbeiter : state:msgs ; Sakra-Kanal : state:sakrakanal) n'ont pas de porte : leurs messages vivent dans app_state.
-- CE QUE ÇA POSE :
--  · la MÊME table team_gruppen_anhaenge accepte deux sortes de fils de plus : 'sakra' et 'ma:<id de la fiche>' ;
--  · team_faden_anhang_ablegen(ort, id, datei) → { id, name, mime, groesse } : la pièce d'abord, puis le message l'envoie avec lui
--    (msgs : `anhang` ; Sakra : `dateien`). Une pièce sans message ne se lit pas : jamais visible toute seule ;
--  · team_faden_anhang_lesen(ort, id) → les octets, pour qui LIT le message qui la porte. Aucun droit neuf : la part que la personne reçoit
--    du magasin (app_state_eigen_lesen pour un Mitarbeiter, app_state_lesbar pour le bureau) décide seule. Retiré, supprimé, étranger, absent :
--    la même réponse (42501).
--  Les trois fonctions des groupes ne changent pas. Bornes, types, en-tête et compte par jour : les mêmes (team_anhang_grenze, _kopf_passt).
-- DROITS : authenticated seulement ; jamais anon ; compte inactif ou Testkonto Mitarbeiter refusés ; la table reste fermée.
-- INVERSE : supabase/rollback/20261224022900_faden_anhang_1225_inverse.sql. Rejouable.
-- BANC : src/__tests__/team-anhang-1225/faden-anhang-pglite.test.js
-- =============================================================================

alter table public.team_gruppen_anhaenge drop constraint if exists team_gruppen_anhaenge_ort_check;
alter table public.team_gruppen_anhaenge add constraint team_gruppen_anhaenge_ort_check
  check (ort ~ '^(dispo|alle|sakra|gruppe:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|ma:[A-Za-z0-9_.:-]{1,80})$');

-- Le magasin d'un fil, comme CETTE personne le reçoit ; null : elle ne le lit pas. 22023 : fil inconnu. (intern)
create or replace function public.team_faden_anhang_magasin(p_ort text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich   uuid := auth.uid();
  v_key text;
  v_ma  text;
  v_txt text;
begin
  if p_ort = 'sakra' then v_key := 'state:sakrakanal';
  elsif p_ort ~ '^ma:[A-Za-z0-9_.:-]{1,80}$' then v_key := 'state:msgs';
  else raise exception 'Ort unbekannt' using errcode = '22023'; end if;
  if ich is null or not exists (select 1 from public.profiles p where p.id = ich and coalesce(p.aktiv, false)) then return null; end if;
  if public.app_state_ma_sitzung() then
    if not public.team_ma_konto(ich) then return null; end if;
    if p_ort <> 'sakra' then
      select a.ma_id into v_ma from public.app_state_ma_akte() a;
      if v_ma is null or p_ort <> 'ma:' || v_ma then return null; end if;
    end if;
    v_txt := public.app_state_eigen_lesen(v_key) ->> 'value';
  elsif public.app_state_lesbar(v_key) then
    select a.value into v_txt from public.app_state a where a.key = v_key;
  else return null; end if;
  return coalesce(v_txt::jsonb, 'null'::jsonb);   -- le fil est à elle, le magasin est encore vide
end $$;
revoke all on function public.team_faden_anhang_magasin(text) from public, anon, authenticated;
grant execute on function public.team_faden_anhang_magasin(text) to service_role;

create or replace function public.team_faden_anhang_ablegen(p_ort text, p_id text, p_datei jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich    uuid := auth.uid();
  alt    public.team_gruppen_anhaenge;
  v_name text;
  v_mime text;
  v_max  integer;
  roh    bytea;
begin
  if public.team_faden_anhang_magasin(p_ort) is null
     or not (public.app_state_ma_sitzung()
             or public.app_state_schreibbar(case when p_ort = 'sakra' then 'state:sakrakanal' else 'state:msgs' end)) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if p_id is null or p_id !~ '^[A-Za-z0-9_-]{16,80}$' then
    raise exception 'Anhang-Id ungültig' using errcode = '22023';
  end if;
  -- rejeu du même envoi : rendu tel quel, avant tout décodage.
  select * into alt from public.team_gruppen_anhaenge a where a.ort = p_ort and a.nachricht = p_id;
  if found then
    if alt.von is distinct from ich then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
    return jsonb_build_object('id', p_id, 'name', alt.name, 'mime', alt.mime, 'groesse', alt.groesse);
  end if;
  if p_datei is null or jsonb_typeof(p_datei) <> 'object'
     or jsonb_typeof(p_datei -> 'name') is distinct from 'string'
     or jsonb_typeof(p_datei -> 'mime') is distinct from 'string'
     or jsonb_typeof(p_datei -> 'daten') is distinct from 'string' then
    raise exception 'Anhang fehlt' using errcode = '22023';
  end if;
  v_name := btrim(regexp_replace(p_datei ->> 'name', '\s+', ' ', 'g'));
  if char_length(v_name) not between 1 and 200 or v_name ~ '[/\\[:cntrl:]]' then
    raise exception 'Dateiname ungültig' using errcode = '22023';
  end if;
  v_mime := lower(btrim(p_datei ->> 'mime'));
  v_max  := public.team_anhang_grenze(v_mime);
  if v_max is null then raise exception 'Dateityp nicht erlaubt' using errcode = '22023'; end if;
  if char_length(p_datei ->> 'daten') > (v_max::bigint * 4 / 3) + 1024 then
    raise exception 'Datei zu groß' using errcode = '22023';
  end if;
  begin
    roh := decode(p_datei ->> 'daten', 'base64');
  exception when others then
    raise exception 'Datei unlesbar' using errcode = '22023';
  end;
  if octet_length(roh) < 1 or octet_length(roh) > v_max then raise exception 'Datei zu groß' using errcode = '22023'; end if;
  if not public.team_anhang_kopf_passt(v_mime, roh) then raise exception 'Dateityp passt nicht' using errcode = '22023'; end if;
  if (select count(*) from public.team_gruppen_anhaenge a where a.von = ich and a.am > now() - interval '24 hours') >= 40
     or (select coalesce(sum(a.groesse), 0) from public.team_gruppen_anhaenge a
          where a.von = ich and a.am > now() - interval '24 hours') + octet_length(roh) > 60000000 then
    raise exception 'Zu viele Anhänge heute' using errcode = '54000';
  end if;
  insert into public.team_gruppen_anhaenge (ort, nachricht, von, name, mime, groesse, daten)
  values (p_ort, p_id, ich, v_name, v_mime, octet_length(roh), roh);
  return jsonb_build_object('id', p_id, 'name', v_name, 'mime', v_mime, 'groesse', octet_length(roh));
end $$;
revoke all on function public.team_faden_anhang_ablegen(text, text, jsonb) from public, anon;
grant execute on function public.team_faden_anhang_ablegen(text, text, jsonb) to authenticated, service_role;

create or replace function public.team_faden_anhang_lesen(p_ort text, p_id text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_mag jsonb := public.team_faden_anhang_magasin(p_ort);
  v_da  boolean := false;
  a     public.team_gruppen_anhaenge;
begin
  if p_ort = 'sakra' then
    v_da := exists (select 1 from jsonb_array_elements(case when jsonb_typeof(v_mag -> 'messages') = 'array' then v_mag -> 'messages' else '[]'::jsonb end) m
                     where coalesce(jsonb_typeof(m -> 'zurueckgenommen'), 'null') = 'null' and jsonb_typeof(m -> 'dateien') = 'array'
                       and exists (select 1 from jsonb_array_elements(m -> 'dateien') d where d ->> 'id' = p_id));
  else
    v_da := exists (select 1 from jsonb_array_elements(case when jsonb_typeof(v_mag) = 'array' then v_mag else '[]'::jsonb end) m
                     where m -> 'anhang' ->> 'id' = p_id and 'ma:' || (m ->> 'maId') = p_ort);
  end if;
  if v_da then select * into a from public.team_gruppen_anhaenge x where x.ort = p_ort and x.nachricht = p_id; end if;
  if a.ort is null then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  return jsonb_build_object('name', a.name, 'mime', a.mime, 'groesse', a.groesse, 'daten', translate(encode(a.daten, 'base64'), E'\n', ''));
end $$;
revoke all on function public.team_faden_anhang_lesen(text, text) from public, anon;
grant execute on function public.team_faden_anhang_lesen(text, text) to authenticated, service_role;

comment on table public.team_gruppen_anhaenge is
  'M1.t-serveur, 11.11.2026 : la pièce jointe d''un message de groupe Team (dispo | alle | gruppe:<uuid>), une par message. '
  '25.12.2026 (20261224022900) : aussi le fil d''un Mitarbeiter (ma:<id>) et le Sakra-Kanal (sakra), par team_faden_anhang_ablegen / _lesen. '
  'RLS sans policy : seules les fonctions security definer y touchent ; lecture réservée à qui lit le message. Rien ne s''efface.';
