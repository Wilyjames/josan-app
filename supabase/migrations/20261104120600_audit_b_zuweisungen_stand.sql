-- =============================================================================
-- AUDIT 04.11.2026 · LOT B · AUD-BACK-G6-006 — zuweisungen : LEER, ABER NICHT
-- OHNE LESER. DER STAND WIRD AN DER TABELLE GESAGT.
-- =============================================================================
-- BEFUND : zuweisungen trägt Staging 1 Zeile, Prod 0 (gelesen 04.11.2026) bei
--  ~2700 Planzeilen ; der Kern plan_woche_schreiben_kern schreibt nur
--  schicht_zeilen. Leser gibt es (grep src/ + supabase/functions) :
--  src/modules/bestaetigung/repository.js:300 (zuweisungIdFinden, Tabellen-
--  Backend der Bestätigung ; null → « RPC übersprungen », der KV bleibt die
--  Wahrheit), supabase/functions/backfill/index.ts:1118, die RPCs
--  schicht_bestaetigen/_ablehnen/_pendeln ; dazu 12 Trigger
--  (trg_20_verbuchung, trg_70_benachrichtigung, trg_72_ln_anfordern,
--  trg_74_chat_team …).
--
-- ENTSCHEID DES LOTS : NICHT « OBSOLET » (es gibt Leser) und NICHT speisen —
--  den Kern zuweisungen schreiben zu lassen, würde bei jeder Planspeicherung
--  die zwölf Trigger zünden : Stundenverbuchung, Benachrichtigungen,
--  LN-Anforderungen, Chat-Teams, NEBEN den heutigen Wegen (KV) — doppelte
--  Stunden und Glocken. Das ist eine Entscheidung über Lohn und Glocken
--  (VORSCHLAG im Bericht : Trigger/Policies auf schicht_zeilen umstellen,
--  dann zuweisungen stilllegen). Hier nur : der Stand, an der Tabelle lesbar
--  (COMMENT), damit niemand sie für gespeist hält.
--
-- NICHT GEÄNDERT : keine Zeile, kein Trigger, keine Policy, kein Recht.
-- ROLLBACK : comment on table public.zuweisungen is null;
-- =============================================================================
comment on table public.zuweisungen is
  'STAND 04.11.2026 (AUD-BACK-G6-006) : NICHT vom Kern gespeist — plan_woche_schreiben_kern schreibt schicht_zeilen ; '
  'zuweisungen ist praktisch leer (Prod 0, Staging 1). Leser : bestaetigung/repository.js zuweisungIdFinden (null → KV), '
  'backfill, schicht_bestaetigen/_ablehnen/_pendeln ; 12 Trigger (Verbuchung, Glocken, LN, Chat-Team). '
  'Speisen würde diese Trigger neben den KV-Wegen zünden (doppelte Stunden/Glocken) : Entscheid offen '
  '(Trigger auf schicht_zeilen umstellen, dann stilllegen).';
