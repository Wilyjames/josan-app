-- =============================================================================
-- T37b (12.11.2026) — EXTENSION DE LA PORTE ArbZG (20261112402110, JAMAIS
-- réécrite). Les remarques 1 à 4 de la relecture A.mig (RELECTURE-T37-T44.md),
-- avant tout EIN. Tout reste derrière read_from["planung:arbzg_streng"] = "an" :
-- AUS (absent ou toute autre valeur) = l'app d'aujourd'hui, à l'identique.
--
--  ① ÉCRITURES SERVEUR EXEMPTÉES. Le déclencheur différé n'est plus mis en file
--    pour une ligne écrite par le serveur lui-même :
--      - service_role (request.jwt.claims ->> 'role') ;
--      - josan.intern = 'on' (les miroirs KV du plan : plan_woche_schreiben_kern,
--        uebernahme_plan_woche… posent la marque pendant qu'ils écrivent) ;
--      - une ligne écrite DANS un déclencheur (pg_trigger_depth() > 0 : un miroir
--        d'une autre table).
--    Le jugement se fait dans la clause WHEN du constraint trigger : PostgreSQL
--    l'évalue AU MOMENT DE L'ÉCRITURE DE LA LIGNE, pas au COMMIT (où josan.intern
--    est déjà remis à ''). Une écriture d'utilisateur (REST, authenticated) reste
--    jugée sur l'état final de la transaction, comme en 402110.
--  ② L'EXCEPTION EST UN DROIT : sonder.arbzg_ausnahme (catalogue, standard
--    ['chefin'] = la liste de 402110, semé une seule fois à geschaeftsfuehrung).
--    arbzg_ausnahme_setzen juge hat_recht('sonder.arbzg_ausnahme'), plus le drole
--    écrit en dur. Aucun droit retiré.
--  ③ LA TRACE N'EST PLUS LISIBLE PAR TOUT DISPO : SELECT sur arbzg_ausnahmen
--    seulement avec sonder.arbzg_ausnahme (ou sonder.vollzugriff, le droit
--    d'administration). arbzg_ausnahme_setzen refuse (55000) quand l'interrupteur
--    est AUS.
--  ④ COÛT EN AUS : la clause WHEN ne met plus rien en file ; elle lit la même
--    ligne d'app_config qu'aujourd'hui (une par ligne écrite), rien de plus, et
--    seulement après les deux tests sans lecture (josan.intern, claims).
--
-- Rejouable : create or replace, drop trigger if exists, on conflict, semis du
-- droit au PREMIER passage seulement (comme 20261108210000). Sans 402110 jouée,
-- déclencheurs et policy ne sont pas posés (rien à étendre).
-- ROLLBACK : rejouer les blocs « déclencheurs », « arbzg_ausnahme_setzen » et
-- la policy de 20261112402110 ; le droit reste au catalogue (inerte).
-- =============================================================================

-- ② le droit -----------------------------------------------------------------
do $do$
declare
  v_erster boolean := true;
begin
  if to_regclass('public.rechte_katalog') is not null then
    v_erster := not exists (select 1 from public.rechte_katalog where recht = 'sonder.arbzg_ausnahme');
    insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar) values
      ('sonder.arbzg_ausnahme', 'sonder', 'Planung', 'ArbZG-Ausnahme setzen',
       'Setzt für eine Person und einen Tag eine Ausnahme von der ArbZG-Sperre (über 10 Stunden oder unter 11 Stunden Ruhe), mit schriftlicher Begründung und Rechtsgrundlage; sieht die gesetzten Ausnahmen. Prüft der Server.',
       array['chefin']::text[], array['master']::text[])
    on conflict (recht) do nothing;
  end if;
  if v_erster then
    insert into public.role_permissions (rolle, permission) values
      ('geschaeftsfuehrung', 'sonder.arbzg_ausnahme')
    on conflict do nothing;
  end if;
end
$do$;

-- ① + ④ la mise en file -------------------------------------------------------
create or replace function public.arbzg_tor_faellig()
returns boolean
language plpgsql stable security definer
set search_path = public, pg_temp
as $$
declare c text := coalesce(current_setting('request.jwt.claims', true), '');
begin
  if coalesce(current_setting('josan.intern', true), '') = 'on' then return false; end if;   -- miroir KV du plan
  if pg_trigger_depth() > 0 then return false; end if;                                       -- écrit par un déclencheur
  if c <> '' then
    begin
      if coalesce(c::jsonb ->> 'role', '') = 'service_role' then return false; end if;
    exception when others then null;   -- claims illisibles : jugé comme un utilisateur
    end;
  end if;
  return public.arbzg_streng_an();   -- la seule lecture, la même qu'en 402110
end $$;
revoke all on function public.arbzg_tor_faellig() from public, anon;
grant execute on function public.arbzg_tor_faellig() to authenticated, service_role;

-- Sans 402110 (base qui ne l'a pas encore jouée) : rien à reposer, la fonction reste inerte.
do $do$
begin
  if to_regprocedure('public.arbzg_zuweisung_tor()') is null or to_regprocedure('public.arbzg_schicht_tor()') is null then return; end if;
  execute $t$ drop trigger if exists arbzg_zuweisung_tor on public.zuweisungen $t$;
  execute $t$ create constraint trigger arbzg_zuweisung_tor
    after insert or update of schicht_id, mitarbeiter_id on public.zuweisungen
    deferrable initially deferred
    for each row
    when (public.arbzg_tor_faellig())
    execute function public.arbzg_zuweisung_tor() $t$;
  execute $t$ drop trigger if exists arbzg_schicht_tor on public.schichten $t$;
  execute $t$ create constraint trigger arbzg_schicht_tor
    after update of datum, von, bis, status on public.schichten
    deferrable initially deferred
    for each row
    when ((old.datum is distinct from new.datum or old.von is distinct from new.von
           or old.bis is distinct from new.bis or old.status is distinct from new.status)
          and public.arbzg_tor_faellig())
    execute function public.arbzg_schicht_tor() $t$;
end
$do$;

-- ② + ③ la seule porte d'écriture de la trace ----------------------------------
create or replace function public.arbzg_ausnahme_setzen(p_mitarbeiter uuid, p_datum date, p_grund text, p_rechtsgrundlage text)
returns uuid
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare d text := public.app_state_drole(); i uuid;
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
  insert into public.arbzg_ausnahmen (mitarbeiter_id, datum, grund, rechtsgrundlage, von, von_drole)
  values (p_mitarbeiter, p_datum, btrim(p_grund), btrim(p_rechtsgrundlage), auth.uid(), coalesce(d, ''))
  returning id into i;
  return i;
end $$;
revoke all on function public.arbzg_ausnahme_setzen(uuid, date, text, text) from public, anon;
grant execute on function public.arbzg_ausnahme_setzen(uuid, date, text, text) to authenticated;

-- ③ la lecture -----------------------------------------------------------------
do $do$
begin
  if to_regclass('public.arbzg_ausnahmen') is null then return; end if;
  execute $t$ drop policy if exists arbzg_ausnahmen_lesen on public.arbzg_ausnahmen $t$;
  execute $t$ create policy arbzg_ausnahmen_lesen on public.arbzg_ausnahmen for select to authenticated
    using (public.hat_recht('sonder.arbzg_ausnahme') or public.hat_recht('sonder.vollzugriff')) $t$;
end
$do$;
