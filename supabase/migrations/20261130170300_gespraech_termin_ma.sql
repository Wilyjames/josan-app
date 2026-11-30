-- =============================================================================
-- M9 (30.11.2026) · C24 — LE GESPRÄCH ACCORDÉ D'UN MITARBEITER REÇOIT UN VRAI RENDEZ-VOUS (interrupteur AUS).
-- =============================================================================
-- CONSTAT : L5-v2 (src/modules/abwesenheit/gespraechTermin.js, clé antraege:gespraech_termin_1130) pose le Termin
--  d'un Gespräch accordé par public.dispo_chat_termin_anlegen (20261108240400). Cette porte n'écrit que dans un fil
--  Dispo (dispo:dm:, dispo:gruppe, team:gruppe:) et refuse un Mitarbeiter comme partenaire (42501). Le formulaire
--  du Gespräch n'a pas de date (« Thema / Wunschtermin », texte libre). Pour un Gespräch de MA, c'est donc TOUJOURS
--  la tâche C43 « Gespräch vereinbaren » ; jamais un rendez-vous que le MA voit.
--
-- POURQUOI UNE TABLE NEUVE (et pas public.ma_chat_termine) : ma_chat_termine est rangée par FIL (schluessel, CHECK
--  sur les formes chat:konv: / dispo:… / team:gruppe:) et sa visibilité EST celle du fil (ma_chat_termine_lesen,
--  dispo_chat_termine_lesen). Un Gespräch n'a pas de fil : il a deux personnes, le MA demandeur et le décideur. Y
--  ranger le Gesprächstermin demandait d'élargir le CHECK, d'ajouter une colonne « partenaire » et une colonne
--  « ende », et de faire relire à chaque RPC de fil une ligne qui n'est pas d'un fil. La table neuve suit le MODÈLE
--  de ma_chat_termine (RLS active, AUCUNE policy, tout révoqué ; seules les RPC SECURITY DEFINER lisent et écrivent).
--
-- CE QUE POSE CETTE MIGRATION :
--  ① public.gespraech_termine — un Termin par Gespräch (antrag_id unique), id FIXE « gs-<antrag_id> » (la forme de
--    gespraechTerminId, gespraechTermin.js) ; ma_profil = le compte du MA demandeur, von = le décideur.
--  ② public.gespraech_termin_ma_anlegen(p_antrag_id, p_beginn, p_ende, p_ort) → l'id :
--    · refuse (55000) tant que read_from["antraege:gespraech_termin_ma_1130"] <> "an" ;
--    · l'appelant est un DÉCIDEUR de ce Gespräch — la règle de la décision, lue dans c15_e21_garde
--      (20261031160600) : une session Dispo (app_state_drole() dans app_state_dispo_profil) qui a le droit du type
--      (c15_e21_typ_recht('gespraech') = sonder.antrag_sonstige, authorize()) ; profil actif. Sinon 42501 ;
--    · le Gespräch EXISTE dans state:antraege (typ gespraech, non archivé) — sinon P0002 — et il est « genehmigt »
--      — sinon 22023 ;
--    · le MA demandeur = l'UNIQUE compte Mitarbeiter actif dont profiles.mitarbeiter_id = maId de la demande
--      (jamais le nom : deux homonymes, F-L2-2) ; sans maId ou sans compte unique : P0002 (le client retombe sur
--      la tâche C43 de L5-v2) ;
--    · bornes de dispo_chat_termin_anlegen : début de maintenant − 1 jour à + 365 jours ; fin facultative, après le
--      début et au plus 12 h après ; lieu facultatif ≤ 60, sans caractère de contrôle ; 20 Termine / 24 h par décideur ;
--    · REJEU (même Gespräch, quel que soit le décideur) : l'id existant est rendu, rien n'est écrit (ni ligne, ni cloche) ;
--    · une cloche au MA par la porte EXISTANTE public.notification_upsert (appelée, jamais modifiée) :
--      typ gespraech_termin, wichtig, titre « Gesprächstermin am JJ.MM.AAAA HH:MM » (heure de Berlin), AUCUN texte —
--      jamais le Thema (ni detail, ni grund de la demande ne sont lus) ; ziel {tab: antr} ; quelle_id
--      gespraech-termin:<id>.
--  ③ public.gespraech_termine_lesen() — les Gesprächstermine de l'appelant, et seulement les siens : ceux où il est
--    le MA demandeur ou le décideur. Personne d'autre (un autre MA, un autre bureau) ne lit une ligne.
-- DROITS : SECURITY DEFINER, search_path '' ; revoke public, anon ; grant authenticated, service_role (comme
--  dispo_chat_termin_anlegen). Table : RLS active, aucune policy, tout révoqué (public, anon, authenticated).
-- Aucun DELETE, aucun DROP, aucune fonction existante redéfinie. Rejouable (if not exists / create or replace /
--  on conflict).
-- PAIE : aucun lien (la demande n'est lue que pour id, typ, status, deletedAt et maId).
-- ROLLBACK : supabase/rollback/20261130170300_gespraech_termin_ma_inverse.sql (JAMAIS JOUÉ D'OFFICE).
-- Fiche : docs/schalter/antraege-gespraech-termin-ma-1130.md
-- Banc : src/__tests__/l5/gespraech-termin-ma-pglite.test.js
-- =============================================================================

create table if not exists public.gespraech_termine (
  id          text primary key check (id ~ '^gs-[A-Za-z0-9_-]{3,77}$'),
  antrag_id   text not null unique check (char_length(antrag_id) between 1 and 200),
  ma_profil   uuid not null references public.profiles (id) on delete cascade,
  von         uuid not null references public.profiles (id) on delete cascade,
  beginn      timestamptz not null,
  ende        timestamptz check (ende is null or ende > beginn),
  ort         text check (ort is null or (char_length(ort) between 1 and 60 and ort !~ '[[:cntrl:]]')),
  am          timestamptz not null default now(),
  abgesagt_am timestamptz
);
create index if not exists gespraech_termine_ma on public.gespraech_termine (ma_profil);
create index if not exists gespraech_termine_von on public.gespraech_termine (von, am);

alter table public.gespraech_termine enable row level security;
revoke all on public.gespraech_termine from public, anon, authenticated;

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('gespraech_termine', 'betrieb',
   'M9 C24 (30.11.2026) : le rendez-vous d un Mitarbeitergespräch accordé, entre le MA demandeur et son décideur. Saisie du quotidien, comme ma_chat_termine.',
   null, 1)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

-- ------------------------------------------------------------
-- ② ANLEGEN
-- ------------------------------------------------------------
create or replace function public.gespraech_termin_ma_anlegen(p_antrag_id text, p_beginn timestamptz,
                                                              p_ende timestamptz default null, p_ort text default null)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich      uuid := auth.uid();
  v_drole  text;
  v_aid    text := nullif(btrim(regexp_replace(coalesce(p_antrag_id, ''), '[[:space:]]+', ' ', 'g')), '');
  v_id     text;
  o        text := nullif(btrim(regexp_replace(coalesce(p_ort, ''), '[[:space:]]+', ' ', 'g')), '');
  v_antr   jsonb;
  a        jsonb;
  v_maid   text;
  v_ma     uuid;
  v_n      int;
  alt      public.gespraech_termine;
  v_intern text := coalesce(current_setting('josan.intern', true), '');
begin
  if coalesce((select c.value ->> 'antraege:gespraech_termin_ma_1130' from public.app_config c where c.key = 'read_from'), '') <> 'an' then
    raise exception 'Gesprächstermin ausgeschaltet' using errcode = '55000';
  end if;
  if ich is null then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  -- LE DÉCIDEUR : la règle de c15_e21_garde (20261031160600), pour le type gespraech
  v_drole := public.app_state_drole();
  if v_drole is null
     or not exists (select 1 from public.app_state_dispo_profil d where d.drole = v_drole)
     or not exists (select 1 from public.profiles p where p.id = ich and coalesce(p.aktiv, false) and coalesce(p.role, '') <> 'mitarbeiter')
     or not public.authorize(public.c15_e21_typ_recht('gespraech')) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if v_aid is null or char_length(v_aid) > 200 then raise exception 'Antrag-Id ungültig' using errcode = '22023'; end if;
  -- LE GESPRÄCH, tel que l'état le porte MAINTENANT (state:antraege, la clé que setAntraege écrit)
  begin
    select regexp_replace(s.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb into v_antr
      from public.app_state s where s.key = 'state:antraege';
  exception when others then v_antr := null;
  end;
  if jsonb_typeof(v_antr) = 'array' then
    select x into a from jsonb_array_elements(v_antr) x
     where jsonb_typeof(x) = 'object' and x ->> 'id' = v_aid limit 1;
  end if;
  if a is null or a -> 'typ' is distinct from '"gespraech"'::jsonb
     or not (a -> 'deletedAt' is null or a -> 'deletedAt' in ('null'::jsonb, 'false'::jsonb, '0'::jsonb, '""'::jsonb)) then
    raise exception 'Gespräch nicht gefunden' using errcode = 'P0002';
  end if;
  if a -> 'status' is distinct from '"genehmigt"'::jsonb then
    raise exception 'Gespräch nicht genehmigt' using errcode = '22023';
  end if;
  -- l'id FIXE (gespraechTerminId : clean, [^A-Za-z0-9_-] → _, 77 au plus, 3 au moins)
  v_id := left(regexp_replace(v_aid, '[^A-Za-z0-9_-]', '_', 'g'), 77);
  v_id := 'gs-' || case when char_length(v_id) < 3 then rpad(v_id, 3, '_') else v_id end;
  -- REJEU : le Termin de ce Gespräch existe déjà → son id, rien n'est écrit
  select * into alt from public.gespraech_termine t where t.antrag_id = v_aid;
  if found then return alt.id; end if;
  if exists (select 1 from public.gespraech_termine t where t.id = v_id) then
    raise exception 'Termin-Id vergeben' using errcode = '22023';
  end if;
  -- LE MA DEMANDEUR : son compte par le maId de la demande, jamais par le nom
  v_maid := case when jsonb_typeof(a -> 'maId') in ('string', 'number') then nullif(btrim(a ->> 'maId'), '') end;
  if v_maid is null then raise exception 'Antragsteller ohne Konto' using errcode = 'P0002'; end if;
  select count(*), min(p.id::text)::uuid into v_n, v_ma from public.profiles p
   where p.role = 'mitarbeiter' and coalesce(p.aktiv, false) and btrim(coalesce(p.mitarbeiter_id, '')) = v_maid;
  if v_n <> 1 or v_ma is null or v_ma = ich then raise exception 'Antragsteller ohne Konto' using errcode = 'P0002'; end if;
  -- les bornes (celles de dispo_chat_termin_anlegen, plus la fin)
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
  values (v_id, v_aid, v_ma, ich, p_beginn, p_ende, o)
  on conflict (antrag_id) do nothing;
  if not found then   -- course : un autre décideur l'a posé entre-temps
    return (select t.id from public.gespraech_termine t where t.antrag_id = v_aid);
  end if;
  -- LA CLOCHE du MA : le jour et l'heure de Berlin, rien d'autre (jamais le Thema)
  perform set_config('josan.intern', 'on', true);
  perform public.notification_upsert(v_ma, 'gespraech_termin', 'wichtig'::public.notification_prioritaet,
    'Gesprächstermin am ' || to_char(p_beginn at time zone 'Europe/Berlin', 'DD.MM.YYYY HH24:MI'),
    null, '{"tab": "antr"}'::jsonb, 'gespraech-termin:' || v_id, ich, false);
  perform set_config('josan.intern', v_intern, true);
  return v_id;
end;
$$;
revoke execute on function public.gespraech_termin_ma_anlegen(text, timestamptz, timestamptz, text) from public, anon;
grant execute on function public.gespraech_termin_ma_anlegen(text, timestamptz, timestamptz, text) to authenticated, service_role;
comment on function public.gespraech_termin_ma_anlegen(text, timestamptz, timestamptz, text) is
  'M9 C24 (30.11.2026) : le décideur d un Gespräch accordé (règle c15_e21 : session Dispo + sonder.antrag_sonstige) pose son rendez-vous avec le MA demandeur (compte par maId) ; id gs-<antrag_id>, rejeu = même id ; cloche au MA sans le Thema. Sous read_from["antraege:gespraech_termin_ma_1130"] = "an".';

-- ------------------------------------------------------------
-- ③ LESEN : les miens seulement (MA demandeur ou décideur)
-- ------------------------------------------------------------
create or replace function public.gespraech_termine_lesen()
returns table (id text, antrag_id text, beginn timestamptz, ende timestamptz, ort text,
               abgesagt boolean, eigene boolean, mit_name text)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
begin
  if ich is null then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  return query
    select t.id, t.antrag_id, t.beginn, t.ende, t.ort, t.abgesagt_am is not null, t.von = ich,
           public.team_anzeige_name(p.name, p.email)
      from public.gespraech_termine t
      left join public.profiles p on p.id = case when t.von = ich then t.ma_profil else t.von end
     where t.ma_profil = ich or t.von = ich
     order by t.beginn, t.id;
end;
$$;
revoke execute on function public.gespraech_termine_lesen() from public, anon;
grant execute on function public.gespraech_termine_lesen() to authenticated, service_role;
