-- =============================================================================
-- 20261226010100 · EIN SAKRA SCHREIBT IN SEINEM KANAL UND MARKIERT IHN ALS GELESEN (26.12.2026, ordre de COORD)
-- =============================================================================
-- CONSTAT : l'app Mitarbeiter montre au Sakra le canal avec un champ de saisie, mais le serveur refusait tout (42501, « diesen Speicher schreibt
--  das Mitarbeiterkonto nicht (state:sakrakanal) ») : ni réponse, ni « gelesen ». Le cahier (§14) dit un groupe où l'on se parle.
-- CE QUE ÇA POSE : deux portes étroites. state:sakrakanal reste fermé à l'écriture pour tout compte Mitarbeiter (la garde trg_15 ne change pas).
--  · sakra_kanal_schreiben(ruf, text, dateien) → { msg, doppelt } : ajoute UN message à la fin. Auteur, rôle et heure viennent du serveur, jamais
--    de l'appel ; ni épingle, ni destinataire, ni Schicht. Le même `ruf` rejoué rend le message déjà écrit. Une pièce est citée par son id :
--    elle doit être un dépôt de CE compte pour ce canal (20261224022900).
--  · sakra_kanal_gelesen() → { gelesen: n } : ajoute l'id de la personne à `gelesenVon` des messages qu'elle reçoit. Rien d'autre ne bouge.
--  Aucune des deux ne réécrit ni n'efface la parole d'un autre ; la borne de rétention (300) reste au bureau.
-- QUI : un compte Mitarbeiter actif, pas un Testkonto, dont la fiche porte au moins une Schicht 150, 175, 325 ou 350 dans le plan : la règle de
--  l'écran (ln/logic.js#istSakra, « traegtLn »). Un simple Mitarbeiter, un compte fermé, le bureau (il a sa porte), anon : 42501.
-- DEUX ENVOIS EN MÊME TEMPS : la ligne est verrouillée (for update) avant d'être lue ; le second attend et ajoute après le premier. Un poste du
--  bureau qui tenait l'ancienne version reçoit sa collision comme aujourd'hui et recommence.
-- INVERSE : supabase/rollback/20261226010100_sakra_schreibt_im_kanal_1226_inverse.sql. Aucune donnée touchée. Rejouable.
-- BANC : src/__tests__/sakra-schreibt-1226/sakra-schreibt-pglite.test.js
-- =============================================================================

-- Qui appelle, si c'est un Sakra ; sinon 42501. (intern)
create or replace function public.sakra_kanal_ich(out ma_id text, out ma_name text, out anzeige text)
returns record
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  v_a record;
begin
  if ich is null or not public.app_state_ma_sitzung() or not public.team_ma_konto(ich) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  select a.ma_id, a.ma_name into v_a from public.app_state_ma_akte() a;
  if v_a.ma_id is null or v_a.ma_name is null then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  -- l'index des cellules (20261113432580) là où il est à jour ; sinon la semaine elle-même
  if not exists (
       select 1 from public.app_state_ma_zellen z
         join public.app_state_ma_zellen_stand s on s.key = z.key
         join public.app_state w on w.key = z.key and w.version = s.version
        where z.key like 'plan:week:%' and (z.maid = v_a.ma_id or (z.maid is null and z.nk = v_a.ma_name))
          and (public.app_state_ma_ist_sakra(z.funktion) or public.app_state_ma_ist_sakra(z.zweit)
               or btrim(coalesce(z.funktion, '')) ~ '^(325|350)(\s|$)'))
     and not exists (
       select 1 from public.app_state w
         left join public.app_state_ma_zellen_stand s on s.key = w.key
        cross join lateral public.app_state_ma_woche_zellen(public.app_state_ma_json(w.value)) z
        where w.key like 'plan:week:%' and s.version is distinct from w.version
          and (z.maid = v_a.ma_id or (z.maid is null and public.app_state_ma_namensschluessel(z.name) = v_a.ma_name))
          and (public.app_state_ma_ist_sakra(z.funktion) or public.app_state_ma_ist_sakra(z.zweit)
               or btrim(coalesce(z.funktion, '')) ~ '^(325|350)(\s|$)')) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  ma_id := v_a.ma_id; ma_name := v_a.ma_name;
  -- le nom tel que la fiche l'écrit (l'akte ne donne que sa clé en minuscules)
  begin
    select btrim(e ->> 'name') into anzeige
      from public.app_state s, jsonb_array_elements(case when jsonb_typeof(s.value::jsonb -> 'mitarbeiter') = 'array' then s.value::jsonb -> 'mitarbeiter' else '[]'::jsonb end) e
     where s.key = 'app:stammdaten' and btrim(coalesce(e ->> 'id', '')) = v_a.ma_id limit 1;
  exception when others then anzeige := null;
  end;
  if anzeige is null or anzeige = '' then
    select btrim(m.name) into anzeige from public.mitarbeiter m where m.id = public.ma_von_source(v_a.ma_id) and m.deleted_at is null;
  end if;
  if anzeige is null or anzeige = '' then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
end $$;
revoke all on function public.sakra_kanal_ich() from public, anon, authenticated;
grant execute on function public.sakra_kanal_ich() to service_role;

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

