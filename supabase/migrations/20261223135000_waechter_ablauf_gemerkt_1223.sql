-- =============================================================================
-- 20261223135000 · C2-VITESSE-SERVEUR (23.12.2026) — waechter_uhr_ticken ne recalcule plus tout le personnel quand rien n'a changé.
-- CAUSE : toutes les 5 minutes, jour et nuit, dokumente_ablauf_pruefen (étape ①) appelle mitarbeiter_planbar_setzen pour chaque Mitarbeiter
--   qui a une pièce datée. C'est l'essentiel du temps du tick, et le résultat ne change presque jamais.
-- ICI : waechter_ablauf_stempel_1223() résume TOUT ce que ce recalcul lit : personnel (fonctions, aktiv, planbar, gesperrte_funktionen),
--   types de pièces, pièces, régime des Stammdaten, trois clés, jour, et le corps des fonctions elles-mêmes. Même stempel que
--   au dernier passage complet → le recalcul est sauté. Le stempel porte aussi l'heure : un passage complet a lieu chaque heure, quoi qu'il arrive.
--   Tout le reste du passage tourne à chaque tick, comme avant : statut des pièces, alertes J-30 / J-7, cloches, journal.
-- NOUVEAU : une table technique d'une ligne par tâche (waechter_gemerkt_1223), RLS sans policy, aucun droit pour les postes.
--   Aucune donnée du métier, aucun droit existant, aucune tâche modifiés. dokumente_ablauf_pruefen passe à search_path vide.
-- INVERSE : supabase/rollback/20261223135000_waechter_ablauf_gemerkt_1223_inverse.sql (corps d'avant ; la table reste, plus personne ne la lit)
-- BANC : src/__tests__/c2-vitesse-1223/waechter-ablauf-gemerkt-pglite.test.js
-- =============================================================================

create table if not exists public.waechter_gemerkt_1223 (
  aufgabe text primary key,
  stempel text not null,
  am timestamptz not null default now()
);
alter table public.waechter_gemerkt_1223 enable row level security;
revoke all on table public.waechter_gemerkt_1223 from public, anon, authenticated;
comment on table public.waechter_gemerkt_1223 is 'Technisch: wann eine Hintergrundaufgabe zuletzt vollständig gerechnet hat und mit welchem Stand der Eingaben. Keine Fachdaten.';
do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then   -- sans classe, la remise à zéro d'usine refuserait la table
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('waechter_gemerkt_1223', 'system', 'Technischer Merker der Hintergrundaufgaben (C2-VITESSE-SERVEUR, 23.12.2026) : keine Fachdaten, entsteht von selbst neu.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;

create or replace function public.waechter_ablauf_stempel_1223()
returns text language sql stable security definer set search_path = '' as $$
  select md5(concat_ws('|',
    date_trunc('hour', now()), public.server_heute(), (now() at time zone 'Europe/Berlin')::date, public.dokument_sperrregel(),
    (select jsonb_build_array(c.value -> 'funktion.code_normalisieren', c.value -> 'plan.sperre_serveur', c.value -> 'plansperre.je_funktion')
       from public.app_config c where c.key = 'read_from'),
    (select md5(string_agg((m.id, m.funktionen, m.aktiv, m.planbar, m.gesperrte_funktionen)::text, '|' order by m.id)) from public.mitarbeiter m),
    (select md5(string_agg((t.id, t.name, t.aktiv, t.pflicht, t.voraussetzung_fuer_funktionen, t.daten)::text, '|' order by t.id)) from public.dokument_typen t),
    (select md5(string_agg((d.id, d.mitarbeiter_id, d.typ_id, d.ablauf_am)::text, '|' order by d.id)) from public.ma_dokumente d where d.deleted_at is null),
    (select md5(string_agg(p.proname || p.prosrc, '|' order by p.proname, p.oid)) from pg_catalog.pg_proc p
      where p.pronamespace = 'public'::regnamespace
        and p.proname in ('mitarbeiter_planbar_setzen', 'ma_gesperrte_funktionen', 'ma_voraussetzung_offen', 'dokument_sperrregel', 'dokument_typ_gedeckt',
                          'server_heute', 'plansperre_streng_codes', 'plan_sperre_serveur_ein', 'funktions_code', 'funktion_code_normalisieren_ein',
                          'funktions_alte_schreibweisen', 'als_array'))));
$$;
revoke all on function public.waechter_ablauf_stempel_1223() from public, anon, authenticated;
grant execute on function public.waechter_ablauf_stempel_1223() to service_role;

CREATE OR REPLACE FUNCTION public.dokumente_ablauf_pruefen()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  r        record;
  v_tage   int;
  w        int;
  v_alerts int := 0;
  v_ev     bigint;
  v_ma_gesehen uuid[] := '{}';   -- PERF 30.11.2026 (20261130030000) : les Mitarbeiter déjà réévalués dans CE passage
  v_stempel text := public.waechter_ablauf_stempel_1223();   -- 20261223135000 : tout ce que planbar lit, plus l'heure
  v_gleich  boolean := coalesce((select g.stempel = v_stempel from public.waechter_gemerkt_1223 g where g.aufgabe = 'ablauf'), false);
begin
  -- DROITS-FUITES Ma-2 (06.11.2026), T4 Ma-6 : le texte de l'Einsatzleiter ne nomme JAMAIS le type.
  -- SANTE-PROD S1 (d) (06.11.2026) : la cloche du bureau ne double plus celle du navigateur.
  for r in
    select d.id, d.mitarbeiter_id, d.ablauf_am, d.typ_id, t.warnung_tage, t.name as typ_name,
           coalesce(nullif(d.source_key, ''), d.id::text) as kv_id,          -- SANTE-PROD S1 (d) : l'id du KV
           case when jsonb_typeof(d.daten -> 'ablaufAm') = 'string' then d.daten ->> 'ablaufAm' end as kv_ablauf
    from public.ma_dokumente d
    join public.dokument_typen t on t.id = d.typ_id
    where d.deleted_at is null
  loop
    -- 1) Rafraîchir le snapshot du status (le temps a pu passer).
    update public.ma_dokumente
      set status = public.dokument_status_wert(r.ablauf_am, r.warnung_tage)
      where id = r.id
        and status is distinct from public.dokument_status_wert(r.ablauf_am, r.warnung_tage);

    if r.ablauf_am is null then
      continue;
    end if;
    v_tage := r.ablauf_am - (now() at time zone 'Europe/Berlin')::date;   -- décision n°32 (11.11.2026) : le jour de BERLIN, comme le reste du tick

    -- 2) Alertes J-30 / J-7 (chaque palier une seule fois par document).
    for w in select unnest(r.warnung_tage) loop
      if v_tage = w then
        v_ev := public.log_event('dokument.ablauf_warnung', 'ma_dokumente', r.id,
          jsonb_build_object('tage', w, 'ablauf_am', r.ablauf_am),
          'dokument_warnung:' || r.id::text || ':' || w::text);
        if v_ev is not null then   -- pas déjà émis
          insert into public.erinnerungen (typ, ref_tabelle, ref_id, naechste_am, stufe, eskalation_rolle)
          values ('dokument_ablauf', 'ma_dokumente', r.id, r.ablauf_am::timestamptz,
                  case when w >= 30 then 1 else 2 end, 'teamleiter');
          -- SANTE-PROD S1 (d) : le bureau, sous la clé de SA cloche (dok-ablauf:<id KV>:<ablaufAm>:<palier>,
          -- verwaltung/repository.js:2658), et seulement si elle n'est pas déjà posée — jamais un jumeau.
          perform set_config('josan.intern', 'on', true);
          insert into public.notifications as n
            (empfaenger_id, an, typ, prioritaet, titel, text, ziel, ref_tabelle, ref_id, quelle_id, absender_id)
          select e, 'dispo:verwaltung', 'dokument_ablauf', 'wichtig'::public.notification_prioritaet,
                 'Dokument läuft ab', r.typ_name || ' läuft in ' || w || ' Tagen ab.',   -- le texte de 120510 ①, inchangé
                 '{"view":"dokumente"}'::jsonb, 'ma_dokumente', r.id,
                 left('dok-ablauf:' || r.kv_id || ':' || coalesce(nullif(r.kv_ablauf, ''), r.ablauf_am::text) || ':' || w::text, 160),
                 null
            from public.glocke_empfaenger('dispo:verwaltung') e
          on conflict (empfaenger_id, quelle_id) where quelle_id is not null do nothing;
          perform set_config('josan.intern', '', true);
          perform public.benachrichtige_rolle('einsatzleiter', 'dokument_ablauf', 'wichtig',
            'Dokument läuft ab', 'Ein Nachweis läuft in ' || w || ' Tagen ab.',
            'ma_dokumente', r.id);
          v_alerts := v_alerts + 1;
        end if;
      end if;
    end loop;

    -- 3) Réévaluer le planbar (couvre le cas « expiré par écoulement du temps »).
    -- PERF 30.11.2026 (20261130030000) : UNE fois par Mitarbeiter et par passage, à sa PREMIÈRE pièce datée,
    -- là où le premier appel avait lieu. Les appels suivants ne changeaient rien : planbar ne lit ni le statut
    -- ni ce que ce passage écrit (cloches, journal, erinnerungen), now() est celui de la transaction, et après
    -- le premier appel planbar / gesperrte_funktionen sont déjà à la valeur recalculée. Le déclencheur
    -- trg_60_planbar d'une pièce dont le statut change reste tel quel.
    -- 20261223135000 : rien de ce que planbar lit n'a changé depuis le dernier passage complet → le recalcul rendrait la même valeur.
    if not v_gleich and (r.mitarbeiter_id is null or not (r.mitarbeiter_id = any (v_ma_gesehen))) then
      perform public.mitarbeiter_planbar_setzen(r.mitarbeiter_id);
      if r.mitarbeiter_id is not null then
        v_ma_gesehen := v_ma_gesehen || r.mitarbeiter_id;
      end if;
    end if;
  end loop;

  -- le stempel d'AVANT le passage : si ce passage (ou un autre poste) a changé quelque chose, le prochain recalcule
  if not v_gleich and v_stempel is not null then
    insert into public.waechter_gemerkt_1223 as g (aufgabe, stempel, am) values ('ablauf', v_stempel, now())
    on conflict (aufgabe) do update set stempel = excluded.stempel, am = excluded.am;
  end if;
  return jsonb_build_object('alerts', v_alerts);
end $function$;
