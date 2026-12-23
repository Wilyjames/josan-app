-- =============================================================================
-- JOSAN · HANDELN (S2-HANDELN, 23.12.2026) — QUI N'A PAS DE COMPTE SE DIT AVANT LE OUI.
-- « Fordere die fehlenden Ist-Zeiten an » ne nommait les personnes sans compte qu'après l'envoi, dès que le profil n'a pas le droit du plan
-- (push_erreichbarkeit refuse alors) ou que les deux règles différaient (ABNAHME-2 : 8 sur 9).
--   · team_anforderung_ohne_konto(p_an) rend, parmi les destinataires donnés, ceux que team_anforderung_stellen rendrait dans « ohne_konto » :
--     la même garde (team_dispo_konto), la même résolution (profiles.mitarbeiter_id ou uuid, team_ma_konto). Aucun droit de plus : l'envoi le dit déjà.
--   · Lecture seule : rien n'est écrit, aucune cloche. 200 destinataires au plus, comme l'envoi.
-- Sans cette migration, l'app garde la lecture d'hier, puis dit « nicht gelesen ».
-- Inverse : supabase/rollback/20261223306000_josan_ohne_konto_1223_inverse.sql
-- =============================================================================
create or replace function public.team_anforderung_ohne_konto(p_an text[])
returns text[]
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_ohne text[] := '{}';
  v_eintrag text;
  v_da boolean;
begin
  if not public.team_dispo_konto(auth.uid()) then raise exception 'Keine Berechtigung' using errcode = '42501'; end if;
  if cardinality(coalesce(p_an, '{}')) > 200 then raise exception 'Zu viele Empfänger' using errcode = '22023'; end if;
  foreach v_eintrag in array coalesce(p_an, '{}') loop
    v_eintrag := btrim(coalesce(v_eintrag, ''));
    continue when v_eintrag = '';
    v_da := false;
    if v_eintrag like 'ma:%' then
      v_da := exists (select 1 from public.profiles p where p.mitarbeiter_id = substr(v_eintrag, 4) and public.team_ma_konto(p.id));
    elsif v_eintrag ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
      v_da := public.team_ma_konto(v_eintrag::uuid);
    end if;
    if not coalesce(v_da, false) then v_ohne := v_ohne || v_eintrag; end if;
  end loop;
  return v_ohne;
end
$$;
revoke all on function public.team_anforderung_ohne_konto(text[]) from public, anon;
grant execute on function public.team_anforderung_ohne_konto(text[]) to authenticated, service_role;
comment on function public.team_anforderung_ohne_konto(text[]) is
  'JOSAN Handeln (23.12.2026) : welche dieser Empfänger kein Konto haben, mit derselben Regel wie team_anforderung_stellen. Nur lesen.';
