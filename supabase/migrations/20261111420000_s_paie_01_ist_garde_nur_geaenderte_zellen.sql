-- =============================================================================
-- M2.s-paie · S-PAIE-01 (11.11.2026) — state:ist : la garde trg_15z
-- (app_state_ist_pruefung_garde) ne parcourt plus que les cases CHANGÉES.
--
-- MESURÉ (banc src/__tests__/m2-s-paie/s-paie-01-ist-garde-pglite.test.js,
-- state:ist de 20 000 cases ≈ 800 Ko, session Dispo, PGlite — la FORME compte,
-- pas les millisecondes du staging) :
--   · 1 case changée   : la garde coûte ≈ 155 ms sur ≈ 185 ms d'écriture ;
--   · 30 cases changées : ≈ 2 500 ms (sans la garde : ≈ 35 ms).
-- Deux causes, dans le corps de 20261108100100 :
--   ① la boucle visite TOUTES les clés (ancien ∪ nouveau) et relit quatre fois
--      chaque case, pour n'en retenir que celles qui diffèrent ;
--   ② pour chaque case changée d'une session Dispo,
--      app_state_ist_reine_verschiebung déroule TOUT l'ancien document (deux
--      regexp par case) : changées × toutes.
--
-- CORRECTION — même jugement, case pour case :
--   ① les cases qui diffèrent sortent d'UNE jointure (jsonb_each ancien ⟗
--      jsonb_each nouveau, valeur « is distinct from ») ; la boucle ne voit
--      qu'elles. Une case dont la valeur brute est la même des deux côtés
--      donnait v_a = v_b : l'ancienne boucle la sautait (« continue when »).
--   ② app_state_ist_reine_verschiebung reçoit, à la place de l'ancien document
--      entier, ses seules entrées dont la valeur a changé ou disparu. Elle ne
--      retient de toute façon que les sources « (p_neu -> a.k) is distinct from
--      a.v » (une case qui a QUITTÉ sa place) : une entrée restée telle quelle
--      n'est jamais une source, et la boucle ne modifie jamais une case
--      inchangée (elle ne réécrit `meldung` que sur une case changée). Le
--      résultat est donc le même. La fonction elle-même n'est PAS touchée.
--   L'ordre de visite reste celui d'avant (la même union de clés, filtrée) :
--   quand deux cases sont refusables, le message nomme la même.
--   GREFFE (la technique de 20261108100100) : le corps en place est relu
--   (pg_get_functiondef) et seules trois lignes changent — la déclaration de
--   deux variables, l'en-tête de la boucle, l'argument de
--   app_state_ist_reine_verschiebung. Tout le reste est celui de la base, mot
--   pour mot : mêmes messages, mêmes codes, mêmes attributs, mêmes grants. Un
--   corps plus ancien (sans le déplacement pur de 20261107137500) reçoit ① seul.
--
-- CE QUI NE CHANGE PAS : aucun droit, aucune case acceptée ou refusée, aucune
-- valeur écrite, aucun calcul de paie — donc pas d'interrupteur. Preuve : le
-- banc rejoue les mêmes écritures (tirées au hasard, graine fixe, sessions
-- Mitarbeiter / Dispo avec et sans sonder.zeit_abrechnen, déplacements purs
-- compris) contre l'ancien corps et contre le nouveau, et exige le même code
-- d'erreur, le même message et la même valeur écrite.
--
-- Idempotente (la greffe se reconnaît à « v_quelle » et ne se rejoue pas).
-- Aucune donnée touchée.
-- ROLLBACK : la greffe inverse (les trois motifs « neu » → « alt » ci-dessous),
--            ou rejouer 20261104080000, 20261107137500/137600 et 20261108100100.
-- =============================================================================
do $do$
declare
  v_oid regprocedure := to_regprocedure('public.app_state_ist_pruefung_garde()');
  v_def text := case when v_oid is not null then pg_get_functiondef(v_oid) end;
  -- ⓐ deux variables de plus
  v_dek_alt text := E'  v_neu_an boolean := false;\n';
  v_dek_neu text := E'  v_neu_an boolean := false;\n'
                 || E'  v_keys   text[];   -- S-PAIE-01 : les cases dont la valeur diffère\n'
                 || E'  v_quelle jsonb;    -- S-PAIE-01 : l''ancien document réduit à ces cases\n';
  -- ⓑ la boucle : les cases qui diffèrent, dans l'ordre de visite d'avant
  v_sch_alt text := E'  for v_k in select k from (select jsonb_object_keys(v_alt) k union select jsonb_object_keys(v_neu)) x loop\n';
  v_sch_neu text := E'  -- S-PAIE-01 (20261111420000) : une seule passe pour trouver les cases qui diffèrent.\n'
                 || E'  select coalesce(array_agg(coalesce(a.key, b.key)), ''{}''::text[]),\n'
                 || E'         coalesce(jsonb_object_agg(a.key, a.value) filter (where a.key is not null), ''{}''::jsonb)\n'
                 || E'    into v_keys, v_quelle\n'
                 || E'    from jsonb_each(v_alt) a\n'
                 || E'    full join jsonb_each(v_neu) b on b.key = a.key\n'
                 || E'   where a.value is distinct from b.value;\n'
                 || E'  -- Même ORDRE de visite qu''avant (la même union, le même agrégat) : quand deux\n'
                 || E'  -- cases sont refusables, c''est la même qui est nommée. « offset 0 » : le filtre\n'
                 || E'  -- reste AU-DESSUS de l''union.\n'
                 || E'  for v_k in select x.k from (select jsonb_object_keys(v_alt) k union select jsonb_object_keys(v_neu) offset 0) x\n'
                 || E'              where x.k = any (v_keys) loop\n';
  -- ⓒ le déplacement pur ne déroule plus que les cases changées de l'ancien
  v_rv_alt text := 'public.app_state_ist_reine_verschiebung(v_alt, v_neu, v_k, v_b)';
  v_rv_neu text := 'public.app_state_ist_reine_verschiebung(v_quelle, v_neu, v_k, v_b)';
  v_n integer;
begin
  if v_def is null then
    raise notice 'S-PAIE-01 : greffe sautée — app_state_ist_pruefung_garde() absente de cette base';
    return;
  end if;
  if position('v_quelle' in v_def) > 0 then return; end if;   -- déjà greffée
  if (length(v_def) - length(replace(v_def, v_dek_alt, ''))) / length(v_dek_alt) <> 1
     or (length(v_def) - length(replace(v_def, v_sch_alt, ''))) / length(v_sch_alt) <> 1 then
    raise exception 'S-PAIE-01 : app_state_ist_pruefung_garde — la déclaration ou la boucle attendue manque ou n''est pas unique ; rien n''est changé'
      using errcode = 'P0001';
  end if;
  v_n := (length(v_def) - length(replace(v_def, v_rv_alt, ''))) / length(v_rv_alt);
  if v_n > 1 then
    raise exception 'S-PAIE-01 : app_state_ist_pruefung_garde — app_state_ist_reine_verschiebung appelée % fois ; rien n''est changé', v_n
      using errcode = 'P0001';
  end if;
  execute replace(replace(replace(v_def, v_dek_alt, v_dek_neu), v_sch_alt, v_sch_neu), v_rv_alt, v_rv_neu);
end
$do$;
-- (create or replace garde les droits de la fonction greffée)
