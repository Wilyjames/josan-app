-- =============================================================================
-- LOT E3 · 6a · STAGING SEULEMENT · TROCKEN (lecture seule) — 2026-08 « geschlossen » hors KV
-- =============================================================================
-- D'où vient « geschlossen » : la ligne public.monatsabschluesse (baustelle,
-- 2026-08), status geschlossen, erzwungen, daten NULL, notiz « SEMIS-213 —
-- Semis de vérification, darf gelöscht werden », posée le 12.09.2026 par
-- l'Übernahme L.8 (20260912220000). Le KV state:monatsabschluss ne porte que
-- 2026-09 et 2026-10 ; monatsabschluss_kv_eintraege idem (miroir du KV).
-- La ligne verrouille côté serveur : baustelle_lohnmonate_gesperrt() et
-- papierkorb_plan_monat_zu() (lu le 05.11.2026). monatsabschluss_kennzahlen
-- (16 lignes 2026-08) et monatsabschluss_verlauf (1 ligne « geschlossen »)
-- restent (historique). Prod : 0 ligne monatsabschluesse → rien à faire.
-- Lancement : begin transaction read only; <ce fichier>; rollback;
-- =============================================================================
select jsonb_build_object(
  'zeile_2026_08', (select to_jsonb(m) - 'daten' from public.monatsabschluesse m where m.kanal = 'baustelle' and m.monat = '2026-08'),
  'kv_hat_2026_08', (select (a.value::jsonb) ? '2026-08' from public.app_state a where a.key = 'state:monatsabschluss'),
  'kv_monate', (select jsonb_agg(k order by k) from public.app_state a,
                 jsonb_object_keys(case when jsonb_typeof(a.value::jsonb) = 'object' then a.value::jsonb else '{}' end) k
                where a.key = 'state:monatsabschluss'),
  'kv_eintraege_2026_08', (select count(*) from public.monatsabschluss_kv_eintraege where eintrag_id = '2026-08'),
  'geschlossene_monate', (select jsonb_agg(m.monat order by m.monat) from public.monatsabschluesse m where m.kanal = 'baustelle' and m.status = 'geschlossen'),
  'schon_gesichert', (select count(*) from information_schema.tables where table_schema = 'public' and table_name = 'audit_e3_monat_2026_08_sicherung'),
  'wuerde_aendern', (select count(*) from public.monatsabschluesse m
                      where m.kanal = 'baustelle' and m.monat = '2026-08' and m.status = 'geschlossen'
                        and m.daten is null and coalesce(m.notiz, '') like 'SEMIS-213%')
);
-- ATTENDU (staging, 05.11.2026) : wuerde_aendern = 1, kv_hat_2026_08 = false,
-- kv_eintraege_2026_08 = 0, geschlossene_monate contient 2026-08.
