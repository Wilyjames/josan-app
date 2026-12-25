-- =============================================================================
-- 20261224020400_nur_vorschlag_haelt_1225 · FONCTIONS-1 (25.12.2026) · après 20261224019800 et 019900, même clé planung:nur_einsatzleitung_1225
-- ORDRE DU CHEF (25.12., 13:18 et 13:30) : la planification et le salaire sont toujours une proposition, jamais automatiques.
-- CONSTAT : la limite 3 joue quand un ordre NAÎT. Un ordre annoncé avant (« einspruch_frist », niveau 4) devenait encore « faellig » à la fin de son délai et partait seul ;
--   l'écrivain du serveur (zwilling_ersatz_reif) lit lui aussi « faellig, niveau 4 ».
-- ICI : tout ordre de planification ou de paie qui voudrait attendre un délai ou partir au niveau 4 redevient une question (« wartet_ja », niveau 3), quel que soit le chemin ;
--   ceux qui sont déjà annoncés sont changés maintenant. Un ordre de niveau 3 auquel une personne a dit Ja n'est pas touché. Clé éteinte : rien.
-- INVERSE : supabase/rollback/20261224020400_nur_vorschlag_haelt_1225_inverse.sql · BANC : src/__tests__/alle-tueren-1225/nur-vorschlag-haelt-pglite.test.js
-- =============================================================================
create or replace function public.zwilling_nur_vorschlag_halten()
returns trigger language plpgsql security definer set search_path = '' as $f$
begin
  if new.stufe >= 4 and new.status in ('einspruch_frist', 'faellig') and public.zwilling_planung_an() and public.zwilling_nur_vorschlag(new.ablauf, null, null) then
    new.stufe := 3; new.status := 'wartet_ja'; new.einspruch_bis := null;
  end if;
  return new;
end;
$f$;
revoke all on function public.zwilling_nur_vorschlag_halten() from public, anon, authenticated;
drop trigger if exists zwilling_nur_vorschlag_halten on public.zwilling_auftraege;
create trigger zwilling_nur_vorschlag_halten before insert or update of status, stufe on public.zwilling_auftraege
  for each row execute function public.zwilling_nur_vorschlag_halten();

update public.zwilling_auftraege set status = status where stufe >= 4 and status in ('einspruch_frist', 'faellig');
