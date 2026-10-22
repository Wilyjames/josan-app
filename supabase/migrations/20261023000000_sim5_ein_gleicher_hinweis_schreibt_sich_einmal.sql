-- ============================================================
--  ABW-NOTIF-FZ-TUEV-DOPPELT-01 — UN RAPPEL IDENTIQUE NE S ECRIT QU UNE FOIS.
--
--  Famille A19 (bloc notifications). Perimetre d O4 etendu par ecrit au §0 bis
--  le 22.10 a 22 h 02 (d21ac68f5) : supabase/migrations/ ECRITES JAMAIS
--  APPLIQUEES, supabase/functions/ CODE ECRIT JAMAIS DEPLOYE.
--  AUCUN DROIT N EST TOUCHE : pas un grant, pas un revoke, pas une policy, pas
--  un role. La fonction garde sa signature, sa volatilite, son
--  `security definer` et son `search_path` ; son corps est DERIVE de sa source.
--
--  SA SOURCE, NOMMEE : la DERNIERE definition de notification_upsert avant
--  celle-ci est dans 20260925090000_push_kette_zustellung.sql (l.172 — c est
--  celle qui porte `p_vor_start` ; une plus ancienne existe dans
--  20260724100000_p9a_notifications_ziel_quelle.sql, et ce n est PAS celle-la).
--  Derive de la source, pas recopie : seules la regle de longueur et la branche
--  `p_quelle_id is null` changent.
--
--  LE SIGNALEMENT, ET SON STATUT. Relaye par la coordination (staging,
--  21 h 20 UTC) : les rappels `fz_tuev` s ecriraient QUATRE fois a la meme
--  seconde, 16 lignes pour 4 couples destinataire x texte, et « un navigateur
--  ouvert = un rappel identique de plus ».
--  ⚠ JE N AI PAS ACCES AU STAGING, ET JE NE REPRODUIS PAS LE FACTEUR QUATRE.
--  Je le dis plutot que de le maquiller : les TROIS chemins d ecriture de la
--  maison dedupliquent correctement un avis qui porte son identifiant
--  (glocke_senden `on conflict (empfaenger_id, quelle_id)`, notification_upsert
--  de meme, et le magasin par `filter(x => x.id !== n.id)`). Le chiffre est
--  donc RELAYE, non verifiable a la source par moi.
--
--  MAIS DEUX MECANISMES PRODUISENT EXACTEMENT CE SYMPTOME, ET CEUX-LA SONT
--  DANS LE DEPOT, LUS ET MESURES :
--
--   ① UN AVIS SANS IDENTIFIANT SE DEDOUBLAIT A CHAQUE EMISSION. La branche
--      `if p_quelle_id is null` de `notification_upsert` inserait SANS AUCUN
--      `on conflict`. Et du cote du magasin, `glocke_senden` invente
--      `'nx-' || gen_random_uuid()` quand l id manque (l.169) : une clef
--      FRAICHE a chaque fois, donc une ligne de plus a chaque fois. Deux
--      navigateurs, deux lignes ; dix passes, dix lignes — « un navigateur
--      ouvert = un rappel identique de plus », mot pour mot.
--
--   ② DEUX TRONCATURES POUR UNE SEULE CLEF. `glocke_senden` coupe `quelle_id`
--      a 160 (20261010110000, l.168), la fonction edge `notify` a 120
--      (notify/index.ts, l.188). Un avis dont l id depasse 120 recoit deux
--      clefs differentes selon le chemin, et le `on conflict` ne peut plus
--      apparier : la MEME cloche s ecrit deux fois. L id d un rappel TUEV vaut
--      aujourd hui ~82 caracteres (`fz-tuev:<uuid>:<date>:<etage>:<an>`), donc
--      le defaut ne mord pas encore sur CE rappel — rien ne borne pourtant la
--      longueur de l id d un vehicule, et aucun garde ne tient les deux
--      limites egales. Le banc les epingle.
--
--  CE QUE CE FICHIER FAIT : une seule regle de longueur cote serveur (160,
--  celle de glocke_senden), et une IDEMPOTENCE SUR LE SENS pour la branche
--  sans identifiant — meme destinataire, meme type, meme titre, meme texte,
--  meme cible. Le vehicule et l echeance vivent dans le titre et le texte de
--  ces rappels, donc cette clef les couvre, comme la coordination l a demande.
--
--  ET ELLE EST ETROITE A DESSEIN : seul un avis NON LU et NON RETIRE absorbe le
--  doublon. Un rappel deja lu, ou retire, doit pouvoir REVENIR — sinon
--  l idempotence deviendrait un baillon, et un fait nouveau se perdrait en
--  croyant etre un doublon.
--
--  CE QUE CE FICHIER NE FAIT PAS : il ne touche pas `glocke_senden`. Son
--  `'nx-' || gen_random_uuid()` reste, parce qu un avis SANS id n a par
--  definition pas de clef stable et que le magasin, lui, n a pas de place pour
--  une clef de sens. Le chemin du magasin est nomme au fix comme
--  BLANC-O4-NOTIF-01.
--
--  Banc : src/__tests__/sim5-abw-notif-fz-tuev-doppelt-pglite.test.js
-- ============================================================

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
