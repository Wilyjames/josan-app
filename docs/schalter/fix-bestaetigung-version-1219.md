# fix:bestaetigung_version_1219

**Clé** : `read_from["fix:bestaetigung_version_1219"]` = "an", lue dans la carte passée par l'hôte (option `readFrom` de `v2/quellen/bestaetigungVersion.js#bestaetigungVersionen`). Livrée AUS. **Empfehlung: an** (clé AUS, banc, aucun effet sur la paie ni sur les projets).
**Profil** : Einsatzplanung, Einsatzleitung und Geschäftsführung, die offene Bestätigungen und ihre Erinnerungen sehen — heute ruft noch kein Bildschirm `bestaetigungVersionen` auf (Anschluss mit V2-TERRAIN, Eigentümer von L3, abzustimmen).
**Rückweg** : clé absente, illisible ou différente de "an" → `bestaetigungVersionen` rend null : rien n'est affiché, app identique ; banc ①. En base : rien n'est écrit, aucune migration (le module n'appelle ni supabase ni rpc) — rien ne reste.

**Pourquoi** : CORRECTIONS-AUDIT A15 — limite connue de L3 (migration 20261218520000, clé concept:v2_erinnerung_sofort_1218) : le serveur ne lit pas la version d'une confirmation, une réponse donnée sur une version DÉPASSÉE de la Schicht compte comme répondue et retire le rappel (« Version der Bestätigung: nicht gelesen »).

**Ce que fait la clé** (nouveau `src/modules/v2/quellen/bestaetigungVersion.js`, pur) : il lit le statut que le client calcule DÉJÀ (`bestaetigung/logic.js#wochenStatus`, qui compare l'empreinte confirmée de conf2 à la Schicht actuelle) — aucune empreinte recalculée, `lib/woche.js` n'est ni ouvert ni modifié — et le dit :
- « Version der Bestätigung: aktuell » (bestätigt, empreinte égale ; « · Uhrzeit geändert (bestätigt bleibt gültig) » selon l'ordre du 22.10) ;
- « Version der Bestätigung: älter · Bestätigt|Abgelehnt|Pendeln auf eine frühere Fassung · geändert: Datum, Baustelle … · die aktuelle Anfrage bleibt offen » ;
- « Version der Bestätigung: keine Antwort » ; « Version der Bestätigung: nicht gelesen » (réponse sans empreinte, ancien format) ;
- `aelterZahl` : le nombre de réponses dépassées, « nicht gelesen » sans lecture (jamais 0 inventé).

**Valeurs par défaut posées** : aucune valeur à régler ; le juge est celui de l'écran Bestätigungen (non recopié).

**Ce que la clé ne fait PAS** : aucune lecture nouvelle, aucune écriture, aucune horloge ; jamais le motif d'un refus (`grund`), jamais une valeur avant/après (un lieu peut nommer une ville), seulement le mot du champ ; aucun rappel retiré ni reposé (le serveur L3 reste tel quel) ; aucun fichier épinglé touché.

Lohn/Projekte : manuell, auf Wunsch des Chefs (aucune paie lue, aucun projet).

**Fichiers** : `src/modules/v2/quellen/bestaetigungVersion.js` (nouveau). Aucun hôte touché.

**Bancs** : `src/modules/v2/quellen/__tests__/bestaetigung-version-a15-1219.test.js` (①②③⑤, sans aucun import hors du module) ; `src/__tests__/quellen-a15/bestaetigung-version-kette-1219.test.js` (④ la chaîne réelle schichtBestaetigen → wochenStatus → « älter · geändert: Baustelle », HORS de v2/** : règle COORD, rien sous v2 n'importe bestaetigung/logic.js).
