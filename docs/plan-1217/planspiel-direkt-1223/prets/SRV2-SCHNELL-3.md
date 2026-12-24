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

**Donc, dans l'ordre :** 1. le lot de K7 (journal de 14 jours, `c4/leitwerk-schnell-1223`) ; 2. la migration du journal (section 5) ; 3. les deux migrations ci-dessous.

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
| a) Compter | `prets/SRV2-SCHNELL-magasin-2.sql`, lecture seule | FAIT par COORD2 : 272 fichiers et 14 photos, tous dans le stockage, même taille, 0 écart |
| b) Lire dans le stockage | clé `dateien_file` = `storage`, test puis production ; étapes dans `docs/EXT-28-STORAGE.md`, 6.5 ; retour : `dual` | code déjà en production ; possible maintenant. Il manque l'accord du Chef et l'essai en staging |
| c) Ne garder qu'un renvoi dans la base | branche `c4/srv2-dateien-zeiger-1223`, migration `20261223637000`, clé `dateien:zeiger_1223` (éteinte), script `scripts/w2-kv/dateien-zeiger.mjs` | écrit, banc `dateien-zeiger` 6/6 |

**Pas c), comment il protège les fichiers :**
- Poser la migration ou allumer la clé ne déplace rien. Seul le script déplace, et il compte d'abord.
- Un fichier ne sort que si le serveur prouve la copie : même taille, même md5, même sha256. Au moindre doute il reste entier. Moins de 30 jours : il reste.
- Si le stockage ne répond pas, l'app affiche une erreur de lecture, jamais un fichier vide.
- Personne ne peut écraser le seul exemplaire, même depuis un ancien poste.
- Retour : le script remet chaque fichier à l'octet et le vérifie. Le retour de la migration refuse tant qu'il reste un renvoi.

**Deux étapes avant d'allumer `dateien:zeiger_1223` :**

| Étape | Qui | Comment vérifier |
|---|---|---|
| **1. Sauvegarder le stockage.** La sauvegarde de nuit ne prend pas les fichiers du stockage (`docs/sicherung/WIEDERHERSTELLUNG.md`, ligne 91). Il faut une copie du casier `kv-dateien` hors de Supabase, refaite régulièrement | Le Chef choisit l'endroit ; COORD2 la lance avec `scripts/sicherung/speicher-kopie.mjs` (4db4ce33b8c, écrit, jamais lancé sur les vrais fichiers) | Le même script avec `--pruefen` : autant de fichiers des deux côtés, chaque copie ouverte, même empreinte. Il doit répondre `"ok": true` |
| **2. L'app de ce lot sur tous les postes.** Une app plus ancienne n'ouvre pas un fichier sorti | COORD2, au déploiement | L'app se recharge seule : au démarrage, puis toutes les 5 minutes (`versionsWache.js`). Attendre 7 jours après la mise en ligne. Je n'ai trouvé aucune liste des versions par poste : c'est l'attente qui protège |

### Question au Chef : où ranger la copie des fichiers ?

Les fichiers (photos, documents) seraient copiés en plus à un autre endroit. Si Supabase a un problème, rien n'est perdu.

| | Choix 1 : Cloudflare | Choix 2 : un disque au bureau |
|---|---|---|
| Où | Un rangement en ligne en Union européenne, celui prévu pour la sauvegarde de nuit | Un disque dur branché à un ordinateur du bureau |
| Prix | 0 € jusqu'à 10 Go. Au-dessus, environ 0,015 $ par Go et par mois | Le prix du disque, une seule fois |
| Travail | Peut être programmé chaque nuit | Quelqu'un doit le brancher et lancer la copie chaque semaine |
| Risque | Dépend de Cloudflare. La copie de nuit a un compte qui sait seulement lire les fichiers ; la grande clé de la base n'y va pas | Oubli, vol, panne ou feu au bureau |

**Notre conseil : le choix 1.** Dans les deux cas, la copie est fermée par une clé. Le Chef garde cette clé chez lui : sans elle, personne ne peut ouvrir la copie, lui non plus.

### Question au Chef : combien de temps garder la copie d'un fichier supprimé ?

| Aujourd'hui | Après, si oui |
|---|---|
| Rien n'est réglé : la copie resterait pour toujours | La copie reste 6 mois après la suppression, puis elle est effacée. Le nombre de mois peut changer |

Si beaucoup de fichiers disparaissent d'un coup, rien n'est effacé et une alerte part : c'est peut-être une panne.

**Pour COORD2 :**
- La source n'est que lue. La copie est chiffrée, jamais écrasée, et chaque fichier est relu après l'écriture.
- Ordre : sans option (compter), puis `--oeffentlich <clé> --ja`, puis `--pruefen --privat <clé>`. Staging d'abord.
- Je n'ai pas vérifié si le rangement Cloudflare `josan-sicherung` existe déjà. La marche à suivre est dans `docs/sicherung/WORKER-EINRICHTUNG.md`.
- La copie de nuit (`workers/dateien-kopie`, choix 1 seulement) et la remise (`--zurueck`) sont écrites, pas lancées : 70addb2b2df. Marche à suivre : `docs/sicherung/DATEIEN-KOPIE.md`.
- Sans la grande clé : migration `20261223664000` (4db4ce33b8c), avec inverse. Elle pose une liste de comptes, vide. Un compte inscrit lit le casier `kv-dateien`, aucun autre casier, et n'écrit rien dans le stockage ni dans `app_state`. Étapes : `docs/sicherung/DATEIEN-KOPIE.md`, point 3.
- Conservation : `AUFBEWAHREN_TAGE`, livré à `0` (rien n'est effacé) ; `183` après le oui du Chef.
- **Trouvé en passant, pas changé :** au banc, avec les droits de production, tout compte connecté, même sans profil, peut ajouter un fichier neuf dans le casier et une ligne `file:` neuve dans `app_state`. Il ne peut pas changer les fichiers des autres. C'est l'état d'aujourd'hui, pas un effet de 664000.
- Prix lu le 24.12.2026 : https://developers.cloudflare.com/r2/pricing/. Taille des fichiers dans la base : 148 Mo.

Ensuite seulement : b) terminé et stable quelques jours, clé allumée, script à blanc, puis 20 fichiers, puis le reste.

**À savoir aussi :**
- Le script a besoin du droit `session_replication_role` sur Supabase. Son essai à blanc le vérifie sans rien écrire.
- La place est réutilisée par la base ; le disque ne rétrécit pas tout de suite.

## 4. `planbar_medizinisch` : le délai dépassé pour Einsatzleitung et Lohn

Branche `c4/srv2-planbar-medizin-1223` (partie de bf239b6ab6f), migration `20261223639000`, avec inverse.

- Serveur : une réponse par ensemble, et non une par question. 2 000 questions : 3 à 5 s → 0,1 s, mêmes réponses.
- App (`medizinUrteil.js`) : paquets de 500, l'un après l'autre, chaque question une seule fois.
- Banc `planbar-medizin` 3/3. Voisins : 12 fichiers sur 36 joués, 221 verts, aucun rouge nouveau.

## 5. Le journal : `verlauf_seite_brut`

Branche `c4/srv2-verlauf-brut-1223` (partie de h98, 7047c8bfa60), migration `20261223663000`, avec inverse. Aucun droit changé, sans clé.

