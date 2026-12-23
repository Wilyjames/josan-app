# SRV2-SCHNELL, deuxième partie

**En une phrase : trois migrations et trois clés éteintes sont prêtes. La Lage passe d'environ 60 à 36 lectures par ouverture, le journal ne ralentit plus quand il grossit, et la photo de sauvegarde peut se faire sans les fichiers. Rien n'est posé, rien n'est effacé.**

## À prendre
| Quoi | Branche et sha | Base |
|---|---|---|
| Serveur (631000, 632000, 633000) et photo de sauvegarde | `c4/app-srv-schnell2-1223` @ `98163d149cd` | `reprise/c2-h96g-1223` @ 309f79cdf0e |
| Lecture groupée dans l'app (déjà réunie par S5) et droits prêtés | `c4/app-srv-schnell2-lage-1223` @ `3c6fc18b885` | `c4/smart-josan-lage-1223` @ 9758b781efa (S5) |

**Avant de prendre la branche de la Lage :** elle a besoin de celle de S5 et change deux lignes de `AuthGate.jsx`, terrain de COORD2. Elle contient aussi 632000 (même fichier).

## Urgent : 20261223634000, « Zur Kenntnis genommen »
- **À prendre :** `c4/app-srv-schnell2-1223` @ `3ce1d29dbbf`, `supabase/migrations/20261223634000_kenntnis_genommen_index_recht_1223.sql`. Retour : `supabase/rollback/20261223634000_kenntnis_genommen_index_recht_1223_inverse.sql`. Elle ne dépend d'aucune autre migration de ce lot. Sans clé, sans changement dans l'app.
- **Cause :** un index sur les alertes calcule `netz_signal_einmal_von` avec les droits de la personne qui écrit. Cette exécution lui était retirée.
- **Correction :** l'exécution de cette seule fonction est rendue aux personnes connectées. Elle ne fait que du calcul de texte et ne lit aucune table.
- **Contrôle « chacun ses alertes » :** il reste dans la règle de ligne de `notifications`, inchangée. Il ne peut pas être mis dans la fonction : l'index l'appelle avec deux textes, sans savoir à qui est l'alerte.
- **Vérifié :** refus sans elle pour les neuf types ; avec elle, 15 profils et un Mitarbeiter marquent la leur, jamais celle d'un autre ; anon reste dehors ; retour exact.
- **Avant et après la pose :** `SRV2-SCHNELL-634000-lecture.sql` (lecture seule). Elle cherche aussi d'autres index avec la même panne ; sur ma base, il n'y en a pas.

## 20261223635000, Restkosten d'une Unterkunft annulée (404, R22)
- **À prendre :** `c4/app-srv-schnell2-1223` @ `a8746a224a8`, avec son retour.
- **Cause :** la clé `concept:v2_unterkunft_storno_1220` est allumée en production, mais la migration n'a jamais quitté `docs/plan-1217/compte3/besoins/`. L'appel est juste, c'est la migration qui manque.
- **Ce qu'elle pose :** le SQL de compte 3 sans un mot changé, selon la décision du Chef du 20.12. : une table neuve et vide, une lecture (`ansicht.unterkunft`) et une saisie (`schreiben.unterkunft`).
- **À savoir :** aucun écran ne saisit encore ces frais. Seul le 404 disparaît ; l'écran continue de dire « Preis nicht festgelegt ».
- **Retour :** il s'arrête si des frais ont été saisis, pour ne rien effacer.

## Les lots
| Migration ou clé | Ce qui change | Ordre de pose |
|---|---|---|
| 20261223631000 + clé `fix:403_cockpit_1223` | `netz_cockpit_teil` répond « pas le droit » par une réponse vide au lieu d'un 403 (QM, LN-Manager). Même droit | App, migration, puis clé |
| 20261223632000 + clé `josan:oeffnung_buendel_1223` | Une seule lecture groupée à l'ouverture. Si elle manque ou échoue, l'app lit comme aujourd'hui | Migration, app, puis clé. Agit seulement avec `josan:zwilling_eins_1223` et `zwilling:nach_planspiel_1223`. Jamais pour un compte Mitarbeiter |
| 20261223633000, sans clé | `verlauf_gezielt` lit le journal une fois au lieu de dix | Migration seule. Si `verlauf_seite` change un jour, l'ancien chemin reprend tout seul ; il faudra alors refaire cette migration pour garder la vitesse |
| Clé `sicherung:ohne_dateien_1223`, sans migration | La photo de toute la maison ne recopie plus le contenu des fichiers | App, puis clé. De préférence après la sauvegarde de nuit de SRV3 (650000) |

Retour : chaque migration a son inverse dans `supabase/rollback/` ; pour une clé, l'éteindre.

