-- =============================================================================
-- 20260717000004_triggers_planung.sql — P1 : triggers & fonctions métier
-- =============================================================================
-- PLAN-V2.md §1.2 : les invariants sont appliqués par triggers SYNCHRONES O(1)
--   1. updated_at générique
--   2. version++ sur modification matérielle d'un Schicht (datum/uhrzeit/
--      baustelle) → invalide les Bestätigungen (règle verte)
--   3. synchronisation aktuelle_schicht_version sur les Zuweisungen
--   4. comptabilisation PAR DELTA d'agg_ma_stunden quand une Zuweisung
--      devient / cesse d'être verte
--   5. presence genehmigt × Zuweisung verte → pendeln + planungs_fall (§5)
--
-- Convention de nommage : trg_NN_… — les triggers d'un même événement
-- s'exécutent par ordre alphabétique : 00 contrôle de colonnes (fichier 000005),
-- 05 initialisation, 10 version, 20 verbuchung, 50/60 cascades AFTER,
-- 90 updated_at, 99 audit (fichier 000003).
--
-- GUC « josan.intern » : les écritures internes déclenchées par les triggers
-- (cascades) posent set_config('josan.intern','on',true) le temps de leur
-- statement pour être exemptées du contrôle colonne-par-colonne — la RLS
-- reste le premier verrou pour les écritures clients.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1) updated_at générique.
-- ---------------------------------------------------------------------------
create or replace function public.setze_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists trg_90_updated_at on public.mitarbeiter;
create trigger trg_90_updated_at before update on public.mitarbeiter
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.baustellen;
create trigger trg_90_updated_at before update on public.baustellen
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.ansprechpartner;
create trigger trg_90_updated_at before update on public.ansprechpartner
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.schichten;
create trigger trg_90_updated_at before update on public.schichten
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.zuweisungen;
create trigger trg_90_updated_at before update on public.zuweisungen
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.presence;
create trigger trg_90_updated_at before update on public.presence
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.urlaub_konto;
create trigger trg_90_updated_at before update on public.urlaub_konto
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.planungs_faelle;
create trigger trg_90_updated_at before update on public.planungs_faelle
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.material_katalog;
create trigger trg_90_updated_at before update on public.material_katalog
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.material_bestand;
create trigger trg_90_updated_at before update on public.material_bestand
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.material_bewegungen;
create trigger trg_90_updated_at before update on public.material_bewegungen
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.geo_cache;
create trigger trg_90_updated_at before update on public.geo_cache
  for each row execute function public.setze_updated_at();

-- app_config : horodatage + auteur automatiques.
create or replace function public.setze_config_meta()
returns trigger
language plpgsql
as $$
begin
  new.geaendert_am  := now();
  new.geaendert_von := coalesce(auth.uid(), new.geaendert_von);
  return new;
end $$;

drop trigger if exists trg_90_config_meta on public.app_config;
create trigger trg_90_config_meta before insert or update on public.app_config
  for each row execute function public.setze_config_meta();

-- ---------------------------------------------------------------------------
-- 2) netto_minuten(von, bis) — minutes nettes planifiées d'un Schicht.
--    Reproduit src/lib/lohn.js netMinutes : brut = bis - von (+24 h si
--    passage minuit), moins la Pausenregel configurable (app_config
--    'pausenregeln' : [{ab_h, pause_min}], palier le plus élevé atteint).
--    Repli = valeurs legacy : ab 5 h → 30, ab 9 h → 45, ab 10 h → 60.
-- ---------------------------------------------------------------------------
create or replace function public.netto_minuten(p_von time, p_bis time)
returns int
language plpgsql stable
security definer set search_path = public, pg_temp
as $$
declare
  v_brutto int;
  v_pause  int := 0;
  v_regeln jsonb;
  r jsonb;
