-- ============================================================
--  06.11.2026 · DISPO-TEAM — DIE ERINNERUNG AUF DIE MINUTE (Lot dispoteam-alle, Teil C).
--
--  Inhaber (06.11, über die Koordination) : « corrige » — eine Erinnerung
--  (« Wiedervorlage ») soll zur geplanten Zeit klingeln und aufs Handy
--  kommen, nicht erst, wenn der Empfänger die App öffnet.
--
--  BEFUND : die vorhandenen Spalten reichen nicht, ohne ihren Sinn zu
--  verbiegen. `push_naechster_versuch` ist der Takt der WIEDERHOLUNG nach
--  einem Fehlschlag (push-dispatch setzt ihn), `deadline` die Frist einer
--  Aufgabe. Und beide Wege der Uhr messen das Verfallen (6 Stunden) an
--  `created_at` : eine am Vortag geplante Glocke wäre beim ersten Tick schon
--  « veraltet ».
--
--  DIE ÄNDERUNG (minimal, mit Zustimmung der Koordination) :
--   ① eine Spalte `notifications.sichtbar_ab timestamptz null` — null heißt
--     « sofort », wie bisher ;
--   ② ein Auslöser liest sie aus `daten.sichtbarAb` (der Weg glocke_senden
--     legt jedes unbekannte Feld in `daten` ab — dort kommt sie an) ;
--   ③ notification_upsert_geplant (der Weg der Edge-Funktion notify, nur
--     wenn eine Zeit mitkommt) : notification_upsert bleibt unverändert ;
--   ④ push_faellige_beanspruchen und push_uhr_ticken : nicht vor
--     `sichtbar_ab`, und die 6 Stunden zählen ab `coalesce(sichtbar_ab,
--     created_at)`. Kein neuer Job : dieselbe Uhr, jede Minute.
--  Die Glocke blendet sie vor der Zeit aus (Client, notifications/logic.js).
--  Absagen = der bestehende Rückzug (notify, aktion zurueckziehen).
--  Wiederholbar (zweimal eingespielt : derselbe Zustand).
-- ============================================================

alter table public.notifications add column if not exists sichtbar_ab timestamptz null;
comment on column public.notifications.sichtbar_ab is
  '06.11.2026 · Dispo-Team : vor diesem Zeitpunkt weder in der Glocke noch gepusht (Erinnerung). null = sofort.';

