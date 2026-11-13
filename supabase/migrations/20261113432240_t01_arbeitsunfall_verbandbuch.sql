-- =============================================================================
-- 20261112418460 · T01 (file commune, URGENT, validé par le propriétaire 12.11 07:30Z)
-- ARBEITSUNFALL MELDEN (MA) + VERBANDBUCH — M1.ba-04.
-- =============================================================================
-- BEFUND (33a @bcf6e6d236) : le salarié blessé sur le chantier ne peut pas
-- déclarer l'accident du travail. « Problem melden » ne dit que « Bei Unfall
-- bitte zusätzlich anrufen » (ma-einreichen/MaC2ProblemWahl.jsx:36) ;
-- grep Arbeitsunfall|Verbandbuch = 0. Obligation légale (Verbandbuch,
-- Unfallanzeige BG).
--
-- CE QUE CE FICHIER POSE (rejouable ; aucune donnée existante touchée) :
--  ① la table public.arbeitsunfaelle : RLS ACTIVÉE, AUCUNE policy, tout REVOKÉ.
--    Personne ne lit ni n'écrit la table en direct : seules les quatre RPC
--    SECURITY DEFINER ci-dessous. Jamais de DELETE : `archiviert_am`.
--    Sa classe dans tabellen_klassen est posée ICI (leçon du lot D, wache1 ①).
--  ② le droit lesen.verbandbuch (catalogue + semis au premier passage) :
--    Verwaltung, Lohn, Geschäftsführung, Administrator. AUCUN droit retiré.
--  ③ l'interrupteur read_from["ma:arbeitsunfall"] = "an" ; ABSENT = AUS :
--    toute RPC refuse (42501), l'écran ne montre rien (AUS = l'app d'aujourd'hui).
--  ④ les RPC :
--    · arbeitsunfall_melden(...)         MA actif seulement ; SA ligne, son id
--      de fiche (profiles.mitarbeiter_id), jamais celui d'un autre ; idempotent
--      par id ; Baustelle passée acceptée, date dans le futur refusée.
--    · arbeitsunfall_krank_verknuepfen(id, antrag)  SA ligne seulement : la case
--      « Arbeitsunfall » de la Krankmeldung. Rien n'est écrit sur la Krankmeldung
--      (state:antraege) : le lien vit ici, hors de la vue des autres profils.
--    · arbeitsunfaelle_eigene()          le MA lit SES déclarations.
--    · verbandbuch_lesen()               lesen.verbandbuch : le registre entier.
--    Un Dispo, un Teamleiter, un autre MA : 42501, et rien de médical ne sort.
--
-- ROLLBACK (rejouable) : enlever le schalter (read_from - 'ma:arbeitsunfall')
--   suffit à tout éteindre. Complet :
--   drop function if exists public.arbeitsunfall_melden(uuid, timestamptz, text, text, text, text, boolean, boolean, text),
--     public.arbeitsunfall_krank_verknuepfen(uuid, text), public.arbeitsunfaelle_eigene(),
--     public.verbandbuch_lesen(), public.arbeitsunfall_an(), public.arbeitsunfall_ich();
--   delete from public.role_permissions where permission = 'lesen.verbandbuch';
--   delete from public.rechte_katalog where recht = 'lesen.verbandbuch';
--   (la table et sa classe restent : c'est un registre légal, on archive.)
-- Bancs : src/modules/arbeitsunfall/__tests__/t01-arbeitsunfall-pglite.test.js
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create table if not exists public.arbeitsunfaelle (
  id               uuid primary key,
  profil           uuid not null,
  ma_id            text not null,
  ma_name          text,
  unfall_am        timestamptz not null,
  baustelle        text not null check (length(btrim(baustelle)) between 1 and 200),
  hergang          text not null check (length(btrim(hergang)) between 1 and 2000),
  koerperteil      text not null check (length(btrim(koerperteil)) between 1 and 200),
  zeuge            text check (zeuge is null or length(zeuge) <= 200),
  erste_hilfe      boolean not null,
  arbeitsunfaehig  boolean not null,
  foto_datei       text check (foto_datei is null or length(foto_datei) <= 200),
  krank_antrag_id  text check (krank_antrag_id is null or length(krank_antrag_id) <= 200),
  gemeldet_am      timestamptz not null default now(),
  archiviert_am    timestamptz
);
create index if not exists arbeitsunfaelle_profil_idx on public.arbeitsunfaelle (profil, unfall_am desc);
comment on table public.arbeitsunfaelle is
  'T01 (12.11.2026) : Verbandbuch — die Arbeitsunfälle, vom Mitarbeiter selbst gemeldet. Nur über RPC (arbeitsunfall_melden, arbeitsunfaelle_eigene, verbandbuch_lesen). Gesundheitsdaten (Art. 9 DSGVO) : kein anderes Profil liest sie. Nie löschen, archivieren.';
alter table public.arbeitsunfaelle enable row level security;
revoke all on public.arbeitsunfaelle from public, anon, authenticated;
grant all on public.arbeitsunfaelle to service_role;

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('arbeitsunfaelle', 'betrieb',
   'T01 (12.11.2026) : Verbandbuch, die Arbeitsunfälle des Betriebs, vom Mitarbeiter gemeldet. Saisie du quotidien : part avec la sortie d usine.',
   null, 0)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

-- ② ---------------------------------------------------------------------------
do $do$
declare
  v_erster boolean := true;
begin
  if to_regclass('public.rechte_katalog') is not null then
    v_erster := not exists (select 1 from public.rechte_katalog where recht = 'lesen.verbandbuch');
    insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar) values
      ('lesen.verbandbuch', 'lesen', 'Verwaltung', 'Verbandbuch (Arbeitsunfälle) lesen und exportieren',
       'Darf das Verbandbuch lesen : alle gemeldeten Arbeitsunfälle mit Hergang, verletztem Körperteil, Erster Hilfe und Arbeitsunfähigkeit, und es als PDF exportieren. Gesundheitsdaten : nur für Verwaltung und Lohn.',
       array['master', 'chefin', 'verwaltung', 'lohn']::text[], array['master']::text[])
    on conflict (recht) do nothing;
  end if;
  if v_erster then
    insert into public.role_permissions (rolle, permission) values
      ('administrator',      'lesen.verbandbuch'),
      ('geschaeftsfuehrung', 'lesen.verbandbuch'),
      ('verwaltung',         'lesen.verbandbuch'),
      ('lohn',               'lesen.verbandbuch')
    on conflict do nothing;
  end if;
