-- =============================================================================
-- M2.s-paie · S-PAIE-10 (11.11.2026) — les deux gardes de state:sonstige_antraege
-- (Vorschuss, Tausch) ne relisent plus une liste entière pour chaque entrée.
--
-- OÙ : trg_17_app_state_vorschuss (app_state_vorschuss_garde : sessions sans
-- antraege.vorschuss_entscheiden) et trg_15_app_state_ma_tausch
-- (app_state_ma_tausch_garde : sessions Mitarbeiter), à chaque écriture de
-- state:sonstige_antraege.
--
-- MESURÉ (PGlite, mélange réaliste vorschuss / tausch / sonstige, dépôt d'un
-- Mitarbeiter) : 1 000 Anträge 618 ms dont ≈ 330 ms pour ces deux gardes ;
-- 2 000 → 2 162 ms dont ≈ 1 370 ms. Quadratiques :
--   ⓐ vorschuss : l'entrée d'avant par `select … from jsonb_array_elements(alt)
--      … limit 1` POUR CHAQUE entrée ; puis « un Vorschuss accordé ne sort pas »
--      relit la nouvelle liste pour chaque entrée d'avant ;
--   ⓑ tausch : « entrée nouvelle ? » relit la liste d'avant pour chaque entrée.
--
-- CORRECTION — même jugement, mêmes refus, dans le même ordre :
--   ⓐ table id → PREMIÈRE entrée objet d'avant (distinct on … order by position
--      = le `limit 1`) ; ensemble des ids de la nouvelle liste (id absent : le
--      `z ->> 'id' = null` d'avant ne trouvait rien — idem : coalesce(…, false)) ;
--   ⓑ ensemble des ids d'avant, bâti une fois (même règle pour l'id absent).
-- GREFFE (technique de 20261108100100) : motifs du corps en place, mot pour
-- mot, chacun une seule fois (sinon : P0001, rien changé). Mêmes attributs,
-- mêmes droits.
--
-- CE QUI NE CHANGE PAS : aucun refus, aucun droit, aucun calcul de paie — pas
-- d'interrupteur. Preuve : banc src/__tests__/m2-s-paie/s-paie-10-sonstige-
-- gardes-pglite.test.js (listes au hasard à graine fixe, sessions Mitarbeiter
-- et Teamleiter : même acceptation ou même code et même message).
--
-- Idempotente (la greffe se reconnaît à « S-PAIE-10 »). Aucune donnée touchée.
-- ROLLBACK : la greffe inverse, ou rejouer 20261107152800 (vorschuss) et
--            20261028020600 (tausch).
-- =============================================================================
do $do$
declare
  v_oid regprocedure := to_regprocedure('public.app_state_vorschuss_garde()');
  v_def text := case when v_oid is not null then pg_get_functiondef(v_oid) end;
  v_paare text[][] := array[
    array[$a$  v_msg    constant text := 'Keine Berechtigung — einen Vorschuss entscheiden nur Geschäftsführung und Lohn (antraege.vorschuss_entscheiden)';
$a$, $n$  v_msg    constant text := 'Keine Berechtigung — einen Vorschuss entscheiden nur Geschäftsführung und Lohn (antraege.vorschuss_entscheiden)';
  v_amap   jsonb;   -- S-PAIE-10 : id → première entrée d'avant
  v_nids   jsonb;   -- S-PAIE-10 : ids de la nouvelle liste
$n$],
    array[$a$  for e in select x from jsonb_array_elements(v_neu -> 'antraege') x loop
    if jsonb_typeof(e) <> 'object' then continue; end if;
    a := null;
    if jsonb_typeof(v_alt -> 'antraege') = 'array' then
      select y into a from jsonb_array_elements(v_alt -> 'antraege') y
       where jsonb_typeof(y) = 'object' and y ->> 'id' = e ->> 'id' limit 1;
    end if;
$a$, $n$  -- S-PAIE-10 (20261111420500) : l'entrée d'avant vient d'une table id → PREMIÈRE entrée
  -- (bâtie une fois ; avant : toute la liste relue pour chaque entrée). Même jugement.
  if jsonb_typeof(v_alt -> 'antraege') = 'array' then
    select jsonb_object_agg(q.xid, q.xy) into v_amap
      from (select distinct on (y.xy ->> 'id') y.xy ->> 'id' as xid, y.xy
              from jsonb_array_elements(v_alt -> 'antraege') with ordinality y(xy, xp)
             where jsonb_typeof(y.xy) = 'object' and y.xy ->> 'id' is not null
             order by y.xy ->> 'id', y.xp) q;
  end if;
  for e in select x from jsonb_array_elements(v_neu -> 'antraege') x loop
    if jsonb_typeof(e) <> 'object' then continue; end if;
    a := null;
    if jsonb_typeof(v_alt -> 'antraege') = 'array' then
      a := v_amap -> (e ->> 'id');
    end if;
$n$],
    array[$a$          and coalesce(y ->> 'geloescht', 'false') <> 'true'
          and not exists (select 1 from jsonb_array_elements(v_neu -> 'antraege') z
                           where jsonb_typeof(z) = 'object' and z ->> 'id' = y ->> 'id')) then
$a$, $n$          and coalesce(y ->> 'geloescht', 'false') <> 'true'
          -- S-PAIE-10 : les ids de la nouvelle liste, rassemblés une fois (avant : relus pour chaque entrée)
          and not coalesce(v_nids ? (y ->> 'id'), false)) then
