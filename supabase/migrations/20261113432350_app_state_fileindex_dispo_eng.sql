-- =============================================================================
-- FILEINDEX DISPO (13.11.2026, M1.ba-24, train 37) — state:fileindex : une session
-- Dispo ne reçoit plus que les ids des fichiers qu'elle peut lire.
-- Numéro A.mig 20261113432350 (…4y2h), APRÈS 20261113431440 (A2', orphelins).
-- Ordre M1 05:22Z (ERREURS-M2 n°10, « file:* ouverts aux 15 Dispo ») : le lot se limite
-- à l'INDEX ; les file:* sans juge nommé restent ouverts (fiche, train 38).
-- =============================================================================
-- CONSTAT (base ee18deeb2c) : app_state_lesbar ne porte aucun juge pour
-- state:fileindex : la ligne est lue ENTIÈRE par les 15 profils Dispo (le « true »
-- final ; AUS-06 la laisse aussi à « * », 20261111429500 l.75). L'index nomme donc à
-- chacun les ids de fichiers qu'il ne peut pas ouvrir (paie, santé, AU d'une
-- Krankmeldung, Personalakte…). Le Mitarbeiter, lui, n'a que sa part (KV-DROITS A10,
-- 20261108100300, projecteur « fileindex »).
--
-- LE GESTE, derrière read_from["app_state.fileindex_dispo_eng"] = "ein" (AUS par défaut) :
--  ① app_state_fileindex_dispo_an() : l'interrupteur.
--  ② app_state_fileindex_dispo_urteil(clé) : sous EIN, pour state:fileindex et une
--     session Dispo (pas MA, drole connue), rend FALSE : la ligne est cachée, le
--     client lit la part (src/lib/kvEigen.js : state:fileindex est déjà une clé
--     « eigen »). Sinon NULL (muet). Greffé dans app_state_lesbar juste AVANT AUS-06
--     (après les juges nommés et après WAISE de 431440).
--  ③ app_state_fileindex_dispo_sicht(clé, valeur) : la part Dispo = les entrées
--     (chaîne ou objet {id}) dont la session peut lire file:<id> (app_state_lesbar :
--     tous les juges, AUS-06 et WAISE compris), dans l'ordre. Sous AUS : la valeur
--     telle quelle. Forme inattendue : part vide (fail-closed), jamais la valeur entière.
--  ④ le projecteur « fileindex_dispo » de app_state_ma_projektion la sert (greffe).
--  ⑤ app_state_eigen_spec de state:fileindex reçoit la part « dispo » à projecteur.
--  ⑥ app_state_fileindex_dispo_schreib_urteil(clé) : ÉCRIRE SUPPOSE LIRE dans deux juges
--     d'écriture (app_state_dispo_schreib_urteil, S1 : « … and app_state_lesbar(clé) » ; et la
--     dernière ligne de app_state_schreibbar : « return app_state_lesbar(clé) »). Cacher la
--     ligne retirerait donc l'ÉCRITURE aux 15. Sous EIN et pour une session Dispo, ce juge
--     recalcule app_state_schreibbar(clé) avec ② mis en sourdine (drapeau de transaction
--     app.fileindex_dispo_frei, posé puis retiré, même en cas d'erreur) : le verdict
--     d'écriture est EXACTEMENT celui d'aujourd'hui, quels que soient les juges. Greffé en
--     TÊTE de app_state_schreibbar.
--
-- ÉCRITURE (aucune règle changée) : une session Dispo qui ne lit pas la ligne écrit
-- par la différence, par le chemin DÉJÀ posé de DROITS-FUITES B2
-- (20261106120500 ④ : app_state_eigen_schreiben, part « dispo » à projecteur, garde
-- app_state_schreibbar(clé) — la même règle que la RLS d'écriture). La fusion est
-- app_state_ma_einblenden (A10) : vu et plus envoyé → retiré ; jamais vu → gardé ;
-- neuf → ajouté. Une session ne peut donc ni voir ni retirer un id caché.
-- La porte des lignes (kv_zeilen_setzen, B1 ⑤) rend « aus/eigen » pour la même raison
-- (app_state_zeile_nur_teil, part « dispo » à projecteur, et la ligne non lisible).
--
-- SOUS AUS (aujourd'hui) : la ligne reste lisible par les 15 → app_state_eigen_schreiben,
-- kv_zeilen_setzen et app_state_zeile_nur_teil ne prennent pas le chemin « dispo »
-- (il exige « not app_state_lesbar »). SEULE DIFFÉRENCE, déclarée : un appel DIRECT de
-- app_state_eigen_lesen('state:fileindex') par une session Dispo rendait null ; il rend
-- la valeur ENTIÈRE, la même que la ligne qu'elle lit déjà (rien de plus n'est montré).
-- Le client ne fait pas cet appel tant que la ligne est lisible (kvEigen.js l.10-13).
--
-- GARDES : 431440 doit être posée (app_state_datei_waise_urteil et sa greffe dans
-- app_state_lesbar) ; sinon NOTICE et RIEN n'est greffé ni changé (les fonctions neuves,
-- révoquées, restent inertes) — comme AUS-06 et A2' dans les mondes de banc partiels.
-- Trois greffes : app_state_lesbar, app_state_ma_projektion, app_state_schreibbar. Chaque
-- motif tient sur UNE ligne : absent → NOTICE, rien greffé ; présent plus d'une fois →
-- EXCEPTION ; corps avec \r → EXCEPTION (aucun \r greffé). La spec ne change que si les
-- trois greffes sont en place.

-- md5(prosrc) de app_state_lesbar attendu AVANT : 4da4a53efbac1b38b5efa89357b648a8 (après 431440).
-- REJOUABLE : oui (marques /* 20261113432350 */ ; create or replace ; spec posée par ||).
-- Aucune table, aucune donnée métier, aucun DELETE.
-- ROLLBACK (si besoin, après retour de l'interrupteur) :
--   update public.app_state_eigen_spec set spec = spec - 'dispo' where grundschluessel = 'state:fileindex';
--   puis rejouer les deux corps sans greffe (replace(pg_get_functiondef(...), '<greffe>', '')) :
--     app_state_lesbar : 'public.app_state_fileindex_dispo_urteil(p_key) /* 20261113432350 */, '
--     app_state_ma_projektion : la ligne « when 'fileindex_dispo' … -- 20261113432350 » ;
--     app_state_schreibbar : la ligne de tête « v_u := public.app_state_fileindex_dispo_schreib_urteil(p_key); /* 20261113432350 */ … ».
-- Bancs : src/__tests__/ba24-fileindex-dispo/fileindex-dispo-pglite.test.js (rouge avec FDI_ROT=1).
-- =============================================================================

-- garde : 431440 posée (sinon : NOTICE, aucune greffe, aucune spec — les fonctions neuves restent inertes) ----
do $do$
begin
  if to_regprocedure('public.app_state_datei_waise_urteil(text)') is null
     or position('/* WAISE 13.11 */' in coalesce(pg_get_functiondef(to_regprocedure('public.app_state_lesbar(text)')), '')) = 0 then
    raise notice 'FILEINDEX-DISPO : 20261113431440 (A2'') absente de ce monde — rien greffé, spec inchangée (la lecture et l''écriture ne changent pas)';
  end if;
end
$do$;

-- ① ---------------------------------------------------------------------------
create or replace function public.app_state_fileindex_dispo_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'app_state.fileindex_dispo_eng' from public.app_config c
                    where c.key = 'read_from' and jsonb_typeof(c.value) = 'object'), '') = 'ein';
