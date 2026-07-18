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
create or replace function public.eigene_mitarbeiter_id()
returns uuid
language sql stable
security definer set search_path = public, pg_temp
as $$
  select p.mitarbeiter_uuid from public.profiles p where p.id = auth.uid()
$$;

-- Le MA connecté est-il planifié sur ce Schicht ? (fiche équipe, chat §4.2)
create or replace function public.ist_im_gleichen_schicht(p_schicht uuid)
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
create or replace function public.hat_zuweisung_auf_baustelle(p_baustelle uuid)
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
create or replace function public.ist_kollege(p_mitarbeiter uuid)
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
create or replace function public.ist_eigene_zuweisung(p_zuweisung uuid)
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
create or replace function public.spalte_erlaubt(p_rolle text, p_spalte text)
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
create or replace function public.spalte_pruefen(p_rolle text, p_spalte text, p_geaendert boolean)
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

create or replace function public.pruefe_spalten_rechte()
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

  -- Colonnes TECHNIQUES : réservées aux triggers et au serveur (service_role /
  -- scripts de migration, jwt_rolle() null). AUCUN rôle applicatif ne les
  -- modifie directement — sinon un client pourrait forger la version d'un
  -- Schicht (règle verte) ou corrompre la mémoire d'agrégat verbucht_*
  -- (le retrait au prochain delta utiliserait des valeurs falsifiées).
  if tg_table_name = 'schichten' then
    if new.version       is distinct from old.version
       or new.source_key is distinct from old.source_key
       or new.created_by is distinct from old.created_by
       or new.created_at is distinct from old.created_at then
      raise exception 'Technische Spalten von »schichten« sind für Clients gesperrt'
        using errcode = '42501';
    end if;
  elsif tg_table_name = 'zuweisungen' then
    if new.aktuelle_schicht_version is distinct from old.aktuelle_schicht_version
       or new.verbucht_tag is distinct from old.verbucht_tag
       or new.verbucht_min is distinct from old.verbucht_min
       or new.created_by   is distinct from old.created_by
       or new.created_at   is distinct from old.created_at then
      raise exception 'Technische Spalten von »zuweisungen« sind für Clients gesperrt'
        using errcode = '42501';
    end if;
  elsif tg_table_name = 'material_bewegungen' then
    if new.created_by    is distinct from old.created_by
       or new.created_at is distinct from old.created_at then
      raise exception 'Technische Spalten von »material_bewegungen« sind für Clients gesperrt'
        using errcode = '42501';
    end if;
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
    -- Métadonnées de Bestätigung : réservées aux profils Dispo — le MA (famille
    -- « status » seulement) ne repousse pas sa deadline et ne se « valide »
    -- pas lui-même un retour WhatsApp.
    perform public.spalte_pruefen(v_rolle, 'bestaetigung_meta', new.deadline_am            is distinct from old.deadline_am);
    perform public.spalte_pruefen(v_rolle, 'bestaetigung_meta', new.quelle                 is distinct from old.quelle);
    perform public.spalte_pruefen(v_rolle, 'bestaetigung_meta', new.whatsapp_validiert_von is distinct from old.whatsapp_validiert_von);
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

drop trigger if exists trg_00_spalten_check on public.schichten;
create trigger trg_00_spalten_check before update on public.schichten
  for each row execute function public.pruefe_spalten_rechte();
drop trigger if exists trg_00_spalten_check on public.zuweisungen;
create trigger trg_00_spalten_check before update on public.zuweisungen
  for each row execute function public.pruefe_spalten_rechte();
drop trigger if exists trg_00_spalten_check on public.material_bewegungen;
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
drop policy if exists app_config_select on public.app_config;
create policy app_config_select on public.app_config
  for select to authenticated using (true);
drop policy if exists app_config_schreiben on public.app_config;
create policy app_config_schreiben on public.app_config
  for all to authenticated
  using ((select public.authorize('config.write')))
  with check ((select public.authorize('config.write')));

