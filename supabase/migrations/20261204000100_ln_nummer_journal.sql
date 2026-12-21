-- =============================================================================
-- 20261204000100_ln_nummer_journal.sql — M9 (04.12.2026), lot « of1-nummer » (demande M3, avant d'allumer la clé).
-- Clé ln:projekt_buero_1203 (AUS). 20261203004300 n'est PAS modifiée (son tirage est redéfini ici, create or replace).
-- =============================================================================
-- TROUS ACCEPTÉS (décision M3 04.12) : le numéro identifie le LN, ce n'est pas une facture. Mais CHAQUE tirage est
--  journalisé : projet, année, n, qui (auth.uid()), quand, et le LN qui l'a reçu — ou « perdu » (ln_id null).
--  Aujourd'hui un numéro se perd si la naissance du LN échoue après le tirage (ablage.js:682), ou si lnb / chefin /
--  master appellent ln_nummer_ziehen directement : le journal le dit, il ne l'empêche pas.
--
-- CE QUE POSE CE FICHIER :
--  ① public.ln_nummer_journal (projekt_key, jahr, n, gezogen_von uuid, gezogen_am timestamptz, ln_id text null),
--    clé primaire (projekt_key, jahr, n). RLS activée, AUCUNE policy ; revoke all à public, anon, authenticated ;
--    select au service_role (le motif de ln_nummer_zaehler). Classe « betrieb ».
--  ② public.ln_nummer_ziehen(text, integer) REDÉFINIE : le corps de 20261203004300 À L'IDENTIQUE, plus UN insert dans
--    le journal (ln_id null) juste après le compteur, dans la même transaction (un tirage refusé n'écrit ni l'un ni
--    l'autre). Mêmes droits (EXECUTE authenticated, service_role).
--  ③ public.ln_nummer_zuordnen(p_projekt_key text, p_jahr integer, p_n integer, p_ln_id text) returns boolean —
--    SECURITY DEFINER, search_path vide. Clé AUS → 55000 ; sans session ou sans hat_recht('schreiben.ln') → 42501 ;
--    forme → 22023 ; numéro jamais tiré → P0002. Pose ln_id SEULEMENT s'il est nul ; même ln_id → true (idempotent) ;
--    un AUTRE ln_id → 23505 (un numéro ne passe jamais d'un LN à un autre). Droits comme ln_nummer_ziehen.
--  ④ public.ln_nummer_verloren(p_projekt_key text default null, p_jahr integer default null) — lecture seule,
--    SECURITY DEFINER, search_path vide, Leitung seule (hat_recht('sonder.vollzugriff'), sinon 42501 ; AUS → 55000) :
--    les tirages dont ln_id est nul (= « perdu » ; un tirage de quelques secondes peut être une naissance en cours).
--  La clé est lue en ligne (même expression que ln_nummer_an()) : ③ et ④ répondent 55000 même si l'inverse de
--  20261203004300 a déjà retiré ln_nummer_an().
--  DONNÉES : aucune ligne existante modifiée ; aucun DELETE/DROP/TRUNCATE. Aucun déclencheur (Probe inchangée).
--  REJOUABLE : oui (if not exists, create or replace, on conflict).
--  FICHE : docs/schalter/ln-projekt-buero-1203.md. BANC : src/modules/ln/__tests__/of1-ln-nummer-journal-pglite.test.js
--
-- INVERSE (supabase/rollback/20261204000100_ln_nummer_journal_inverse.sql, JAMAIS JOUÉ D'OFFICE, acte de M3) :
--   refuse 55000 tant que la clé est « an » ; retire ③ et ④ ; remet le corps de ln_nummer_ziehen de 20261203004300
--   à l'identique ; la TABLE ① et ses lignes RESTENT (données).
-- =============================================================================

-- ① le journal ----------------------------------------------------------------------------------------------
create table if not exists public.ln_nummer_journal (
  projekt_key  text not null check (projekt_key ~ '^[A-Za-z0-9_.:-]{1,80}$'),
  jahr         int  not null check (jahr between 2000 and 2999),
  n            int  not null check (n > 0),
  gezogen_von  uuid,
  gezogen_am   timestamptz not null default now(),
  ln_id        text check (ln_id is null or length(ln_id) between 1 and 200),
  primary key (projekt_key, jahr, n)
);
comment on table public.ln_nummer_journal is
  'OF-1 (04.12.2026) : chaque numéro de LN tiré (projet, année, n, qui, quand) et le LN qui l''a reçu ; ln_id null = perdu. Écrit par ln_nummer_ziehen et ln_nummer_zuordnen seules.';
alter table public.ln_nummer_journal enable row level security;
revoke all on table public.ln_nummer_journal from public, anon, authenticated;
grant select on table public.ln_nummer_journal to service_role;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('ln_nummer_journal', 'betrieb',
       'OF-1 (04.12.2026) : le journal des numéros de LN tirés (qui, quand, LN reçu ou perdu). Suit la saisie, part avec la sortie d usine.',
       null, 1)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;

-- ② le tirage : corps de 20261203004300 + le journal ---------------------------------------------------------
create or replace function public.ln_nummer_ziehen(p_projekt_key text, p_jahr integer)
returns integer
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_ok boolean := false;
  v_n  integer;
  v_s  record;
  v_j  jsonb;
begin
  if not public.ln_nummer_an() then
    raise exception 'Diese Funktion ist noch nicht freigeschaltet (ln:projekt_buero_1203)' using errcode = '55000';
  end if;
  if auth.uid() is null then
    raise exception 'ln_nummer_ziehen: nicht angemeldet' using errcode = '42501';
  end if;
  if not coalesce(public.hat_recht('schreiben.ln'), false) then
    raise exception 'ln_nummer_ziehen: kein Schreibrecht auf die Leistungsnachweise' using errcode = '42501';
  end if;
  if p_projekt_key is null or p_projekt_key !~ '^[A-Za-z0-9_.:-]{1,80}$' then
    raise exception 'ln_nummer_ziehen: Projekt ungültig' using errcode = '22023';
  end if;
  if p_jahr is null or p_jahr < 2000 or p_jahr > 2999 then
    raise exception 'ln_nummer_ziehen: Jahr ungültig (%)', p_jahr using errcode = '22023';
  end if;
  for v_s in select s.value from public.app_state s where s.key in ('state:projekte', 'demo:state:projekte') loop
    begin
      v_j := v_s.value::jsonb;
    exception when others then
      v_j := null;
    end;
    if v_j is not null and jsonb_typeof(v_j) = 'array' and exists (
         select 1 from jsonb_array_elements(v_j) e(p)
          where jsonb_typeof(e.p) = 'object' and e.p ->> 'id' = p_projekt_key
            and e.p ->> 'ln_modus' = 'infrago_buero'
            and jsonb_typeof(e.p -> 'ln_buchstabe') = 'string' and e.p ->> 'ln_buchstabe' ~ '^[A-Z]$') then
      v_ok := true;
    end if;
  end loop;
  if not v_ok then
    raise exception 'ln_nummer_ziehen: kein Büro-Projekt mit Buchstabe (%)', p_projekt_key using errcode = 'P0002';
  end if;
  insert into public.ln_nummer_zaehler as z (projekt_key, jahr, n)
  values (p_projekt_key, p_jahr, 1)
  on conflict (projekt_key, jahr) do update set n = z.n + 1, geaendert_am = now()
  returning z.n into v_n;
  insert into public.ln_nummer_journal (projekt_key, jahr, n, gezogen_von)   -- 04.12 : chaque tirage journalisé (ln_id null = pas encore reçu)
  values (p_projekt_key, p_jahr, v_n, auth.uid());
  return v_n;
end
$function$;
revoke all on function public.ln_nummer_ziehen(text, integer) from public, anon;
grant execute on function public.ln_nummer_ziehen(text, integer) to authenticated, service_role;
comment on function public.ln_nummer_ziehen(text, integer) is
  'OF-1 (03.12.2026 ; journal 04.12) : tire le numéro de LN suivant d''un projet Büro pour une année (1, 2, …), atomique, jamais réutilisé, journalisé dans ln_nummer_journal. Clé ln:projekt_buero_1203 (AUS = 55000).';

-- ③ le numéro reçu par un LN ---------------------------------------------------------------------------------
create or replace function public.ln_nummer_zuordnen(p_projekt_key text, p_jahr integer, p_n integer, p_ln_id text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_alt text;
begin
  if coalesce((select c.value ->> 'ln:projekt_buero_1203' from public.app_config c where c.key = 'read_from'), '') <> 'an' then
    raise exception 'Diese Funktion ist noch nicht freigeschaltet (ln:projekt_buero_1203)' using errcode = '55000';
  end if;
  if auth.uid() is null then
    raise exception 'ln_nummer_zuordnen: nicht angemeldet' using errcode = '42501';
  end if;
  if not coalesce(public.hat_recht('schreiben.ln'), false) then
    raise exception 'ln_nummer_zuordnen: kein Schreibrecht auf die Leistungsnachweise' using errcode = '42501';
  end if;
  if p_projekt_key is null or p_projekt_key !~ '^[A-Za-z0-9_.:-]{1,80}$'
     or p_jahr is null or p_jahr < 2000 or p_jahr > 2999 or p_n is null or p_n < 1
     or p_ln_id is null or length(p_ln_id) < 1 or length(p_ln_id) > 200 or p_ln_id <> btrim(p_ln_id) then
    raise exception 'ln_nummer_zuordnen: Angaben ungültig' using errcode = '22023';
  end if;
  -- la ligne est verrouillée : deux LN ne peuvent pas recevoir le même numéro
  select j.ln_id into v_alt from public.ln_nummer_journal j
   where j.projekt_key = p_projekt_key and j.jahr = p_jahr and j.n = p_n
   for update;
  if not found then
    raise exception 'ln_nummer_zuordnen: Nummer nie gezogen (% % %)', p_projekt_key, p_jahr, p_n using errcode = 'P0002';
  end if;
  if v_alt is null then
    update public.ln_nummer_journal j set ln_id = p_ln_id
     where j.projekt_key = p_projekt_key and j.jahr = p_jahr and j.n = p_n;
    return true;
  end if;
  if v_alt = p_ln_id then
    return true;                                   -- idempotent
  end if;
  raise exception 'ln_nummer_zuordnen: Nummer schon einem anderen LN zugeordnet (% % %)', p_projekt_key, p_jahr, p_n
    using errcode = '23505', hint = 'ln:projekt_buero_1203';
end
$function$;
revoke all on function public.ln_nummer_zuordnen(text, integer, integer, text) from public, anon;
grant execute on function public.ln_nummer_zuordnen(text, integer, integer, text) to authenticated, service_role;
comment on function public.ln_nummer_zuordnen(text, integer, integer, text) is
  'OF-1 (04.12.2026) : inscrit au journal le LN qui a reçu un numéro tiré ; seulement si ln_id est nul (même LN = true, autre LN = 23505). Clé ln:projekt_buero_1203 (AUS = 55000), schreiben.ln (42501).';

-- ④ les numéros perdus, pour la Leitung (lecture seule) -------------------------------------------------------
create or replace function public.ln_nummer_verloren(p_projekt_key text default null, p_jahr integer default null)
returns table (projekt_key text, jahr integer, n integer, gezogen_von uuid, gezogen_am timestamptz)
language plpgsql
stable
security definer
set search_path = ''
as $function$
begin
  if coalesce((select c.value ->> 'ln:projekt_buero_1203' from public.app_config c where c.key = 'read_from'), '') <> 'an' then
    raise exception 'Diese Funktion ist noch nicht freigeschaltet (ln:projekt_buero_1203)' using errcode = '55000';
  end if;
  if auth.uid() is null or not coalesce(public.hat_recht('sonder.vollzugriff'), false) then
    raise exception 'ln_nummer_verloren: nur die Leitung' using errcode = '42501';
  end if;
  return query
    select j.projekt_key, j.jahr, j.n, j.gezogen_von, j.gezogen_am
      from public.ln_nummer_journal j
     where j.ln_id is null
       and (p_projekt_key is null or j.projekt_key = p_projekt_key)
       and (p_jahr is null or j.jahr = p_jahr)
     order by j.projekt_key, j.jahr, j.n;
end
$function$;
revoke all on function public.ln_nummer_verloren(text, integer) from public, anon;
grant execute on function public.ln_nummer_verloren(text, integer) to authenticated, service_role;
comment on function public.ln_nummer_verloren(text, integer) is
  'OF-1 (04.12.2026) : les numéros de LN tirés qu''aucun LN n''a reçus (ln_id null = perdu), lecture seule, Leitung seule (sonder.vollzugriff, 42501). Clé ln:projekt_buero_1203 (AUS = 55000).';
