-- =============================================================================
--  ABW-PUSH-UHR-CRON-DAUER-01 — LE TIC DU PUSH NE S EMPILE PLUS SUR LUI-MEME.
--
--  ORDRE DE WILFRID, 22.10.2026 21 h 52 (ses mots, §0 bis de CONSIGNES-SIM5.md,
--  d30732a94) : « les notificATIONs n arrivent parfois pas..ca doit etre
--  corriger..etz qand on accepte les notification surle tel ca doit arriver.. »
--  Famille A19. Perimetre d O4 etendu PAR ECRIT au §0 bis le 22.10 a 22 h 02
--  (d21ac68f5), pour ce seul ordre et sur la branche sim5/korrektur-o4.
--
--  CETTE MIGRATION EST ECRITE ET JAMAIS APPLIQUEE. Aucun `supabase db push`,
--  aucun deploiement : seul son banc l execute, en memoire.
--
--  LE FAIT MESURE (COORDINATION.md:2918, staging, derniere heure malade) : le
--  cron `push-uhr` tourne chaque minute et a echoue 34 fois en « job startup
--  timeout » (17,7 s de moyenne, 86,6 s au pire), pour 26 reussites a 6,4 s de
--  moyenne (27,9 s au pire) — sur une table de 64 ko.
--
--  LA CAUSE, lisible dans l ordre des instructions et non devinee : la garde
--  d anti-chevauchement de `push_uhr_ticken` vit APRES l instruction qui pose
--  un verrou de ligne sur `push_uhr`. Elle est donc inatteignable tant qu une
--  passe est en vol : les passes font la queue sur le verrou au lieu de rendre
--  'laeuft', les workers de pg_cron s empilent, et le job finit par ne plus
--  demarrer. Le detail est dans le corps de la fonction, a l endroit meme ou
--  la garde est desormais posee.
--
--  CE QUE CETTE MIGRATION NE FAIT PAS. Elle ne touche ni au cron, ni aux
--  droits, ni aux tables, ni a la chaine de remise : elle remplace UNE
--  fonction, et n y ajoute qu une garde avant la premiere ecriture. Le reste
--  du corps est repris MOT POUR MOT de
--  20260925090000_push_kette_zustellung.sql (derive de la source, pas recopie
--  a la main).
--
--  Banc : src/__tests__/sim5-abw-push-uhr-cron-dauer-pglite.test.js
-- =============================================================================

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
  -- ABW-PUSH-UHR-CRON-DAUER-01 — LA GARDE D ANTI-CHEVAUCHEMENT PASSE AVANT LE
  -- VERROU, PARCE QU APRES LUI ELLE EST INATTEIGNABLE.
  --
  -- CE QUI SE PASSAIT. La premiere instruction de ce tic etait
  --   update public.push_uhr set letzter_tick = now() where id = 1 returning *
  -- qui prend un VERROU DE LIGNE sur l unique ligne id = 1, tenu jusqu a la fin
  -- de la transaction. La garde « un seul appel en vol » (le retour 'laeuft')
  -- vit CENT LIGNES PLUS BAS. Tant qu une passe est en vol, la passe de la
  -- minute suivante ne rend donc pas 'laeuft' : elle ATTEND le verrou, et celle
  -- d apres attend derriere elle. pg_cron lance pourtant un worker par minute ;
  -- les workers s empilent, les creneaux s epuisent, et le job ne demarre plus.
  --
  -- CE QUE LA MESURE DU STAGING DIT, ET QUI COLLE A CE MECANISME : sur l heure
  -- malade, 34 echecs en « JOB STARTUP TIMEOUT » (17,7 s de moyenne, 86,6 s au
  -- pire) et 26 reussites a 6,4 s de moyenne — pour un tic sur une table de
  -- 64 ko. Des echecs AU DEMARRAGE, pas des instructions lentes : c est la
  -- signature de workers qui s empilent, pas celle d une requete couteuse.
  -- (Et ce n est pas un index qui manque : notifications_push_offen_idx existe
  -- depuis la migration du 25.09, et push_subscriptions_profile_idx depuis
  -- juillet. Verifie avant d accuser.)
  --
  -- LE PLUS PETIT CHANGEMENT COHERENT. Un verrou consultatif DE TRANSACTION,
  -- pris AVANT toute ecriture : s il n est pas libre, la passe rend 'laeuft'
  -- immediatement, sans rien ecrire et sans rien attendre. « De transaction »
  -- et non « de session » : il se libere tout seul a la fin, sur TOUS les
  -- chemins de sortie — aucun verrou ne peut fuir, meme si une exception part.
  --
  -- CE QU IL NE CHANGE PAS. La sonde manuelle (p_probe, outil
  -- push-uhr-stellen) garde son exemption, exactement comme la garde 'laeuft'
  -- la lui donnait deja : un diagnostic demande a la main doit pouvoir parler
  -- meme quand l horloge travaille. Et la garde des 55 secondes reste en
  -- place, plus bas : elle protege d un autre cas (un appel parti dont le
  -- pouls n est pas revenu), que ce verrou ne couvre pas.
  if not p_probe
     and not pg_catalog.pg_try_advisory_xact_lock(pg_catalog.hashtext('push_uhr_ticken')::bigint) then
    return 'laeuft';
  end if;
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

-- Les droits sont repris a l identique de la migration d origine : personne
-- d autre que le proprietaire de l horloge n appelle ce tic.
revoke execute on function public.push_uhr_ticken(boolean) from public, anon, authenticated, service_role;
