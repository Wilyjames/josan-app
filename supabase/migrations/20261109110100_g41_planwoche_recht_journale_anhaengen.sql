-- =============================================================================
--  G41 · LES TROUS DE LA MATRICE D'ÉCRITURE SE FERMENT.
--
--  DÉCISION DE WILFRID (09.11.2026, audit Business, relayée par A, kzwp) :
--  « plan:week:* exige plan.write ; journaux en ajout seul ».
--
--  LE DÉFAUT (GESAMT-K4 G41 ; 38 #5) : une clé sans ligne de matrice retombe
--  sur app_state_lesbar (« qui lit écrit »). QM, Statistik, PM, Unterkunft et
--  Fahrgemeinschaft écrivaient ainsi plan:week:* ; tous les profils Dispo
--  écrivaient les deux journaux state:admin_reset_audit et state:kaskade_journal.
--
--  ① plan:week:* entre dans la table des lacunes (app_state_luecken_rechte) :
--    plan.write OU l'un des droits NOMMÉS des gestes qui écrivent une cellule
--    de semaine (la liste mesurée de 20261103180000 S1, ③ Ergänzung :
--    schreiben.plan|material|ln|durchfuehrung|bestaetigung|zeitbefund|
--    abschluss|fuhrpark|kraftstoff|verwaltung|sakra).
--    DÉCISION DE B (règle de Wilfrid 00:41Z, on tranche) : « plan.write » est
--    lu comme LA FAMILLE des droits d'écriture du Plan, pas le seul mot
--    plan.write. Le mot seul couperait des gestes vivants et mesurés : la
--    Durchführung et le Zeitbefund du Lohn et du Teamleiter, le LN du LNB, le
--    Kraftstoff, le Fuhrpark, la Verwaltung (mitarbeiterEntfernt). Ceux que
--    l'audit visait et qui ne portent AUCUN de ces droits perdent l'écriture :
--    qm, statistiker, projektmanager, unterkunft, fahrgemeinschaft.
--    Version stricte (une ligne) si A la veut : remplacer la liste par
--    array['plan.write', 'schreiben.plan'].
--  ② state:admin_reset_audit → config.write | sonder.werksreset ;
--    state:kaskade_journal → la liste S1 (plan, baustellen, config).
--  ③ AJOUT SEUL, par un déclencheur BEFORE sur app_state, pour une session
--    utilisateur (jeton « authenticated ») :
--    · state:admin_reset_audit : la nouvelle liste COMMENCE par l'ancienne,
--      entrée pour entrée ; on n'efface pas la ligne.
--    · state:kaskade_journal : c'est un registre de travail (le client ferme
--      une cascade EN PLACE et borne l'archive des fermées à 20,
--      lib/kaskade-journal.js beschneiden). L'ajout seul y veut dire : une
--      cascade OUVERTE ne disparaît jamais (elle peut seulement se fermer),
--      l'archive des fermées ne descend pas sous min(20, ce qu'elle avait), et
--      on n'efface pas la ligne.
--    La maintenance serveur (service_role, migrations, sans jeton) n'est pas
--    jugée ici : elle appartient à A.
--  Le préfixe demo: est jugé sur le nom réel (app_state_grundschluessel).
--  Comme les lacunes, ① et ② ne jouent qu'avec app_state_matrix_schalter.scharf
--  et dans une session Dispo ; le Mitarbeiter garde ses chemins (RPC eigen).
--  Aucune donnée touchée.
--
--  ROLLBACK :
--    drop trigger if exists trg_05_journal_nur_anhaengen on public.app_state;
--    drop function if exists public.app_state_journal_nur_anhaengen();
--    puis app_state_luecken_rechte de 20261027110200 (corps sans les trois branches G41).
-- =============================================================================

create or replace function public.app_state_luecken_rechte(p_key text)
returns text[]
language sql
immutable
set search_path to 'public', 'pg_temp'
as $$
  select case
    when public.app_state_grundschluessel(p_key) = 'state:notation'          then array['schreiben.notation', 'schreiben.durchfuehrung', 'schreiben.plan']
    when public.app_state_grundschluessel(p_key) = 'state:fuhrpark'          then array['schreiben.fuhrpark', 'schreiben.verwaltung', 'schreiben.plan']
    when public.app_state_grundschluessel(p_key) = 'state:material'          then array['schreiben.material', 'schreiben.verwaltung', 'schreiben.plan']
    when public.app_state_grundschluessel(p_key) = 'state:anschlaege'        then array['schreiben.anschlaege']
    when public.app_state_grundschluessel(p_key) = 'state:anschlag_lesungen' then array['schreiben.lesequittung', 'schreiben.anschlaege']
    when public.app_state_grundschluessel(p_key) = 'state:koordination'      then array['schreiben.koordination']
    when public.app_state_grundschluessel(p_key) = 'state:unterkunft'        then array['schreiben.unterkunft', 'schreiben.verwaltung', 'schreiben.plan']
    when public.app_state_grundschluessel(p_key) = 'state:fahrgemeinschaft'  then array['schreiben.fahrgemeinschaft', 'schreiben.verwaltung', 'schreiben.plan']
    when public.app_state_grundschluessel(p_key) = 'state:personalakte'      then array['schreiben.verwaltung']
    when public.app_state_grundschluessel(p_key) = 'state:dateien_status'    then array['schreiben.dateien', 'schreiben.plan', 'schreiben.anschlaege']
    when public.app_state_grundschluessel(p_key) = 'state:dateien_archiv'    then array['schreiben.dateien', 'schreiben.plan']
    -- G41 (Wilfrid 09.11) ① les semaines du Plan
    when public.app_state_grundschluessel(p_key) like 'plan:week:%'          then array['plan.write', 'schreiben.plan', 'schreiben.material', 'schreiben.ln',
                                                                                         'schreiben.durchfuehrung', 'schreiben.bestaetigung', 'schreiben.zeitbefund',
                                                                                         'schreiben.abschluss', 'schreiben.fuhrpark', 'schreiben.kraftstoff',
                                                                                         'schreiben.verwaltung', 'schreiben.sakra']
    -- G41 ② les deux journaux
    when public.app_state_grundschluessel(p_key) = 'state:admin_reset_audit' then array['config.write', 'sonder.werksreset']
    when public.app_state_grundschluessel(p_key) = 'state:kaskade_journal'   then array['plan.write', 'schreiben.plan', 'baustellen.write',
                                                                                         'baustellen.adresse_bearbeiten', 'sonder.baustelle_ueberall_loeschen',
                                                                                         'config.write']
  end;
