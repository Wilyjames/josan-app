-- =============================================================================
-- M2.chef-serveur-2 · 11.11.2026 · AUS-06 (audit M2.audit-serveur, ancien constat
-- BUG-HUNTER SIM5 DROITS-ATTENDUS 1.1) — LE « else … true » D'app_state_lesbar.
-- =============================================================================
-- CONSTAT : app_state_lesbar (dernière définition : 20261103180000 ⑥, l.450-452)
--  finit par coalesce(ma_lese_urteil, ma_lesen_urteil, lese_urteil, TRUE) : une
--  clé qu'aucune matrice ne nomme est lisible par TOUT profil Dispo (le MA a sa
--  liste blanche depuis S1). Toute clé NOUVELLE naît donc ouverte.
--
-- MESURE (banc PGlite, droits de prod rollenrechte-produktion.json, 15 profils,
--  179 clés = littéraux de src/ ∪ schreibmatrix ∪ Ergänzung ∪ lesematrix) :
--  le « true » final décide pour 97 clés, les MÊMES pour les 15 profils.
--  · state:statistik et state:dossiers NE passent PAS par ce « true » : elles ont
--    leur ligne de lesematrix (S1, armée) et FG/UK/KS/Mat les lisent PAR DROIT
--    (dokumentation.select, schreiben.meldungen ; schreiben.dossier,
--    ansicht.bilanz) — écrans Dokumentation (dokumentation/repository.js:466),
--    Lage/Bilanz (smart/hooks.js useDossiers). Lecture légitime, intouchée.
--  · state:koordination passe par ce « true » ; ses lecteurs légitimes chez ces
--    quatre profils : Aufgaben (ansicht.todos, koordination/repository.js),
--    Datencenter (datencenter/repository.js:202), cascade (plan.write).
--
-- CE QUE CE FICHIER POSE (rejouable ; aucune donnée métier touchée) :
--  ① app_state_lese_rest (muster, permission, notiz) : les clés mesurées, en 73
--    motifs (familles en « * » ; les noms « à point » cités en commentaire dans
--    src/ ne sont pas des clés), permission '*' = tout profil Dispo (= aujourd'hui) ;
--    state:koordination nommée par ses droits de domaine.
--  ② app_state_lese_rest_recht(p_key) : la permission de la ligne (null = aucune).
--  ③ app_state_lese_rest_urteil(p_key) : null si l'interrupteur est AUS ou hors
--    session Dispo (MA, service, anonyme : inchangés) ; sinon '*' → true,
--    droits → app_state_lese_recht, AUCUNE ligne → FALSE.
--  ④ GREFFE de app_state_lesbar (pg_get_functiondef + replace, motif exact une
--    fois) : un argument de plus dans le coalesce générique, avant le « true ».
--
-- INTERRUPTEUR : app_config.read_from["app_state.lesbar_ohne_else"] = 'ein'.
--  AUS (absent) = mot pour mot comme aujourd'hui. Fiche :
--  docs/schalter/app-state-lesbar-ohne-else.md (requête de contrôle avant EIN).
-- Bancs : src/__tests__/m2-audit-serveur/aus-06-08-anciens-constats.test.js
-- ROLLBACK :
--   update public.app_config set value = value - 'app_state.lesbar_ohne_else' where key = 'read_from';
--   -- (complet) remettre le corps : create or replace … avec
--   --   replace(pg_get_functiondef, ', public.app_state_lese_rest_urteil(p_key) /* 20261111429500 AUS-06 */', '')
--   drop function if exists public.app_state_lese_rest_urteil(text), public.app_state_lese_rest_recht(text);
--   drop table if exists public.app_state_lese_rest;
--   delete from public.tabellen_klassen where tabelle = 'app_state_lese_rest';
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create table if not exists public.app_state_lese_rest (
  muster     text primary key,
  permission text not null,
  notiz      text
);
comment on table public.app_state_lese_rest is
  'AUS-06 (20261111429500) : les clés que seul le « true » final d''app_state_lesbar ouvrait (mesure 11.11.2026). permission ''*'' = tout profil Dispo ; sinon droits a|b|c (rechte_katalog). Ne joue que sous read_from["app_state.lesbar_ohne_else"] = ''ein'' ; une clé sans ligne (ni ici ni dans les matrices) est alors fermée à la Dispo.';
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key) values
  ('app_state_lese_rest', 'referenz',
   'AUS-06 (11.11.2026) : les cles que seul le true final de app_state_lesbar ouvrait, et leurs droits. Reglage, survit a la sortie d usine.', null)
on conflict (tabelle) do nothing;
alter table public.app_state_lese_rest enable row level security;
revoke all on table public.app_state_lese_rest from public, anon, authenticated;
grant select, insert, update, delete on table public.app_state_lese_rest to service_role;

