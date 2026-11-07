# Lot ma-v22-tausch (compte B, B.k7) — « Tausch an mich », SERVEUR — voie HOTFIX, base 1f0c2520a3

Décision A (hbq8) : 8e type d'Anforderung « tausch » ; le collègue accepte dans « Für dich », la Disposition VALIDE.

## Livré (branche coord/ma-v22-tausch)
- `supabase/migrations/20261108200000_ma_tausch_an_kollegen.sql` — 1er numéro libre de 200000-201999
  (201000 pris par coord/rueckzahlung-garde ; rien au manifeste de prod).
  200000 < 203000 : team_anforderung n'existe pas au rejeu → table propre `team_tausch` (typ = 'tausch'),
  CHECK de team_anforderung INTACT. Tables team_tausch, team_tausch_verlauf : RLS sans policy, revoke,
  tabellen_klassen 'betrieb' dans la même migration. Aucun DELETE, aucun trigger, aucune cloche.
- RPC (security definer) : team_tausch_vorschlagen / _antworten / _zurueckziehen / _entscheiden / _lesen.
- Client sans UI : `src/modules/anforderungen/tauschRepository.js` (+ test pur).
- Banc : `src/__tests__/ma-tausch/tausch-pglite.test.js` — refus (pas titulaire, collègue non éligible
  sans oracle, double Tausch, quota), accord, Plan inchangé, 6 mutants tués.

## Contrat (pour B.k4)
États : vorgeschlagen → angenommen | abgelehnt | zurueckgezogen ; angenommen → genehmigt | verworfen |
zurueckgezogen ; ouvert → hinfaellig. Codes : 42501 refus, 23505 double, 54000 quota, 55000 plus ouvert, 22023 saisie.

## État
- 07.11 : migration + banc 20/20 + client ; bancs-gardes en cours.
