-- =============================================================================
--  AUDIT2 SERVEUR · SQL-1 (10.11.2026) — G9 AVALAIT UN FAIT NOUVEAU.
--
--  CE QUE G9 (20261109110300) VOULAIT : « le même FAIT n'est pas sonné deux
--  fois » — une relance rejouée, deux scans qui se croisent.
--
--  CE QUE SA GARDE FAISAIT EN PLUS : elle ne comparait que le type et l'objet
--  (ref_tabelle + ref_id), jamais le CONTENU. Tant que le premier avis n'était
--  pas lu, tout avis suivant du même type sur le même objet était avalé — même
--  s'il disait autre chose :
--   · un LN refusé une DEUXIÈME fois avec un autre motif (ln_pruefen,
--     'ln_abgelehnt', le motif est dans le texte) : ni cloche ni push, et la
--     cloche restante porte encore l'ANCIEN motif — le Mitarbeiter corrige la
--     mauvaise chose ;
--   · « Ein Nachweis läuft in 7 Tagen ab » après « in 30 Tagen » non lu
--     (dokumente_ablauf_pruefen → benachrichtige_rolle) : l'Einsatzleitung
--     garde « 30 Tagen » à l'écran ;
--   · tankbeleg_korrektur / tankbeleg_differenz avec un autre montant.
--
--  LE GESTE : benachrichtige_profil, même corps que G9, la garde compare AUSSI
--  le titre et le texte. Le même fait rejoué (même titre, même texte) reste
--  bloqué, exactement comme avant ; un contenu différent est un fait nouveau et
--  sonne (c'est la règle de glocke_senden côté app : « un avis IDENTIQUE non lu
--  l'absorbe »). L'ancien avis n'est ni modifié ni retiré.
--
--  NON TOUCHÉ : signature, droits (service_role seul), adresse_1410, les
--  appelants, les données. Aucun droit retiré, aucune ligne supprimée.
--
--  ROLLBACK : rejouer benachrichtige_profil de 20261109110300.
--  REJOUABLE : create or replace + revoke/grant.
--  Banc : src/__tests__/audit2-serveur/sql1-g9-fait-nouveau-sonne-pglite.test.js
--         (et src/__tests__/audit-g4b-20261104/g9-server-avis-ohne-dublette-pglite.test.js reste vert)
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
  -- AUDIT2 SQL-1 (10.11.2026) : « le même fait » = même type, même objet ET même
  -- contenu (titre, texte). Un autre motif, un autre montant, une autre échéance
  -- est un fait nouveau : il sonne.
  if p_ref_id is not null then
    select x.id into v_schon
      from public.notifications x
     where x.empfaenger_id = p_empfaenger
       and x.typ = p_typ
       and x.ref_tabelle is not distinct from p_ref_tabelle
       and x.ref_id = p_ref_id
       and x.titel is not distinct from p_titel
       and x.text is not distinct from p_text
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
  'Point d''insertion unique des avis du serveur (adresse_1410). G9 (09.11.2026) + audit2 SQL-1 (10.11.2026) : un avis IDENTIQUE (même type, même objet, même titre, même texte), non lu et non retiré, n''est pas reposé — son id est rendu ; un contenu différent est un fait nouveau.';
