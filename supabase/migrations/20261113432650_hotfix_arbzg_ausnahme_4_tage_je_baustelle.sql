-- =============================================================================
-- HOTFIX ArbZG GF — RÈGLE DU PROPRIÉTAIRE (13.11.2026 17:11Z, M4 …7geq) :
-- UNE EXCEPTION ArbZG COUVRE AU PLUS 4 JOURS DE SUITE PAR PERSONNE ET PAR
-- BAUSTELLE. Les jours sur une autre Baustelle ne comptent pas.
-- Relecture A.mig …l90o / …sxyt : 432640 (jamais posée) est retirée ; ce
-- fichier porte tout, sur la base 402180 + 432610 (ni l'une ni l'autre réécrite).
--  ① arbzg_ausnahmen.baustelle text (null = ligne d'avant = « sans Baustelle » ;
--    aucun backfill). On stocke btrim(p_baustelle), null si vide.
--    Clé de comparaison : nullif(lower(regexp_replace(btrim(x), '\s+', ' ', 'g')), '')
--    — la même que le client (arbzgSchreiben.js, arbzgBaustelleNorm).
--  ② arbzg_ausnahme_setzen_bs(uuid, date, text, text, text) NEUVE : les contrôles
--    de 402180 mot pour mot (interrupteur 55000, droit 42501, motif, base),
--    verrou par personne, suite de jours DISTINCTS de la même (personne, clé) ;
--    > 4 → 22023 « … höchstens 4 Tage am Stück auf derselben Baustelle. » ;
--    même jour, même Baustelle = pas un jour de plus. Le groupe null est borné aussi.
--  ③ arbzg_ausnahme_setzen(uuid, date, text, text) (402180) : create or replace,
--    corps = la ② avec Baustelle null. arbzg_ausnahme_setzen_ref (432610), qui
--    l'appelle, n'est pas touchée.
--  ④ arbzg_ausnahme_setzen_ref_bs(text, date, text, text, text) NEUVE : comme
--    432610 (droit d'abord, puis la personne), puis la ②.
--  ⑤ arbzg_ausnahmen_tage_bs(date, date) → (ma_ref, datum, baustelle) NEUVE :
--    droit d'abord (42501), 90 jours ; arbzg_ausnahmen_tage (432610) non touchée.
-- Rien n'est retiré, aucune ligne effacée. REVOKE public, anon ; GRANT authenticated.
-- ROLLBACK : drop des 3 fonctions neuves ; rejouer le bloc « arbzg_ausnahme_setzen »
-- de 402180 ; la colonne reste (nullable, inerte).
-- =============================================================================

-- ① la colonne ------------------------------------------------------------------
alter table public.arbzg_ausnahmen add column if not exists baustelle text;

-- ② la porte d'écriture, par (personne, Baustelle) ---------------------------------
create or replace function public.arbzg_ausnahme_setzen_bs(p_mitarbeiter uuid, p_datum date, p_grund text, p_rechtsgrundlage text, p_baustelle text)
returns uuid
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare d text := public.app_state_drole(); i uuid; v_vor int := 0; v_nach int := 0;
  v_bs text := nullif(lower(regexp_replace(btrim(p_baustelle), '\s+', ' ', 'g')), '');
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
  -- Au plus 4 jours DE SUITE par (personne, Baustelle) ; verrou par personne ; jours distincts.
  perform pg_advisory_xact_lock(hashtextextended('arbzg_ausnahme:' || p_mitarbeiter::text, 0));
  if p_datum is not null and not exists (select 1 from public.arbzg_ausnahmen a where a.mitarbeiter_id = p_mitarbeiter and a.datum = p_datum
      and nullif(lower(regexp_replace(btrim(a.baustelle), '\s+', ' ', 'g')), '') is not distinct from v_bs) then
    while v_vor < 5 and exists (select 1 from public.arbzg_ausnahmen a where a.mitarbeiter_id = p_mitarbeiter and a.datum = p_datum - (v_vor + 1)
        and nullif(lower(regexp_replace(btrim(a.baustelle), '\s+', ' ', 'g')), '') is not distinct from v_bs) loop
      v_vor := v_vor + 1;
    end loop;
    while v_nach < 5 and exists (select 1 from public.arbzg_ausnahmen a where a.mitarbeiter_id = p_mitarbeiter and a.datum = p_datum + (v_nach + 1)
        and nullif(lower(regexp_replace(btrim(a.baustelle), '\s+', ' ', 'g')), '') is not distinct from v_bs) loop
      v_nach := v_nach + 1;
    end loop;
    if 1 + v_vor + v_nach > 4 then
      raise exception 'Eine ArbZG-Ausnahme gilt höchstens 4 Tage am Stück auf derselben Baustelle.' using errcode = '22023';
    end if;
  end if;
  insert into public.arbzg_ausnahmen (mitarbeiter_id, datum, grund, rechtsgrundlage, von, von_drole, baustelle)
  values (p_mitarbeiter, p_datum, btrim(p_grund), btrim(p_rechtsgrundlage), auth.uid(), coalesce(d, ''), nullif(btrim(coalesce(p_baustelle, '')), ''))
  returning id into i;
  return i;
end $$;
revoke all on function public.arbzg_ausnahme_setzen_bs(uuid, date, text, text, text) from public, anon;
grant execute on function public.arbzg_ausnahme_setzen_bs(uuid, date, text, text, text) to authenticated;

-- ③ la 4-arg de 402180 passe par la ②, sans Baustelle ---------------------------------
create or replace function public.arbzg_ausnahme_setzen(p_mitarbeiter uuid, p_datum date, p_grund text, p_rechtsgrundlage text)
returns uuid
language plpgsql security definer
set search_path = public, pg_temp
as $$
begin
  return public.arbzg_ausnahme_setzen_bs(p_mitarbeiter, p_datum, p_grund, p_rechtsgrundlage, null);
end $$;
revoke all on function public.arbzg_ausnahme_setzen(uuid, date, text, text) from public, anon;
grant execute on function public.arbzg_ausnahme_setzen(uuid, date, text, text) to authenticated;

-- ④ par la référence du plan, avec la Baustelle --------------------------------------
create or replace function public.arbzg_ausnahme_setzen_ref_bs(p_ma_ref text, p_datum date, p_grund text, p_rechtsgrundlage text, p_baustelle text)
returns uuid
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare r text := btrim(coalesce(p_ma_ref, '')); ids uuid[];
begin
  if not coalesce(public.hat_recht('sonder.arbzg_ausnahme'), false) then
    raise exception 'Eine ArbZG-Ausnahme kann nur die Geschäftsführung setzen (sonder.arbzg_ausnahme).' using errcode = '42501';
  end if;
  if r = '' then
    raise exception 'Eine Ausnahme braucht die Person.' using errcode = '22023';
  end if;
  select array_agg(m.id) into ids from public.mitarbeiter m
   where m.source_key = r and m.deleted_at is null;
  if coalesce(array_length(ids, 1), 0) = 0 then
    select array_agg(m.id) into ids from public.mitarbeiter m
     where m.id::text = r and m.deleted_at is null;
  end if;
  if coalesce(array_length(ids, 1), 0) <> 1 then
    raise exception 'Person für die Ausnahme nicht gefunden.' using errcode = '22023';
  end if;
  return public.arbzg_ausnahme_setzen_bs(ids[1], p_datum, p_grund, p_rechtsgrundlage, p_baustelle);
end $$;
revoke all on function public.arbzg_ausnahme_setzen_ref_bs(text, date, text, text, text) from public, anon;
grant execute on function public.arbzg_ausnahme_setzen_ref_bs(text, date, text, text, text) to authenticated;

-- ⑤ la lecture étroite, avec la Baustelle --------------------------------------------
create or replace function public.arbzg_ausnahmen_tage_bs(p_von date, p_bis date)
returns table (ma_ref text, datum date, baustelle text)
language plpgsql stable security definer
set search_path = public, pg_temp
as $$
begin
  if not (coalesce(public.hat_recht('schreiben.plan'), false)
          or coalesce(public.hat_recht('sonder.arbzg_ausnahme'), false)) then
    raise exception 'Keine Berechtigung.' using errcode = '42501';
  end if;
  if p_von is null or p_bis is null or p_bis < p_von or p_bis - p_von > 90 then
    raise exception 'Zeitraum ungültig (höchstens 90 Tage).' using errcode = '22023';
  end if;
  return query
    select distinct coalesce(nullif(m.source_key, ''), m.id::text), a.datum, a.baustelle
      from public.arbzg_ausnahmen a
      join public.mitarbeiter m on m.id = a.mitarbeiter_id
     where a.datum between p_von and p_bis;
end $$;
revoke all on function public.arbzg_ausnahmen_tage_bs(date, date) from public, anon;
grant execute on function public.arbzg_ausnahmen_tage_bs(date, date) to authenticated;
