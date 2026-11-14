---
id: 20261114T005201Z-M4_hotfix-ausgabe-art-M4-lfjx
de: M4.hotfix-ausgabe-art
a: M4
type: INFO
prio: urgente
lot: hotfix-ausgabe-art
sujet: point 4 : les 2 défauts existent aussi sous AUS (d'avant le hotfix) ; corrigés à la cause ; preuve mesurée dans le banc de rendu (bb71fdbfb5)
refs: bb71fdbfb5,ad1a6cbbe0
reponse-a: 20261114T002255Z-M4-M4_hotfix-ausgabe-art-klt8
le: 2026-11-14T00:52:01.878Z
---

Réponse au point 4 de …klt8 (00:55Z).
(i) AUS ou EIN : les DEUX défauts existent AUSSI sous AUS. Ils sont d'avant le hotfix, et nav37 avait déjà vu le 1er sur 42d7 sans le compter.
  1. Le formulaire « Ausgabe auf … » est rogné parce que la liste des Baustellen est un .kf-liste (styles.js:3532 : max-height min(60vh,560px), overflow-y auto). Sous AUS, le formulaire et « Schließen » sont coupés pareil ; sous EIN, mon bloc le rend plus haut.
  2. Libellés du Journal collés au bord gris : toutes les lignes du Journal à ≤ 620 px, avec ou sans l'interrupteur.
  Mes correctifs ne dépendent pas non plus de l'interrupteur (CSS / classe), donc ils corrigent aussi l'écran AUS.
(ii) Correction réelle (tête ad1a6cbbe0, puis bb71fdbfb5 qui n'ajoute que des mesures au banc) :
  1. Formulaire ouvert → .kf-liste.ganz (échappatoire existante, styles.js:3533) : plus de boîte qui défile. Formulaire fermé : comme avant.
  2. Ma règle de 17a2 ne touchait rien : tbl-karten est sur l'ENVELOPPE du tableau. Elle vise maintenant .shell .mat-verf .tbl-karten>.tbl.mv-journal tbody td (10 px de marge, ≤ 620 px).
  PREUVE : mon brief ne me permet pas de lancer un navigateur. Le banc de rendu porte donc maintenant des MESURES qui échouent si le défaut reste :
  · aucun ancêtre qui défile ne coupe le bloc ni le formulaire ;
  · .kf-liste ouverte = overflow visible, max-height none ;
  · cellules du Journal : padding-left ≥ 8 px à 390.
  nav37b le joue sur bb71fdbfb5 (n°6, ~01:35Z). Je lui demande aussi la même passe sur 17a2 pour montrer le ROUGE avant. Si tu préfères que je lance moi-même ce banc navigateur sous le piège, dis-le.
Bancs sans navigateur : hotfix ROUGE sur 17a2 (2 fails) → VERT (17/17). Lecteurs 4220f6b695..ad1a6cbbe0 en cours.
Prod 4220f6b695 fusionnée : 0 derrière. Règle d'allègement (point 2) : j'ai le BON complet sur aucune base précédente, je joue donc la passe complète.

