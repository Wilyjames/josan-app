-- =============================================================================
-- LOT L (sécurité, 11.11.2026) · 15 — P082-1 : un rôle « une colonne »
-- (Materialwirtschaft, Kraftstoff, Fuhrpark) n'écrit plus les heures des
-- Mitarbeiter. DERRIÈRE INTERRUPTEUR (AUS par défaut).
--
-- app_state_schreibmatrix_ergaenzung (S1, 20261103180000:150-155) ouvre
-- state:ist, state:wa, state:conf, state:conf2, state:durchfuehrung et
-- state:anwesen à « plan.write ». Or plan.write est donné à
-- materialwirtschaft, kraftstoff, fuhrpark et ln_manager seulement pour passer
-- la RLS du planning colonne par colonne (20260718990000_seed_config:32-45).
-- Mesuré (parcours 082, banc l14) : depuis une session Materialwirtschaft, un
-- PATCH REST vide ou change les Ist-Zeiten et les Wochenbestätigungen de tous
-- — elles alimentent la paie. Ces profils n'ont aucun écran d'heures.
--
-- Correction : app_state_dispo_schreib_urteil reprise MOT POUR MOT de sa
-- dernière définition (20261103180000 ; pg_get_functiondef de la base
-- reconstruite), mêmes attributs, grants inchangés ; pour ces six clés,
-- plan.write ne compte plus quand authorize('plan.anlegen') est faux (même
-- règle que AUD-BACK-G6-002, 20261104120000, pour plan_woche_schreiben). Les
-- autres droits de la ligne (schreiben.*, sonder.*) jouent comme avant.
-- INTERRUPTEUR read_from.stunden_ohne_plan_write = 'ein' (absent = AUS = avant,
-- mot pour mot). C'est un droit d'écriture RETIRÉ : décision du propriétaire.
-- Pertes mesurées à EIN (droits de production, tous les profils Dispo, bancs
-- l14 ④ et l14b) : les six clés pour materialwirtschaft, kraftstoff, fuhrpark —
-- personne d'autre. Runbook : docs/schalter/lot-l-sicherheit.md.
-- RELECTURE (M1.lot-l2, 11.11.2026) — décision n°18 portée ICI AUSSI : sur
-- state:wa, plan.write continue de compter pour qui porte schreiben.ln (le
-- LN-Manager ; pas materialwirtschaft, kraftstoff, fuhrpark). Avant, cette
-- condition ne vivait que dans 20261111111960 : 1950 posée seule, ou rejouée
-- après 1960, retirait state:wa au LN-Manager à EIN (banc l14b, rouge avant).
-- Les deux fichiers posent maintenant la même fonction, octet pour octet.
-- NON TOUCHÉ : la lecture de state:ln / state:wa par les profils Dispo.
-- Idempotente. Aucune donnée touchée.
-- =============================================================================
create or replace function public.app_state_dispo_schreib_urteil(p_key text)
 RETURNS boolean
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $fn$
declare
  v_drole text;
  v_gk    text;
  v_recht text;
begin
  -- le levier de la matrice (scharf) désarme aussi ce juge ; schreiben_scharf est le sien.
  if not coalesce((select s.scharf and s.schreiben_scharf from public.app_state_matrix_schalter s limit 1), false) then return null; end if;
  -- hors session Dispo : muet (comme app_state_matrix_urteil).
  v_drole := public.app_state_drole();
  if v_drole is null or not exists (select 1 from public.app_state_dispo_profil d where d.drole = v_drole) then return null; end if;
  v_gk := public.app_state_grundschluessel(p_key);
  select e.recht into v_recht from public.app_state_schreibmatrix_ergaenzung e
   where e.muster = v_gk
      or (right(e.muster, 1) = '*' and left(v_gk, length(e.muster) - 1) = left(e.muster, length(e.muster) - 1))
   order by (e.muster = v_gk) desc, length(e.muster) desc
   limit 1;
  if v_recht is null then return false; end if;
  -- LOT L (11.11.2026, P082-1) : sur les clés d'heures, plan.write ne compte que pour qui planifie (plan.anlegen).
  if v_gk in ('state:ist', 'state:wa', 'state:conf', 'state:conf2', 'state:durchfuehrung', 'state:anwesen')
     and coalesce((select c.value ->> 'stunden_ohne_plan_write' from public.app_config c where c.key = 'read_from'), '') = 'ein'
     and not public.authorize('plan.anlegen')
     and not (v_gk = 'state:wa' and public.authorize('schreiben.ln')) then   -- décision n°18 : le LN-Manager garde state:wa
    v_recht := array_to_string(array(select btrim(t.p) from unnest(string_to_array(v_recht, '|')) t(p)
                                      where btrim(t.p) not in ('', 'plan.write')), '|');
    if v_recht = '' then return false; end if;
  end if;
  return public.app_state_lese_recht(v_recht) and public.app_state_lesbar(p_key);
end;
$fn$;
