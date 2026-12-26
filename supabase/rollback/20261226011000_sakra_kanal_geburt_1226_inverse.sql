-- INVERSE de 20261226011000 : sakra_kanal_zeile() telle que 20261226010100 l'a posée. Rejouable.
-- La ligne du canal, verrouillée ; elle naît vide si personne n'a encore écrit. (intern)
create or replace function public.sakra_kanal_zeile(out wert jsonb, out ver bigint)
returns record
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare v_txt text; v_aus boolean := false;
begin
  -- « Blob aus » (E3, 20261115100400) : l'ordre vivrait dans kv_zeilen et la valeur serait vide ; cette porte lit la valeur. Pas posé aujourd'hui.
  if to_regprocedure('public.kv_blob_aus_an(text)') is not null then execute 'select public.kv_blob_aus_an($1)' into v_aus using 'sakrakanal'; end if;
  if v_aus then raise exception 'Der Kanal ist nicht lesbar, es wird nichts geschrieben' using errcode = '22023'; end if;
  select a.value, a.version into v_txt, ver from public.app_state a where a.key = 'state:sakrakanal' for update;
  if not found then
    insert into public.app_state (key, value, version, updated_at) values ('state:sakrakanal', '{"messages": []}', 1, now()) on conflict (key) do nothing;
    select a.value, a.version into v_txt, ver from public.app_state a where a.key = 'state:sakrakanal' for update;
  end if;
  begin wert := coalesce(nullif(btrim(v_txt), ''), '{}')::jsonb; exception when others then wert := null; end;
  if wert = 'null'::jsonb then wert := '{}'::jsonb; end if;
  -- une forme qu'on ne connaît pas ne se remplace jamais par un canal vide
  if wert is null or jsonb_typeof(wert) <> 'object' or (wert ? 'messages' and jsonb_typeof(wert -> 'messages') <> 'array') then
    raise exception 'Der Kanal ist nicht lesbar, es wird nichts geschrieben' using errcode = '22023';
  end if;
  if not wert ? 'messages' then wert := wert || '{"messages": []}'::jsonb; end if;
end $$;
revoke all on function public.sakra_kanal_zeile() from public, anon, authenticated;
grant execute on function public.sakra_kanal_zeile() to service_role;
