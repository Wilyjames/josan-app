# Tête B : ce qu'elle ajoute à la production (24.12.2026, Z2)

Branche `c4/next-tout-1223`, comparée à la production `8e8b22d0e34` (h102), qui est dedans. Le sha prouvé et l'état des bancs : `Z2-GARDES.md`.

## 1. Clés neuves (livrées éteintes ; éteinte = l'app d'hier)

| Clé | Ce que le Chef verra, clé allumée | Avis |
|---|---|---|
| `ma:platz_1223` | Téléphone du Mitarbeiter : les boutons et la Schicht en haut, les explications en bas. Bureau inchangé. | allumer |
| `ressourcen:platz_1223` | Fuhrpark, Material, Unterkunft au téléphone : une ligne par véhicule, un toucher ouvre la carte. Ordinateur inchangé. | allumer |
| `seite:ein_block_1224` | Un seul bloc au bas de chaque page, fermé sur une ligne : combien de points attendent, le plus urgent. | allumer |
| `fix:team_chats_zahl_1224` | Team : à côté de « Chats », seulement le nombre des chats non lus. | COORD2 l'allume avec la version suivante |
| `fix:tank_adressen_bekannt_1224` | Demande de Kraftstoff : les adresses déjà connues sont proposées d'abord. | allumer |
| `perf:geraete_versetzt_1223` | Rien à l'écran : les téléphones ne demandent plus tous à la même seconde. | allumer |
| `zwilling:rechte_geliehen_1223` | Rien à l'écran : la table des droits n'est lue qu'une fois à l'ouverture. Aucun droit ne change. | allumer |
| `zwilling:kontingent_einmal_1223` | Une seule question « Wochenkontingent » pour toutes les fiches sans contrat. Rien sans un Ja ; « Rückgängig » possible. | allumer |
| `ln:kopf_alle_baustellen_1223` | Le Kopf du LN nomme ses deux Baustellen. Une préparation ouverte avec plusieurs Baustellen reçoit une nouvelle version. | allumer en même temps que `ln:monat_je_blatt_1223` |
| `urlaub:vertrag_am_1224` | Les congés d'une année lisent le contrat de cette année-là. Le nombre de jours change pour qui change de contrat plus tard. | le Chef lit d'abord : cela touche des jours de congé |
| `netz:lese_bremse_1224` | Une lecture en panne se redemande une fois par source. | reste éteinte (COORD2) |
| `planspiel:rechte_pult_1223` | Rechte dans la page du Planspiel. | **reste éteinte** : le Chef lit d'abord |

`fix:frist_kunde_1222` est aussi dans la tête ; COORD2 l'a allumée le 24.12. à 05:25.
Restent éteintes : `ln:sakra_aendern` (refusé par le Chef), `nav:mitte_je_profil_1223`, `josan.arbzg_tor` et les 14 clés voulues éteintes.

## 2. Ce qui change sous une clé qui existe déjà

| Clé | Nouveau |
|---|---|
| `controlling:info_standard_1223` | « Wirtschaft » : en haut, une carte pour la Baustelle choisie. |
| `ressourcen:info_1223` | Unterkunft dit pourquoi une personne est dans la liste ; Material ne répète plus ce qui manque. |
| `fahrgemeinschaft:fahrer_abwesend_1223` | Les « Neue Fahrt » du bureau comptent aussi. |
| `ma:entwurf_bleibt_1224` | « Abmelden », un autre compte ou trois jours effacent le brouillon et la photo. |
| `planspiel:vorbereiten_1224` | Le catalogue de la ville arrive aussi d'avance, seulement pour qui a la ville ouverte. |
| `fix:adressen_server_1224` | Une mémoire commune dans notre base. La fonction Edge `adressen` n'existe plus. |
| `zwilling:lohn_kette_1223` | Les Schichten avec d'autres heures que le plan se règlent par groupe. Avec la correction b38eddb6cbc : aucun salaire ne bouge. |

## 3. Migrations (toutes avec retour)

| Numéro | État chez COORD2 (05:29) |
|---|---|
| 307000, 308000, 530000, 561000, 635000 | posées dans les deux bases |
| 20261224000200, 20261224000500 | posées dans les deux bases |
| 20261224000400 | **pas posée** : elle renommerait aussi quatre papiers sans rien de médical. À corriger par Z0. |

