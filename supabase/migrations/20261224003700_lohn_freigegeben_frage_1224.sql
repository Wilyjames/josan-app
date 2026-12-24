-- =============================================================================
-- 20261224003700 · Lecture paie, lot 4 (24.12.2026) — « CE LOHN EST-IL DÉJÀ LIBÉRÉ ? » OUI OU NON. PAS POSÉE (numéro provisoire).
-- Le Kraftstoff-Manager peut retenir une avance sur la paie (« Mit Lohn aufgerechnet »), mais ne lit pas state:lohnfreigabe : le serveur
-- lui rend vide, et la retenue tombait dans une paie déjà libérée.
-- Cherché avant : aucune fonction ne répond pour un mois ET une personne (lohnmonat_geschlossen : le mois seul ; il reste jugé comme hier).
-- RÉPONSE : true = libéré, false = pas libéré, null = on ne le dit pas : à qui ne peut pas faire ce geste aujourd'hui (schreiben.kraftstoff ou
-- schreiben.lohn_abzuege, les deux parts de state:fuelreq qui portent les retenues ; jamais un Mitarbeiter), ou si le magasin est illisible.
-- Ni montant, ni date, ni auteur. Aucun droit, aucune ligne de matrice, aucune donnée ne change ; state:lohnfreigabe reste fermé.
-- Sans cette fonction, l'app fait comme hier. Rejouable. Inverse : supabase/rollback/20261224003700_lohn_freigegeben_frage_1224_inverse.sql
-- Banc : src/modules/kraftstoff/__tests__/lohn-freigegeben-frage-1224-pglite.test.js
-- =============================================================================
create or replace function public.lohn_freigegeben_frage(p_monat text, p_ma_id text)
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v jsonb;
begin
  if auth.uid() is null or public.app_state_ma_sitzung() then return null; end if;
  if not (public.authorize('schreiben.kraftstoff') or public.authorize('schreiben.lohn_abzuege')) then return null; end if;
  if coalesce(p_monat, '') !~ '^[0-9]{4}-(0[1-9]|1[0-2])$' or nullif(btrim(coalesce(p_ma_id, '')), '') is null then return null; end if;
  if public.kv_blob_aus_an('lohnfreigabe') then return null; end if;   -- la ligne ne serait plus à jour : ne rien affirmer
  begin
    select a.value::jsonb into v from public.app_state a where a.key = 'state:lohnfreigabe';
  exception when others then return null;
  end;
  if v is null then return false; end if;
  if jsonb_typeof(v) <> 'object' then return null; end if;
  return coalesce(v -> (p_monat || '|' || btrim(p_ma_id)) ->> 'status' = 'freigegeben', false);
end
$$;
revoke all on function public.lohn_freigegeben_frage(text, text) from public, anon;
grant execute on function public.lohn_freigegeben_frage(text, text) to authenticated, service_role;
comment on function public.lohn_freigegeben_frage(text, text) is
  '20261224003700 : ce Lohn (mois, personne) est-il libéré ? true/false ; null à qui n''a ni schreiben.kraftstoff ni schreiben.lohn_abzuege. Ni montant, ni date, ni auteur.';
