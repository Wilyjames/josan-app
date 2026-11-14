-- 20261113433300 · RENUMÉROTÉE par A.mig (14.11.2026, décision M4 P04–P07) : ex-20261111428600 (m2/zero-ein-fix-stunden-1111 @a000822ffa,
-- corps md5 601aafdc). Corps TEL QUEL ci-dessous, seul cet en-tête est ajouté ; le marqueur « 428600 » des greffes reste (idempotence).
-- Pourquoi : sous 428600 elle aurait greffé app_state_schreibbar AVANT 432530 (posée), qui la redéfinit ; 433300 la pose après.
-- =============================================================================
-- LOT L · suite de 20261111111950 / 20261111111960 (11.11.2026) — À EIN, LE
-- DISPONENT QUI EST AUSSI MITARBEITER GARDE SES PROPRES HEURES.
-- DERRIÈRE LE MÊME INTERRUPTEUR read_from.stunden_ohne_plan_write (AUS = avant).
--
-- CONSTAT (banc src/__tests__/zero-preuve-ein-1111/ma-welt-dispo-konto-*,
-- branche m2/zero-preuve-ein-stunden-1111 @1dfee5a641) : un compte
-- Disposition (profiles.role = 'disposition') de profil materialwirtschaft,
-- kraftstoff ou fuhrpark qui porte AUSSI une fiche Mitarbeiter
-- (profiles.mitarbeiter_id) entre par l'onglet « Mitarbeiter » dans SA vue
-- salarié, en écriture (src/lib/profil-laden.js:328/345, src/legacy/App.jsx
-- :1235/:1238/:3292). Là, « Schicht/Woche bestätigen » écrit state:conf2 puis
-- state:conf, « Ist-Zeit melden » state:ist, la Präsenz du Sakra
-- state:anwesen — la clé ENTIÈRE par REST (sa ligne lui est lisible). Le
-- serveur le juge en profil Dispo (app_state_drole() = son drole) : à EIN,
-- 1950/1960 lui retirent plan.write sur ces clés → 42501 sur son propre geste.
-- L'interrupteur fabriquait donc des erreurs en production.
--
-- CORRECTION (deux GREFFES, aucune fonction recopiée) :
--  ① app_state_stunden_fiche_eigen(p_key) — NOUVELLE, le seul juge de ce cas :
--     vrai SEULEMENT si, à la fois : clé ∈ {state:ist, wa, conf, conf2,
--     durchfuehrung, anwesen} ; interrupteur EIN ; matrice d'écriture armée ;
--     session Dispo (pas une session Mitarbeiter) ; SANS plan.anlegen ; pas
--     state:wa avec schreiben.ln (le LN-Manager garde state:wa, 111960) ; le
--     compte PORTE plan.write et la ligne de l'Ergänzung le nomme (c'est
--     exactement le droit que 1950 retire) ; les autres droits de la ligne ne
--     suffisent pas (sinon il écrit en entier comme avant) ; le compte porte
--     une fiche (profiles.mitarbeiter_id) que app_state_ma_akte() reconnaît
--     (nom connu). EXECUTE : service_role seul (A.mig §11.22) — ses deux
--     appelants (② et ③) sont SECURITY DEFINER ; authenticated → 42501.
--  ② app_state_schreibbar (la porte de la RLS d'écriture) — juste après
--     l'appel du juge Dispo : quand il dit NON (false) et que ① est vrai, la
--     clé est écrivable (app_state_lesbar) — ET ③ juge le contenu. Le juge
--     Dispo de 1950/1960 n'est PAS touché : 1950 et 1960 se rejouent octet
--     pour octet (bancs l14b, l9-l15), sans effacer cette greffe.
--  ③ app_state_ma_eigene_garde (trg_15_app_state_ma_eigene) — la 1re sortie
--     « pas une session Mitarbeiter → passe » ne sort plus quand ① est vrai :
--     l'écriture est jugée ENTRÉE PAR ENTRÉE comme celle d'un Mitarbeiter
--     (app_state_ma_schreibregel : conf/conf2 sa clé de semaine, ist sa
--     cellule, anwesen son Block-Tag, wa/durchfuehrung rien que le rattrapage
--     des clés ; version inchangée ou +1 ; Ganz-Ersetzen refusé).
--  Greffe = pg_get_functiondef + remplacement du motif EXACT : exception si
--  le motif n'apparaît pas exactement une fois ; sautée si la marque 428600
--  est déjà là ; sortie (notice) si la fonction n'existe pas — et les deux
--  sautées (notice) si app_state_schreibbar n'appelle pas du tout le juge
--  Dispo (base sans S1 : 1950/1960 n'y retirent rien). CREATE OR
--  REPLACE garde propriétaire, attributs (SECURITY DEFINER, search_path,
--  STABLE) et grants.
--
-- CE QUI NE CHANGE PAS :
--  · AUS (pas de clé stunden_ohne_plan_write = 'ein') : ① est faux à sa 2e
--    ligne, ② et ③ retombent sur leur chemin d'avant — MOT POUR MOT comme
--    aujourd'hui. À EIN, tout autre refus du juge Dispo reste un refus.
--  · Un compte SANS fiche (ou dont la fiche n'a pas de nom) reste refusé à EIN.
--  · Les entrées d'AUTRUI restent refusées à EIN (③), la carte entière aussi.
--  · Qui planifie (plan.anlegen), le LN-Manager sur state:wa, qui porte un
--    autre droit de la ligne (schreiben.*, sonder.*) : inchangés (① faux).
--  · Les Mitarbeiter (app_state_ma_sitzung) : inchangés (① faux, ③ comme avant).
--  · Aucun déclencheur ajouté ni retiré (c-eventlog ⑤ : même compte) ; aucune
--    donnée touchée ; aucun droit de role_permissions changé.
--
-- ROLLBACK (d'abord, le plus simple : interrupteur AUS — la greffe se tait) ;
-- sinon, retirer les deux greffes puis la fonction :
--   do $r$ declare v text; begin
--     v := pg_get_functiondef('public.app_state_schreibbar(text)'::regprocedure);
--     execute regexp_replace(v, '\n  if v_u is false and public\.app_state_stunden_fiche_eigen\(p_key\)[^\n]*', '');
--     v := pg_get_functiondef('public.app_state_ma_eigene_garde()'::regprocedure);
--     execute regexp_replace(v, 'if not public\.app_state_ma_sitzung\(\) and not public\.app_state_stunden_fiche_eigen\(new\.key\) then return new; end if;[^\n]*',
--                            'if not public.app_state_ma_sitzung() then return new; end if;');
--   end $r$;
--   drop function if exists public.app_state_stunden_fiche_eigen(text);
-- Idempotente (rejouée : les greffes se sautent, ① est remplacée à l'identique).
-- BANC : src/__tests__/zero-preuve-ein-1111/ma-welt-dispo-konto-pglite.test.js
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create or replace function public.app_state_stunden_fiche_eigen(p_key text)
 returns boolean
 language plpgsql
 stable security definer
 set search_path to 'public', 'pg_temp'
as $fn$
declare
  v_gk    text;
  v_recht text;
  v_rest  text;
  v_name  text;
begin
  v_gk := public.app_state_grundschluessel(p_key);
  if v_gk is null or v_gk not in ('state:ist', 'state:wa', 'state:conf', 'state:conf2', 'state:durchfuehrung', 'state:anwesen') then
    return false;
  end if;
  if coalesce((select c.value ->> 'stunden_ohne_plan_write' from public.app_config c where c.key = 'read_from'), '') <> 'ein' then
    return false;
  end if;
  if not coalesce((select s.scharf and s.schreiben_scharf from public.app_state_matrix_schalter s limit 1), false) then
    return false;
  end if;
  if public.app_state_ma_sitzung() then return false; end if;   -- le Mitarbeiter : trg_15, comme avant
  if public.app_state_drole() is null
     or not exists (select 1 from public.app_state_dispo_profil d where d.drole = public.app_state_drole()) then
    return false;
  end if;
  if public.authorize('plan.anlegen') then return false; end if;
  if v_gk = 'state:wa' and public.authorize('schreiben.ln') then return false; end if;   -- 111960
  if not public.authorize('plan.write') then return false; end if;
  select e.recht into v_recht from public.app_state_schreibmatrix_ergaenzung e
   where e.muster = v_gk
      or (right(e.muster, 1) = '*' and left(v_gk, length(e.muster) - 1) = left(e.muster, length(e.muster) - 1))
   order by (e.muster = v_gk) desc, length(e.muster) desc
   limit 1;
  if v_recht is null
     or not exists (select 1 from unnest(string_to_array(v_recht, '|')) t(p) where btrim(t.p) = 'plan.write') then
    return false;
  end if;
  v_rest := array_to_string(array(select btrim(t.p) from unnest(string_to_array(v_recht, '|')) t(p)
                                   where btrim(t.p) not in ('', 'plan.write')), '|');
  if v_rest <> '' and public.app_state_lese_recht(v_rest) then return false; end if;   -- il écrit en entier, comme avant
  if nullif(btrim(coalesce((select p.mitarbeiter_id from public.profiles p where p.id = auth.uid()), '')), '') is null then
    return false;
  end if;
  select a.ma_name into v_name from public.app_state_ma_akte() a;
  return v_name is not null;
end;
$fn$;
revoke all on function public.app_state_stunden_fiche_eigen(text) from public, anon, authenticated;   -- A.mig §11.22 : ses appelants (schreibbar, trg_15) sont DEFINER
grant execute on function public.app_state_stunden_fiche_eigen(text) to service_role;

-- ② ③ -------------------------------------------------------------------------
do $greffe$
declare
  v_ziele text[][] := array[
    array['public.app_state_schreibbar(text)',
          'v_u := public.app_state_dispo_schreib_urteil(p_key);',
          'v_u := public.app_state_dispo_schreib_urteil(p_key);
  if v_u is false and public.app_state_stunden_fiche_eigen(p_key) then v_u := public.app_state_lesbar(p_key); end if;   -- 428600 : sa fiche, jugée entrée par entrée (trg_15)'],
    array['public.app_state_ma_eigene_garde()',
          'if not public.app_state_ma_sitzung() then return new; end if;',
          'if not public.app_state_ma_sitzung() and not public.app_state_stunden_fiche_eigen(new.key) then return new; end if;   -- 428600 : le Disponent sur sa fiche (heures, EIN) est jugé comme un Mitarbeiter']
  ];
  v_oid  regprocedure;
  v_def  text;
  v_n    int;
  i      int;
begin
  for i in 1 .. array_length(v_ziele, 1) loop
    v_oid := to_regprocedure(v_ziele[i][1]);
    if v_oid is null then
      raise notice '428600 : % absente — rien à greffer', v_ziele[i][1];
      continue;
    end if;
    v_def := pg_get_functiondef(v_oid);
    if position('428600' in v_def) > 0 then
      raise notice '428600 : % déjà greffée', v_ziele[i][1];
      continue;
    end if;
    v_n := (length(v_def) - length(replace(v_def, v_ziele[i][2], ''))) / length(v_ziele[i][2]);
    -- Une base où la porte n'appelle PAS le juge Dispo (S1 20261103180000 non posé) : 1950/1960
    -- n'y retirent rien, il n'y a rien à rendre — ni ② ni ③ (③ seul y fermerait ce qui est ouvert).
    if i = 1 and v_n = 0 and position('app_state_dispo_schreib_urteil' in v_def) = 0 then
      raise notice '428600 : % n''appelle pas le juge Dispo — rien à greffer', v_ziele[i][1];
      exit;
    end if;
    if v_n <> 1 then
      raise exception '428600 : motif trouvé % fois dans % (attendu : 1)', v_n, v_ziele[i][1];
    end if;
    execute replace(v_def, v_ziele[i][2], v_ziele[i][3]);
  end loop;
end
$greffe$;