-- Matrices de droits : lisibles par tous (le client affiche ses capacités),
-- modifiables par Admin/GF/Teamleiter (§3.2.3) — modifs journalisées (audit).
drop policy if exists role_permissions_select on public.role_permissions;
create policy role_permissions_select on public.role_permissions
  for select to authenticated using (true);
drop policy if exists role_permissions_schreiben on public.role_permissions;
create policy role_permissions_schreiben on public.role_permissions
  for all to authenticated
  using ((select public.authorize('rechte.write')))
  with check ((select public.authorize('rechte.write')));

drop policy if exists plan_spalten_rechte_select on public.plan_spalten_rechte;
create policy plan_spalten_rechte_select on public.plan_spalten_rechte
  for select to authenticated using (true);
drop policy if exists plan_spalten_rechte_schreiben on public.plan_spalten_rechte;
create policy plan_spalten_rechte_schreiben on public.plan_spalten_rechte
  for all to authenticated
  using ((select public.authorize('rechte.write')))
  with check ((select public.authorize('rechte.write')));

-- mitarbeiter : profils Dispo (mitarbeiter.select) + sa propre fiche.
-- Les COLLÈGUES d'un Schicht passent par la vue team_kontakte (ci-dessous) :
-- la ligne complète expose start_adresse/geo/zuverlaessigkeit/migration_status,
-- interdits au MA par §3.3 (notes invisibles au MA) et inutiles à la fiche
-- équipe. NOTE §3.3 : la restriction de zuverlaessigkeit aux seuls profils
-- Dispo/direction (colonne par colonne) se fera par les vues stats/mitarbeiter
-- de P5 — la colonne reste vide (null) jusqu'à P5.
drop policy if exists mitarbeiter_select on public.mitarbeiter;
create policy mitarbeiter_select on public.mitarbeiter
  for select to authenticated
  using (
    (select public.authorize('mitarbeiter.select'))
    or id = (select public.eigene_mitarbeiter_id())
  );
drop policy if exists mitarbeiter_schreiben on public.mitarbeiter;
create policy mitarbeiter_schreiben on public.mitarbeiter
  for all to authenticated
  using ((select public.authorize('mitarbeiter.write')))
  with check ((select public.authorize('mitarbeiter.write')));
-- Fiches minimales à la volée (double-écriture du repository planung, §6) :
-- les rôles qui construisent le planning créent des fiches quelle='migration'
-- marquées 'review' (écran de fusion des doublons en P5) — rien d'autre.
drop policy if exists mitarbeiter_migration_insert on public.mitarbeiter;
create policy mitarbeiter_migration_insert on public.mitarbeiter
  for insert to authenticated
  with check (
    (select public.authorize('plan.anlegen'))
    and quelle = 'migration'
    and migration_status = 'review'
  );

