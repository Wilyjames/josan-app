-- =============================================================================
--  R9 · PAIE 44 — JUGE SERVEUR AU STAGING (17.11.2026, M5)
--  Lots : P54 d1+d2 (2f2697d2fd, clés lohn:urlaub_regel + lohn:urlaub_regel_tage)
--         t45 crédit AZK (119255971c8e, clé lohn:gutschrift_personentage)
--         HF4 ZahlFeld (f83e2c05f7, clé zahlfeld:illisible_zurueck) — témoin seul
--  Pour M6, qui le lance lui-même AU STAGING. Aucune fenêtre n'ouvre le staging.
--  Modèle : docs/r9/R9-STAGING-JUGE.sql de DIAG (HF5).
--
--  TOUT TIENT DANS UNE TRANSACTION TERMINÉE PAR ROLLBACK. Rien ne reste.
--  NE REMPLACE PAS LE ROLLBACK PAR UN COMMIT. La paie ne se corrige jamais par
--  SQL : ce script ne fait que PROUVER que le serveur laisse passer les
--  écritures de l'app, puis il annule tout.
--  Aucun nom, aucun id de personne, aucun montant n'est imprimé : des comptes,
--  des oui/non, des codes.
--
--  TROIS LIGNES À REMPLIR (et rien d'autre) :
--    r9.sub_genehmiger : l'UUID d'un compte qui ACCORDE un congé (Chefin ou
--                        Verwaltung) — il écrit state:verwaltung (urlaubVerbuchen)
--    r9.sub_buero      : l'UUID d'un compte qui modifie Lohn › Büro-Personal
--                        (Lohn ou Chefin) — il écrit app:stammdaten (les cases)
--    r9.sub_ma         : l'UUID d'un compte MA (mitarbeiter) — il LIT son AZK (t45)
--
--   A. (propriétaire) la carte, les lignes, le COMPTAGE vp25, l'empreinte HF4.
--   B. sous les claims de chaque compte : lesbar / schreibbar, puis les
--      ÉCRITURES réelles de l'app sous clé AN, chacune dans son sous-bloc,
--      RELUES dans la même transaction (un champ retiré par une garde = REFUS).
--   C. le tableau des verdicts, PUIS rollback.
-- =============================================================================
begin;

select set_config('r9.sub_genehmiger', '00000000-0000-0000-0000-000000000000', true);   -- ← compte qui accorde un congé
select set_config('r9.sub_buero',      '00000000-0000-0000-0000-000000000000', true);   -- ← compte Lohn › Büro-Personal
select set_config('r9.sub_ma',         '00000000-0000-0000-0000-000000000000', true);   -- ← compte MA

create temp table r9_urteil (n serial, teil text, key text, ergebnis text, detail text) on commit drop;
grant all on r9_urteil to authenticated;
grant usage, select on sequence r9_urteil_n_seq to authenticated;

-- ---------------------------------------------------------------------------
-- A. LA CARTE (propriétaire)
-- ---------------------------------------------------------------------------
insert into r9_urteil (teil, key, ergebnis, detail)
select 'A carte', k, coalesce((select value ->> k from public.app_config where key = 'read_from'), '(absente = AUS)'), 'read_from'
  from unnest(array['lohn:urlaub_regel', 'lohn:urlaub_regel_tage', 'lohn:gutschrift_personentage', 'lohn:einstellungen',
                    'verwaltung:urlaub_saisie_fest', 'zahlfeld:illisible_zurueck', 'app_state.lesbar_ohne_else']) k;

insert into r9_urteil (teil, key, ergebnis, detail)
select 'A ligne', k, case when exists (select 1 from public.app_state where key = k) then 'présente' else 'ABSENTE' end, 'app_state'
  from unnest(array['state:verwaltung', 'app:stammdaten', 'state:antraege', 'state:lohneinstellungen', 'state:azkkorrektur']) k;

insert into r9_urteil (teil, key, ergebnis, detail)
select 'A profil', s, coalesce((select p.role || ' / ' || coalesce(p.drole, '-') from public.profiles p
       where p.id = nullif(current_setting(s), '')::uuid), '(compte introuvable)'), 'role / drole'
  from unnest(array['r9.sub_genehmiger', 'r9.sub_buero', 'r9.sub_ma']) s;

-- A. LE COMPTAGE (vp25) — des nombres seulement. Le même bloc, seul, est dans
--    R9-PAIE-44-COMPTAGE.sql (lecture pure, sans transaction d'écriture).
with v as (select value::jsonb as j from public.app_state where key = 'state:verwaltung'),
     k as (select e.key as ma, e.value as konto from v, jsonb_each(coalesce(v.j -> 'urlaubKonto', '{}'::jsonb)) e),
     d as (select ma, konto,
                  case when konto ->> 'genommen' ~ '^-?[0-9]+([.][0-9]+)?$' then (konto ->> 'genommen')::numeric else 0 end as genommen,
                  case when konto ->> 'uebertrag' ~ '^-?[0-9]+([.][0-9]+)?$' then (konto ->> 'uebertrag')::numeric else 0 end as uebertrag,
                  (select count(*) from jsonb_each(coalesce(konto -> 'gebuchteAntraege', '{}'::jsonb)) g
                    where jsonb_typeof(g.value -> 'tageListe') = 'array' and jsonb_array_length(g.value -> 'tageListe') > 0) as mit_liste
             from k)
insert into r9_urteil (teil, key, ergebnis, detail)
select 'A comptage', x.k, x.n::text, x.d from (
  select 1 o, 'comptes Urlaub' k, count(*) n, 'urlaubKonto, total' d from d
  union all select 2, 'genommen > 0 SANS aucune tageListe', count(*) filter (where genommen > 0 and mit_liste = 0), 'restent lun–ven, signalés (GRUND_KEINE_LISTE)' from d
  union all select 3, 'genommen > 0 AVEC des tageListe', count(*) filter (where genommen > 0 and mit_liste > 0), 'convertibles (recompte des jours datés)' from d
  union all select 4, 'anspruch saisi', count(*) filter (where coalesce(konto ->> 'anspruch', '') <> ''), 'intouchés, signalés (GRUND_ANSPRUCH_SAISI)' from d
  union all select 5, 'déjà einheit = personne', count(*) filter (where konto ->> 'einheit' = 'personne'), 'doit être 0 avant allumage' from d
  union all select 6, 'vides (rien à perdre)', count(*) filter (where genommen = 0 and mit_liste = 0 and uebertrag = 0), 'suivent la personne dès AN' from d
) x order by x.o;

with s as (select value::jsonb as j from public.app_state where key = 'app:stammdaten'),
     m as (select e as ma from s, jsonb_array_elements(coalesce(s.j -> 'mitarbeiter', '[]'::jsonb)) e)
insert into r9_urteil (teil, key, ergebnis, detail)
select 'A comptage', x.k, x.n::text, x.d from (
  select 1 o, 'fiches Mitarbeiter' k, count(*) n, 'app:stammdaten.mitarbeiter' d from m
  union all select 2, 'contrat teilzeit*', count(*) filter (where ma ->> 'vertrag' like 'teilzeit%'), 'approché par l''id du contrat' from m
  union all select 3, 'contrat minijob*', count(*) filter (where ma ->> 'vertrag' like 'minijob%'), 'case Minijob (capture)' from m
  union all select 4, 'arbeitstage déjà posés', count(*) filter (where ma ? 'arbeitstage' and ma -> 'arbeitstage' <> 'null'::jsonb), 'doit être 0 avant allumage' from m
  union all select 5, 'urlaubTage vide', count(*) filter (where coalesce(ma ->> 'urlaubTage', '') = ''), 'point C : reçoivent la règle sous AN' from m
) x order by x.o;

-- A. HF4 : l'empreinte de state:azkkorrektur AVANT le geste navigateur (à
--    relancer APRÈS : la même empreinte = aucune réservation +7 h).
insert into r9_urteil (teil, key, ergebnis, detail)
select 'A HF4 témoin', 'state:azkkorrektur', coalesce(md5(value::text), '(absente)'),
       'empreinte md5 ; nombre d''entrées = ' || coalesce((select count(*) from jsonb_each(case when jsonb_typeof(value::jsonb) = 'object' then value::jsonb else '{}'::jsonb end))::text, '?')
  from public.app_state where key = 'state:azkkorrektur';

-- ---------------------------------------------------------------------------
-- B1. LE COMPTE QUI ACCORDE UN CONGÉ — state:verwaltung (P54 d2)
-- ---------------------------------------------------------------------------
select set_config('request.jwt.claims', json_build_object('sub', current_setting('r9.sub_genehmiger'), 'role', 'authenticated')::text, true);
set local role authenticated;

insert into r9_urteil (teil, key, ergebnis, detail)
select 'B1 juge', k,
       (case when public.app_state_lesbar(k) then 'L' else '-' end) || (case when public.app_state_schreibbar(k) then 'S' else '-' end),
       'genehmiger : app_state_lesbar / app_state_schreibbar'
  from unnest(array['state:verwaltung', 'state:antraege', 'app:stammdaten', 'state:lohneinstellungen']) k;

do $r9$
declare
  typ text := (select format_type(a.atttypid, a.atttypmod) from pg_attribute a
               where a.attrelid = 'public.app_state'::regclass and a.attname = 'value');
  j jsonb; ma text; neu jsonb; n int; relu jsonb;
begin
  -- Ce qu'écrit l'app sous AN : (1) la 1re réservation d'un compte VIDE fige son
  -- unité (einheit / convertiAm / convertiRegel, 5bcw) ; (2) une demande d'un
  -- SAMEDI comptée 1 (compte converti). On le pose sur un compte SONDE (clé
  -- « r9-sonde »), jamais sur le compte d'une vraie personne.
  begin
    select a.value::jsonb into j from public.app_state a where a.key = 'state:verwaltung';
    if not found then
      insert into r9_urteil (teil, key, ergebnis, detail) values ('B1 écriture', 'state:verwaltung', 'ligne absente ou illisible', 'rien écrit');
    else
      neu := jsonb_set(j, '{urlaubKonto}', coalesce(j -> 'urlaubKonto', '{}'::jsonb) || jsonb_build_object('r9-sonde',
               jsonb_build_object('jahr', extract(year from now())::int, 'anspruch', '', 'genommen', 1, 'uebertrag', 0,
                 'einheit', 'personne', 'convertiAm', to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'), 'convertiRegel', 'compte vide',
                 'gebuchteAntraege', jsonb_build_object('r9-sonde', jsonb_build_object('tage', 1, 'tageListe', jsonb_build_array('2026-11-21'),
                   'von', '2026-11-21', 'bis', '2026-11-21', 'am', now())))), true);
      execute format('update public.app_state set value = $1::text::%s where key = $2', typ) using neu, 'state:verwaltung';
      get diagnostics n = row_count;
      if n <> 1 then
        insert into r9_urteil (teil, key, ergebnis, detail) values ('B1 écriture', 'state:verwaltung', 'REFUS', 'UPDATE 0 ligne (RLS)');
      else
        select a.value::jsonb -> 'urlaubKonto' -> 'r9-sonde' into relu from public.app_state a where a.key = 'state:verwaltung';
        insert into r9_urteil (teil, key, ergebnis, detail) values ('B1 écriture', 'state:verwaltung',
          case when relu ->> 'einheit' = 'personne' and relu ? 'convertiAm' and relu ? 'convertiRegel'
                    and jsonb_array_length(relu -> 'gebuchteAntraege' -> 'r9-sonde' -> 'tageListe') = 1 then 'ok'
               else 'REFUS' end,
          case when relu is null then 'compte sonde absent après UPDATE (garde ?)'
               when relu ->> 'einheit' is distinct from 'personne' then 'einheit RETIRÉ par le serveur'
               else 'UPDATE 1 ligne, einheit + convertiAm + convertiRegel + tageListe relus' end);
      end if;
    end if;
  exception when others then
    insert into r9_urteil (teil, key, ergebnis, detail) values ('B1 écriture', 'state:verwaltung', 'REFUS', sqlstate || ' ' || left(sqlerrm, 200));
  end;
end
$r9$;
reset role;

-- ---------------------------------------------------------------------------
-- B2. LE COMPTE BÜRO-PERSONAL — app:stammdaten, les cases DATÉES (P54 d2 (c))
-- ---------------------------------------------------------------------------
select set_config('request.jwt.claims', json_build_object('sub', current_setting('r9.sub_buero'), 'role', 'authenticated')::text, true);
set local role authenticated;

insert into r9_urteil (teil, key, ergebnis, detail)
select 'B2 juge', k,
       (case when public.app_state_lesbar(k) then 'L' else '-' end) || (case when public.app_state_schreibbar(k) then 'S' else '-' end),
       'büro : app_state_lesbar / app_state_schreibbar'
  from unnest(array['app:stammdaten', 'state:verwaltung', 'state:lohneinstellungen']) k;

do $r9$
declare
  typ text := (select format_type(a.atttypid, a.atttypmod) from pg_attribute a
               where a.attrelid = 'public.app_state'::regclass and a.attname = 'value');
  j jsonb; liste jsonb; neu jsonb; n int; relu jsonb; i int;
begin
  -- Ce qu'écrit bueroFicheAendern sous AN : { arbeitstage, arbeitstageVerlauf }
  -- (arbeitstageWechsel, ab = 1er du mois). Posé sur la PREMIÈRE fiche de la
  -- liste (choisie par position, aucun id lu ni imprimé), annulé au rollback.
  begin
    select a.value::jsonb into j from public.app_state a where a.key = 'app:stammdaten';
    liste := coalesce(j -> 'mitarbeiter', '[]'::jsonb);
    if not found or jsonb_array_length(liste) = 0 then
      insert into r9_urteil (teil, key, ergebnis, detail) values ('B2 écriture', 'app:stammdaten', 'ligne ou liste absente', 'rien écrit');
    else
      neu := jsonb_set(j, '{mitarbeiter,0}', (liste -> 0) || jsonb_build_object('arbeitstage', jsonb_build_array(2, 6),
               'arbeitstageVerlauf', jsonb_build_array(jsonb_build_object('bis', '2026-10-31', 'arbeitstage', jsonb_build_array(1, 2, 3, 4, 5)))), false);
      execute format('update public.app_state set value = $1::text::%s where key = $2', typ) using neu, 'app:stammdaten';
      get diagnostics n = row_count;
      if n <> 1 then
        insert into r9_urteil (teil, key, ergebnis, detail) values ('B2 écriture', 'app:stammdaten', 'REFUS', 'UPDATE 0 ligne (RLS)');
      else
        select a.value::jsonb -> 'mitarbeiter' -> 0 into relu from public.app_state a where a.key = 'app:stammdaten';
        insert into r9_urteil (teil, key, ergebnis, detail) values ('B2 écriture', 'app:stammdaten',
          case when relu -> 'arbeitstage' = '[2, 6]'::jsonb and jsonb_array_length(relu -> 'arbeitstageVerlauf') = 1 then 'ok' else 'REFUS' end,
          case when relu -> 'arbeitstage' is null then 'arbeitstage RETIRÉ par le serveur (projection du groupe mitarbeiter ?)'
               when relu -> 'arbeitstageVerlauf' is null then 'arbeitstageVerlauf RETIRÉ par le serveur'
               else 'UPDATE 1 ligne, arbeitstage + arbeitstageVerlauf relus' end);
      end if;
    end if;
  exception when others then
    insert into r9_urteil (teil, key, ergebnis, detail) values ('B2 écriture', 'app:stammdaten', 'REFUS', sqlstate || ' ' || left(sqlerrm, 200));
  end;
end
$r9$;
reset role;

-- ---------------------------------------------------------------------------
-- B3. LE COMPTE MA — t45 LIT seulement (son AZK) ; aucune écriture
-- ---------------------------------------------------------------------------
select set_config('request.jwt.claims', json_build_object('sub', current_setting('r9.sub_ma'), 'role', 'authenticated')::text, true);
set local role authenticated;

insert into r9_urteil (teil, key, ergebnis, detail)
select 'B3 juge', k,
       (case when public.app_state_lesbar(k) then 'L' else '-' end) || (case when public.app_state_schreibbar(k) then 'S' else '-' end),
       'ma : lesbar attendu sur app:stammdaten et state:antraege (comme aujourd''hui), JAMAIS S sur state:verwaltung'
  from unnest(array['app:stammdaten', 'state:antraege', 'state:verwaltung', 'state:lohneinstellungen']) k;
reset role;

-- ---------------------------------------------------------------------------
-- C. LE VERDICT, PUIS RIEN NE RESTE
-- ---------------------------------------------------------------------------
select teil, key, ergebnis, detail from r9_urteil order by n;
rollback;
