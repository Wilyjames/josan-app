-- =============================================================================
-- 20260717000005_rls.sql — P1 : Row Level Security + contrôle par colonne
-- =============================================================================
-- PLAN-V2.md §3 : RLS ON partout, DENY BY DEFAULT (une table sans policy est
-- inaccessible aux clients). Le rôle vit dans le claim JWT user_role ; toutes
-- les policies appellent authorize() en sous-select « (select authorize(...)) »
-- (cache initPlan : une évaluation par requête). Les droits d'écriture fins du
-- planning sont contrôlés colonne par colonne via plan_spalten_rechte
-- (trigger trg_00_spalten_check).
--
-- Rappels :
--  - service_role (Edge Functions) contourne la RLS (bypassrls) ;
--  - les fonctions SECURITY DEFINER des triggers ne sont pas bloquées par la
--    RLS (elles s'exécutent comme leur propriétaire) ;
--  - la table profiles existante et ses policies de prod ne sont PAS touchées.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1) Helpers de lignes « propres » (Mitarbeiter connecté).
--    SECURITY DEFINER : évite la récursion de policies (une policy qui
--    interroge sa propre table repasserait par elle-même).
-- ---------------------------------------------------------------------------

-- Le mitarbeiter.id lié au compte connecté (profiles.mitarbeiter_uuid).
create function public.eigene_mitarbeiter_id()
returns uuid
language sql stable
security definer set search_path = public, pg_temp
as $$
  select p.mitarbeiter_uuid from public.profiles p where p.id = auth.uid()
$$;

-- Le MA connecté est-il planifié sur ce Schicht ? (fiche équipe, chat §4.2)
create function public.ist_im_gleichen_schicht(p_schicht uuid)
returns boolean
language sql stable
security definer set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.zuweisungen z
    where z.schicht_id = p_schicht
      and z.mitarbeiter_id = public.eigene_mitarbeiter_id()
  )
$$;

-- Le MA connecté a-t-il une Zuweisung sur cette Baustelle ?
create function public.hat_zuweisung_auf_baustelle(p_baustelle uuid)
returns boolean
language sql stable
security definer set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.zuweisungen z
    join public.schichten s on s.id = z.schicht_id
    where s.baustelle_id = p_baustelle
      and z.mitarbeiter_id = public.eigene_mitarbeiter_id()
  )
$$;

-- Ce Mitarbeiter est-il un collègue d'un de mes Schichten ? (contacts équipe)
create function public.ist_kollege(p_mitarbeiter uuid)
returns boolean
language sql stable
security definer set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.zuweisungen z1
    join public.zuweisungen z2 on z2.schicht_id = z1.schicht_id
    where z1.mitarbeiter_id = public.eigene_mitarbeiter_id()
      and z2.mitarbeiter_id = p_mitarbeiter
  )
$$;

-- Cette Zuweisung appartient-elle au MA connecté ? (check-in)
create function public.ist_eigene_zuweisung(p_zuweisung uuid)
returns boolean
language sql stable
security definer set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.zuweisungen z
    where z.id = p_zuweisung
      and z.mitarbeiter_id = public.eigene_mitarbeiter_id()
  )
$$;

grant execute on function public.eigene_mitarbeiter_id() to authenticated, service_role;
grant execute on function public.ist_im_gleichen_schicht(uuid) to authenticated, service_role;
grant execute on function public.hat_zuweisung_auf_baustelle(uuid) to authenticated, service_role;
grant execute on function public.ist_kollege(uuid) to authenticated, service_role;
grant execute on function public.ist_eigene_zuweisung(uuid) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 2) Contrôle colonne par colonne (PLAN-V2.md §3.2.3) : trigger BEFORE UPDATE
--    comparant OLD IS DISTINCT FROM NEW champ par champ à plan_spalten_rechte.
--    - jwt_rolle() null (service_role, RPC security definer, migrations) → passe :
--      la RLS a déjà filtré qui peut UPDATE ; le contrôle par colonne ne
--      concerne que les rôles applicatifs.
--    - GUC josan.intern = 'on' (cascades internes des triggers) → passe.
--    - Colonnes techniques (version, aktuelle_schicht_version, verbucht_*,
--      created_*, updated_at) : gérées par triggers, exemptées.
-- ---------------------------------------------------------------------------
create function public.spalte_erlaubt(p_rolle text, p_spalte text)
returns boolean
language sql stable
security definer set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.plan_spalten_rechte r
    where r.rolle::text = p_rolle
      and r.spalte = p_spalte
      and r.darf_schreiben
  )
