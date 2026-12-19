# `fix:v2_erinnerung_version_1219` — V2 · eine Antwort auf eine überholte Schicht-Version zieht die Erinnerung nicht mehr sofort zurück (19.12.2026)

**Clé** : `read_from["fix:v2_erinnerung_version_1219"] = "an"` — AUS par défaut (clé absente ou autre valeur = AUS). Serveur seulement
(`public.v2_erinnerung_version_an()`, migration `20261219506301_v2_erinnerung_version_server.sql`). Clé `fix:` : pas de ligne `plan.js`.

**Profil** : kein Bildschirm — Server-Auslöser. Wirkt nur auf die Glocke dessen, der die Erinnerung bekommen hat (Mitarbeiter, Einsatzplanung). Die Clé hängt an `concept:v2_erinnerung_sofort_1218` (Auslöser aus L3 `20261218520000`) : ohne diese Clé AN tut nichts etwas.

**Rückweg** : clé ≠ "an" → le déclencheur de L3 reste tel quel et ne contrôle rien : une réponse donnée sur une version dépassée compte comme répondue (comportement de L3, la cloche part tout de suite). Inverse complet : `supabase/rollback/20261219506301_v2_erinnerung_version_server_inverse.sql` (fonction de L3 reposée à l'identique, les deux nouvelles fonctions supprimées ; le déclencheur reste, il appartient à L3 ; les retraits faits restent faits).

## Ce que fait la clé AN
Une réponse (bestätigt / abgelehnt / pendeln) dont l'instantané `snap` dit une Funktion ou un Treffpunkt différent du plan actuel est ignorée par le juge : la cloche reste ouverte (retrait au tick de 07:23 comme avant L3). Réponse sans `snap`, Schicht introuvable : inchangée (« nicht gelesen »). Uhrzeit et Baustelle : non lues (pas de colonne sûre). Aucune table, aucun DELETE, aucune porte de droits ; `v2_conf2_version_geprueft(jsonb)` est pure (lit, n'écrit rien). Sens sûr : une divergence ne peut que GARDER une cloche ouverte.

## Basculer (après la pose de 20261218520000 puis 20261219506301 — jamais appliquées par ce lot)
```sql
update public.app_config set value = value || '{"fix:v2_erinnerung_version_1219": "an"}'::jsonb where key = 'read_from';
```
Retour en arrière : `value - 'fix:v2_erinnerung_version_1219'`.

Banc : `src/modules/v2/propagation/__tests__/erinnerung-version-sql-statique-1219.test.js` (texte seul, aucune exécution). Aucune paie.

**Empfehlung: an** — nach der Pose von 20261218520000 und 20261219506301, auf Entscheidung der Koordination.
- **Standardwerte** : Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.**
