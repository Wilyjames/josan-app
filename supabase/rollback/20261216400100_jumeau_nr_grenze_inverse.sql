-- =============================================================================
-- INVERSE de 20261216400100_jumeau_nr_grenze.sql (ADAPT-JUMEAU-2) : la borne 8 partout, comme hier.
-- À jouer AVANT l'inverse de 20261216400000 (jumeau_nr_max disparaît avec lui). Les tables reviennent à 1–8 : si une ligne
-- porte déjà nr > 8 (un Ablauf du catalogue joué clé AN), la migration inverse s'arrête et le dit ; rien n'est effacé.
-- =============================================================================
create or replace function pg_temp.jumeau_ersetzen(p_fn regprocedure, p_alt text, p_neu text)
returns void language plpgsql as $f$
declare
  d text := pg_get_functiondef(p_fn);
  n int := (length(d) - length(replace(d, p_alt, ''))) / greatest(length(p_alt), 1);
begin
  if n = 0 and position(p_neu in d) > 0 then return; end if;
  if n <> 1 then
    raise exception 'ADAPT-JUMEAU-2 inverse : % — motif trouvé % fois (attendu : 1) : %', p_fn, n, p_alt using errcode = 'P0001';
  end if;
  execute replace(d, p_alt, p_neu);
end $f$;

select pg_temp.jumeau_ersetzen('public.netz_motor_ausfuehren(uuid, text)'::regprocedure,
  'or v.herkunft = ''motor'') and v.nr < public.jumeau_nr_max(v.ablauf_id) then',
  'or v.herkunft = ''motor'') and v.nr < 8 then');
select pg_temp.jumeau_ersetzen('public.netz_motor_ticken()'::regprocedure,
  'or r.herkunft = ''motor'') and r.nr < public.jumeau_nr_max(r.ablauf_id) then',
  'or r.herkunft = ''motor'') and r.nr < 8 then');
select pg_temp.jumeau_ersetzen('public.netz_reglage_anwenden(jsonb, text, int, jsonb)'::regprocedure,
  'if (p_entwurf ->> ''nr'')::numeric not between 1 and public.jumeau_nr_max(p_entwurf ->> ''ablauf_id'') then',
  'if (p_entwurf ->> ''nr'')::numeric not between 1 and 8 then');
select pg_temp.jumeau_ersetzen('public.netz_eskalation_anwenden(jsonb, text, int, jsonb)'::regprocedure,
  'or (p_entwurf ->> ''nr'')::numeric not between 0 and public.jumeau_nr_max(p_entwurf ->> ''ablauf_id'') then',
  'or (p_entwurf ->> ''nr'')::numeric not between 0 and 8 then');
select pg_temp.jumeau_ersetzen('public.netz_schritt_steuerung_ende(text, int, text, text, int, uuid)'::regprocedure,
  'or p_nr is null or p_nr not between 1 and public.jumeau_nr_max(p_ablauf) then',
  'or p_nr is null or p_nr not between 1 and 8 then');
select pg_temp.jumeau_ersetzen('public.tagesbericht_ablauf_weitergabe_eintragen(text, integer)'::regprocedure,
  'or p_nr is null or p_nr < 1 or p_nr > public.jumeau_nr_max(split_part(p_kette_id, '':'', 2)) then',
  'or p_nr is null or p_nr < 1 or p_nr > 8 then');
select pg_temp.jumeau_ersetzen('public.zwilling_darf_schliessen(text, int)'::regprocedure,
  'or p_nr is null or p_nr < 1 or p_nr > public.jumeau_nr_max(split_part(p_kette_id, '':'', 2)) then',
  'or p_nr is null or p_nr < 1 or p_nr > 8 then');

do $t$
declare
  r record;
begin
  for r in
    select c.conrelid::regclass as tab, c.conname, pg_get_constraintdef(c.oid) as def
      from pg_constraint c
     where c.contype = 'c'
       and c.conrelid in ('public.netz_motor_vorgaenge'::regclass, 'public.netz_motor_aktionen'::regclass, 'public.n3_ereignis_start'::regclass,
                          'public.netz_reglage_versionen'::regclass, 'public.tagesbericht_netz_vorschlaege'::regclass)
       and pg_get_constraintdef(c.oid) ~ '\mnr\M' and pg_get_constraintdef(c.oid) ~ '<= 40\M'
  loop
    execute format('alter table %s drop constraint %I', r.tab, r.conname);
    execute format('alter table %s add constraint %I %s', r.tab, r.conname, regexp_replace(r.def, '<= 40\M', '<= 8', 'g'));
  end loop;
end $t$;
