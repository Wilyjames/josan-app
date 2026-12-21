# notifications:purge_gelesen_1216

**Clé** : `read_from["notifications:purge_gelesen_1216"] = "an"` (AUS par défaut). FIX-SERVEUR (16.12.2026), audit 3,
point A5. Lue par la migration `20261216100100_notifications_muster_index_purge.sql`
(`notifications_purge_gelesen_an()`, `notifications_gelesen_purgen()`) → entrée dans `ETAT-CIBLE.json`.

**AUS** : la tâche planifiée `notifications-gelesen-purge` (03:29 chaque nuit) tourne mais la fonction rend
`{ "an": false }` sans rien lire ni effacer (banc `notif-purge-1216-pglite.test.js` ②).

**AN** : chaque nuit, au plus 5 000 notifications LUES depuis plus de 90 jours (et créées depuis plus de 90 jours) sont
effacées, jamais une notification qui porte une Quittung (`notification_quittungen`). Une ligne au Verlauf
(`quelle_key = fix1216_notif_purge`) si des lignes partent. Compter sans effacer :
`select public.notifications_gelesen_purgen(false);` (service seulement).

**À savoir avant d'allumer** : la règle de conservation décidée par la propriétaire (03.11.2026) est de **6 mois pour
toutes les notifications** (`s2_aufbewahrung_purgen`, tâche mensuelle `s2-aufbewahrung`) — elle existe déjà. Cette clé
ajoute une règle plus courte (90 jours) pour les seules lues : c'est une décision de REPRISE / de la propriétaire.
Le 16.12 en prod : 0 ligne concernée (la table date du 02.10) ; seules ≈ 14 % des notifications sont lues (2 676 sur
18 680), le gain viendra surtout de l'index, pas de la purge.

**L'index** `notifications_quelle_muster_idx` (même migration) n'a pas de clé : il ne change aucun résultat.

**Rollback** : clé AUS. Serveur : `supabase/rollback/20261216100100_notifications_muster_index_purge_inverse.sql`
(retire la tâche, les fonctions, l'index). Des lignes effacées par une purge allumée ne reviennent pas.

## Ergänzung K-FICHES (compte 3, 19.12.2026)
**Empfehlung: aus** — Löscht gelesene Benachrichtigungen nach 90 Tagen — kürzer als die 6-Monats-Regel der Eigentümerin: Entscheidung des Chefs.
- **Profil** : kein Bildschirm — nächtlicher Server-Takt; kein Profil sieht etwas.
- **Rückweg** : Clé auf « aus » setzen oder entfernen — die App von vorher; siehe Abschnitt Retour/Rollback dieser Fiche.
- **Standardwerte** : Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.**
