-- =============================================================================
-- 20261226011000 · LE SAKRA-KANAL NAÎT AUSSI QUAND UN SAKRA L'OUVRE LE PREMIER (26.12.2026, vu par CSS-BUERO, numéro de COORD)
-- =============================================================================
-- CONSTAT : si la ligne state:sakrakanal n'existe pas encore, sakra_kanal_zeile() (20261226010100) l'insère sous le compte du Sakra ; la garde des
--  comptes Mitarbeiter refuse (42501), et l'app affiche « Nur lesen ». Les deux bases ont déjà la ligne : rien d'urgent, mais une base neuve ou
--  restaurée tomberait dedans.
-- CE QUE ÇA POSE : la même fonction interne, l'insertion d'une ligne VIDE faite par le serveur, comme l'est déjà l'écriture du message. Qui a le droit,
--  ce qui se lit et ce qui s'écrit : inchangé. La fonction reste fermée à anon et authenticated ; ses deux appelants jugent la personne AVANT.
-- INVERSE : supabase/rollback/20261226011000_sakra_kanal_geburt_1226_inverse.sql (la version d'avant, à la lettre). Aucune donnée touchée. Rejouable.
-- BANC : src/__tests__/sakra-schreibt-1226/sakra-geburt-pglite.test.js
-- =============================================================================

-- La ligne du canal, verrouillée ; elle naît vide si personne n'a encore écrit. (intern)
create or replace function public.sakra_kanal_zeile(out wert jsonb, out ver bigint)
returns record
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_txt    text;
  v_aus    boolean := false;
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_sub    text := coalesce(current_setting('request.jwt.claim.sub', true), '');
begin
  -- « Blob aus » (E3, 20261115100400) : l'ordre vivrait dans kv_zeilen et la valeur serait vide ; cette porte lit la valeur. Pas posé aujourd'hui.
  if to_regprocedure('public.kv_blob_aus_an(text)') is not null then execute 'select public.kv_blob_aus_an($1)' into v_aus using 'sakrakanal'; end if;
  if v_aus then raise exception 'Der Kanal ist nicht lesbar, es wird nichts geschrieben' using errcode = '22023'; end if;
  select a.value, a.version into v_txt, ver from public.app_state a where a.key = 'state:sakrakanal' for update;
  if not found then
    -- la garde des comptes Mitarbeiter juge aussi cette naissance ; l'appelant a déjà été reconnu comme Sakra, et la ligne naît VIDE
    perform set_config('request.jwt.claims', '', true); perform set_config('request.jwt.claim.sub', '', true);
    insert into public.app_state (key, value, version, updated_at) values ('state:sakrakanal', '{"messages": []}', 1, now()) on conflict (key) do nothing;
    perform set_config('request.jwt.claims', v_claims, true); perform set_config('request.jwt.claim.sub', v_sub, true);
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
