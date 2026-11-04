-- =============================================================================
-- AUDIT 04.11.2026 · LOT B · AUD-D10-306 · AUD-BACK-G6-009 · AUD-BACK-G6-007 —
-- ÜBERHANG DER SPIEGELTABELLEN : ARCHIVIEREN, NIE LÖSCHEN.
-- =============================================================================
-- BEFUND (nur lesend, 04.11.2026, Management-API in read-only-Transaktion) :
--  · fahrzeuge : Staging 56 Zeilen, davon 41 imp-* (Rezept-Import 20.07) ohne
--    daten (unterwegs 21, verfuegbar 15, stillgelegt 5) — im Bildschirm
--    unsichtbar (der Fuhrpark liest den KV), aber die Kraftstoff-Liste des
--    Tabellen-Backends (src/modules/kraftstoff/repository.js:2481, status
--    <> stillgelegt) böte 36 Geisterfahrzeuge an. Prod : 48 Zeilen, 0 imp-*
--    ohne daten (nichts zu tun). Keine Zeile wird von einer anderen Tabelle
--    benötigt, die geändert würde (nur status wechselt).
--  · monatsabschluesse : Staging 4 Zeilen bei 2 Monaten im KV ; 2026-07
--    (offen) und 2026-08 (geschlossen) aus der Übernahme L.8, ohne daten.
--    Prod : 0 Zeilen.
--  · kaskaden : Staging 36 Zeilen bei 21 im KV, 21 Spiegel-Fehler 23505
--    kaskaden_offen_unik am 29.10. Die URSACHE ist seit 20261031020000
--    (fix_kvs_kaskaden_alle_eintraege) behoben : kvs_kaskaden_paritaet auf
--    Staging UND Prod heute abweichend 0, offen_ohne_kv 0, fehler_24h 0, keine
--    doppelt offene id. Der Überhang (15 Staging, 9 Prod) ist die HISTORIE
--    geschlossener Absichten, die der KV-Archiv (bis 20) schon abgeschnitten
--    hat — gewollt (« Historien-Spiegel ») ; er wird nur verzeichnet.
--
-- WAS :
--  ① public.audit_b_ueberhang — eine Zeile je betroffener Tabellenzeile :
--     tabelle, zeilen_id, die GANZE Zeile (to_jsonb), die Maßnahme, am.
--  ② fahrzeuge imp-* ohne daten, status <> stillgelegt : gesichert, dann
--     status = 'stillgelegt' (archiviert : kein Bildschirm bietet sie mehr an ;
--     die Zeile bleibt, ihre Verweise bleiben).
--  ③ monatsabschluesse ohne daten (Übernahme L.8, Monat nicht im KV) : NUR
--     verzeichnet (massnahme 'markiert'). Ihr status bleibt : 2026-08
--     « geschlossen » sperrt auf Staging serverseitig (papierkorb_plan_monat_zu,
--     r34 Lohnmonat) einen Monat, den der KV nicht führt — ihn zu öffnen ist
--     eine Entscheidung über einen Lohnmonat (VORSCHLAG im Bericht des Lots).
--  ④ kaskaden ohne Eintrag im KV, geschlossen : NUR verzeichnet ('historie').
--
-- NICHT GEÄNDERT : kein DELETE, keine Funktion, kein Spiegel, keine Policy,
--  kein Recht, der KV. Rejouierbar (on conflict do nothing ; ② nur auf
--  status <> stillgelegt).
--
-- ROLLBACK :
--   update public.fahrzeuge f set status = (u.zeile ->> 'status')::public.fahrzeug_status
--     from public.audit_b_ueberhang u where u.tabelle = 'fahrzeuge' and u.massnahme = 'stillgelegt'
--      and f.id::text = u.zeilen_id;
--   drop table if exists public.audit_b_ueberhang;
-- Bank : src/__tests__/audit-b/b-spiegel-ueberhang-pglite.test.js
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create table if not exists public.audit_b_ueberhang (
  tabelle    text not null,
  zeilen_id  text not null,
  zeile      jsonb not null,
  massnahme  text not null check (massnahme in ('stillgelegt', 'markiert', 'historie')),
  grund      text,
  am         timestamptz not null default now(),
  primary key (tabelle, zeilen_id)
);
alter table public.audit_b_ueberhang enable row level security;
revoke all on public.audit_b_ueberhang from public, anon, authenticated;
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key) values
  ('audit_b_ueberhang', 'system', 'Audit Lot B 04.11.2026 : copie des lignes en surplus des tables miroir (fahrzeuge imp-*, monatsabschluesse L.8, historique kaskaden), archivées au lieu d être supprimées. Système, se garde.', null)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung, quelle_key = excluded.quelle_key;
comment on table public.audit_b_ueberhang is
  'AUD-D10-306 / AUD-BACK-G6-009 / AUD-BACK-G6-007 (04.11.2026) : Überhang der Spiegeltabellen, gesichert statt gelöscht (ganze Zeile, Maßnahme).';

-- ② ---------------------------------------------------------------------------
insert into public.audit_b_ueberhang (tabelle, zeilen_id, zeile, massnahme, grund)
select 'fahrzeuge', f.id::text, to_jsonb(f), 'stillgelegt', 'imp-* (Import 20.07) ohne daten, nicht im KV'
  from public.fahrzeuge f
 where f.source_key like 'imp-%' and f.daten is null and f.status <> 'stillgelegt'
on conflict (tabelle, zeilen_id) do nothing;

update public.fahrzeuge f set status = 'stillgelegt'
  from public.audit_b_ueberhang u
 where u.tabelle = 'fahrzeuge' and u.massnahme = 'stillgelegt' and u.zeilen_id = f.id::text
   and f.daten is null and f.status <> 'stillgelegt';

-- ③ ---------------------------------------------------------------------------
insert into public.audit_b_ueberhang (tabelle, zeilen_id, zeile, massnahme, grund)
select 'monatsabschluesse', m.kanal::text || ':' || m.monat, to_jsonb(m), 'markiert',
       'Übernahme L.8 ohne daten, Monat nicht im KV state:monatsabschluss'
  from public.monatsabschluesse m
 where m.daten is null
   and not exists (select 1 from public.app_state a
                    where a.key = 'state:monatsabschluss' and public.kv_lesbar(a.value, 'objekt')
                      and (a.value::jsonb) ? m.monat)
on conflict (tabelle, zeilen_id) do nothing;

-- ④ ---------------------------------------------------------------------------
insert into public.audit_b_ueberhang (tabelle, zeilen_id, zeile, massnahme, grund)
select 'kaskaden', k.id::text, to_jsonb(k), 'historie', 'geschlossene Absicht, vom KV-Archiv (bis 20) abgeschnitten'
  from public.kaskaden k
 where not k.offen and k.daten is not null
   and not exists (select 1 from public.app_state a, jsonb_array_elements(a.value::jsonb) t(e)
                    where a.key = 'state:kaskade_journal' and public.kv_lesbar(a.value, 'liste')
                      and jsonb_typeof(t.e) = 'object'
                      and 'kv:' || (t.e ->> 'id') || '|' || coalesce(t.e ->> 'begonnenAm', '') = k.source_key)
on conflict (tabelle, zeilen_id) do nothing;