**Cause :** chaque page joignait tout le journal pour un seul champ. En plus, quatre fonctions par ligne étaient préparées à neuf à chaque appel.

| Journal entier, 32 000 lignes inventées, chaque page demandée deux fois | Avant | Après |
|---|---|---|
| Chefin, 65 pages | 11,4 s | 2,4 s |
| QM, 65 pages | 9,4 s | 2,6 s |
| Lohn, 52 pages | 10,0 s | 4,9 s |
| Einsatzleitung, 26 pages | 5,1 s | 2,3 s |

- Mêmes réponses au caractère près : 16 profils × 9 questions sur PostgreSQL 17, puis le banc `verlauf-seite-brut` 5/5 (masques allumés et éteints).
- Voisins : 69 fichiers, 451 verts, 13 sautés. 4 fichiers rouges, déjà rouges sur 5160b8b537e, sans cette migration.
- `verlauf_seite` ne change pas : 633000 garde son chemin rapide.
- Se pose avant ou après 520400 : même résultat, essayé dans les deux ordres.
- Au plus 500 lignes par page, comme avant.

### Question au Chef : qui voit les taux de paie dans le journal ?

Le journal garde une ligne à chaque changement. Rien ne change avant la réponse du Chef.

| | Aujourd'hui | Après, si oui |
|---|---|---|
| **1. Quelqu'un change un taux de paie commun** (majoration de nuit, indemnité de repas) | Teamleitung et QM voient l'ancien taux et le nouveau taux. Ailleurs dans l'app, ils n'ont pas le droit de les voir | Ils voient qui a changé quoi, et quand. Le taux est remplacé par « — » |
| **2. Quelqu'un change la paie sur la fiche d'une personne** | L'écran cache le montant à l'Einsatzleitung. Mais le serveur l'envoie quand même à l'appareil | Le serveur n'envoie plus le montant |

La Geschäftsführung et le Lohn gardent le droit de voir les taux.

**Pour COORD2 :** ligne 1 = `20261223520400`, prête. Ligne 2 = pas encore écrite. Dans l'app d'aujourd'hui, je n'ai trouvé aucun endroit qui écrit un champ de paie dans `mitarbeiter_geaendert` ; d'anciennes lignes peuvent exister en production, je ne l'ai pas vérifié. Le motif d'une ligne (texte libre) reste lisible, et les vieilles archives du journal ne sont pas filtrées.

## 6. Tests voisins

Chaque rouge est comparé à la même base sans la migration (636000, 638000 et 663000 : 5160b8b537e).

