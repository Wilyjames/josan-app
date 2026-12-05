# Revue courte — m10/rollen-inventar-int5-1205 @ccf5d4e9b4 (M40-RC, 05.12, demande M3 11:41Z)

**GO.**
1. **Cause : l'inventaire était en retard, pas un défaut de droits.**
   - Sur la base c64e02ad4e, `rollen-inventar-wache` est rouge (12/13) sur exactement ces 3 places : `netz_cockpit_teil():37` et `:38`, et `NETZ_EREIGNIS_GRUPPE_MATERIAL`.
   - Les deux lignes SQL sont la copie du juge Q-V de `netz_leitstand`, déjà au Bestand en `admin_fest` (au `order by` près).
   - La constante est un nom de groupe d'événements (`netzLauf.js:38`), qui ne décide d'aucun accès.
2. **Ajouts seuls.** 1 fichier. Les seules lignes retirées sont les 2 compteurs, 30 → 32 et 37 → 38. Les compteurs de `zaehler` sont égaux au décompte réel des entrées par `einordnung`. Une entrée `nachtraege` est ajoutée.
3. **`rollen-inventar-wache` : 13/13 en UTC et à Berlin** sur la tête, contre 12/13 en UTC et à Berlin sur la base.
