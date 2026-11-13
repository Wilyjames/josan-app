-- =============================================================================
-- M2.a2-sql (13.11.2026) — MINEURES FAUTE-A2-sql-16 (N1) et -17 (N2), audit
-- docs/AUDIT-1113/sql.md : notification_upsert.
--
-- SOURCE, NOMMÉE : la dernière définition est 20261023000000_sim5_ein_gleicher_
-- hinweis_schreibt_sich_einmal.sql (aucune réécriture depuis). Corps DÉRIVÉ de
-- celle-ci, deux changements seulement :
--  N1 branche sans quelle_id : « chercher un avis identique non lu, sinon insérer »
--     se faisait sans verrou : deux appels simultanés inséraient tous deux (le cas
--     même que la migration source cite : « deux navigateurs ouverts, deux lignes »).
--     → pg_advisory_xact_lock sur (destinataire, type, titre, texte, cible).
--  N2 branche avec quelle_id : un avis au contenu CHANGÉ repartait non lu, non
--     accusé, non retiré, mais restait « abgelehnt ». → abgelehnt_am et
--     ablehnung_grund remis à null, comme glocke_senden.
-- Signature, volatilité, security definer, search_path : inchangés. AUCUN droit
-- touché (create or replace garde les grants).
--
-- Rejouable : create or replace.
-- ROLLBACK : rejouer notification_upsert de 20261023000000.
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
     or n.zurueckgezogen_am is not null
  returning n.id into v_id;
  if v_id is null then
    -- reemission a l identique : rien n est ecrit, l avis garde son age
    select x.id into v_id from public.notifications x
     where x.empfaenger_id = p_empfaenger and x.quelle_id = p_quelle_id;
  end if;
  return v_id;
end $$;