| Migration | Branche, sha | Joué | Résultat |
|---|---|---|---|
| 636000, 638000 | `c4/srv2-leitwerk-1223` 7dad68dac2c | 208 fichiers | aucun rouge neuf. `netz-wortliste` comparait avant et après une ancienne accélération ; avec 636000, « avant » est déjà rapide (240 → 42 ms). Le banc garde « pas plus lent », avec une marge |
| 663000 | `c4/srv2-verlauf-brut-1223` 03d51778c2a | 69 fichiers | aucun rouge neuf |
| 639000 | `c4/srv2-planbar-medizin-1223` b8b40f36574 | les 36 fichiers | aucun rouge venu de 639000. Essai ④ : il attend un signal, plus quelques millisecondes |
| 637000, 664000 (règles d'accès) | `c4/srv2-dateien-zeiger-1223` 4db4ce33b8c | 144 fichiers, 1 887 verts | aucun rouge neuf : 22 fichiers rouges, les mêmes 22 sur 5160b8b537e |
| 637000 | `c4/srv2-dateien-zeiger-1223` 1aa157b28d1 | 282 fichiers | 1 rouge neuf, un vrai oubli : corrigé (la sonde des gardes) et rejoué vert |

Rouge ailleurs, pas de moi : la liste de `vertretung-pglite` n'a pas `20261222180710_planspiel_buendel_lesen_1223` (K7) ; `t40-regel-graph-rein` refuse `urlaubAnteilig.js`, qui charge `backendFlag.js`.

`fakten-melden-auf-einmal` (rouge depuis h98) : corrigé dans 03d51778c2a. 672000 donne à chaque ligne un numéro au hasard, que le banc comparait. L'app ne perd rien : `zwilling_fakten_melden` n'a pas changé, et une ligne garde son numéro.

## 7. App du Mitarbeiter : `state:antraege` et `state:unterkunft` (point 35 de MA-3)

Mesuré sur PostgreSQL 17 avec un Mitarbeiter inventé et beaucoup de données (4 000 demandes, 80 logements, 4 800 séjours) :

| Lecture | Durée |
|---|---|
| `state:antraege` | environ 50 ms |
| `state:unterkunft` | environ 28 ms |
| les deux en une demande | environ 75 ms |

**Nombres de COORD2 (24.12.) :** la lecture groupée dure 160 ms et 122 ms en moyenne (94 000 appels), au pire 8,0 s. Ce compteur additionne des mois. 640000 et 641000 (C2) ont accéléré ces lectures le 23.12. ; la moyenne ne le montre pas encore.

| 53 clés d'un coup, tailles de production, données inventées | Durée |
|---|---|
| Sans 640000 et 641000 | 331 ms |
| Avec (production depuis le 23.12.) | 226 ms |
| Einsatzleitung, Geschäftsführung | 57 et 39 ms |

Je n'ajoute rien avant une mesure d'une heure : `prets/SRV2-SCHNELL-lectures-2.sql`, point 3, à lancer deux fois un matin de travail. Encore au-dessus de 100 ms : je reprends la découpe des semaines et `state:msgs`.

## 8. L'ouverture côté serveur (demande de COORD4, 24.12.)

Ouverture du Leitwerk par la Geschäftsführung rejouée au banc : 264 demandes, environ 4 s de calcul en tout, réparties sur plusieurs lignes à la fois. **Les 14 s viennent donc surtout de l'enchaînement dans l'app, pas d'une requête lente.** C'est une déduction du banc ; la page « Mein digitaler Zwilling », où Z1 a vu les 14 s, n'a pas été relevée.

| Demande lente | Durée au banc | Suite |
|---|---|---|
| `planspiel_fassung_platz` (dans `planspiel_fassung_ablegen` et chaque lecture gardée) | 345 ms | **20261223665000 : 3 ms**, voir plus bas |
| `netz_zwilling_verlauf` | 890 ms la première fois, puis environ 400 | 636000, en production |
| `zwilling_mein_zwilling_profil_lesen` | 175 ms | rien à écrire : avec `zwilling:nach_planspiel_1223` allumée, 30 ms |
| `netz_dossier_profil_lesen` | 235 ms | 628000 et 638000, en production |
| `zwilling_autonomie_lesen` | 100 ms | laissé : une seule demande par ouverture |

**Index :** aucun ne manque. Seules de petites tables sont lues en entier, 1 Mo au plus.

**Lectures trop grosses, côté app :** `state:dokumente` (2,6 Mo en production) part dans `app_state` et ses têtes partent une deuxième fois dans `dokumente_koepfe_stand_seit`. À Z1 et K7 de voir si une seule suffit à l'ouverture.

### À poser : 20261223665000, branche `c4/srv2-platz-1224` @ 8eb1a6b21ce (partie de `c4/h98-suite-1224`)

- **Cause :** 629000 avait corrigé cette fonction (production : 1 208 → 6 ms). 149000 (les 13 autres profils) l'a réécrite à partir de l'ancien texte : les rôles sont relus à chaque ligne des droits.
- **Effet :** même place, mêmes lignes visibles, garde « compte actif du bureau » conservée. Aucun droit changé, pas de clé, avec inverse.
- **Avant de poser :** `prets/SRV2-SCHNELL-lectures-2.sql`, point 1. « lente » : poser. « rapide » : rien à faire, la migration ne change rien.
- **Banc** `fassung-platz-einmal` 2/2, tous les profils. La garde retirée exprès rend le banc rouge. Voisins : 36 fichiers, aucun rouge neuf (7 fichiers rouges, les mêmes sur `ff9c5fb8196`). Deux de ces rouges étaient mes propres bancs : réparés, verts.
- **624000 :** le fichier reconnaît maintenant aussi le texte laissé par 520300. Rien à reposer en production. Sans cela, une base neuve perdait une fonction sur sept, et le retour de 624000 s'arrêtait en erreur.

### À vérifier par COORD2 et COORD4

- Point 2 du même fichier : il montre si une autre accélération posée a été effacée de la même façon.
- `vertretung-pglite` : quatre migrations manquent dans sa liste, pas de moi : 20261223500000, 550001, 658000, 659000.
- **640000, 641000, 647000 et 648000 sont en production mais manquent dans `c4/h98-suite-1224`.** Une base remontée depuis le dépôt ne les aurait pas. Elles sont dans `c2/ma-lectures-index-1223` (bfee68eef29) et `c2/heure-pleine-1223` (0667f376c68).

## 9. Corrections effacées par une migration plus récente (demande de COORD4, 24.12.)

**Méthode.** La base est montée deux fois, migration par migration : dans l'ordre des numéros, puis dans l'ordre où les fichiers ont été écrits (depuis le 20.12.). Chaque version de 3 387 fonctions et de 938 politiques d'accès est gardée. Je cherche tout ce qu'un correctif a ajouté et qu'une version suivante a perdu, puis je compare les deux bases finales. Environ 60 cas relus.

**Résultat : je n'ai trouvé aucun droit élargi, aucun masque et aucun montant perdu.** Les masques du journal, les gardes de paie et les gardes du plan sont toujours là, souvent dans une fonction appelée.

| Effacé | Par | Effet | Réparé |
|---|---|---|---|
| 629000, `planspiel_fassung_platz` | 149000 | lent : 345 ms au lieu de 3 | 665000, avec inverse |
| 560000, `zwilling_eine_hand_lesen` | 20261222125100 | erreur 403 au lieu d'une réponse vide | 666000 **retirée** : 678000 (P1) fait la même chose |
| 560000, `zwilling_auftraege_lesen` | 140000 | la même chose | 666000 **retirée** : 678000 (P1) fait la même chose |

**678000 (P1), même texte que ma 666000 :** un compte refusé ne reçoit toujours aucune donnée ; il reçoit « vide » au lieu d'une erreur, comme décidé le 18.12. (clé `fix:403_rest_1218`, déjà allumée). L'ancien banc `fix-403-rest` était rouge pour cette raison ; il est vert.

**Perdu seulement dans une base neuve, bon en production si l'ordre de pose noté par COORD2 est exact :**

| Migration | Cause | Réparé |
|---|---|---|
| 651000 (Dokument-Abläufe), 652000 (`netz_eskalation_lesen`), 655000 (`zwilling_frist_wirkung`) | leur numéro vient après une migration qui change le même texte ; elles ne se posaient plus, avec un simple avertissement | ordre de `migrations-bootstrap.mjs`, comme en production |
| 624000 (`verlauf_direkt_verdeckt`) | la même chose, avec 520300 | 624000 reconnaît les deux textes |

**Retraits voulus, laissés tels quels :** retour du 24.07. sur les rôles multiples, blocage des semaines archivées (15.11.), autonomie sans plafond (21.12., ordre du Chef), `netz_pause_fragt_setzen` (garde remplacée par une plus stricte).

**Ce que le dépôt ne peut pas dire :** l'état réel de la production. Pour le savoir avec certitude, COORD2 lance `prets/SRV2-SCHNELL-empreintes.sql` (lecture seule, des noms de fonctions et des empreintes, aucune donnée) et dépose le résultat dans `prets/SRV2-SCHNELL-empreintes-prod.tsv`. Je compare fonction par fonction.

**Pour ne plus recommencer :** partir du texte en base, jamais d'un ancien fichier ; et lire les avertissements après chaque pose.

### Branche `c4/srv2-platz-1224` @ 402804bd0ec

- 665000 : en production. **666000 est retirée** (branche @ 9016a3a1400) : 678000 de P1 répare les deux mêmes lectures, au même effet. Ne pas la poser.
- La liste de `vertretung-pglite` est complète : 723 migrations, dans l'ordre.
- Voisins : 62 fichiers. 14 fichiers rouges au premier passage, 13 d'entre eux aussi sur `55c4988151f` ; le 14e (`t18-worker-nacht`) avait dépassé son délai sous charge, vert rejoué. Mon rouge neuf (un ancien banc qui ne connaissait pas 666000) est corrigé ; deux rouges de la base deviennent verts. Un essai de `t18` dépasse ses 20 s, sur la base aussi.
- **Attention aux retours :** jouer aujourd'hui l'inverse de 651000, 652000 ou 655000 effacerait aussi ce que 149100 et 152100 ont ajouté au même texte. Il faut alors rejouer ces deux-là ensuite.

## 10. Les demandes coupées après 8 secondes (« Rechnung » des erreurs)

Banc : PostgreSQL 17, délai de 8 s comme en production, tous les profils du bureau, 3 parties de 1,2 Mo par compte, pendant que d'autres essais chargeaient la machine.

| Demande | Avant | Maintenant |
|---|---|---|
| Lire `planspiel_fassung`, seul | 335 ms | **14 ms** (665000) |
| Lire, 16 personnes à la fois | 1,9 s, pire 2,1 s | **0,1 s, pire 0,2 s** |
| Ranger (`planspiel_fassung_ablegen`), 16 à la fois | 1,8 s, pire 2,2 s | **0,4 s, pire 0,6 s** |
| `netz_zwilling_verlauf`, 4 à la fois, première fois | non mesuré ici | 1,0 s, pire 1,1 s |
| La même, quatre fois plus de données | non mesuré ici | 1,2 s, pire 1,9 s |

- **`planspiel_fassung`** : la cause probable est `planspiel_fassung_platz`, mesurée à 1,2 s en production le 23.12. Lue à plusieurs, elle peut atteindre 8 s. **Tant que 665000 n'est pas posée, les coupures peuvent revenir.**
- **`netz_zwilling_verlauf`** : passe, sans coupure. À 16 à la fois avec quatre fois plus de données, le pire est 7,4 s : proche de la limite, mais seules deux ou trois personnes ont le droit de la lire.

## 11. Pas fait

- Aucune mesure en production, ni staging, ni suite complète.
- La réunion des petites lectures du Leitwerk est chez K7 (`planspiel_buendel_lesen_1223`).

## 12. La première ouverture de la ville (24.12., branche `c4/h98-erste-oeffnung-1224` @ 19c1e8a1756, base `c4/h98-suite-1224` @ abad7f0c93c)

| Demande de COORD4 | Fait | Avant | Après (banc) |
|---|---|---|---|
| Catalogue et autonomie avec leur version | 667000 + app | 1 190 ko à chaque ouverture | **4 ko** quand l'appareil les a déjà |
| `planspiel_lese_sicht_1223` une seule fois | app | 2 demandes | **1** |
| `tagesbericht_vertretungsplan` | 668000 | 30 à 45 ms | **9 à 11 ms** |
| `zwilling_autonomie_lesen` | 669000 | 91 à 104 ms | **75 à 83 ms** |
| `zwilling_auftraege_lesen` | rien | 1 à 7 ms | déjà au plus court |
| `netz_zwilling_verlauf` | rien | 330 à 540 ms | rien de sûr à gagner aujourd'hui |

**Comment marche la version.** Le serveur rend les deux grandes listes en morceaux de cent lignes, chacun avec l'empreinte de son contenu. L'appareil envoie les empreintes qu'il a ; seuls les morceaux différents voyagent. L'empreinte est calculée sur ce que cette personne reçoit maintenant, avec ses droits : une réponse périmée est impossible.
- Sur l'appareil (IndexedDB) : seulement ces deux listes, par compte, 14 jours au plus, effacées à la déconnexion. Les raisons, les réglages et le profil ne sont jamais gardés.
- Le calcul au serveur reste, avec 30 ms de plus au banc pour découper. Le gain est le transport.
- **La toute première ouverture sur un appareil reçoit encore tout** (1 190 ko). Le gain vient dès la deuxième, ou si l'app a déjà lu le catalogue avant.
- 667000 absente : l'app reçoit un 404, reprend l'ancien paquet et ne redemande plus. L'app peut donc partir avant la migration.

**Pourquoi la question des droits partait deux fois.** La liste envoyée d'avance avait 80 clés, le moteur en demande 91 : onze clés de la paie manquaient. Un banc tient maintenant les deux listes égales ; il est rouge si elles s'écartent, et dit comment refaire la liste.

**Ce que la mesure de COORD2 dit aussi.** `tagesbericht_team` rend 62 octets en 3 ms au banc et prend 0,36 s seul en production : ce temps est surtout le trajet. `zwilling_auftraege_lesen` (0,4 s) est dans le même cas. Raccourcir leur SQL ne se verrait pas.

**À poser, dans cet ordre, sans clé neuve :** 667000, 668000, 669000, chacune avec son inverse. Aucun droit ne change.

**Épreuves.** Quatre bancs neufs verts : réponse égale pour tous les profils du banc (667000, 669000), 45 mondes tirés au sort au caractère près (668000), l'app avec un serveur inventé. IndexedDB vérifié dans un vrai Chromium, écrit par un Worker et relu par la page. Voisins : 274 fichiers, 10 rouges au premier passage. Un venait de moi (texte d'AuthGate surveillé mot pour mot) : corrigé, AuthGate n'est plus touché. Les 9 autres sont rouges aussi sur la base ; `vertretung-pglite` devient vert, 8 restent.
**Pas fait :** ni staging, ni production, ni suite complète, ni la mesure des 12 à 13 s avec ces changements.