$$;

grant execute on function public.spalte_erlaubt(text, text) to authenticated, service_role;

-- Lève une exception si la colonne a changé sans droit d'écriture.
create function public.spalte_pruefen(p_rolle text, p_spalte text, p_geaendert boolean)
returns void
language plpgsql stable
security definer set search_path = public, pg_temp
as $$
begin
  if p_geaendert and not public.spalte_erlaubt(p_rolle, p_spalte) then
    raise exception 'Rolle »%« darf die Plan-Spalte »%« nicht ändern (plan_spalten_rechte)', p_rolle, p_spalte
      using errcode = '42501';
  end if;
end $$;

grant execute on function public.spalte_pruefen(text, text, boolean) to authenticated, service_role;

create function public.pruefe_spalten_rechte()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_rolle text := public.jwt_rolle();
begin
  if coalesce(current_setting('josan.intern', true), '') = 'on' then
    return new;
  end if;
  if v_rolle is null then
    return new;
  end if;

  if tg_table_name = 'schichten' then
    perform public.spalte_pruefen(v_rolle, 'datum',     new.datum        is distinct from old.datum);
    perform public.spalte_pruefen(v_rolle, 'uhrzeit',   new.von          is distinct from old.von);
    perform public.spalte_pruefen(v_rolle, 'uhrzeit',   new.bis          is distinct from old.bis);
    perform public.spalte_pruefen(v_rolle, 'baustelle', new.baustelle_id is distinct from old.baustelle_id);
    perform public.spalte_pruefen(v_rolle, 'typ',       new.typ          is distinct from old.typ);
    perform public.spalte_pruefen(v_rolle, 'status',    new.status       is distinct from old.status);
    perform public.spalte_pruefen(v_rolle, 'kritisch',  new.kritisch     is distinct from old.kritisch);
    perform public.spalte_pruefen(v_rolle, 'notiz',     new.notiz        is distinct from old.notiz);

  elsif tg_table_name = 'zuweisungen' then
    perform public.spalte_pruefen(v_rolle, 'mitarbeiter', new.schicht_id     is distinct from old.schicht_id);
    perform public.spalte_pruefen(v_rolle, 'mitarbeiter', new.mitarbeiter_id is distinct from old.mitarbeiter_id);
    perform public.spalte_pruefen(v_rolle, 'funktion',    new.funktion       is distinct from old.funktion);
    perform public.spalte_pruefen(v_rolle, 'status',      new.status                 is distinct from old.status);
    perform public.spalte_pruefen(v_rolle, 'status',      new.bestaetigte_version    is distinct from old.bestaetigte_version);
    perform public.spalte_pruefen(v_rolle, 'status',      new.antwort_am             is distinct from old.antwort_am);
    perform public.spalte_pruefen(v_rolle, 'status',      new.deadline_am            is distinct from old.deadline_am);
    perform public.spalte_pruefen(v_rolle, 'status',      new.quelle                 is distinct from old.quelle);
    perform public.spalte_pruefen(v_rolle, 'status',      new.whatsapp_validiert_von is distinct from old.whatsapp_validiert_von);
    perform public.spalte_pruefen(v_rolle, 'mit_auto',    new.mit_auto    is distinct from old.mit_auto);
    perform public.spalte_pruefen(v_rolle, 'fahrzeug_id', new.fahrzeug_id is distinct from old.fahrzeug_id);

  elsif tg_table_name = 'material_bewegungen' then
    perform public.spalte_pruefen(v_rolle, 'material', new.material_id  is distinct from old.material_id);
    perform public.spalte_pruefen(v_rolle, 'material', new.menge        is distinct from old.menge);
    perform public.spalte_pruefen(v_rolle, 'material', new.richtung     is distinct from old.richtung);
    perform public.spalte_pruefen(v_rolle, 'material', new.schicht_id   is distinct from old.schicht_id);
    perform public.spalte_pruefen(v_rolle, 'material', new.baustelle_id is distinct from old.baustelle_id);
    perform public.spalte_pruefen(v_rolle, 'material', new.notiz        is distinct from old.notiz);
    perform public.spalte_pruefen(v_rolle, 'material_status',   new.status   is distinct from old.status);
    perform public.spalte_pruefen(v_rolle, 'material_standort', new.standort is distinct from old.standort);
  end if;

  return new;
