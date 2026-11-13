-- ============================================================
--  M2 · ZÉRO PLANSPERRE — LES CHEMINS RESTÉS OUVERTS (12.11.2026).
--  Suite de 20261111429900 (plan_woche_schreiben refuse l'AJOUT d'un homme
--  gesperrt). Même interrupteur : app_config.read_from["plan.sperre_serveur"]
--  = 'ein' (public.plan_sperre_serveur_ein()). AUS : mot pour mot aujourd'hui
--  (les greffes et le trigger neuf ne font rien, aucune donnée réécrite).
--
--  Mesure (banc src/__tests__/zero-plansperre-1111/plansperre-reste-pglite.test.js,
--  toutes migrations, droits de prod, interrupteur AUS et EIN) : sous EIN, la
--  RPC refuse, mais un rôle plan.anlegen (administrator, geschaeftsfuehrung,
--  teamleiter, einsatzleiter) planifie ENCORE un homme gesperrt par
--   (a) REST direct : insert / update de public.schicht_zeilen (personne
--       nommée par id OU par nom seul), insert / update de public.zuweisungen
--       (la notification et l'équipe du chat suivent) ;
--   (b) REST direct : une semaine plan:week:<tag> ABSENTE des tables, écrite
--       au KV seul (client en mode « kv » par localStorage, ou appel direct) :
--       la copie KV est ce que lisent les écrans des Mitarbeiter
--       (schicht_sicht_fuer_ma) ; une semaine PRÉSENTE dans les tables est déjà
--       remplacée par les tables (plan_week_kopie_wache, 20261103170000).
--  Les rôles plan.write sans plan.anlegen (kraftstoff, fuhrpark,
--  materialwirtschaft, ln_manager) sont déjà refusés (audit_g6 / RLS).
--
--  EIN :
--   ① schicht_zeilen (GREFFE de audit_g6_plan_tabellen_wache, la garde des
--      écritures DIRECTES — josan.intern absent, current_user authenticated) :
--      chaque personne de la ligne (gemeldet ET abgerechnet ; id, sinon
--      plan_zeile_ma_aufloesen(kv_id, nom)) AJOUTÉE est jugée
--      (plan_sperre_zeile_pruefen → plan_sperre_tabelle_pruefen). La garde
--      est posée sur d'autres tables du plan : la greffe ne vaut que pour
--      tg_table_name = 'schicht_zeilen'.
--      zuweisungen n'est pas alimentée par le noyau (commentaire de la table,
--      AUD-BACK-G6-006) ; une insertion directe y déclenche pourtant la
--      notification, la demande de LN et l'équipe du chat : chemin réel.
--   ② zuweisungen (TRIGGER NEUF trg_01_plan_sperre, BEFORE INSERT OR UPDATE,
--      fonction plan_sperre_zuweisung_wache, SECURITY INVOKER) : même règle.
--      Trigger neuf plutôt que greffe : les gardes existantes de la table
--      (zuweisung_basis, pruefe_spalten_rechte) sont SECURITY DEFINER et ne
--      voient pas le rôle de l'appelant (current_user = propriétaire) ; elles
--      jugent aussi le backfill service_role.
--   ③ plan:week:<tag> (GREFFE de plan_week_kopie_pruefen) : une semaine
--      ABSENTE des tables écrite au KV par un rôle plan.write est jugée comme
--      une écriture neuve par plan_sperre_pruefen (429900) : refus 42501.
--  Règle (la même que 429900) : AJOUT seulement (personne absente de la ligne
--  d'avant / de la Schicht avec la même fonction et la même Zweitfunktion),
--  jour de la Schicht ≥ aujourd'hui (Berlin), fonction fermée
--  (plan_sperre_ma_gesperrt). Refus : 42501, message
--  « nicht_planbar: Mitarbeiter nicht planbar (Plansperre: …) », sans nom.
--  Ne sont jugés que les écrivains qui planifient (plan.anlegen / plan.write)
--  ou la personne elle-même : un autre rôle reçoit le refus de la RLS comme
--  aujourd'hui (pas d'oracle sur la Sperre d'autrui).
--
--  EXEMPTÉS (service_role, rattrapages qui RECOPIENT une donnée déjà écrite) :
--  uebernahme_plan_woche / uebernahme_planung_schichten (copie KV → tables),
--  backfill_zuweisungen_ersetzen (copie KV → zuweisungen, fonction edge
--  backfill), audit_g6_planzeilen_ma_nachziehen (pose l'id d'une personne
--  déjà NOMMÉE dans la ligne). Fiche : docs/schalter/plan-sperre-serveur.md.
--
--  Greffes : pg_get_functiondef + replace du motif exact ; exception si le
--  motif n'y est pas exactement une fois ; saut si la marque
--  /* 20261111429950 */ est posée ; notice si la fonction manque. Rejouable.
--  ROLLBACK : AUS (retirer la clé). Code : drop trigger trg_01_plan_sperre on
--  public.zuweisungen ; rejouer les définitions d'avant des deux fonctions
--  greffées ; dropper les 4 fonctions neuves.
-- ============================================================

-- La personne d'une colonne de schicht_zeilen (g = gemeldet, a = abgerechnet),
-- lue dans la ligne en jsonb : l'id, sinon la résolution du KV (kv_id, nom).
create or replace function public.plan_sperre_zeile_person(p_zeile jsonb, p_spalte text)
returns uuid
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select case when p_zeile is null then null else coalesce(
    nullif(p_zeile ->> (p_spalte || '_mitarbeiter_id'), '')::uuid,
    case when nullif(btrim(coalesce(p_zeile ->> (p_spalte || '_name'), '')), '') is not null
           or nullif(btrim(coalesce(p_zeile ->> (p_spalte || '_kv_id'), '')), '') is not null
         then public.plan_zeile_ma_aufloesen(p_zeile ->> (p_spalte || '_kv_id'), p_zeile ->> (p_spalte || '_name')) end) end
$$;
revoke all on function public.plan_sperre_zeile_person(jsonb, text) from public, anon, authenticated;
grant execute on function public.plan_sperre_zeile_person(jsonb, text) to service_role;

-- Le jugement d'UNE personne écrite directement dans une table du plan.
-- Ne rend rien ; lève 42501 nicht_planbar si l'écriture AJOUTE une personne
-- gesperrt pour la fonction de la ligne, un jour ≥ aujourd'hui.
create or replace function public.plan_sperre_tabelle_pruefen(
  p_tabelle text, p_id uuid, p_schicht uuid, p_ma uuid, p_funktion text, p_zweit text,
  p_alt_schicht uuid, p_alt_mas uuid[], p_alt_funktion text, p_alt_zweit text)
returns void
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_datum date;
  v_fc    text := coalesce(public.funktions_code(p_funktion), '');
  v_zc    text := coalesce(public.funktions_code(p_zweit), '');
begin
  if p_ma is null or not public.plan_sperre_serveur_ein() then
    return;
  end if;
  -- seuls ceux qui planifient, ou la personne elle-même : les autres, la RLS
  if not (public.authorize('plan.anlegen') or public.authorize('plan.write')
          or p_ma is not distinct from public.eigene_mitarbeiter_id()) then
    return;
  end if;
  -- affectation inchangée (même Schicht, personne déjà là, même fonction)
  if p_alt_schicht is not distinct from p_schicht and p_ma = any (coalesce(p_alt_mas, '{}'))
     and coalesce(public.funktions_code(p_alt_funktion), '') = v_fc
     and coalesce(public.funktions_code(p_alt_zweit), '') = v_zc then
    return;
  end if;
  select s.datum into v_datum from public.schichten s where s.id = p_schicht;
  if v_datum is null or v_datum < (now() at time zone 'Europe/Berlin')::date then
    return;
  end if;
  -- déjà sur cette Schicht avec la même fonction (une autre ligne)
  if p_tabelle = 'schicht_zeilen' and exists (
       select 1 from public.schicht_zeilen z
        where z.schicht_id = p_schicht and z.id is distinct from p_id
          and p_ma in (z.gemeldet_mitarbeiter_id, z.abgerechnet_mitarbeiter_id)
          and coalesce(public.funktions_code(z.funktion), '') = v_fc
          and coalesce(public.funktions_code(z.zweitfunktion), '') = v_zc) then
    return;
  end if;
  if p_tabelle = 'zuweisungen' and exists (
       select 1 from public.zuweisungen z
        where z.schicht_id = p_schicht and z.id is distinct from p_id and z.mitarbeiter_id = p_ma
          and coalesce(public.funktions_code(z.funktion), '') = v_fc) then
    return;
  end if;
  if public.plan_sperre_ma_gesperrt(p_ma, p_funktion, p_zweit) then
    raise exception 'nicht_planbar: Mitarbeiter nicht planbar (Plansperre: Nachweis fehlt oder abgelaufen)%.',
      coalesce(' — nicht planbar als ' || nullif(btrim(coalesce(p_funktion, '')), ''), '')
      using errcode = '42501', hint = 'plan.sperre_serveur';
  end if;
end
$$;
revoke all on function public.plan_sperre_tabelle_pruefen(text, uuid, uuid, uuid, text, text, uuid, uuid[], text, text) from public, anon;
grant execute on function public.plan_sperre_tabelle_pruefen(text, uuid, uuid, uuid, text, text, uuid, uuid[], text, text) to authenticated, service_role;

-- Une ligne de schicht_zeilen écrite directement (p_alt : la ligne d'avant
-- pour un update) : chaque personne (gemeldet, abgerechnet) AJOUTÉE est jugée.
create or replace function public.plan_sperre_zeile_pruefen(p_neu jsonb, p_alt jsonb)
returns void
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_alt uuid[] := array[public.plan_sperre_zeile_person(p_alt, 'gemeldet'), public.plan_sperre_zeile_person(p_alt, 'abgerechnet')];
  v_sp  text;
begin
  if p_neu is null or not public.plan_sperre_serveur_ein() then
    return;
  end if;
  foreach v_sp in array array['gemeldet', 'abgerechnet'] loop
    perform public.plan_sperre_tabelle_pruefen('schicht_zeilen', nullif(p_neu ->> 'id', '')::uuid,
      nullif(p_neu ->> 'schicht_id', '')::uuid, public.plan_sperre_zeile_person(p_neu, v_sp),
      p_neu ->> 'funktion', p_neu ->> 'zweitfunktion',
      nullif(p_alt ->> 'schicht_id', '')::uuid, v_alt, p_alt ->> 'funktion', p_alt ->> 'zweitfunktion');
  end loop;
end
$$;
revoke all on function public.plan_sperre_zeile_pruefen(jsonb, jsonb) from public, anon;
grant execute on function public.plan_sperre_zeile_pruefen(jsonb, jsonb) to authenticated, service_role;

-- ① GREFFE de la garde des écritures directes de schicht_zeilen
do $greffe$
declare
  v_oid oid := to_regprocedure('public.audit_g6_plan_tabellen_wache()');
  v_def text;
  v_n   int;
  v_alt constant text := $m$  perform public.audit_g6_plan_schreiber_urteil(tg_table_name, tg_op, v_spalten,
    v_zeile ->> 'namens_schluessel', nullif(v_zeile ->> 'mitarbeiter_id', '')::uuid);
$m$;
  v_neu constant text := $m$  perform public.audit_g6_plan_schreiber_urteil(tg_table_name, tg_op, v_spalten,
    v_zeile ->> 'namens_schluessel', nullif(v_zeile ->> 'mitarbeiter_id', '')::uuid);
  /* 20261111429950 plan.sperre_serveur : l'AJOUT direct d'une personne gesperrt est refusé */
  if tg_table_name = 'schicht_zeilen' and tg_op in ('INSERT', 'UPDATE') and public.plan_sperre_serveur_ein() then
    perform public.plan_sperre_zeile_pruefen(v_zeile, case when tg_op = 'UPDATE' then to_jsonb(old) end);
  end if;
$m$;
begin
  if v_oid is null then
    raise notice '20261111429950 : public.audit_g6_plan_tabellen_wache absente, rien à greffer';
    return;
  end if;
  v_def := pg_get_functiondef(v_oid);
  if position('/* 20261111429950' in v_def) > 0 then
    raise notice '20261111429950 : greffe de audit_g6_plan_tabellen_wache déjà posée';
    return;
  end if;
  v_n := (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt);
  if v_n <> 1 then
    raise exception '20261111429950 : motif de audit_g6_plan_tabellen_wache trouvé % fois (attendu 1)', v_n;
  end if;
  execute replace(v_def, v_alt, v_neu);
end
$greffe$;

-- ② TRIGGER NEUF sur zuweisungen (écritures directes seulement)
create or replace function public.plan_sperre_zuweisung_wache()
returns trigger
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
begin
  if coalesce(current_setting('josan.intern', true), '') = 'on'
     or current_user not in ('authenticated', 'anon')
     or not public.plan_sperre_serveur_ein() then
    return new;
  end if;
  perform public.plan_sperre_tabelle_pruefen('zuweisungen', new.id, new.schicht_id, new.mitarbeiter_id, new.funktion, null,
    case when tg_op = 'UPDATE' then old.schicht_id end,
    case when tg_op = 'UPDATE' then array[old.mitarbeiter_id] end,
    case when tg_op = 'UPDATE' then old.funktion end, null);
  return new;
end
$$;
revoke all on function public.plan_sperre_zuweisung_wache() from public, anon;

drop trigger if exists trg_01_plan_sperre on public.zuweisungen;
create trigger trg_01_plan_sperre before insert or update on public.zuweisungen
  for each row execute function public.plan_sperre_zuweisung_wache();

-- ③ GREFFE de la copie KV : une semaine absente des tables
do $greffe$
declare
  v_oid oid := to_regprocedure('public.plan_week_kopie_pruefen(text,text,bigint)');
  v_def text;
  v_n   int;
  v_alt constant text := E'  if not found or v_w.kopf is null then return null; end if;';
  v_neu constant text := $m$  /* 20261111429950 plan.sperre_serveur : une semaine absente des tables, écrite au KV seul, n'ajoute pas un gesperrt */
  if v_w.id is null and public.plan_sperre_serveur_ein() then
    declare
      v_sj jsonb;
      v_sm date;
      v_sb jsonb;
      v_sp jsonb;
    begin
      begin v_sj := p_wert::jsonb; exception when others then v_sj := null; end;
      if v_sj is not null and jsonb_typeof(v_sj) = 'object' then
        v_sm := public.plan_montag(v_sj ->> 'monday');
        v_sb := public.als_array(v_sj -> 'blocks');
        if v_sm is not null and jsonb_array_length(v_sb) > 0 then
          v_sp := public.plan_sperre_pruefen(v_tag, v_sm, null, v_sb,
                    array(select g from generate_series(0, jsonb_array_length(v_sb) - 1) g));
          if v_sp is not null then
            raise exception 'nicht_planbar: %', v_sp ->> 'meldung' using errcode = '42501', hint = 'plan.sperre_serveur';
          end if;
        end if;
      end if;
    end;
  end if;
  if not found or v_w.kopf is null then return null; end if;$m$;
begin
  if v_oid is null then
    raise notice '20261111429950 : public.plan_week_kopie_pruefen absente, rien à greffer';
    return;
  end if;
  v_def := pg_get_functiondef(v_oid);
  if position('/* 20261111429950' in v_def) > 0 then
    raise notice '20261111429950 : greffe de plan_week_kopie_pruefen déjà posée';
    return;
  end if;
  v_n := (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt);
  if v_n <> 1 then
    raise exception '20261111429950 : motif de plan_week_kopie_pruefen trouvé % fois (attendu 1)', v_n;
  end if;
  execute replace(v_def, v_alt, v_neu);
end
$greffe$;

comment on function public.plan_sperre_tabelle_pruefen(text, uuid, uuid, uuid, text, text, uuid, uuid[], text, text) is
  '20261111429950 : sous read_from["plan.sperre_serveur"] = ''ein'', l''AJOUT direct (REST) d''une personne gesperrt dans schicht_zeilen / zuweisungen est refusé (42501 nicht_planbar). Fiche docs/schalter/plan-sperre-serveur.md.';
