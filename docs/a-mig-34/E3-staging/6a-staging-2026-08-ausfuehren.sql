-- =============================================================================
-- LOT E3 · 6a · STAGING SEULEMENT · AUSFÜHREN — 2026-08 aligné sur le KV (offen)
-- =============================================================================
-- Décision du propriétaire (05.11.2026, ~03:40) : « Staging 2026-08 « geschlossen »
-- hors KV : ALIGNER sur les données (staging seulement, trace Verlauf) ».
-- Fait, dans UNE transaction :
--  ① garde : la ligne doit être EXACTEMENT celle de l'Übernahme L.8 (SEMIS-213,
--     daten NULL, geschlossen) et le KV ne doit pas porter 2026-08 — sinon
--     exception, rien n'est écrit (en prod la ligne n'existe pas → refus) ;
--  ② sauvegarde de la ligne entière : public.audit_e3_monat_2026_08_sicherung
--     (sans droit client) ;
--  ③ status = 'offen' + motif de réouverture (contrainte « Rouvrir n'est jamais
--     en silence ») ;
--  ④ trace : monatsabschluss_verlauf (aktion wiedergeoeffnet) + Verlauf
--     (verlauf_schreiben, lohn_monat_wieder_geoeffnet, idempotent) ;
--  ⑤ contrôle : la ligne est offen ; baustelle_lohnmonate_gesperrt() et papierkorb_plan_monat_zu() ne la comptent plus (elles lisent status = geschlossen).
-- Rejouable : la garde ① refuse un second passage (status n'est plus geschlossen).
-- Retour : 6a-staging-2026-08-rollback.sql
-- v2 A.mig 14.11.2026 : + ligne tabellen_klassen (system) pour la table de sauvegarde ; reste INCHANGÉ (original : docs/BUSINESS-AUDIT-20261104-E3/).
-- =============================================================================
begin;
do $$
declare v_grund constant text := 'AUD-BACK-G6-009 · Lot E3 (05.11.2026, Entscheid des Inhabers) : Übernahme L.8 (SEMIS-213) ohne Eintrag im KV state:monatsabschluss — an den KV angeglichen (offen).';
begin
  -- ①
  if not exists (select 1 from public.monatsabschluesse m
                  where m.kanal = 'baustelle' and m.monat = '2026-08' and m.status = 'geschlossen'
                    and m.daten is null and coalesce(m.notiz, '') like 'SEMIS-213%') then
    raise exception 'E3-6a : Zeile 2026-08 (SEMIS-213, geschlossen, ohne daten) nicht gefunden — nichts geändert (Staging ? schon angeglichen ?)';
  end if;
  if exists (select 1 from public.app_state a where a.key = 'state:monatsabschluss'
              and jsonb_typeof(a.value::jsonb) = 'object' and (a.value::jsonb) ? '2026-08') then
    raise exception 'E3-6a : der KV führt 2026-08 — dann ist die Zeile nicht « hors KV » ; nichts geändert';
  end if;
  -- ②
  create table if not exists public.audit_e3_monat_2026_08_sicherung (
    kanal text not null, monat text not null, zeile jsonb not null, am timestamptz not null default now(),
    primary key (kanal, monat));
  alter table public.audit_e3_monat_2026_08_sicherung enable row level security;
  revoke all on public.audit_e3_monat_2026_08_sicherung from public, anon, authenticated;
  -- v2 (A.mig, 14.11.2026) : la classe dans la MÊME transaction que la table (règle du propriétaire ;
  -- sans elle : sonde SANS_CLASSE = 1 et wiederherstellung_tabellen() refuse « Nicht klassierte Tabellen »).
  insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
  values ('audit_e3_monat_2026_08_sicherung', 'system', 'Audit E3 6a (05.11.2026, Entscheid des Inhabers ; gespielt 14.11) : Sicherung der Zeile monatsabschluesse 2026-08, NUR Staging. System, se garde.', null)
  on conflict (tabelle) do nothing;
  insert into public.audit_e3_monat_2026_08_sicherung (kanal, monat, zeile)
  select m.kanal::text, m.monat, to_jsonb(m) from public.monatsabschluesse m
   where m.kanal = 'baustelle' and m.monat = '2026-08'
  on conflict (kanal, monat) do nothing;
  -- ③
  update public.monatsabschluesse
     set status = 'offen', wiedergeoeffnet_grund = v_grund, wiedergeoeffnet_am = now(),
         wiedergeoeffnet_von_name = 'Koordination (Audit E3)'
   where kanal = 'baustelle' and monat = '2026-08' and status = 'geschlossen' and daten is null;
  -- ④
  insert into public.monatsabschluss_verlauf (kanal, monat, aktion, akteur_name, akteur, erzwungen, grund, ts)
  values ('baustelle', '2026-08', 'wiedergeoeffnet', 'Koordination (Audit E3)', null, false, v_grund, now());
  perform public.verlauf_schreiben(
    p_aktion => 'lohn_monat_wieder_geoeffnet', p_domaene => 'lohn', p_akteur_name => 'Koordination (Audit E3)',
    p_rolle => null, p_ref => '2026-08', p_vorher => 'geschlossen', p_nachher => 'offen', p_grund => v_grund,
    p_datei_ids => null, p_details => jsonb_build_object('kanal', 'baustelle', 'quelle', 'Übernahme L.8 SEMIS-213',
      'sicherung', 'public.audit_e3_monat_2026_08_sicherung', 'befund', 'AUD-BACK-G6-009'),
    p_demo => false, p_idempotenz_key => 'audit-e3-6a-staging-2026-08');
  -- ⑤
  if (select status::text from public.monatsabschluesse where kanal = 'baustelle' and monat = '2026-08') <> 'offen' then
    raise exception 'E3-6a : Kontrolle — 2026-08 ist nicht offen';
  end if;
end $$;
select jsonb_build_object(
  'zeile_2026_08', (select to_jsonb(m) - 'daten' from public.monatsabschluesse m where m.kanal = 'baustelle' and m.monat = '2026-08'),
  'geschlossene_monate', (select jsonb_agg(m.monat order by m.monat) from public.monatsabschluesse m where m.kanal = 'baustelle' and m.status = 'geschlossen'),
  'gesichert', (select count(*) from public.audit_e3_monat_2026_08_sicherung));
commit;
