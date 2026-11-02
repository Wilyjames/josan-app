-- ============================================================
--  20261030040000 · EXT-04 · CH1 — LES CANAUX PRIVÉS DU TEMPS RÉEL S'OUVRENT
--  À CEUX QUI ONT LE DROIT DE LIRE CE QU'ILS ANNONCENT.
--
--  MESURÉ (lecture du Deploy-Agent, Staging et Prod, 28.10.2026) :
--  realtime.messages a la RLS active et 0 policy. Le client
--  (src/data/broadcast.js:34) ouvre `chat:<id>`, `anschlaege`, `sakra_kanal`,
--  `user:<id>` (et `plan:*` prévu) en Broadcast PRIVÉ : sans policy, Realtime
--  les refuse tous (CHANNEL_ERROR, « Unauthorized »). Et aucun code serveur
--  n'émettait sur ces topics. Pas une régression : le chemin n'a jamais été
--  ouvert. Effet à l'écran (Écran-Test, rapport 4) : le fil ne vivait que du
--  filet de 15 s.
--
--  ① LECTURE (SELECT, authenticated) — un topic se lit par qui peut lire la
--     DONNÉE qu'il annonce. Le message ne porte rien (payload {}), il dit
--     seulement « relis » ; la relecture passe par la RLS de la donnée.
--       chat:<uuid>  → participant (konversation_teilnehmer) ;
--       chat:<id>    → app_state_lesbar('chat:konv:<id>') : la règle du fil
--                      KV elle-même — un resserrement de cette règle (lecture
--                      réservée aux participants) vaut aussitôt pour le topic.
--                      Topic folgt dem Leserecht des Fadens, ordre Koordinator
--                      28.10 ; Teilnehmer-Schärfe kommt über die Lesematrix
--                      (keine eigene Teilnehmertabelle für logische IDs) ;
--       user:<id>    → soi-même seulement ;
--       anschlaege   → app_state_lesbar('state:anschlaege') ;
--       sakra_kanal  → app_state_lesbar('state:sakrakanal') ;
--       plan:*       → app_state_lesbar('plan:index') ;
--       tout le reste → refusé.
--  ② ÉCRITURE (INSERT) : AUCUNE policy. Aucun client n'émet (`channel.send`
--     n'existe pas dans src/) ; seul le serveur émet, par ③.
--  ③ ÉMETTEUR SERVEUR — après l'écriture d'un fil `chat:konv:<id>`, de
--     `state:anschlaege` ou de `state:sakrakanal` (monde réel, pas `demo:`),
--     `realtime.send('{}', 'geaendert', <topic>, true)` : un signal par
--     écriture, sans contenu. Son échec n'empêche jamais l'écriture.
--
--  Rejouable : create or replace, drop … if exists. Sans schéma realtime
--  (PGlite), ① ne pose rien et ③ se tait.
--  ROLLBACK :
--    drop trigger if exists trg_98_realtime_kanal_melden on public.app_state;
--    drop function if exists public.realtime_kanal_melden();
--    drop policy if exists ext04_kanal_lesen on realtime.messages;
--    drop function if exists public.realtime_thema_lesbar(text);
-- ============================================================

create or replace function public.realtime_thema_lesbar(p_topic text)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select case
    when p_topic is null or auth.uid() is null then false
    when p_topic ~ '^chat:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then exists (
      select 1 from public.konversation_teilnehmer t
       where t.konversation_id::text = substr(p_topic, 6) and t.profil_id = auth.uid())
    when p_topic ~ '^chat:[A-Za-z0-9_-]+$' then public.app_state_lesbar('chat:konv:' || substr(p_topic, 6))
    when p_topic ~ '^user:' then substr(p_topic, 6) = auth.uid()::text
    when p_topic = 'anschlaege' then public.app_state_lesbar('state:anschlaege')
    when p_topic = 'sakra_kanal' then public.app_state_lesbar('state:sakrakanal')
    when p_topic ~ '^plan:[0-9]{4}-[0-9]{2}$' then public.app_state_lesbar('plan:index')
    else false end;
$$;
revoke all on function public.realtime_thema_lesbar(text) from public, anon;
grant execute on function public.realtime_thema_lesbar(text) to authenticated;
comment on function public.realtime_thema_lesbar(text) is
  'EXT-04 CH1 : qui peut s abonner au topic Broadcast prive (realtime.messages). Topic = droit de lire la donnee annoncee.';

do $$
begin
  if to_regclass('realtime.messages') is null then return; end if;
  execute 'drop policy if exists ext04_kanal_lesen on realtime.messages';
  execute $p$create policy ext04_kanal_lesen on realtime.messages for select to authenticated
    using (extension = 'broadcast' and public.realtime_thema_lesbar((select realtime.topic())))$p$;
end $$;

create or replace function public.realtime_kanal_melden()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_topic text := case
    when new.key like 'chat:konv:%' then 'chat:' || substr(new.key, length('chat:konv:') + 1)
    when new.key = 'state:anschlaege' then 'anschlaege'
    when new.key = 'state:sakrakanal' then 'sakra_kanal'
  end;
begin
  if v_topic is null or to_regprocedure('realtime.send(jsonb,text,text,boolean)') is null then return null; end if;
  begin
    execute 'select realtime.send($1, $2, $3, true)' using '{}'::jsonb, 'geaendert', v_topic;
  exception when others then
    null;   -- le signal est un confort : l'écriture du fil passe toujours
  end;
  return null;
end;
$$;
revoke all on function public.realtime_kanal_melden() from public, anon, authenticated;
comment on function public.realtime_kanal_melden() is
  'EXT-04 CH1 : apres ecriture de chat:konv:<id>, state:anschlaege, state:sakrakanal -> realtime.send({}, geaendert, <topic>, prive). Sans contenu, sans effet sur l ecriture.';

drop trigger if exists trg_98_realtime_kanal_melden on public.app_state;
create trigger trg_98_realtime_kanal_melden
  after insert or update of value on public.app_state
  for each row when (new.key ~ '^chat:konv:.' or new.key in ('state:anschlaege', 'state:sakrakanal'))
  execute function public.realtime_kanal_melden();