end $$;

create trigger trg_00_spalten_check before update on public.schichten
  for each row execute function public.pruefe_spalten_rechte();
create trigger trg_00_spalten_check before update on public.zuweisungen
  for each row execute function public.pruefe_spalten_rechte();
create trigger trg_00_spalten_check before update on public.material_bewegungen
  for each row execute function public.pruefe_spalten_rechte();

-- ---------------------------------------------------------------------------
-- 3) Activation de la RLS — deny by default sur TOUTES les tables v2.
--    (event_log parent + partitions : déjà activée au fichier 000003.)
-- ---------------------------------------------------------------------------
alter table public.app_config          enable row level security;
alter table public.role_permissions    enable row level security;
alter table public.plan_spalten_rechte enable row level security;
alter table public.mitarbeiter         enable row level security;
alter table public.baustellen          enable row level security;
alter table public.ansprechpartner     enable row level security;
alter table public.schichten           enable row level security;
alter table public.zuweisungen         enable row level security;
alter table public.presence            enable row level security;
alter table public.urlaub_konto        enable row level security;
alter table public.planungs_faelle     enable row level security;
alter table public.checkins            enable row level security;
alter table public.material_katalog    enable row level security;
alter table public.material_bestand    enable row level security;
alter table public.material_bewegungen enable row level security;
alter table public.agg_ma_stunden      enable row level security;
alter table public.geo_cache           enable row level security;
alter table public.event_log           enable row level security;
alter table public.event_idempotenz    enable row level security;

-- ---------------------------------------------------------------------------
-- 4) Policies. Modèle : lecture large par permission, écriture ciblée.
-- ---------------------------------------------------------------------------

-- app_config : lisible par tout compte connecté (l'app en a besoin au
-- démarrage : deadline, Pausenregeln, consommation Bus…) ; écriture Admin/GF.
create policy app_config_select on public.app_config
  for select to authenticated using (true);
create policy app_config_schreiben on public.app_config
  for all to authenticated
  using ((select public.authorize('config.write')))
  with check ((select public.authorize('config.write')));

-- Matrices de droits : lisibles par tous (le client affiche ses capacités),
-- modifiables par Admin/GF/Teamleiter (§3.2.3) — modifs journalisées (audit).
create policy role_permissions_select on public.role_permissions
  for select to authenticated using (true);
create policy role_permissions_schreiben on public.role_permissions
  for all to authenticated
  using ((select public.authorize('rechte.write')))
  with check ((select public.authorize('rechte.write')));

create policy plan_spalten_rechte_select on public.plan_spalten_rechte
  for select to authenticated using (true);
create policy plan_spalten_rechte_schreiben on public.plan_spalten_rechte
  for all to authenticated
  using ((select public.authorize('rechte.write')))
  with check ((select public.authorize('rechte.write')));

