-- =============================================================================
-- 20260925090000_push_kette_zustellung.sql : LA CHAINE PUSH, SANS L HORLOGE.
-- =============================================================================
-- 24.09.2026, decision de Wilfrid : « Construire la chaine ». Le push doit
-- marcher vraiment, et la carte « Benachrichtigungen » ne dit jamais « aktiv »
-- a un salarie tant qu un envoi ne peut pas lui parvenir.
--
-- CE QUE CETTE MIGRATION POSE, ET RIEN D AUTRE. Elle n installe AUCUNE
-- extension et ne planifie AUCUN appel : l horloge (pg_cron + pg_net) est la
-- migration suivante, 20260925090100_push_kette_die_uhr.sql. Appliquee seule,
-- celle-ci ne pousse rien : push_uhr.aktiv vaut false, et la carte le dit.
--
--   ① LES PORTES D ECRITURE SE REFERMENT (mesure du 24.09, deux mondes) :
--      notification_upsert et benachrichtige_profil / _mitarbeiter / _rolle
--      portaient EXECUTE pour authenticated, contre la migration du 17.07.
--      Une fois l envoi branche, c etait un push au texte libre sur le
--      telephone de n importe quel collegue, par un simple POST /rpc. Leurs
--      vingt appelants mesures sont tous security definer : ils s executent
--      comme leur proprietaire et ne perdent rien. TRUNCATE, INSERT et DELETE
--      des clients tombent aussi (la RLS couvre le DML, pas TRUNCATE).
--   ② L APPAREIL S ENREGISTRE PAR UNE PORTE SERVEUR, QUEL QUE SOIT LE BACKEND
--      DE LECTURE DE LA CLOCHE. push_geraet_eintragen / push_geraet_austragen.
--      Un client ne peut plus ecrire push_subscriptions a la main : la table
--      ne lui laisse que LIRE ses propres lignes.
--   ③ L AVIS PORTE SON ETAT DE LIVRAISON : tentative, prochain essai,
--      reservation, appareils restant a servir, verdict. C est ce qui rend
--      l envoi idempotent : deux tours ne prennent jamais la meme ligne, et un
--      appareil servi ne l est pas deux fois.
--   ④ notification_upsert NE REMET PLUS A ZERO UN AVIS IDENTIQUE. Sans cette
--      garde, chaque ouverture de page d une sentinelle (qui reemet a
--      l identique) repoussait le meme rappel sur le telephone.
--   ⑤ LE SECRET DE L APPEL PLANIFIE NAIT DANS LA BASE ET N EN SORT PAS. Il est
--      tire par gen_random_bytes dans Vault. L horloge ne l envoie jamais :
--      elle signe (HMAC-SHA256 d un horodatage), et push-dispatch fait
--      verifier la signature par push_dispatch_tor, qui seule lit Vault.
--      Aucun secret dans ce fichier, dans un argument, dans un journal.
--   ⑥ L ARRIERE EST SOLDE (staging : 67 lignes, dont 50 adressees, la plus
--      vieille du 12.09) : rien de ce qui precede la chaine ne part.
--   ⑦ LA DISPONIBILITE SE LIT : push_kette_bereit() ne rend que des booleens
--      et des ages. La carte ne dit « aktiv » que si elle dit vrai.
--
-- Toutes les fonctions neuves : security definer, search_path VIDE et noms
-- qualifies, EXECUTE retire a public, anon et authenticated, puis rendu au
-- strict necessaire. Rejouable : chaque geste est idempotent.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- ① LES PORTES D ECRITURE
-- ---------------------------------------------------------------------------
revoke execute on function public.benachrichtige_profil(uuid, text, public.notification_prioritaet, text, text, text, uuid) from public, anon, authenticated;
grant execute on function public.benachrichtige_profil(uuid, text, public.notification_prioritaet, text, text, text, uuid) to service_role;
revoke execute on function public.benachrichtige_mitarbeiter(uuid, text, public.notification_prioritaet, text, text, text, uuid) from public, anon, authenticated;
grant execute on function public.benachrichtige_mitarbeiter(uuid, text, public.notification_prioritaet, text, text, text, uuid) to service_role;
revoke execute on function public.benachrichtige_rolle(public.rolle, text, public.notification_prioritaet, text, text, text, uuid) from public, anon, authenticated;
grant execute on function public.benachrichtige_rolle(public.rolle, text, public.notification_prioritaet, text, text, text, uuid) to service_role;

revoke truncate on public.notifications from anon, authenticated;
revoke insert, delete on public.notifications from anon, authenticated;
revoke all on public.push_subscriptions from anon;
revoke insert, update, delete, truncate on public.push_subscriptions from authenticated;
grant select on public.push_subscriptions to authenticated;

