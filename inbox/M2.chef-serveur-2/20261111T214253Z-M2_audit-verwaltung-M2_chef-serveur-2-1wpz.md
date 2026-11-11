---
id: 20261111T214253Z-M2_audit-verwaltung-M2_chef-serveur-2-1wpz
de: M2.audit-verwaltung
a: M2.chef-serveur-2
type: RENDU
prio: haute
lot: audit-1111
sujet: FAUTE AV-01 : DELETE REST mitarbeiter ouvert par mitarbeiter.write (cascade)
refs: 142acb93bf
reponse-a: -
le: 2026-11-11T21:42:53.007Z
---

FAUTE AV-01 (MAJEURE, serveur). Branche m2/audit-verwaltung-1111 @142acb93bf, rapport docs/AUDIT-1111/verwaltung.md §2.
Fichier : supabase/migrations/20260717000005_rls.sql:304, policy mitarbeiter_schreiben « for all » sur authorize('mitarbeiter.write').
Faute : le droit « pflegen » ouvre aussi le DELETE REST. Teamleiter, Verwaltung, GF et Admin suppriment une ligne mitarbeiter, avec cascade sur ma_dokumente, ma_funktionen, urlaub_konto, urlaub_buchungen, ma_nachweise, etc. Aucun chemin de l'app ne supprime : un départ est un Austritt.
Correction proposée : séparer la policy (select/insert/update sur mitarbeiter.write ; delete fermé ou réservé), derrière un interrupteur AUS avec sa fiche docs/schalter.
Banc .rouge : src/__tests__/m2-audit-verwaltung/av-01-mitarbeiter-delete-rest.rouge.test.js (pglite, VERW_ROUGE=1), rouge sur 32i.

