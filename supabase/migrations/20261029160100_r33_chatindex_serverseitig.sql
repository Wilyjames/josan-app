-- ============================================================
--  20261029160100 · R3.3 PERF P2 — L'INDEX DES FILS SE TIENT AU SERVEUR.
--
--  MESURÉ (rundgang de lecture en production 3.1, coordination 27.10.2026) :
--  l'ouverture du Posteingang écrit `state:chatindex`. C'est la réparation
--  au passage de chatRepository.abteilungPosteingang (n°442) : un fil qui
--  porte des messages et manque à l'index y est inscrit par le premier
--  ayant droit qui OUVRE sa boîte. Le fil manque quand l'inscription du
--  client a échoué le jour de l'envoi (réseau, file, onglet fermé) — une
--  écriture sans geste, à chaque fil manqué, chez celui qui regarde.
--
--  CE QUI CHANGE : l'inscription suit l'écriture du fil, dans la MÊME
--  transaction, au serveur. Un fil `chat:konv:<id>` (ou `demo:chat:konv:<id>`)
--  qui porte au moins un message entre à `state:chatindex` (resp.
--  `demo:state:chatindex`) s'il n'y est pas — ajouter seulement, comme la
--  forme « anhaengen » de la clé (20261027035900) ; jamais de retrait.
--  Les fils déjà écrits sont inscrits une fois ici (remplissage idempotent).
--  La réparation du client reste telle quelle (siegel, gate-sweep) : elle ne
--  trouve simplement plus rien à réparer — 0 écriture à l'ouverture.
--
--  CE QUI NE CHANGE PAS : aucun droit, aucune forme de clé. L'index ne porte
--  que des identifiants. Version de la clé +1 seulement quand l'index change
--  (le compare-and-swap du client relit et rejoue, comme pour tout écrivain).
--  Rejouable : create or replace, drop trigger if exists, remplissage borné
--  par « absent ».
--  ROLLBACK : drop trigger if exists trg_97_chatindex_folgen on public.app_state;
--             drop function if exists public.chatindex_folgen();
-- ============================================================

create or replace function public.chatindex_folgen()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_praefix text := case when new.key like 'demo:%' then 'demo:' else '' end;
  v_id      text := substr(new.key, length(v_praefix) + length('chat:konv:') + 1);
  v_index   text := v_praefix || 'state:chatindex';
  v_n       int;
begin
  if v_id is null or v_id = '' or new.value is null then return null; end if;
  begin
    v_n := jsonb_array_length(case when jsonb_typeof(new.value::jsonb -> 'messages') = 'array'
                                   then new.value::jsonb -> 'messages' else '[]'::jsonb end);
  exception when others then
    return null;   -- un fil illisible n'empêche pas son écriture
  end;
  if v_n = 0 then return null; end if;
  update public.app_state
     set value = (value::jsonb || to_jsonb(v_id))::text,
         version = coalesce(version, 0) + 1,
         updated_at = now()
   where key = v_index
     and jsonb_typeof(coalesce(value, '[]')::jsonb) = 'array'
     and not (coalesce(value, '[]')::jsonb ? v_id);
  if not found and not exists (select 1 from public.app_state where key = v_index) then
    insert into public.app_state (key, value, version) values (v_index, jsonb_build_array(v_id)::text, 1)
    on conflict (key) do nothing;
  end if;
  return null;
end;
$$;
revoke all on function public.chatindex_folgen() from public, anon, authenticated;
comment on function public.chatindex_folgen() is
  'R3.3 perf P2 : chat:konv:<id> mit Nachrichten → state:chatindex (nur anhängen), in der Transaktion des Fadens. Ersetzt die Reparatur beim Öffnen des Posteingangs.';

drop trigger if exists trg_97_chatindex_folgen on public.app_state;
create trigger trg_97_chatindex_folgen
  after insert or update of value on public.app_state
  for each row when (new.key ~ '^(demo:)?chat:konv:.')
  execute function public.chatindex_folgen();

-- Remplissage : les fils déjà écrits qui manquent à l'index, une fois.
do $$
declare
  r record;
begin
  for r in
    select (case when a.key like 'demo:%' then 'demo:' else '' end) as praefix,
           array_agg(substr(a.key, length(case when a.key like 'demo:%' then 'demo:' else '' end) + length('chat:konv:') + 1)
                     order by a.key) as ids
      from public.app_state a
     where a.key ~ '^(demo:)?chat:konv:.'
       and a.value is not null
       and (select case when jsonb_typeof(x -> 'messages') = 'array' then jsonb_array_length(x -> 'messages') else 0 end
              from (select case when a.value ~ '^\s*\{' then a.value::jsonb else null end as x) y) > 0
     group by 1
  loop
    insert into public.app_state (key, value, version)
    values (r.praefix || 'state:chatindex', '[]', 1)
    on conflict (key) do nothing;
    update public.app_state i
       set value = (coalesce(i.value, '[]')::jsonb || (
             select coalesce(jsonb_agg(t), '[]'::jsonb) from unnest(r.ids) t
              where not (coalesce(i.value, '[]')::jsonb ? t)))::text,
           version = coalesce(i.version, 0) + 1,
           updated_at = now()
     where i.key = r.praefix || 'state:chatindex'
       and jsonb_typeof(coalesce(i.value, '[]')::jsonb) = 'array'
       and exists (select 1 from unnest(r.ids) t where not (coalesce(i.value, '[]')::jsonb ? t));
  end loop;
end $$;
