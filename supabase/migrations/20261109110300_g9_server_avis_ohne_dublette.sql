-- =============================================================================
--  G9 · LA CLOCHE : APP ET SERVEUR, AVEC BLOCAGE DES DOUBLONS.
--
--  DÉCISION DE WILFRID (09.11.2026, audit Business, relayée par A, kzwp) :
--  « App ET serveur, avec blocage des doublons » (K4, question 5, réponse c).
--
--  CE QUI EST DÉJÀ VRAI (non touché) :
--   · les cloches de Schicht (schicht_zuweisung, schicht_geaendert,
--     zuweisung_status, schicht_storniert) viennent de l'APP seule depuis
--     QCM E2 (20261031123601) et E6 (20261105040400) — une cloche par fait.
--     Ce fichier NE les rallume PAS : ce serait recréer le doublon même que la
--     décision veut bloquer (décision de B, règle de Wilfrid 00:41Z) ;
--   · le SERVEUR garde ce qui est à lui : les relances (erinnerungen_verarbeiten,
--     bestaetigung_erinnerung_setzen), l'escalade, les avis de Tankbeleg,
--     de dokument_ablauf, de LN… ;
--   · glocke_senden (côté app) bloque déjà ses doublons : quelle_id unique par
--     destinataire, et sans clé, un avis identique non lu l'absorbe.
--
--  LE TROU : le point d'insertion unique des avis du SERVEUR,
--  benachrichtige_profil (20261014170000), posait une ligne NEUVE à chaque
--  appel, avec une quelle_id tirée au hasard. Un même fait passé deux fois
--  (relance rejouée, deux scans qui se croisent, déclencheur refait) donnait
--  deux cloches et deux pushes.
--
--  LE GESTE : benachrichtige_profil, même corps, plus UNE garde avant
--  l'insertion : s'il existe déjà, pour ce destinataire, un avis du MÊME type
--  sur le MÊME objet (ref_tabelle + ref_id), NON LU et NON RETIRÉ — qu'il vienne
--  du serveur ou de l'app — on rend son id et on n'écrit rien. Étroite à
--  dessein, comme celle de glocke_senden : un avis lu ou retiré peut revenir
--  (une relance du lendemain, une seconde escalade) ; sans objet (ref_id nul),
--  la garde se tait.
--  Aucune donnée touchée, aucun droit, aucun déclencheur.
--
--  ROLLBACK : rejouer benachrichtige_profil de 20261014170000 (§②).
-- =============================================================================

create or replace function public.benachrichtige_profil(
  p_empfaenger  uuid,
  p_typ         text,
  p_prioritaet  public.notification_prioritaet,
  p_titel       text,
  p_text        text default null,
  p_ref_tabelle text default null,
  p_ref_id      uuid default null
) returns uuid
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_id    uuid := gen_random_uuid();
  v_an    text;
  v_schon uuid;
begin
  -- G9 (Wilfrid 09.11.2026) : le même fait n'est pas sonné deux fois.
  if p_ref_id is not null then
    select x.id into v_schon
      from public.notifications x
     where x.empfaenger_id = p_empfaenger
       and x.typ = p_typ
       and x.ref_tabelle is not distinct from p_ref_tabelle
       and x.ref_id = p_ref_id
       and x.gelesen_am is null
       and x.zurueckgezogen_am is null
     order by x.created_at desc
     limit 1;
    if v_schon is not null then
      return v_schon;
    end if;
  end if;
  -- adresse_1410 : l'adresse que le lecteur de la cloche (passtZuWho) attend.
  select case
           when p.role = 'mitarbeiter' and coalesce(p.mitarbeiter_id, '') <> '' then 'ma:' || p.mitarbeiter_id
           when p.role = 'disposition' and coalesce(p.drole, '') <> '' then 'dispo:' || p.drole
           else 'konto:' || p.id::text
         end
    into v_an
    from public.profiles p
   where p.id = p_empfaenger;
  if v_an is null then
    v_an := 'konto:' || p_empfaenger::text;
  end if;
  insert into public.notifications (id, empfaenger_id, an, quelle_id, typ, prioritaet, titel, text, ref_tabelle, ref_id)
  values (v_id, p_empfaenger, v_an, v_id::text, p_typ, p_prioritaet, p_titel, p_text, p_ref_tabelle, p_ref_id);
  return v_id;
end $$;
revoke execute on function public.benachrichtige_profil(uuid, text, public.notification_prioritaet, text, text, text, uuid) from public, anon, authenticated;
grant execute on function public.benachrichtige_profil(uuid, text, public.notification_prioritaet, text, text, text, uuid) to service_role;
comment on function public.benachrichtige_profil(uuid, text, public.notification_prioritaet, text, text, text, uuid) is
  'Point d''insertion unique des avis du serveur (adresse_1410). G9 (09.11.2026) : un avis du même type sur le même objet, non lu et non retiré, n''est pas reposé — son id est rendu.';
