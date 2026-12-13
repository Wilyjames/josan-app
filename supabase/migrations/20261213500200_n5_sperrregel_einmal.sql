-- =============================================================================
-- N5 · 20261213500200 · LE TICK DU WAECHTER NE RELIT PLUS app:stammdaten À CHAQUE MITARBEITER (Z1, lot N5, 13.12.2026)
-- =============================================================================
-- CONSTAT (serveur-1213.md §2 ; mesuré au banc PGlite sur un volume proche de la prod : 83 Mitarbeiter,
--  457 pièces, 15 types, app:stammdaten de 600 Ko) : waechter_uhr_ticken (cron toutes les 5 min) passe
--  presque tout son temps dans dokumente_ablauf_pruefen → mitarbeiter_planbar_setzen (une fois par
--  Mitarbeiter depuis 20261130030000) → ma_gesperrte_funktionen + ma_voraussetzung_offen, qui appellent
--  dokument_sperrregel() : une fois par appel pour la première, une fois PAR TYPE sans exemplaire pour la
--  seconde. dokument_sperrregel() lit app:stammdaten (la plus grosse valeur du KV) et l'analyse DEUX fois
--  (kv_lesbar(value, 'objekt') puis value::jsonb) pour n'en garder qu'un mot (dokumentRegel).
--  Mesure (banc) : tick 1 665 ms → 595 ms ; dokumente_ablauf_pruefen 1 721 ms → 551 ms ;
--  mitarbeiter_planbar_setzen 14,9 ms → 4,0 ms par Mitarbeiter. Le gain grandit avec app:stammdaten.
-- CE QUE FAIT LE FICHIER : dokument_sperrregel() rend le MÊME mot, mais
--  · analyse app:stammdaten UNE fois (même règle : texte NULL, JSON invalide ou non-objet → nur_abgelaufen) ;
--  · garde le mot pour la TRANSACTION (set_config(…, true), paramètre josan.n5_sperrregel), sous la clé de la
--    version de ligne lue (xmin + ctid de app_state 'app:stammdaten', lus sans décompresser la valeur) :
--    une écriture de app:stammdaten (même dans la transaction) change la clé ⇒ relu ; un ROLLBACK de
--    sous-transaction annule aussi le paramètre ; rien ne survit à la transaction.
--  Signature, STABLE, SECURITY DEFINER, search_path, droits : inchangés (create or replace, droits réémis).
--  Le corps n'est remplacé QUE s'il est celui du dépôt (md5 7fb84f92…, 20261027030500) ; sinon un
--  avertissement le dit et rien ne change.
-- CE QUI NE CHANGE PAS : aucun résultat, aucun effet, aucune table, aucun index, aucun cron, aucun timeout.
--  Aucune donnée touchée. Aucune fonction de paie.
-- RÜCKWEG : supabase/rollback/20261213500200_n5_sperrregel_einmal_inverse.sql (le corps d'avant).
-- BANC : src/__tests__/n5-serveur-1213/waechter-tick-schnell-pglite.test.js
-- =============================================================================
do $n5$
declare v_md5 text;
begin
  select md5(replace(p.prosrc, E'\r', '')) into v_md5 from pg_catalog.pg_proc p
   where p.oid = to_regprocedure('public.dokument_sperrregel()');
  if v_md5 is null then
    raise notice 'N5 20261213500200 : public.dokument_sperrregel() absente — rien à faire';
    return;
  end if;
  if position('josan.n5_sperrregel' in (select prosrc from pg_proc where oid = to_regprocedure('public.dokument_sperrregel()'))) > 0 then
    raise notice 'N5 20261213500200 : déjà posée';
    return;
  end if;
  if v_md5 <> '7fb84f923db0fb0a1b901ac75d17e2ad' then
    raise warning 'N5 20261213500200 : dokument_sperrregel() n''est pas le corps attendu (md5 %) — laissée telle quelle', v_md5;
    return;
  end if;
  execute $def$
create or replace function public.dokument_sperrregel()
returns text
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_key  text;
  v_memo text;
  v_text text;
  v_j    jsonb;
  v_r    text;
begin
  select a.xmin::text || '/' || a.ctid::text into v_key from public.app_state a where a.key = 'app:stammdaten';
  v_key := coalesce(v_key, '-');
  v_memo := current_setting('josan.n5_sperrregel', true);
  if v_memo is not null and v_memo <> '' and split_part(v_memo, '|', 1) = v_key then
    return split_part(v_memo, '|', 2);
  end if;
  select a.value into v_text from public.app_state a where a.key = 'app:stammdaten';
  if v_text is not null then
    begin
      v_j := v_text::jsonb;
    exception when others then
      v_j := null;
    end;
  end if;
  v_r := case when jsonb_typeof(v_j) = 'object' then v_j ->> 'dokumentRegel' end;
  v_r := case when v_r in ('nur_abgelaufen', 'auch_fehlend') then v_r else 'nur_abgelaufen' end;
  perform set_config('josan.n5_sperrregel', v_key || '|' || v_r, true);
  return v_r;
end $$;
$def$;
  execute 'revoke all on function public.dokument_sperrregel() from public, anon';
  execute 'grant execute on function public.dokument_sperrregel() to authenticated, service_role';
end
$n5$;
