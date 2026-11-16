-- =============================================================================
--  AUDIT2 RESTES · R9 / TEAM N1 (10.11.2026) — CRÉER UN GROUPE DEUX FOIS.
--
--  LE TROU : team_gruppe_anlegen (20261108203200) n'a pas de clé de demande.
--  Le groupe est créé, la réponse se perd (réseau mobile), l'écran reste sur
--  son formulaire, la personne retape « Anlegen » : DEUX groupes du même nom,
--  avec les mêmes membres, et rien ne dit lequel est le bon.
--
--  LE GESTE — une fonction NEUVE à côté, l'ancienne reste INTACTE :
--   · team_gruppe_anlegen(text, text, uuid[]) n'est pas touchée : les clients
--     déjà installés (PWA en cache) continuent de l'appeler comme avant ;
--   · team_gruppe_anlegen_einmal(p_name, p_typ, p_mitglieder, p_anfrage uuid) :
--     la MÊME clé du MÊME créateur rend le groupe déjà créé au lieu d'en créer
--     un second. Pour créer, elle DÉLÈGUE à l'ancienne : mêmes gardes (compte
--     actif, droit schreiben.chat_gruppen, nom, type, membres), même résultat.
--     Sans clé (null), elle est exactement l'ancienne.
--   · la clé se garde sur le groupe (team_gruppen.anfrage) ; un index unique
--     (erstellt_von, anfrage) interdit le doublon même sous deux appels
--     simultanés (verrou consultatif par créateur + clé, pour la durée de la
--     transaction).
--  La clé d'un AUTRE créateur ne rend jamais son groupe : la recherche est
--  bornée à erstellt_von = auth.uid().
--
--  DROITS : comme team_gruppe_anlegen — security definer, search_path vide,
--  jamais anon ni public ; authenticated et service_role. La table reste sans
--  policy, tout révoqué (20261108203200) : la colonne neuve n'est lisible par
--  aucun client.
--
--  ROLLBACK : drop function public.team_gruppe_anlegen_einmal(text, text, uuid[], uuid) ;
--             drop index public.team_gruppen_anfrage_einmal ;
--             alter table public.team_gruppen drop column anfrage.
--  REJOUABLE : add column if not exists / create unique index if not exists /
--              create or replace + revoke/grant.
--  Banc : src/__tests__/audit2-serveur/sql3-gruppe-anlegen-einmal-pglite.test.js
-- =============================================================================

alter table public.team_gruppen add column if not exists anfrage uuid;

create unique index if not exists team_gruppen_anfrage_einmal
  on public.team_gruppen (erstellt_von, anfrage) where anfrage is not null;

create or replace function public.team_gruppe_anlegen_einmal(p_name text, p_typ text, p_mitglieder uuid[] default '{}', p_anfrage uuid default null)
returns uuid
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.team_gruppe_ich();
  g   uuid;
begin
  if not public.hat_recht_fuer(ich, 'schreiben.chat_gruppen') then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if p_anfrage is null then
    return public.team_gruppe_anlegen(p_name, p_typ, p_mitglieder);
  end if;
  -- Deux envois de la même demande ne se croisent pas : le second attend le premier.
  perform pg_advisory_xact_lock(hashtext('team_gruppe_anlegen:' || ich::text), hashtext(p_anfrage::text));
  select t.id into g from public.team_gruppen t where t.erstellt_von = ich and t.anfrage = p_anfrage;
  if g is not null then
    return g;
  end if;
  g := public.team_gruppe_anlegen(p_name, p_typ, p_mitglieder);
  update public.team_gruppen set anfrage = p_anfrage where id = g;
  return g;
end;
$$;
revoke execute on function public.team_gruppe_anlegen_einmal(text, text, uuid[], uuid) from public, anon;
grant execute on function public.team_gruppe_anlegen_einmal(text, text, uuid[], uuid) to authenticated, service_role;
