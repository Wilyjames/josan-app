-- =============================================================================
-- 20261223209000 · ZWILLING NEU (Z5-SERVER, compte 4, 23.12.2026) — un réglage ou un ordre changé sonne aussi sur le canal « zwilling ».
-- Le signal de 20261213730500 (message vide : « relis ») ne partait pas pour zwilling_selbststaendigkeit, zwilling_ablauf_stufe, zwilling_bereich_stopp et
-- zwilling_auftraege : un autre écran ne le voyait qu'à la minute suivante.
--   · même canal, même message vide, une fois par instruction ; jamais pour une instruction qui n'a touché aucune ligne ; un échec n'empêche pas l'écriture ;
--   · zwilling_auftraege : création, ou changement d'ÉTAT ; réserver un ordre ne sonne pas ;
--   · clé zwilling:nach_planspiel_1223 AUS : rien ne sonne (l'app d'hier ne relit pas plus souvent).
-- Inverse : supabase/rollback/20261223209000_zwilling_schirm_echtzeit_inverse.sql
-- =============================================================================
create or replace function public.zwilling_schirm_echtzeit()
returns trigger language plpgsql volatile security definer set search_path = '' as $$
begin
  if to_regprocedure('realtime.send(jsonb,text,text,boolean)') is null then return null; end if;
  if tg_op = 'DELETE' then
    if not exists (select 1 from alt) then return null; end if;
  elsif not exists (select 1 from neu) then return null; end if;
  if tg_op = 'UPDATE' and tg_table_name = 'zwilling_auftraege' then
    if not exists (select 1 from neu n join alt a on (to_jsonb(a) ->> 'id') = (to_jsonb(n) ->> 'id') where (to_jsonb(a) ->> 'status') is distinct from (to_jsonb(n) ->> 'status')) then return null; end if;
  end if;
  if not public.zwilling_schirm_an() then return null; end if;
  begin
    execute 'select realtime.send($1, $2, $3, true)' using '{}'::jsonb, 'geaendert', 'zwilling';
  exception when others then null;
  end;
  return null;
end;
$$;
revoke all on function public.zwilling_schirm_echtzeit() from public, anon, authenticated;

do $z5$
declare
  t text;
begin
  foreach t in array array['zwilling_selbststaendigkeit', 'zwilling_ablauf_stufe', 'zwilling_bereich_stopp', 'zwilling_auftraege'] loop
    if to_regclass('public.' || t) is null then continue; end if;
    execute format('drop trigger if exists trg_97_zwilling_schirm_ein on public.%I', t);
    execute format('drop trigger if exists trg_97_zwilling_schirm_neu on public.%I', t);
    execute format('drop trigger if exists trg_97_zwilling_schirm_weg on public.%I', t);
    execute format('create trigger trg_97_zwilling_schirm_ein after insert on public.%I referencing new table as neu for each statement execute function public.zwilling_schirm_echtzeit()', t);
    execute format('create trigger trg_97_zwilling_schirm_neu after update on public.%I referencing old table as alt new table as neu for each statement execute function public.zwilling_schirm_echtzeit()', t);
    execute format('create trigger trg_97_zwilling_schirm_weg after delete on public.%I referencing old table as alt for each statement execute function public.zwilling_schirm_echtzeit()', t);
  end loop;
end
$z5$;
