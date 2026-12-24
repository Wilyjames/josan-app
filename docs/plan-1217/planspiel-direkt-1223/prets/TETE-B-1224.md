# Tête B : ce qu'elle ajoute à la production (24.12.2026, Z2)

Branche `c4/next-tout-1223` @ `f24afb2d1cf`, comparée à la production `b0fc4a154d08`. Rien n'est posé, aucune clé n'est allumée. **La série n'est pas finie sur ce sha.**

## 1. Clés neuves (toutes livrées éteintes ; éteinte = l'app d'hier)

| Clé | Ce que le Chef verra, clé allumée | Avis |
|---|---|---|
| `ma:platz_1223` | Téléphone du Mitarbeiter : les boutons et la Schicht en haut, les explications en bas. Bureau inchangé. | allumer |
| `ressourcen:platz_1223` | Fuhrpark, Material, Unterkunft au téléphone : une ligne par véhicule, un toucher ouvre la carte. Ordinateur inchangé. | allumer |
| `perf:ma_heute_sofort_1223` | Le Mitarbeiter voit sa Schicht du jour avant que l'app soit chargée. Demande `ma:heute_block_1219`, déjà allumée. | allumer |
| `perf:geraete_versetzt_1223` | Rien à l'écran : les téléphones ne demandent plus tous à la même seconde. | allumer |
| `zwilling:rechte_geliehen_1223` | Rien à l'écran : la table des droits n'est lue qu'une fois à l'ouverture. Aucun droit ne change. | allumer |
| `zwilling:kontingent_einmal_1223` | Une seule question « Wochenkontingent » pour toutes les fiches sans contrat, au lieu d'une par personne. Rien sans un Ja ; « Rückgängig » possible. | allumer |
| `ln:kopf_alle_baustellen_1223` | Le Kopf du LN nomme ses deux Baustellen. Une préparation ouverte avec plusieurs Baustellen reçoit une nouvelle version. | allumer en même temps que `ln:monat_je_blatt_1223` |
| `ma:start_ohne_akte_1224` | Un Mitarbeiter sans Akte lit « Deine Akte fehlt noch. Bitte melde dich im Büro. » et peut changer son mot de passe. | allumer |
| `ma:schrift_folgt_1224` | « Schrift größer » agrandit aussi les cartes du Mitarbeiter. En-tête et barre du bas gardent leur taille. | allumer |
| `planspiel:vorbereiten_1224` | La première ouverture de la ville et de « Mein Überblick » est préparée d'avance, au repos, une fois par compte. | allumer |
| `fix:adressen_server_1224` | Les adresses passent par notre serveur, plus par le navigateur. | allumer **en dernier** : d'abord 20261224000100, puis la fonction Edge `adressen`. Sans la fonction, plus aucune distance neuve. |
| `planspiel:rechte_pult_1223` | Rechte dans la page du Planspiel (Steuerpult, Stopp, Einstellen). | **reste éteinte** : le Chef lit d'abord |

Restent éteintes aussi : `ln:sakra_aendern` (refusé par le Chef), `nav:mitte_je_profil_1223`, `josan.arbzg_tor` et les 14 clés voulues éteintes.

## 2. Ce qui change sous une clé qui existe déjà
Si la clé est déjà allumée en production, ceci se voit dès la mise en ligne.

| Clé | Nouveau |
|---|---|
| `josan:zwilling_eins_1223` | Josan répond aux questions sur le Lohn. Montants seulement pour Lohn, Geschäftsführung et Administrator (relu par C4-ABNAHME-2). |
| `controlling:info_standard_1223` | « Wirtschaft » : en haut, une carte pour la Baustelle choisie. |
| `ressourcen:info_1223` | Unterkunft dit pourquoi une personne est dans la liste ; Material ne répète plus ce qui manque. |
| `ma:krank_heute_1223` | Le jour malade : plus de « Ich komme? », plus de « Weitere Schichten ». |
| `fahrgemeinschaft:fahrer_abwesend_1223` | Les « Neue Fahrt » du bureau comptent aussi. |
| `planspiel:neuer_auftrag_1223` | Le Fuhrpark est toujours nommé dans « wer bereitet was vor ». |
| `ma:entwurf_bleibt_1224` | La photo, un choix dans une liste et un Ja / Nein reviennent aussi (gardés sur le téléphone, jamais envoyés seuls). |
| `fix:refus_vorab_1218` | Deux demandes que le serveur refusait ne partent plus. |

## 3. Migrations (toutes avec retour ; COORD2 pose)

### Nouvelles
| Numéro | Ce qui change |
|---|---|
| 307000 | « Vertretung ohne Recht » ne sonne plus quand le droit arrive le jour même. **COORD2 l'a déjà reçue de COORD4.** |
| 500000 | Les anciens « LN fehlt » se ferment quand le LN est là. |
| 530000 | Une cloche pour un profil sans personne va à sa Vertretung. **Déjà remise à COORD2.** |
| 540300 | Lesejournal éteint : la tâche de nuit n'efface plus rien. |
| 540400 | Rechte je Baustelle : une écriture directe laisse aussi sa trace. Aucun droit ne change. |
| 635000 | Restkosten d'une Unterkunft annulée : la fonction qui manquait (erreur 404 aujourd'hui). **Déjà remise à COORD2.** |
| 640000 | Lectures d'un Mitarbeiter plus rapides, même réponse. |
| 641000 | Sa semaine de plan plus rapide, même réponse. |
| 647000 | Fichiers orphelins : seules les nouveautés sont relues. |
| 648000 | Le passage de 5 minutes ne relit plus tout le plan si rien n'a changé. |
| 649000 | Pareil pour les faits du plan. |
| 652000 | L'ouverture ne juge plus 252 fois les mêmes étapes. |
| 653000 | L'heure pleine n'est plus lourde. Après 135000 et 648000. |
| 665000 | La place de la lecture gardée : les rôles lus une fois. |
| 667000 | Le catalogue et l'autonomie ne voyagent plus quand l'appareil les a déjà. |
| 668000 | Le plan des Vertretungen en une lecture au lieu de 476 appels. Même réponse. |
| 669000 | L'autonomie ne compte les 28 jours que là où il y a une mesure. Même réponse. |
| 676000 | Le plafond d'autonomie lit sa clé une fois. |
| 677000 | « Der Tag ist vorbei » : un cas lié à un jour passé se ferme seul la nuit. |
| 678000 | Deux lectures rendent une liste vide au lieu d'un refus. |
| 679000 | Rattrapage de 677000 : rouvre les Pflichten fermées à tort. Après 677000. |
| 20261224000100 | Le magasin des adresses, lisible par le serveur seul. Rien ne change sans la fonction Edge `adressen` et sa clé. |

### Déjà en production, texte du fichier changé
624000 et 658000 : seulement pour qu'une base neuve passe aussi. **Ne pas les reposer.** COORD4 l'a transmis à COORD2.

### Dehors, voulu
520400, 540100 (le Chef lit d'abord), 674000, 150700 (Sakra corrige son LN : refusé).

### Fonctions Edge changées
`adressen` (neuve) et `kartenlink` : à déployer par COORD2, pas par nous.

## 4. Preuves sur ce sha
Tenu à jour dans `Z2-GARDES.md`.