$$;

-- ③ ---------------------------------------------------------------------------
create or replace function public.app_state_journal_nur_anhaengen()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_rolle text;
  v_g     text := public.app_state_grundschluessel(old.key);
  v_alt   jsonb;
  v_neu   jsonb;
  v_i     int;
begin
  if v_g not in ('state:admin_reset_audit', 'state:kaskade_journal') then
    return case when tg_op = 'DELETE' then old else new end;
  end if;
  begin
    v_rolle := nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role';
  exception when others then v_rolle := null;
  end;
  -- maintenance serveur (service_role, migrations) : hors de ce jugement.
  if coalesce(v_rolle, '') <> 'authenticated' then
    return case when tg_op = 'DELETE' then old else new end;
  end if;
  if tg_op = 'DELETE' then
    raise exception 'G41 : % est un journal, il ne s''efface pas', v_g using errcode = '42501';
  end if;
  if tg_op = 'UPDATE' and new.key <> old.key then
    raise exception 'G41 : % ne change pas de nom', v_g using errcode = '42501';
  end if;
  begin v_alt := old.value::jsonb; exception when others then v_alt := null; end;
  if v_alt is null or jsonb_typeof(v_alt) <> 'array' or jsonb_array_length(v_alt) = 0 then
    return new;   -- rien à protéger (vide ou illisible) : on ne bloque pas l'app
  end if;
  begin v_neu := new.value::jsonb; exception when others then v_neu := null; end;
  if v_neu is null or jsonb_typeof(v_neu) <> 'array' then
    raise exception 'G41 : % doit rester une liste', v_g using errcode = '42501';
  end if;

  if v_g = 'state:admin_reset_audit' then
    if jsonb_array_length(v_neu) < jsonb_array_length(v_alt) then
      raise exception 'G41 : state:admin_reset_audit, ajout seul (% → % entrées)',
        jsonb_array_length(v_alt), jsonb_array_length(v_neu) using errcode = '42501';
    end if;
    for v_i in 0 .. jsonb_array_length(v_alt) - 1 loop
      if (v_neu -> v_i) is distinct from (v_alt -> v_i) then
        raise exception 'G41 : state:admin_reset_audit, l''entrée % ne se réécrit pas', v_i using errcode = '42501';
      end if;
    end loop;
    return new;
  end if;

  -- state:kaskade_journal
  if exists (
    select 1 from jsonb_array_elements(v_alt) a(e)
     where jsonb_typeof(a.e) = 'object'
       and (a.e -> 'offen') = 'true'::jsonb
       and a.e ->> 'id' is not null
       and not exists (select 1 from jsonb_array_elements(v_neu) n(e)
                        where jsonb_typeof(n.e) = 'object' and n.e ->> 'id' = a.e ->> 'id')
  ) then
    raise exception 'G41 : state:kaskade_journal, une cascade ouverte ne disparaît pas' using errcode = '42501';
  end if;
  if (select count(*) from jsonb_array_elements(v_neu) n(e)
       where jsonb_typeof(n.e) = 'object' and not (n.e -> 'offen') = 'true'::jsonb)
     < least(20, (select count(*) from jsonb_array_elements(v_alt) a(e)
                   where jsonb_typeof(a.e) = 'object' and not (a.e -> 'offen') = 'true'::jsonb)) then
    raise exception 'G41 : state:kaskade_journal, l''archive des cascades fermées ne se vide pas' using errcode = '42501';
  end if;
  return new;
end;
$$;

revoke all on function public.app_state_journal_nur_anhaengen() from public, anon, authenticated;

drop trigger if exists trg_05_journal_nur_anhaengen on public.app_state;
create trigger trg_05_journal_nur_anhaengen
  before update or delete on public.app_state
  for each row execute function public.app_state_journal_nur_anhaengen();
