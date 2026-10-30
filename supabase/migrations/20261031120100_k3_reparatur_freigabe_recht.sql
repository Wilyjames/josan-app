-- =============================================================================
-- K3-REPARATUR · 30.10.2026 — REPARATUR FREIGEBEN : EIN NEUES RECHT (Audit 09-H2).
-- =============================================================================
-- Koordinator #20 6523956998 §3. Die Glocke „Reparatur-Rechnung zur Freigabe“
-- ging an die Geschäftsführung, eine Freigabe gab es nicht. Der Fuhrpark-Schirm
-- verlangt dafür jetzt das Recht 'sonder.reparatur_freigeben'
-- (src/modules/fuhrpark/reparaturFreigabe.js) ; im Rechte-Schirm je Profil
-- einstellbar.
--
-- RECHTE-REGEL DES INHABERS (#20 6491613069) :
--   · neues Recht : Katalog + Standard-Zeilen (geschaeftsfuehrung ;
--     administrator hat jedes Recht). Das sind die Profile, die die Glocke
--     heute erhalten.
--   · kein bestehendes Recht wird vergeben, entzogen oder zurückgesetzt.
--   · die Standard-Zeilen fallen NUR im ersten Lauf : solange der Katalog das
--     Recht noch nicht kennt. Ein zweiter Lauf legt nichts wieder an, was der
--     Inhaber inzwischen entzogen hat.
--   · der Katalog-Eintrag steht NICHT im W4-Saat-Block (20261028030000 ist
--     gespielt) : scripts/w4/rechte-saat.mjs führt ihn in NACH_W4 und
--     SERVER_VORHANDEN.
--
-- Rejouable : Zeilen nur im ersten Lauf (Wächter auf dem Katalog), Katalog
-- on conflict do nothing.
-- FEHLER 7 (K4-PRÜFER-REP, #43 6528369886) : der KATALOG kommt ZUERST, nach
-- dem Muster von 20261031097000. Vorher schrieb die Migration zuerst
-- role_permissions ; der Trigger rechte_katalog_nachziehen (W4) legte die
-- Katalogzeile dabei als „Datenbank“ mit leerem standard/unentziehbar an, und
-- der eigene Katalog-Insert fiel in on conflict do nothing (Master nicht
-- geschützt). Jetzt vergibt nur der Lauf Zeilen, der die Katalogzeile selbst
-- anlegt (returning) ; ein zweiter Lauf findet sie und vergibt nichts.
-- Diese Migration war nirgends eingespielt (nicht in
-- supabase/baseline/manifest-produktion.json, in keinem Train), daher die
-- Korrektur an Ort und Stelle.
-- ROLLBACK :
--   delete from public.role_permissions where permission = 'sonder.reparatur_freigeben';
--   delete from public.rechte_katalog where recht = 'sonder.reparatur_freigeben';
-- =============================================================================

with neu as (
  insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar) values
    ('sonder.reparatur_freigeben', 'sonder', 'Fuhrpark', 'Reparatur freigeben',
     'Gibt eine Reparatur-Rechnung des Fuhrparks frei oder lehnt sie mit Grund ab. Erst danach kann der Fuhrpark die Reparatur als erledigt schließen.',
     array['master', 'chefin']::text[], array['master']::text[])
  on conflict (recht) do nothing
  returning recht
)
insert into public.role_permissions (rolle, permission)
select r.rolle::public.rolle, neu.recht
from neu cross join (values ('administrator'), ('geschaeftsfuehrung')) as r(rolle)
on conflict do nothing;
