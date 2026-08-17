# TEST-ULTIME — STATE DIFFS

Une entrée seulement pour les gestes transversaux/à fort impact.

## TEMPLATE

### <correlation-id> · <geste> · <date>
- UNITÉ :
- PROFIL :
- OBJET :
- BEFORE :
- ACTION :
- AFTER :
- EXPECTED_CHANGES :
- UNEXPECTED_CHANGES :
- VERDICT :
- PREUVE :
- COMMIT/BUILD :

## TEST 45 · sonde Feiertag 2026-08-11 (17.08.2026)
BEFORE : Lohn-Monat 2026-08 = 2 lignes (T14-MA-B 0,00 € · T4-MA-STORNO 88,00 €), Somme 88,00 €.
ACTION : date 2026-08-11 ajoutée à 🎌 FEIERTAGE (build 0Ynp7eMY, n223 actif).
AFTER : 69 lignes — chaque MA porte « 🎌 1 FEIERTAG » ; payés : T14-MA-B +144 (18 €/h), T4-MA-STORNO +120 (15 €/h), T14-MA-C +120 ; les 66 autres 0,00 € (pas de Grundlohn). Somme 1471,00 €.
EXPECTED_CHANGES : toutes — Feiertagsvergütung pour tout MA à Satz (n°104, réglable par Vertragsart) ; un férié réel paie l'effectif.
UNEXPECTED_CHANGES : aucune. Retrait de la date → BEFORE re-mesuré à l'identique (Somme 88,00 €).
