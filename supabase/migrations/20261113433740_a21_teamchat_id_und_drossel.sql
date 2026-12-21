-- =============================================================================
-- 20261113433740 · A21 (A.mig, 14.11.2026, train 42) — CHAT D'ÉQUIPE (team_gruppen_nachrichten) : L'ID D'ENTRÉE
-- COMMENCE PAR L'ID SERVEUR DU COMPTE ; LIMITE DE DÉBIT À L'ENVOI. SOUS AUS.
-- =============================================================================
-- CONSTAT : les trois envois du chat d'équipe (team_gruppe_senden 260300, team_gruppe_zitat_senden,
--   team_gruppe_dringend_senden 270300) prennent l'id du client (gruppen.js neueGruppenNachrichtId :
--   « g_<temps>_<hasard> ») dans un espace COMMUN à tous les groupes (clé primaire). Un membre peut occuper
--   d'avance l'id qu'un autre va envoyer : l'envoi de l'autre est alors refusé (42501, « id d'un autre »).
--   Aucune limite de débit : un compte envoie sans fin (cloches Unterweisung comprises).
-- CE QUE CE FICHIER POSE (rejouable ; aucune donnée) :
--   ⓐ public.edge_drossel : le domaine 'teamchat' s'ajoute à la liste fermée (contrainte + GREFFE de la liste de
--     public.edge_drossel_zaehlen, corps 402160, motif unique — absent : NOTICE, plusieurs : exception —, marqueur « 433740 A21 »). Rien d'autre ne change
--     pour les cinq domaines existants (mêmes bornes, mêmes droits : service_role seul).
--   ⓑ public.team_gruppe_a21_garde() — fonction NEUVE (déclencheur), exécutable par PERSONNE. Sous AN, pour une
--     session JWT (auth.uid() connu, rôle ≠ service_role) :
--       • id qui ne commence pas par auth.uid()::text → 42501 ;
--       • plus de N envois dans les 60 dernières secondes (edge_drossel_zaehlen(uid, 'teamchat', N, 60)) → 42501.
--         N = read_from["chat:teamchat_drossel_max"] (entier 1…200), sinon 20.
--     AUS (clé absente) : rend new sans rien lire d'autre que l'interrupteur.
--   ⓒ trg_15_a21_teamchat_garde : BEFORE INSERT sur public.team_gruppen_nachrichten (pas sur app_state : la sonde
--     dokumente_wache_probe n'est pas concernée). Un renvoi du MÊME message (id déjà là) ne crée pas de ligne :
--     il n'est ni compté ni jugé, comme avant.
-- RESTE AU CLIENT (avant l'allumage) : gruppen.js neueGruppenNachrichtId doit préfixer l'id par l'id du compte
--   (« <uuid>_<temps>_<hasard> », ≤ 80 signes, déjà permis par le check de la colonne) ; sans cela, AN refuse
--   tous les envois du chat d'équipe.
-- INTERRUPTEUR : app_config.read_from["chat:teamchat_id_drossel"] = "an". Clé absente (aujourd'hui) : rien ne change.
-- ALLUMAGE (train 43) : après le client, staging d'abord.
-- ROLLBACK : immédiat : update public.app_config set value = value - 'chat:teamchat_id_drossel' where key = 'read_from';
--   complet : drop trigger if exists trg_15_a21_teamchat_garde on public.team_gruppen_nachrichten;
--             drop function if exists public.team_gruppe_a21_garde();
--             (ⓐ peut rester : un domaine de plus, inutilisé ; sinon reposer contrainte et corps de 402160)
-- BANC : src/__tests__/t42-sql/a21-teamchat-id-drossel-pglite.test.js.
-- =============================================================================

-- ⓐ le domaine 'teamchat' ------------------------------------------------------
do $do$
declare
  v_con text;
  v_oid regprocedure := to_regprocedure('public.edge_drossel_zaehlen(uuid,text,integer,integer)');
  v_def text := case when v_oid is not null then pg_get_functiondef(v_oid) end;
  v_alt text := $a$p_bereich not in ('assistent_ki', 'kartenlink', 'notify', 'admin_accounts', 'konfig')$a$;
  v_neu text := $n$p_bereich not in ('assistent_ki', 'kartenlink', 'notify', 'admin_accounts', 'konfig', 'teamchat' /* 433740 A21 */)$n$;
  v_n int;
begin
  if to_regclass('public.edge_drossel') is null or v_def is null then
    raise notice '433740 : edge_drossel absente — rien'; return;
  end if;
  select pg_get_constraintdef(c.oid) into v_con from pg_constraint c
   where c.conrelid = 'public.edge_drossel'::regclass and c.conname = 'edge_drossel_bereich_check';
  if v_con is not null and position('teamchat' in v_con) = 0 then
    alter table public.edge_drossel drop constraint edge_drossel_bereich_check;
    alter table public.edge_drossel add constraint edge_drossel_bereich_check
      check (bereich = any (array['assistent_ki'::text, 'kartenlink'::text, 'notify'::text,
                                  'admin_accounts'::text, 'konfig'::text, 'teamchat'::text]));
  end if;
  if position('433740 A21' in v_def) > 0 then return; end if;
  v_n := (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt);
  if v_n = 0 then raise notice '433740 : liste de 402160 absente de edge_drossel_zaehlen dans ce monde — rien greffé'; return; end if;
  if v_n <> 1 then raise exception '433740 : motif d''ancrage (edge_drossel_zaehlen) trouvé % fois (attendu : 1)', v_n using errcode = 'P0001'; end if;
  execute replace(v_def, v_alt, v_neu);
end
$do$;
revoke all on function public.edge_drossel_zaehlen(uuid, text, integer, integer) from public, anon, authenticated;
grant execute on function public.edge_drossel_zaehlen(uuid, text, integer, integer) to service_role;

-- ⓑ la garde -------------------------------------------------------------------
create or replace function public.team_gruppe_a21_garde()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $function$
declare
  v_rf     jsonb;
  v_uid    uuid;
  v_claims text;
  v_max    text;
  v_n      int;
begin
  select c.value into v_rf from public.app_config c where c.key = 'read_from';
  if coalesce(v_rf ->> 'chat:teamchat_id_drossel', '') <> 'an' then return new; end if;   -- AUS : aujourd'hui
  v_claims := coalesce(current_setting('request.jwt.claims', true), '');
  if v_claims = '' then return new; end if;                                                -- SQL interne
  begin
    if coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return new; end if;
  exception when others then null;
  end;
  v_uid := auth.uid();
  if v_uid is null then return new; end if;
  if left(coalesce(new.id, ''), length(v_uid::text)) is distinct from v_uid::text then
    raise exception 'Team-Chat : die Nachrichten-Id muss mit der Konto-Id beginnen' using errcode = '42501';
  end if;
  v_max := coalesce(v_rf ->> 'chat:teamchat_drossel_max', '');
  v_n := case when v_max ~ '^\s*[0-9]{1,3}\s*$' and btrim(v_max)::int between 1 and 200 then btrim(v_max)::int else 20 end;
  if not public.edge_drossel_zaehlen(v_uid, 'teamchat', v_n, 60) then
    raise exception 'Team-Chat : zu viele Nachrichten in einer Minute (höchstens %)', v_n using errcode = '42501';
  end if;
  return new;
end $function$;
revoke all on function public.team_gruppe_a21_garde() from public, anon, authenticated;
comment on function public.team_gruppe_a21_garde() is
  'A21 (14.11.2026) : read_from["chat:teamchat_id_drossel"] = "an" — Team-Chat : Id beginnt mit auth.uid(), höchstens N Nachrichten je Minute (read_from["chat:teamchat_drossel_max"], sonst 20). AUS : nichts.';

-- ⓒ le déclencheur ---------------------------------------------------------------
do $do$
begin
  if to_regclass('public.team_gruppen_nachrichten') is null then
    raise notice '433740 : team_gruppen_nachrichten absente — pas de déclencheur'; return;
  end if;
  drop trigger if exists trg_15_a21_teamchat_garde on public.team_gruppen_nachrichten;
  create trigger trg_15_a21_teamchat_garde
    before insert on public.team_gruppen_nachrichten
    for each row execute function public.team_gruppe_a21_garde();
end
$do$;