-- ② Aus `daten.sichtbarAb` (glocke_senden). Ein Insert ohne den Schlüssel
-- behält, was notification_upsert gesetzt hat ; eine Änderung von `daten`,
-- die den Schlüssel verliert, macht die Glocke wieder « sofort ».
-- 06.11.2026 (Regel Wilfrid) : Testkonto der Produktion — EINE Definition, auch
-- von 20261106140100 (dispo_team_konten) und 20261106150100 (Gruppe) benutzt.
create or replace function public.ist_testkonto(p_email text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select lower(btrim(coalesce(p_email, ''))) like '%@josan-test.invalid';
$$;
grant execute on function public.ist_testkonto(text) to authenticated, service_role;
comment on function public.ist_testkonto(text) is
  '06.11.2026 · Testkonto der Produktion (@josan-test.invalid) — nie in der Dispo-Nachrichtenwelt (Liste, Gruppe, Push).';

create or replace function public.notifications_sichtbar_ab_aus_daten()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.daten is not null and jsonb_typeof(new.daten) = 'object' and new.daten ? 'sichtbarAb' then
    -- 06.11.2026 (relecture P2C, MJ3) : NUR ein aktives Dispo-Konto (kein Testkonto)
    -- plant. Jeder andere Absender (ein MA, der 300 Glocken an « dispo » für 3 Uhr
    -- legt) : sofort geliefert, wie eine Glocke ohne Zeit.
    if not exists (select 1 from public.profiles a
                    where a.id = coalesce(new.absender_id, auth.uid())
                      and a.role = 'disposition' and coalesce(a.aktiv, false)
                      and not public.ist_testkonto(a.email)) then
      new.sichtbar_ab := null;
      return new;
    end if;
    begin
      new.sichtbar_ab := nullif(btrim(new.daten ->> 'sichtbarAb'), '')::timestamptz;
    exception when others then
      new.sichtbar_ab := null;
    end;
  elsif tg_op = 'UPDATE' and old.daten is not null and jsonb_typeof(old.daten) = 'object'
        and old.daten ? 'sichtbarAb' and new.daten is distinct from old.daten then
    new.sichtbar_ab := null;
  end if;
  return new;
end $$;
revoke execute on function public.notifications_sichtbar_ab_aus_daten() from public, anon, authenticated;

drop trigger if exists trg_10_sichtbar_ab on public.notifications;
create trigger trg_10_sichtbar_ab before insert or update of daten on public.notifications
  for each row execute function public.notifications_sichtbar_ab_aus_daten();

-- ③ Der Weg der Edge-Funktion notify. notification_upsert BLEIBT, wie sie
-- ist (keine zweite Signatur : eine wiedereingespielte ältere Migration
-- legte sonst eine Überladung daneben). Eine eigene Pforte ruft sie und
-- setzt sichtbar_ab in DERSELBEN Transaktion : die Uhr (for update skip
-- locked) sieht die Zeile nie ohne ihre Zeit. Ändert sich die Zeit, wird
-- die Glocke wieder « zu pushen » und ungelesen.
create or replace function public.notification_upsert_geplant(
  p_empfaenger  uuid,
  p_typ         text,
  p_prioritaet  public.notification_prioritaet,
  p_titel       text,
  p_text        text default null,
  p_ziel        jsonb default null,
  p_quelle_id   text default null,
  p_absender    uuid default null,
  p_sichtbar_ab timestamptz default null
) returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  v_id := public.notification_upsert(p_empfaenger, p_typ, p_prioritaet, p_titel, p_text, p_ziel,
                                     p_quelle_id, p_absender, false);
  if v_id is not null then
    update public.notifications n
       set sichtbar_ab = p_sichtbar_ab,
           gelesen_am = null, bestaetigt_am = null,
           push_gesendet_am = null, push_ergebnis = null, push_versuche = 0,
           push_naechster_versuch = null, push_beansprucht_bis = null, push_rest = null
     where n.id = v_id
       and n.sichtbar_ab is distinct from p_sichtbar_ab;
  end if;
  return v_id;
end $$;
revoke execute on function public.notification_upsert_geplant(uuid, text, public.notification_prioritaet, text, text, jsonb, text, uuid, timestamptz) from public, anon, authenticated;
grant execute on function public.notification_upsert_geplant(uuid, text, public.notification_prioritaet, text, text, jsonb, text, uuid, timestamptz) to service_role;

-- ④ Die Uhr nimmt nur, was sichtbar ist ; die 6 Stunden ab der Sichtbarkeit.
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
  update public.notifications n
     set push_ergebnis = case
           when n.empfaenger_id is null then 'kein_empfaenger'
           when not exists (select 1 from public.push_subscriptions s
                             where s.profile_id = n.empfaenger_id) then 'verfallen_ohne_geraet'
           else 'verfallen' end
   where n.push_gesendet_am is null
     and n.push_ergebnis is null
     and n.zurueckgezogen_am is null
     and (n.empfaenger_id is null or coalesce(n.sichtbar_ab, n.created_at) <= now() - interval '6 hours');

  return query
  with k as (
    select n.id
      from public.notifications n
     where n.push_gesendet_am is null
       and n.empfaenger_id is not null
       and n.zurueckgezogen_am is null
       and (n.sichtbar_ab is null or n.sichtbar_ab <= now())
       and coalesce(n.sichtbar_ab, n.created_at) > now() - interval '6 hours'
       and coalesce(n.push_naechster_versuch, '-infinity'::timestamptz) <= now()
       and coalesce(n.push_beansprucht_bis, '-infinity'::timestamptz) < now()
       and exists (select 1 from public.push_subscriptions s where s.profile_id = n.empfaenger_id)
     order by coalesce(n.sichtbar_ab, n.created_at)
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
     and (n.empfaenger_id is null or n.zurueckgezogen_am is not null
          or coalesce(n.sichtbar_ab, n.created_at) <= now() - interval '6 hours');
  update public.notifications n
     set push_gesendet_am = now(), push_ergebnis = 'ohne_abo'
   where n.push_gesendet_am is null
     and n.empfaenger_id is not null
     -- 06.11 (relecture P2C, mn3) : eine geplante erst zur Zeit schließen — wer bis dahin
     -- ein Gerät einrichtet, bekommt sie noch.
     and (n.sichtbar_ab is null or n.sichtbar_ab <= now())
     and not exists (select 1 from public.push_subscriptions s where s.profile_id = n.empfaenger_id);

  select exists (
    select 1 from public.notifications n
     where n.push_gesendet_am is null
       and n.empfaenger_id is not null
       and coalesce(n.push_naechster_versuch, '-infinity'::timestamptz) <= now()
       and coalesce(n.push_beansprucht_bis, '-infinity'::timestamptz) < now()
       and (n.sichtbar_ab is null or n.sichtbar_ab <= now())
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