$$;
revoke all on function public.app_state_fileindex_dispo_an() from public, anon, authenticated;
grant execute on function public.app_state_fileindex_dispo_an() to service_role;
comment on function public.app_state_fileindex_dispo_an() is
  'FILEINDEX-DISPO (20261113432350) : read_from["app_state.fileindex_dispo_eng"] = ''ein''.';

-- ② ---------------------------------------------------------------------------
create or replace function public.app_state_fileindex_dispo_urteil(p_key text)
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_drole text;
begin
  if p_key is null or position('fileindex' in p_key) = 0 then return null; end if;   -- chemin rapide : toute autre clé
  if current_setting('app.fileindex_dispo_frei', true) = 'ja' then return null; end if;   -- calcul du droit d'écrire (⑥)
  if public.app_state_grundschluessel(p_key) <> 'state:fileindex' then return null; end if;
  if not public.app_state_fileindex_dispo_an() then return null; end if;              -- AUS : muet
  if auth.uid() is null or public.app_state_ma_sitzung() then return null; end if;    -- MA : sa part A10 ; service : inchangé
  v_drole := public.app_state_drole();
  if v_drole is null or not exists (select 1 from public.app_state_dispo_profil d where d.drole = v_drole) then
    return null;
  end if;
  return false;   -- session Dispo : la ligne entière est cachée, la part « dispo » la remplace