end
$do$;

-- ③ ---------------------------------------------------------------------------
create or replace function public.arbeitsunfall_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select c.value ->> 'ma:arbeitsunfall' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
comment on function public.arbeitsunfall_an() is
  'T01 : read_from["ma:arbeitsunfall"] = "an". Absent = AUS : jede Arbeitsunfall-RPC lehnt ab.';
revoke all on function public.arbeitsunfall_an() from public, anon;
grant execute on function public.arbeitsunfall_an() to authenticated, service_role;

-- Le Mitarbeiter qui appelle : un compte MA actif, avec SA fiche. Sinon 42501.
create or replace function public.arbeitsunfall_ich()
returns table (profil uuid, ma_id text, ma_name text)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
begin
  if not public.arbeitsunfall_an() then
    raise exception 'Arbeitsunfall-Meldung ist ausgeschaltet' using errcode = '42501';
  end if;
  if ich is null or not public.team_ma_konto(ich) then
    raise exception 'Keine Berechtigung — einen Arbeitsunfall meldet der Mitarbeiter selbst' using errcode = '42501';
  end if;
  return query
    select p.id, p.mitarbeiter_id, p.name from public.profiles p
     where p.id = ich and nullif(btrim(coalesce(p.mitarbeiter_id, '')), '') is not null;
  if not found then
    raise exception 'Keine Berechtigung — dein Konto ist mit keinem Mitarbeiter verbunden' using errcode = '42501';
  end if;
end;
$$;
revoke execute on function public.arbeitsunfall_ich() from public, anon, authenticated;
grant execute on function public.arbeitsunfall_ich() to service_role;

