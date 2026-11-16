-- =============================================================================
--  AUDIT2 SERVEUR · SQL-2 (10.11.2026) — « NACHRICHTENINFO » COMPTAIT ENCORE
--  CEUX QUI ONT QUITTÉ LE GROUPE.
--
--  LE TROU : team_gruppe_nachricht_info (20261109112100) lit
--  team_gruppen_mitglieder sans regarder ausgetreten_am (colonne arrivée avec
--  20261108260200, « Gruppe verlassen »). Un membre sorti du groupe — de lui-
--  même ou retiré par un Verwalter — gardait sa ligne (seit ≤ heure du message)
--  et restait donc, pour TOUS les messages envoyés depuis son arrivée, dans la
--  liste « offen » (pas encore lu) : il n'a plus accès au groupe, il ne lira
--  jamais, et l'auteur attend une lecture qui ne peut pas venir. Pour un
--  message envoyé APRÈS son départ, il n'en a même jamais été destinataire.
--
--  LE GESTE : même corps, deux précisions :
--   · « gelesen » : un membre compte s'il était là quand le message est parti
--     (pas sorti avant) ; celui qui a lu puis est sorti reste « gelesen » ;
--   · « offen » : seulement les membres ACTUELS (ausgetreten_am is null).
--  Lecture seule comme avant ; signature, droits et gardes inchangés.
--
--  ROLLBACK : rejouer team_gruppe_nachricht_info de 20261109112100.
--  REJOUABLE : create or replace + revoke/grant.
--  Banc : src/__tests__/audit2-serveur/sql2-nachricht-info-ohne-ausgetretene-pglite.test.js
--         (src/__tests__/komm-12/gruppe-nachricht-info-pglite.test.js reste vert)
-- =============================================================================

create or replace function public.team_gruppe_nachricht_info(p_nachricht text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := public.team_gruppe_ich();
  n   record;
begin
  select g.id, g.gruppe, g.von, g.am, g.zurueckgezogen
    into n
    from public.team_gruppen_nachrichten g
   where g.id = btrim(coalesce(p_nachricht, ''));
  if n.id is null or n.von is distinct from ich or not public.team_gruppe_mitglied(n.gruppe, ich) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if n.zurueckgezogen is not null then raise exception 'Nachricht zurückgezogen' using errcode = '22023'; end if;
  return jsonb_build_object(
    'id', n.id,
    'gelesen', coalesce((
      select jsonb_agg(jsonb_build_object('name', public.team_anzeige_name(p.name, p.email)) order by r.bis desc, p.name)
        from public.team_gruppen_mitglieder m
        join public.profiles p on p.id = m.profil
        join public.team_gruppen_gelesen r on r.gruppe = m.gruppe and r.profil = m.profil and r.bis >= n.am
       where m.gruppe = n.gruppe and m.profil <> ich and m.seit <= n.am
         -- audit2 SQL-2 : sorti AVANT le message = jamais destinataire
         and (m.ausgetreten_am is null or m.ausgetreten_am > n.am)), '[]'::jsonb),
    'offen', coalesce((
      select jsonb_agg(jsonb_build_object('name', public.team_anzeige_name(p.name, p.email)) order by p.name)
        from public.team_gruppen_mitglieder m
        join public.profiles p on p.id = m.profil
       where m.gruppe = n.gruppe and m.profil <> ich and m.seit <= n.am
         -- audit2 SQL-2 : qui a quitté le groupe ne lira plus — il n'est pas « offen »
         and m.ausgetreten_am is null
         and not exists (select 1 from public.team_gruppen_gelesen r
                          where r.gruppe = m.gruppe and r.profil = m.profil and r.bis >= n.am)), '[]'::jsonb));
end $$;

revoke all on function public.team_gruppe_nachricht_info(text) from public, anon;
grant execute on function public.team_gruppe_nachricht_info(text) to authenticated, service_role;