begin
  if p_von is null or p_bis is null then
    return 0;
  end if;

  v_brutto := (extract(hour from p_bis) * 60 + extract(minute from p_bis))::int
            - (extract(hour from p_von) * 60 + extract(minute from p_von))::int;
  if v_brutto <= 0 then
    v_brutto := v_brutto + 1440;  -- passage minuit
  end if;

  select value into v_regeln from public.app_config where key = 'pausenregeln';
  if v_regeln is null or jsonb_typeof(v_regeln) <> 'array' then
    v_regeln := '[{"ab_h":5,"pause_min":30},{"ab_h":9,"pause_min":45},{"ab_h":10,"pause_min":60}]'::jsonb;
  end if;

  for r in select * from jsonb_array_elements(v_regeln) loop
    if v_brutto >= coalesce((r ->> 'ab_h')::numeric, 0) * 60 then
      v_pause := greatest(v_pause, coalesce((r ->> 'pause_min')::int, 0));
    end if;
  end loop;

  return greatest(0, v_brutto - v_pause);
end $$;

grant execute on function public.netto_minuten(time, time) to authenticated, service_role;

-- Un Schicht « compte » (heures comptabilisées) tant qu'il n'est ni storniert
-- ni Ausfall — aligné sur statusWirkung() de src/lib/lohn.js. Les heures d'un
-- ausfall_bezahlt seront réintroduites côté Lohn par la règle §2.7 (P7, table
-- arbeitszeiten) : elles n'appartiennent pas à agg_ma_stunden (heures vertes).
create or replace function public.schicht_zaehlt(p_status public.schicht_status)
returns boolean
language sql immutable
as $$
  select p_status in ('geplant', 'bestaetigt', 'abgeschlossen')
$$;

grant execute on function public.schicht_zaehlt(public.schicht_status) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 3) agg_ma_stunden — UPSERT par delta, jamais de refresh complet (§2.9).
-- ---------------------------------------------------------------------------
create or replace function public.agg_ma_stunden_delta(
  p_mitarbeiter uuid,
  p_tag         date,
  p_delta_min   int,
  p_delta_cnt   int
) returns void
language sql
security definer set search_path = public, pg_temp
as $$
  insert into public.agg_ma_stunden as a (mitarbeiter_id, tag, netto_min, bestaetigt)
  values (p_mitarbeiter, p_tag, p_delta_min, p_delta_cnt)
  on conflict (mitarbeiter_id, tag) do update
    set netto_min  = a.netto_min  + excluded.netto_min,
        bestaetigt = a.bestaetigt + excluded.bestaetigt,
        updated_at = now();
$$;

revoke execute on function public.agg_ma_stunden_delta(uuid, date, int, int) from public;
grant execute on function public.agg_ma_stunden_delta(uuid, date, int, int) to service_role;

-- ---------------------------------------------------------------------------
-- 4) schichten : version++ sur modification MATÉRIELLE (datum, uhrzeit,
--    baustelle) — PLAN-V2.md §2.2. BEFORE UPDATE, O(1).
-- ---------------------------------------------------------------------------
create or replace function public.schicht_version_erhoehen()
returns trigger
language plpgsql
as $$
begin
  if (new.datum, new.von, new.bis, new.baustelle_id)
     is distinct from
     (old.datum, old.von, old.bis, old.baustelle_id) then
    new.version := old.version + 1;
  end if;
  return new;
end $$;

drop trigger if exists trg_10_version on public.schichten;
create trigger trg_10_version before update on public.schichten
  for each row execute function public.schicht_version_erhoehen();

-- AFTER UPDATE : propage la version courante (et les changements de statut
-- qui font entrer/sortir le Schicht du décompte) vers les Zuweisungen.
-- Le simple UPDATE de aktuelle_schicht_version force la réévaluation de la
-- règle verte (colonne générée ist_gruen) et du delta d'agrégat (trg_20).
create or replace function public.schicht_version_sync()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  if new.version is distinct from old.version
     or public.schicht_zaehlt(new.status) is distinct from public.schicht_zaehlt(old.status) then

    perform set_config('josan.intern', 'on', true);
    update public.zuweisungen
      set aktuelle_schicht_version = new.version
      where schicht_id = new.id;
    perform set_config('josan.intern', '', true);

    if new.version is distinct from old.version then
      -- Événement dédié : base des notifications « Schicht modifié » (P2).
      perform public.log_event(
        'schicht.version_erhoeht', 'schichten', new.id,
        jsonb_build_object('version', new.version, 'datum', new.datum,
                           'von', new.von, 'bis', new.bis, 'baustelle_id', new.baustelle_id)
      );
    end if;
  end if;
  return new;
