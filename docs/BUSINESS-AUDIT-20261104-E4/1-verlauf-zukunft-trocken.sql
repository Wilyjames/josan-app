-- =============================================================================
-- LOT E4 · 1 · NEU-SRV-01 · TROCKEN (lecture seule) — lignes du Verlauf datées dans le futur
-- =============================================================================
-- Staging 05.11.2026 : 302 lignes quelle_key = 'verlauf', am du 25.11 au 30.11.2026,
-- toutes reprises du KV (payload.uebernommen_aus = state:eventlog_*_2026-11-2x)
-- par verlauf_uebernahme_aus_kv, écrites par les comptes de campagne
-- (p-rolle-*@josan-test.invalid, MA p-vt2609-m0x@josan-test.invalid) à l'horloge
-- avancée du banc. Prod : 0 ligne. Rien n'est écrit par ce fichier.
-- Lancement : begin transaction read only; <ce fichier>; rollback;
-- « kampagne » : l'auteur est un compte @josan-test.invalid — par akteur (uuid),
-- sinon par akteur_name (= e-mail du profil, ou nom d'une fiche MA reliée à un tel profil).
-- =============================================================================
with z as (
  select l.id, l.am, l.akteur, l.akteur_name, l.rolle, l.payload ->> 'uebernommen_aus' as quelle,
         case when l.akteur is not null
              then exists (select 1 from public.profiles p where p.id = l.akteur and p.email like '%@josan-test.invalid')
              else coalesce(l.akteur_name, '') like '%@josan-test.invalid'
                or exists (select 1 from public.profiles p where p.email like '%@josan-test.invalid'
                             and (p.email = l.akteur_name or p.name = l.akteur_name))
                or exists (select 1 from public.mitarbeiter m join public.profiles p on p.mitarbeiter_uuid = m.id
                            where m.name = l.akteur_name and p.email like '%@josan-test.invalid') end as kampagne
    from public.event_log l
   where l.quelle_key = 'verlauf' and l.am > now() + interval '5 minutes')
select jsonb_build_object(
  'zukunft', (select count(*) from z),
  'nicht_kampagne', (select count(*) from z where not z.kampagne),
  'am_von_bis', (select jsonb_build_array(min(z.am), max(z.am)) from z),
  'quellen', (select jsonb_object_agg(coalesce(s.quelle, '(direkt)'), s.n) from (select z.quelle, count(*) n from z group by 1) s),
  'autoren', (select jsonb_object_agg(coalesce(s.akteur_name, '(ohne)'), s.n) from (select z.akteur_name, count(*) n from z group by 1) s),
  'schon_archiviert', (select count(*) from public.event_log where quelle_key = 'verlauf_zukunft_archiv'),
  'sicherung_da', (select count(*) from information_schema.tables where table_schema = 'public' and table_name = 'audit_e4_verlauf_zukunft'),
  'garde', case when (select count(*) from z where not z.kampagne) > 0 then 'REFUS : une ligne n''est pas de la campagne'
                when (select count(*) from z) = 0 then 'rien à faire'
                when (select count(*) from z) > 2000 then 'REFUS : plus de 2000 lignes'
                else 'ok' end
);
-- ATTENDU (staging, 05.11.2026) : zukunft = 302, nicht_kampagne = 0, garde = ok.
-- ATTENDU (prod) : zukunft = 0, garde = « rien à faire ».
