-- =============================================================================
-- 20261203004300_ln_nummer.sql — M9 (03.12.2026), lot OF-1 « Offenbach », tranche DB : le NUMÉRO de LN par lettre de projet.
-- Spec : bus travail/M3/OFFENBACH-LN-MAIL-1203.md (OF-1). Clé ln:projekt_buero_1203 (AUS). 20261203000700 n'est PAS modifiée.
-- =============================================================================
-- LE NUMÉRO : « <Lettre>-<AAAA>-<NNNN> » (ex. F-2026-0001). Le compteur est PAR PROJET et PAR ANNÉE, tiré à la
--  préparation du LN, jamais réutilisé (il ne fait que monter ; l'inverse le garde), sans doublon sous concurrence
--  (un seul INSERT … ON CONFLICT DO UPDATE … RETURNING : la ligne (projet, année) est verrouillée le temps du tirage).
--  Le serveur rend l'ENTIER ; le client compose la chaîne (src/modules/ln/lnNummer.js, lnNummerFormat) avec la lettre
--  du projet et la garde SUR LE LN (rec.lnNummer) : une nouvelle version du LN garde son numéro, elle n'en tire pas.
--
-- CE QUE POSE CE FICHIER (rien d'existant redéfini) :
--  ① public.ln_nummer_zaehler (projekt_key text, jahr int, n int) — clé primaire (projekt_key, jahr), n = le dernier
--    numéro donné. RLS activée, AUCUNE policy ; revoke all à public, anon, authenticated ; select au service_role
--    (le motif de nummern_zaehler, 20261111107000). Seule la fonction ③ y écrit. Classe « betrieb ».
--  ② public.ln_nummer_an() — la clé canonique read_from["ln:projekt_buero_1203"] = 'an' (seul « an » allume).
--  ③ public.ln_nummer_ziehen(p_projekt_key text, p_jahr integer) returns integer — SECURITY DEFINER, search_path vide :
--     · clé AUS → 55000, avant toute lecture, rien n'est écrit ;
--     · sans session (auth.uid() nul) ou sans le droit d'écrire les LN (hat_recht('schreiben.ln'), le droit
--       d'aujourd'hui du bereich Leistungsnachweise : aucun droit neuf ; le Mitarbeiter ne l'a pas) → 42501 ;
--     · projet hors forme, année hors 2000..2999 → 22023 ;
--     · le projet doit être un projet Büro (ln_modus = 'infrago_buero') portant une lettre A–Z (ln_buchstabe) dans
--       state:projekte (ou demo:state:projekte) → sinon P0002 ;
--     · puis insert … on conflict (projekt_key, jahr) do update set n = n + 1 returning n.
--     EXECUTE : revoke all à public, anon ; grant à authenticated, service_role (le motif de nummer_ziehen).
--  ④ LA LETTRE DU PROJET : champ ln_buchstabe du projet dans state:projekte (là où vit ln_modus). Garde NEUVE
--     trg_18e_ln_buchstabe (BEFORE INSERT OR UPDATE sur app_state, clés state:projekte / demo:state:projekte, DEFINER,
--     search_path vide), qui étend la règle de trg_18d à la lettre, sans toucher trg_18d :
--     · hors Leitung (hat_recht('sonder.vollzugriff')), poser / changer / vider la lettre d'un projet → 42501 ;
--     · une lettre posée ou changée doit être UNE majuscule A–Z (chaîne) → sinon 22023 ;
--     · deux projets Büro (ln_modus = 'infrago_buero', archivés compris : leurs numéros existent) avec la même lettre
--       → 23505 (seul un doublon NEUF est refusé : un doublon déjà présent avant l'écriture ne bloque pas le reste) ;
--     · chemin rapide : ni avant ni après ne nomme « ln_buchstabe » → rien n'est parsé (= toutes les écritures
--       d'aujourd'hui) ; le service (sans claims authenticated/anon) n'est pas jugé ; valeur illisible : jugée ailleurs.
--     La garde ne lit pas la clé (elle protège aussi sous AUS, et personne n'écrit ce champ aujourd'hui).
--  ⑤ LA GARDE LEITUNG DE 20261203000700 (app_state_ln_projekt_buero_felder, trg_18d) est REDÉFINIE ici (create or
--     replace ; 20261203000700 intact) pour couvrir un 3e champ, nachtragModell (boolean, absent = false ; accord
--     M3/M11) : hors Leitung, le changer → 42501, comme ln_modus. Message générique « Nur die Leitung stellt … ein ».
--  PROBE : un BEFORE de plus sur app_state → dokumente_probe_wachen_angleichen() à la fin (règle de 20261103171100).
--  DONNÉES : aucune ligne existante modifiée ; aucun DELETE/DROP/TRUNCATE. VERROU : create table/function/trigger, bref.
--  REJOUABLE : oui (if not exists, create or replace, drop trigger if exists, on conflict).
--  FICHE : docs/schalter/ln-projekt-buero-1203.md. BANCS : src/modules/ln/__tests__/of1-ln-nummer-*.test.js
--
-- INVERSE (supabase/rollback/20261203004300_ln_nummer_inverse.sql, JAMAIS JOUÉ D'OFFICE, acte de M3) :
--   refuse 55000 tant que read_from["ln:projekt_buero_1203"] = 'an' ; puis retire la garde trg_18e (Probe réalignée)
--   et les fonctions ②③, et remet le corps de app_state_ln_projekt_buero_felder de 20261203000700 à l'identique ; la TABLE ① et ses compteurs RESTENT (un numéro donné ne doit jamais revenir).
-- =============================================================================

-- ① le compteur ---------------------------------------------------------------------------------------------
create table if not exists public.ln_nummer_zaehler (
  projekt_key  text not null check (projekt_key ~ '^[A-Za-z0-9_.:-]{1,80}$'),
  jahr         int  not null check (jahr between 2000 and 2999),
  n            int  not null check (n > 0),
  geaendert_am timestamptz not null default now(),
  primary key (projekt_key, jahr)
);
comment on table public.ln_nummer_zaehler is
  'OF-1 (03.12.2026) : le dernier numéro de LN donné par (projet, année). Écrit par ln_nummer_ziehen seule ; ne descend jamais.';
alter table public.ln_nummer_zaehler enable row level security;
revoke all on table public.ln_nummer_zaehler from public, anon, authenticated;
grant select on table public.ln_nummer_zaehler to service_role;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('ln_nummer_zaehler', 'betrieb',
       'OF-1 (03.12.2026) : le dernier numéro de LN par projet et par année. Suit la saisie, part avec la sortie d usine.',
       null, 1)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;

-- ② la clé --------------------------------------------------------------------------------------------------
create or replace function public.ln_nummer_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select c.value ->> 'ln:projekt_buero_1203' from public.app_config c where c.key = 'read_from'), '') = 'an';
$$;
revoke all on function public.ln_nummer_an() from public, anon, authenticated;
grant execute on function public.ln_nummer_an() to service_role;

-- ③ le tirage -----------------------------------------------------------------------------------------------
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
  return v_n;
end
$function$;
revoke all on function public.ln_nummer_ziehen(text, integer) from public, anon;
grant execute on function public.ln_nummer_ziehen(text, integer) to authenticated, service_role;
comment on function public.ln_nummer_ziehen(text, integer) is
  'OF-1 (03.12.2026) : tire le numéro de LN suivant d''un projet Büro pour une année (1, 2, …), atomique, jamais réutilisé. Clé ln:projekt_buero_1203 (AUS = 55000).';

-- ④ la garde de la lettre (state:projekte) --------------------------------------------------------------------
create or replace function public.app_state_ln_buchstabe()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_alt_text text;
  v_rolle    text;
  v_alt      jsonb;
  v_neu      jsonb;
  v_id       text;
  v_b        text;
  v_wechsel  jsonb;
begin
  if tg_op = 'UPDATE' then
    if new.value is not distinct from old.value then return new; end if;
    v_alt_text := old.value::text;
  else
    select s.value::text into v_alt_text from public.app_state s where s.key = new.key;
  end if;
  -- chemin rapide : ni avant ni après ne nomme la lettre → l'écriture d'aujourd'hui, rien n'est parsé
  if strpos(coalesce(new.value::text, ''), 'ln_buchstabe') = 0
     and strpos(coalesce(v_alt_text, ''), 'ln_buchstabe') = 0 then
    return new;
  end if;
  v_rolle := coalesce(nullif(current_setting('request.jwt.claims', true), '')::json ->> 'role', '');
  if v_rolle not in ('authenticated', 'anon') then return new; end if;   -- le service n'est pas jugé
  begin
    v_neu := new.value::jsonb;
  exception when others then
    return new;                                   -- illisible : jugé par les autres gardes
  end;
  if v_neu is null or jsonb_typeof(v_neu) <> 'array' then return new; end if;
  begin
    v_alt := v_alt_text::jsonb;
  exception when others then
    v_alt := null;
  end;
  if v_alt is null or jsonb_typeof(v_alt) <> 'array' then v_alt := '[]'::jsonb; end if;

  -- les projets dont la lettre change (posée, modifiée, vidée, ou portée par un projet neuf)
  with alt as (
    select a.e ->> 'id' as id, coalesce(a.e -> 'ln_buchstabe', 'null'::jsonb) as b
      from jsonb_array_elements(v_alt) a(e)
     where jsonb_typeof(a.e) = 'object' and coalesce(a.e ->> 'id', '') <> '')
  select coalesce(jsonb_agg(jsonb_build_object('id', coalesce(nullif(n.e ->> 'id', ''), '(ohne id)'),
                                               'b', coalesce(n.e -> 'ln_buchstabe', 'null'::jsonb))), '[]'::jsonb)
    into v_wechsel
    from jsonb_array_elements(v_neu) n(e)
    left join lateral (select x.b from alt x where x.id = n.e ->> 'id' limit 1) a on true
   where jsonb_typeof(n.e) = 'object'
     and coalesce(n.e -> 'ln_buchstabe', 'null'::jsonb) is distinct from coalesce(a.b, 'null'::jsonb);

  -- ① la Leitung seule
  if jsonb_array_length(v_wechsel) > 0 and not coalesce(public.hat_recht('sonder.vollzugriff'), false) then
    raise exception 'ln_buchstabe_verweigert: Nur die Leitung vergibt den LN-Buchstaben eines Projekts (%)', v_wechsel -> 0 ->> 'id'
      using errcode = '42501', hint = 'ln:projekt_buero_1203';
  end if;
  -- ② la forme : null, ou UNE majuscule A–Z
  select w.x ->> 'id' into v_id from jsonb_array_elements(v_wechsel) w(x)
   where w.x -> 'b' <> 'null'::jsonb and not (jsonb_typeof(w.x -> 'b') = 'string' and (w.x ->> 'b') ~ '^[A-Z]$')
   limit 1;
  if v_id is not null then
    raise exception 'ln_buchstabe_ungueltig: Der LN-Buchstabe ist ein Großbuchstabe A–Z (%)', v_id
      using errcode = '22023', hint = 'ln:projekt_buero_1203';
  end if;
  -- ③ l'unicité parmi les projets Büro : un doublon NEUF est refusé
  with neu as (
    select n.e ->> 'ln_buchstabe' as b from jsonb_array_elements(v_neu) n(e)
     where jsonb_typeof(n.e) = 'object' and n.e ->> 'ln_modus' = 'infrago_buero' and jsonb_typeof(n.e -> 'ln_buchstabe') = 'string'
     group by 1 having count(*) > 1),
  alt as (
    select a.e ->> 'ln_buchstabe' as b from jsonb_array_elements(v_alt) a(e)
     where jsonb_typeof(a.e) = 'object' and a.e ->> 'ln_modus' = 'infrago_buero' and jsonb_typeof(a.e -> 'ln_buchstabe') = 'string'
     group by 1 having count(*) > 1)
  select neu.b into v_b from neu where neu.b not in (select alt.b from alt) limit 1;
  if v_b is not null then
    raise exception 'ln_buchstabe_doppelt: Der LN-Buchstabe % ist schon einem anderen Büro-Projekt zugeordnet', v_b
      using errcode = '23505', hint = 'ln:projekt_buero_1203';
  end if;
  return new;
end
$function$;
revoke all on function public.app_state_ln_buchstabe() from public, anon, authenticated;
comment on function public.app_state_ln_buchstabe() is
  'OF-1 (03.12.2026) : sur state:projekte / demo:state:projekte, seule la Leitung (hat_recht sonder.vollzugriff) pose la lettre ln_buchstabe d''un projet (42501), une majuscule A–Z (22023), unique parmi les projets Büro (23505). Tout le reste passe comme avant.';

drop trigger if exists trg_18e_ln_buchstabe on public.app_state;
create trigger trg_18e_ln_buchstabe
  before insert or update on public.app_state
  for each row
  when (new.key in ('state:projekte', 'demo:state:projekte'))
  execute function public.app_state_ln_buchstabe();

-- ⑤ la garde Leitung de 20261203000700 étendue à un 3e champ : nachtragModell (boolean ; absent = false) ----------
--  Accord M3 / M11 (03.12) : même règle que ln_modus — hors Leitung (sonder.vollzugriff), poser / changer / vider
--  nachtragModell d'un projet → 42501. Absent, null et false sont la MÊME valeur (aucun refus pour un « false » explicite).
--  20261203000700 n'est pas modifié : sa fonction est redéfinie ici (create or replace), déclencheur trg_18d inchangé ;
--  l'inverse de ce fichier remet le corps de 20261203000700 à l'identique. Aucun écran ici (M11 porte le réglage).
create or replace function public.app_state_ln_projekt_buero_felder()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_alt_text text;
  v_rolle    text;
  v_alt      jsonb;
  v_neu      jsonb;
  v_id       text;
begin
  if tg_op = 'UPDATE' then
    if new.value is not distinct from old.value then return new; end if;
    v_alt_text := old.value::text;
  else
    select s.value::text into v_alt_text from public.app_state s where s.key = new.key;
  end if;
  -- chemin rapide : ni avant ni après ne nomme les trois champs → l'écriture d'aujourd'hui, rien n'est parsé
  if strpos(coalesce(new.value::text, ''), 'ln_modus') = 0
     and strpos(coalesce(new.value::text, ''), 'unterschrift_vor_freigabe') = 0
     and strpos(coalesce(new.value::text, ''), 'nachtragModell') = 0
     and strpos(coalesce(v_alt_text, ''), 'ln_modus') = 0
     and strpos(coalesce(v_alt_text, ''), 'unterschrift_vor_freigabe') = 0
     and strpos(coalesce(v_alt_text, ''), 'nachtragModell') = 0 then
    return new;
  end if;
  v_rolle := coalesce(nullif(current_setting('request.jwt.claims', true), '')::json ->> 'role', '');
  if v_rolle not in ('authenticated', 'anon') then return new; end if;   -- le service n'est pas jugé
  if coalesce(public.hat_recht('sonder.vollzugriff'), false) then return new; end if;   -- la Leitung
  begin
    v_neu := new.value::jsonb;
  exception when others then
    return new;                                   -- illisible : jugé par les autres gardes
  end;
  if v_neu is null or jsonb_typeof(v_neu) <> 'array' then return new; end if;
  begin
    v_alt := v_alt_text::jsonb;
  exception when others then
    v_alt := null;
  end;
  if v_alt is null or jsonb_typeof(v_alt) <> 'array' then v_alt := '[]'::jsonb; end if;
  with alt as (
    select a.e ->> 'id' as id,
           coalesce(a.e -> 'ln_modus', 'null'::jsonb) as m,
           coalesce(a.e -> 'unterschrift_vor_freigabe', 'null'::jsonb) as u,
           case when a.e -> 'nachtragModell' is null or a.e -> 'nachtragModell' = 'null'::jsonb
                then 'false'::jsonb else a.e -> 'nachtragModell' end as n
      from jsonb_array_elements(v_alt) a(e)
     where jsonb_typeof(a.e) = 'object' and coalesce(a.e ->> 'id', '') <> '')
  select coalesce(nullif(n.e ->> 'id', ''), '(ohne id)') into v_id
    from jsonb_array_elements(v_neu) n(e)
    left join lateral (select x.m, x.u, x.n from alt x where x.id = n.e ->> 'id' limit 1) a on true
   where jsonb_typeof(n.e) = 'object'
     and (coalesce(n.e -> 'ln_modus', 'null'::jsonb) is distinct from coalesce(a.m, 'null'::jsonb)
       or coalesce(n.e -> 'unterschrift_vor_freigabe', 'null'::jsonb) is distinct from coalesce(a.u, 'null'::jsonb)
       or (case when n.e -> 'nachtragModell' is null or n.e -> 'nachtragModell' = 'null'::jsonb
                then 'false'::jsonb else n.e -> 'nachtragModell' end) is distinct from coalesce(a.n, 'false'::jsonb))
   limit 1;
  if v_id is not null then
    raise exception 'ln_projekt_buero_verweigert: Nur die Leitung stellt LN-Modus, Unterschrift vor Freigabe und Nachtrag-Modell eines Projekts ein (%)', v_id
      using errcode = '42501', hint = 'ln:projekt_buero_1203';
  end if;
  return new;
end
$function$;
revoke all on function public.app_state_ln_projekt_buero_felder() from public, anon, authenticated;
comment on function public.app_state_ln_projekt_buero_felder() is
  'OF-1 (03.12.2026 ; étendue par 20261203004300) : sur state:projekte / demo:state:projekte, seule la Leitung (hat_recht sonder.vollzugriff) change ln_modus, unterschrift_vor_freigabe ou nachtragModell (absent = false) d''un projet (42501 sinon). Tout le reste passe comme avant.';

-- la Probe de la porte directe porte les mêmes BEFORE que app_state (règle de 20261103171100)
do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then   -- monde sans 20261103171100 : pas de Probe
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;