-- team_kontakte : la fiche ÉQUIPE du Mitarbeiter (§4.2 ContactActions) —
-- uniquement les colonnes de contact, pour soi-même + les collègues de ses
-- Schichten (les profils Dispo y voient tout le monde). Vue « definer »
-- (owner = postgres, la RLS de mitarbeiter ne s'applique pas au propriétaire) :
-- le filtre WHERE est la sécurité, security_barrier empêche les fuites par
-- pushdown de fonctions.
create or replace view public.team_kontakte
with (security_barrier = true) as
select m.id, m.name, m.tel, m.email, m.funktionen, m.aktiv
from public.mitarbeiter m
where m.deleted_at is null
  and (
    m.id = public.eigene_mitarbeiter_id()
    or public.ist_kollege(m.id)
    or public.authorize('mitarbeiter.select')
  );
grant select on public.team_kontakte to authenticated;

-- baustellen / ansprechpartner : lecture Dispo (plan.select) + MA planifié dessus.
drop policy if exists baustellen_select on public.baustellen;
create policy baustellen_select on public.baustellen
  for select to authenticated
  using (
    (select public.authorize('plan.select'))
    or public.hat_zuweisung_auf_baustelle(id)
  );
drop policy if exists baustellen_schreiben on public.baustellen;
create policy baustellen_schreiben on public.baustellen
  for all to authenticated
  using ((select public.authorize('baustellen.write')))
  with check ((select public.authorize('baustellen.write')));

drop policy if exists ansprechpartner_select on public.ansprechpartner;
create policy ansprechpartner_select on public.ansprechpartner
  for select to authenticated
  using (
    (select public.authorize('plan.select'))
    or public.hat_zuweisung_auf_baustelle(baustelle_id)
  );
drop policy if exists ansprechpartner_schreiben on public.ansprechpartner;
create policy ansprechpartner_schreiben on public.ansprechpartner
  for all to authenticated
  using ((select public.authorize('baustellen.write')))
  with check ((select public.authorize('baustellen.write')));

-- schichten : lecture Dispo + MA planifié dessus ; création/suppression
-- plan.anlegen ; modification plan.write (raffinée par trg_00_spalten_check).
drop policy if exists schichten_select on public.schichten;
create policy schichten_select on public.schichten
  for select to authenticated
  using (
    (select public.authorize('plan.select'))
    or public.ist_im_gleichen_schicht(id)
  );
drop policy if exists schichten_insert on public.schichten;
create policy schichten_insert on public.schichten
  for insert to authenticated
  with check ((select public.authorize('plan.anlegen')));
drop policy if exists schichten_update on public.schichten;
create policy schichten_update on public.schichten
  for update to authenticated
  using ((select public.authorize('plan.write')))
  with check ((select public.authorize('plan.write')));
drop policy if exists schichten_delete on public.schichten;
create policy schichten_delete on public.schichten
  for delete to authenticated
  using ((select public.authorize('plan.anlegen')));

-- zuweisungen : lecture Dispo + les siennes + celles de ses Schichten (équipe).
-- Écriture : plan.write, OU le MA sur SA propre ligne (le trigger de colonnes
-- le limite à la famille « status » : bestätigen / ablehnen — P2 ajoutera les
-- RPC woche_bestaetigen / schicht_ablehnen par-dessus).
drop policy if exists zuweisungen_select on public.zuweisungen;
create policy zuweisungen_select on public.zuweisungen
  for select to authenticated
  using (
    (select public.authorize('plan.select'))
    or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
    or public.ist_im_gleichen_schicht(schicht_id)
  );
drop policy if exists zuweisungen_insert on public.zuweisungen;
create policy zuweisungen_insert on public.zuweisungen
  for insert to authenticated
  with check ((select public.authorize('plan.anlegen')));
drop policy if exists zuweisungen_update on public.zuweisungen;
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
drop policy if exists zuweisungen_delete on public.zuweisungen;
create policy zuweisungen_delete on public.zuweisungen
  for delete to authenticated
  using ((select public.authorize('plan.anlegen')));

-- presence : le MA voit et crée les siennes (statut beantragt), et ne modifie/
-- supprime que tant que c'est beantragt ; la Verwaltung & co gèrent tout.
drop policy if exists presence_select on public.presence;
create policy presence_select on public.presence
  for select to authenticated
  using (
    (select public.authorize('presence.select'))
    or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
  );
drop policy if exists presence_insert on public.presence;
create policy presence_insert on public.presence
  for insert to authenticated
  with check (
    (select public.authorize('presence.write'))
    or (mitarbeiter_id = (select public.eigene_mitarbeiter_id()) and status = 'beantragt')
  );
drop policy if exists presence_update on public.presence;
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
drop policy if exists presence_delete on public.presence;
create policy presence_delete on public.presence
  for delete to authenticated
  using (
    (select public.authorize('presence.write'))
    or (mitarbeiter_id = (select public.eigene_mitarbeiter_id()) and status = 'beantragt')
  );

-- urlaub_konto : géré par la Verwaltung, affiché au MA (§23).
drop policy if exists urlaub_konto_select on public.urlaub_konto;
create policy urlaub_konto_select on public.urlaub_konto
  for select to authenticated
  using (
    (select public.authorize('urlaub.select'))
    or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
  );
drop policy if exists urlaub_konto_schreiben on public.urlaub_konto;
create policy urlaub_konto_schreiben on public.urlaub_konto
  for all to authenticated
  using ((select public.authorize('urlaub.write')))
  with check ((select public.authorize('urlaub.write')));

-- planungs_faelle : visibles Einsatzleiter + Admin/GF/Teamleiter (§2.2).
drop policy if exists planungs_faelle_select on public.planungs_faelle;
create policy planungs_faelle_select on public.planungs_faelle
  for select to authenticated
  using ((select public.authorize('planungsfaelle.select')));
drop policy if exists planungs_faelle_schreiben on public.planungs_faelle;
create policy planungs_faelle_schreiben on public.planungs_faelle
  for all to authenticated
  using ((select public.authorize('planungsfaelle.schreiben')))
  with check ((select public.authorize('planungsfaelle.schreiben')));

-- checkins : le MA pointe sur SA Zuweisung ; lecture Dispo + soi-même.
drop policy if exists checkins_select on public.checkins;
create policy checkins_select on public.checkins
  for select to authenticated
  using (
    (select public.authorize('plan.select'))
    or public.ist_eigene_zuweisung(zuweisung_id)
  );
drop policy if exists checkins_insert on public.checkins;
create policy checkins_insert on public.checkins
  for insert to authenticated
  with check (public.ist_eigene_zuweisung(zuweisung_id));

-- Matériel : lecture Dispo (aucun montant dans ces tables — §3.4 stats_basis).
-- katalog/bestand : Materialwirtschaft ; bewegungen : l'Einsatzleiter planifie
-- (material.planen), la Materialwirtschaft met à jour statuts/localisation
-- (material.status — colonnes verrouillées par trg_00_spalten_check).
drop policy if exists material_katalog_select on public.material_katalog;
create policy material_katalog_select on public.material_katalog
  for select to authenticated using ((select public.authorize('material.select')));
drop policy if exists material_katalog_schreiben on public.material_katalog;
create policy material_katalog_schreiben on public.material_katalog
  for all to authenticated
  using ((select public.authorize('material.katalog.write')))
  with check ((select public.authorize('material.katalog.write')));
-- Les planificateurs (material.planen) créent des entrées de catalogue à la
-- volée quand un nom de matériel du plan v1 n'existe pas encore (double-
-- écriture §6) ; la gestion du catalogue (min_bestand, einheit, désactivation)
-- reste à la Materialwirtschaft.
drop policy if exists material_katalog_planen_insert on public.material_katalog;
create policy material_katalog_planen_insert on public.material_katalog
  for insert to authenticated
  with check ((select public.authorize('material.planen')));

