-- ============================================================
--  10.11.2026 · KOMM-12 · lot ⑤b — « VU PAR » DANS LES GROUPES DE TEAM (Wilfrid : « on doit pouvoir voir qui a vu le message
--  dans le groupe » — « ça doit être comme ça… premium », capture de la messagerie). Numéro réservé par A (20261109112100).
--  LECTURE SEULE, ADDITIF : une fonction neuve, rien d'autre.
--   team_gruppe_nachricht_info(p_nachricht) → { id, gelesen: [ { name } ], offen: [ { name } ] } pour UN message d'un groupe Team.
--   · Seul l'AUTEUR du message, membre actif du groupe, le demande (comme la messagerie : l'info d'un message à moi) ;
--     tout autre (non-membre, membre qui n'est pas l'auteur, message inconnu) → 42501, la même réponse : on ne sonde pas
--     l'existence d'un message. Un message retiré → 22023.
--   · « gelesen » = les membres dont le repère « lu jusqu'à » (team_gruppen_gelesen.bis) atteint l'heure du message ;
--     « offen » = les autres membres. On ne compte que les membres déjà là quand le message est parti (seit <= am),
--     l'auteur exclu. Le repère ne garde que le DERNIER passage de chacun : aucune heure de lecture par message n'est rendue.
--   · Les noms passent par team_anzeige_name (jamais une adresse).
--  Aucune table neuve, aucun droit sur une table, aucune ligne touchée. authenticated et service_role, jamais anon.
-- ============================================================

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
       where m.gruppe = n.gruppe and m.profil <> ich and m.seit <= n.am), '[]'::jsonb),
    'offen', coalesce((
      select jsonb_agg(jsonb_build_object('name', public.team_anzeige_name(p.name, p.email)) order by p.name)
        from public.team_gruppen_mitglieder m
        join public.profiles p on p.id = m.profil
       where m.gruppe = n.gruppe and m.profil <> ich and m.seit <= n.am
         and not exists (select 1 from public.team_gruppen_gelesen r
                          where r.gruppe = m.gruppe and r.profil = m.profil and r.bis >= n.am)), '[]'::jsonb));
end $$;
revoke all on function public.team_gruppe_nachricht_info(text) from public, anon;
grant execute on function public.team_gruppe_nachricht_info(text) to authenticated, service_role;
