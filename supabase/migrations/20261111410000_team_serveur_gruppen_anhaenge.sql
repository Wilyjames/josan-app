-- =============================================================================
--  11.11.2026 · M1.t-serveur · Team, point 1 (RAPPORT-claude-komm-12-b §4) —
--  PIÈCES JOINTES DANS LES GROUPES : photo, document, vidéo courte dans un groupe
--  Team, dans « Ganzes Team » et dans « Alle Mitarbeiter ».
--  Numéro 20261111410000 (plage M1.t-serveur 410000–410999, AGENTS-1111 §2).
-- =============================================================================
--  CONSTAT. L'écran dit « Anhänge in Gruppen kommen bald » (GRUPPE_ANHANG_SERVER =
--  false, dispoteam/kommServer.js:261) parce que le serveur ne sait pas porter une
--  pièce dans un groupe :
--   · team_gruppe_senden / team_alle_senden n'acceptent que du texte ;
--   · dispo_gruppe_senden (240500) n'accepte qu'un PDF déjà déposé sous
--     app_state « file:<id> » — or un Mitarbeiter ne LIT un file: que s'il figure
--     dans la liste blanche de app_state_ma_lese_datei (ses LN, ses Anträge, sa
--     paie…) : un membre Mitarbeiter d'un groupe n'aurait jamais pu ouvrir la pièce.
--
--  LE CHOIX (par analogie avec 20261108220200, la Sprachnachricht du chat MA) :
--  la pièce d'un message de groupe vit DANS SA PROPRE TABLE, et sa porte est CELLE
--  DU FIL — aucun juge de app_state n'est touché, aucun droit sur file:* n'est
--  élargi, la paie et les pièces médicales restent derrière leurs juges.
--
--  CE QUE ÇA POSE (additif ; AUCUNE fonction existante n'est modifiée, un client en
--  cache — PWA — continue d'envoyer et de lire exactement comme avant) :
--   ① table public.team_gruppen_anhaenge — UNE pièce par message, clé (ort, nachricht).
--      ort = 'dispo' (Ganzes Team) | 'alle' (Alle Mitarbeiter) | 'gruppe:<uuid>'.
--   ② team_anhang_senden(p_ort, p_id, p_inhalt, p_datei) → jsonb { id, neu, anhang }
--      UN appel = le message ET sa pièce, dans UNE transaction : jamais un message
--      sans sa pièce, jamais une pièce sans message. Le message passe par les
--      fonctions d'envoi d'AVANT (dispo_gruppe_senden, team_alle_zitat_senden,
--      team_gruppe_zitat_senden, team_gruppe_dringend_senden) : mêmes portes, mêmes
--      refus, mêmes cloches. p_datei = { name, mime, daten } (daten en base64).
--      Texte vide → le nom de la pièce sert de texte (un client d'avant lit au moins
--      « foto.jpg » au lieu de rien).
--   ③ team_anhaenge_lesen(p_ort, p_seit) → { <id du message> : { name, mime, groesse } }
--      les pièces du fil en UNE lecture (pas de N+1), sans les octets.
--   ④ team_anhang_lesen(p_ort, p_nachricht) → { name, mime, groesse, daten } : les
--      octets d'UNE pièce, à la demande.
--
--  BORNES (serveur ; le client ne forge ni le type ni la taille) :
--   · types : image/jpeg, image/png, image/webp, image/gif, application/pdf,
--     docx, xlsx, video/mp4, video/quicktime, video/webm — l'en-tête des octets doit
--     correspondre au type annoncé (team_anhang_kopf_passt) ;
--   · 2 600 000 octets par image ou document (la borne de prepFile, 3 400 000
--     caractères de data-URL, en octets) ; 6 000 000 octets par vidéo (8 Mo de JSON
--     en base64 : la borne d'un objet du bucket kv-dateien, 20261027030000) ;
--   · 40 pièces et 60 000 000 octets par personne et par 24 h (54000 au-delà) ;
--   · nom : 1 à 200 caractères, sans / ni \ ni caractère de contrôle.
--
--  DROITS :
--   · table : RLS active, AUCUNE policy, tout révoqué (public, anon, authenticated) ;
--     seules les trois RPC security definer y touchent ;
--   · ENVOI : la porte du fil, vérifiée ICI puis de nouveau par la fonction d'envoi —
--       dispo  : dispo_gruppe_mitglied(auth.uid()) ;
--       alle   : team_alle_mitglied(auth.uid()) ;
--       gruppe : team_gruppe_ich() (compte Team actif) et membre non sorti ;
--   · LECTURE (③ ④) : la même porte ; un message retiré n'a plus de pièce lisible
--     (les octets restent en base : rien ne s'efface). ④ répond 42501 pour absent,
--     retiré, autre fil ou non-membre : aucun oracle d'existence ;
--   · jamais anon ; un Testkonto et un compte inactif sont refusés par les portes.
--
--  COLLISIONS :
--   · double envoi / hors ligne rejoué (même ort, même id, même auteur) → { neu: false },
--     rien n'est réécrit, aucune seconde cloche ;
--   · même id par un AUTRE auteur → 42501 (comme les fonctions d'envoi) ;
--   · un message déjà parti SANS pièce sous cet id → 22023 (on n'accroche pas une
--     pièce après coup à un message que d'autres ont déjà lu) ;
--   · deux envois simultanés du même id : la clé primaire du message tranche, le
--     second voit le premier (on conflict / unique_violation → rejeu).
--
--  INTERRUPTEUR : aucun côté serveur — rien n'est réduit, la capacité est neuve et
--  personne ne l'appelle tant que l'écran garde GRUPPE_ANHANG_SERVER = false
--  (M1.t-dispoteam, M1.t-mateam le lèvent APRÈS la pose).
--
--  Rejouable (if not exists / create or replace / on conflict).
--  ROLLBACK (aucune donnée d'avant n'est touchée) :
--   drop function if exists public.team_anhang_lesen(text, text);
--   drop function if exists public.team_anhaenge_lesen(text, timestamptz);
--   drop function if exists public.team_anhang_senden(text, text, jsonb, jsonb);
--   drop function if exists public.team_anhang_ort_tor(text);
--   drop function if exists public.team_anhang_grenze(text);
--   drop function if exists public.team_anhang_kopf_passt(text, bytea);
--   -- la table reste (ses lignes sont des pièces envoyées) ; l'écran sans les RPC
--   -- revient seul à « kommen bald ».
--  Banc : src/__tests__/team-serveur-1111/team-serveur-anhang-pglite.test.js
--         (rouge sans cette migration : TS_ROT=1).
--  NON APPLIQUÉE : ni en staging ni en prod. À la pose par A.mig.
-- =============================================================================

create table if not exists public.team_gruppen_anhaenge (
  ort        text not null check (ort ~ '^(dispo|alle|gruppe:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$'),
  nachricht  text not null check (char_length(nachricht) between 1 and 80),
  von        uuid not null references public.profiles (id),
  name       text not null check (char_length(name) between 1 and 200),
  mime       text not null check (mime in ('image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf',
                 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                 'video/mp4', 'video/quicktime', 'video/webm')),
  groesse    integer not null check (groesse between 1 and 6000000),
  daten      bytea not null check (octet_length(daten) = groesse),
  am         timestamptz not null default now(),
  primary key (ort, nachricht)
);
-- le quota par personne et par 24 h (von, am) ; la lecture d'un fil passe par la clé primaire (ort, …).
create index if not exists team_gruppen_anhaenge_von on public.team_gruppen_anhaenge (von, am);
-- la lecture « depuis » d'un fil (③, p_seit).
create index if not exists team_gruppen_anhaenge_ort_am on public.team_gruppen_anhaenge (ort, am);

alter table public.team_gruppen_anhaenge enable row level security;
revoke all on public.team_gruppen_anhaenge from public, anon, authenticated;
comment on table public.team_gruppen_anhaenge is
  'M1.t-serveur, 11.11.2026 : la pièce jointe d''un message de groupe Team (dispo | alle | gruppe:<uuid>), une par message. '
  'RLS sans policy : seules team_anhang_senden / team_anhaenge_lesen / team_anhang_lesen (security definer) y touchent ; '
  'lecture réservée aux membres du fil, message non retiré. Rien ne s''efface.';

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('team_gruppen_anhaenge', 'betrieb',
   'M1.t-serveur (11.11.2026) : la pièce jointe (photo, document, vidéo courte) d un message de groupe Team. Saisie du quotidien, '
   'comme les messages ; un message retiré rend sa pièce illisible, les octets restent.',
   null, 1)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

-- ------------------------------------------------------------
-- L'en-tête des octets correspond au type annoncé (intern).
-- ------------------------------------------------------------
create or replace function public.team_anhang_kopf_passt(p_mime text, p_daten bytea)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select case
    when p_daten is null or octet_length(p_daten) < 12 then false
    when p_mime = 'image/jpeg'      then substring(p_daten from 1 for 3) = '\xffd8ff'::bytea
    when p_mime = 'image/png'       then substring(p_daten from 1 for 8) = '\x89504e470d0a1a0a'::bytea
    when p_mime = 'image/gif'       then substring(p_daten from 1 for 4) = '\x47494638'::bytea            -- « GIF8 »
    when p_mime = 'image/webp'      then substring(p_daten from 1 for 4) = '\x52494646'::bytea            -- « RIFF »
                                     and substring(p_daten from 9 for 4) = '\x57454250'::bytea            -- « WEBP »
    when p_mime = 'application/pdf' then substring(p_daten from 1 for 5) = '\x255044462d'::bytea          -- « %PDF- »
    when p_mime like 'application/vnd.openxmlformats-officedocument.%'
                                    then substring(p_daten from 1 for 4) = '\x504b0304'::bytea            -- zip « PK.. »
    when p_mime in ('video/mp4', 'video/quicktime')
                                    then substring(p_daten from 5 for 4) = '\x66747970'::bytea            -- « ftyp »
    when p_mime = 'video/webm'      then substring(p_daten from 1 for 4) = '\x1a45dfa3'::bytea            -- EBML
    else false end;
$$;
revoke all on function public.team_anhang_kopf_passt(text, bytea) from public, anon, authenticated;
grant execute on function public.team_anhang_kopf_passt(text, bytea) to service_role;

-- ------------------------------------------------------------
-- La borne en octets d'un type (null = type refusé) (intern).
-- ------------------------------------------------------------
create or replace function public.team_anhang_grenze(p_mime text)
returns integer
language sql
immutable
set search_path = ''
as $$
  select case
    when p_mime in ('video/mp4', 'video/quicktime', 'video/webm') then 6000000
    when p_mime in ('image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf',
                    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') then 2600000
    else null end;
$$;
revoke all on function public.team_anhang_grenze(text) from public, anon, authenticated;
grant execute on function public.team_anhang_grenze(text) to service_role;

-- ------------------------------------------------------------
-- La porte d'un fil pour l'appelant : true = membre ; false = pas membre ;
-- 22023 pour un ort mal formé (intern).
-- ------------------------------------------------------------
create or replace function public.team_anhang_ort_tor(p_ort text)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
begin
  if ich is null then return false; end if;
  if p_ort = 'dispo' then return public.dispo_gruppe_mitglied(ich); end if;
  if p_ort = 'alle'  then return public.team_alle_mitglied(ich); end if;
  if p_ort ~ '^gruppe:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    return public.team_gruppe_konto(ich) and public.team_gruppe_mitglied(substr(p_ort, 8)::uuid, ich);
  end if;
  raise exception 'Ort unbekannt' using errcode = '22023';
end $$;
revoke all on function public.team_anhang_ort_tor(text) from public, anon, authenticated;
grant execute on function public.team_anhang_ort_tor(text) to service_role;

-- ------------------------------------------------------------
-- ② ENVOI : le message et sa pièce, en une transaction.
-- ------------------------------------------------------------
create or replace function public.team_anhang_senden(p_ort text, p_id text, p_inhalt jsonb, p_datei jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich     uuid := auth.uid();
  v_name  text;
  v_mime  text;
  v_b64   text;
  roh     bytea;
  v_max   integer;
  alt     public.team_gruppen_anhaenge;
  v_inh   jsonb;
  v_text  text;
  v_zitat text;
  v_g     uuid;
  v_vor   boolean;
  v_neu   boolean;
  r       jsonb;
begin
  if not public.team_anhang_ort_tor(p_ort) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if p_id is null or p_id !~ '^[A-Za-z0-9_-]{6,80}$' then
    raise exception 'Nachricht-Id ungültig' using errcode = '22023';
  end if;
  if p_inhalt is not null and jsonb_typeof(p_inhalt) <> 'object' then
    raise exception 'Inhalt ungültig' using errcode = '22023';
  end if;
  if p_datei is null or jsonb_typeof(p_datei) <> 'object'
     or jsonb_typeof(p_datei -> 'name') is distinct from 'string'
     or jsonb_typeof(p_datei -> 'mime') is distinct from 'string'
     or jsonb_typeof(p_datei -> 'daten') is distinct from 'string' then
    raise exception 'Anhang fehlt' using errcode = '22023';
  end if;

  -- rejeu du même envoi (double clic, hors ligne rejoué) : rendu tel quel, avant tout décodage.
  select * into alt from public.team_gruppen_anhaenge a where a.ort = p_ort and a.nachricht = p_id;
  if found then
    if alt.von = ich then
      return jsonb_build_object('id', p_id, 'neu', false,
        'anhang', jsonb_build_object('name', alt.name, 'mime', alt.mime, 'groesse', alt.groesse));
    end if;
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;

  -- la pièce : nom, type, octets, en-tête.
  v_name := btrim(regexp_replace(p_datei ->> 'name', '\s+', ' ', 'g'));
  if char_length(v_name) not between 1 and 200 or v_name ~ '[/\\[:cntrl:]]' then
    raise exception 'Dateiname ungültig' using errcode = '22023';
  end if;
  v_mime := lower(btrim(p_datei ->> 'mime'));
  v_max  := public.team_anhang_grenze(v_mime);
  if v_max is null then
    raise exception 'Dateityp nicht erlaubt' using errcode = '22023';
  end if;
  v_b64 := p_datei ->> 'daten';
  if char_length(v_b64) > (v_max::bigint * 4 / 3) + 1024 then
    raise exception 'Datei zu groß' using errcode = '22023';
  end if;
  begin
    roh := decode(v_b64, 'base64');
  exception when others then
    raise exception 'Datei unlesbar' using errcode = '22023';
  end;
  if octet_length(roh) < 1 or octet_length(roh) > v_max then
    raise exception 'Datei zu groß' using errcode = '22023';
  end if;
  if not public.team_anhang_kopf_passt(v_mime, roh) then
    raise exception 'Dateityp passt nicht' using errcode = '22023';
  end if;
  if (select count(*) from public.team_gruppen_anhaenge a where a.von = ich and a.am > now() - interval '24 hours') >= 40
     or (select coalesce(sum(a.groesse), 0) from public.team_gruppen_anhaenge a
          where a.von = ich and a.am > now() - interval '24 hours') + octet_length(roh) > 60000000 then
    raise exception 'Zu viele Anhänge heute' using errcode = '54000';
  end if;

  -- le message, par les fonctions d'envoi d'avant. Texte vide → le nom de la pièce.
  v_inh  := coalesce(p_inhalt, '{}'::jsonb);
  v_text := case when jsonb_typeof(v_inh -> 'text') = 'string' then btrim(v_inh ->> 'text') end;
  if coalesce(v_text, '') = '' then v_text := v_name; end if;
  v_zitat := case when jsonb_typeof(v_inh -> 'zitat') = 'string' then nullif(btrim(v_inh ->> 'zitat'), '') end;

  if p_ort = 'dispo' then
    -- les arts qui portent un fichier (DATEI_ARTEN ∩ arts du groupe, 260500) ; dateiId reste au chemin PDF d'avant.
    if coalesce(nullif(v_inh ->> 'art', ''), 'nachricht') not in ('nachricht', 'frage', 'aufgabe', 'empfehlung') then
      raise exception 'Anhang bei dieser Art nicht möglich' using errcode = '22023';
    end if;
    r := public.dispo_gruppe_senden(p_id, (v_inh - 'dateiId' - 'dateiName') || jsonb_build_object('text', v_text));
    v_neu := coalesce((r ->> 'neu')::boolean, false);
    if not v_neu and not exists (select 1 from public.dispo_gruppe_nachrichten n where n.id = p_id and n.von = ich) then
      raise exception 'Keine Berechtigung' using errcode = '42501';
    end if;
  elsif p_ort = 'alle' then
    r := public.team_alle_zitat_senden(p_id, (v_inh - 'zitat') || jsonb_build_object('text', v_text), v_zitat);
    v_neu := coalesce((r ->> 'neu')::boolean, false);
  else
    v_g := substr(p_ort, 8)::uuid;
    v_vor := exists (select 1 from public.team_gruppen_nachrichten n where n.id = p_id);
    if v_inh -> 'dringend' = 'true'::jsonb then
      if v_zitat is not null or v_inh -> 'bestaetigung' = 'true'::jsonb then
        raise exception 'Dringend nicht mit Zitat oder Bestätigung' using errcode = '22023';
      end if;
      perform public.team_gruppe_dringend_senden(v_g, p_id, v_text);
    else
      perform public.team_gruppe_zitat_senden(v_g, p_id, v_text, v_zitat, coalesce(v_inh -> 'bestaetigung' = 'true'::jsonb, false));
    end if;
    v_neu := not v_vor;
  end if;

  if not v_neu then
    -- le message existait déjà (de moi, sinon les fonctions d'envoi ont refusé) SANS pièce.
    raise exception 'Nachricht schon ohne Anhang gesendet' using errcode = '22023';
  end if;

  insert into public.team_gruppen_anhaenge (ort, nachricht, von, name, mime, groesse, daten)
  values (p_ort, p_id, ich, v_name, v_mime, octet_length(roh), roh);
  return jsonb_build_object('id', p_id, 'neu', true,
    'anhang', jsonb_build_object('name', v_name, 'mime', v_mime, 'groesse', octet_length(roh)));
end $$;
revoke all on function public.team_anhang_senden(text, text, jsonb, jsonb) from public, anon;
grant execute on function public.team_anhang_senden(text, text, jsonb, jsonb) to authenticated, service_role;

-- ------------------------------------------------------------
-- ③ LES PIÈCES D'UN FIL, sans les octets : { <id du message> : { name, mime, groesse } }.
--    Pas membre → null (comme dispo_gruppe_lesen / team_alle_lesen).
-- ------------------------------------------------------------
create or replace function public.team_anhaenge_lesen(p_ort text, p_seit timestamptz default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.team_anhang_ort_tor(p_ort) then return null; end if;
  return coalesce((
    select jsonb_object_agg(a.nachricht, jsonb_build_object('name', a.name, 'mime', a.mime, 'groesse', a.groesse))
      from public.team_gruppen_anhaenge a
     where a.ort = p_ort and (p_seit is null or a.am > p_seit)
       and case
             when p_ort = 'dispo' then exists (select 1 from public.dispo_gruppe_nachrichten n
                                                where n.id = a.nachricht and n.zurueckgezogen_am is null)
             when p_ort = 'alle'  then exists (select 1 from public.team_alle_nachrichten n
                                                where n.id = a.nachricht and n.zurueckgezogen_am is null)
             else exists (select 1 from public.team_gruppen_nachrichten n
                           where n.id = a.nachricht and n.gruppe = substr(p_ort, 8)::uuid and n.zurueckgezogen is null)
           end), '{}'::jsonb);
end $$;
revoke all on function public.team_anhaenge_lesen(text, timestamptz) from public, anon;
grant execute on function public.team_anhaenge_lesen(text, timestamptz) to authenticated, service_role;

-- ------------------------------------------------------------
-- ④ LES OCTETS D'UNE PIÈCE, pour un membre du fil, message non retiré.
--    Absent, retiré, autre fil, non-membre : la même réponse (42501).
-- ------------------------------------------------------------
create or replace function public.team_anhang_lesen(p_ort text, p_nachricht text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  a      public.team_gruppen_anhaenge;
  v_lebt boolean;
begin
  if not public.team_anhang_ort_tor(p_ort) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  select * into a from public.team_gruppen_anhaenge x where x.ort = p_ort and x.nachricht = p_nachricht;
  if not found then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  v_lebt := case
    when p_ort = 'dispo' then exists (select 1 from public.dispo_gruppe_nachrichten n
                                       where n.id = a.nachricht and n.zurueckgezogen_am is null)
    when p_ort = 'alle'  then exists (select 1 from public.team_alle_nachrichten n
                                       where n.id = a.nachricht and n.zurueckgezogen_am is null)
    else exists (select 1 from public.team_gruppen_nachrichten n
                  where n.id = a.nachricht and n.gruppe = substr(p_ort, 8)::uuid and n.zurueckgezogen is null)
  end;
  if not v_lebt then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  return jsonb_build_object('name', a.name, 'mime', a.mime, 'groesse', a.groesse,
    'daten', translate(encode(a.daten, 'base64'), E'\n', ''));
end $$;
revoke all on function public.team_anhang_lesen(text, text) from public, anon;
grant execute on function public.team_anhang_lesen(text, text) to authenticated, service_role;
