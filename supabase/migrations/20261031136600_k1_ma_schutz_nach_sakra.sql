-- =============================================================================
-- 20261031136600 · K1-MA-SCHUTZ nach K3-SAKRA-LN-AENDERN (30.10.2026)
-- DIE MA-SITZUNG NACH KONTOART — BEIDE FASSUNGEN IN EINER, UND EIN RICHTIGER RÜCKWEG.
-- =============================================================================
-- Koordinator (Folgeauftrag K1-MA-SCHUTZ, Urteil K1-PRÜFER-F #43 6531081858,
-- „Kollision“ / Hinweis a) : 20261031110600 (K1-MA-SCHUTZ, QCM S1) und
-- 20261031120300 (K3-SAKRA-LN-AENDERN ⓪) schreiben beide app_state_ma_sitzung()
-- neu, mit derselben Absicht (die Kontoart entscheidet, « keine Zeile in
-- role_permissions » bleibt Rückfall), aber mit zwei Formulierungen :
--   110600 : profiles.role = 'mitarbeiter' für auth.uid() ;
--   120300 : aktuelle_rollen() = {mitarbeiter}.
-- 120300 läuft nach 110600 und ersetzt sie ; sein ROLLBACK-Kopf nennt
-- 20261030130300 — das spielte die Lücke zurück (eine Zeile rolle = 'mitarbeiter',
-- z. B. die Saat ln.sakra_aendern, schaltete trg_15 für jeden MA ab).
-- Ob 120300 schon irgendwo eingespielt ist, ist nicht belegbar (Manifest :
-- « ausstehend », die Produktions-Referenz ist vom 26.10.) — daher keine Änderung
-- an 120300, sondern diese Folge-Migration.
--
-- WAS GESETZT WIRD : app_state_ma_sitzung() = MA-Sitzung, wenn EINE der drei
-- Bedingungen gilt — profiles.role = 'mitarbeiter' (110600), aktuelle_rollen() =
-- {mitarbeiter} (120300), keine Rolle des Kontos trägt eine Zeile (EXT-13). Für
-- jedes heutige Konto ist das dieselbe Antwort wie 120300 (rollen_von gibt für
-- role = 'mitarbeiter' genau {mitarbeiter}) ; die Fassung hängt nur nicht mehr an
-- der Reihenfolge der beiden Dateien. Ein Aufruf von aktuelle_rollen (EXT-13 ①),
-- Form und Rechte unverändert. Keine Daten, kein Recht, keine Rolle im Code.
--
-- Bank : src/__tests__/w4/k1-ma-schutz-mitarbeiter-pglite.test.js ⑧ (Text der
-- Fassung, rot ohne diese Datei) und ①–⑥ (Verhalten, mit der Saat von 120300).
-- Rejouable (create or replace).
--
-- RÜCKWEG, in dieser Reihenfolge (jeweils nur die Funktion, revoke wie unten) :
--   136600 zurück → app_state_ma_sitzung aus 20261031120300 (⓪) ;
--   120300 zurück → app_state_ma_sitzung aus 20261031110600 — NICHT aus
--                   20261030130300, wie der Kopf von 120300 sagt (der stammt aus
--                   der Zeit vor 110600) ;
--   110600 zurück → app_state_ma_sitzung aus 20261030130300 (ERST nachdem keine
--                   Zeile rolle = 'mitarbeiter' mehr steht, sonst ist trg_15 aus).
-- =============================================================================

create or replace function public.app_state_ma_sitzung()
returns boolean
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_rollen text[];
begin
  if v_claims = '' then return false; end if;
  if coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return false; end if;
  -- EXT-13 : une fois, pas une par ligne de role_permissions
  v_rollen := public.aktuelle_rollen();
  -- K1-MA-SCHUTZ (S1, 110600) : le type de compte décide ; une ligne rolle = 'mitarbeiter' n'éteint plus la garde
  if exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'mitarbeiter') then return true; end if;
  -- K3-SAKRA-LN-AENDERN (120300) : die KONTOART entscheidet (rollen_von → {mitarbeiter}) ; « keine Zeile » bleibt Rückfall
  return v_rollen = array['mitarbeiter']::text[]
      or not exists (select 1 from public.role_permissions rp
                      where rp.rolle::text = any (v_rollen));
end $function$;
revoke all on function public.app_state_ma_sitzung() from public, anon, authenticated;
