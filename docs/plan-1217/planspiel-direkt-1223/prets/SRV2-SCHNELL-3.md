# SRV2-SCHNELL, troisième lot (23.12.2026, soir) : Leitwerk plus rapide, fichiers hors d'app_state

Mesures sur PostgreSQL 17.6 local, monde inventé, ouverture du Leitwerk relevée dans l'app montée (264 demandes de la Geschäftsführung) puis rejouée : `scripts/srv2-schnell/leitwerk17.mjs`. Rien n'a été lu ni écrit en production.

## 1. Pourquoi des demandes du Leitwerk durent 2 secondes

| Demande | Calcul seul au banc | En production (COORD2, 22:05) |
|---|---|---|
| `kv_tabellen_lesen` | 12 demandes : 76 ms en tout | 14 demandes, jusqu'à 2,0 s |
| `plan_wochen_lesen` | 3 demandes : 104 ms en tout | 11 demandes, jusqu'à 2,1 s |
| `verlauf_seite_brut` | environ 80 ms par page de 500 | 130 pages, 0,65 s chacune |
| `netz_zwilling_verlauf` | 990 ms, une seule demande | 2,1 s à la moitié des appels |

`kv_tabellen_lesen` et `plan_wochen_lesen` attendent, elles ne calculent presque pas. Les 130 pages du journal font plus de 10 s de calcul : plus que toutes les autres demandes réunies (4,6 s). C'est une déduction du banc, pas une mesure de la production.

`kv_zeilen_lesen` n'est pas dans le relevé : le banc du Leitwerk lit ces clés par `app_state`. Dernière mesure : 19 ms pour 20 clés, 119 ms pour les documents (premier lot).

**Donc, dans l'ordre :** 1. le lot de K7 (journal de 14 jours, `c4/leitwerk-schnell-1223`) ; 2. les deux migrations ci-dessous.

## 2. À poser : branche `c4/srv2-leitwerk-1223` (partie de h98, 5160b8b537e)

| Migration | Effet | Avant → après | Banc |
|---|---|---|---|
| `20261223636000_netz_schutz_urteil_behalten_1223` | Le verdict de protection est gardé d'une demande à l'autre, tant que rien de ce dont il dépend n'a changé | `netz_zwilling_verlauf` 990 → 380 ms ; `netz_eskalation_lesen` 133 → 58 ms | `schutz-behalten` 4/4 |
| `20261223638000_dossier_lohn_einmal_1223` | « Cette étape est-elle du Lohn ? » jugé une fois par étape de modèle, et non par dossier | `netz_dossier_profil_lesen` 530 → environ 300 ms (265 dossiers) | `dossier-lohn-einmal` 2/2 |

- Aucun verdict, aucun droit, aucune réponse ne change. Pas de clé : le retour est à côté de chaque migration.
- 636000 après 625000, 638000 après 628000. Les retours dans l'ordre inverse.
- 636000 crée une petite table technique (`netz_schutz_urteile_1223`) : des empreintes et une classe, aucun nom, fermée à tous. Elle se remplit au premier appel, qui coûte comme aujourd'hui.
- 638000 s'arrête en erreur si une des deux fonctions n'est plus celle attendue. 636000 la laisse alors telle quelle, avec un avertissement : lire le message après la pose.

## 3. `app_state` : 148 Mo de fichiers sur 202

| Pas | Ce qu'il faut | État |
|---|---|---|
| a) Compter | `prets/SRV2-SCHNELL-magasin-2.sql`, lecture seule | chez COORD2, cette nuit |
| b) Lire dans le stockage | clé `dateien_file` = `storage`, test puis production ; étapes dans `docs/EXT-28-STORAGE.md`, 6.5 ; retour : `dual` | code déjà en production ; attend a) |
| c) Ne garder qu'un renvoi dans la base | branche `c4/srv2-dateien-zeiger-1223`, migration `20261223637000`, clé `dateien:zeiger_1223` (éteinte), script `scripts/w2-kv/dateien-zeiger.mjs` | écrit, banc `dateien-zeiger` 6/6 |

**Pas c), comment il protège les fichiers :**
- Poser la migration ou allumer la clé ne déplace rien. Seul le script déplace, et il compte d'abord.
- Un fichier ne sort que si le serveur prouve la copie : même taille, même md5, même sha256. Au moindre doute il reste entier. Moins de 30 jours : il reste.
- Si le stockage ne répond pas, l'app affiche une erreur de lecture, jamais un fichier vide.
- Personne ne peut écraser le seul exemplaire, même depuis un ancien poste.
- Retour : le script remet chaque fichier à l'octet et le vérifie. Le retour de la migration refuse tant qu'il reste un renvoi.

**À savoir avant c) :**
1. Une sauvegarde de la base ne contient alors plus ces fichiers. **Le stockage doit avoir sa propre sauvegarde d'abord.** Je n'ai pas vérifié s'il en a une.
2. L'app avec ce lot doit être arrivée sur tous les postes : une version plus ancienne n'ouvre pas un fichier sorti.
3. Le script a besoin du droit `session_replication_role` sur Supabase. Son essai à blanc le vérifie sans rien écrire.
4. La place est réutilisée par la base ; le disque ne rétrécit pas tout de suite.

## 4. Pas fait

- Aucune mesure en production, ni staging, ni suite complète.
- `verlauf_seite_brut` : les droits sont chez A3b. Je lui ai donné une forme un peu plus rapide (71 → 60 ms ; Einsatzleitung 190 → 157 ms), réponses pas encore comparées.
- La réunion des petites lectures du Leitwerk est chez K7 (`planspiel_buendel_lesen_1223`).
