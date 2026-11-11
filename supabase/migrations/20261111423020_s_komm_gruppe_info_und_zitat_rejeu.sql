-- =============================================================================
-- M2.s-komm · S-KOMM-04 et S-KOMM-05 (11.11.2026) — groupes Team.
-- =============================================================================
-- S-KOMM-04 · team_gruppe_nachricht_info (20261110110300:26) : un membre dont le
--  COMPTE a été désactivé (profiles.aktiv = false) restait « offen » pour
--  toujours : il ne peut plus ouvrir l'app, donc plus lire. Il sort de « offen »
--  (comme un membre sorti du groupe, audit2 SQL-2). « gelesen » ne change pas :
--  qui a lu avant sa désactivation a lu.
-- S-KOMM-05 · team_gruppe_zitat_senden (20261109111000:92) : le REJEU d'un envoi
--  déjà enregistré (réseau coupé après l'écriture) levait 22023 « Zitierte
--  Nachricht unbekannt » si le message cité avait été retiré entre-temps. Le
--  message est pourtant posé : un rejeu ne doit pas échouer. Désormais : message
--  déjà là, à moi, dans ce groupe → on rend la main sans rien réécrire (même
--  résultat qu'un rejeu ordinaire).
-- DROITS : inchangés. Aucune table touchée, aucune donnée écrite par la migration.
-- ROLLBACK : rejouer 20261110110300 (info) et le bloc de 20261109111000 (zitat).
-- Banc : src/__tests__/m2-s-komm/s-komm-04-05-gruppe-info-zitat-rejeu-pglite.test.js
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
         -- S-KOMM-04 : un compte désactivé ne lira plus non plus
         and public.team_gruppe_konto(m.profil)
         and not exists (select 1 from public.team_gruppen_gelesen r
                          where r.gruppe = m.gruppe and r.profil = m.profil and r.bis >= n.am)), '[]'::jsonb));
end $$;

create or replace function public.team_gruppe_zitat_senden(p_gruppe uuid, p_id text, p_text text, p_zitat text default null, p_bestaetigung boolean default false)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  ich uuid := public.team_gruppe_ich();
  z   jsonb;
  vor boolean;
begin
  if not public.team_gruppe_mitglied(p_gruppe, ich) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  -- S-KOMM-05 : rejeu d'un envoi déjà posé (le mien, ce groupe) → rien à refaire.
  if exists (select 1 from public.team_gruppen_nachrichten n where n.id = p_id and n.von = ich and n.gruppe = p_gruppe) then
    return;
  end if;
  if nullif(btrim(coalesce(p_zitat, '')), '') is not null then
    select jsonb_build_object('id', c.id, 'name', coalesce((select public.team_anzeige_name(p.name, p.email) from public.profiles p where p.id = c.von), 'Kollege'),
                              'text', public.team_zitat_text(c.text))
      into z
      from public.team_gruppen_nachrichten c
     where c.id = btrim(p_zitat) and c.gruppe = p_gruppe and c.zurueckgezogen is null and c.id <> p_id;
    if z is null or coalesce(z ->> 'text', '') = '' then raise exception 'Zitierte Nachricht unbekannt' using errcode = '22023'; end if;
  end if;
  vor := exists (select 1 from public.team_gruppen_nachrichten n where n.id = p_id);
  perform public.team_gruppe_senden(p_gruppe, p_id, p_text, coalesce(p_bestaetigung, false));
  if z is not null and not vor then
    update public.team_gruppen_nachrichten n set zitat = z where n.id = p_id and n.von = ich and n.gruppe = p_gruppe and n.zitat is null;
  end if;
end $$;