$n$],
    array[$a$  -- un Vorschuss accordé ne sort pas de la liste
$a$, $n$  -- un Vorschuss accordé ne sort pas de la liste
  select jsonb_object_agg(z ->> 'id', true) into v_nids
    from jsonb_array_elements(v_neu -> 'antraege') z
   where jsonb_typeof(z) = 'object' and z ->> 'id' is not null;
$n$]];
  v_i int;
  v_alt text;
begin
  if v_def is null then
    raise notice 'S-PAIE-10 : greffe sautée — app_state_vorschuss_garde absente de cette base';
    return;
  end if;
  if position('S-PAIE-10' in v_def) > 0 then return; end if;   -- déjà greffée
  for v_i in 1 .. array_length(v_paare, 1) loop
    v_alt := v_paare[v_i][1];
    if (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt) <> 1 then
      raise exception 'S-PAIE-10 : app_state_vorschuss_garde — le motif % manque ou n''est pas unique ; rien n''est changé', v_i
        using errcode = 'P0001';
    end if;
  end loop;
  for v_i in 1 .. array_length(v_paare, 1) loop
    v_def := replace(v_def, v_paare[v_i][1], v_paare[v_i][2]);
  end loop;
  execute v_def;
end
$do$;

do $do$
declare
  v_oid regprocedure := to_regprocedure('public.app_state_ma_tausch_garde()');
  v_def text := case when v_oid is not null then pg_get_functiondef(v_oid) end;
  v_paare text[][] := array[
    array[$a$  v_k    text;
$a$, $n$  v_k    text;
  v_aids jsonb;   -- S-PAIE-10 : ids de la liste d'avant
$n$],
    array[$a$  for v_b in
    select b from jsonb_array_elements(v_neu -> 'antraege') b
     where jsonb_typeof(b) = 'object'
       and b ->> 'typ' = 'tausch'
       and coalesce((b ->> 'geloescht')::text, 'false') <> 'true'
       and not exists (select 1 from jsonb_array_elements(v_alt -> 'antraege') a
                        where jsonb_typeof(a) = 'object' and a ->> 'id' = b ->> 'id')
$a$, $n$  -- S-PAIE-10 (20261111420500) : les ids d'avant, rassemblés une fois (avant : la liste
  -- d'avant relue pour chaque entrée nouvelle). Même jugement.
  select jsonb_object_agg(a ->> 'id', true) into v_aids
    from jsonb_array_elements(v_alt -> 'antraege') a
   where jsonb_typeof(a) = 'object' and a ->> 'id' is not null;
  for v_b in
    select b from jsonb_array_elements(v_neu -> 'antraege') b
     where jsonb_typeof(b) = 'object'
       and b ->> 'typ' = 'tausch'
       and coalesce((b ->> 'geloescht')::text, 'false') <> 'true'
       and not coalesce(v_aids ? (b ->> 'id'), false)
$n$]];
  v_i int;
  v_alt text;
begin
  if v_def is null then
    raise notice 'S-PAIE-10 : greffe sautée — app_state_ma_tausch_garde absente de cette base';
    return;
  end if;
  if position('S-PAIE-10' in v_def) > 0 then return; end if;   -- déjà greffée
  for v_i in 1 .. array_length(v_paare, 1) loop
    v_alt := v_paare[v_i][1];
    if (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt) <> 1 then
      raise exception 'S-PAIE-10 : app_state_ma_tausch_garde — le motif % manque ou n''est pas unique ; rien n''est changé', v_i
        using errcode = 'P0001';
    end if;
  end loop;
  for v_i in 1 .. array_length(v_paare, 1) loop
    v_def := replace(v_def, v_paare[v_i][1], v_paare[v_i][2]);
  end loop;
  execute v_def;
end
$do$;
-- (create or replace garde les droits des fonctions greffées)