end $$;

drop trigger if exists trg_50_version_sync on public.schichten;
create trigger trg_50_version_sync after update on public.schichten
  for each row execute function public.schicht_version_sync();

-- ---------------------------------------------------------------------------
-- 5) zuweisungen : initialisation (version courante du Schicht, deadline de
--    Bestätigung depuis app_config) — BEFORE INSERT/UPDATE, avant trg_20.
-- ---------------------------------------------------------------------------
create or replace function public.zuweisung_basis()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_stunden numeric;
begin
  if tg_op = 'INSERT' then
    -- La comptabilisation appartient exclusivement à trg_20.
    new.verbucht_tag := null;
    new.verbucht_min := null;

    select version into new.aktuelle_schicht_version
      from public.schichten where id = new.schicht_id;

    if new.deadline_am is null then
      select (value #>> '{}')::numeric into v_stunden
        from public.app_config where key = 'deadline_bestaetigung_h';
      new.deadline_am := now() + make_interval(hours => coalesce(v_stunden, 24)::int);
    end if;

  elsif new.schicht_id is distinct from old.schicht_id then
    -- Déplacement vers un autre Schicht (Tausch, P5) : resynchroniser.
    select version into new.aktuelle_schicht_version
      from public.schichten where id = new.schicht_id;
  end if;

  return new;
end $$;

drop trigger if exists trg_05_basis on public.zuweisungen;
create trigger trg_05_basis before insert or update on public.zuweisungen
  for each row execute function public.zuweisung_basis();

-- ---------------------------------------------------------------------------
-- 6) zuweisungen : comptabilisation par delta dans agg_ma_stunden.
--    Une Zuweisung est comptée ssi elle est VERTE (règle §2.2) et que son
--    Schicht compte (ni storniert ni Ausfall). verbucht_tag/verbucht_min
--    mémorisent ce qui a été compté : le retrait utilise toujours ces valeurs
--    (fiable même si le Schicht a changé de date entre-temps).
-- ---------------------------------------------------------------------------
create or replace function public.zuweisung_verbuchung()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_gruen boolean;
  s record;
begin
  -- DELETE : retirer ce qui avait été compté, rien d'autre.
  if tg_op = 'DELETE' then
    if old.verbucht_tag is not null then
      perform public.agg_ma_stunden_delta(old.mitarbeiter_id, old.verbucht_tag, -old.verbucht_min, -1);
    end if;
    return old;
  end if;

  -- INSERT / UPDATE : recalculer la « valeur comptable » de la ligne.
  select datum, von, bis, status into s
    from public.schichten where id = new.schicht_id;
  -- Même formule que la colonne générée ist_gruen (pas encore calculée en
  -- BEFORE trigger) + condition « le Schicht compte ».
  v_gruen := new.status = 'bestaetigt'
         and new.bestaetigte_version is not null
         and new.bestaetigte_version = new.aktuelle_schicht_version
         and public.schicht_zaehlt(s.status);

  -- a) Retirer l'ancienne comptabilisation si la Zuweisung cesse d'être verte,
  --    change de Mitarbeiter OU de Schicht (Tausch §2.2 : le jour et les
  --    minutes comptabilisés doivent toujours être ceux du Schicht COURANT —
  --    sans cette condition, une Zuweisung restée verte après déplacement
  --    garderait ses heures sur l'ancienne date).
  if tg_op = 'UPDATE' and old.verbucht_tag is not null
     and (not v_gruen
          or new.mitarbeiter_id is distinct from old.mitarbeiter_id
          or new.schicht_id is distinct from old.schicht_id) then
    perform public.agg_ma_stunden_delta(old.mitarbeiter_id, old.verbucht_tag, -old.verbucht_min, -1);
    new.verbucht_tag := null;
    new.verbucht_min := null;
  end if;

  -- b) Comptabiliser la Zuweisung qui devient verte.
  if v_gruen and new.verbucht_tag is null then
    new.verbucht_tag := s.datum;
    new.verbucht_min := public.netto_minuten(s.von, s.bis);
    perform public.agg_ma_stunden_delta(new.mitarbeiter_id, new.verbucht_tag, new.verbucht_min, 1);
  end if;

  return new;