## 1. La Lage
**App montée** (téléphone, processeur ralenti 4 fois, 60 ms de réseau, médiane de 3, même texte à l'écran) :
| Profil | Lectures | Première ligne (ms) |
|---|---|---|
| Chefin | 63 → 38 | 3 102 → 2 886 |
| Einsatzleiter | 60 → 36 | 3 433 → 3 048 |
| QM | 56 → 33 | 3 079 → 2 881 |
| LN (`lnb`) | 53 → 31 | 3 567 → 3 381 |

La liste entière ne gagne presque rien : Einsatzleiter 4 658 → 4 588, QM 3 542 → 3 581. Le reste du temps est dans l'app, pas dans les lectures.

**Serveur seul**, 23 lectures contre une (60 ms de réseau) :
| Essai | Médiane (ms) |
|---|---|
| 40 personnes ouvrent chacune une fois en 10 s | 633 → 209 |
| 40 personnes en 3 s | 677 → 208 |
| 8 personnes | 647 → 209 |
| 8 personnes qui rouvrent sans arrêt | 706 → 306 |
| 40 personnes qui rouvrent sans arrêt | 1 451 → 1 524 : **aucun gain** |

Égalité : 345 réponses, 15 profils, 0 différente, dont 33 refus identiques. L'ordre de `plan_wochen` n'est pas fixé aujourd'hui ; je compare donc sans l'ordre.

**Reste :** environ 9 lectures viennent d'une double relecture des droits (`role_permissions`, `rechte_katalog`), 8 à 10 s après l'ouverture. Elle existe aussi clé éteinte.
- **Cause :** les moteurs du Zwilling et du Planspiel tournent à part de l'écran et relisent chacun toute la table des droits au départ, alors que l'app vient de la lire.
- **Zwilling, corrigé :** clé `zwilling:rechte_geliehen_1223` (éteinte, sans migration). La page prête au moteur la table complète qu'elle a lue au serveur et qui vaut encore ; sinon il lit comme aujourd'hui. Quand un droit change, il relit au serveur.
  - **À prendre :** `c4/app-srv-rechte-1223` @ `605196d3d00`, déjà réuni avec `c4/app-gesamt-1223` @ 2fb51567c5a (un conflit résolu dans `rechner.js`). Travail d'origine : `c4/app-srv-schnell2-lage-1223` @ `3c6fc18b885`.
  - **Mesuré dans l'app montée :** 3 lectures de moins à chaque ouverture. Chefin 35 → 32, Einsatzleiter 32 → 29, QM 28 → 25, même texte. **Le temps d'affichage ne change pas de façon nette.**
- **Planspiel :** COORD2 prête déjà les droits à son moteur (h97d). Il peut rester une lecture de trop : `supabase.js` démarre aussi dans le moteur et relit la table à la connexion. Vu chez le Zwilling, pas mesuré dans le Planspiel. Patch de deux lignes : `prets/SRV2-SCHNELL-motor.patch`, à poser sur `605196d3d00`.

## 2. Les refus 403
- `netz_cockpit_teil` : corrigé par 631000.
- `tagesbericht_vertretungsplan` : je ne le reproduis plus, pour aucun des 15 profils. SRV1 l'a corrigé (15930535216). Un banc le garde.

## 3. Les plus lents et les tables qui grossissent
Appels enregistrés de l'app, rejoués sur la base avec les dix migrations et 632000, une personne :
| Appel | ms |
|---|---|
| `tagesbericht_mein_zwilling_lesen` | 184 |
| `netz_automatik_heute` | 115 |
| `dokumente_koepfe_stand_seit` (8 Mo rendus) | 108 |
| `zwilling_autonomie_lesen` | 98 |
| `zwilling_ablauf_kontrolle` | 57 |

Aucun ne dépasse 300 ms. Je ne propose pas de les changer maintenant.

**Avec 200 000 lignes de journal et 90 000 avis inventés** (128 et 69 Mo) :
| Appel | Petit journal | Gros journal | Après 633000 |
|---|---|---|---|
| `verlauf_gezielt`, selon le profil | 8 | 318 à 766 | 39 à 100 |
| `verlauf_seite_brut` | 8 | 110 | pareil |
| `verlauf_seite` | 9 | 76 | pareil |
| `bestaetigung_erinnerungen_woche` | 4 | 42 | pareil |

Les avis ne ralentissent aucun appel mesuré.

**Journal (`event_log`) :** rangé par mois, et `s2_aufbewahrung_purgen` retire déjà chaque mois ce qui a plus de 6 mois. Rien à ajouter.
**Avis (`notifications`) :** la même tâche retire ceux de plus de 6 mois. Une autre tâche retire les avis lus de plus de 90 jours, mais sa clé `notifications:purge_gelesen_1216` n'est pas dans la liste des clés de production que j'ai. **Elle efface des données : au Chef de décider.** Comme les avis ne ralentissent rien, ce n'est pas pressé.

## 4. `app_state` : 202 Mo, ce sont les fichiers
**Ma première idée était fausse.** Je croyais à des photos de sauvegarde. Les nombres de production (COORD2, 23.12., 14:31) disent autre chose : aucune photo complète dans `backup:`.

| Production | Nombre | Taille |
|---|---|---|
| Fichiers `file:*` | 269 | 148 Mo sur 202, environ 73 % |
| dont octobre / novembre / décembre (jusqu'au 23) | 52 / 121 / 95 | 39 / 64 / 45 Mo |
| dont PDF / photos | | 104 / 42 Mo |
| Copies en trop du même fichier | 25 | 20 Mo |
| Tout le reste du magasin | 455 clés | 54 Mo |

**Pourquoi :** les clés `dateien_file` et `dateien_foto` sont sur « dual » en production. Chaque fichier est donc écrit deux fois : dans `app_state` et dans le stockage de fichiers (`kv-dateien`). Le passage vers le stockage, commencé le 27.10., s'est arrêté là. À ce rythme, le magasin prend environ 60 Mo par mois.

**Proposition, dans cet ordre :**
1. **Compter :** COORD2 lance `SRV2-SCHNELL-magasin-2.sql` (lecture seule). `sans_objet`, `taille_inconnue`, `autre_taille`, `abweichend` et `ohne_objekt` doivent être à 0. Sinon, l'outil existant `scripts/w2-kv/dateien-uebernahme.mjs` dépose ce qui manque ; il n'écrit jamais dans `app_state`.
2. **Lire dans le stockage :** `dateien_file` passe de « dual » à « storage », staging d'abord, avec l'accord du Chef (étapes dans `docs/EXT-28-STORAGE.md`, 6.5). Le code existe : il compare l'empreinte et relit le magasin au moindre écart. Retour : remettre « dual », effet immédiat. Les fichiers ne passent plus par la base à la lecture, mais **le magasin ne rétrécit pas encore**.
3. **Ne garder qu'un renvoi dans le magasin :** c'est le seul pas qui libère la place. **Il n'est pas écrit.** Il retire des octets de la base, donc il faut la décision du Chef, et une sauvegarde de nuit qui prend aussi le stockage de fichiers. Pas avant plusieurs jours sans écart au pas 2.

**Pas la peine d'y toucher :** ce qui est écrit à la fois dans le magasin et dans les tables (`state:dokumente` 2,6 Mo, `state:msgs` 1,6 Mo).
**Copies en trop :** l'app sait déjà ne ranger un fichier qu'une fois, mais seuls les Leistungsnachweise et l'AU s'en servent. N3 dit si de nouvelles copies arrivent encore ; je propose une correction seulement dans ce cas.
**Clé `sicherung:ohne_dateien_1223` :** elle ne corrige pas les 202 Mo d'aujourd'hui. C'est une précaution pour le jour où une photo complète serait prise. Elle peut rester éteinte.

## Tests
Les rouges restants ont été rejoués sur la base : ils y sont aussi.
| Lot | Joué | Résultat |
|---|---|---|
| Bancs neufs | 631000 : 7 ; 632000 : 4 ; 633000 : 4 ; photo : 5 | verts |
| 631000 et 632000, voisins | 412 fichiers, 6 851 tests | rouges restants : pareil sur la base |
| 633000, voisins | 138 fichiers, 1 597 tests | 4 rouges et 1 fichier qui ne se charge pas : pareil sur la base |
| Photo, voisins | 138 fichiers, 1 567 tests | 7 rouges : 2 venaient de moi, corrigés ; 5 pareils sur la base |
| 634000 et 635000 | bancs 5 et 5 ; voisins de 634000 : 8 fichiers, 125 tests | verts, un banc adapté ; `vertretung-pglite` attend la liste des migrations. Voisins de 635000 pas joués |
| Droits prêtés, voisins | 606 fichiers, 8 649 tests, puis 96 fichiers après la dernière correction | 40 rouges, tous pareils sur la base |
| Lage, voisins | 123 fichiers, 1 308 tests | 9 rouges : 1 venait de moi, corrigé ; les autres pareils sur la base |

- **Bancs existants changés :** `b6bis-wa-leser-garde` (une entrée ajoutée), `_patchStand.js` (sha d'`AuthGate.jsx`), `oeffnungsFenster.test.js` de S5 (11 essais ajoutés).
- **App d'aujourd'hui avec les migrations :** 633000 garde la même signature et la même réponse au caractère près ; personne n'appelle 632000 tant que la clé est éteinte ; pour 631000, le code de l'app et la clé passent en premier. L'app montée n'a été jouée qu'avec 632000.
- **Pas joués :** la suite entière, la préproduction, Berlin pour les bancs neufs. La production n'a pas été mesurée.
