-- =============================================================================
-- M2.s-komm · S-KOMM-10 et S-KOMM-11 (11.11.2026) — DERRIÈRE DEUX INTERRUPTEURS AUS :
-- rien ne change tant qu'ils ne sont pas basculés.
-- =============================================================================
-- S-KOMM-10 · compte désactivé (profiles.aktiv = false). authorize() le refuse
--  partout, mais deux portes du domaine ne regardent pas `aktiv` :
--   · eigene_meldungs_kanaele() (20261029180800:42) — policies de notifications
--     (canal « an »), notification_quittungen, interne_post, nachricht_lesungen :
--     le compte désactivé lit encore la cloche envoyée à SON profil de bureau
--     (« dispo:verwaltung ») APRÈS sa désactivation, et écrit des accusés ;
--   · sieht_anschlag() (20261026200600:147) — il lit encore le Schwarzes Brett.
--  Interrupteur « komm:konto_inaktiv_zu » AN → pour un compte désactivé,
--  eigene_meldungs_kanaele() rend {} et sieht_anschlag() rend faux. Un compte
--  ACTIF : rien ne change, à l'octet. (La cloche adressée par empfaenger_id reste
--  lisible : policy notifications_select, non touchée ; glocke_meldungen et la
--  prise push ne sont pas touchées ici — voir RAPPORT, S-KOMM-10 reste.)
-- S-KOMM-11 · glocke_zurueckziehen (20261107170100:86) : seules les cloches de fil
--  « chat:% » sont réservées à l'émetteur et au destinataire. Les cloches d'un
--  message direct Dispo (« dm:% ») et du groupe Dispo (« dg:% ») ne le sont pas :
--  tout compte de bureau peut retirer la cloche d'un message privé entre deux
--  autres. Interrupteur « glocke:dm_zurueckziehen » AN → même règle que chat:.
-- POURQUOI DES INTERRUPTEURS : ces portes retirent une lecture / un geste à un
--  profil. Fiches : docs/schalter/komm-konto-inaktiv-zu.md, glocke-dm-zurueckziehen.md.
-- DROITS : grants et policies inchangés. Aucune donnée écrite par la migration.
-- DÉPEND de 20261111423030 (public.komm_schalter_an).
-- ROLLBACK : rejouer les trois fonctions depuis 20261029180800, 20261026200600
--  (dernière définition de sieht_anschlag) et 20261107170100.
-- Banc : src/__tests__/m2-s-komm/lot2-glocke-pglite.test.js (S-KOMM-10, 11)
-- =============================================================================

CREATE OR REPLACE FUNCTION public.eigene_meldungs_kanaele()
 RETURNS text[]
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
  select coalesce(array_agg(distinct k), '{}'::text[])
  from (
    select 'konto:' || lower(p.email) as k from public.profiles p
      where p.id = auth.uid() and p.email is not null
    union all
    select 'dispo:' || d from public.profiles p,
      unnest(array[case when coalesce(p.role, '') = 'mitarbeiter' then null else p.drole end]
             || coalesce(p.droles, '{}')) as t(d)
      where p.id = auth.uid() and d is not null and d <> ''
    union all
    select 'ma:' || m.source_key from public.profiles p
      join public.mitarbeiter m on m.id = p.mitarbeiter_uuid
      where p.id = auth.uid() and m.source_key is not null
    union all
    select 'global'
  ) s
  -- S-KOMM-10 (interrupteur komm:konto_inaktiv_zu) : un compte désactivé n'a plus de canal
  where not (public.komm_schalter_an('komm:konto_inaktiv_zu')
             and not exists (select 1 from public.profiles p where p.id = auth.uid() and p.aktiv))
$function$;

