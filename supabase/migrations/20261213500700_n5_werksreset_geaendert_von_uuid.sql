-- =============================================================================
-- N5 · 20261213500700 · LE WERKSRESET N'ÉCHOUE PLUS SUR urlaub_konto.geaendert_von (Z1, lot N5, 13.12.2026)
-- =============================================================================
-- CONSTAT (serveur-1213.md §3, plpgsql_check ; essai en staging dans un rollback ; reproduit au banc PGlite) :
--  werksreset_tabellen(p_wer, p_grund, false) échoue à CHAQUE appel avec 42804 : l'étape ④ écrit
--    update public.urlaub_konto set …, geaendert_von = coalesce(nullif(btrim(p_wer), ''), 'Werksreset');
--  alors que urlaub_konto.geaendert_von est un uuid (references public.profiles (id)). Toute la transaction
--  échoue : rien n'est vidé (échec sûr), mais la sortie d'usine est impossible pour tout profil.
-- CE QUE FAIT LE FICHIER (ordre de Z1 : seulement le TYPE de la valeur écrite) : greffe d'UNE expression dans le
--  corps en place — geaendert_von = auth.uid() (le profil qui déclenche, celui que la garde authorize() vient
--  d'admettre ; NULL sans session, permis par la colonne). Le nom saisi (p_wer) reste là où il est déjà
--  écrit en texte : le protocole reset_protokoll_schreiben(p_wer => …). Rien d'autre ne change : mêmes tables,
--  même ordre, mêmes colonnes de urlaub_konto (verbraucht = 0, basis_genommen = 0, geaendert_am), aucune autre
--  table de paie touchée, aucun calcul de paie changé, mêmes droits (create or replace via pg_get_functiondef).
--  Le corps n'est greffé QUE s'il est celui du dépôt (md5 7e5c11a6…) et si l'expression s'y trouve UNE fois ;
--  sinon un avertissement, rien ne change. Rejouable (déjà greffé → notice).
-- RÜCKWEG : supabase/rollback/20261213500700_n5_werksreset_geaendert_von_uuid_inverse.sql (l'expression d'avant).
-- BANC : src/__tests__/n5-serveur-1213/werksreset-pglite.test.js
-- =============================================================================
do $n5$
declare
  v_oid oid := to_regprocedure('public.werksreset_tabellen(text,text,boolean)');
  v_md5 text;
  v_def text;
  v_alt constant text := $a$geaendert_von = coalesce(nullif(btrim(p_wer), ''), 'Werksreset');$a$;
  v_neu constant text := $a$geaendert_von = auth.uid();   /* N5 20261213500700 : uuid du profil (la colonne est uuid) ; p_wer reste au protocole */$a$;
  v_n int;
begin
  if v_oid is null then
    raise notice 'N5 20261213500700 : werksreset_tabellen absente — rien à faire';
    return;
  end if;
  v_def := pg_get_functiondef(v_oid);
  if position('N5 20261213500700' in v_def) > 0 then
    raise notice 'N5 20261213500700 : déjà posée';
    return;
  end if;
  select md5(replace(p.prosrc, E'\r', '')) into v_md5 from pg_proc p where p.oid = v_oid;
  v_n := (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt);
  if v_md5 <> '7e5c11a609eafd5fb8eb8a7ce3ca2ff5' or v_n <> 1 then
    raise warning 'N5 20261213500700 : werksreset_tabellen n''est pas le corps attendu (md5 %, motif % fois) — laissée telle quelle', v_md5, v_n;
    return;
  end if;
  execute replace(v_def, v_alt, v_neu);
end
$n5$;
