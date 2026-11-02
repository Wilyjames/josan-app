-- ============================================================
--  20261029160300 · R3.4 PERF P5a — LA PORTE DES TABLES NE RENVOIE PAS CE
--  QUE LE NAVIGATEUR A DÉJÀ.
--
--  MESURÉ (Staging, master, CPU×4, Deploy-Agent, 27.10.2026) : chaque
--  changement de vue relisait par kv_tabellen_lesen fuelreq, conf2, fuhrpark
--  (19 à 57 Ko chacun), déjà en mémoire depuis le démarrage. La lecture
--  app_state, elle, demande déjà « seulement si la version a changé »
--  (supabase.js, fin du fichier) ; la porte ne savait pas le faire.
--
--  CE QUI CHANGE. kv_tabellen_lesen_versioniert(p_keys, p_versionen) : la
--  même porte, avec, clé par clé, la version que le navigateur tient déjà.
--  Si la ligne est LISIBLE pour l'appelant (app_state_lesbar, la même garde
--  que la porte) et porte encore cette version, la réponse dit
--  quelle = 'unveraendert', sans valeur. Toutes les autres clés passent par
--  kv_tabellen_lesen(text[]), INCHANGÉE (eigen, verweigert, tables, dual, kv).
--
--  SECURITY INVOKER : la version se lit sous la RLS de l'appelant ; aucun
--  droit de plus (la porte d'origine reste SECURITY DEFINER, comme avant, et
--  juge chaque clé restante elle-même).
--  Le navigateur sans cette fonction (PGRST202/404) lit comme avant.
--  Rejouable : create or replace ; revoke/grant idempotents.
--  ROLLBACK : drop function if exists public.kv_tabellen_lesen_versioniert(text[], bigint[]);
-- ============================================================

create or replace function public.kv_tabellen_lesen_versioniert(p_keys text[], p_versionen bigint[])
returns table (key text, value text, version bigint, da boolean, quelle text, abweichung text)
language plpgsql
volatile
security invoker
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  i       integer;
  k       text;
  bekannt bigint;
  aktuell bigint;
  rest    text[] := '{}'::text[];
begin
  if coalesce(cardinality(p_keys), 0) > 60 then
    raise exception 'kv_tabellen_lesen_versioniert : trop de clés (%)', cardinality(p_keys) using errcode = '22023';
  end if;
  for i in 1 .. coalesce(cardinality(p_keys), 0) loop
    k := p_keys[i];
    if k is null then continue; end if;
    bekannt := case when p_versionen is not null and i <= cardinality(p_versionen) then p_versionen[i] end;
    if bekannt is not null and public.app_state_lesbar(k) then
      select s.version into aktuell from public.app_state s where s.key = k;
      if found and aktuell = bekannt then
        key := k; value := null; version := aktuell; da := true; quelle := 'unveraendert'; abweichung := null;
        return next;
        continue;
      end if;
    end if;
    rest := rest || k;
  end loop;
  if cardinality(rest) > 0 then
    return query select * from public.kv_tabellen_lesen(rest);
  end if;
end;
$$;
revoke all on function public.kv_tabellen_lesen_versioniert(text[], bigint[]) from public, anon;
grant execute on function public.kv_tabellen_lesen_versioniert(text[], bigint[]) to authenticated;
comment on function public.kv_tabellen_lesen_versioniert(text[], bigint[]) is
  'R3.4 perf : kv_tabellen_lesen mit bekannten Versionen; unveraenderte, lesbare Schluessel ohne Wert (quelle unveraendert), der Rest ueber die bisherige Tuer.';
