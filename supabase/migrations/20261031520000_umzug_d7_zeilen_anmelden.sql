-- =============================================================================
-- K1-UMZUG-D7 (31.10.2026, Los U7 = D7, Block 20261031520000–529999) — UMZUG
-- „jede Domäne ihre Zeile“ (KV-PLAN Étape 6) für ANTRÄGE, LN und LOHN.
-- Anmeldung beim KERN (K1-UMZUG-U1, 20261031160000 :
-- kv_zeilen_domaenen / kv_zeilen_setzen / kv_zeilen). Keine eigene Tür.
--   (fuelreq, fuelwk, tankbelegzuordnung : NICHT hier, Los U5-kraftstoff ;
--    lohnsaetze : Los U3.)
-- =============================================================================
-- WRITE-SKEW (Pflicht-Nachtrag Review U5, 31.10.) : beim Schreiben je Zeile
-- kollidieren nur noch Gesten an DERSELBEN Zeile ; eine Regel über MEHRERE
-- Einträge, die bisher der CAS des ganzen Schlüssels schützte, fiele weg.
-- Inventar und Lösung je Domäne (Bank : src/__tests__/umzug-d7/, Runbook
-- docs/schalter/umzug-u7.md) :
--   (a) BLOB — NICHT angemeldet, der CAS des Schlüssels bleibt (heutiger Weg,
--       auch bei gesetztem Schalter ; die Tür antwortet « nicht angemeldet ») :
--     antraege          Überschneidung Urlaub/Abwesenheit je Person
--                       (abwesenheitUeberschneidung), Doppel je clientRequestId
--     sonstige_antraege ein offener Tausch je Schicht (gleicheTauschCase),
--                       ein Check-in je zuweisungRef
--     lnanfragen        eine offene Anforderung je Kasten, Mahnzähler
--     lohnkonditionen   eine Kondition je Schlüssel + gültig ab (konditionAm)
--     lohnexporte       ein « aktuell » je exportSchluessel (Ablösung)
--     lohnklaerung      Nummernkreis K-<monat>-NNN (höchste + 1)
--     azkkorrektur      Inhalts-Garde (gleiche Korrektur in der Minute) — die
--                       AZK-Summe, Geld
--     azkeinstellungen  dieselbe Inhalts-Garde
--   ZEILE — angemeldet, jede Regel liegt IN einer Zeile :
--     ln                Zeile = Kasten <woche>|<block>|<tag> : Eindeutigkeit je
--                       Kasten ist die Zeile selbst (zwei Geburten desselben
--                       Kastens : benannte Kollision) ; Ablehnungszähler,
--                       Datei-Garde, clientRequestId im selben Kasten
--     nachweis          Zeile = <maId>|<monat>
--     lohnkonfig        Zeile = ein Feld, keine Regel über Felder
--     lohnkosten        Zeile = Periode (die ganze Monatsliste)
--     lohn              Lohndateien je id, keine Regel über Einträge
--     lohnabschluss     Zeile = MONAT : jede Regel des Monats (abgerechnet je
--                       Person) liegt in einer Zeile
--     lohnfreigabe      Zeile = <maId>|<monat> : eine Freigabe je Person/Monat
--     lohnsonderfall    Zeile = Fall-Schlüssel
--   Regeln über SCHLÜSSEL hinweg (Monat zu → keine Freigabe/Korrektur ; Klärung
--   offen → keine Freigabe) schützte der CAS je Schlüssel auch heute nicht :
--   unverändert (Server-Wachen wie baustelle_lohnmonate_gesperrt bleiben).
--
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
-- mit seiner RLS und allen Wachen auf app_state, wie heute. Der Mitarbeiter, der
-- ln nur « in Teilsicht » liest (antraege/sonstige_antraege : ohnehin BLOB), schreibt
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
  ('ln', '^state:ln$', '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb, 'D7'),
  ('nachweis', '^state:nachweis$', '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb, 'D7'),
  ('lohnkonfig', '^state:lohnkonfig$', '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb, 'D7'),
  ('lohnkosten', '^state:lohnkosten$', '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb, 'D7'),
  ('lohn', '^state:lohn$', '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb, 'D7'),
  ('lohnabschluss', '^state:lohnabschluss$', '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb, 'D7'),
  ('lohnfreigabe', '^state:lohnfreigabe$', '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb, 'D7'),
  ('lohnsonderfall', '^state:lohnsonderfall$', '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb, 'D7')
on conflict (domaene) do nothing;   -- nie die Zeile eines anderen Loses überschreiben (Review R16 A4)

-- Steht eine gleichnamige Domäne schon da (anderes Los), muss sie GENAU dieselbe sein — sonst Abbruch.
do $$
declare d record;
begin
  for d in
    select v.domaene, v.muster, v.spec, k.muster as k_muster, k.spec as k_spec, k.los as k_los
      from (values
        ('ln', '^state:ln$', '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb),
        ('nachweis', '^state:nachweis$', '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb),
        ('lohnkonfig', '^state:lohnkonfig$', '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb),
        ('lohnkosten', '^state:lohnkosten$', '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb),
        ('lohn', '^state:lohn$', '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb),
        ('lohnabschluss', '^state:lohnabschluss$', '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb),
        ('lohnfreigabe', '^state:lohnfreigabe$', '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb),
        ('lohnsonderfall', '^state:lohnsonderfall$', '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb)
      ) v(domaene, muster, spec)
      join public.kv_zeilen_domaenen k on k.domaene = v.domaene
  loop
    if d.k_muster is distinct from d.muster or d.k_spec is distinct from d.spec then
      raise exception 'umzug D7 : Domäne % schon angemeldet (Los %) mit anderem Muster/Spec — nichts überschrieben', d.domaene, d.k_los
        using errcode = '23505';
    end if;
  end loop;
end;
$$;
