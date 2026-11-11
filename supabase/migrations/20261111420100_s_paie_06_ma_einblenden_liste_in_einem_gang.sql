-- =============================================================================
-- M2.s-paie · S-PAIE-06 (11.11.2026) — app_state_ma_einblenden : la liste à
-- identifiants se refond en UNE requête, plus élément par élément.
--
-- OÙ : app_state_eigen_schreiben, branche « projektor » (la part du
-- Mitarbeiter : state:antraege, state:ist, state:verwaltung, state:material…),
-- remet la part que le Mitarbeiter renvoie dans la valeur entière par
-- app_state_ma_einblenden(voll, sicht, neu).
--
-- MESURÉ (banc src/__tests__/m2-s-paie/s-paie-06-ma-einblenden-pglite.test.js,
-- PGlite — la FORME compte, pas les ms du staging) : un Mitarbeiter qui dépose
-- UNE demande dans state:antraege :
--   la fonction seule : 1 000 demandes 0,4 s · 2 000 → 1,6 s · 4 000 → 6,4 s ·
--   6 000 → 15,7 s ; le dépôt entier (eigen_schreiben) à 6 000 : ≈ 15 s.
-- Quadratique : pour chaque élément de la liste entière,
-- `aus := aus || jsonb_build_array(e)` recopie tout le tableau déjà bâti ; et
-- chaque tour redéroule `p_sicht` et `p_neu`. Au-delà de quelques milliers de
-- demandes, le dépôt d'un Mitarbeiter dépasse le délai d'une requête.
--
-- CORRECTION — même résultat, élément pour élément (branche « ids » seule) :
--   · les éléments de la valeur entière, dans leur ordre : vu et renvoyé →
--     fusion récursive (la même fonction) ; vu et plus renvoyé → retiré ;
--     jamais vu mais renvoyé avec la même id → la valeur renvoyée ; sinon gardé ;
--   · puis les éléments renvoyés dont l'id n'est dans aucun objet de la valeur
--     entière, dans leur ordre.
--   Les identifiants de `p_sicht` et `p_neu` sont uniques (la garde « ids »
--   juste au-dessus l'exige) : les jointures ne dédoublent rien, et « limit 1 »
--   d'avant choisissait le seul candidat.
-- GREFFE (technique de 20261108100100) : le corps en place est relu
-- (pg_get_functiondef) ; seul le bloc de la branche « ids » change, reconnu mot
-- pour mot (sinon : P0001, rien n'est changé). Le reste — objets, listes de
-- chaînes (KV-DROITS A10), listes de même longueur — est inchangé. Mêmes
-- attributs (IMMUTABLE, search_path), mêmes droits.
--
-- CE QUI NE CHANGE PAS : aucune valeur écrite, aucun droit, aucun calcul de
-- paie — donc pas d'interrupteur. Preuve : le banc compare l'ancienne et la
-- nouvelle fonction sur 3 000 triplets tirés au hasard (graine fixe : listes
-- avec doublons d'id, ids numériques, éléments non-objets, objets imbriqués,
-- éléments vus / retirés / cachés / neufs) et exige un résultat identique.
--
-- Idempotente (la greffe se reconnaît à « S-PAIE-06 »). Aucune donnée touchée.
-- ROLLBACK : la greffe inverse (v_neu → v_alt ci-dessous), ou rejouer
--            20261031110000_k4_ma_einblenden_verborgenes_bleibt.sql.
-- =============================================================================
do $do$
declare
  v_oid regprocedure := to_regprocedure('public.app_state_ma_einblenden(jsonb, jsonb, jsonb)');
  v_def text := case when v_oid is not null then pg_get_functiondef(v_oid) end;
  v_alt text := $alt$      aus := '[]'::jsonb;
      for e in select x from jsonb_array_elements(p_voll) with ordinality t(x, n) order by n loop
        if jsonb_typeof(e) = 'object' and coalesce(e ->> 'id', '') <> ''
           and exists (select 1 from jsonb_array_elements(p_sicht) s where s ->> 'id' = e ->> 'id') then
          if exists (select 1 from jsonb_array_elements(p_neu) s where s ->> 'id' = e ->> 'id') then
            aus := aus || jsonb_build_array(public.app_state_ma_einblenden(e,
                     (select s from jsonb_array_elements(p_sicht) s where s ->> 'id' = e ->> 'id' limit 1),
                     (select s from jsonb_array_elements(p_neu) s where s ->> 'id' = e ->> 'id' limit 1)));
          end if;   -- gesehen und nicht mehr geschickt : entfernt (trg_15 urteilt)
        elsif jsonb_typeof(e) = 'object' and coalesce(e ->> 'id', '') <> ''
              and exists (select 1 from jsonb_array_elements(p_neu) s where s ->> 'id' = e ->> 'id') then
          -- ein verborgener Eintrag, den der MA mit derselben id schickt : sein Wert (trg_15 urteilt)
          aus := aus || jsonb_build_array((select s from jsonb_array_elements(p_neu) s where s ->> 'id' = e ->> 'id' limit 1));
        else
          aus := aus || jsonb_build_array(e);
        end if;
      end loop;
      for e in select x from jsonb_array_elements(p_neu) with ordinality t(x, n) order by n loop
        if not exists (select 1 from jsonb_array_elements(p_voll) s where jsonb_typeof(s) = 'object' and s ->> 'id' = e ->> 'id') then
          aus := aus || jsonb_build_array(e);
        end if;
      end loop;
$alt$;
  v_neu text := $neu$      -- S-PAIE-06 (20261111420100) : une seule requête, linéaire. Même résultat que la
      -- boucle d'avant : la valeur entière dans son ordre (vu et renvoyé → fusion ; vu et
      -- plus renvoyé → retiré ; caché mais renvoyé avec la même id → la valeur renvoyée,
      -- trg_15 urteilt ; sinon gardé), puis les neufs dans leur ordre.
      with sv as (select t.x ->> 'id' as id, t.x from jsonb_array_elements(p_sicht) t(x)),
           nv as (select t.x ->> 'id' as id, t.x, t.n from jsonb_array_elements(p_neu) with ordinality t(x, n)),
           vv as (select t.x, t.n,
                         case when jsonb_typeof(t.x) = 'object' and coalesce(t.x ->> 'id', '') <> '' then t.x ->> 'id' end as id
                    from jsonb_array_elements(p_voll) with ordinality t(x, n))
      select coalesce(jsonb_agg(z.wert order by z.g, z.n), '[]'::jsonb) into aus
        from (select 1 as g, vv.n,
                     case when sv.id is not null
                          then coalesce(public.app_state_ma_einblenden(vv.x, sv.x, nv.x), 'null'::jsonb)
                          when nv.id is not null then nv.x
                          else vv.x end as wert,
                     (sv.id is null or nv.id is not null) as dabei
                from vv
                left join sv on sv.id = vv.id
                left join nv on nv.id = vv.id
              union all
              select 2, nv.n, nv.x, true
                from nv
               where not exists (select 1 from vv where vv.id = nv.id)) z
       where z.dabei;
$neu$;
begin
  if v_def is null then
    raise notice 'S-PAIE-06 : greffe sautée — app_state_ma_einblenden absente de cette base';
    return;
  end if;
  if position('S-PAIE-06' in v_def) > 0 then return; end if;   -- déjà greffée
  if (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt) <> 1 then
    raise exception 'S-PAIE-06 : app_state_ma_einblenden — le bloc « ids » attendu manque ou n''est pas unique ; rien n''est changé'
      using errcode = 'P0001';
  end if;
  execute replace(v_def, v_alt, v_neu);
end
$do$;
-- (create or replace garde les droits de la fonction greffée)
