-- =============================================================================
-- M2.s-paie · S-PAIE-08 (11.11.2026) — app_state_eigen_mischen : la branche
-- « liste » ne recopie plus la liste entière à chaque élément.
--
-- OÙ : app_state_eigen_schreiben fond la part qu'une session renvoie (spec à
-- « teile » : state:sonstige_antraege, state:fuelreq, state:fuhrpark,
-- state:notation, state:verwaltung) dans la valeur entière par
-- app_state_eigen_mischen(spec, voll, neu, ids, name).
--
-- MESURÉ (PGlite, session Mitarbeiter, state:sonstige_antraege, un Antrag
-- déposé) : la fonction seule 500 entrées 127 ms · 1 000 → 365 ms ·
-- 2 000 → 1 277 ms ; le dépôt entier à 2 000 : ≈ 2,7 s. Quadratique :
--   ⓐ `vmap := vmap || jsonb_build_object(id, mein)` recopie l'objet à chaque
--      élément ;
--   ⓑ `res := res || jsonb_build_array(…)` recopie le tableau à chaque élément.
--
-- CORRECTION — même résultat, mêmes refus, dans le même ordre :
--   ⓐ eig_a (mes ids, dans l'ordre, doublons compris) et vmap (la PREMIÈRE
--      occurrence de chaque id gagne) en UNE requête ; app_state_eigen_ist et
--      app_state_eigen_id sont des fonctions pures (IMMUTABLE), appelées sur les
--      mêmes éléments avec les mêmes arguments ; un objet jsonb n'a pas d'ordre
--      de clés : même vmap.
--   ⓑ res s'accumule dans un tableau PL/pgSQL (array_append, sans recopie) et
--      redevient jsonb une fois, à l'endroit où l'ancien corps le relisait
--      (`vorne || res || hinten`). Les refus levés dans la boucle ne lisent pas
--      res : ils tombent au même élément, avec le même message.
-- GREFFE (technique de 20261108100100) : le corps en place est relu
-- (pg_get_functiondef) ; sept motifs reconnus mot pour mot, chacun une seule
-- fois (sinon : P0001, rien n'est changé). Mêmes attributs, mêmes droits.
--
-- CE QUI NE CHANGE PAS : aucune valeur écrite, aucun refus, aucun droit, aucun
-- calcul de paie — pas d'interrupteur. Preuve : banc
-- src/__tests__/m2-s-paie/s-paie-08-eigen-mischen-pglite.test.js (les cinq
-- specs réelles, entrées tirées au hasard à graine fixe : même sortie ou même
-- code et même message d'erreur, avant / après).
--
-- Idempotente (la greffe se reconnaît à « S-PAIE-08 »). Aucune donnée touchée.
-- ROLLBACK : la greffe inverse, ou rejouer la dernière définition
--            (20261103172000_lotc_eigen_lesen_schnell.sql et suivantes).
-- =============================================================================
do $do$
declare
  v_oid regprocedure := to_regprocedure('public.app_state_eigen_mischen(jsonb, jsonb, jsonb, text[], text)');
  v_def text := case when v_oid is not null then pg_get_functiondef(v_oid) end;
  v_paare text[][] := array[
    -- ⓪ une variable de plus
    array[$a$  geaendert jsonb := '[]';
$a$, $n$  geaendert jsonb := '[]';
  res_a jsonb[];        -- S-PAIE-08 : res, sans recopie
$n$],
    -- ⓐ eig_a et vmap en une requête
    array[$a$      for e in select jsonb_array_elements(vv) loop
        id := public.app_state_eigen_id(e, t -> 'id');
        if id is null then continue; end if;
        mein := public.app_state_eigen_ist(e, t -> 'eigen', p_ids, p_name, va);
        if mein then eig_a := eig_a || to_jsonb(id); end if;
        if not vmap ? id then vmap := vmap || jsonb_build_object(id, mein); end if;
      end loop;
$a$, $n$      -- S-PAIE-08 (20261111420300) : eig_a (mes ids, dans l'ordre) et vmap (première
      -- occurrence de chaque id) en une requête — avant, vmap était recopié à chaque élément.
      select coalesce(jsonb_agg(to_jsonb(x.xid) order by x.xn) filter (where x.xmein), '[]'::jsonb),
             coalesce(jsonb_object_agg(x.xid, x.xmein) filter (where x.xerst), '{}'::jsonb)
        into eig_a, vmap
        from (select y.xid, y.xn,
                     public.app_state_eigen_ist(y.xe, t -> 'eigen', p_ids, p_name, va) as xmein,
                     row_number() over (partition by y.xid order by y.xn) = 1 as xerst
                from (select z.xe, z.xn, public.app_state_eigen_id(z.xe, t -> 'id') as xid
                        from jsonb_array_elements(vv) with ordinality z(xe, xn)) y
               where y.xid is not null) x;
$n$],
    -- ⓑ res dans un tableau
    array[$a$      res := '[]';
$a$, $n$      res_a := '{}';
$n$],
    array[$a$        if ae is null then res := res || jsonb_build_array(e); continue; end if;
$a$, $n$        if ae is null then res_a := array_append(res_a, e); continue; end if;
$n$],
    array[$a$        if ne = ae then res := res || jsonb_build_array(e); continue; end if;
$a$, $n$        if ne = ae then res_a := array_append(res_a, e); continue; end if;
$n$],
    array[$a$        res := res || jsonb_build_array(neu);
$a$, $n$        res_a := array_append(res_a, neu);
$n$],
    array[$a$      res := vorne || res || hinten;
$a$, $n$      res := vorne || coalesce(to_jsonb(res_a), '[]'::jsonb) || hinten;
$n$]];
  v_i int;
  v_alt text;
begin
  if v_def is null then
    raise notice 'S-PAIE-08 : greffe sautée — app_state_eigen_mischen absente de cette base';
    return;
  end if;
  if position('S-PAIE-08' in v_def) > 0 then return; end if;   -- déjà greffée
  for v_i in 1 .. array_length(v_paare, 1) loop
    v_alt := v_paare[v_i][1];
    if (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt) <> 1 then
      raise exception 'S-PAIE-08 : app_state_eigen_mischen — le motif % manque ou n''est pas unique ; rien n''est changé', v_i
        using errcode = 'P0001';
    end if;
  end loop;
  for v_i in 1 .. array_length(v_paare, 1) loop
    v_def := replace(v_def, v_paare[v_i][1], v_paare[v_i][2]);
  end loop;
  execute v_def;
end
$do$;
-- (create or replace garde les droits de la fonction greffée)
