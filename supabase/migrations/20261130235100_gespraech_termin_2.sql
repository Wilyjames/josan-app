-- =============================================================================
-- M9 (30.11.2026) · C24-2 — LE GESPRÄCHSTERMIN VIT : VERSCHIEBEN, ABSAGEN, BESTÄTIGEN, CHOIX DU MA (interrupteur AUS).
-- =============================================================================
-- CONSTAT : 20261130170300 (C24, en prod) pose le Termin d'un Gespräch accordé (gespraech_termin_ma_anlegen) et le
--  laisse figé : ni déplacement, ni annulation (la colonne abgesagt_am existe, aucune porte ne l'écrit), ni accusé
--  du MA. Et un Gespräch ANCIEN, sans maId, retombe toujours sur la tâche C43 : la porte ne sait pas quel compte.
--
-- CE QUE POSE CETTE MIGRATION (objets NEUFS seulement ; aucune fonction existante redéfinie, aucune signature changée) :
--  ① deux colonnes neuves sur public.gespraech_termine (add column if not exists ; aucune ligne réécrite) :
--    · bestaetigt_am — l'accusé du MA pour la version courante (remis à null quand le Termin est déplacé) ;
--    · version      — 1 à la pose ; +1 à chaque déplacement. Le garde-fou des écritures concurrentes (PT409, jamais
--      le code de sérialisation : PostgREST le rejoue sans fin, cf. 20261126120000) et la clé des cloches.
--    Si la table manque (un monde de banc qui laisse 20261130170300 dehors), rien n'est ajouté : les portes
--    ci-dessous n'existent alors que de nom et refusent (la table est lue à l'exécution).
--  ② public.gespraech_termin_verschieben(p_id, p_version, p_beginn, p_ende, p_ort) → la version nouvelle :
--    décideur (règle c15_e21_garde, type gespraech), Gespräch toujours « genehmigt », bornes de la pose ; p_version
--    = la version lue, sinon PT409 ; rejeu identique = la version courante, rien n'est écrit ; Termin abgesagt : 22023.
--    Le MA reçoit UNE cloche « Gesprächstermin verschoben auf JJ.MM.AAAA HH:MM » (Berlin), quelle_id
--    gespraech-termin:<id>:v<version> ; ses cloches ouvertes de ce Termin sont retirées (zurueckgezogen_am, jamais
--    DELETE) ; son accusé repart à zéro.
--  ③ public.gespraech_termin_absagen(p_id) → abgesagt_am : décideur ; la ligne reste (abgesagt_am posé, jamais
--    DELETE) ; cloches ouvertes de ce Termin retirées ; une cloche « Gesprächstermin abgesagt »
--    (quelle_id gespraech-termin:<id>:abgesagt). Rejeu : la date d'hier, rien n'est écrit.
--  ④ public.gespraech_termin_bestaetigen(p_id, p_version) → bestaetigt_am : SEUL le MA de la ligne
--    (ma_profil = auth.uid(), compte actif) ; une fois par version (rejeu = la date posée) ; version périmée : PT409 ;
--    Termin abgesagt : 22023.
--  ⑤ public.gespraech_termin_ma_anlegen_gewaehlt(p_antrag_id, p_ma_profil, p_beginn, p_ende, p_ort) → l'id :
--    la pose d'un Gespräch SANS maId, le MA CHOISI par le décideur (jamais deviné par le nom). Refusée (22023) dès
--    que la demande porte un maId (la porte d'hier vaut alors) ; p_ma_profil = un profil ACTIF de rôle mitarbeiter,
--    pas l'appelant, sinon P0002. Le reste est la pose d'hier (décideur, genehmigt, bornes, 20 / 24 h, rejeu, cloche).
--    Fonction NEUVE (et pas une surcharge de gespraech_termin_ma_anlegen : PostgREST choisit une surcharge par les
--    noms d'arguments, et deux candidates possibles rendent PGRST203).
--  ⑥ public.gespraech_termin_ma_konten() — la liste du choix : les comptes Mitarbeiter actifs (id, nom affiché,
--    mitarbeiter_id), pour un décideur seulement.
--  ⑦ public.gespraech_termine_lesen_2() — comme gespraech_termine_lesen, plus version, bestaetigt, abgesagt_am,
--    bestaetigt_am ; MAIS tout décideur (règle c15_e21, gespraech) lit TOUS les Gesprächstermine (n'importe lequel peut
--    les déplacer ou les annuler) ; le MA, seulement les siens. gespraech_termine_lesen (170300) reste tel quel.
-- GARDE : chaque porte lit d'abord read_from["antraege:gespraech_termin_2_1201"] (≠ "an" → 55000), puis
--  read_from["antraege:gespraech_termin_ma_1130"] (≠ "an" → 55000) : cette suite n'a de sens que sur C24.
--  Le décideur : la règle de c15_e21_garde (20261031160600), lue comme dans 20261130170300 — session Dispo
--  (app_state_drole() dans app_state_dispo_profil), profil actif non mitarbeiter, authorize(c15_e21_typ_recht('gespraech')).
-- CLOCHES : par la porte EXISTANTE public.notification_upsert (appelée, jamais modifiée), typ gespraech_termin,
--  wichtig, AUCUN texte — jamais le Thema (ni detail ni grund de la demande ne sont lus).
-- DROITS : SECURITY DEFINER, search_path '' ; revoke public, anon ; grant authenticated, service_role (comme 170300).
--  La garde interne gespraech_termin_2_garde : revoke à tous, appelée seulement par les portes ci-dessus.
-- Aucun DELETE, DROP ni TRUNCATE ; aucun droit sur un objet existant. Rejouable.
-- PAIE / ISTZEIT : aucun lien.
-- ROLLBACK : supabase/rollback/20261130235100_gespraech_termin_2_inverse.sql (JAMAIS JOUÉ D'OFFICE).
-- Fiche : docs/schalter/antraege-gespraech-termin-2-1201.md
-- Banc : src/__tests__/l5/gespraech-termin-2-pglite.test.js
-- =============================================================================

-- ------------------------------------------------------------
-- ① LES COLONNES (seulement si la table de 20261130170300 est là)
-- ------------------------------------------------------------
do $$
begin
  if to_regclass('public.gespraech_termine') is not null then
    execute 'alter table public.gespraech_termine add column if not exists bestaetigt_am timestamptz';
    execute 'alter table public.gespraech_termine add column if not exists version int not null default 1 check (version >= 1)';
  else
    raise notice 'gespraech_termine absente (20261130170300 non jouée) : colonnes non posées';
  end if;
end;
$$;

-- ------------------------------------------------------------
-- LA GARDE : interrupteurs, puis (p_entscheider) la règle de décision du Gespräch. → auth.uid()
-- ------------------------------------------------------------
create or replace function public.gespraech_termin_2_garde(p_entscheider boolean)
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich     uuid := auth.uid();
  v_drole text;
begin
  if coalesce((select c.value ->> 'antraege:gespraech_termin_2_1201' from public.app_config c where c.key = 'read_from'), '') <> 'an' then
    raise exception 'Gesprächstermin (Verschieben/Absagen/Bestätigen) ausgeschaltet' using errcode = '55000';
  end if;
  if coalesce((select c.value ->> 'antraege:gespraech_termin_ma_1130' from public.app_config c where c.key = 'read_from'), '') <> 'an' then
    raise exception 'Gesprächstermin ausgeschaltet' using errcode = '55000';
  end if;
  if ich is null then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if p_entscheider then
    v_drole := public.app_state_drole();
    if v_drole is null
       or not exists (select 1 from public.app_state_dispo_profil d where d.drole = v_drole)
       or not exists (select 1 from public.profiles p where p.id = ich and coalesce(p.aktiv, false) and coalesce(p.role, '') <> 'mitarbeiter')
       or not public.authorize(public.c15_e21_typ_recht('gespraech')) then
      raise exception 'Keine Berechtigung' using errcode = '42501';
    end if;
  elsif not exists (select 1 from public.profiles p where p.id = ich and coalesce(p.aktiv, false)) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  return ich;
end;
$$;
revoke execute on function public.gespraech_termin_2_garde(boolean) from public, anon, authenticated, service_role;

-- LE GESPRÄCH tel que l'état le porte (state:antraege) : la demande, ou null (absente, archivée, autre type).
create or replace function public.gespraech_termin_2_antrag(p_antrag_id text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_antr jsonb;
  a      jsonb;
begin
  begin
    select regexp_replace(s.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb into v_antr
      from public.app_state s where s.key = 'state:antraege';
  exception when others then v_antr := null;
  end;
  if jsonb_typeof(v_antr) = 'array' then
    select x into a from jsonb_array_elements(v_antr) x
     where jsonb_typeof(x) = 'object' and x ->> 'id' = p_antrag_id limit 1;
  end if;
  if a is null or a -> 'typ' is distinct from '"gespraech"'::jsonb
     or not (a -> 'deletedAt' is null or a -> 'deletedAt' in ('null'::jsonb, 'false'::jsonb, '0'::jsonb, '""'::jsonb)) then
    return null;
  end if;
  return a;
end;
$$;
revoke execute on function public.gespraech_termin_2_antrag(text) from public, anon, authenticated, service_role;

-- Les cloches OUVERTES d'un Termin (gespraech-termin:<id> et gespraech-termin:<id>:…), sauf p_ausser : retirées.
create or replace function public.gespraech_termin_2_glocken_zurueck(p_ma uuid, p_id text, p_ausser text)
returns int
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  q        text := 'gespraech-termin:' || p_id;
  n        int;
  v_intern text := coalesce(current_setting('josan.intern', true), '');
begin
  perform set_config('josan.intern', 'on', true);
  update public.notifications x set zurueckgezogen_am = now()
   where x.empfaenger_id = p_ma and x.typ = 'gespraech_termin' and x.zurueckgezogen_am is null
     and (x.quelle_id = q or left(x.quelle_id, char_length(q) + 1) = q || ':')   -- jamais LIKE : « _ » est un joker
     and x.quelle_id is distinct from p_ausser;
  get diagnostics n = row_count;
  perform set_config('josan.intern', v_intern, true);
  return n;
end;
$$;
revoke execute on function public.gespraech_termin_2_glocken_zurueck(uuid, text, text) from public, anon, authenticated, service_role;

-- ------------------------------------------------------------
-- ② VERSCHIEBEN
-- ------------------------------------------------------------
create or replace function public.gespraech_termin_verschieben(p_id text, p_version int, p_beginn timestamptz,
                                                               p_ende timestamptz default null, p_ort text default null)
returns int
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich      uuid := public.gespraech_termin_2_garde(true);
  o        text := nullif(btrim(regexp_replace(coalesce(p_ort, ''), '[[:space:]]+', ' ', 'g')), '');
  t        record;
  a        jsonb;
  v_neu    int;
  v_q      text;
  v_intern text := coalesce(current_setting('josan.intern', true), '');
begin
  select * into t from public.gespraech_termine x where x.id = p_id for update;
  if not found then raise exception 'Termin nicht gefunden' using errcode = 'P0002'; end if;
  if t.abgesagt_am is not null then raise exception 'Termin abgesagt' using errcode = '22023'; end if;
  if p_version is null then raise exception 'Version fehlt' using errcode = '22023'; end if;
  -- REJEU : le même déplacement, renvoyé après sa réussite → la version courante, rien n'est écrit
  if p_version = t.version - 1 and p_beginn = t.beginn and p_ende is not distinct from t.ende and o is not distinct from t.ort then
    return t.version;
  end if;
  if p_version <> t.version then
    raise exception 'Ein anderes Gerät war schneller — bitte neu laden' using errcode = 'PT409';
  end if;
  a := public.gespraech_termin_2_antrag(t.antrag_id);
  if a is null then raise exception 'Gespräch nicht gefunden' using errcode = 'P0002'; end if;
  if a -> 'status' is distinct from '"genehmigt"'::jsonb then raise exception 'Gespräch nicht genehmigt' using errcode = '22023'; end if;
  -- les bornes de la pose (gespraech_termin_ma_anlegen)
  if p_beginn is null or p_beginn < now() - interval '1 day' or p_beginn > now() + interval '365 days' then
    raise exception 'Termin-Zeit ungültig' using errcode = '22023';
  end if;
  if p_ende is not null and (p_ende <= p_beginn or p_ende > p_beginn + interval '12 hours') then
    raise exception 'Termin-Ende ungültig' using errcode = '22023';
  end if;
  if o is not null and (char_length(o) > 60 or o ~ '[[:cntrl:]]') then raise exception 'Ort zu lang' using errcode = '22023'; end if;
  -- rien ne change : rien n'est écrit (ni version, ni cloche)
  if p_beginn = t.beginn and p_ende is not distinct from t.ende and o is not distinct from t.ort then
    return t.version;
  end if;
  update public.gespraech_termine x set beginn = p_beginn, ende = p_ende, ort = o, version = x.version + 1, bestaetigt_am = null
   where x.id = t.id returning x.version into v_neu;
  v_q := 'gespraech-termin:' || t.id || ':v' || v_neu;
  perform public.gespraech_termin_2_glocken_zurueck(t.ma_profil, t.id, v_q);
  perform set_config('josan.intern', 'on', true);
  perform public.notification_upsert(t.ma_profil, 'gespraech_termin', 'wichtig'::public.notification_prioritaet,
    'Gesprächstermin verschoben auf ' || to_char(p_beginn at time zone 'Europe/Berlin', 'DD.MM.YYYY HH24:MI'),
    null, '{"tab": "antr"}'::jsonb, v_q, ich, false);
  perform set_config('josan.intern', v_intern, true);
  return v_neu;
end;
$$;
revoke execute on function public.gespraech_termin_verschieben(text, int, timestamptz, timestamptz, text) from public, anon;
grant execute on function public.gespraech_termin_verschieben(text, int, timestamptz, timestamptz, text) to authenticated, service_role;
comment on function public.gespraech_termin_verschieben(text, int, timestamptz, timestamptz, text) is
  'M9 C24-2 (30.11.2026) : un décideur (règle c15_e21) déplace un Gesprächstermin ; version lue sinon PT409 ; une cloche « verschoben auf » (Berlin) par version, les précédentes retirées ; accusé du MA remis à zéro. Sous read_from["antraege:gespraech_termin_2_1201"] = "an".';

-- ------------------------------------------------------------
-- ③ ABSAGEN
-- ------------------------------------------------------------
create or replace function public.gespraech_termin_absagen(p_id text)
returns timestamptz
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich      uuid := public.gespraech_termin_2_garde(true);
  t        record;
  v_am     timestamptz;
  v_q      text;
  v_intern text := coalesce(current_setting('josan.intern', true), '');
begin
  select * into t from public.gespraech_termine x where x.id = p_id for update;
  if not found then raise exception 'Termin nicht gefunden' using errcode = 'P0002'; end if;
  if t.abgesagt_am is not null then return t.abgesagt_am; end if;   -- REJEU : rien n'est écrit
  update public.gespraech_termine x set abgesagt_am = now() where x.id = t.id returning x.abgesagt_am into v_am;
  v_q := 'gespraech-termin:' || t.id || ':abgesagt';
  perform public.gespraech_termin_2_glocken_zurueck(t.ma_profil, t.id, v_q);
  perform set_config('josan.intern', 'on', true);
  perform public.notification_upsert(t.ma_profil, 'gespraech_termin', 'wichtig'::public.notification_prioritaet,
    'Gesprächstermin abgesagt', null, '{"tab": "antr"}'::jsonb, v_q, ich, false);
  perform set_config('josan.intern', v_intern, true);
  return v_am;
end;
$$;
revoke execute on function public.gespraech_termin_absagen(text) from public, anon;
grant execute on function public.gespraech_termin_absagen(text) to authenticated, service_role;
comment on function public.gespraech_termin_absagen(text) is
  'M9 C24-2 (30.11.2026) : un décideur (règle c15_e21) annule un Gesprächstermin : abgesagt_am posé, la ligne reste ; cloches ouvertes retirées, une cloche « Gesprächstermin abgesagt ». Idempotent. Sous read_from["antraege:gespraech_termin_2_1201"] = "an".';

-- ------------------------------------------------------------
-- ④ BESTÄTIGEN (le MA de la ligne, lui seul)
-- ------------------------------------------------------------
create or replace function public.gespraech_termin_bestaetigen(p_id text, p_version int)
returns timestamptz
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich  uuid := public.gespraech_termin_2_garde(false);
  t    record;
  v_am timestamptz;
begin
  select * into t from public.gespraech_termine x where x.id = p_id for update;
  if not found or t.ma_profil <> ich then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if t.abgesagt_am is not null then raise exception 'Termin abgesagt' using errcode = '22023'; end if;
  if p_version is null or p_version <> t.version then
    raise exception 'Der Termin wurde geändert — bitte neu laden' using errcode = 'PT409';
  end if;
  if t.bestaetigt_am is not null then return t.bestaetigt_am; end if;   -- une fois par version
  update public.gespraech_termine x set bestaetigt_am = now() where x.id = t.id returning x.bestaetigt_am into v_am;
  return v_am;
end;
$$;
revoke execute on function public.gespraech_termin_bestaetigen(text, int) from public, anon;
grant execute on function public.gespraech_termin_bestaetigen(text, int) to authenticated, service_role;
comment on function public.gespraech_termin_bestaetigen(text, int) is
  'M9 C24-2 (30.11.2026) : le MA de la ligne (auth.uid() = ma_profil) confirme la version courante de son Gesprächstermin, une fois par version ; version périmée PT409. Sous read_from["antraege:gespraech_termin_2_1201"] = "an".';

-- ------------------------------------------------------------
-- ⑤ ANLEGEN, LE MA CHOISI (Gespräch sans maId)
-- ------------------------------------------------------------
create or replace function public.gespraech_termin_ma_anlegen_gewaehlt(p_antrag_id text, p_ma_profil uuid, p_beginn timestamptz,
                                                                       p_ende timestamptz default null, p_ort text default null)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich      uuid := public.gespraech_termin_2_garde(true);
  v_aid    text := nullif(btrim(regexp_replace(coalesce(p_antrag_id, ''), '[[:space:]]+', ' ', 'g')), '');
  v_id     text;
  o        text := nullif(btrim(regexp_replace(coalesce(p_ort, ''), '[[:space:]]+', ' ', 'g')), '');
  a        jsonb;
  alt      text;
  v_intern text := coalesce(current_setting('josan.intern', true), '');
begin
  if v_aid is null or char_length(v_aid) > 200 then raise exception 'Antrag-Id ungültig' using errcode = '22023'; end if;
  a := public.gespraech_termin_2_antrag(v_aid);
  if a is null then raise exception 'Gespräch nicht gefunden' using errcode = 'P0002'; end if;
  if a -> 'status' is distinct from '"genehmigt"'::jsonb then raise exception 'Gespräch nicht genehmigt' using errcode = '22023'; end if;
  -- la demande porte un maId : la porte d'hier (gespraech_termin_ma_anlegen) vaut, le choix est refusé
  if jsonb_typeof(a -> 'maId') in ('string', 'number') and nullif(btrim(a ->> 'maId'), '') is not null then
    raise exception 'Antrag hat einen Mitarbeiter' using errcode = '22023';
  end if;
  -- le compte choisi : un profil ACTIF de rôle mitarbeiter, pas l'appelant
  if p_ma_profil is null or p_ma_profil = ich
     or not exists (select 1 from public.profiles p where p.id = p_ma_profil and p.role = 'mitarbeiter' and coalesce(p.aktiv, false)) then
    raise exception 'Mitarbeiterkonto ungültig' using errcode = 'P0002';
  end if;
  v_id := left(regexp_replace(v_aid, '[^A-Za-z0-9_-]', '_', 'g'), 77);
  v_id := 'gs-' || case when char_length(v_id) < 3 then rpad(v_id, 3, '_') else v_id end;
  -- REJEU : le Termin de ce Gespräch existe déjà → son id, rien n'est écrit
  select t.id into alt from public.gespraech_termine t where t.antrag_id = v_aid;
  if alt is not null then return alt; end if;
  if exists (select 1 from public.gespraech_termine t where t.id = v_id) then
    raise exception 'Termin-Id vergeben' using errcode = '22023';
  end if;
  if p_beginn is null or p_beginn < now() - interval '1 day' or p_beginn > now() + interval '365 days' then
    raise exception 'Termin-Zeit ungültig' using errcode = '22023';
  end if;
  if p_ende is not null and (p_ende <= p_beginn or p_ende > p_beginn + interval '12 hours') then
    raise exception 'Termin-Ende ungültig' using errcode = '22023';
  end if;
  if o is not null and (char_length(o) > 60 or o ~ '[[:cntrl:]]') then raise exception 'Ort zu lang' using errcode = '22023'; end if;
  perform pg_advisory_xact_lock(hashtext('gespraech_termin_ma:' || ich::text));
  if (select count(*) from public.gespraech_termine x where x.von = ich and x.am > now() - interval '24 hours') >= 20 then
    raise exception 'Zu viele Termine heute' using errcode = '54000';
  end if;
  insert into public.gespraech_termine (id, antrag_id, ma_profil, von, beginn, ende, ort)
  values (v_id, v_aid, p_ma_profil, ich, p_beginn, p_ende, o)
  on conflict (antrag_id) do nothing;
  if not found then
    return (select t.id from public.gespraech_termine t where t.antrag_id = v_aid);
  end if;
  perform set_config('josan.intern', 'on', true);
  perform public.notification_upsert(p_ma_profil, 'gespraech_termin', 'wichtig'::public.notification_prioritaet,
    'Gesprächstermin am ' || to_char(p_beginn at time zone 'Europe/Berlin', 'DD.MM.YYYY HH24:MI'),
    null, '{"tab": "antr"}'::jsonb, 'gespraech-termin:' || v_id, ich, false);
  perform set_config('josan.intern', v_intern, true);
  return v_id;
end;
$$;
revoke execute on function public.gespraech_termin_ma_anlegen_gewaehlt(text, uuid, timestamptz, timestamptz, text) from public, anon;
grant execute on function public.gespraech_termin_ma_anlegen_gewaehlt(text, uuid, timestamptz, timestamptz, text) to authenticated, service_role;
comment on function public.gespraech_termin_ma_anlegen_gewaehlt(text, uuid, timestamptz, timestamptz, text) is
  'M9 C24-2 (30.11.2026) : la pose d un Gesprächstermin pour un Gespräch SANS maId, le compte MA choisi par le décideur (profil actif, rôle mitarbeiter) ; refusée si la demande porte un maId. Sous read_from["antraege:gespraech_termin_2_1201"] = "an".';

-- ------------------------------------------------------------
-- ⑥ LA LISTE DU CHOIX (décideur)
-- ------------------------------------------------------------
create or replace function public.gespraech_termin_ma_konten()
returns table (id uuid, name text, ma_id text)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gespraech_termin_2_garde(true);
  return query
    select p.id, public.team_anzeige_name(p.name, p.email), nullif(btrim(coalesce(p.mitarbeiter_id, '')), '')
      from public.profiles p
     where p.role = 'mitarbeiter' and coalesce(p.aktiv, false)
     order by 2, 3, 1;
end;
$$;
revoke execute on function public.gespraech_termin_ma_konten() from public, anon;
grant execute on function public.gespraech_termin_ma_konten() to authenticated, service_role;

-- ------------------------------------------------------------
-- ⑦ LESEN, avec l'état (les siens seulement)
-- ------------------------------------------------------------
create or replace function public.gespraech_termine_lesen_2()
returns table (id text, antrag_id text, beginn timestamptz, ende timestamptz, ort text,
               abgesagt boolean, eigene boolean, mit_name text,
               version int, bestaetigt boolean, abgesagt_am timestamptz, bestaetigt_am timestamptz)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich     uuid := public.gespraech_termin_2_garde(false);
  v_ent   boolean := false;
begin
  -- un DÉCIDEUR (la règle de la décision, c15_e21 pour gespraech) voit tous les Gesprächstermine : n'importe quel
  -- décideur peut les déplacer ou les annuler. Les autres (le MA) : seulement les leurs.
  begin
    perform public.gespraech_termin_2_garde(true);
    v_ent := true;
  exception when sqlstate '42501' then v_ent := false;
  end;
  return query
    select t.id, t.antrag_id, t.beginn, t.ende, t.ort, t.abgesagt_am is not null,
           t.ma_profil <> ich,                                                   -- eigene : côté décideur
           public.team_anzeige_name(p.name, p.email),                            -- l'autre personne : le MA pour un décideur, le décideur pour le MA
           t.version, t.bestaetigt_am is not null, t.abgesagt_am, t.bestaetigt_am
      from public.gespraech_termine t
      left join public.profiles p on p.id = case when t.ma_profil = ich then t.von else t.ma_profil end
     where t.ma_profil = ich or t.von = ich or v_ent
     order by t.beginn, t.id;
end;
$$;
revoke execute on function public.gespraech_termine_lesen_2() from public, anon;
grant execute on function public.gespraech_termine_lesen_2() to authenticated, service_role;
