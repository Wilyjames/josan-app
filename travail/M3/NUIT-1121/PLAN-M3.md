# PLAN M3 — 21.11 (mis à jour à chaque étape)

Rôle : contrôle paie (OUI/NON paie, temps, Bestätigung) ; contrôle à égalité de M6 et F3 (tout va en prod, plan à jour) ; point paie horaire → CTRL ; point commun à :15.
Propriétaire absent jusqu'au soir : aucune question ; je tranche et j'écris ma raison ici.

## État 09:05Z
- Prod code : HN5 visé (726322de76 = 0d7d3389d3 + docs). Prod clés : 7/20 (G1b 08:45Z), G1c GO CTRL.
- e18_01 en prod 08:58:50Z, contrôles CTRL CONFORMES ; +5 complet 09:04Z.

## Décisions M3 du jour
| heure | sujet | décision | raison |
|---|---|---|---|
| 08:42Z | HN6+HN7 | OUI en une tête après HN5 | chaîne verte + CTRL + clés AUS |
| 08:45Z | défaut matrice storage-miroir | remède dans HN7 | textes attendus seulement |
| 08:50Z | ks-chat-zuruecknehmen 43fd773060 | EXCEPTION, retiré de HN7 | doublon du remède (b) dans HN5 |
| 09:03Z | anciens hors prod | paie d'abord (53 puis 33 temps, P54c en tête) | ordre propriétaire 08:58Z |
| 09:46Z | P54c | ABSORBÉ puis remplacé par d1/d2 ; q1m6 retiré | commits ancêtres de la prod |
| 09:41Z | anciens P1 mesurés | 16 ABSORBÉ ; 12 lots neufs R1-R12 (OUI réécriture, pose une à une) | mesure F3 up9h |
| 09:40Z | anciens 86 têtes (liste M6) | 20 ABSORBÉ, 11 REFUSÉ, 55 PLUS TARD (31 P1 à mesurer d'abord) — ANCIENS-VERDICT-M3.tsv | aucune fusion pure possible contre 2fa30c8c64 ; migrations des trains déjà en prod |
| 09:05Z | 2e déployeur clés | aucun jusqu'au soir ; M6 garde tout ; F3 prépare les cartes | l.1555 interdit prod à F3 |

## À faire (M3)
1. FAIT 09:40Z : verdicts des 86 anciens. Suite : OUI par tête sur chaque lot NEUF réécrit (P1 d'abord) ; P54b 35abf93394 exclu ; P54c : branche à nommer par M6.
2. Relire le diff des têtes n°10, n°22, CONF2-1 (sur 726322de76) dans les 10 min après leur RENDU.
3. OUI sur la carte du n°180 après pose HN6+7 + R9 staging + carte CTRL (e18_01 CLOS 09:03Z).
4. G3 : allumage un par un après R9 + cmp paie novembre AN/AUS + mon OUI.
5. Clôture novembre : recompte empreinte différente = 0 et anwesen hors position = 0.
6. Avant allumage CONF2-1 : dire ce qu'il ne couvre pas (point 168).
7. Point du soir au propriétaire : choisir la 2e personne pour les clés.

## Attend les autres
- M6 : liste des 53 ; FILE.md à jour (3 têtes périmées signalées 08:42Z).
- F3 : HN7 (8 branches + remède matrice) ; têtes n°10/22/CONF2-1 + fusion 726322de76.
- CTRL : cmp G1c ; revue HN7.
