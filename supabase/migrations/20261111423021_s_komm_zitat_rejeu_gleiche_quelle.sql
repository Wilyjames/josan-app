-- =============================================================================
-- M2.s-komm · S-KOMM-05 bis (11.11.2026) — team_gruppe_zitat_senden : le rejeu
-- rend la main seulement s'il porte la MÊME citation que le message posé.
-- =============================================================================
-- POURQUOI : 20261111423020 rendait la main pour tout renvoi d'un id déjà posé
--  (le mien, ce groupe), même avec une AUTRE cible de citation. Le banc
--  src/__tests__/komm-12/zitat-alle-gruppen-pglite.test.js:90 fixe qu'un renvoi
--  du même id vers une citation inconnue reste refusé (22023). Correction par
--  migration neuve (on ne réécrit pas 423020) : le court-circuit exige
--  zitat->>'id' = p_zitat (ou les deux vides). Le cas de S-KOMM-05 (même
--  citation, cité retiré entre-temps) rend toujours la main.
-- DROITS : inchangés. Aucune table touchée, aucune donnée écrite.
-- ROLLBACK : rejouer le bloc team_gruppe_zitat_senden de 20261111423020.
-- Banc : src/__tests__/m2-s-komm/lot1-gruppen-pglite.test.js (S-KOMM-05) et
--        src/__tests__/komm-12/zitat-alle-gruppen-pglite.test.js
-- =============================================================================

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
  -- 423021 : un VRAI rejeu seulement — mêmes arguments de citation (la même cible, ou aucune des deux) ;
  -- un renvoi du même id avec une AUTRE cible reste jugé comme avant (komm-12/zitat-alle-gruppen : 22023).
  if exists (select 1 from public.team_gruppen_nachrichten n where n.id = p_id and n.von = ich and n.gruppe = p_gruppe
              and coalesce(n.zitat ->> 'id', '') = btrim(coalesce(p_zitat, ''))) then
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