CREATE OR REPLACE FUNCTION public.sieht_anschlag(p_anschlag uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
  select exists (
    select 1
    from public.anschlaege a
    left join public.mitarbeiter m on m.id = public.eigene_mitarbeiter_id()
    where a.id = p_anschlag
      -- S-KOMM-10 (interrupteur komm:konto_inaktiv_zu) : un compte désactivé ne lit plus le Schwarzes Brett
      and not (public.komm_schalter_an('komm:konto_inaktiv_zu')
               and not exists (select 1 from public.profiles p where p.id = auth.uid() and p.aktiv))
      and (
        a.zielgruppen is null
        or a.zielgruppen @> array['alle']
        or (m.id is not null and a.zielgruppen @> array['mitarbeiter'])
        or (m.id is not null and a.zielgruppen @> array['sakra'] and m.funktionen @> array['SAKRA'])
        or (m.id is null and a.zielgruppen @> array['dispo'])
        or a.zielgruppen && public.aktuelle_rollen()
      )
  )
$function$;

CREATE OR REPLACE FUNCTION public.glocke_zurueckziehen(p_ids text[])
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_uid   uuid := auth.uid();
  v_rolle text;
  v_n     int;
begin
  if v_uid is null then
    raise exception 'Nicht angemeldet' using errcode = '28000';
  end if;
  select role into v_rolle from public.profiles where id = v_uid and aktiv;
  if v_rolle is null then
    raise exception 'Kein aktives Profil' using errcode = '42501';
  end if;
  perform set_config('josan.intern', 'on', true);
  if to_regprocedure('public.glocke_med_verdeckt(text,text)') is not null
     and to_regprocedure('public.glocke_ist_stueck(text,text)') is not null then
    update public.notifications n
       set zurueckgezogen_am = now()
     where n.quelle_id = any (coalesce(p_ids, '{}'))
       and n.zurueckgezogen_am is null
       -- TOUR 2 (relecture B1 ④) : le critère du lot — une session sans droit (Mitarbeiter, ou profil Dispo
       -- sans aucun droit : app_state_ma_sitzung) ne retire que ce qu'elle a émis ou sa propre copie
       and (not public.app_state_ma_sitzung() or n.absender_id = v_uid or n.empfaenger_id = v_uid)
       -- DROITS-FUITES B2 tour 2 / 3 : la cloche d'une pièce que ce profil ne voit pas reste (fail-closed)
       and not (public.glocke_ist_stueck(n.typ, n.quelle_id) and public.glocke_med_verdeckt(n.quelle_id, n.an))
       -- glocke-droits A6 : une cloche de fil (`chat:<konv>:…`, CHAT_NACHRICHT_PRAEFIX,
       -- ereignisse.js:1721) est une cloche de LECTEUR — qui ne l'a pas émise ne
       -- retire que la sienne
       and (n.quelle_id not like 'chat:%' or n.absender_id = v_uid or n.empfaenger_id = v_uid)
       -- S-KOMM-11 (interrupteur glocke:dm_zurueckziehen) : la cloche d'un message direct (dm:) ou du
       -- groupe Dispo (dg:) est aussi une cloche de LECTEUR — même règle que chat:
       and (not public.komm_schalter_an('glocke:dm_zurueckziehen')
            or (n.quelle_id not like 'dm:%' and n.quelle_id not like 'dg:%')
            or n.absender_id = v_uid or n.empfaenger_id = v_uid);
  else
    -- un monde sans droits-fuites (B2) : la même porte, sans la clause médicale qu'elle ne porte pas encore
    update public.notifications n
       set zurueckgezogen_am = now()
     where n.quelle_id = any (coalesce(p_ids, '{}'))
       and n.zurueckgezogen_am is null
       and (not public.app_state_ma_sitzung() or n.absender_id = v_uid or n.empfaenger_id = v_uid)
       and (n.quelle_id not like 'chat:%' or n.absender_id = v_uid or n.empfaenger_id = v_uid);
  end if;
  get diagnostics v_n = row_count;
  perform set_config('josan.intern', '', true);
  return v_n;
end $function$;