insert into public.app_state_lese_rest (muster, permission, notiz)
select m, '*', 'AUS-06 11.11.2026 : mesurée ouverte à tout profil Dispo (else true) ; inchangée.'
  from unnest(array[
    'app:aufgabenfilter', 'app:berichtleser', 'app:demoglobal', 'app:modulnav*', 'app:ui', 'app:uk-bedarf*',
    'chat:konv:*', 'file:*', 'foto:*', 'geo:*', 'geoadr:*', 'route:*', 'retest:*',
    'plan:index', 'plan:praesenz:*', 'plan:week:*',
    'state:abschluss', 'state:anschlaege', 'state:anschlag_lesungen', 'state:anwesen', 'state:auditmappen',
    'state:aufgabenerinnerung*', 'state:bareme', 'state:baustelle_delete_audit', 'state:baustellenfotos',
    'state:baustellenfotos_papierkorb', 'state:brett', 'state:brettack', 'state:chatindex', 'state:conf',
    'state:conf2', 'state:dateien_archiv', 'state:dateien_status', 'state:datencenter', 'state:distanzmatrix',
    'state:dokumentation_regeln', 'state:dokumente', 'state:dokumentkatalog', 'state:dokumentregister',
    'state:dokumentregister_zeiger', 'state:durchfuehrung', 'state:elkontrolle', 'state:erinner',
    'state:fahrgemeinschaft*', 'state:fileindex', 'state:hinweise', 'state:ist', 'state:ketten', 'state:lehren',
    'state:ln', 'state:ln_postfach', 'state:lnanfragen', 'state:lnklaerung', 'state:material*', 'state:msgs',
    'state:nachfassen', 'state:nachtraege', 'state:nichtkonformitaeten', 'state:notifstatus', 'state:notifv2',
    'state:planungsfaelle', 'state:psaq', 'state:qm_freigaben', 'state:sakrakanal', 'state:sentinelle',
    'state:showroom', 'state:steuerfaelle', 'state:team-unterweisungen', 'state:verf', 'state:wa',
    'state:warueck', 'state:weeks', 'state:woerterbuch']) m
on conflict (muster) do nothing;

insert into public.app_state_lese_rest (muster, permission, notiz) values
  ('state:koordination',
   'ansicht.todos|ansicht.todosall|ansicht.koord|ansicht.ziele|ansicht.ueberwachung|ansicht.berichte|schreiben.koordination|ansicht.datencenter|ansicht.lage|ansicht.bilanz|schreiben.dossier|plan.write|config.write|sonder.werksreset',
   'AUS-06 11.11.2026 : Aufgaben/Koordination, Berichte, Datencenter (berichte), Lage/Bilanz (dossiers → Koordination), cascade (plan.write), Werksreset/Demo. Mesure : les 15 profils de prod en portent au moins un.')
on conflict (muster) do nothing;

-- ② ---------------------------------------------------------------------------
create or replace function public.app_state_lese_rest_recht(p_key text)
returns text
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select r.permission
    from public.app_state_lese_rest r, (select public.app_state_grundschluessel(p_key) as k) g
   where r.muster = g.k
      or (right(r.muster, 1) = '*' and left(g.k, length(r.muster) - 1) = left(r.muster, length(r.muster) - 1))
   order by (r.muster = g.k) desc, length(r.muster) desc
   limit 1;
$$;
revoke all on function public.app_state_lese_rest_recht(text) from public, anon, authenticated;
grant execute on function public.app_state_lese_rest_recht(text) to service_role;
comment on function public.app_state_lese_rest_recht(text) is
  'AUS-06 (20261111429500) : la permission de app_state_lese_rest pour la clé (exacte, sinon le plus long « * ») ; null = aucune ligne.';

-- ③ ---------------------------------------------------------------------------
create or replace function public.app_state_lese_rest_urteil(p_key text)
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_drole text;
  v_recht text;
begin
  if coalesce((select c.value ->> 'app_state.lesbar_ohne_else' from public.app_config c
                where c.key = 'read_from' and jsonb_typeof(c.value) = 'object'), '') <> 'ein' then
    return null;   -- AUS : muet, le « true » d'aujourd'hui décide
  end if;
  v_drole := public.app_state_drole();
  if v_drole is null or not exists (select 1 from public.app_state_dispo_profil d where d.drole = v_drole) then
    return null;   -- hors session Dispo (MA, service, anonyme) : inchangé
  end if;
  v_recht := public.app_state_lese_rest_recht(p_key);
  if v_recht is null then return false; end if;
  if v_recht = '*' then return true; end if;
  return public.app_state_lese_recht(v_recht);
end;
$$;
revoke all on function public.app_state_lese_rest_urteil(text) from public, anon, authenticated;
grant execute on function public.app_state_lese_rest_urteil(text) to service_role;
comment on function public.app_state_lese_rest_urteil(text) is
  'AUS-06 (20261111429500) : null si read_from["app_state.lesbar_ohne_else"] <> ''ein'' ou hors session Dispo ; sinon la ligne de app_state_lese_rest (''*'' → true, droits → app_state_lese_recht), aucune ligne → false.';

-- ④ ---------------------------------------------------------------------------
do $do$
declare
  v_def  text := (select pg_get_functiondef(to_regprocedure('public.app_state_lesbar(text)')));
  v_alt  text := 'public.app_state_lese_urteil(p_key), true) end;';
  v_neu  text := 'public.app_state_lese_urteil(p_key), public.app_state_lese_rest_urteil(p_key) /* 20261111429500 AUS-06 */, true) end;';
  v_n    int;
begin
  if v_def is null then
    raise notice 'AUS-06 : app_state_lesbar fehlt in dieser Welt, unveraendert';
    return;
  end if;
  if position('/* 20261111429500 AUS-06 */' in v_def) > 0 then return; end if;   -- rejouable
  -- WELTEN (comme S1 ⑥) : une base qui ne porte pas la forme S1 (bancs « sans r35 / sans S1 ») : NOTICE.
  if position('public.app_state_ma_lesen_urteil(p_key)' in v_def) = 0 then
    raise notice 'AUS-06 : app_state_lesbar unveraendert (diese Welt traegt nicht die Fassung 20261103180000)';
    return;
  end if;
  v_n := (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt);
  if v_n <> 1 then
    raise exception 'AUS-06 : motif de app_state_lesbar trouvé % fois (attendu 1)', v_n;
  end if;
  execute replace(v_def, v_alt, v_neu);
end
$do$;
grant execute on function public.app_state_lesbar(text) to authenticated, service_role;