-- ④ ---------------------------------------------------------------------------
create or replace function public.arbeitsunfall_melden(
  p_id uuid, p_unfall_am timestamptz, p_baustelle text, p_hergang text, p_koerperteil text,
  p_zeuge text default null, p_erste_hilfe boolean default null, p_arbeitsunfaehig boolean default null,
  p_foto_datei text default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me record;
  alt public.arbeitsunfaelle;
  neu public.arbeitsunfaelle;
begin
  select * into me from public.arbeitsunfall_ich();
  if p_id is null then raise exception 'Eingabe ungültig — keine Meldungs-Id' using errcode = '22023'; end if;
  select * into alt from public.arbeitsunfaelle a where a.id = p_id;
  if found then
    if alt.profil <> me.profil then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
    return to_jsonb(alt);   -- le même envoi rejoué : la déclaration déjà posée, pas une seconde
  end if;
  if p_unfall_am is null then raise exception 'Wann ist es passiert? Datum und Uhrzeit fehlen' using errcode = '22023'; end if;
  if p_unfall_am > now() + interval '10 minutes' then
    raise exception 'Der Unfall liegt in der Zukunft — bitte Datum und Uhrzeit prüfen' using errcode = '22023';
  end if;
  if nullif(btrim(coalesce(p_baustelle, '')), '') is null then raise exception 'Auf welcher Baustelle? Baustelle fehlt' using errcode = '22023'; end if;
  if nullif(btrim(coalesce(p_hergang, '')), '') is null then raise exception 'Was ist passiert? Bitte kurz beschreiben' using errcode = '22023'; end if;
  if nullif(btrim(coalesce(p_koerperteil, '')), '') is null then raise exception 'Welcher Körperteil ist verletzt?' using errcode = '22023'; end if;
  if p_erste_hilfe is null then raise exception 'Erste Hilfe geleistet? Bitte Ja oder Nein' using errcode = '22023'; end if;
  if p_arbeitsunfaehig is null then raise exception 'Arbeitsunfähig? Bitte Ja oder Nein' using errcode = '22023'; end if;
  insert into public.arbeitsunfaelle (id, profil, ma_id, ma_name, unfall_am, baustelle, hergang, koerperteil,
                                      zeuge, erste_hilfe, arbeitsunfaehig, foto_datei)
  values (p_id, me.profil, me.ma_id, me.ma_name, p_unfall_am, btrim(p_baustelle), btrim(p_hergang), btrim(p_koerperteil),
          nullif(btrim(coalesce(p_zeuge, '')), ''), p_erste_hilfe, p_arbeitsunfaehig, nullif(btrim(coalesce(p_foto_datei, '')), ''))
  returning * into neu;
  return to_jsonb(neu);
end;
$$;
revoke execute on function public.arbeitsunfall_melden(uuid, timestamptz, text, text, text, text, boolean, boolean, text) from public, anon;
grant execute on function public.arbeitsunfall_melden(uuid, timestamptz, text, text, text, text, boolean, boolean, text) to authenticated, service_role;

create or replace function public.arbeitsunfall_krank_verknuepfen(p_id uuid, p_antrag text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me record;
  neu public.arbeitsunfaelle;
begin
  select * into me from public.arbeitsunfall_ich();
  if nullif(btrim(coalesce(p_antrag, '')), '') is null then raise exception 'Eingabe ungültig — keine Krankmeldung' using errcode = '22023'; end if;
  update public.arbeitsunfaelle a set krank_antrag_id = btrim(p_antrag)
   where a.id = p_id and a.profil = me.profil and a.archiviert_am is null
  returning * into neu;
  if not found then raise exception 'Diese Unfallmeldung gibt es nicht' using errcode = '42501'; end if;
  return to_jsonb(neu);
end;
$$;
revoke execute on function public.arbeitsunfall_krank_verknuepfen(uuid, text) from public, anon;
grant execute on function public.arbeitsunfall_krank_verknuepfen(uuid, text) to authenticated, service_role;

create or replace function public.arbeitsunfaelle_eigene()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  me record;
begin
  select * into me from public.arbeitsunfall_ich();
  return coalesce((select jsonb_agg(to_jsonb(a) order by a.unfall_am desc)
                     from public.arbeitsunfaelle a where a.profil = me.profil and a.archiviert_am is null), '[]'::jsonb);
end;
$$;
revoke execute on function public.arbeitsunfaelle_eigene() from public, anon;
grant execute on function public.arbeitsunfaelle_eigene() to authenticated, service_role;

create or replace function public.verbandbuch_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.arbeitsunfall_an() then
    raise exception 'Arbeitsunfall-Meldung ist ausgeschaltet' using errcode = '42501';
  end if;
  if auth.uid() is null or not public.hat_recht_fuer(auth.uid(), 'lesen.verbandbuch') then
    raise exception 'Keine Berechtigung — das Verbandbuch lesen nur Verwaltung und Lohn' using errcode = '42501';
  end if;
  return coalesce((select jsonb_agg(to_jsonb(a) order by a.unfall_am desc)
                     from public.arbeitsunfaelle a where a.archiviert_am is null), '[]'::jsonb);
end;
$$;
revoke execute on function public.verbandbuch_lesen() from public, anon;
grant execute on function public.verbandbuch_lesen() to authenticated, service_role;