-- mitarbeiter : profils Dispo (mitarbeiter.select) + sa propre fiche +
-- les collègues de ses Schichten (fiche équipe §4.2). Écriture Verwaltung/Admin/GF.
-- NOTE §3.3 : la restriction de zuverlaessigkeit à Dispo/direction se fera par
-- des vues dédiées (le front v2 n'expose pas encore ces tables).
create policy mitarbeiter_select on public.mitarbeiter
  for select to authenticated
  using (
    (select public.authorize('mitarbeiter.select'))
    or id = (select public.eigene_mitarbeiter_id())
    or public.ist_kollege(id)
  );
create policy mitarbeiter_schreiben on public.mitarbeiter
  for all to authenticated
  using ((select public.authorize('mitarbeiter.write')))
  with check ((select public.authorize('mitarbeiter.write')));

-- baustellen / ansprechpartner : lecture Dispo (plan.select) + MA planifié dessus.
create policy baustellen_select on public.baustellen
  for select to authenticated
  using (
    (select public.authorize('plan.select'))
    or public.hat_zuweisung_auf_baustelle(id)
  );
create policy baustellen_schreiben on public.baustellen
  for all to authenticated
  using ((select public.authorize('baustellen.write')))
  with check ((select public.authorize('baustellen.write')));

create policy ansprechpartner_select on public.ansprechpartner
  for select to authenticated
  using (
    (select public.authorize('plan.select'))
    or public.hat_zuweisung_auf_baustelle(baustelle_id)
  );
create policy ansprechpartner_schreiben on public.ansprechpartner
  for all to authenticated
  using ((select public.authorize('baustellen.write')))
  with check ((select public.authorize('baustellen.write')));

-- schichten : lecture Dispo + MA planifié dessus ; création/suppression
-- plan.anlegen ; modification plan.write (raffinée par trg_00_spalten_check).
create policy schichten_select on public.schichten
  for select to authenticated
  using (
    (select public.authorize('plan.select'))
    or public.ist_im_gleichen_schicht(id)
  );
create policy schichten_insert on public.schichten
  for insert to authenticated
  with check ((select public.authorize('plan.anlegen')));
create policy schichten_update on public.schichten
  for update to authenticated
  using ((select public.authorize('plan.write')))
  with check ((select public.authorize('plan.write')));
create policy schichten_delete on public.schichten
  for delete to authenticated
  using ((select public.authorize('plan.anlegen')));

-- zuweisungen : lecture Dispo + les siennes + celles de ses Schichten (équipe).
-- Écriture : plan.write, OU le MA sur SA propre ligne (le trigger de colonnes
-- le limite à la famille « status » : bestätigen / ablehnen — P2 ajoutera les
-- RPC woche_bestaetigen / schicht_ablehnen par-dessus).
create policy zuweisungen_select on public.zuweisungen
  for select to authenticated
  using (
    (select public.authorize('plan.select'))
    or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
    or public.ist_im_gleichen_schicht(schicht_id)
  );
create policy zuweisungen_insert on public.zuweisungen
  for insert to authenticated
  with check ((select public.authorize('plan.anlegen')));
create policy zuweisungen_update on public.zuweisungen
  for update to authenticated
  using (
    (select public.authorize('plan.write'))
    or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
  )
  with check (
    (select public.authorize('plan.write'))
    or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
  );
create policy zuweisungen_delete on public.zuweisungen
  for delete to authenticated
  using ((select public.authorize('plan.anlegen')));

-- presence : le MA voit et crée les siennes (statut beantragt), et ne modifie/
-- supprime que tant que c'est beantragt ; la Verwaltung & co gèrent tout.
create policy presence_select on public.presence
  for select to authenticated
  using (
    (select public.authorize('presence.select'))
    or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
  );
create policy presence_insert on public.presence
  for insert to authenticated
  with check (
    (select public.authorize('presence.write'))
    or (mitarbeiter_id = (select public.eigene_mitarbeiter_id()) and status = 'beantragt')
  );
create policy presence_update on public.presence
  for update to authenticated
  using (
    (select public.authorize('presence.write'))
    or (mitarbeiter_id = (select public.eigene_mitarbeiter_id()) and status = 'beantragt')
  )
  with check (
    (select public.authorize('presence.write'))
    or (mitarbeiter_id = (select public.eigene_mitarbeiter_id()) and status = 'beantragt')
  );
create policy presence_delete on public.presence
  for delete to authenticated
  using (
    (select public.authorize('presence.write'))
    or (mitarbeiter_id = (select public.eigene_mitarbeiter_id()) and status = 'beantragt')
  );

-- urlaub_konto : géré par la Verwaltung, affiché au MA (§23).
create policy urlaub_konto_select on public.urlaub_konto
  for select to authenticated
  using (
    (select public.authorize('urlaub.select'))
    or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
  );
create policy urlaub_konto_schreiben on public.urlaub_konto
  for all to authenticated
  using ((select public.authorize('urlaub.write')))
  with check ((select public.authorize('urlaub.write')));

-- planungs_faelle : visibles Einsatzleiter + Admin/GF/Teamleiter (§2.2).
create policy planungs_faelle_select on public.planungs_faelle
  for select to authenticated
  using ((select public.authorize('planungsfaelle.select')));
create policy planungs_faelle_schreiben on public.planungs_faelle
  for all to authenticated
  using ((select public.authorize('planungsfaelle.schreiben')))
  with check ((select public.authorize('planungsfaelle.schreiben')));

-- checkins : le MA pointe sur SA Zuweisung ; lecture Dispo + soi-même.
create policy checkins_select on public.checkins
  for select to authenticated
  using (
    (select public.authorize('plan.select'))
    or public.ist_eigene_zuweisung(zuweisung_id)
  );
create policy checkins_insert on public.checkins
  for insert to authenticated
  with check (public.ist_eigene_zuweisung(zuweisung_id));

-- Matériel : lecture Dispo (aucun montant dans ces tables — §3.4 stats_basis).
-- katalog/bestand : Materialwirtschaft ; bewegungen : l'Einsatzleiter planifie
-- (material.planen), la Materialwirtschaft met à jour statuts/localisation
-- (material.status — colonnes verrouillées par trg_00_spalten_check).
create policy material_katalog_select on public.material_katalog
  for select to authenticated using ((select public.authorize('material.select')));
create policy material_katalog_schreiben on public.material_katalog
  for all to authenticated
  using ((select public.authorize('material.katalog.write')))
  with check ((select public.authorize('material.katalog.write')));

create policy material_bestand_select on public.material_bestand
  for select to authenticated using ((select public.authorize('material.select')));
create policy material_bestand_schreiben on public.material_bestand
  for all to authenticated
  using ((select public.authorize('material.katalog.write')))
  with check ((select public.authorize('material.katalog.write')));

create policy material_bewegungen_select on public.material_bewegungen
  for select to authenticated using ((select public.authorize('material.select')));
create policy material_bewegungen_insert on public.material_bewegungen
  for insert to authenticated
  with check ((select public.authorize('material.planen')));
create policy material_bewegungen_update on public.material_bewegungen
  for update to authenticated
  using (
    (select public.authorize('material.planen'))
    or (select public.authorize('material.status'))
  )
  with check (
    (select public.authorize('material.planen'))
    or (select public.authorize('material.status'))
  );
create policy material_bewegungen_delete on public.material_bewegungen
  for delete to authenticated
  using ((select public.authorize('material.planen')));

-- event_log (parent) : lecture Verlauf global (Admin/GF/Teamleiter, §2.9).
-- Écriture : uniquement via log_event (security definer) — aucune policy.
create policy event_log_select on public.event_log
  for select to authenticated
  using ((select public.authorize('verlauf.select')));

-- agg_ma_stunden : AUCUNE policy — §3.4 : aucun client ne lit les tables agg_*
-- directement (accès via les vues stats_basis/kosten/voll, phases suivantes).
-- geo_cache / event_idempotenz : AUCUNE policy — réservées au serveur.

-- ---------------------------------------------------------------------------
-- 5) GRANTs — comme sur Supabase, les privilèges SQL restent larges pour
--    authenticated : c'est la RLS (deny by default) qui fait autorité.
--    anon : aucun accès aux tables v2.
-- ---------------------------------------------------------------------------
grant usage on schema public to authenticated, service_role;

grant select, insert, update, delete on
  public.app_config,
  public.role_permissions,
  public.plan_spalten_rechte,
  public.mitarbeiter,
  public.baustellen,
  public.ansprechpartner,
  public.schichten,
  public.zuweisungen,
  public.presence,
  public.urlaub_konto,
  public.planungs_faelle,
  public.checkins,
  public.material_katalog,
  public.material_bestand,
  public.material_bewegungen
to authenticated;

grant select on public.event_log to authenticated;

grant all on all tables in schema public to service_role;
