-- =============================================================================
-- K1-UMZUG-D7 (31.10.2026, Los U7 = D7, Block 20261031520000–529999) — UMZUG
-- „jede Domäne ihre Zeile“ (KV-PLAN Étape 6) für ANTRÄGE, LN und LOHN.
-- Anmeldung der 16 Domänen beim KERN (K1-UMZUG-U1, 20261031160000 :
-- kv_zeilen_domaenen / kv_zeilen_setzen / kv_zeilen). Keine eigene Tür.
--   (fuelreq, fuelwk, tankbelegzuordnung : NICHT hier, Los U5-kraftstoff ;
--    lohnsaetze : Los U3.)
-- =============================================================================
-- WAS. Je Domäne EINE Zeile in kv_zeilen_domaenen : Schlüssel-Muster (genau
-- der Schlüssel, verankert ^…$ — keine Überschneidung mit anderen Losen, z. B.
-- ^state:lohn$ fasst state:lohnsaetze NICHT) und Spezifikation in der Form von
-- kv_eintrag_spec, gleich dem Spiegel kvs_<d> (Lesen bleibt wie heute), mit
-- EINER Abweichung :
--   · state:lohnabschluss : der Spiegel liest objekt2 (« <monat>|<person> »),
--     die Tür des Kerns kennt liste / objekt / wert. Angemeldet als objekt :
--     die Zeile ist der MONAT (eine Geste « abgerechnet » ändert eine Person in
--     einem Monat) ; zwei Geräte an zwei Monaten kollidieren nicht, an
--     demselben Monat gibt es eine benannte Kollision der Monatszeile (nie
--     einen stillen Verlust). Feiner geht es erst mit objekt2 im Kern.
--
-- SCHALTER je Domäne : app_config.read_from["schreib_zeile.<d>"] = "ein"
-- (schreib_zeile_an, Kern). Standard AUS : die Tür antwortet « aus », der
-- Client schreibt wie heute. Diese Migration setzt KEINEN Schalter.
--
-- RECHTE. kv_zeilen_setzen ist INVOKER : die KV-Kopie schreibt der Aufrufer
-- mit seiner RLS und allen Wachen auf app_state, wie heute. Der Mitarbeiter,
-- der antraege / sonstige_antraege / ln nur « in Teilsicht » liest, schreibt
-- weiter über app_state_eigen_schreiben (der Client meldet diese Schlüssel
-- für ihn NICHT an der Tür an, src/lib/umzug/d7Zeilen.js) : kein neues, kein
-- verlorenes Recht. role_permissions, Policies, Grants, Matrizen : unberührt.
-- DATEN : keine. kv_zeilen füllt erst der Deploy (kv_zeilen_rueckfuellen),
-- Runbook docs/schalter/umzug-u7.md.
--
-- ROLLBACK :
--   update public.app_config set value = value - array['schreib_zeile.antraege', 'schreib_zeile.sonstige_antraege', 'schreib_zeile.ln', 'schreib_zeile.lnanfragen', 'schreib_zeile.nachweis', 'schreib_zeile.lohnkonfig', 'schreib_zeile.lohnkosten', 'schreib_zeile.lohnkonditionen', 'schreib_zeile.lohn', 'schreib_zeile.lohnabschluss', 'schreib_zeile.lohnfreigabe', 'schreib_zeile.lohnklaerung', 'schreib_zeile.lohnsonderfall', 'schreib_zeile.lohnexporte', 'schreib_zeile.azkkorrektur', 'schreib_zeile.azkeinstellungen'] where key = 'read_from';
--   delete from public.kv_zeilen where domaene in ('antraege', 'sonstige_antraege', 'ln', 'lnanfragen', 'nachweis', 'lohnkonfig', 'lohnkosten', 'lohnkonditionen', 'lohn', 'lohnabschluss', 'lohnfreigabe', 'lohnklaerung', 'lohnsonderfall', 'lohnexporte', 'azkkorrektur', 'azkeinstellungen');
--   delete from public.kv_zeilen_domaenen where domaene in ('antraege', 'sonstige_antraege', 'ln', 'lnanfragen', 'nachweis', 'lohnkonfig', 'lohnkosten', 'lohnkonditionen', 'lohn', 'lohnabschluss', 'lohnfreigabe', 'lohnklaerung', 'lohnsonderfall', 'lohnexporte', 'azkkorrektur', 'azkeinstellungen');
-- =============================================================================

insert into public.kv_zeilen_domaenen (domaene, muster, spec, los) values
  ('antraege', '^state:antraege$', '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb, 'D7'),
  ('sonstige_antraege', '^state:sonstige_antraege$', '[{"teil": "antraege", "pfad": ["antraege"], "form": "liste"}, {"teil": "checkins", "pfad": ["checkins"], "form": "liste"}]'::jsonb, 'D7'),
  ('ln', '^state:ln$', '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb, 'D7'),
  ('lnanfragen', '^state:lnanfragen$', '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb, 'D7'),
  ('nachweis', '^state:nachweis$', '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb, 'D7'),
  ('lohnkonfig', '^state:lohnkonfig$', '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb, 'D7'),
  ('lohnkosten', '^state:lohnkosten$', '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb, 'D7'),
  ('lohnkonditionen', '^state:lohnkonditionen$', '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb, 'D7'),
  ('lohn', '^state:lohn$', '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb, 'D7'),
  ('lohnabschluss', '^state:lohnabschluss$', '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb, 'D7'),
  ('lohnfreigabe', '^state:lohnfreigabe$', '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb, 'D7'),
  ('lohnklaerung', '^state:lohnklaerung$', '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb, 'D7'),
  ('lohnsonderfall', '^state:lohnsonderfall$', '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb, 'D7'),
  ('lohnexporte', '^state:lohnexporte$', '[{"teil": "items", "pfad": ["items"], "form": "liste"}]'::jsonb, 'D7'),
  ('azkkorrektur', '^state:azkkorrektur$', '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb, 'D7'),
  ('azkeinstellungen', '^state:azkeinstellungen$', '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb, 'D7')
on conflict (domaene) do update
  set muster = excluded.muster, spec = excluded.spec, los = excluded.los;