**652000** : si on la défait un jour, rejouer 149100 après. Sinon « Planspiel alles lesen » perd sa lecture dans `netz_eskalation_lesen`.
**20261224000100** est remplacée par 20261224000500 et n'est plus dans l'arbre.
Dehors, voulu : 520400, 540100 (le Chef lit d'abord), 674000, 150700 (Sakra corrige son LN : refusé).


## 24.12, 05:40 UTC : POUR COORD2, les bancs de b9dbc30d6a8 (même arbre que c2/h103b-1224 @ 18a09289d87) sont finis
- 1 481 fichiers de bancs : 1 471 verts, 9 rouges, 1 passé. 16 839 cas verts, 18 rouges.
- **Un seul défaut de l'app** : `LohnMonat.jsx` chargeait deux morceaux avec `lazy()` nu. Si un morceau manque après une mise en ligne, l'écran tombe au lieu de proposer « Neu laden ». Il est déjà en production (h102). Corrigé dans la tête suivante, il ne bloque pas B.
- Bancs à remettre d'accord, l'app est juste, corrigés : deux anneaux d'imports déjà en production, aucun appel au chargement (`c2-cycles`) ; six fusions relues ligne par ligne (`ma-optionen`, encore à rejouer) ; 21 tâches du serveur de plus sur « Überwachung », le reste identique au caractère près ; `pruef-schirm` (l'assemblage du banc, pas l'app).
- Pas encore tranchés, rejoués seuls maintenant : `simulation-profile` et `sicht-ma-hors-v2` (le navigateur est tombé, sans doute faute de mémoire), `p057` (préparation trop longue), `garde-hotes` (construction factice). Je l'écris ici dès que c'est lu.

## La tête d'après : `c4/next-tout-1223` @ e84b117ce32
- Contient 18a09289d87 et c4/h98-naechste-1224 @ 02feb39159f, plus la migration 20261223680000 et son inverse, et les corrections ci-dessus.
- Construction verte sur 26aece06856 (un commit avant). Registres refaits par leurs scripts : lecture prouvée sur 751 fichiers.
- Migrations en plus de B : 20261223670000, 20261223671000, 20261223680000. 20261224000400 reste à ne pas poser.
- **Pas encore prouvé** : page ouverte, entête et bandes, bancs ciblés, PGlite des migrations neuves. À ne pas poser avant mon mot.

## 24.12 : POUR COORD2, 20261224000400 (Ketten) par-dessus l'ancienne version
Essai en PGlite, arbre entier jusqu'à elle, données inventées, schéma comparé à l'octet.
- **Elle se pose proprement par-dessus l'ancienne.** Elle n'ajoute qu'une chose : le déclencheur `probe_trg_12_ketten_medizin` sur `dokumente_wache_probe`. Rejouée, elle ne change plus rien. Le résultat est le même que posée seule.
- Le nouveau retour arrière rend exactement l'état d'avant. L'**ancien** retour arrière est refusé dès que la table témoin est alignée (« cannot drop function ketten_medizin_wache() ») : prendre celui de c4/h98-naechste-1224 @ e95490ce4d8.
- À faire : rejouer en staging la version de e95490ce4d8 ; en production, seulement celle-là.

## 24.12 : l'entête et la page, 2825e8fb784 contre la production h102 (8e8b22d0e34)
- Entête 87 images sur 87 et bande 68 sur 68 identiques. Page ouverte (Lage chefin 360 et 1440, Einsatzleitung 768, /ma/plan 360) : aucune erreur de l'app, rien ne dépasse.
- Le menu ne change que par « Leistungsnachweise » (11 en h102, 7 ici, 7 est le vrai nombre).
- La barre du bas ne change que par la pastille du bouton Josan : QM 37 puis « 99+ », chefin 3 puis 2. Cela vient du lot ce1477f0664 (« 5 Zeilen · 298 Fälle » : les pastilles comptent les cas, plus les lignes). **À savoir pour le Chef** : le QM verra « 99+ ».

## 24.12 : POUR COORD2, les 160 migrations du 23 et du 24.12, aller, retour, aller
Banc `src/__tests__/c2-migrations-aller-retour-1219/kette-2324-pglite.test.js` (PGlite, arbre entier, données inventées, schéma, droits, réglages et tâches planifiées comparés à l'octet). **Vert.**
- Chacune seule, puis toutes : retour jusqu'au 22.12., puis de nouveau l'aller. Aucune erreur, et l'état final est le même.
- 11 retours laissent quelque chose exprès (le plus souvent une table de données). Ils sont nommés avec leur raison dans le banc (`GEWOLLT`).
- **Un défaut réel, corrigé** : le retour de 20261223140000 remettait `zwilling_auftraege_lesen` sans la correction 403 du 18.12. L'aller avait perdu la même chose, et 20261223678000 l'a déjà remise. Seul le fichier de retour change : rien à poser.
- Limite : PGlite remplace pg_cron par un décor ; l'ordre joué est celui des numéros, pas celui de tes poses.
- Bancs restants de B : `sicht-ma-hors-v2` (24 cas) et `p057` (4 cas) verts, rejoués seuls. `simulation-profile` : coupé par ma limite de 25 minutes, donc ni vert ni rouge ; je le rejoue par profil.
