-- =============================================================================
-- 20261204201320 · ZWILLING — LA FONCTION RESPONSABLE PAR ABLAUF (palier « Leitung » de l'escalade)
-- (M10-A13, 04.12, lot T17 ; clé zwilling:eskalation_verantwortung_1204). BROUILLON — POSÉ PAR M3 SEULEMENT, après sa revue.
-- Numéro 20261204201320 (remplace 20261204201400, minute 14 : décision M10 n° 16, à confirmer par M3 au GO). Prérequis : 20261204100050 (lot G2 : netz_eskalation_ketten(), netz_eskalation_schutz,
-- netz_eskalation_an — LUS ; netz_eskalation_ketten() reçoit UNE ligne « -- lot T17 »), 20261201001100 (netz_motor_empfaenger,
-- LU, jamais touché), 20261124210000 (tagesbericht_funktionen), 20261125270000 (tagesbericht_ablaeufe).
--
-- HIER : le palier 3 de l'escalade (« Leitung ») sonne le Träger d'UNE fonction globale (réglage leitung_funktion, défaut
--   einsatzleitung) pour TOUS les Abläufe — paie et argent compris (analyse Verteilung 04.12 §10, décision M10 n°6).
-- CE LOT : une fonction responsable PAR ABLAUF. netz_eskalation_verantwortung (ablauf_id → funktion_id | null). Pour une étape de
--   l'Ablauf A portée par la fonction F, le palier 3 sonne :
--     · sans fonction responsable réglée pour A (ou fonction archivée) : comme hier (leitung_funktion globale) ;
--     · la fonction responsable R ≠ F : le Träger du jour de R ;
--     · R = F (l'étape en retard est portée par la fonction responsable elle-même) : la Geschäftsführung (les destinataires du
--       palier 4, netz_motor_empfaenger(4, …)).
--   Le reste est celui d'hier : le même geste « erinnern » (il SONNE, ne déplace jamais le Träger, n'exécute rien), le même
--   niveau (netz_motor_stufe : paie / argent / garde-fous ≤ 1, un humain décide), les mêmes plafonds. Aucune table de paie lue.
-- LISTE BLANCHE (serveur, pas de mots) : netz_verantwortung_erlaubt(ablauf, classe) — un Ablauf que le juge en vigueur
--   (netz_reglage_schutz, par netz_eskalation_schutz(ablauf, 0)) classe « frei » sur TOUTES ses étapes : toute fonction non
--   archivée ; sinon (paie, geld, kunde, extra, neu, unbekannt, ohne_freigabe … sur UNE étape) : seulement une fonction qui porte
--   déjà une étape de CET Ablauf (« ce qui va au Lohn reste au Lohn » : l'avis ne sort pas du cercle de l'Ablauf). Refus : 22023.
--
-- UNE CLÉ read_from NEUVE, AUS (absente) : zwilling:eskalation_verantwortung_1204 — elle ne vaut qu'AVEC zwilling:eskalation_1204
--   (lot G2 : le jumeau ne reçoit la répartition que par verlauf.eskalation). AUS : les trois RPC répondent 55000 avant toute
--   lecture ; netz_eskalation_ketten() rend sa réponse d'hier À L'OCTET (la ligne « -- lot T17 » y ajoute '{}').
-- LE MOTEUR N'EST PAS REDÉFINI ICI (netz_motor_ticken : lot A5 ; netz_motor_ausfuehren : lot A14). Il lit la répartition par TROIS
--   lignes additives « -- lot T17 » (fiche docs/schalter/zwilling-eskalation-verantwortung-1204.md §Motor), à poser par leurs
--   propriétaires / l'intégration. TANT QU'ELLES MANQUENT (netz_verantwortung_motor() = false) : « Übernehmen » refuse (55000),
--   le jumeau ne reçoit rien (netz_verantwortung_marken() = '{}'), le moteur fait ce qu'il faisait hier — jamais jumeau ≠ moteur.
--
-- CE QUE CE FICHIER POSE :
--  ① netz_eskalation_verantwortung (état en vigueur) et netz_eskalation_verantwortung_versionen (une ligne par changement :
--     avant, après, qui, quand, POURQUOI, résumé chiffré du rejeu ; jamais modifiée, jamais effacée). RLS, aucune policy, tout
--     révoqué (service_role seul) ; classe « system ».
--  ② netz_verantwortung_schalter / _motor / _an / _wer (55000 puis 42501) / _erlaubt / _ziel (internes).
--  ③ netz_verantwortung_empfaenger(ablauf, funktion, tag, gestern) → uuid[] : ce que les trois lignes du moteur appellent.
--  ④ netz_verantwortung_marken() → les marques pour le jumeau : { "@verantwortung": { ablauf: funktion }, "<ablauf>#verantwortung":
--     funktion } (la seconde forme : la clé de cache du rejeu par Ablauf) ; '{}' si AUS, sans les lignes du moteur, ou sans réglage.
--  ⑤ netz_eskalation_ketten() : le corps EN VIGUEUR (20261204100050) À L'OCTET + UNE ligne « -- lot T17 » (les marques ④).
--  ⑥ RPC netz_verantwortung_lesen() / netz_verantwortung_anwenden(p_entwurf, p_grund, p_stand, p_ergebnis) /
--     netz_verantwortung_zurueck(p_version, p_grund) : 55000 (clé AUS) d'abord, 42501 (pas la Leitung), Grund 3–300, PAS
--     D'APPLICATION SANS SIMULATION (55000), forme FERMÉE, liste blanche (22023), PT409 (changé depuis), inchangé 22023.
-- 0 DELETE. SECURITY DEFINER, search_path ''. Inverse : supabase/rollback/20261204201320_netz_verantwortung_inverse.sql
-- (JAMAIS JOUÉ D'OFFICE). Bancs : src/modules/tagesbericht/__tests__/netz-verantwortung-1204-pglite.test.js,
-- src/lib/zwilling/__tests__/zwilling-verantwortung-1204-gleich-pglite.test.js
-- =============================================================================

create table if not exists public.netz_eskalation_verantwortung (
  ablauf_id     text primary key check (ablauf_id ~ '^[a-z0-9_]{2,40}$'),
  funktion_id   text check (funktion_id is null or funktion_id ~ '^[a-z0-9_]{2,40}$'),
  version       int not null check (version >= 1),
  geaendert_am  timestamptz not null default now()
);
alter table public.netz_eskalation_verantwortung enable row level security;
revoke all on public.netz_eskalation_verantwortung from public, anon, authenticated, service_role;
grant select, insert, update on public.netz_eskalation_verantwortung to service_role;

create table if not exists public.netz_eskalation_verantwortung_versionen (
  version        int primary key check (version >= 1),
  art            text not null check (art in ('anwenden', 'zurueck')),
  ablauf_id      text not null check (ablauf_id ~ '^[a-z0-9_]{2,40}$'),
  alt            text check (alt is null or alt ~ '^[a-z0-9_]{2,40}$'),
  neu            text check (neu is null or neu ~ '^[a-z0-9_]{2,40}$'),
  zurueck_auf    int,
  ergebnis       jsonb check (ergebnis is null or jsonb_typeof(ergebnis) = 'object'),
  grund          text not null check (length(btrim(grund)) between 3 and 300),
  geaendert_am   timestamptz not null default now(),
  geaendert_von  uuid,
  check ((art = 'zurueck') = (zurueck_auf is not null)),
  check (art = 'zurueck' or ergebnis is not null)
);
create index if not exists netz_eskalation_verantwortung_versionen_ablauf on public.netz_eskalation_verantwortung_versionen (ablauf_id, version desc);
alter table public.netz_eskalation_verantwortung_versionen enable row level security;
revoke all on public.netz_eskalation_verantwortung_versionen from public, anon, authenticated, service_role;
grant select, insert on public.netz_eskalation_verantwortung_versionen to service_role;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('netz_eskalation_verantwortung', 'system', 'Zwilling (04.12, Los T17) : verantwortliche Funktion je Ablauf (Stufe Leitung der Eskalation), nur über Übernehmen / Zurücksetzen.', null, 0),
      ('netz_eskalation_verantwortung_versionen', 'system', 'Zwilling (04.12, Los T17) : Versionen der verantwortlichen Funktion je Ablauf (wer, wann, warum, Simulation), nie geändert.', null, 0)
    on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();
  end if;
end
$kl$;

-- ② la clé : elle ne vaut qu'avec celle du lot G2 --------------------------------------------------------------
create or replace function public.netz_verantwortung_schalter()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  -- deux lectures séparées (une clé par expression : l'inventaire t12-etat-cible voit chaque garde), combinées par and
  select coalesce((select c.value ->> 'zwilling:eskalation_1204' = 'an' from public.app_config c where c.key = 'read_from'), false)
     and coalesce((select c.value ->> 'zwilling:eskalation_verantwortung_1204' = 'an' from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.netz_verantwortung_schalter() from public, anon, authenticated;
grant execute on function public.netz_verantwortung_schalter() to service_role;

-- le moteur lit-il la répartition ? Les trois lignes « -- lot T17 » : deux dans netz_motor_ticken (ⓕ simulation, ⓖ), une dans
-- netz_motor_ausfuehren. Sans elles, rien ne s'allume (ni Übernehmen, ni le jumeau).
create or replace function public.netz_verantwortung_motor()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select (length(p.prosrc) - length(replace(p.prosrc, 'public.netz_verantwortung_empfaenger(', ''))) / length('public.netz_verantwortung_empfaenger(') >= 2
                     from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.netz_motor_ticken()')), false)
     and coalesce((select strpos(p.prosrc, 'public.netz_verantwortung_empfaenger(') > 0
                     from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.netz_motor_ausfuehren(uuid,text)')), false);
$$;
revoke all on function public.netz_verantwortung_motor() from public, anon, authenticated;
grant execute on function public.netz_verantwortung_motor() to service_role;

create or replace function public.netz_verantwortung_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.netz_verantwortung_schalter() and public.netz_verantwortung_motor();
$$;
revoke all on function public.netz_verantwortung_an() from public, anon, authenticated;
grant execute on function public.netz_verantwortung_an() to service_role;

create or replace function public.netz_verantwortung_wer()
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.netz_verantwortung_schalter() then
    raise exception 'Die verantwortliche Funktion je Ablauf ist ausgeschaltet (zwilling:eskalation_verantwortung_1204)' using errcode = '55000';
  end if;
  if public.tagesbericht_ablauf_konto() is distinct from 'leitung' then   -- 42501 aussi si les Abläufe sont éteints
    raise exception 'Keine Berechtigung — die verantwortliche Funktion ändert die Geschäftsführung' using errcode = '42501';
  end if;
  return auth.uid();
end;
$$;
revoke all on function public.netz_verantwortung_wer() from public, anon, authenticated;
grant execute on function public.netz_verantwortung_wer() to service_role;

-- LA LISTE BLANCHE d'un Ablauf : p_schutz = netz_eskalation_schutz(ablauf, 0) (null : « frei » sur toutes ses étapes).
-- frei : toute fonction non archivée ; sinon : seulement une fonction qui porte une étape (1–8) de cet Ablauf.
create or replace function public.netz_verantwortung_erlaubt(p_ablauf text, p_schutz text)
returns text[]
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(array_agg(f.id order by f.id collate "C"), '{}'::text[])
    from public.tagesbericht_funktionen f
   where f.archiviert_am is null
     and (p_schutz is null
          or exists (select 1 from public.tagesbericht_ablaeufe a
                      cross join lateral jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s
                      where a.id = p_ablauf and (s ->> 'nr') ~ '^[1-8]$' and s ->> 'funktion_id' = f.id));
$$;
revoke all on function public.netz_verantwortung_erlaubt(text, text) from public, anon, authenticated;
grant execute on function public.netz_verantwortung_erlaubt(text, text) to service_role;

-- la fonction responsable EN VIGUEUR d'un Ablauf (null : comme hier) — une fonction archivée ne vaut plus
create or replace function public.netz_verantwortung_ziel(p_ablauf text)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select l.funktion_id from public.netz_eskalation_verantwortung l
    join public.tagesbericht_funktionen f on f.id = l.funktion_id and f.archiviert_am is null
   where l.ablauf_id = p_ablauf;
$$;
revoke all on function public.netz_verantwortung_ziel(text) from public, anon, authenticated;
grant execute on function public.netz_verantwortung_ziel(text) to service_role;

-- ③ les destinataires du palier 3 d'une étape (ablauf, fonction porteuse) : p_gestern = netz_motor_empfaenger(3, …), rendu tel
-- quel si la clé est AUS, si le moteur n'a pas ses trois lignes, ou si l'Ablauf n'a pas de fonction responsable
create or replace function public.netz_verantwortung_empfaenger(p_ablauf text, p_funktion text, p_tag date, p_gestern uuid[])
returns uuid[]
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_r text;
begin
  if not public.netz_verantwortung_an() then return p_gestern; end if;
  v_r := public.netz_verantwortung_ziel(p_ablauf);
  if v_r is null then return p_gestern; end if;
  if v_r = p_funktion then
    return public.netz_motor_empfaenger(4, p_funktion, p_tag);   -- l'étape est portée par la fonction responsable elle-même : la Geschäftsführung
  end if;
  return public.netz_motor_empfaenger(1, v_r, p_tag);   -- le Träger du jour de la fonction responsable
end;
$$;
revoke all on function public.netz_verantwortung_empfaenger(text, text, date, uuid[]) from public, anon, authenticated;
grant execute on function public.netz_verantwortung_empfaenger(text, text, date, uuid[]) to service_role;

-- ④ les marques pour le jumeau (dans verlauf.eskalation, par netz_eskalation_ketten()) — exactement ce que ③ lit
create or replace function public.netz_verantwortung_marken()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v jsonb;
begin
  if not public.netz_verantwortung_an() then return '{}'::jsonb; end if;
  select jsonb_object_agg(l.ablauf_id, l.funktion_id) into v
    from public.netz_eskalation_verantwortung l
    join public.tagesbericht_funktionen f on f.id = l.funktion_id and f.archiviert_am is null;
  if v is null then return '{}'::jsonb; end if;
  return jsonb_build_object('@verantwortung', v)
    || (select jsonb_object_agg(e.key || '#verantwortung', e.value) from jsonb_each(v) e);
end;
$$;
revoke all on function public.netz_verantwortung_marken() from public, anon, authenticated;
grant execute on function public.netz_verantwortung_marken() to service_role;

-- ⑤ netz_eskalation_ketten() = le corps EN VIGUEUR (20261204100050) À L'OCTET + UNE ligne « -- lot T17 » ---------------------
create or replace function public.netz_eskalation_ketten()
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  r record;
  v jsonb := '{}'::jsonb;
  v_k jsonb;
begin
  for r in
    select a.id ablauf_id, (s ->> 'nr')::int nr, coalesce(ks.kette, ka.kette) kette
      from public.tagesbericht_ablaeufe a
      cross join lateral jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s
      left join public.netz_eskalation_ketten ks on ks.ablauf_id = a.id and ks.nr = (s ->> 'nr')::int
      left join public.netz_eskalation_ketten ka on ka.ablauf_id = a.id and ka.nr = 0
     where a.archiviert_am is null and (s ->> 'nr') ~ '^[1-8]$' and coalesce(ks.kette, ka.kette) is not null
     order by a.id collate "C", 2
  loop
    v_k := r.kette;
    continue when public.netz_eskalation_pruefen(v_k) is not null;   -- une forme illisible : l'échelle d'hier (dans le doute)
    -- garde-fou : rappeler ou prévenir la Leitung, rien d'autre. Le juge n'est appelé que si la chaîne a vertretung ou gf (sinon
    -- le filtre ne retire rien : même résultat, sans le coût du juge par étape)
    if exists (select 1 from jsonb_array_elements(v_k) x where x ->> 'palier' not in ('erinnerung', 'leitung')) then
      if public.netz_reglage_schutz(r.ablauf_id, r.nr) is not null then
        v_k := (select jsonb_agg(x.e order by x.o) from jsonb_array_elements(v_k) with ordinality x(e, o)
                 where x.e ->> 'palier' in ('erinnerung', 'leitung'));
        continue when v_k is null;
      end if;
    end if;
    v := v || jsonb_build_object(r.ablauf_id || '#' || r.nr::text, v_k);
  end loop;
  v := v || public.netz_verantwortung_marken();   -- lot T17 : la fonction responsable par Ablauf, pour le jumeau ('{}' : clé AUS, moteur sans ses lignes, ou rien de réglé — la réponse d'hier à l'octet) (hier : —)
  return v;
end;
$$;
revoke all on function public.netz_eskalation_ketten() from public, anon, authenticated;
grant execute on function public.netz_eskalation_ketten() to service_role;

-- ⑥ lire ----------------------------------------------------------------------------------
create or replace function public.netz_verantwortung_lesen()
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_verantwortung_wer();   -- 55000 (clé AUS) puis 42501
  w jsonb := public.netz_motor_werte();
begin
  return jsonb_build_object(
    'motor', public.netz_verantwortung_motor(),
    'standard', nullif(w ->> 'leitung_funktion', ''),
    -- par Ablauf non archivé : la fonction en vigueur (null : comme hier), la classe du juge (null : « frei »), LA LISTE BLANCHE
    'ablaeufe', coalesce((select jsonb_agg(jsonb_build_object('ablauf_id', x.id, 'funktion_id', public.netz_verantwortung_ziel(x.id),
                            'version', coalesce(l.version, 0), 'schutz', x.schutz, 'erlaubt', to_jsonb(public.netz_verantwortung_erlaubt(x.id, x.schutz)))
                            order by x.id collate "C")
                   from (select a.id, public.netz_eskalation_schutz(a.id, 0) schutz from public.tagesbericht_ablaeufe a where a.archiviert_am is null) x
                   left join public.netz_eskalation_verantwortung l on l.ablauf_id = x.id), '[]'::jsonb),
    'liste', coalesce((select jsonb_agg(jsonb_build_object('version', x.version, 'art', x.art, 'ablauf_id', x.ablauf_id,
                         'alt', x.alt, 'neu', x.neu, 'zurueck_auf', x.zurueck_auf, 'ergebnis', x.ergebnis,
                         'grund', x.grund, 'geaendert_am', x.geaendert_am, 'von_ich', x.geaendert_von is not distinct from v_wer,
                         'gilt', k.version is not distinct from x.version)
                         order by x.version desc)
                 from (select * from public.netz_eskalation_verantwortung_versionen order by version desc limit 50) x
                 left join public.netz_eskalation_verantwortung k on k.ablauf_id = x.ablauf_id), '[]'::jsonb));
end;
$$;
revoke all on function public.netz_verantwortung_lesen() from public, anon;
grant execute on function public.netz_verantwortung_lesen() to authenticated, service_role;

-- Übernehmen ------------------------------------------------------------------------------
create or replace function public.netz_verantwortung_anwenden(p_entwurf jsonb, p_grund text, p_stand int, p_ergebnis jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_verantwortung_wer();   -- 55000 (clé AUS) puis 42501
  v_grund text;
  v_ablauf text;
  v_neu text;
  v_alt text;
  v_stand int;
  v_version int;
  k text;
begin
  if p_grund is null or length(btrim(p_grund)) not between 3 and 300 then
    raise exception 'Grund fehlt (3–300 Zeichen)' using errcode = '22023';
  end if;
  v_grund := btrim(p_grund);
  if not public.netz_verantwortung_motor() then   -- sans les trois lignes du moteur, un réglage resterait sans effet : refusé
    raise exception 'Der Motor liest die verantwortliche Funktion noch nicht — keine Übernahme' using errcode = '55000';
  end if;
  if p_entwurf is null or jsonb_typeof(p_entwurf) <> 'object' then
    raise exception 'Entwurf ungültig' using errcode = '22023';
  end if;
  for k in select jsonb_object_keys(p_entwurf) loop
    if k not in ('art', 'ablauf_id', 'funktion_id') then
      raise exception 'Entwurf ungültig: unbekanntes Feld „%“', k using errcode = '22023';
    end if;
  end loop;
  if p_entwurf ->> 'art' is distinct from 'eskalation_verantwortung' then
    raise exception 'Entwurf ungültig: nur die verantwortliche Funktion eines Ablaufs' using errcode = '22023';
  end if;
  -- PAS D'APPLICATION SANS SIMULATION : le résumé du rejeu, du même changement
  if p_ergebnis is null or jsonb_typeof(p_ergebnis) <> 'object' or length(p_ergebnis::text) > 4000
     or p_ergebnis ->> 'art' is distinct from 'eskalation_verantwortung'
     or coalesce(p_ergebnis ->> 'stichtag', '') !~ '^\d{4}-\d{2}-\d{2}$' or coalesce(p_ergebnis ->> 'von', '') !~ '^\d{4}-\d{2}-\d{2}$' then
    raise exception 'Ohne aktuelle Simulation keine Übernahme' using errcode = '55000';
  end if;
  v_ablauf := p_entwurf ->> 'ablauf_id';
  if jsonb_typeof(p_entwurf -> 'ablauf_id') is distinct from 'string' or v_ablauf !~ '^[a-z0-9_]{2,40}$' then
    raise exception 'Entwurf ungültig: Ablauf' using errcode = '22023';
  end if;
  if not exists (select 1 from public.tagesbericht_ablaeufe a where a.id = v_ablauf and a.archiviert_am is null) then
    raise exception 'Entwurf ungültig: Ablauf unbekannt oder archiviert' using errcode = '22023';
  end if;
  if coalesce(jsonb_typeof(p_entwurf -> 'funktion_id'), 'null') = 'null' then
    v_neu := null;   -- sans fonction responsable : comme hier (leitung_funktion globale)
  elsif jsonb_typeof(p_entwurf -> 'funktion_id') <> 'string' or (p_entwurf ->> 'funktion_id') !~ '^[a-z0-9_]{2,40}$' then
    raise exception 'Entwurf ungültig: Funktion' using errcode = '22023';
  else
    v_neu := p_entwurf ->> 'funktion_id';
    -- LA LISTE BLANCHE (le juge en vigueur, pas de mots)
    if not (v_neu = any (public.netz_verantwortung_erlaubt(v_ablauf, public.netz_eskalation_schutz(v_ablauf, 0)))) then
      raise exception 'Nicht freigegeben: diese Funktion darf für diesen Ablauf nicht verantwortlich sein — ein Mensch entscheidet' using errcode = '22023';
    end if;
  end if;
  perform pg_advisory_xact_lock(hashtext('netz_eskalation_verantwortung_versionen'));
  select x.funktion_id, x.version into v_alt, v_stand from public.netz_eskalation_verantwortung x where x.ablauf_id = v_ablauf for update;
  v_stand := coalesce(v_stand, 0);
  if p_stand is distinct from v_stand then
    raise exception 'Die verantwortliche Funktion wurde inzwischen geändert — bitte erneut simulieren' using errcode = 'PT409';
  end if;
  if v_neu is not distinct from v_alt then
    raise exception 'Keine Änderung: das ist schon die geltende Funktion' using errcode = '22023';
  end if;
  select coalesce(max(version), 0) + 1 into v_version from public.netz_eskalation_verantwortung_versionen;
  insert into public.netz_eskalation_verantwortung_versionen (version, art, ablauf_id, alt, neu, ergebnis, grund, geaendert_von)
  values (v_version, 'anwenden', v_ablauf, v_alt, v_neu, p_ergebnis, v_grund, v_wer);
  insert into public.netz_eskalation_verantwortung (ablauf_id, funktion_id, version, geaendert_am) values (v_ablauf, v_neu, v_version, now())
  on conflict (ablauf_id) do update set funktion_id = excluded.funktion_id, version = excluded.version, geaendert_am = excluded.geaendert_am;
  return jsonb_build_object('version', v_version, 'ablauf_id', v_ablauf, 'funktion_id', v_neu);
end;
$$;
revoke all on function public.netz_verantwortung_anwenden(jsonb, text, int, jsonb) from public, anon;
grant execute on function public.netz_verantwortung_anwenden(jsonb, text, int, jsonb) to authenticated, service_role;

-- Zurücksetzen ----------------------------------------------------------------------------
create or replace function public.netz_verantwortung_zurueck(p_version int, p_grund text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_verantwortung_wer();
  v_grund text;
  v public.netz_eskalation_verantwortung_versionen;
  v_jetzt public.netz_eskalation_verantwortung;
  v_version int;
begin
  if p_grund is null or length(btrim(p_grund)) not between 3 and 300 then
    raise exception 'Grund fehlt (3–300 Zeichen)' using errcode = '22023';
  end if;
  v_grund := btrim(p_grund);
  if not public.netz_verantwortung_motor() then
    raise exception 'Der Motor liest die verantwortliche Funktion noch nicht — keine Übernahme' using errcode = '55000';
  end if;
  select * into v from public.netz_eskalation_verantwortung_versionen x where x.version = p_version;
  if not found then
    raise exception 'Version unbekannt' using errcode = '22023';
  end if;
  -- le retour aussi passe la liste blanche (la classe de l'Ablauf a pu changer depuis)
  if v.alt is not null and not (v.alt = any (public.netz_verantwortung_erlaubt(v.ablauf_id, public.netz_eskalation_schutz(v.ablauf_id, 0)))) then
    raise exception 'Nicht freigegeben: diese Funktion darf für diesen Ablauf nicht verantwortlich sein — ein Mensch entscheidet' using errcode = '22023';
  end if;
  perform pg_advisory_xact_lock(hashtext('netz_eskalation_verantwortung_versionen'));
  select * into v_jetzt from public.netz_eskalation_verantwortung x where x.ablauf_id = v.ablauf_id for update;
  if not found or v_jetzt.version <> v.version or v_jetzt.funktion_id is distinct from v.neu then
    raise exception 'Die verantwortliche Funktion wurde inzwischen geändert — bitte neu laden' using errcode = 'PT409';
  end if;
  select coalesce(max(version), 0) + 1 into v_version from public.netz_eskalation_verantwortung_versionen;
  insert into public.netz_eskalation_verantwortung_versionen (version, art, ablauf_id, alt, neu, zurueck_auf, ergebnis, grund, geaendert_von)
  values (v_version, 'zurueck', v.ablauf_id, v_jetzt.funktion_id, v.alt, v.version, null, v_grund, v_wer);
  update public.netz_eskalation_verantwortung x set funktion_id = v.alt, version = v_version, geaendert_am = now() where x.ablauf_id = v.ablauf_id;
  return jsonb_build_object('version', v_version, 'ablauf_id', v.ablauf_id, 'funktion_id', v.alt);
end;
$$;
revoke all on function public.netz_verantwortung_zurueck(int, text) from public, anon;
grant execute on function public.netz_verantwortung_zurueck(int, text) to authenticated, service_role;
