-- =============================================================================
-- LOT L (sécurité, 11.11.2026) · 16 — P082-1, suite (décision n°18 du 11.11) :
-- à EIN, le LN-Manager GARDE l'écriture de state:wa. Rien ne lui est retiré.
--
-- 20261111111950 retirait plan.write, sur les six clés d'heures, à qui ne porte
-- pas plan.anlegen ; le LN-Manager y perdait state:wa (son seul droit sur cette
-- ligne est plan.write). Décision : state:wa lui reste. Ici, sur state:wa,
-- plan.write continue de compter pour qui porte schreiben.ln (droits de
-- production : administrator, geschaeftsfuehrung, einsatzleiter, ln_manager —
-- pas materialwirtschaft, kraftstoff, fuhrpark).
-- app_state_dispo_schreib_urteil reprise MOT POUR MOT de sa dernière définition
-- (20261111111950), une condition ajoutée ; attributs et grants inchangés.
-- RELECTURE (M1.lot-l2, 11.11.2026) : 20261111111950 porte désormais LA MÊME
-- fonction, octet pour octet (banc l14b) — posée seule, ou rejouée après
-- celle-ci, elle retirait state:wa au LN-Manager. Cette migration reste : elle
-- réaffirme la décision n°18 et se rejoue sans effet. ORDRE DE POSE : 1950 puis
-- 1960, dans la même pose ; tout autre ordre donne le même état.
-- Même INTERRUPTEUR read_from.stunden_ohne_plan_write (absent = AUS = avant).
-- Pertes à EIN après cette migration (banc l14 ④) : les six clés pour
-- materialwirtschaft, kraftstoff, fuhrpark — personne d'autre.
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