end $$;

drop trigger if exists trg_20_verbuchung on public.zuweisungen;
create trigger trg_20_verbuchung before insert or update or delete on public.zuweisungen
  for each row execute function public.zuweisung_verbuchung();

-- ---------------------------------------------------------------------------
-- 7) presence genehmigt × Zuweisung verte → statut pendeln + planungs_fall
--    (PLAN-V2.md §5, corrige le manque « Urlaub après Bestätigung »).
--    Les notifications Einsatzplaner/-leiter arrivent avec la table
--    notifications en P2 — l'événement est déjà journalisé ici.
-- ---------------------------------------------------------------------------
create or replace function public.presence_genehmigt_pruefen()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  z record;
  v_fall uuid;
begin
  -- Ne réagit qu'au PASSAGE à genehmigt (OLD n'est pas référencé sur INSERT :
  -- record non assigné dans un trigger INSERT).
  if new.status <> 'genehmigt' then
    return new;
  end if;
  if tg_op = 'UPDATE' and old.status = 'genehmigt' then
    return new;
  end if;

  for z in
    select zw.id as zuweisung_id, s.datum, s.id as schicht_id
    from public.zuweisungen zw
    join public.schichten s on s.id = zw.schicht_id
    where zw.mitarbeiter_id = new.mitarbeiter_id
      and s.datum between new.von and new.bis
      and zw.ist_gruen
  loop
    perform set_config('josan.intern', 'on', true);
    update public.zuweisungen
      set status = 'pendeln'
      where id = z.zuweisung_id;
    perform set_config('josan.intern', '', true);

    insert into public.planungs_faelle (zuweisung_id, presence_id, beschreibung, status)
    values (
      z.zuweisung_id,
      new.id,
      format('Genehmigte Abwesenheit (%s) überschneidet bestätigte Schicht am %s.',
             new.typ, to_char(z.datum, 'DD.MM.YYYY')),
      'offen'
    )
    returning id into v_fall;

    perform public.log_event(
      'planungs_fall.angelegt', 'planungs_faelle', v_fall,
      jsonb_build_object('zuweisung_id', z.zuweisung_id, 'presence_id', new.id,
                         'schicht_id', z.schicht_id, 'datum', z.datum, 'typ', new.typ)
    );
  end loop;
  return new;
end $$;

drop trigger if exists trg_60_presence_konflikt on public.presence;
create trigger trg_60_presence_konflikt after insert or update on public.presence
  for each row execute function public.presence_genehmigt_pruefen();

-- ---------------------------------------------------------------------------
-- 8) checkins : les valeurs d'un check-in CLIENT sont posées par le serveur
--    (am = now(), quelle = 'app', created_by = auth.uid()) — un Mitarbeiter ne
--    peut pas antidater son « je suis sur place » (l'écart am vs schichten.von
--    alimente le critère puenktlichkeit de la notation, §2.6). Les écritures
--    serveur (service_role / migration, jwt_rolle() null) gardent leurs
--    valeurs : rejeu d'historique possible.
-- ---------------------------------------------------------------------------
create or replace function public.checkin_basis()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  if public.jwt_rolle() is not null then
    new.am := now();
    new.quelle := 'app';
    new.created_by := auth.uid();
  end if;
  return new;
end $$;

drop trigger if exists trg_05_basis on public.checkins;
create trigger trg_05_basis before insert on public.checkins
  for each row execute function public.checkin_basis();
