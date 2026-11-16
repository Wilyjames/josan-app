-- =============================================================================
-- AUDIT 05.11.2026 · LOT E3 · AUD-BACK-G6-006 — zuweisungen : DER ENTSCHEID DES
-- INHABERS STEHT AN DER TABELLE ; DIE UMSTELLUNG BLEIBT OFFEN (Gründe, Plan).
-- =============================================================================
-- ENTSCHEID (05.11.2026) : « zuweisungen : BASCULER déclencheurs/droits vers
--  schicht_zeilen (bancs, pas de double heures/cloches), puis mettre
--  zuweisungen à l'arrêt ; staging d'abord ; aucune suppression. »
--
-- GEMESSEN (nur lesend, 05.11.2026) : zuweisungen Staging 1 Zeile (12.09.),
--  Prod 0 ; agg_ma_stunden 0 / 0 ; 11 Trigger an zuweisungen (verbuchung,
--  benachrichtigung, ln_anfordern, chat_team(_del), deadline_reset, basis,
--  spalten_check, created_by, updated_at, audit), 4 an schicht_zeilen (nur
--  spalten_check, created_by, updated_at, audit) ; 26 Funktionen lesen
--  zuweisungen, darunter RLS-Helfer anderer Tabellen (ist_kollege,
--  ist_im_gleichen_schicht, ist_eigene_zuweisung, hat_zuweisung_auf_baustelle,
--  ist_sakra_auf_schicht_key, ln_zustaendig) ; zuweisungen in
--  supabase_realtime ; kein Client-Schreiber (nur bestaetigung/repository.js
--  zuweisungIdFinden liest), Schreiber : backfill (service_role) und die
--  RPCs schicht_bestaetigen/_ablehnen/_pendeln, woche_bestaetigen,
--  zuweisung_antwort_anwenden (security definer).
--
-- WARUM NICHT UMGESTELLT (Bericht E3) : die Stunden, Glocken, LN-Anforderungen
--  und Chat-Teams entstehen HEUTE auf den KV-Wegen des Clients (Bestätigung,
--  Lohn, LN, Chat). Dieselben vier Trigger an schicht_zeilen zu hängen, zündet
--  sie bei jeder Planspeicherung NEBEN diesen Wegen : zwei Stunden, zwei
--  Glocken, zwei LN-Anfragen je Schicht — genau das, was der Entscheid
--  verbietet. Eine Umstellung ohne Doppel verlangt, zuerst den KV-Weg jeder
--  Familie stillzulegen (Client, App.jsx — außerhalb dieses Lots) und die
--  RLS-Helfer auf schicht_zeilen umzuschreiben (Leserechte vieler Bildschirme).
--  Das ist nicht ohne Risiko beweisbar in diesem Lot. Stilllegen (REVOKE
--  Schreibrecht) folgt dem Entscheid erst NACH der Umstellung ; db-test (A–R)
--  schreibt zuweisungen als App-Rolle und prüft diese Trigger.
--
-- WAS : nur der Stand am COMMENT (die Sätze von 20261104120600 bleiben
--  enthalten, ihre Bank prüft sie).
-- NICHT GEÄNDERT : keine Zeile, kein Trigger, keine Policy, kein Recht.
-- ROLLBACK : den COMMENT von 20261104120600 erneut setzen.
-- Bank : src/__tests__/audit-b/b-zuweisungen-stand-pglite.test.js (unverändert grün)
-- =============================================================================
comment on table public.zuweisungen is
  'STAND 05.11.2026 (AUD-BACK-G6-006) : NICHT vom Kern gespeist — plan_woche_schreiben_kern schreibt schicht_zeilen ; '
  'zuweisungen ist praktisch leer (Prod 0, Staging 1). Leser : bestaetigung/repository.js zuweisungIdFinden (null → KV), '
  'backfill, schicht_bestaetigen/_ablehnen/_pendeln ; 12 Trigger (Verbuchung, Glocken, LN, Chat-Team) und RLS-Helfer (ist_kollege …). '
  'Entscheid des Inhabers 05.11.2026 : Trigger/Rechte auf schicht_zeilen umstellen, dann stilllegen, nichts löschen. '
  'Umstellung Entscheid offen (Lot E3) : erst die KV-Wege (Stunden, Glocken, LN, Chat) stilllegen, sonst doppelte Stunden/Glocken.';
