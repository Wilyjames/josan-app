# « Zuordnungsvorschläge suchen » au serveur : à compter avant de construire (23.12.2026)

**Constat** : pour les Tankbelege et les pièces jointes des Tankanfragen, cette recherche ne trouve rien, même quand tout concorde. La porter telle quelle au serveur donnerait le même rien, toutes les heures. Je ne l'ai donc pas encore construite.

## Ce que j'ai essayé
Avec le vrai code et des données inventées : 5 Tankbelege et 1 pièce jointe. La A-Nummer de la Baustelle est dans leur nom, et leur jour est un jour de la Baustelle. Inscription au registre, puis recherche : **0 proposition**, aucune des 6 pièces n'est même regardée.

## Pourquoi
1. La recherche ne prend que les pièces **sans aucun rattachement ouvert** (`vorschlagLauf.js`, « celles que rien ne vise »). Or l'inscription donne toujours un rattachement à ces pièces : « ce fichier appartient à ce Beleg » ou « à cette demande ». Ce n'est pas une Baustelle, mais la recherche s'arrête là.
2. Seuls les Tankbelege et les pièces des Anfragen entrent seuls au registre (`domaenen.js`). Ce sont exactement ceux de la règle 1.
3. Le lancement automatique reçoit un plan vide (`main.jsx`, `weeksLesen: () => []`). Même sans la règle 1, il ne pourrait pas proposer une Baustelle.
4. Le bouton « chercher » a bien le plan, mais il s'arrête aussi à la règle 1.

Restent les pièces inscrites autrement et sans rattachement. Je ne sais pas s'il y en a en production.

## Ce qu'il faut lire d'abord
`docs/plan-1217/compte2/besoins/blockaden-1223-LECTURE.sql`, une requête, des nombres seulement. La colonne « durchsuchbar » décide :
- **0 ou presque** : le même calcul au serveur ne sert à rien. Il faut d'abord corriger la règle 1.
- **beaucoup** : je porte le même calcul, prouvé par comparaison.

## Ma proposition
Corriger la règle 1 (un rattachement au Beleg lui-même ne compte pas comme « déjà rangé »), derrière une clé éteinte. **Mais pas avant d'avoir le nombre** : aujourd'hui, chaque proposition fait une cloche à la Verwaltung. Des centaines d'un coup recréeraient ce que le Chef a dénoncé. Donc, au serveur : une seule question groupée, et rien d'écrit sans un Ja.

## Comment ce sera fait
Le serveur sait déjà exécuter le code de l'app (`supabase/functions/ks-schaetz-waechter`, `netz-vorschlaege`). Le même calcul s'importe, il ne se recopie pas. Deux choses à savoir : ces fonctions se déploient à part, par COORD2, et `ks-schaetz-waechter` ne sait pas lire le plan quand il est dans les tables (`planung = tables`) ; il faudra écrire cette lecture.
