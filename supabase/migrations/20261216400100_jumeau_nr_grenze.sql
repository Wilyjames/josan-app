-- =============================================================================
-- ADAPT-JUMEAU-2 (16.12.2026), lot 5 « Was wäre » : la borne nr ≤ 8 du serveur suit la clé du jumeau.
-- Clé concept:jumeau_ablaeufe_1216 AUS, ou un ancien id : public.jumeau_nr_max(ablauf) vaut 8, la réponse d'hier.
-- Clé AN et un Ablauf du catalogue tiré du code (public.jumeau_katalog_1216, migration 20261216400000) : la borne vaut 40.
-- C'est le miroir exact de katalogTor.nrMax côté client (reglerSimulation, traegerUrteil, schrittSteuerung, eskalationKette).
--
-- Méthode : on part de la définition EN VIGUEUR de chaque fonction (pg_get_functiondef), pas d'une copie : staging et prod
-- gardent tout ce qui a été posé depuis. Chaque remplacement doit trouver son motif exactement une fois ; sinon la migration
-- s'arrête et rien n'est écrit. Si le motif est absent mais que le texte neuf est déjà là, la migration a déjà été jouée : elle
-- ne fait rien de plus.
--
-- Laissé tel quel :
--   · tagesbericht_ablauf_schreiben (> 8 pas) : un modèle écrit par l'écran « Ablaufvorlagen » reste à 8 pas au plus, comme hier.
--     Un ancien id ne dépasse donc jamais 8, ce qui garantit l'absence de perte.
--   · tagesbericht_ablaeufe (schritte 1–8) : les modèles d'hier, inchangés.
--   · Les filtres « '^[1-8]$' » sur des données existantes : ils ne sont pas changés ici (liste dans RAPPORT-2.md, lot suivant).
-- Inverse : supabase/rollback/20261216400100_jumeau_nr_grenze_inverse.sql
-- =============================================================================
create or replace function pg_temp.jumeau_ersetzen(p_fn regprocedure, p_alt text, p_neu text)
returns void language plpgsql as $f$
declare
  d text := pg_get_functiondef(p_fn);
  n int := (length(d) - length(replace(d, p_alt, ''))) / greatest(length(p_alt), 1);
begin
  if n = 0 and position(p_neu in d) > 0 then return; end if;   -- déjà jouée
  if n <> 1 then
    raise exception 'ADAPT-JUMEAU-2 : % — motif trouvé % fois (attendu : 1) : %', p_fn, n, p_alt using errcode = 'P0001';
  end if;
  execute replace(d, p_alt, p_neu);
end $f$;

-- ① le relais du moteur (réel et à blanc) : miroir de reglerSimulation.js (st.nr < nrMax)
select pg_temp.jumeau_ersetzen('public.netz_motor_ausfuehren(uuid, text)'::regprocedure,
  'or v.herkunft = ''motor'') and v.nr < 8 then',
  'or v.herkunft = ''motor'') and v.nr < public.jumeau_nr_max(v.ablauf_id) then');
select pg_temp.jumeau_ersetzen('public.netz_motor_ticken()'::regprocedure,
  'or r.herkunft = ''motor'') and r.nr < 8 then',
  'or r.herkunft = ''motor'') and r.nr < public.jumeau_nr_max(r.ablauf_id) then');

-- ② les réglages d'un pas (Träger, Frist, Stufe : netz_reglage_anwenden ; Eskalation ; Endbedingung) : miroir de traegerUrteil,
--    eskalationKette, schrittSteuerung
select pg_temp.jumeau_ersetzen('public.netz_reglage_anwenden(jsonb, text, int, jsonb)'::regprocedure,
  'if (p_entwurf ->> ''nr'')::numeric not between 1 and 8 then',
  'if (p_entwurf ->> ''nr'')::numeric not between 1 and public.jumeau_nr_max(p_entwurf ->> ''ablauf_id'') then');
select pg_temp.jumeau_ersetzen('public.netz_eskalation_anwenden(jsonb, text, int, jsonb)'::regprocedure,
  'or (p_entwurf ->> ''nr'')::numeric not between 0 and 8 then',
  'or (p_entwurf ->> ''nr'')::numeric not between 0 and public.jumeau_nr_max(p_entwurf ->> ''ablauf_id'') then');
select pg_temp.jumeau_ersetzen('public.netz_schritt_steuerung_ende(text, int, text, text, int, uuid)'::regprocedure,
  'or p_nr is null or p_nr not between 1 and 8 then',
  'or p_nr is null or p_nr not between 1 and public.jumeau_nr_max(p_ablauf) then');

-- ③ le relais humain et la fermeture d'un pas d'un dossier (« funktion_folge:<ablauf>:… »)
select pg_temp.jumeau_ersetzen('public.tagesbericht_ablauf_weitergabe_eintragen(text, integer)'::regprocedure,
  'or p_nr is null or p_nr < 1 or p_nr > 8 then',
  'or p_nr is null or p_nr < 1 or p_nr > public.jumeau_nr_max(split_part(p_kette_id, '':'', 2)) then');
select pg_temp.jumeau_ersetzen('public.zwilling_darf_schliessen(text, int)'::regprocedure,
  'or p_nr is null or p_nr < 1 or p_nr > 8 then',
  'or p_nr is null or p_nr < 1 or p_nr > public.jumeau_nr_max(split_part(p_kette_id, '':'', 2)) then');

-- ④ les tables du moteur : la colonne nr accepte 1–40. Les fonctions ci-dessus gardent 8 pour tout ancien id.
do $t$
declare
  r record;
  v_neu text;
begin
  for r in
    select c.conrelid::regclass as tab, c.conname, pg_get_constraintdef(c.oid) as def
      from pg_constraint c
     where c.contype = 'c'
       and c.conrelid in ('public.netz_motor_vorgaenge'::regclass, 'public.netz_motor_aktionen'::regclass, 'public.n3_ereignis_start'::regclass,
                          'public.netz_reglage_versionen'::regclass, 'public.tagesbericht_netz_vorschlaege'::regclass)
       and pg_get_constraintdef(c.oid) ~ '\mnr\M' and pg_get_constraintdef(c.oid) ~ '\m8\M'
  loop
    v_neu := regexp_replace(r.def, '<= 8\M', '<= 40', 'g');
    if v_neu = r.def then raise exception 'ADAPT-JUMEAU-2 : % — borne illisible : %', r.conname, r.def; end if;
    execute format('alter table %s drop constraint %I', r.tab, r.conname);
    execute format('alter table %s add constraint %I %s', r.tab, r.conname, v_neu);
  end loop;
end $t$;
-- C24 (18.12.2026) : l'aide de session retirée à la fin — la session qui joue la suite reste nue (image du banc PGlite, lot H).
drop function pg_temp.jumeau_ersetzen(regprocedure, text, text);
