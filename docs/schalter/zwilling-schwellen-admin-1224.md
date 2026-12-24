# Interrupteur `zwilling:schwellen_admin_1224`

**AUS par défaut.** Posée et allumée par COORD2 seulement, avec la migration `20261224003800_schwellen_vom_administrator_1224`.

L'Administrator règle ab wie vielen Fällen der Zwilling mehr allein tun darf (ordre du 23.12. : l'Admin règle les paramètres des moteurs). Les valeurs restent celles d'aujourd'hui tant qu'il n'en change pas :

| Nombre | Aujourd'hui | Où il décide |
|---|---|---|
| Stufe 3, exécutions en 4 semaines | 10 | `zwilling_autonomie_verlauf` |
| Stufe 4, exécutions en 4 semaines | 30 | `zwilling_autonomie_verlauf` |
| Stufe 5, cas clos en 4 semaines | 5 | `zwilling_stufe5_messwert` |

- Écran : Zwilling-Steuerung, onglet « Selbstständigkeit », carte « Ab wie vielen Fällen darf der Zwilling mehr allein? ». Le bureau la lit ; l'Administrator seul la règle (le même droit que pour les Stufen, jugé par le serveur).
- Bornes : 1 à 500 ; Stufe 4 jamais sous Stufe 3. Les parts de corrections et d'erreurs (1 sur 10, 1 sur 20, aucune erreur) ne changent pas.
- Chaque changement est écrit dans le Verlauf : qui, avant, après.
- AUS : 10, 30 et 5, même si d'autres valeurs sont gardées ; l'écran et les réponses d'hier.
- Pas dans ce réglage : le 5 de `src/modules/v2/gedaechtnis/lektion.js`. Aucun écran et aucun moteur de l'app ne l'appelle encore ; le régler n'aurait aucun effet.

Bancs : `src/modules/zwillingRegler/selbst/__tests__/schwellen-zahlen-1224-pglite.test.js`, `schwellen-zahlen-1224.test.js`, `schwellen-zahlen-1224-browser.test.js`.

Retour : retirer la clé. Inverse du serveur : `supabase/rollback/20261224003800_schwellen_vom_administrator_1224_inverse.sql` (rien n'est effacé).
