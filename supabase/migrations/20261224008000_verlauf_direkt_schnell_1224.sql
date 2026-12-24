-- =============================================================================
-- 20261224008000 · Z1 (24.12.2026, compte 4, audit du serveur V5) : LA LECTURE DIRECTE DU JOURNAL SANS UNE REQUÊTE PAR LIGNE.
-- ÉCRITE SEULEMENT : COORD la pose. Aucun ordre imposé avec les autres migrations du jour.
--
-- CONSTAT : la règle de lecture d'event_log demande pour chaque ligne « faut-il la cacher ? » (verlauf_direkt_verdeckt). Presque aucune ligne ne porte un
--   montant ni une donnée de personne, mais la fonction ouvrait quand même une requête à chaque fois : 17 µs par ligne.
-- CORRECTIF : si la ligne n'est d'aucune des trois sortes, la réponse est « non », tout de suite. Sinon, le texte d'hier, mot pour mot.
-- MESURE (PostgreSQL 17, 40 000 lignes) : 2 001 lignes du journal, 50 → 10 ms ; 2 µs par ligne.
-- CE QUI NE CHANGE PAS : la réponse ; signature, volatilité, search_path, SECURITY DEFINER, droits, règles de lecture.
-- SÛRETÉ : le corps n'est remplacé que si son md5 est celui attendu ; sinon rien, avec un avertissement. Rejouable. verlauf_seite n'est pas touchée.
-- ROLLBACK : supabase/rollback/20261224008000_verlauf_direkt_schnell_1224_inverse.sql
-- BANC : src/__tests__/serveur-1224/verlauf-direkt-pglite.test.js
-- =============================================================================
do $lot$
declare
  f     record;
  v_oid oid;
  v_src text;
  v_def text;
begin
  for f in select * from (values
    -- public.verlauf_direkt_verdeckt(text,jsonb)
    ('public.verlauf_direkt_verdeckt(text,jsonb)', '30f09c4cf73bb70cfb0faf537c79e3f3', 'plpgsql', $koerper$#variable_conflict use_column
begin
  -- Z1 1224 : presque chaque ligne n'est aucune des trois sortes : la réponse est là, sans ouvrir de requête
  if (public.verlauf_lohnsatz_zeile(p_aktion, p_payload) or public.verlauf_austritt_satz_zeile(p_aktion, p_payload)
      or public.verlauf_person_zeile(p_aktion, p_payload)) is false then return false; end if;
  return (
  select ((public.verlauf_lohnsatz_zeile(p_aktion, p_payload) and public.verlauf_lohnsatz_maske_an())
          or (public.verlauf_austritt_satz_zeile(p_aktion, p_payload) and public.verlauf_austritt_satz_maske_an()))
     and not public.app_state_lese_recht('lohn.betraege_lesen') or (public.verlauf_person_zeile(p_aktion, p_payload) and public.verlauf_person_verdeckt()) );
end;
$koerper$)
  ) w(sig, md5_vorher, sprache, koerper) loop
    v_oid := to_regprocedure(f.sig);
    if v_oid is null then raise warning 'Z1 20261224008000 : % fehlt', f.sig; continue; end if;
    select replace(p.prosrc, E'\r', '') into v_src from pg_catalog.pg_proc p where p.oid = v_oid;
    if v_src = f.koerper then continue; end if;   -- schon da
    if md5(v_src) <> f.md5_vorher then
      raise warning 'Z1 20261224008000 : % n''est pas le corps attendu (md5 %), laissée telle quelle', f.sig, md5(v_src);
      continue;
    end if;
    -- signature, volatilité, SECURITY DEFINER, search_path, propriétaire et droits d'exécution : repris de la base, inchangés
    v_def := pg_catalog.pg_get_functiondef(v_oid);
    v_def := left(v_def, position(E'\nAS $function$' in v_def) - 1);
    execute regexp_replace(v_def, E'\n LANGUAGE [a-z]+\n', E'\n LANGUAGE ' || f.sprache || E'\n') || E'\nAS ' || quote_literal(f.koerper);
  end loop;
end
$lot$;
