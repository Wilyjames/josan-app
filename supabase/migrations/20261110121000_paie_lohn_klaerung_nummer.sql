-- =============================================================================
-- paie E3 (10.11.2026) · 20261110121000 — LE NUMÉRO « K-AAAA-MM-NNN » D'UN CAS DE
-- LOHN-KLÄRUNG, ATTRIBUÉ PAR LE SERVEUR. ÉCRITE, NON POSÉE (staging puis
-- production sur phrase du propriétaire) ; inscrite « ausstehend » au manifeste.
-- =============================================================================
-- MESURÉ : le numéro naît chez le client (src/modules/lohn/klaerung.js,
--   naechsteNummer = le plus haut du mois + 1, lu dans SA copie de la liste).
--   Aujourd'hui deux naissances simultanées ne font pas de doublon uniquement
--   parce que le domaine state:lohnklaerung est à gardien unique (la seconde
--   écriture est refusée). Le jour où ce gardien s'affine, ou pour deux
--   appareils hors ligne, deux cas du même mois recevraient le même K-…-NNN.
-- CE QUE CETTE MIGRATION POSE (rien d'autre) :
--  ① public.lohn_klaerung_nummern (monat, fall_id, lauf, angelegt) : clé fall_id ;
--    (monat, lauf) unique ; RLS SANS policy ; revoke all ; classe betrieb.
--  ② public.lohn_klaerung_nummer_vergeben(p_fall_id text, p_monat text) → text :
--    · sans session, compte inactif, Testkonto, sans droit lohn.write : NULL
--      (le client garde alors SON numéro — repli, comme avant) ;
--    · p_monat hors « AAAA-MM » (ou « 0000-00 ») ou p_fall_id vide : NULL ;
--    · le même fall_id rend TOUJOURS le même numéro (rejeu, double clic) ;
--    · sinon : sous verrou par mois (pg_advisory_xact_lock), le suivant de
--      max(numéros déjà dans la table, numéros déjà portés par les cas de
--      state:lohnklaerung pour ce mois) — un numéro né chez un client (avant la
--      pose, ou par repli) n'est donc jamais redonné.
--    La valeur de state:lohnklaerung n'est JAMAIS écrite ici : le client y range
--    le numéro reçu, par sa porte habituelle.
-- AUCUNE donnée réécrite, aucun DELETE, aucune policy, aucun droit ajouté ni
-- retiré (la fonction demande le droit EXISTANT lohn.write).
--
-- Banc : src/__tests__/paie-1011/lohn-klaerung-nummer-pglite.test.js
--
-- ROLLBACK (rejouable ; le client retombe sur son numéro local) :
--   drop function if exists public.lohn_klaerung_nummer_vergeben(text, text);
--   drop table if exists public.lohn_klaerung_nummern;
--   delete from public.tabellen_klassen where tabelle = 'lohn_klaerung_nummern';
-- =============================================================================

create table if not exists public.lohn_klaerung_nummern (
  monat    text not null check (monat ~ '^\d{4}-\d{2}$'),
  fall_id  text not null check (fall_id <> ''),
  lauf     integer not null check (lauf > 0),
  angelegt timestamptz not null default now(),
  primary key (fall_id),
  unique (monat, lauf)
);
comment on table public.lohn_klaerung_nummern is
  'paie E3 · 121000 : le numéro K-<monat>-<lauf> de chaque cas de Lohn-Klärung, attribué par lohn_klaerung_nummer_vergeben(). Insert-only.';
alter table public.lohn_klaerung_nummern enable row level security;
revoke all on public.lohn_klaerung_nummern from public, anon, authenticated, service_role;
insert into public.tabellen_klassen (tabelle, klasse, begruendung) values
  ('lohn_klaerung_nummern', 'betrieb', 'paie E3 · 121000 : le numéro lisible K-<mois>-<n> des cas de Lohn-Klärung, attribué par le serveur (pas une copie du KV).')
on conflict (tabelle) do nothing;

create or replace function public.lohn_klaerung_nummer_vergeben(p_fall_id text, p_monat text)
returns text
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_uid   uuid := auth.uid();
  v_p     record;
  v_id    text := btrim(coalesce(p_fall_id, ''));
  v_monat text := btrim(coalesce(p_monat, ''));
  v_w     jsonb;
  v_lauf  integer;
  v_wert  integer := 0;
  v_tab   integer := 0;
begin
  if v_uid is null or v_id = '' or v_monat !~ '^\d{4}-\d{2}$' then return null; end if;
  select pr.email, pr.aktiv into v_p from public.profiles pr where pr.id = v_uid;
  if not found or v_p.aktiv is not true or public.ist_testkonto(v_p.email) then return null; end if;
  if not public.authorize('lohn.write') then return null; end if;

  -- le même cas : le même numéro (avant le verrou — la lecture seule ne bloque personne)
  select k.lauf, k.monat into v_lauf, v_monat from public.lohn_klaerung_nummern k where k.fall_id = v_id;
  if found then return 'K-' || v_monat || '-' || lpad(v_lauf::text, 3, '0'); end if;
  v_monat := btrim(p_monat);

  perform pg_advisory_xact_lock(hashtextextended('lohn_klaerung_nummer|' || v_monat, 0));
  select k.lauf into v_lauf from public.lohn_klaerung_nummern k where k.fall_id = v_id;
  if found then return 'K-' || v_monat || '-' || lpad(v_lauf::text, 3, '0'); end if;

  -- le plancher : les numéros que les cas portent DÉJÀ (nés chez un client)
  begin
    v_w := (select s.value from public.app_state s where s.key = 'state:lohnklaerung')::jsonb;
  exception when others then v_w := null;
  end;
  if jsonb_typeof(v_w) = 'array' then
    select coalesce(max(substring(e ->> 'nummer' from '^K-\d{4}-\d{2}-(\d{3,9})$')::integer), 0) into v_wert
      from jsonb_array_elements(v_w) a(e)
     where jsonb_typeof(a.e) = 'object'
       and (a.e ->> 'nummer') ~ ('^K-' || v_monat || '-\d{3,9}$');
  end if;
  select coalesce(max(k.lauf), 0) into v_tab from public.lohn_klaerung_nummern k where k.monat = v_monat;
  v_lauf := greatest(v_wert, v_tab) + 1;
  insert into public.lohn_klaerung_nummern (monat, fall_id, lauf) values (v_monat, v_id, v_lauf);
  return 'K-' || v_monat || '-' || lpad(v_lauf::text, 3, '0');
end $function$;
revoke all on function public.lohn_klaerung_nummer_vergeben(text, text) from public, anon, service_role;
grant execute on function public.lohn_klaerung_nummer_vergeben(text, text) to authenticated;
comment on function public.lohn_klaerung_nummer_vergeben(text, text) is
  'paie E3 · 121000 : rend le numéro K-<monat>-<NNN> d''un cas de Lohn-Klärung (idempotent par fall_id, verrou par mois, plancher = numéros déjà portés par state:lohnklaerung) ; NULL sans session, compte inactif, Testkonto ou sans lohn.write.';

do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end $probe$;