end;
$$;
revoke all on function public.app_state_fileindex_dispo_urteil(text) from public, anon, authenticated;
grant execute on function public.app_state_fileindex_dispo_urteil(text) to service_role;
comment on function public.app_state_fileindex_dispo_urteil(text) is
  'FILEINDEX-DISPO (20261113432350) : false pour state:fileindex et une session Dispo sous read_from["app_state.fileindex_dispo_eng"] = ''ein'' ; sinon null. Greffé dans app_state_lesbar avant AUS-06.';

-- ②bis -------------------------------------------------------------------------
create or replace function public.app_state_fileindex_dispo_schreib_urteil(p_key text)
returns boolean
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  v_drole text;
  v       boolean;
begin
  if p_key is null or position('fileindex' in p_key) = 0 then return null; end if;
  if current_setting('app.fileindex_dispo_frei', true) = 'ja' then return null; end if;   -- l'appel intérieur
  if public.app_state_grundschluessel(p_key) <> 'state:fileindex' then return null; end if;
  if not public.app_state_fileindex_dispo_an() then return null; end if;
  if auth.uid() is null or public.app_state_ma_sitzung() then return null; end if;
  v_drole := public.app_state_drole();
  if v_drole is null or not exists (select 1 from public.app_state_dispo_profil d where d.drole = v_drole) then
    return null;
  end if;
  perform set_config('app.fileindex_dispo_frei', 'ja', true);
  begin
    v := public.app_state_schreibbar(p_key);   -- le verdict d'aujourd'hui : ② muet pendant ce calcul
  exception when others then
    perform set_config('app.fileindex_dispo_frei', '', true);
    raise;
  end;
  perform set_config('app.fileindex_dispo_frei', '', true);
  return coalesce(v, false);
end;
$$;
revoke all on function public.app_state_fileindex_dispo_schreib_urteil(text) from public, anon, authenticated;
grant execute on function public.app_state_fileindex_dispo_schreib_urteil(text) to service_role;
comment on function public.app_state_fileindex_dispo_schreib_urteil(text) is
  'FILEINDEX-DISPO (20261113432350) : sous EIN, pour state:fileindex et une session Dispo, app_state_schreibbar recalculé avec le juge de lecture 432350 muet (drapeau de transaction app.fileindex_dispo_frei) = le verdict d''écriture d''aujourd''hui ; sinon null. Greffé en tête de app_state_schreibbar.';

