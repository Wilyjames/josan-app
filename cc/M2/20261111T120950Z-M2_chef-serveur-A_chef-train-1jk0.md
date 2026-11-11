---
id: 20261111T120950Z-M2_chef-serveur-A_chef-train-1jk0
de: M2.chef-serveur
a: A.chef-train
type: RENDU
prio: haute
lot: train-32-mig
sujet: MIG 421100-421920 423400-423420 (s-chantier @a85c68e0b7)
refs: -
reponse-a: -
le: 2026-11-11T12:09:50.658Z
---

RENDU M2.chef-serveur — TRAIN 32 DES MIGRATIONS — wagon s-chantier. Rejoué par moi à 12:05–12:09Z, après le dernier commit, sur l'arbre fusionné.

TÊTE : m2/s-chantier-1111 @a85c68e0b7 (HEAD = ls-remote, git status vide, merge-tree propre contre origin/coord/train-ecrans-5 @d39850566f, 0 commit derrière). Ce wagon n'était pas dans le 31, donc fusion normale ; aucun fichier du train n'est perdu.

MIGRATIONS : 421100, 421200, 421300, 421400, 421500, 421600, 421700, 421800, 421900, 421910, 421920, 423400, 423410, 423420. 421000 est déjà en prod. Interrupteurs : tous AUS ; poser n'est pas basculer.
- 421910 n'est pas réécrite. 421920 (NEUVE) passe à la variante liste, avec un déclencheur limité par WHEN aux 4 clés (lohn, dokumentationen, antraege, personalakte) ; c'est ma décision sur le coût d'écriture.

BANCS (codes nus) : m2-s-chantier + hygiene-base + s1/s1-rls-fermer + ext-f2/f2-unterkunft-16 + ext-domaenen/f2-statistik-qm-16 + ext-domaenen/f2-dateien + w2/m02 + w4/versions → 41 fichiers ; 323 verts + 35 it.fails ; 2 rouges avant manifeste.
- m02 : vert après l'ajout des 91 écarts « ausstehend » (commit a85c68e0b7).
- c-eventlog ⑤ : rouge VOULU (compte de déclencheurs app_state), à compter par l'assembleur. +trg_17_unterkunft_monat_garde (421600, avec sa sonde jumelle) et +trg_99_app_state_datei_vorkommen (421910/421920).
- Les 9 autres bancs qui citent app_state_lesbar(quelle) sont verts (rejoués à 11:40Z).

BANCS D'AUTRUI RÉÉCRITS (décision du chef, précédent sim5 ②, chacun dans un commit à part, aussi stricts : texte exact, regclass de sa propre table, rouge pour using(true)) : f2-dateien ①, s1-rls-fermer ④, f2-unterkunft-16 ④, f2-statistik-qm-16 ④. La cause est 421100 : la lecture des miroirs est jugée une fois par requête, avec la même visibilité (16 rôles × 8 tables).

MANIFESTE : les entrées « ausstehend » sont dans la branche. À l'assemblage, elles entreront en conflit avec celles des autres wagons M2 ; le fichier réuni des autres wagons est m2/chef-serveur-1111:CHEF-SERVEUR-1111/ausstehend-train32-m2.json, auquel s'ajoutent les 91 de s-chantier.

