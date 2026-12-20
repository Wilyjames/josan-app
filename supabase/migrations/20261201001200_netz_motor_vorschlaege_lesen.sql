-- =============================================================================
-- 20261201001200 · NETZ — LE MOTEUR CÔTÉ SERVEUR. PARTIE 3/3 : la liste des propositions suit les fermetures.
-- BROUILLON M9 — POSÉ PAR M3 SEULEMENT, après son GO. Prérequis : 20261201001000, 20261201001100.
--
--  ① netz_motor_vorschlag_zu(id) — interne : clé netz:motor_1201 AN et un geste RÉEL exécuté (zustand ausgefuehrt,
--     jamais simulé) a fermé (schliessen) ou démarré (starten) cette proposition. Clé AUS = false, sans rien lire d'autre.
--  ② tagesbericht_netz_vorschlaege_lesen() — create or replace, MÊME signature, MÊMES droits ; corps de 20261128900300
--     à UNE ligne près (+ « and not public.netz_motor_vorschlag_zu(v.id) »). Clé AUS = la liste d'hier à l'octet.
--     La ligne de tagesbericht_netz_vorschlaege n'est jamais modifiée ni effacée (stand reste « offen » : la trace de la
--     fermeture est dans netz_motor_aktionen — qui = motor, quand, pourquoi).
-- Inverse : supabase/rollback/20261201001200_netz_motor_vorschlaege_lesen_inverse.sql (rend le corps de 900300 à
-- l'octet ; JAMAIS JOUÉ D'OFFICE ; refuse 55000 tant que netz:motor_1201 est AN).
-- Banc : src/lib/zwilling/__tests__/netz-motor-1201-pglite.test.js (diff des corps).
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create or replace function public.netz_motor_vorschlag_zu(p_id uuid)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.netz_motor_an() then return false; end if;
  return exists (select 1 from public.netz_motor_aktionen a
                  where a.vorschlag_id = p_id and a.aktion in ('schliessen', 'starten') and a.zustand = 'ausgefuehrt' and not a.simuliert);
end;
$$;
revoke all on function public.netz_motor_vorschlag_zu(uuid) from public, anon, authenticated;
grant execute on function public.netz_motor_vorschlag_zu(uuid) to service_role;

-- ② ---------------------------------------------------------------------------
create or replace function public.tagesbericht_netz_vorschlaege_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_konto text := public.tagesbericht_ablauf_konto();
begin
  if not public.tagesbericht_netz_an() then
    raise exception 'Das Netz ist ausgeschaltet' using errcode = '42501';
  end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', v.id, 'tun', v.tun, 'ablauf_id', v.ablauf_id, 'nr', v.nr,
                     'anlass', v.anlass, 'quelle', v.quelle, 'draht_id', v.draht_id, 'stufe', v.stufe, 'erstellt_am', v.erstellt_am)
                     order by v.erstellt_am desc, v.id)
                     from public.tagesbericht_netz_vorschlaege v where v.stand = 'offen'
                      and not public.netz_motor_vorschlag_zu(v.id)), '[]'::jsonb);   -- M9 (01.12) : une proposition fermée ou démarrée par le moteur (clé netz:motor_1201) n'est plus rendue (hier : toutes les ouvertes)
end;
$$;
revoke all on function public.tagesbericht_netz_vorschlaege_lesen() from public, anon;
grant execute on function public.tagesbericht_netz_vorschlaege_lesen() to authenticated, service_role;