**Chez Z1 :** préparer au repos, une seule lecture du plan, première image d'abord. **Chez MA-3 :** les 190 lectures d'un coup quand la lecture des chats tombe.

## 13. Le catalogue avant la première ouverture, et l'ouverture de l'app (24.12., même branche @ 5c6e88133cf)

**Le catalogue arrive au repos.** `teileVorab({ sb, konto })` (`direkt/arbeiter/teileVorab.js`) demande les deux listes en morceaux et les range sur l'appareil. La toute première ouverture de la ville n'attend alors plus ces 1 190 ko, seulement 4 ko. Au plus une demande par heure et par compte ; rien ne s'affiche, aucune erreur. Il faut 667000 ; sans elle, rien ne se passe. Z1 l'a branché dans `c4/h98-erste-oeffnung-app-1224` : 12 s après le démarrage, seulement pour qui la ville est ouverte, clé `planspiel:vorbereiten_1224`.
Pas dans le paquet de l'app : ces noms changent en base, et le paquet se télécharge sans connexion.

**L'ouverture de l'app, mesurée avec les clés de la production** (`registre/stand-prod.json`, 24.12. 02:32) : relevée dans l'app montée, rejouée dans PostgreSQL 17, temps du serveur seul, sans le trajet, médiane de 9. Petites données inventées.

| Mitarbeiter, 32 demandes | Avant | Après |
|---|---|---|
| `app_state_eigen_viele_lesen` (26 semaines) | 171 ms | **37 ms** |
| la même, semaines à la taille de la production | 418 ms | **130 ms** |
| `kv_tabellen_lesen` (13 clés) | 71 ms | **30 ms** |
| `team_buendel_lesen` | 12 ms | pas touché |
| `role_permissions` | 10 ms | pas touché |
| `app_state` (photo), `nicht_stoeren_lesen`, `rechte_katalog` | 8 ms chacune | pas touché |
| `autopilot_stufen_lesen`, `netz_signal_regler_waechter_tage`, `profiles` | 7 ms chacune | pas touché |

| Geschäftsführung, 55 demandes | Maintenant | |
|---|---|---|
| `oeffnung_buendel_lesen` (1,27 Mo, presque tout le démarrage) | 137 à 147 ms | pas touché |
| `zwilling_fakten_lesen` | 35 ms | pas touché |
| `zwilling_fakten_melden` | 28 ms | pas touché |
| `kv_tabellen_lesen` (60 fils de chat) | 21 ms | pas touché |
| `verlauf_nutzung`, `planspiel_buendel_lesen_1223`, `plan_wochen_lesen`, `team_buendel_lesen` | 13 ms chacune | pas touché |
| `zwilling_schirm_lage_lesen` | 12 ms | pas touché |
| `rechte_katalog` | 11 ms | pas touché |

**Honnêtement : deux demandes sur vingt valaient une correction**, les deux premières du Mitarbeiter. Chez la Geschäftsführung, je n'ai trouvé aucune cause isolée comme chez le Mitarbeiter ; le temps se partage entre beaucoup de petites vérifications de droits.

**Ce qui n'allait pas chez le Mitarbeiter :**
- **670000** : une seule demande posait 452 fois la question « est-ce un Mitarbeiter ? » et relisait 49 fois toutes les Stammdaten. La réponse est gardée le temps de la demande. Elle est jetée à la moindre écriture, avec un autre jeton ou une autre personne.
- **671000** : pour chaque semaine, PostgreSQL calculait la version visible ET la version vide, puis en jetait une. Et il relisait le magasin pour des semaines passées, visibles de toute façon.

Aucun droit ne change, aucune clé neuve, chaque migration a son inverse. Les quatre fonctions de 670000 et `app_state_b6_woche_sichtbar` ont en production exactement le texte que j'ai lu. `app_state_ma_projektion` y a un autre texte : 671000 cherche sa ligne ; si elle ne la trouve pas une fois, elle prévient et laisse cette fonction. **COORD2 : lire les avertissements.**

