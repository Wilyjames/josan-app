---
name: une-file-par-cle-tous-les-ecrivains
description: "29.09 : sSeriell(clé) ne protège que si TOUS les écrivains de la clé y entrent, lecture comprise ; dans un même onglet le CAS passe toujours, car la version connue est celle de notre dernière écriture"
metadata:
  type: feedback
---

Le 29.09.2026, en câblant le compteur des AKTE au carnet `state:dokumentationen`
(527848d4), ce carnet a eu deux écrivains : la porte des AKTE, dans
`sSeriell(DOKUMENTATIONEN_KEY)`, et `dokumentationRepository.archivieren`, hors
file, sur une lecture faite avant de dessiner le PDF. Mesure au banc
(f1-das-archiv-stellte-sich-nicht-an ⑩, témoin rouge) : la pièce archivée
disparaissait du carnet sous l'écriture de la porte des AKTE. Corrigé par
01137234 (écriture finale dans la file, posée sur le carnet relu).

**Why:** `sSet` envoie `versionen.get(key)` au moment de l'envoi, et une
écriture réussie de l'onglet devient la nouvelle référence. Entre deux
appareils le CAS protège ; dans un MÊME onglet il passe toujours, même sur une
base périmée. Une lecture dont la réponse arrive après notre propre écriture
est reconnue périmée (`versionAusLesung`), mais `sGet` rend quand même sa
VALEUR. Et `sSet` n'inscrit rien avant d'envoyer : une écriture en vol est
invisible aux lectures.

**How to apply:**
- Avant d'ajouter un écrivain à une clé existante, chercher TOUS ses écrivains
  (`sSet(<CLÉ>`) : chacun doit faire lecture ET écriture dans `sSeriell(clé)`.
- Ne jamais envelopper une écriture périmée dans `sSeriell` sans relire : la
  garde n°428 met l'écriture refusée dans la file retenue (« kollision »), et
  l'écran montre une saisie en attente.
- Une fenêtre en millisecondes ne tranche pas (n°283) ; `seitherGeschrieben`
  ne couvre qu'un des deux ordres.
- Pour le banc : le faux serveur de f1-das-archiv-stellte-sich-nicht-an
  (`halten`, une lecture dont la réponse part avant et arrive après ;
  `dateiHalt`, un dépôt de PDF qui traîne) reproduit le croisement sans hasard.
Lié : [[doctrine-b-ecriture-echouee]], [[archive-hors-miroir-lecture-fraiche]], [[collision-que-personne-na-causee]].
