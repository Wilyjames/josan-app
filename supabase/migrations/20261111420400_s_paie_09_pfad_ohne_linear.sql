-- =============================================================================
-- M2.s-paie · S-PAIE-09 (11.11.2026) — app_state_pfad_ohne : les règles « ohne »
-- (montants d'autrui cachés / remis) ne sont plus quadratiques.
--
-- OÙ : app_state_eigen_ohne (écriture : le serveur REMET dans la valeur
-- envoyée les champs que la session ne voit pas) et la lecture des petites
-- valeurs appellent app_state_pfad_ohne une fois par chemin de la spec
-- (state:sonstige_antraege : 6 chemins ; state:antraege, state:zeitbefunde,
-- state:monatsabschluss, state:fuelreq…).
--
-- MESURÉ (PGlite, banc s-paie-09) : un Teamleiter (sans lohn.betraege_lesen)
-- change UN champ d'un Antrag dans state:sonstige_antraege : 1 000 demandes
-- ≈ 3,9 s · 2 000 → ≈ 15 s. Deux causes, dans le corps en place :
--   ① branche tableau : l'entrée d'avant se cherche par
--      `select … from jsonb_array_elements(p_alt) … limit 1` — toute la liste
--      relue pour CHAQUE entrée ; et `aus := aus || …` recopie la sortie ;
--   ② branche objet : `aus := aus || jsonb_build_object(…)` recopie l'objet à
--      chaque clé.
--
-- CORRECTION — même résultat, mêmes refus, dans le même ordre :
--   ① l'entrée d'avant vient d'une table id → PREMIÈRE entrée objet de même id
--      (distinct on … order by position = le `limit 1` d'avant, qui rendait la
--      première dans l'ordre de la liste) ; les entrées sans id gardent la même
--      position (p_alt -> i - 1) ; la sortie s'accumule dans un tableau ;
--   ② la boucle sur les clés est la même (mêmes appels, même ordre, mêmes
--      refus) ; clés et valeurs s'accumulent, l'objet se bâtit une fois.
--   Le reste du corps est inchangé.
-- GREFFE (technique de 20261108100100) : trois motifs du corps en place,
-- reconnus mot pour mot, chacun une seule fois (sinon : P0001, rien changé).
-- Mêmes attributs (STABLE, search_path), mêmes droits.
--
-- CE QUI NE CHANGE PAS : aucune valeur écrite ou lue, aucun refus, aucun
-- droit, aucun calcul de paie — pas d'interrupteur. Preuve : banc
-- src/__tests__/m2-s-paie/s-paie-09-pfad-ohne-pglite.test.js (règles « ohne »
-- réelles de toutes les specs, valeurs au hasard à graine fixe, en lecture et
-- en écriture : même sortie, ou même code et même message).
--
-- Idempotente (la greffe se reconnaît à « S-PAIE-09 »). Aucune donnée touchée.
-- ROLLBACK : la greffe inverse (motifs « neu » → « alt » ci-dessous).
-- =============================================================================
do $do$
declare
  v_oid regprocedure := to_regprocedure('public.app_state_pfad_ohne(jsonb, jsonb, text[], text[], jsonb)');
  v_def text := case when v_oid is not null then pg_get_functiondef(v_oid) end;
  v_paare text[][] := array[
    array[$a$  nur  text[];
$a$, $n$  nur  text[];
  v_ks   text[];     -- S-PAIE-09 : clés, valeurs, entrées accumulées sans recopie
  v_vs   jsonb[];
  v_amap jsonb;       -- S-PAIE-09 : id → première entrée de p_alt
$n$],
    array[$a$      aus := '{}';
      for k, e in select * from jsonb_each(p_neu) loop
        aus := aus || jsonb_build_object(k, case when h = '*fremd' and (k = any(coalesce(p_ids, '{}'))
                                                    or ('email:' || lower(btrim(k))) = any(coalesce(p_ids, '{}'))) then e
                 else public.app_state_pfad_ohne(e, case when jsonb_typeof(p_alt) = 'object' then p_alt -> k end, rest, p_ids, p_regel) end);
      end loop;
      return aus;
$a$, $n$      -- S-PAIE-09 (20261111420400) : même boucle, mêmes refus ; clés et valeurs s'accumulent
      -- dans deux tableaux et l'objet se bâtit une fois (avant : recopié à chaque clé).
      v_ks := '{}'; v_vs := '{}';
      for k, e in select * from jsonb_each(p_neu) loop
        v_ks := array_append(v_ks, k);
        v_vs := array_append(v_vs, case when h = '*fremd' and (k = any(coalesce(p_ids, '{}'))
                                                    or ('email:' || lower(btrim(k))) = any(coalesce(p_ids, '{}'))) then e
                 else public.app_state_pfad_ohne(e, case when jsonb_typeof(p_alt) = 'object' then p_alt -> k end, rest, p_ids, p_regel) end);
      end loop;
      return coalesce((select jsonb_object_agg(u.xk, coalesce(u.xv, 'null'::jsonb)) from unnest(v_ks, v_vs) u(xk, xv)), '{}'::jsonb);
$n$],
    array[$a$      aus := '[]';
      for e, i in select x, n from jsonb_array_elements(p_neu) with ordinality as t(x, n) loop
        a := null;
        if jsonb_typeof(p_alt) = 'array' then
          if jsonb_typeof(e) = 'object' and nullif(e ->> 'id', '') is not null then
            select y into a from jsonb_array_elements(p_alt) y
             where jsonb_typeof(y) = 'object' and y ->> 'id' = e ->> 'id' limit 1;
          else
            a := p_alt -> (i - 1)::int;
          end if;
        end if;
        -- « *fremd » : une entrée à moi reste entière (règle « eigen » : maId, nom ;
        -- sinon id ou e-mail) ; « wenn » : la règle ne touche que les entrées qui le portent.
        mein := h = '*fremd' and jsonb_typeof(e) = 'object'
                and case when p_regel ? 'eigen'
                         then public.app_state_ohne_mein(e, p_regel -> 'eigen', p_ids, p_regel ->> 'name')
                              or (a is not null and public.app_state_ohne_mein(a, p_regel -> 'eigen', p_ids, p_regel ->> 'name'))
                         else coalesce(e ->> 'id', '') = any(coalesce(p_ids, '{}'))
                              or ('email:' || lower(btrim(coalesce(e ->> 'email', '')))) = any(coalesce(p_ids, '{}')) end;
        if mein or (p_regel ? 'wenn' and not (e @> (p_regel -> 'wenn') or coalesce(a @> (p_regel -> 'wenn'), false))) then
          aus := aus || jsonb_build_array(e);
          continue;
        end if;
        aus := aus || jsonb_build_array(public.app_state_pfad_ohne(e, a, rest, p_ids, p_regel));
      end loop;
      return aus;
$a$, $n$      -- S-PAIE-09 (20261111420400) : l'entrée d'avant se trouve par une table id → première
      -- entrée (bâtie une fois ; avant : toute la liste relue pour chaque entrée), et la
      -- sortie s'accumule sans recopie. Même boucle, mêmes règles, même ordre.
      v_vs := '{}';
      v_amap := null;
      if jsonb_typeof(p_alt) = 'array' then
        select jsonb_object_agg(q.xid, q.xy) into v_amap
          from (select distinct on (y.xy ->> 'id') y.xy ->> 'id' as xid, y.xy
                  from jsonb_array_elements(p_alt) with ordinality y(xy, xp)
                 where jsonb_typeof(y.xy) = 'object' and y.xy ->> 'id' is not null
                 order by y.xy ->> 'id', y.xp) q;
      end if;
      for e, i in select x, n from jsonb_array_elements(p_neu) with ordinality as t(x, n) loop
        a := null;
        if jsonb_typeof(p_alt) = 'array' then
          if jsonb_typeof(e) = 'object' and nullif(e ->> 'id', '') is not null then
            a := v_amap -> (e ->> 'id');
          else
            a := p_alt -> (i - 1)::int;
          end if;
        end if;
        -- « *fremd » : une entrée à moi reste entière (règle « eigen » : maId, nom ;
        -- sinon id ou e-mail) ; « wenn » : la règle ne touche que les entrées qui le portent.
        mein := h = '*fremd' and jsonb_typeof(e) = 'object'
                and case when p_regel ? 'eigen'
                         then public.app_state_ohne_mein(e, p_regel -> 'eigen', p_ids, p_regel ->> 'name')
                              or (a is not null and public.app_state_ohne_mein(a, p_regel -> 'eigen', p_ids, p_regel ->> 'name'))
                         else coalesce(e ->> 'id', '') = any(coalesce(p_ids, '{}'))
                              or ('email:' || lower(btrim(coalesce(e ->> 'email', '')))) = any(coalesce(p_ids, '{}')) end;
        if mein or (p_regel ? 'wenn' and not (e @> (p_regel -> 'wenn') or coalesce(a @> (p_regel -> 'wenn'), false))) then
          v_vs := array_append(v_vs, e);
          continue;
        end if;
        v_vs := array_append(v_vs, coalesce(public.app_state_pfad_ohne(e, a, rest, p_ids, p_regel), 'null'::jsonb));
      end loop;
      return coalesce(to_jsonb(v_vs), '[]'::jsonb);
$n$]];
  v_i int;
  v_alt text;
begin
  if v_def is null then
    raise notice 'S-PAIE-09 : greffe sautée — app_state_pfad_ohne absente de cette base';
    return;
  end if;
  if position('S-PAIE-09' in v_def) > 0 then return; end if;   -- déjà greffée
  for v_i in 1 .. array_length(v_paare, 1) loop
    v_alt := v_paare[v_i][1];
    if (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt) <> 1 then
      raise exception 'S-PAIE-09 : app_state_pfad_ohne — le motif % manque ou n''est pas unique ; rien n''est changé', v_i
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