**Épreuves :** deux bancs neufs verts. 670000 : chaque compte, chaque clé du magasin sauf `state:dokumente`, même réponse ; le banc devient rouge quand on retire la garde des écritures. 671000 : semaines passées, courante, futures, envoyées par nom ou par numéro, étiquettes impossibles, clé allumée et éteinte.
**Bancs voisins (sans navigateur), sur `c4/h98-erste-oeffnung-1224` :** 275 fichiers, 3 050 épreuves. 10 rouges dans 11 fichiers ou préparations ; les mêmes, mot pour mot, sur la base sans mes migrations. Un seul venait de moi : `b6-woche-gesendet…` ⑤, qui rejouait un vieux texte par-dessus 671000 ; sa chaîne rejoue maintenant 671000 aussi, vert (5/5).
**Sur la nouvelle tête** (`c4/h98-ma-schnell-1224`, parti de `c4/h98-naechste-1224` @ 97c5790ee50) : 350 fichiers voisins, 3 793 essais, 3 657 verts, 11 rouges. Huit fichiers rouges le sont aussi sur la base. Les trois autres : `wache1-jede-tabelle` (cause 20261224000500, corrigée dans `c4/h98-prod-gleich-1224`), `stamm-oeffnen-browser` (demande un vrai navigateur et une construction de l'app, pas joué ici), `spiegel-inkrementell-pglite` (une mesure de durée, rejouée seule : le même essai est rouge avec et sans mes migrations, `state:fuelreq` 1,03 contre 1,04 ms, limite environ 0,8 ; pas de moi).

## 14. La production comparée au dépôt (empreintes de COORD2)

5 130 empreintes lues, comparées à une base montée depuis abad7f0c93c.
- **Égales : toutes les fonctions communes sauf 13**, et 4 déclencheurs d'`app_state`. Pour cela, il faut les étapes 1 à 40, comme en production.
- **3 des 13 sont expliquées** : l'ordre de pose. La production a la bonne version (`dok_ablauf_ma_glocken`, `dok_ablauf_ma_soll`, `zwilling_frist_wirkung`) ; `4d3569a636d` corrige la base neuve.
- **1 autre, très probablement la même cause** : `netz_eskalation_lesen`.
- **9 et les 4 déclencheurs : pas expliqués.** `prets/SRV2-SCHNELL-textes.sql` (lecture seule, du code, aucune donnée) me donne leur texte ; résultat dans `prets/SRV2-SCHNELL-textes-prod.txt`.
- **31 fonctions existent en production et pas dans cette base.** Fichier trouvé : `dokumente_kopf_stand_nachfuehren_1223` (646000), `netz_schutz_karte_1223` (652000), `v2_unterkunft_storno_rest_…` (635000), `v2_pilot_passage_…` (20261220700000, seulement dans l'ancien commit 3420216feaf).
  **Aucun fichier trouvé** (faux, voir la section 16), ni dans les branches récentes ni dans l'historique depuis le 18.12. : `v2_dossier_mehrere_an`, `v2_dossier_phasen_…`, `v2_dossier_statistik_an`, `v2_ja_veraltet_an`, `v2_praeferenz…`, `v2_sicht_audit_…`, `zwilling_auftrag_ja_entwerten` et `_version`, `zwilling_entscheidung_…`, `zwilling_rueck_darf`. Si la base devait être refaite depuis le dépôt, elles manqueraient. COORD2 : d'où viennent-elles ?
- Droits d'exécution : deux écarts, `med_maske` et `med_stueck_verdeckt`, plus fermées en production que dans le dépôt.

### Suite du 24.12. : les textes de production sont arrivés
- **671000 passera** : `app_state_ma_projektion` a en production le même contenu, deux lignes dans un autre ordre ; l'ancre s'y trouve une fois.
- `audit_g6_funktionen_aus_spur` : même date écrite en heure mondiale, pas un écart. Les quatre déclencheurs `kv_spiegel` / `kv_lese_form` : mêmes 123 et 120 clés, autre ordre.
- `dokumente_kopf_stand_folgen` (646000), `netz_cockpit_teil` (631000) : posées en production, absentes de la base comparée. Expliqué.
- `zwilling_auftrag_unklar_klaeren`, `zwilling_ja_garde`, `zwilling_ja_zeile` : 662100 et 662200. **662200 n'existe que dans `prets/`, pas dans `supabase/migrations`** ; l'inverse aussi.
- **`zwilling_auftrag_ja` et `v2_erinnerungen_zurueckgezogen` ont en production un autre texte que le dépôt.** La première refuse un Ja périmé (`v2_ja_veraltet_an`), garde absente du dépôt. La seconde ne rend pas les mêmes colonnes : dépôt `(tag date, anzahl)`, production `(tag text, typ text, anzahl)`, avec un autre droit d'entrée. Si un ancien fichier du dépôt est reposé, la garde disparaît. COORD2 : mettre ces textes dans `supabase/migrations`.

## 15. Les fonctions lentes, par temps total et par jour
Le relevé du 23.12. (16:09) cumule 62 jours. Les corrections de cette semaine n'y pèsent presque rien.

| Fonction | Total 62 jours | Mesuré ici avec les clés et le code d'aujourd'hui | Fait |
|---|---|---|---|
| `kv_zeilen_lesen` | 15 824 s | 25 clés d'un coup : 26 à 33 ms selon le rôle ; seul `state:dokumente` (8 Mo) coûte 120 ms | rien : déjà refaite (622000) |
| `kv_tabellen_lesen` | 13 063 s | 27 à 36 ms ; Mitarbeiter 26 semaines : 50 ms | 670000 + 671000 |
| lecture directe d'une clé d'`app_state` | 10 232 s | 0,5 à 5 ms | rien |
| `zwilling_fakten_lesen` | 8 469 s | 32 ms, dont 16 à relire les chaînes | rien : gain possible 13 s par jour, contre un état de plus à tenir juste |
| `app_state_eigen_viele_lesen` / `_lesen` | 13 117 s | 34 ms au plus (Mitarbeiter) | 670000 + 671000 |
| **`ln_mail_lns`** | **4 814 s** | **76 → 18 ms** (8 Mo de fiches, 300 LN) | **20261224001000** |
| `zwilling_katalog_stand`, `glocke_meldungen` | 3 288 s | 3 ms, 5 ms | rien |
| `app_state_eigen_schreiben` | 1 252 s | 47 ms au plus | rien |

**20261224001000** : le relais des mails (service seul) ouvrait toutes les fiches à chaque passage pour n'y prendre que les LN. Il lit maintenant les en-têtes déjà rangés, quand ils décrivent exactement la version présente ; sinon le chemin d'hier. Même réponse et même ordre au caractère : 600 fiches inventées, droites et tordues, en-têtes à jour, en retard, absents, en double, valeur cassée. Empreinte de départ égale à celle de production. Aucun droit, aucune clé.

**Demande à COORD2 :** `prets/SRV2-SCHNELL-jour.sql` (lecture seule, aucune donnée). J1 moins le relevé d'hier donne la vraie dernière journée ; J3 donne les tâches de l'horloge ; J4 et J5 l'écoute en direct, la plus grosse dépense du relevé d'hier (72 736 s, devant toutes les fonctions). Sans ce relevé je corrigerais au hasard.

## 16. Une base neuve pareille à la production — `c4/h98-prod-gleich-1224` @ ebbe6444b7e (base `c4/h98-naechste-1224` @ cd722aa4e0a)
**Correction de la section 14 :** les fonctions « sans fichier » en avaient un. Elles ont été posées depuis `docs/plan-1217/compte3/besoins/`, sans entrer dans `supabase/migrations`. Ma première recherche ne regardait que `supabase/`.

**Résultat :** 4 811 empreintes égales ; plus aucune fonction de production ne manque ; mêmes droits d'exécution. COORD2 n'a pas d'autre texte à lire.

| Lu en production | Dépôt avant | Maintenant |
|---|---|---|
| `v2_dossier_phasen_…`, `zwilling_entscheidung_phase(n)_…` | absent | 20261220700100 |
| `v2_dossier_mehrere_an`, `zwilling_entscheidung_operationen_…` | absent | 20261220700200 |
| `v2_dossier_statistik_an`, `zwilling_entscheidung_bezu…` | absent | 20261220700300 |
| `v2_sicht_audit_…` et sa tâche de nuit | absent | 20261220700400 |
| `v2_praeferenz…` | absent | 20261220700500 |
| `v2_ja_veraltet_an`, `zwilling_auftrag_ja` et ses deux sœurs | absent ou autre | 20261220700600 |
| `v2_pilot_passage_…`, garde et déclencheur | absent | 20261220700000 (texte de 3420216feaf) |
| `v2_erinnerungen_zurueckgezogen` | autres colonnes, autre droit | 20261223030100 |
| `v2_unterkunft_storno_rest_…` | absent | 20261223635000 (branche c2/h103-1224) |
| `dokumente_kopf_stand_folgen`, `…_nachfuehren_1223` | autre, absent | 20261223646000 (branche c2/dokumente-schreiben-1223) |
| `zwilling_auftrag_unklar_klaeren`, `zwilling_ja_garde`, `…_zeile`, `zwilling_rueck_darf` | autre, absent | 20261223662100 et 662200 (étaient dans `prets/`) |
| `netz_cockpit_teil` | même effet, autre texte | 20261223631100 |
| `audit_g6_funktionen_aus_spur` | pareil : même date écrite en heure mondiale | rien |
| quatre déclencheurs `kv_spiegel`, `kv_lese_form` | pareil : mêmes clés, autre ordre | rien |
| `app_state_ma_projektion` | pareil : deux lignes dans un autre ordre | rien |

**Rien de tout cela n'est à poser en production.** Les huit fichiers écrits ici ne font rien là où la fonction existe. Les textes d'origine ne sont pas changés d'un mot.
**Restent différents, expliqués :** les fonctions changées depuis la lecture des empreintes (667000 à 671000, 678000, 1224…) ; 294 gardes `konto_gueltig_sperre`, posées par un interrupteur allumé en production ; `med_maske` et `med_stueck_verdeckt`, fermées par `lot_l_med_maske_schalten(true)`, allumé en production ; les gardes des schémas `cron` et `realtime`, absents du banc.
**À savoir :** `v2_erinnerungen_zurueckgezogen` s'ouvre en production avec `ansicht.plan`, alors que 20261223030000 voulait la Leitung seule. Je reproduis la production, je ne tranche pas.
**Banc :** `basis-wie-produktion.test.js`, 3/3 : 41 empreintes de production, reposer ne change rien, retour puis repose rend le même état, une saisie arrête le retour. Voisins : 167 fichiers, en cours.
**Encore à lire (COORD2) :** `prets/SRV2-SCHNELL-empreintes-tables.sql`. Les empreintes couvrent les fonctions, gardes et déclencheurs, pas les colonnes, contraintes et index.

## 17. `planspiel_lese_sicht_1223` (signalée par Z1) — `c4/h98-schnell-3-1224`
Au banc de Z1 : 4,1 s, parce que sa base est simulée dans le navigateur. Sur un vrai PostgreSQL : environ 100 ms. Un tiers partait à juger 2 001 lignes du Verlauf pour répondre « offen ». **20261224001100** cherche d'abord une ligne visible ; si la table a plus de 2 000 lignes, cette ligne suffit pour la même réponse. Environ 100 → 65 ms pour la Geschäftsführung, inchangé pour les profils qui ne lisent pas le Verlauf. Même réponse pour 15 profils, 634 tables et les tailles limites (0 à 2 500 lignes). Empreinte de départ égale à la production. Aucun droit, aucune clé.
Seul cas où le mot pourrait changer : une garde qui tomberait en erreur sur une ligne plus loin que la première (« unbekannt » hier) ; aucune table ne le fait au banc.

## 18. Les tables de la production comparées à une base neuve (24.12.)
2 613 empreintes lues, **2 558 égales** : colonnes, contraintes, index, vues et droits d'environ 625 tables.
- **Expliqué :** `fahrzeuge` (la lecture passe par colonne quand `20261113432910` est allumée) ; deux tables de cette nuit (`ketten_medizin_kopie_1224`, `zwilling_projekte_deckel_vorher`) nées après la lecture ; 37 tâches que le banc ne pose pas, toutes nommées dans une migration.
- **À regarder :** colonnes d'`app_state` et de `profiles` ; contraintes de `profiles` et de `netz_schritt_steuerung_versionen` ; index de 12 tables, surtout du plan (`schichten`, `schicht_zeilen`, `zuweisungen`, `plan_bloecke`…). L'empreinte dit « différent », pas « quoi ».
- **Sans fichier :** la tâche `zwilling-vertretung-rechte-1223`.
`prets/SRV2-SCHNELL-tables-2.sql` (lecture seule, aucune donnée) donne ces définitions ; j'écris ensuite les fichiers qui manquent.

## 19. La vraie journée en production (23.12. 16:09 → 24.12. 05:22, différence des deux relevés)
| Demande | Temps | Appels | Moyenne |
|---|---|---|---|
| `verlauf_seite_brut` | 903 s | 5 820 | 155 ms (663000 posée pendant la période) |
| `kv_zeilen_lesen` | 641 s | 10 836 | 59 ms |
| `plan_wochen_lesen` | 391 s | 1 546 | 253 ms |
| `planspiel_buendel_lesen_1223` | 416 s | 443 | 938 ms |
| `planspiel_lese_sicht_1223` | 330 s | 221 | 1 491 ms |
| `netz_zwilling_verlauf` | 239 s | 120 | 1 994 ms |
| `app_state_eigen_viele_lesen` | 208 s | 459 | 453 ms |
| `GET planspiel_fassung` (la copie rangée) | 204 s | 131 | 1 557 ms |
Les deux paquets et `GET planspiel_fassung` n'étaient pas dans le premier relevé : leur total court depuis leur naissance (23.12.). Au banc, toute la première ouverture coûte 1,5 s au serveur ; en production une seule demande en coûte autant. Les tables d'essai sont trop petites, il faut mesurer sur place, demande par demande et fonction par fonction :
- **Production :** `prets/SRV2-SCHNELL-sonde-lesen.sql`, en transaction « read only » : la base refuse toute écriture. Les demandes qui écrivent (`zwilling_fakten_lesen`, `zwilling_messung_lesen`) n'y sont pas.
- **Staging seulement :** `prets/SRV2-SCHNELL-sonde-ville.sql`, l'ouverture entière.
Ma première version voulait jouer l'ouverture entière en production et l'annuler à la fin : contraire à la règle « nos essais n'écrivent jamais dans la vraie base ». COORD4 l'a arrêtée, elle n'y a pas tourné.

## 20. La sonde de lecture en production (24.12., second passage) : les vrais temps, demande par demande
Toute l'ouverture : **2 828 ms** au serveur. Les plus lourdes : `planspiel_lese_sicht_1223` 388 ms, `netz_zwilling_verlauf` 240, `tagesbericht_team` 183, `plan_wochen_lesen` 144 + 139 + 33, `planspiel_zeit_lesen_1223` 134, `planspiel_kom_lesen` 120.
- **`verlauf_seite_brut` est saine :** 9 à 21 ms par appel. **`kv_zeilen_lesen` aussi :** moins de 15 ms par clé, sauf `state:dokumente` 68 (2,7 Mo), `state:msgs` 38 (1,6 Mo), `state:fuelreq` et `state:zeitbefunde` 18. Leur grand total de la journée vient du nombre d'appels.
- **`plan_wochen_lesen` :** réécriture essayée, aucun gain, abandonnée. L'app la demande trois fois avec des semaines qui se recouvrent (3 dans 15 dans 26) : 316 ms et 3,8 Mo au lieu de 139 ms et 1,7 Mo. Transmis à Z1.
- **`planspiel_kom_lesen` :** laissée, cause de production inconnue, environ 10 ms à gagner sur la base locale.
- Le temps propre par fonction n'est pas lisible en production (réglage refusé).

## 21. Quatre lectures de plus — `c4/h98-schnell-3-1224` @ 020280a3279, ÉCRITES, NON POSÉES
Toujours le même défaut : la même question de droit posée à chaque ligne. Temps mesurés sur la base locale, remplie de données inventées.
| Migration | Quoi | Avant → après | En production aujourd'hui |
|---|---|---|---|
| 20261224001200 (après 1100) | Droits de la Ville : une clé visible est « offen », sa valeur n'est plus lue | 65 → 48 ms | 388 ms avec 1100 ou avant, selon l'heure du relevé |
| 20261224001400 | `tagesbericht_team` : le droit demandé une fois par personne, plus par jour écrit (334 → 16 fois) | 68 → 10 ms | 183 ms |
| 20261224001500 | `planspiel_zeit_lesen_1223` : le droit sur les demandes de plein demandé une fois, plus 1 500 fois | environ 400 → 49 ms | 134 ms |
| 20261224001600 | `zwilling_stufe5_lesen` : le seuil cherché seulement pour les lignes du catalogue qui ont une ancre | environ 45 → 25 ms | 78 ms |
**Droits :** aucun changé. 1500 ajoute `planspiel_zeit_tank_1224()` : mêmes conditions que la table (`app_state_lesbar('state:fuelreq')` et `konto_gueltig()`), fermée à anon ; le banc compare, compte par compte, sa réponse à la lecture directe de la table. La règle d'accès de la table ne bouge pas.
**Preuve :** 126 réponses comparées (16 rôles, un compte inconnu, personne), 0 différence ; `drei-lesungen-1224.test.js` 3/3 ; dossier `srv2-schnell2-1223` 43/43. Voisins (139 fichiers) : pas encore joués.

## 22. Les index et la tâche sans fichier — `c4/h98-prod-gleich-1224` @ 6d0b072a6cd
**20261224001300** : 12 index en double que la production n'a plus, et la tâche `zwilling-vertretung-rechte-1223`. Rien à poser en production.
**Voisins :** première moitié, 87 fichiers, 903 essais, 6 rouges. Cinq venaient de l'arbre d'essai sans `docs/` : rejoués verts. Le sixième est le balayage `garde-ausfuehrung` : `planspiel_gedaechtnis_zahlen` et `planspiel_regler_zahlen`, déjà sur la tête commune, n'y sont pas inscrites. Seconde moitié en attente.
**Constat, à décider :** en production `zwilling_auftrag_ja` regarde si le Ja est tombé avant de vérifier le droit. Un compte sans droit qui connaît l'identifiant reçoit alors PT409 au lieu de 42501 ; il ne peut rien valider. Texte de la production gardé tel quel.

## 23. Un lot, une branche (24.12., sur h108 b57acb64781)
| Branche | Contenu | État à 07:58 |
|---|---|---|
| c4/lot-ja-recht-1224 @ e3a244494f6 | 20261224001700 : « Ja », le droit d'abord | verte, dans la file |
| c4/lot-dossier-erste-note-1224 @ 89c4c6b47db | 20261224001900 : première note d'un dossier | verte, dans la file |
| c4/lot-lese-sicht-1224 @ edef1252ab8 | 20261224001100 puis 1200 | banc en attente |
| c4/lot-tagesbericht-team-1224 @ 5bcc6f88bf5 | 20261224001400 | banc en attente |
| c4/lot-planspiel-zeit-1224 @ 835f7297cc9 | 20261224001500 | banc en attente |
| c4/lot-stufe5-1224 @ 2215d928926 | 20261224001600 | banc en attente |
| c4/lot-prognose-3000-1224 @ cddc6a537dd | prévision dès la première semaine, app seule (003000 déjà en base) ; remplace 9a5105c20ba et la 1800, à ne jamais poser | 84 essais verts, voisins en cours |
| c4/lot-bancs-rouges-1224 @ 5af8453a698 | essais seulement : rouges d'A5 et de la base | deux bancs du Tagesbericht à rejouer |

## 24. La première note d'un dossier (20261224001900)
`zwilling_entscheidung_phase_notieren` : sans note encore, « p_von = letzte » valait NULL et la vérification ne refusait rien. Un dossier seulement gespeichert acceptait « ausgeführt → geprüft ». NULL compte maintenant pour non. L'app annonce toujours un départ permis : rien ne change pour elle. Empreinte de la production 91d9d630…, retour exact.

## 25. La base du dépôt contre la photo de la production
Le banc m02 compte 1 876 écarts : `manifest-produktion.json` est ancien. Une relecture en lecture seule (COORD2, `scripts/db-manifest.mjs`) est nécessaire. Aucun écart n'a été ajouté aux exceptions.

## 26. Ce que les migrations ont vraiment gagné (24.12., posées à 08:30)
Mesuré sur MA base inventée, pas en production : médianes en ms, avant et après en alternance, réponses identiques. D'autres essais tournaient sur la machine ; un écart de quelques ms ne dit rien.
| Migration | Direction | Einsatzleiter |
|---|---|---|
| 1100 | 107 → 60 | 91 → 85 |
| 1200 | 64 → 46 | 102 → 114 : aucun gain |
| 1400 | 51 → 9 | refusé avant comme après |
| 1500 | 337 → 36 | 30 → 29 : aucun gain |
| 1600 | 31 → 16 | 38 → 16 |

## 27. Les 3,4 s de `planspiel_lese_sicht_1223` : l'app n'est pas concernée
**Prouvé en production** (sonde de COORD2, `SRV2-SCHNELL-sonde-sicht-prod.txt`). La mesure avait pris 120 tables par ordre alphabétique, dont quatre que l'app ne demande jamais et dont le droit est vérifié ligne par ligne : chat 1 226 ms, `app_state` 699, `app_state_signal` 607, Kraftstoff 343.
Avec la vraie liste de l'app : direction **148 ms** (236 au premier appel), Einsatzleiter **525 ms** (580). Pas de migration : elle n'aurait rien fait gagner à personne.
**Ce qui reste :** les clés de l'Einsatzleiter, 440 ms, dont `state:fuelreq` 167, `state:zeitbefunde` 78, `state:antraege` 47. C'est le filtre de sa part. Pour `state:fuelreq`, il retire 58 champs de montants, dont 56 déjà réunis en un seul passage. Aucun gain simple vu à la lecture du code ; rien essayé.

## 28. « Rückgängig » effaçait un objectif standard — `c4/lot-regler-zurueck-1224` @ 6a2d26dbae1
Les objectifs posés par la migration 20261223150300 étaient lus comme « pas de valeur ». « Rückgängig » les effaçait donc, et le 95 % général ne pouvait pas être repris. Sept fichiers d'essais, 91 verts, dont un essai neuf : 95 → 90 → Rückgängig → 95.

## 29. `app_state`, 181 Mo : le constat (rien à effacer)
Déjà relevé le 23.12. (section 3 ici, section 4 de `SRV2-SCHNELL-2.md`) ; la table faisait alors 202 Mo.
- **Ce qui grossit :** les fichiers, 148 Mo, environ 60 Mo de plus par mois. Chacun est écrit deux fois : dans la base et dans le stockage. COORD2 a compté : tous sont dans le stockage, même taille, 0 écart. Le reste, 455 clés, pèse 54 Mo.
- **Qui le lit au démarrage :** des clés une par une, pas la table entière. La lecture directe d'une clé prend 12,8 ms en moyenne (895 712 appels depuis le 22.10.). La plus lourde du relevé est `state:dokumente` : 2,7 Mo, 68 ms.
- **La lecture à 2,3 s** (1 482 appels depuis le 22.10., trois familles de clés entières) ressemble à un script de contrôle (`scripts/daten/cmp-paie-nov.mjs` a cette forme). Je n'ai pas trouvé cette forme dans le code de l'app. L'appelant réel n'est pas prouvé.
- **En souffre-t-on ?** Rien ne montre que la taille ralentisse une lecture des gens. Elle pèse sur la sauvegarde et sur les tâches qui lisent tous les fichiers.
- **Proposition, inchangée :** pas b) lire les fichiers dans le stockage (clé `dateien_file`, test d'abord), puis pas c) ne garder qu'un renvoi dans la base. Les deux attendent l'accord du Chef.

## 30. Deux rouges du serveur expliqués
- « eine Hand » (durée) : `perf:zwilling_stufe5_1222`, allumée en production, manquait au banc. Avec elle : 37 → 9 ms au banc ; sur la grande base inventée, 120 → 7 ms, même réponse.
- W4 (ordre 3.1 / 3.2) : la politique Pilot-Passage était posée avant la 3.2 dans le banc, après elle en production.
- `c2-cles-2bis-1219` n'était pas rouge : son rapport manquait dans mon arbre d'essai.

## 31. Un stockage de fichiers muet — `c4/lot-stockage-muet-1224` @ a8a670e55b1
Si le stockage ne répond pas du tout, la lecture attendait 30 s puis échouait, sans relire la base ; l'enregistrement, fait dans la base, restait « en attente » sur l'appareil et repartait sans fin (aussi en `dual`, la production d'aujourd'hui ; mesuré par le vrai `saveFile`). J'avais d'abord écrit « annoncé comme échoué » : c'était faux. Maintenant : la base prend le relais après 5 à 6 s de silence, puis tout de suite pendant une minute ; l'enregistrement attend 10 s au plus.
Essais : 7 neufs. Voisins : 47 fichiers, 694 verts ; 7 rouges, dont 5 de ce lot, corrigés et rejoués. Restent deux bancs m02, qui comparent les migrations à un relevé ancien de la production ; le lot ne touche aucune migration.
Protocole pour la base de test : `SRV2-SCHNELL-DATEIEN-TEST.md`.
Réuni avec h139 et le J5 de MA-2 (530484b6e74), sans conflit : J5 agit quand la base est en panne, ce lot quand le stockage se tait. La règle commune : la base décide. `dateien-stumm-und-panne.test.js` essaie les deux ensemble, rouge avec l'ancien code.
Base de test (COORD2, 09:13) : aucun écart de droit entre base et stockage. Pas essayés, faute de fichier : Tankbeleg, paie, Chat, Material.

## 32. Trois rouges vus par A5 : les essais étaient trop vieux
- **`rls-app-state`, `s1-rls-fermer` :** leur base est construite sans 20261223621000, et 20261223659100 s'arrête alors. Réparé dans `c4/lot-bancs-rouges-1224`. Aucune table lue trop largement trouvée.
- **Ce que 659100 ouvre, regardé à part** (base inventée, 149 clés, 16 profils) : quatre clés de plus pour le Planspiel (`state:fuhrpark`, `state:material`, `state:unterkunft_probleme`, `state:fuelwk`), en lecture seule. Rien pour le Mitarbeiter, ni paie ni santé. Le serveur reconnaît le Planspiel à un en-tête de requête, que l'appelant pourrait poser lui-même ; il lui faut quand même le droit « planspiel.lesen ».
- **`material-rueckgabe-einreichen` :** l'essai attendait la forme d'avant le 23.12. ; mis à jour, et l'attente du réseau y est essayée.

## 33. La photo de nuit : 41 Mo au lieu de 71, il ne manque rien d'après les chiffres lus (24.12., 12:58)
Les deux nombres ne parlent pas de la même chose.
- **41 Mo**, c'est `gewicht_bytes` : les **tables** de saisie, compressées. Ce nombre était déjà 39 à 40 Mo chaque nuit depuis le 15.12.
- **71 Mo**, c'était l'**ancien magasin** `app_state` (texte, mesuré le 12.11.). Depuis 20261223650000 il est rangé à part, dans `sicherung_kv` et `sicherung_kv_werte`, et n'entre pas dans les 41 Mo. Il est bien copié : 795 valeurs, 167 Mo, première copie en 11 s (relevé de COORD2, `SRV3-GRUND-lecture-prod.txt`).
- La photo dit elle-même ce qu'elle laisse : `event_log` seulement, voulu.
- **Preuve à lire :** `prets/SRV2-SCHNELL-sicherung-41.sql` (lecture seule, essayée sur une base inventée) : les deux parts côte à côte, les tables absentes, les tables sans classe, les réglages de plus de 16 Mo. Ces derniers sont laissés de côté et **rien ne l'écrit** dans la photo : la question 4 dit s'il y en a.
- **Ce qui reste vrai :** toutes ces photos sont dans la même base que l'app. Aucune copie hors de la base n'est prouvée (0 sur 13). Il faut le geste du Chef : `docs/sicherung/INSTALLATION-SIMPLE.md`.
