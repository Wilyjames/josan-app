# concept:v2_pilot_1218 — V2 · corrections simples de l'audit §17.3 + §17.4 (plan 1217, B, 18.12.2026)

**Clé** : `read_from["concept:v2_pilot_1218"] = "an"` — AUS par défaut. Lue par le client seulement (`src/modules/v2/pilot/pilot1218.js`).

**Profil** : kein Bildschirm — reiner Motor, von keinem Profil direkt sichtbar (`src/modules/v2/pilot/pilot1218.js`, von keiner Ansicht importiert).

**Rückweg** : clé ≠ "an" → `pilotStand` rend `null`. Aucun écran ni module ne l'importe (banc : liste vide) : l'app est identique à l'octet.
Aucun serveur, aucune écriture, aucune paie.

**Ce que fait la clé AN** (audit : `docs/plan-1217/audit/AUDIT-17.md`) :
- P1 (17.4, l. 1344) — la fiche d'une différence : proposition actuelle, variante V2, versions lues, décision motivée, motif classé parmi les six
  du concept ; une correction (données, règle, solution manquée, explication) doit être rejouée avec le cas qui l'a révélée.
- P2 (17.3, l. 1331) — les différences V1 (« Diese Woche prüfen ») / V2 Schicht par Schicht ; « nicht beurteilbar » compté à part.
- P3 (17.3, l. 1336) — les quatre motifs de suspension de l'extension ; une mesure absente = « nicht gemessen » → « unklar », jamais « weiter ».
- P4 (17.4, l. 1346) — la décision de passage pilote en lecture → préparation (cas critiques expliqués, recettes vertes, arrêt testé).

Bancs : `src/modules/v2/pilot/__tests__/pilot-1218.test.js`.
