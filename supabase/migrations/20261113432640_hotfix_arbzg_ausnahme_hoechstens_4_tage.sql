-- =============================================================================
-- HOTFIX ArbZG GF — RÈGLE DU PROPRIÉTAIRE (13.11.2026 16:59Z, M4 …bq5m) :
-- UNE EXCEPTION ArbZG COUVRE AU PLUS 4 JOURS DE SUITE PAR PERSONNE.
-- Sur demande d'A.mig (…bep7) la règle est dans arbzg_ausnahme_setzen (402180),
-- le chemin de TOUTES les exceptions (REST direct et arbzg_ausnahme_setzen_ref
-- de 432610, qui l'appelle et n'est pas touchée). 402180 et 432610 ne sont
-- pas réécrites : create or replace, même signature, le corps de 402180 MOT
-- POUR MOT dans le même ordre (interrupteur 55000, droit 42501, motif 22023,
-- base 22023), puis le bloc neuf JUSTE AVANT l'insert :
--   verrou transactionnel par personne, puis la suite de jours DISTINCTS
--   d'exception qui contiendrait p_datum (1 + jours voisins avant + après) ;
--   > 4 → 22023 « Eine ArbZG-Ausnahme gilt höchstens 4 Tage am Stück. ».
--   Un jour déjà couvert n'est pas un jour de plus (insert comme avant).
-- Rien n'est retiré, aucune ligne effacée ; ACL à l'identique de 402180.
-- ROLLBACK : rejouer le bloc « arbzg_ausnahme_setzen » de 20261112402180.
-- =============================================================================
create or replace function public.arbzg_ausnahme_setzen(p_mitarbeiter uuid, p_datum date, p_grund text, p_rechtsgrundlage text)
returns uuid
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare d text := public.app_state_drole(); i uuid; v_vor int := 0; v_nach int := 0;
begin
  if not public.arbzg_streng_an() then
    raise exception 'ArbZG-Sperre ist aus: keine Ausnahme nötig.' using errcode = '55000';
  end if;
  if not coalesce(public.hat_recht('sonder.arbzg_ausnahme'), false) then
    raise exception 'Eine ArbZG-Ausnahme kann nur die Geschäftsführung setzen (sonder.arbzg_ausnahme).' using errcode = '42501';
  end if;
  if btrim(coalesce(p_grund, '')) = '' then
    raise exception 'Eine Ausnahme braucht ihre schriftliche Begründung.' using errcode = '22023';
  end if;
  if btrim(coalesce(p_rechtsgrundlage, '')) = '' then
    raise exception 'Eine Ausnahme braucht die Angabe ihrer Rechtsgrundlage.' using errcode = '22023';
  end if;
  -- 432640 : règle du propriétaire (13.11 16:59Z) — au plus 4 jours DE SUITE par personne.
  -- Verrou par personne (deux appels simultanés ne comptent pas chacun 4) ; jours DISTINCTS ;
  -- un jour déjà couvert n'est pas un jour de plus (l'insert d'une 2e ligne reste tel qu'avant).
  perform pg_advisory_xact_lock(hashtextextended('arbzg_ausnahme:' || p_mitarbeiter::text, 0));
  if p_datum is not null and not exists (select 1 from public.arbzg_ausnahmen a where a.mitarbeiter_id = p_mitarbeiter and a.datum = p_datum) then
    while v_vor < 5 and exists (select 1 from public.arbzg_ausnahmen a where a.mitarbeiter_id = p_mitarbeiter and a.datum = p_datum - (v_vor + 1)) loop
      v_vor := v_vor + 1;
    end loop;
    while v_nach < 5 and exists (select 1 from public.arbzg_ausnahmen a where a.mitarbeiter_id = p_mitarbeiter and a.datum = p_datum + (v_nach + 1)) loop
      v_nach := v_nach + 1;
    end loop;
    if 1 + v_vor + v_nach > 4 then
      raise exception 'Eine ArbZG-Ausnahme gilt höchstens 4 Tage am Stück.' using errcode = '22023';
    end if;
  end if;
  insert into public.arbzg_ausnahmen (mitarbeiter_id, datum, grund, rechtsgrundlage, von, von_drole)
  values (p_mitarbeiter, p_datum, btrim(p_grund), btrim(p_rechtsgrundlage), auth.uid(), coalesce(d, ''))
  returning id into i;
  return i;
end $$;
revoke all on function public.arbzg_ausnahme_setzen(uuid, date, text, text) from public, anon;
grant execute on function public.arbzg_ausnahme_setzen(uuid, date, text, text) to authenticated;