-- push_subscriptions : chacun LIT ses seules lignes. Ecrire passe par ②.
drop policy if exists push_subscriptions_eigene on public.push_subscriptions;
drop policy if exists push_subscriptions_eigene_lesen on public.push_subscriptions;
create policy push_subscriptions_eigene_lesen on public.push_subscriptions
  for select to authenticated
  using (profile_id = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- ③ L ETAT DE LIVRAISON
-- ---------------------------------------------------------------------------
alter table public.push_subscriptions
  add column if not exists zuletzt_bestaetigt_am timestamptz not null default now(),
  add column if not exists abgelehnt_am          timestamptz;
comment on column public.push_subscriptions.abgelehnt_am is
  'Le service push a refuse cet abonnement (400/403 : typiquement une autre cle VAPID). L appareil se reabonne a son prochain chargement ; tant que ce champ est pose, sa carte ne dit pas « aktiv ».';

alter table public.notifications
  add column if not exists push_ergebnis          text,
  add column if not exists push_versuche          int not null default 0,
  add column if not exists push_naechster_versuch timestamptz,
  add column if not exists push_beansprucht_bis   timestamptz,
  add column if not exists push_rest              uuid[],
  add column if not exists absender_id            uuid references public.profiles (id) on delete set null;

comment on column public.notifications.push_ergebnis is
  'Verdict de l envoi : gesendet, ohne_abo, ohne_empfaenger, veraltet, zurueckgezogen, abgelehnt, fehlgeschlagen, vor_start. Pose par l horloge ou par push-dispatch, jamais par un client.';
comment on column public.notifications.push_rest is
  'Les abonnements (push_subscriptions.id) qui restent a servir apres un echec passager : la reprise ne repousse pas ceux deja servis.';
comment on column public.notifications.absender_id is
  'Le compte qui a emis l avis par la fonction notify. Un push sur le telephone d un collegue a un auteur.';

create index if not exists notifications_push_offen_idx
  on public.notifications (created_at) where push_gesendet_am is null;

-- Le plafond d un auteur (300 lignes / 10 min) se compte a CHAQUE passage par
-- la fonction notify — l emission comme le retrait. Sans cet index il se
-- paierait par un parcours complet de la table.
create index if not exists notifications_absender_zeit_idx
  on public.notifications (absender_id, created_at) where absender_id is not null;

-- ⑥ L ARRIERE, SOLDE UNE FOIS : a la premiere application seulement (la table
-- de l horloge n existe pas encore). Rejouer la migration ne solde plus rien.
do $$
begin
  if to_regclass('public.push_uhr') is null then
    update public.notifications
       set push_gesendet_am = now(), push_ergebnis = 'vor_start'
     where push_gesendet_am is null;
  end if;
end $$;

-- Un client ne touche jamais l etat de livraison ni l auteur (en plus de ce
-- que le 24.07 protegeait deja ; ziel et quelle_id, voulus le 24.07, manquaient
-- dans la version mesuree en base le 24.09).
create or replace function public.notification_update_schutz()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if public.jwt_rolle() is null then
    return new;
  end if;
  if new.id               is distinct from old.id
     or new.empfaenger_id is distinct from old.empfaenger_id
     or new.typ           is distinct from old.typ
     or new.prioritaet    is distinct from old.prioritaet
     or new.titel         is distinct from old.titel
     or new.text          is distinct from old.text
     or new.ref_tabelle   is distinct from old.ref_tabelle
     or new.ref_id        is distinct from old.ref_id
     or new.ziel          is distinct from old.ziel
     or new.quelle_id     is distinct from old.quelle_id
     or new.absender_id   is distinct from old.absender_id
     or new.push_gesendet_am       is distinct from old.push_gesendet_am
     or new.push_ergebnis          is distinct from old.push_ergebnis
     or new.push_versuche          is distinct from old.push_versuche
     or new.push_naechster_versuch is distinct from old.push_naechster_versuch
     or new.push_beansprucht_bis   is distinct from old.push_beansprucht_bis
     or new.push_rest              is distinct from old.push_rest
     or new.created_at    is distinct from old.created_at then
    raise exception 'Nur gelesen_am/bestaetigt_am dürfen vom Empfänger geändert werden'
      using errcode = '42501';
  end if;
  return new;
end $$;

-- ---------------------------------------------------------------------------
-- ④ notification_upsert : un avis IDENTIQUE ne redevient pas « a pousser ».
--    Nouvelle signature (+ p_absender, + p_vor_start, tous deux facultatifs) :
--    les anciennes sont retirees pour qu aucune surcharge ne survive avec
--    EXECUTE ouvert. Mesure du 24.09 : aucune fonction de la base ne l appelle ;
--    ses appelants sont les fonctions de bord notify et backfill, par arguments
--    NOMMES — un appel a sept arguments resout donc encore celle-ci, et la
--    fenetre de panne entre migration et redeploiement reste NULLE.
--
--    p_vor_start : « cette ligne NAIT DEJA LIVREE ». C est la porte de la
--    REPRISE (backfill, phase 3 : 2 083 avis au staging, 94 en production, du
--    KV vers la table). Sans elle, une reprise jouee apres l allumage de
--    l horloge faisait vibrer tous les telephones abonnes pour douze jours
--    d historique : le solde de l arriere ⑥ ne vaut QU UNE FOIS, a
--    l application, et ne protege pas d un avis ne apres. Le marquage se fait
--    A L INSERT, dans la meme instruction — le poser apres coup laisserait au
--    tic de la minute une fenetre pour reclamer la ligne entre les deux.
-- ---------------------------------------------------------------------------
drop function if exists public.notification_upsert(uuid, text, public.notification_prioritaet, text, text, jsonb, text);
drop function if exists public.notification_upsert(uuid, text, public.notification_prioritaet, text, text, jsonb, text, uuid);

create or replace function public.notification_upsert(
  p_empfaenger  uuid,
  p_typ         text,
  p_prioritaet  public.notification_prioritaet,
  p_titel       text,
  p_text        text default null,
  p_ziel        jsonb default null,
  p_quelle_id   text default null,
  p_absender    uuid default null,
  p_vor_start   boolean default false
) returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_gesendet timestamptz := case when p_vor_start then now() else null end;
  v_ergebnis text        := case when p_vor_start then 'vor_start' else null end;
begin
  if p_quelle_id is null then
    insert into public.notifications
      (empfaenger_id, typ, prioritaet, titel, text, ziel, absender_id, push_gesendet_am, push_ergebnis)
    values (p_empfaenger, p_typ, p_prioritaet, p_titel, p_text, p_ziel, p_absender, v_gesendet, v_ergebnis)
    returning id into v_id;
    return v_id;
  end if;
  insert into public.notifications as n
    (empfaenger_id, typ, prioritaet, titel, text, ziel, quelle_id, absender_id, push_gesendet_am, push_ergebnis)
  values (p_empfaenger, p_typ, p_prioritaet, p_titel, p_text, p_ziel, p_quelle_id, p_absender, v_gesendet, v_ergebnis)
  on conflict (empfaenger_id, quelle_id) where quelle_id is not null
  do update set
    typ = excluded.typ,
    prioritaet = excluded.prioritaet,
    titel = excluded.titel,
    text = excluded.text,
    ziel = excluded.ziel,
    absender_id = excluded.absender_id,
    created_at = now(),
    gelesen_am = null,
    bestaetigt_am = null,
    zurueckgezogen_am = null,
    push_gesendet_am = v_gesendet,
    push_ergebnis = v_ergebnis,
    push_versuche = 0,
    push_naechster_versuch = null,
    push_beansprucht_bis = null,
    push_rest = null
  where (n.typ, n.prioritaet, n.titel, n.text, n.ziel)
        is distinct from (excluded.typ, excluded.prioritaet, excluded.titel, excluded.text, excluded.ziel)
     or n.zurueckgezogen_am is not null
  returning n.id into v_id;
  if v_id is null then
    -- reemission a l identique : rien n est ecrit, l avis garde son age
    select x.id into v_id from public.notifications x
     where x.empfaenger_id = p_empfaenger and x.quelle_id = p_quelle_id;
  end if;
  return v_id;
end $$;

revoke execute on function public.notification_upsert(uuid, text, public.notification_prioritaet, text, text, jsonb, text, uuid, boolean) from public, anon, authenticated;
grant execute on function public.notification_upsert(uuid, text, public.notification_prioritaet, text, text, jsonb, text, uuid, boolean) to service_role;

-- ---------------------------------------------------------------------------
-- ② L APPAREIL
-- ---------------------------------------------------------------------------
-- Les services push connus. push-dispatch envoie une requete HTTP a chaque
-- adresse enregistree : une adresse libre ferait de la fonction de bord un
-- relais vers n importe quel hote. Meme liste dans push-dispatch.
create or replace function public.push_endpoint_erlaubt(p_endpoint text)
returns boolean
language sql
immutable
security definer
set search_path = ''
as $$
  select coalesce(length(p_endpoint) between 40 and 1024
    and p_endpoint ~ '^https://(fcm\.googleapis\.com|android\.googleapis\.com|updates\.push\.services\.mozilla\.com|web\.push\.apple\.com|[a-z0-9-]+\.notify\.windows\.com)/[A-Za-z0-9_:/.=%+?&~-]+$', false)
$$;
revoke execute on function public.push_endpoint_erlaubt(text) from public, anon, authenticated;
grant execute on function public.push_endpoint_erlaubt(text) to service_role;

-- L appareil de CE compte. La possession de l adresse vaut preuve : elle ne
-- se lit que sur l appareil et ici. Quatre cas :
--   · deja a moi          → cles rafraichies, « aktiv » ; mais si le service
--     push a refuse cet abonnement et que l appareil presente les MEMES cles,
--     « abgelehnt » : l appareil doit se reabonner (nouvelle cle, nouvelles
--     cles d abonnement), et sa carte ne dit pas « aktiv » d ici la ;
--   · a un autre compte   → la ligne de l autre part TOUJOURS (l appareil a
--     change de mains : ses avis a lui, sa paie comprise, ne doivent plus s y
--     afficher) ; la mienne n entre qu avec mon consentement ;
--   · a personne          → entre seulement avec consentement ;
--   · sans consentement   → « frei » : la carte offrira le geste.
create or replace function public.push_geraet_eintragen(
  p_endpoint     text,
  p_p256dh       text,
  p_auth         text,
  p_user_agent   text default null,
  p_einwilligung boolean default false
) returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_alt uuid;
  v_keys jsonb;
  v_abgelehnt timestamptz;
begin
  if v_uid is null then
    raise exception 'push_geraet: nicht angemeldet' using errcode = '28000';
  end if;
  if not exists (select 1 from public.profiles p where p.id = v_uid and coalesce(p.aktiv, true)) then
    raise exception 'push_geraet: kein aktives Profil' using errcode = '42501';
  end if;
  if not public.push_endpoint_erlaubt(p_endpoint) then
    raise exception 'push_geraet: unbekannter Push-Dienst' using errcode = '22023';
  end if;
  if coalesce(p_p256dh, '') !~ '^[A-Za-z0-9_-]{80,100}={0,2}$' or coalesce(p_auth, '') !~ '^[A-Za-z0-9_-]{16,32}={0,2}$' then
    raise exception 'push_geraet: Schlüssel ungültig' using errcode = '22023';
  end if;

  select s.profile_id, s.keys, s.abgelehnt_am into v_alt, v_keys, v_abgelehnt
    from public.push_subscriptions s
   where s.endpoint = p_endpoint for update;

  if v_alt = v_uid then
    if v_abgelehnt is not null
       and v_keys = jsonb_build_object('p256dh', p_p256dh, 'auth', p_auth) then
      return 'abgelehnt';
    end if;
    update public.push_subscriptions
       set keys = jsonb_build_object('p256dh', p_p256dh, 'auth', p_auth),
           user_agent = left(p_user_agent, 300),
           zuletzt_bestaetigt_am = now(),
           abgelehnt_am = null
     where endpoint = p_endpoint;
    return 'aktiv';
  end if;

  if v_alt is not null then
    delete from public.push_subscriptions where endpoint = p_endpoint;
  end if;
  if not p_einwilligung then
    return 'frei';
  end if;

  -- dix appareils par compte au plus : le plus ancien cede sa place
  delete from public.push_subscriptions s
   where s.id in (select x.id from public.push_subscriptions x
                   where x.profile_id = v_uid
                   order by x.zuletzt_bestaetigt_am desc
                   offset 9);

  insert into public.push_subscriptions (profile_id, endpoint, keys, user_agent, zuletzt_bestaetigt_am)
  values (v_uid, p_endpoint, jsonb_build_object('p256dh', p_p256dh, 'auth', p_auth), left(p_user_agent, 300), now())
  on conflict (endpoint) do update
    set profile_id = excluded.profile_id, keys = excluded.keys,
        user_agent = excluded.user_agent, zuletzt_bestaetigt_am = now(), abgelehnt_am = null;
  return case when v_alt is null then 'eingetragen' else 'uebernommen' end;
end $$;
revoke execute on function public.push_geraet_eintragen(text, text, text, text, boolean) from public, anon, authenticated;
grant execute on function public.push_geraet_eintragen(text, text, text, text, boolean) to authenticated, service_role;

-- Retirer SA ligne pour cet appareil (bouton « deaktivieren », depart voulu).
create or replace function public.push_geraet_austragen(p_endpoint text)
returns int
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_n int;
begin
  if v_uid is null then
    raise exception 'push_geraet: nicht angemeldet' using errcode = '28000';
  end if;
  delete from public.push_subscriptions s
   where s.endpoint = p_endpoint and s.profile_id = v_uid;
  get diagnostics v_n = row_count;
  return v_n;
end $$;
revoke execute on function public.push_geraet_austragen(text) from public, anon, authenticated;
grant execute on function public.push_geraet_austragen(text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- L HORLOGE, SON ETAT (une ligne), SA CLASSE
-- ---------------------------------------------------------------------------
create table if not exists public.push_uhr (
  id               int primary key default 1 check (id = 1),
  aktiv            boolean not null default false,
  dispatch_url     text check (dispatch_url is null
                     or dispatch_url ~ '^https://[a-z0-9]{20}\.supabase\.co/functions/v1/push-dispatch$'),
  letzter_tick     timestamptz,
  letzter_aufruf   timestamptz,
  letzte_anfrage   bigint,
  letzter_lauf     timestamptz,
  letzter_lauf_ok  boolean,
  letzter_erfolg   timestamptz,
  letzter_grund    text,
  letzte_zahlen    jsonb,
  geaendert_am     timestamptz not null default now()
);
comment on table public.push_uhr is
  'Horloge du push : l interrupteur (aktiv), l adresse de push-dispatch dans CE monde, et le pouls (dernier tic, dernier appel, dernier tour reussi). Une seule ligne.';
insert into public.push_uhr (id) values (1) on conflict (id) do nothing;
alter table public.push_uhr enable row level security;
revoke all on public.push_uhr from public, anon, authenticated, service_role;

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key) values
  ('push_uhr', 'system', 'Horloge du push : un reglage d exploitation et son pouls, pas une donnee d entreprise.', null)
on conflict (tabelle) do nothing;

-- ⑤ LE SECRET, NE DANS LA BASE. Jamais une valeur ecrite ici.
do $$
begin
  if not exists (select 1 from vault.secrets where name = 'push_dispatch_secret') then
    perform vault.create_secret(
      encode(extensions.gen_random_bytes(32), 'hex'),
      'push_dispatch_secret',
      'Signe les appels de l horloge push (HMAC-SHA256). Ne dans la base, ne la quitte jamais.');
  end if;
end $$;

-- La porte de push-dispatch. La fonction de bord ne connait pas le secret :
-- elle presente l horodatage et la signature recus, la base dit oui ou non.
-- Deux minutes de validite ; au-dela, ou en avance de plus de trente
-- secondes, non. La comparaison se fait sur des empreintes.
create or replace function public.push_dispatch_tor(p_zeit text, p_sig text)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_geheim text;
  v_jetzt bigint := floor(extract(epoch from now()))::bigint;
  v_t bigint;
begin
  if coalesce(p_zeit, '') !~ '^[0-9]{10}$' or coalesce(p_sig, '') !~ '^[0-9a-f]{64}$' then
    return false;
  end if;
  v_t := p_zeit::bigint;
  if v_t < v_jetzt - 120 or v_t > v_jetzt + 30 then
    return false;
  end if;
  select s.decrypted_secret into v_geheim from vault.decrypted_secrets s
   where s.name = 'push_dispatch_secret';
  if v_geheim is null then
    return false;
  end if;
  return extensions.digest(encode(extensions.hmac(p_zeit, v_geheim, 'sha256'), 'hex'), 'sha256')
       = extensions.digest(p_sig, 'sha256');
end $$;
revoke execute on function public.push_dispatch_tor(text, text) from public, anon, authenticated;
grant execute on function public.push_dispatch_tor(text, text) to service_role;

-- ---------------------------------------------------------------------------
-- LE TOUR DE push-dispatch : prendre, rendre compte, donner le pouls.
-- ---------------------------------------------------------------------------
-- Prendre ce qui est du. SKIP LOCKED + reservation de trois minutes : deux
-- tours simultanes ne prennent jamais la meme ligne, et une ligne prise par un
-- tour mort redevient disponible apres la reservation. `stand` (created_at au
-- moment de la prise) protege un avis dont le CONTENU change pendant le tour.
create or replace function public.push_faellige_beanspruchen(p_limit int default 100)
returns table (
  id uuid, empfaenger_id uuid, typ text, prioritaet text, titel text, inhalt text,
  quelle_id text, stand timestamptz, rest uuid[], nur_abo uuid
)
language plpgsql
volatile
security definer
set search_path = ''
as $$
#variable_conflict use_column
begin
  return query
  with k as (
    select n.id
      from public.notifications n
     where n.push_gesendet_am is null
       and n.empfaenger_id is not null
       and n.zurueckgezogen_am is null
       and n.created_at > now() - interval '6 hours'
       and coalesce(n.push_naechster_versuch, '-infinity'::timestamptz) <= now()
       and coalesce(n.push_beansprucht_bis, '-infinity'::timestamptz) < now()
       and exists (select 1 from public.push_subscriptions s where s.profile_id = n.empfaenger_id)
     order by n.created_at
     limit greatest(1, least(coalesce(p_limit, 100), 200))
     for update of n skip locked
  )
  update public.notifications n
     set push_beansprucht_bis = now() + interval '3 minutes'
    from k
   where n.id = k.id
  returning n.id, n.empfaenger_id, n.typ, n.prioritaet::text, n.titel, n.text, n.quelle_id,
            n.created_at, n.push_rest,
            case when n.typ = 'push_probe' then (n.ziel ->> 'nur_abo')::uuid end;
end $$;
revoke execute on function public.push_faellige_beanspruchen(int) from public, anon, authenticated;
grant execute on function public.push_faellige_beanspruchen(int) to service_role;

-- Rendre compte, avis par avis, juste apres ses envois (le trou entre « envoye »
-- et « marque » reste etroit ; s il s ouvre, le meme `tag` et le meme `topic`
-- font que l appareil REMPLACE l affichage au lieu d en ajouter un).
--   p_rest vide          → gesendet (ou p_ergebnis s il est donne) ;
--   p_rest non vide      → reprise pour ces seuls abonnements : 1, 5, 15 min ;
--                          au quatrieme echec, « fehlgeschlagen ».
-- Rien ne s ecrit si l avis a change depuis la prise (created_at != p_stand) :
-- notification_upsert l a deja remis « a pousser ».
create or replace function public.push_ergebnis_melden(
  p_id        uuid,
  p_stand     timestamptz,
  p_rest      uuid[] default null,
  p_ergebnis  text default null
) returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_versuche int;
begin
  if coalesce(cardinality(p_rest), 0) = 0 then
    update public.notifications n
       set push_gesendet_am = now(),
           push_ergebnis = coalesce(left(p_ergebnis, 40), 'gesendet'),
           push_rest = null, push_beansprucht_bis = null, push_naechster_versuch = null
     where n.id = p_id and n.created_at = p_stand and n.push_gesendet_am is null;
    return case when found then 'erledigt' else 'veraendert' end;
  end if;
  update public.notifications n
     set push_versuche = n.push_versuche + 1,
         push_rest = p_rest,
         push_beansprucht_bis = null,
         push_naechster_versuch = now() + case n.push_versuche
           when 0 then interval '1 minute' when 1 then interval '5 minutes' else interval '15 minutes' end
   where n.id = p_id and n.created_at = p_stand and n.push_gesendet_am is null
  returning n.push_versuche into v_versuche;
  if v_versuche is null then
    return 'veraendert';
  end if;
  if v_versuche >= 4 then
    update public.notifications n
       set push_gesendet_am = now(), push_ergebnis = 'fehlgeschlagen', push_naechster_versuch = null
     where n.id = p_id;
    return 'fehlgeschlagen';
  end if;
  return 'spaeter';
end $$;
revoke execute on function public.push_ergebnis_melden(uuid, timestamptz, uuid[], text) from public, anon, authenticated;
grant execute on function public.push_ergebnis_melden(uuid, timestamptz, uuid[], text) to service_role;

-- Le pouls que push-dispatch rend a chaque tour (reussi ou non).
create or replace function public.push_uhr_melden(p_ok boolean, p_grund text, p_zahlen jsonb default null)
returns void
language sql
volatile
security definer
set search_path = ''
as $$
  update public.push_uhr
     set letzter_lauf = now(),
         letzter_lauf_ok = coalesce(p_ok, false),
         letzter_erfolg = case when coalesce(p_ok, false) then now() else letzter_erfolg end,
         letzter_grund = left(coalesce(p_grund, ''), 60),
         letzte_zahlen = p_zahlen
   where id = 1
$$;
revoke execute on function public.push_uhr_melden(boolean, text, jsonb) from public, anon, authenticated;
grant execute on function public.push_uhr_melden(boolean, text, jsonb) to service_role;

-- ---------------------------------------------------------------------------
-- LE TIC. Appele par pg_cron (migration suivante), comme proprietaire. Il fait
-- le menage EN SQL (sans appeler personne), et n appelle push-dispatch que
-- s il y a un avis a livrer a un appareil connu, ou si le dernier tour reussi
-- date de plus de quinze minutes (sonde : la carte doit savoir que la chaine
-- vit). Le secret ne sort pas : seuls l horodatage et sa signature partent.
-- ---------------------------------------------------------------------------
create or replace function public.push_uhr_ticken(p_probe boolean default false)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  u public.push_uhr%rowtype;
  v_status int;
  v_timeout boolean;
  v_fehler text;
  v_faellig boolean;
  v_probe boolean;
  v_geheim text;
  v_zeit text;
  v_anfrage bigint;
begin
  update public.push_uhr set letzter_tick = now() where id = 1 returning * into u;
  if not found then
    return 'kein_zustand';
  end if;

  -- la reponse du dernier appel : un 401, un 404, un 500 ou un delai se voient
  -- au tic suivant, sans attendre que le dernier succes vieillisse
  if u.letzte_anfrage is not null and to_regclass('net._http_response') is not null then
    execute 'select status_code, timed_out, error_msg from net._http_response where id = $1'
      into v_status, v_timeout, v_fehler using u.letzte_anfrage;
    if v_status is not null or v_timeout or v_fehler is not null then
      if v_status is null or v_status not between 200 and 299 then
        update public.push_uhr
           set letzter_lauf_ok = false,
               letzter_grund = case when v_status is not null then 'http_' || v_status else 'netz' end
         where id = 1;
      end if;
      update public.push_uhr set letzte_anfrage = null where id = 1;
    end if;
  end if;

  if not u.aktiv and not p_probe then
    return 'aus';
  end if;

  -- interrupteur bas, sonde demandee (outil push-uhr-stellen) : on eprouve la
  -- porte, les cles et la base, SANS livrer un seul avis ni toucher a rien
  if not u.aktiv then
    v_faellig := false;
  else
  -- le menage : rien de tout cela ne demande un appel
  update public.notifications n
     set push_gesendet_am = now(),
         push_beansprucht_bis = null,
         push_ergebnis = case when n.empfaenger_id is null then 'ohne_empfaenger'
                              when n.zurueckgezogen_am is not null then 'zurueckgezogen'
                              else 'veraltet' end
   where n.push_gesendet_am is null
     and (n.empfaenger_id is null or n.zurueckgezogen_am is not null or n.created_at <= now() - interval '6 hours');
  update public.notifications n
     set push_gesendet_am = now(), push_ergebnis = 'ohne_abo'
   where n.push_gesendet_am is null
     and n.empfaenger_id is not null
     and not exists (select 1 from public.push_subscriptions s where s.profile_id = n.empfaenger_id);

  select exists (
    select 1 from public.notifications n
     where n.push_gesendet_am is null
       and n.empfaenger_id is not null
       and coalesce(n.push_naechster_versuch, '-infinity'::timestamptz) <= now()
       and coalesce(n.push_beansprucht_bis, '-infinity'::timestamptz) < now()
  ) into v_faellig;
  end if;
  v_probe := p_probe or u.letzter_erfolg is null or u.letzter_erfolg < now() - interval '15 minutes';
  if not v_faellig and not v_probe then
    return 'nichts';
  end if;

  -- un seul appel en vol : pas de nouvel appel tant que le precedent (moins
  -- d une minute) n a pas rendu son pouls
  if not p_probe and u.letzter_aufruf is not null and u.letzter_aufruf > now() - interval '55 seconds'
     and (u.letzter_lauf is null or u.letzter_lauf < u.letzter_aufruf) then
    return 'laeuft';
  end if;

  if u.dispatch_url is null then
    update public.push_uhr set letzter_grund = 'url_fehlt' where id = 1;
    return 'url_fehlt';
  end if;
  if to_regprocedure('net.http_post(text,jsonb,jsonb,jsonb,integer)') is null then
    update public.push_uhr set letzter_grund = 'pg_net_fehlt' where id = 1;
    return 'pg_net_fehlt';
  end if;
  select s.decrypted_secret into v_geheim from vault.decrypted_secrets s
   where s.name = 'push_dispatch_secret';
  if v_geheim is null then
    update public.push_uhr set letzter_grund = 'geheimnis_fehlt' where id = 1;
    return 'geheimnis_fehlt';
  end if;

  v_zeit := floor(extract(epoch from now()))::bigint::text;
  execute 'select net.http_post(url := $1, body := $2, headers := $3, timeout_milliseconds := $4)'
    into v_anfrage
    using u.dispatch_url,
          jsonb_build_object('probe', not v_faellig),
          jsonb_build_object('Content-Type', 'application/json',
                             'x-push-zeit', v_zeit,
                             'x-push-sig', encode(extensions.hmac(v_zeit, v_geheim, 'sha256'), 'hex')),
          60000;
  update public.push_uhr
     set letzter_aufruf = now(), letzte_anfrage = v_anfrage,
         letzter_grund = case when v_faellig then 'aufgerufen' else 'probe' end
   where id = 1;
  return case when v_faellig then 'aufgerufen' else 'probe' end;
end $$;
revoke execute on function public.push_uhr_ticken(boolean) from public, anon, authenticated, service_role;

-- ---------------------------------------------------------------------------
-- ⑦ LA DISPONIBILITE, LUE PAR LA CARTE. Des booleens et des ages, rien d autre.
--   eingerichtet : interrupteur, adresse, horloge planifiee, secret present ;
--   bereit       : eingerichtet ET un tic de moins de trois minutes ET un tour
--                  reussi de moins de trente-cinq minutes (sonde toutes les
--                  quinze) ET le dernier tour n a pas echoue.
-- ---------------------------------------------------------------------------
create or replace function public.push_kette_bereit()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  u public.push_uhr%rowtype;
  v_uhr boolean := false;
  v_geheim boolean;
  v_eingerichtet boolean;
begin
  select * into u from public.push_uhr where id = 1;
  if to_regclass('cron.job') is not null then
    execute 'select exists (select 1 from cron.job where jobname = $1 and active)' into v_uhr using 'push-uhr';
  end if;
  select exists (select 1 from vault.secrets s where s.name = 'push_dispatch_secret') into v_geheim;
  v_eingerichtet := coalesce(u.aktiv, false) and u.dispatch_url is not null and v_uhr and v_geheim;
  return jsonb_build_object(
    'eingerichtet', v_eingerichtet,
    'bereit', v_eingerichtet
              and coalesce(u.letzter_tick > now() - interval '3 minutes', false)
              and coalesce(u.letzter_lauf_ok, false)
              and coalesce(u.letzter_erfolg > now() - interval '35 minutes', false),
    'aktiv', coalesce(u.aktiv, false),
    'uhr', v_uhr,
    'geheimnis', v_geheim,
    'adresse', u.dispatch_url is not null,
    'tick_vor_s', floor(extract(epoch from now() - u.letzter_tick))::int,
    'erfolg_vor_s', floor(extract(epoch from now() - u.letzter_erfolg))::int,
    'lauf_ok', u.letzter_lauf_ok
  );
end $$;
revoke execute on function public.push_kette_bereit() from public, anon, authenticated;
grant execute on function public.push_kette_bereit() to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- LA SONDE D UN APPAREIL, DEMANDEE PAR SON PROPRIETAIRE (bouton
-- « Testbenachrichtigung senden » de la carte, et recette mitarbeiter-push).
-- Elle ne vise que l appelant ET l appareil nomme : push-dispatch ne la
-- livre qu a cet abonnement (ziel.nur_abo). Une par minute au plus. Le texte
-- vient de l ecran, deja dans la langue du lecteur.
-- ---------------------------------------------------------------------------
create or replace function public.push_probe_anfordern(p_endpoint text, p_titel text default null, p_text text default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_abo uuid;
  v_id uuid;
begin
  if v_uid is null then
    raise exception 'push_probe: nicht angemeldet' using errcode = '28000';
  end if;
  select s.id into v_abo from public.push_subscriptions s
   where s.endpoint = p_endpoint and s.profile_id = v_uid;
  if v_abo is null then
    return jsonb_build_object('ok', false, 'grund', 'kein_abo');
  end if;
  if exists (select 1 from public.notifications n
              where n.empfaenger_id = v_uid and n.typ = 'push_probe'
                and n.created_at > now() - interval '60 seconds') then
    return jsonb_build_object('ok', false, 'grund', 'zu_oft');
  end if;
  delete from public.notifications n
   where n.empfaenger_id = v_uid and n.typ = 'push_probe' and n.created_at < now() - interval '1 hour';
  insert into public.notifications (empfaenger_id, typ, prioritaet, titel, text, ziel, absender_id)
  values (v_uid, 'push_probe', 'info',
          left(coalesce(nullif(btrim(p_titel), ''), 'Josan Cockpit'), 80),
          left(coalesce(p_text, ''), 200),
          jsonb_build_object('nur_abo', v_abo), v_uid)
  returning id into v_id;
  return jsonb_build_object('ok', true, 'id', v_id);
end $$;
revoke execute on function public.push_probe_anfordern(text, text, text) from public, anon, authenticated;
grant execute on function public.push_probe_anfordern(text, text, text) to authenticated, service_role;
