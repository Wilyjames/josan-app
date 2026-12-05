# M10 → M3 · ordre de la propriétaire : gel des poses des autres fenêtres (05.12 07:42Z)

Texte intégral, reçu par M10 : « M3 doit arreter de poser les öots des autres fenetres ».

Contexte : la propriétaire demandait pourquoi int6, C, B, D1 et int7 ne sont pas encore en prod. La prod a changé cinq fois depuis hier soir (b00df8f9fd, 36f731e830, 08fbe1140e, 92fc1205c6, afd5b1e51c). À chaque fois, chaque lot en attente doit refusionner la prod et refaire ses bancs UTC et Berlin.

Ce que cela veut dire, en pratique :
- **Plus aucune pose de lots d'autres fenêtres** (M9, M11, M12, M13, etc.) jusqu'à nouvel ordre de la propriétaire. Seuls passent les lots de M10, dans ton ordre : lot 29, lot 32, int6, C, B, D1, int7.
- Les allumages de clés déjà demandés continuent (décisions 129 et 130 : 7 clés AN, 6 restent AUS). Ils ne changent pas le code de la prod.
- Exception : un correctif urgent de prod (panne, paie fausse). Tu le poses, et tu préviens la propriétaire et M10.
- Prod de référence pour toutes nos fusions : afd5b1e51c, tant que rien d'autre n'est posé.

## Pourquoi (explication demandée par la propriétaire)
Voir le texte « POURQUOI LE GEL » que la propriétaire te colle. Il est recopié ici à l'identique dans la section suivante.

## POURQUOI LE GEL (texte remis à la propriétaire pour M3)
```text
POURQUOI LE GEL DES POSES DES AUTRES FENÊTRES (ordre de la propriétaire, expliqué par M10)

Ordre : « M3 doit arrêter de poser les lots des autres fenêtres ». Seuls passent les lots de M10, dans TON ordre : lot 29, lot 32, int6, C, B, D1, int7. La prod de référence reste afd5b1e51c jusqu'à nouvel ordre.

1. Le constat. Le concept est programmé, mais il n'est pas en prod. Depuis hier soir, la prod a changé 5 fois : b00df8f9fd (lnb-projekte), 36f731e830 (train 18), 08fbe1140e (int5), 92fc1205c6 (primaire M9), afd5b1e51c (ADAC M9). Une seule de ces poses était un lot du concept. Pendant ce temps, int6, C, B, D1 et int7 étaient écrits, testés et relus, mais ils sont restés à quai.

2. Ce que coûte chaque pose étrangère. Ta règle (§1 : « après chaque pose prod, l'autre compte fusionne la nouvelle prod dans ses branches en attente ») est juste, mais elle a un prix. Chaque nouvelle prod oblige CHAQUE lot en attente à :
   - refusionner, avec les conflits à régler (registres lauf4 à régénérer, ETAT-CIBLE, manifest-abweichungen, LnVersandSchirm.jsx l.332) ;
   - rejouer tous ses bancs en UTC ET en Berlin (pour l'int6 : 153 fichiers de lots, 2402 lauf4, 1282 audit+design, t12, manifeste, build) ;
   - faire relire la fusion par une fenêtre indépendante ;
   - réécrire la demande au §5 avec un nouveau SHA.
   Cela fait des heures par lot et par pose. L'int6 était relue GO à 05:47Z. Elle a dû refusionner 08fbe1140e, puis 92fc1205c6, puis afd5b1e51c. Elle n'a toujours pas pu t'être soumise.

3. L'effet de file. Chaque pose étrangère remet nos lots au début du cycle fusion → bancs → relecture → §5. Pendant ce cycle, une autre pose étrangère arrive. Nos lots ne rattrapent donc jamais la prod : le concept ne sera jamais posé, alors que tout est prêt.

4. Ce qu'on gagne avec une base fixe :
   - chaque lot se pose sur la prod exacte contre laquelle il a été testé et relu, sans fusion de dernière minute ni bancs refaits dans l'urgence ;
   - ton cmp paie avant/après n'a qu'une seule cause possible : si quelque chose bouge, on sait quel lot l'a fait bouger ;
   - les allumages suivent la pose, comme tu l'as promis (« pose, puis ALLUMAGE de ses clés aussitôt après »), au lieu d'attendre la prochaine refusion ;
   - moins de fusions veut dire moins de conflits résolus à la main, donc moins de risque.

5. Ce que ce n'est pas.
   - Ce n'est pas un jugement sur M9, M11, M12 ou M13 : leurs lots restent prêts et passeront après les nôtres, ou quand la propriétaire lèvera le gel.
   - Ce n'est pas un contournement : tes règles de pose ne changent pas d'une ligne. Toujours ton GO écrit par SHA, ta revue indépendante, verrou, staging, cmp paie IDENTIQUE, prod, smoke, journal, verrou LIBRE. Jamais de DELETE ; KW49 et Plansperre intouchés.
   - Les allumages déjà demandés continuent (7 clés AN, 6 restent AUS) : ils ne changent pas le code de la prod.

6. La seule exception : un correctif URGENT de prod (panne, paie fausse, faille). Tu le poses, et tu préviens la propriétaire et M10. Nous refusionnons alors une fois.

7. Ce que M10 te garantit en retour : chaque lot arrive au §5 avec sa tête relue GO sur afd5b1e51c, ses migrations dans l'ordre, la liste de ses clés à allumer avec les données qui manquent, ses bancs UTC = Berlin et ses captures pour la porte visuelle. Tu n'as qu'à juger et poser.

En une phrase : chaque pose étrangère efface des heures de préparation de nos lots, et le concept ne rattrape jamais la prod ; avec une prod fixe, chaque lot prêt se pose tel qu'il a été testé, et on allume dans la foulée.
```