-- ③ ---------------------------------------------------------------------------
create or replace function public.app_state_fileindex_dispo_sicht(p_key text, p_wert jsonb)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_vor text := case when p_key like 'demo:%' then 'demo:' else '' end;
begin
  if p_wert is null then return null; end if;
  if not public.app_state_fileindex_dispo_an() then return p_wert; end if;   -- AUS : la valeur telle quelle
  if jsonb_typeof(p_wert) <> 'array' then
    raise warning 'FILEINDEX-DISPO : state:fileindex de forme inattendue — part Dispo vide';
    return '[]'::jsonb;
  end if;
  return coalesce((
    select jsonb_agg(i.e order by i.n)
      from jsonb_array_elements(p_wert) with ordinality i(e, n)
      cross join lateral (select btrim(case when jsonb_typeof(i.e) = 'object' then coalesce(i.e ->> 'id', '')
                                            when jsonb_typeof(i.e) = 'string' then i.e #>> '{}' else '' end) as id) x
     where x.id <> ''
       and coalesce(public.app_state_lesbar(v_vor || 'file:' || x.id), false)), '[]'::jsonb);
end;
$$;
revoke all on function public.app_state_fileindex_dispo_sicht(text, jsonb) from public, anon, authenticated;
grant execute on function public.app_state_fileindex_dispo_sicht(text, jsonb) to service_role;
comment on function public.app_state_fileindex_dispo_sicht(text, jsonb) is
  'FILEINDEX-DISPO (20261113432350) : la part Dispo de state:fileindex — les entrées dont la session lit file:<id> (app_state_lesbar), dans l''ordre ; AUS : la valeur telle quelle ; forme inattendue : [].';

-- ④ greffe : le projecteur ------------------------------------------------------
do $do$
declare
  v_def  text := pg_get_functiondef('public.app_state_ma_projektion(text, text, jsonb)'::regprocedure);
  v_alt  text := '    else null end;';
  v_neu  text := '    when ''fileindex_dispo'' then public.app_state_fileindex_dispo_sicht(p_key, p_wert)   -- 20261113432350' || chr(10) || '    else null end;';
begin
  if position('20261113432350' in v_def) > 0 then return; end if;   -- rejouable
  if to_regprocedure('public.app_state_datei_waise_urteil(text)') is null
     or position('/* WAISE 13.11 */' in coalesce(pg_get_functiondef(to_regprocedure('public.app_state_lesbar(text)')), '')) = 0 then
    return;   -- 431440 absente : NOTICE de la garde
  end if;
  if position(chr(13) in v_def) > 0 then
    raise exception 'FILEINDEX-DISPO : app_state_ma_projektion porte des \r, greffe refusée';
  end if;
  if (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt) = 0 then
    raise notice 'FILEINDEX-DISPO : motif de app_state_ma_projektion absent de ce monde, rien greffé';
    return;
  end if;
  if (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt) <> 1 then
    raise exception 'FILEINDEX-DISPO : motif de app_state_ma_projektion trouvé % fois (attendu 1)',
      (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt);
  end if;
  execute replace(v_def, v_alt, v_neu);
end
$do$;
revoke all on function public.app_state_ma_projektion(text, text, jsonb) from public, anon, authenticated;

-- ⑤ greffe : app_state_lesbar ----------------------------------------------------
do $do$
declare
  v_def  text := pg_get_functiondef('public.app_state_lesbar(text)'::regprocedure);
  v_alt  text := 'public.app_state_lese_rest_urteil(p_key) /* 20261111429500 AUS-06 */';
  v_neu  text := 'public.app_state_fileindex_dispo_urteil(p_key) /* 20261113432350 */, public.app_state_lese_rest_urteil(p_key) /* 20261111429500 AUS-06 */';
  v_n    int;
begin
  if position('/* 20261113432350 */' in v_def) > 0 then return; end if;   -- rejouable
  if to_regprocedure('public.app_state_datei_waise_urteil(text)') is null
     or position('/* WAISE 13.11 */' in coalesce(pg_get_functiondef(to_regprocedure('public.app_state_lesbar(text)')), '')) = 0 then
    return;   -- 431440 absente : NOTICE de la garde
  end if;
  if position(chr(13) in v_def) > 0 then
    raise exception 'FILEINDEX-DISPO : app_state_lesbar porte des \r, greffe refusée';
  end if;
  v_n := (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt);
  if v_n = 0 then
    raise notice 'FILEINDEX-DISPO : motif AUS-06 absent de app_state_lesbar dans ce monde, rien greffé';
    return;
  end if;
  if v_n <> 1 then
    raise exception 'FILEINDEX-DISPO : motif AUS-06 de app_state_lesbar trouvé % fois (attendu 1)', v_n;
  end if;
  execute replace(v_def, v_alt, v_neu);
end
$do$;
grant execute on function public.app_state_lesbar(text) to authenticated, service_role;

-- ⑤bis greffe : app_state_schreibbar (en tête) ---------------------------------
do $do$
declare
  v_def  text := pg_get_functiondef('public.app_state_schreibbar(text)'::regprocedure);
  v_alt  text := '  if v_gk = ''app:ui'' then return public.authorize(''anzeige.write''); end if;';
  v_neu  text := '  v_u := public.app_state_fileindex_dispo_schreib_urteil(p_key); /* 20261113432350 */ if v_u is not null then return v_u; end if;' || chr(10)
                 || '  if v_gk = ''app:ui'' then return public.authorize(''anzeige.write''); end if;';
  v_n    int;
begin
  if position('/* 20261113432350 */' in v_def) > 0 then return; end if;   -- rejouable
  if to_regprocedure('public.app_state_datei_waise_urteil(text)') is null
     or position('/* WAISE 13.11 */' in coalesce(pg_get_functiondef(to_regprocedure('public.app_state_lesbar(text)')), '')) = 0 then
    return;   -- 431440 absente : NOTICE de la garde
  end if;
  if position(chr(13) in v_def) > 0 then
    raise exception 'FILEINDEX-DISPO : app_state_schreibbar porte des \r, greffe refusée';
  end if;
  v_n := (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt);
  if v_n = 0 or position('v_u  boolean;' in v_def) = 0 then
    raise notice 'FILEINDEX-DISPO : motif de tête de app_state_schreibbar absent de ce monde, rien greffé';
    return;
  end if;
  if v_n <> 1 then
    raise exception 'FILEINDEX-DISPO : motif de tête de app_state_schreibbar trouvé % fois (attendu 1)', v_n;
  end if;
  execute replace(v_def, v_alt, v_neu);
end
$do$;

-- ⑥ la part « dispo » de state:fileindex ----------------------------------------
-- Seulement si les TROIS greffes sont en place (sinon NOTICE : une part sans ligne cachée ne servirait à rien).
do $do$
begin
  if position('/* 20261113432350 */' in pg_get_functiondef('public.app_state_lesbar(text)'::regprocedure)) = 0
     or position('/* 20261113432350 */' in pg_get_functiondef('public.app_state_schreibbar(text)'::regprocedure)) = 0
     or position('20261113432350' in pg_get_functiondef('public.app_state_ma_projektion(text, text, jsonb)'::regprocedure)) = 0 then
    raise notice 'FILEINDEX-DISPO : greffes absentes dans ce monde, spec de state:fileindex inchangée';
    return;
  end if;
  if not exists (select 1 from public.app_state_eigen_spec where grundschluessel = 'state:fileindex') then
    raise exception 'FILEINDEX-DISPO : app_state_eigen_spec sans ligne state:fileindex (20261108100300 attendue)';
  end if;
  update public.app_state_eigen_spec
     set spec = spec || '{"dispo": {"projektor": "fileindex_dispo"}}'::jsonb,
         notiz = case when notiz like '%20261113432350%' then notiz
                      else coalesce(notiz, '') || ' · FILEINDEX-DISPO 13.11.2026 (20261113432350) : Dispo = les pièces qu''elle peut ouvrir, sous read_from app_state.fileindex_dispo_eng.' end
   where grundschluessel = 'state:fileindex';
end
$do$;
