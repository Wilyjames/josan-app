-- =============================================================================
-- ADAPT-JUMEAU-2 (16.12.2026), lot serveur : « Mein digitaler Zwilling » — les pas adressés par le catalogue
-- (RPC zwilling_meine_ablaeufe, lue par MeinZwilling / zwillingRegler/laden.js · meineAblaeufeLesen).
-- Hier, la fonction ne lisait que l'ancien catalogue (zwilling_anker → zwilling_katalog). Un dossier d'un Ablauf qui n'y est pas
-- n'allait à personne. Les pas étaient bornés à 1–8.
-- Clé concept:jumeau_ablaeufe_1216 AN : un dossier d'un Ablauf du catalogue tiré du code (jumeau_katalog_1216) va au profil
-- qui porte CE pas. Un seul profil par pas ; jedes et lohn ne vont à personne. Les pas vont jusqu'à 40.
-- Un ancien id garde sa lecture d'hier : même ancre, mêmes profils, mêmes 1–8, même mode « Hauptprofil ».
-- AUS : jumeau_katalog_profile rend null et jumeau_nr_max rend 8, donc la réponse est celle d'hier, à l'octet.
-- Méthode : remplacements contrôlés dans la définition EN VIGUEUR (voir 20261216400100). Inverse : supabase/rollback/20261216400200_jumeau_meine_ablaeufe_inverse.sql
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

select pg_temp.jumeau_ersetzen('public.zwilling_meine_ablaeufe()'::regprocedure,
  '  v_e jsonb;
begin
',
  '  v_e jsonb;
  v_jk boolean := false;   -- ADAPT-JUMEAU-2 : l''Ablauf vient du catalogue tiré du code
  v_jp text;
begin
');
select pg_temp.jumeau_ersetzen('public.zwilling_meine_ablaeufe()'::regprocedure,
  '     where a.art = ''modell'' and a.element = v_modell;
    continue when v_kat is null;
',
  '     where a.art = ''modell'' and a.element = v_modell;
    v_jk := false;
    if v_kat is null then v_kat := public.jumeau_katalog_profile(v_modell); v_jk := v_kat is not null; end if;   -- ADAPT-JUMEAU-2 : clé AN ; AUS : null, comme hier
    continue when v_kat is null;
');
select pg_temp.jumeau_ersetzen('public.zwilling_meine_ablaeufe()'::regprocedure,
  '        or (v_s ->> ''nr'') !~ ''^[1-8]$'';
      v_nr := (v_s ->> ''nr'')::int;
',
  '        or (v_s ->> ''nr'') !~ ''^[1-9][0-9]?$'' or (v_s ->> ''nr'')::int > public.jumeau_nr_max(v_modell);   -- ADAPT-JUMEAU-2 : ancien id : 1–8, comme hier
      v_nr := (v_s ->> ''nr'')::int;
      if v_jk then   -- ADAPT-JUMEAU-2 : le pas va au profil qui le porte (un seul ; jedes et le profil de la paie à personne)
        v_jp := public.jumeau_schritt_profil(v_modell, v_nr);
        continue when v_jp is null or not (v_jp = any (v_meine));
        v_treffer := v_jp;
      end if;
');
select pg_temp.jumeau_ersetzen('public.zwilling_meine_ablaeufe()'::regprocedure,
  '      if v_hp then
        v_st := null;
',
  '      if v_hp and not v_jk then
        v_st := null;
');
-- C24 (18.12.2026) : l'aide de session retirée à la fin — la session qui joue la suite reste nue (image du banc PGlite, lot H).
drop function pg_temp.jumeau_ersetzen(regprocedure, text, text);
