-- =============================================================================
-- n°1064b · DÉCISION DU PROPRIÉTAIRE (24.11.2026, relayée par M8) : LA MÊME GARDE ANTI-RÉSURRECTION POUR
--  notification_upsert. ÉCRITE ET JOUÉE AU PGLITE SEULEMENT ; JAMAIS POSÉE ICI (la pose est à M8).
-- =============================================================================
-- CONSTAT (fiche docs/schalter/glocke-keine-auferstehung-1064.md, « Limits ») :
--  notification_upsert (chemin de la fonction edge `notify`, et de notification_upsert_geplant /
--  notification_upsert_gruppe qui l'appellent) fait un upsert par (empfaenger_id, quelle_id). Son
--  `do update ... where` a les deux mêmes branches que glocke_senden avant 20261123190000 :
--    ① le contenu a changé (typ, prioritaet, titel, text, ziel) ;
--    ② `or n.zurueckgezogen_am is not null` : une ligne RETIRÉE revit même quand rien n'a changé.
--  n°1064 n'a gardé que glocke_senden ; une réémission périmée par `notify` rallume encore une cloche retirée.
--
-- CE QUE CE FICHIER POSE : create or replace de notification_upsert(uuid, text, notification_prioritaet, text,
--  text, jsonb, text, uuid, boolean). Corps = la DERNIÈRE définition des migrations (20261113432830_a2m), À
--  L'OCTET, sauf la branche ② :
--    sous la clé « an », une ligne retirée ne revit plus par une réémission IDENTIQUE (rien n'est écrit ; la
--    fonction rend l'id de la ligne, comme pour toute réémission à l'identique) ;
--    elle revit encore quand le CONTENU change (branche ①, qui remet zurueckgezogen_am = null comme avant).
--  Rien d'autre : signature, volatilité, security definer, search_path = '', droits (service_role seul),
--  coupe 160, branche sans quelle_id (verrou N1, idempotence de sens), remise à zéro N2, push : identiques.
--  Corps lu en base le 24.11.2026 (lecture seule, staging ET production) : pg_get_functiondef identique au
--  rejeu des migrations, md5(prosrc) = 2f7b7005664285e9e9996d99b9191a1e des deux côtés.
--
-- INTERRUPTEUR : la MÊME clé que n°1064, app_config.read_from["glocke:keine_auferstehung_1064"] = "an" (la seule
--  valeur qui allume), lue dans la requête comme dans glocke_senden. AUS (absente, "", "aus", "ein", "AN") = la
--  branche ② d'aujourd'hui, à l'identique.
--  PAS DE CLÉ NEUVE, et c'est voulu : c'est la même règle (« une cloche retirée ne revit pas à l'identique »)
--  sur les deux portes qui écrivent la même table par la même clé (empfaenger_id, quelle_id). Deux clés
--  permettraient l'état incohérent où la cloche reste retirée par glocke_senden mais revit par `notify`.
--  ⚠ CONSÉQUENCE : la clé est déjà « an » en production (et en staging, lu le 24.11). LA POSE DE CE FICHIER
--  ALLUME DONC LA GARDE SUR notification_upsert À L'INSTANT (pas de geste séparé). Pour poser sans allumer,
--  ou pour revenir : la clé à « aus » par UPDATE (jamais retirée) — elle éteint alors AUSSI la garde de
--  glocke_senden (n°1064). C'est le prix d'une seule règle, décidé ainsi.
--
-- CORPS D'AVANT, à comparer au corps réellement en base AVANT la pose :
--    select md5(prosrc) from pg_proc where oid = to_regprocedure('public.notification_upsert(uuid, text, public.notification_prioritaet, text, text, jsonb, text, uuid, boolean)');
--  attendu 2f7b7005664285e9e9996d99b9191a1e (20261113432830). Autre valeur : NE PAS poser, relire.
--  Corps d'après : 6f5664b9380d487c1a9dcd4ce21f779e.
-- Rejouable : create or replace ; aucun DELETE, aucune donnée touchée, aucune table.
-- Banc : src/__tests__/m8-1064/notification-upsert-garde-auferstehung-pglite.test.js
-- Fiche : docs/schalter/glocke-keine-auferstehung-upsert-1124.md
-- ROLLBACK : la clé à « aus » par UPDATE suffit (jamais retirée). Corps complet : rejouer notification_upsert
--  de supabase/migrations/20261113432830_a2m_notification_upsert.sql (même signature, mêmes droits).
-- =============================================================================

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
  -- ABW-NOTIF-FZ-TUEV-DOPPELT-01 — DEUX TRONCATURES POUR UNE SEULE CLEF.
  -- `glocke_senden` coupe `quelle_id` a 160 (20261010110000, l.168) et la
  -- fonction edge `notify` a 120 (notify/index.ts, l.188). Un avis dont l id
  -- depasse 120 recoit donc DEUX clefs differentes selon le chemin, et le
  -- `on conflict (empfaenger_id, quelle_id)` ne peut plus apparier : la ligne
  -- SE DEDOUBLE. On coupe ici a la MEME longueur que glocke_senden, pour que
  -- le serveur ait une seule regle ; le cote `notify` est corrige dans son
  -- propre fichier (CODE ECRIT, JAMAIS DEPLOYE).
  p_quelle_id := nullif(left(btrim(coalesce(p_quelle_id, '')), 160), '');

  if p_quelle_id is null then
    -- ABW-NOTIF-FZ-TUEV-DOPPELT-01 — UN AVIS SANS IDENTIFIANT SE DEDOUBLAIT A
    -- CHAQUE EMISSION. Cette branche inserait SANS AUCUN `on conflict` : deux
    -- navigateurs ouverts, deux lignes ; dix passes, dix lignes. C est
    -- exactement « un navigateur ouvert = un rappel identique de plus ».
    --
    -- L IDEMPOTENCE PORTE SUR LE SENS, pas sur une chaine que le client
    -- compose : meme destinataire, meme type, meme titre, meme texte, meme
    -- cible. C est ce que la coordination a demande (« idempotence par (an,
    -- typ, vehicule, echeance) ») — le vehicule et l echeance VIVENT dans le
    -- titre et le texte de ces rappels, et cette clef les couvre donc.
    --
    -- ⚠ ET ELLE EST ETROITE A DESSEIN : seul un avis NON LU et NON RETIRE
    -- absorbe le doublon. Un rappel que la personne a deja lu, ou qui a ete
    -- retire, doit pouvoir REVENIR — sinon l idempotence deviendrait un
    -- baillon, et un fait nouveau se perdrait en croyant etre un doublon.
    -- FAUTE-A2-sql-16 (N1, 13.11) : deux appels simultanés (deux onglets qui appellent
    -- `notify` à 50 ms d'écart) lisaient tous deux « rien » puis inséraient tous deux.
    -- Un verrou consultatif sur le SENS de l'avis sérialise le « chercher puis écrire ».
    perform pg_advisory_xact_lock(hashtext('notification_upsert'),
      hashtext(concat_ws(chr(31), p_empfaenger::text, p_typ, p_titel, coalesce(p_text, ''), coalesce(p_ziel::text, ''))));
    select x.id into v_id from public.notifications x
     where x.empfaenger_id = p_empfaenger
       and x.typ = p_typ
       and x.titel = p_titel
       and x.text is not distinct from p_text
       and x.ziel is not distinct from p_ziel
       and x.quelle_id is null
       and x.gelesen_am is null
       and x.zurueckgezogen_am is null
     order by x.created_at desc
     limit 1;
    if v_id is not null then
      -- rien ne s ecrit : l avis garde son age, comme pour une reemission
      -- a l identique de la branche ci-dessous.
      return v_id;
    end if;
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
    -- FAUTE-A2-sql-17 (N2, 13.11) : un avis CHANGÉ repart aussi non refusé, comme
    -- glocke_senden (20261107170000 l.484), uk_fristen_glocken et uk_bedarf_fuehren.
    abgelehnt_am = null,
    ablehnung_grund = null,
    push_gesendet_am = v_gesendet,
    push_ergebnis = v_ergebnis,
    push_versuche = 0,
    push_naechster_versuch = null,
    push_beansprucht_bis = null,
    push_rest = null
  where (n.typ, n.prioritaet, n.titel, n.text, n.ziel)
        is distinct from (excluded.typ, excluded.prioritaet, excluded.titel, excluded.text, excluded.ziel)
     or (n.zurueckgezogen_am is not null   -- 20261124030000 n°1064b : sous la clé, plus de résurrection à l'identique
         and not coalesce((select c.value ->> 'glocke:keine_auferstehung_1064' = 'an'
                             from public.app_config c where c.key = 'read_from'), false))
  returning n.id into v_id;
  if v_id is null then
    -- reemission a l identique : rien n est ecrit, l avis garde son age
    select x.id into v_id from public.notifications x
     where x.empfaenger_id = p_empfaenger and x.quelle_id = p_quelle_id;
  end if;
  return v_id;
end $$;

-- droits : déjà ceux-ci (20260925090000 l.232-233) ; redits pour un rejeu sur une base qui les aurait perdus.
revoke execute on function public.notification_upsert(uuid, text, public.notification_prioritaet, text, text, jsonb, text, uuid, boolean) from public, anon, authenticated;
grant execute on function public.notification_upsert(uuid, text, public.notification_prioritaet, text, text, jsonb, text, uuid, boolean) to service_role;