create or replace function public.sakra_kanal_schreiben(p_ruf text, p_text text, p_dateien jsonb default '[]'::jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich      uuid := auth.uid();
  v_ich    record;
  v_text   text := btrim(coalesce(p_text, ''));
  v_d      jsonb := '[]'::jsonb;
  v_z      record;
  v_alt    jsonb;
  v_msg    jsonb;
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_sub    text := coalesce(current_setting('request.jwt.claim.sub', true), '');
begin
  select * into v_ich from public.sakra_kanal_ich();
  if p_ruf is null or p_ruf !~ '^[A-Za-z0-9_-]{8,80}$' then raise exception 'Kennung ungültig' using errcode = '22023'; end if;
  if char_length(v_text) not between 1 and 2000 then raise exception 'Text fehlt oder zu lang' using errcode = '22023'; end if;
  if p_dateien is null or jsonb_typeof(p_dateien) <> 'array' then raise exception 'Anhang ungültig' using errcode = '22023'; end if;
  if jsonb_array_length(p_dateien) > 0 then
    select coalesce(jsonb_agg(jsonb_build_object('id', a.nachricht, 'name', a.name, 'mime', a.mime, 'groesse', a.groesse) order by x.n), '[]'::jsonb) into v_d
      from jsonb_array_elements(p_dateien) with ordinality x(e, n)
      join public.team_gruppen_anhaenge a on a.ort = 'sakra' and a.von = ich
       and a.nachricht = case jsonb_typeof(x.e) when 'string' then x.e #>> '{}' when 'object' then x.e ->> 'id' end;
    if jsonb_array_length(v_d) <> jsonb_array_length(p_dateien) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  end if;

  select * into v_z from public.sakra_kanal_zeile();   -- le verrou, AVANT de regarder ce qui est là
  select m into v_alt from jsonb_array_elements(v_z.wert -> 'messages') m where m ->> 'clientRequestId' = p_ruf limit 1;
  if v_alt is not null then
    if v_alt ->> 'vonId' is distinct from v_ich.ma_id then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
    return jsonb_build_object('msg', v_alt, 'doppelt', true);
  end if;
  v_msg := jsonb_build_object(
    'id', 'k-' || replace(gen_random_uuid()::text, '-', ''), 'text', v_text, 'vonName', v_ich.anzeige, 'vonRolle', 'sakra', 'vonId', v_ich.ma_id,
    'ts', to_char(clock_timestamp() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'), 'gepinnt', false, 'an', null, 'dateien', v_d,
    'schichtRef', null, 'baustelleRef', null, 'typ', 'nachricht', 'gelesenVon', '[]'::jsonb, 'clientRequestId', p_ruf);
  -- la garde des comptes Mitarbeiter juge le magasin entier ; ici le serveur a déjà jugé et n'ajoute que sa ligne (motif 20261224018400)
  perform set_config('request.jwt.claims', '', true); perform set_config('request.jwt.claim.sub', '', true);
  update public.app_state set value = jsonb_set(v_z.wert, '{messages}', (v_z.wert -> 'messages') || jsonb_build_array(v_msg))::text,
         version = coalesce(v_z.ver, 0) + 1, updated_at = now() where key = 'state:sakrakanal';
  perform set_config('request.jwt.claims', v_claims, true); perform set_config('request.jwt.claim.sub', v_sub, true);
  return jsonb_build_object('msg', v_msg, 'doppelt', false);
end $$;
revoke all on function public.sakra_kanal_schreiben(text, text, jsonb) from public, anon;
grant execute on function public.sakra_kanal_schreiben(text, text, jsonb) to authenticated, service_role;

create or replace function public.sakra_kanal_gelesen()
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_ich    record;
  v_z      record;
  v_neu    jsonb;
  v_zahl   integer;
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_sub    text := coalesce(current_setting('request.jwt.claim.sub', true), '');
begin
  select * into v_ich from public.sakra_kanal_ich();
  select * into v_z from public.sakra_kanal_zeile();
  -- reçu = ce que la lecture de ce compte rend (app_state_ma_sakrakanal_sicht) ; un message adressé à un autre n'est pas touché
  select jsonb_agg(case when x.neu then x.m || jsonb_build_object('gelesenVon', x.g || to_jsonb(v_ich.ma_id)) else x.m end order by x.n),
         count(*) filter (where x.neu)
    into v_neu, v_zahl
    from (select e.m, e.n, g.g,
                 jsonb_typeof(e.m) = 'object' and e.m ->> 'vonId' is distinct from v_ich.ma_id and not (g.g ? v_ich.ma_id)
                 and jsonb_array_length(coalesce(public.app_state_ma_sakrakanal_sicht(jsonb_build_object('messages', jsonb_build_array(e.m)), v_ich.ma_id, v_ich.ma_name) -> 'messages', '[]'::jsonb)) = 1 as neu
            from jsonb_array_elements(v_z.wert -> 'messages') with ordinality e(m, n)
           cross join lateral (select case when jsonb_typeof(e.m -> 'gelesenVon') = 'array' then e.m -> 'gelesenVon' else '[]'::jsonb end as g) g) x;
  if coalesce(v_zahl, 0) = 0 then return jsonb_build_object('gelesen', 0); end if;
  perform set_config('request.jwt.claims', '', true); perform set_config('request.jwt.claim.sub', '', true);
  update public.app_state set value = jsonb_set(v_z.wert, '{messages}', v_neu)::text, version = coalesce(v_z.ver, 0) + 1, updated_at = now()
   where key = 'state:sakrakanal';
  perform set_config('request.jwt.claims', v_claims, true); perform set_config('request.jwt.claim.sub', v_sub, true);
  return jsonb_build_object('gelesen', v_zahl);
end $$;
revoke all on function public.sakra_kanal_gelesen() from public, anon;
grant execute on function public.sakra_kanal_gelesen() to authenticated, service_role;

comment on function public.sakra_kanal_schreiben(text, text, jsonb) is '26.12.2026 : ein Sakra (Schicht 150, 175, 325, 350) hängt EINE Nachricht unter seinem Namen an state:sakrakanal an. Der Speicher selbst bleibt für Mitarbeiterkonten zu.';
comment on function public.sakra_kanal_gelesen() is '26.12.2026 : ein Sakra markiert für sich, was er im Sakra-Kanal bekommt.';