drop policy if exists material_bestand_select on public.material_bestand;
create policy material_bestand_select on public.material_bestand
  for select to authenticated using ((select public.authorize('material.select')));
drop policy if exists material_bestand_schreiben on public.material_bestand;
create policy material_bestand_schreiben on public.material_bestand
  for all to authenticated
  using ((select public.authorize('material.katalog.write')))
  with check ((select public.authorize('material.katalog.write')));

drop policy if exists material_bewegungen_select on public.material_bewegungen;
create policy material_bewegungen_select on public.material_bewegungen
  for select to authenticated using ((select public.authorize('material.select')));
drop policy if exists material_bewegungen_insert on public.material_bewegungen;
create policy material_bewegungen_insert on public.material_bewegungen
  for insert to authenticated
  with check ((select public.authorize('material.planen')));
drop policy if exists material_bewegungen_update on public.material_bewegungen;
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
drop policy if exists material_bewegungen_delete on public.material_bewegungen;
create policy material_bewegungen_delete on public.material_bewegungen
  for delete to authenticated
  using ((select public.authorize('material.planen')));

-- event_log (parent) : lecture Verlauf global (Admin/GF/Teamleiter, §2.9).
-- Écriture : uniquement via log_event (security definer) — aucune policy.
drop policy if exists event_log_select on public.event_log;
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
