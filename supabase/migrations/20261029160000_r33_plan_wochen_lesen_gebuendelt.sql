-- ============================================================
--  20261029160000 · R3.3 PERF P1 — PLUSIEURS SEMAINES EN UNE LECTURE.
--
--  MESURÉ (banc scripts/r33/boot-bank, réseau Staging modélisé : http/1.1,
--  six connexions) : le démarrage relit la fenêtre des semaines (17 sur
--  Staging) par `plan_woche_lesen`, UNE requête par semaine, plus la copie KV
--  de chacune — trente-quatre allers-retours, la plus grande file du boot.
--
--  CE QUI NE CHANGE PAS : chaque semaine est rendue par `plan_woche_lesen`
--  elle-même — même porte (authorize plan.select / plan.write), même forme,
--  même « kein_recht » nommé sans exception. Cette fonction n'est qu'une
--  boucle : SECURITY INVOKER, aucun droit de plus que l'appel une par une.
--  Plafond 60 tags (comme VIELE_MAX côté client) ; doublons et NULL écartés.
--  Rend { "<tag>": <réponse de plan_woche_lesen> }.
--  Rejouable (create or replace ; revoke/grant idempotents).
-- ============================================================
create or replace function public.plan_wochen_lesen(p_tags text[])
returns jsonb
language plpgsql stable
security invoker set search_path = public, pg_temp
as $$
declare
  v_aus jsonb := '{}'::jsonb;
  v_tag text;
begin
  if p_tags is null then return v_aus; end if;
  if cardinality(p_tags) > 60 then
    raise exception 'plan_wochen_lesen : höchstens 60 Wochen je Aufruf (%)', cardinality(p_tags)
      using errcode = '22023';
  end if;
  for v_tag in select distinct t from unnest(p_tags) t where t is not null loop
    v_aus := v_aus || jsonb_build_object(v_tag, public.plan_woche_lesen(v_tag));
  end loop;
  return v_aus;
end;
$$;

revoke execute on function public.plan_wochen_lesen(text[]) from public, anon;
grant execute on function public.plan_wochen_lesen(text[]) to authenticated, service_role;
comment on function public.plan_wochen_lesen(text[]) is
  'R3.3 perf P1 : mehrere Wochen in einem Aufruf; je Woche genau plan_woche_lesen (gleiches Recht, gleiche Form). SECURITY INVOKER, max. 60.';
