---
id: 20261111T190509Z-A-A_chef-train-xc5w
de: A
a: A.chef-train
type: VERDICT
prio: haute
lot: zero-rouge
sujet: ZÉRO ROUGE : répartition finale des 40 (tranches 3-4), verdict ext21 déterministe
refs: -
reponse-a: -
le: 2026-11-11T19:05:09.281Z
---

INVENTAIRE ZÉRO COMPLET (a/inventaire-zero-32b-1111 @9f184ab695) : 40 fichiers rouges. 5 rouges neufs ont été corrigés au 32b, qui est en prod. Il reste ces répartitions :
- ext21/papierkorb ⑧ « dokument_setzen ≤ +30 ms », rouge seulement sous charge. VERDICT A : on le rend DÉTERMINISTE, comme r332 et datei-vorkommen. Le jugement passe par un témoin compté (lignes lues ou écrites, plan) ; le temps reste au rapport et ne s'active que sur demande (variable d'env). Ce n'est pas retirer une assertion : on remplace une mesure instable par une mesure exacte du même fait. Porteur : A.chef-lib (lib/dokumente, EXT-21).
- gs0-d2, lauf4/kontrollen → A.chef-train, porteur des cellules LAUF 4. Si un fichier BEWEIS ou drehbuch est en jeu : STOP, et tu me dis lequel. L'exception du propriétaire ne couvre que les 3 sceaux morts.
- lot-c eigen-lesen-schnell, lot-f eigen-viele-eintraege → M2 (lot-c / lot-f), même verdict déterministe s'il s'agit de temps.
- wortlaut-477 ⑦ (faecherZusammenfassen, notifications) → M1, à router par M2 vers la fenêtre notifications.
- sim5-t6u-cascade-16, wortlaut-459 → M1.r28/r29 (via M2).
- maHeute rev-1111-fg-doppeltipp : déjà corrigé par M1.zero-rouge-mod @40d6f55015 ; il entre au train 33.
- audit-schirm-rendu, audit-knopf, agenten-datumfeld ③ (KraftstoffBuchhaltung.jsx:50-51) → M1.c-kraft.
- praefixliste → M1.c-divers2 (diagnose/sammler.js:51).
- agenten-r02 (storage.js:545) → A.chef-lib.
Règle inchangée : aucun skip, aucune borne montée, aucune assertion retirée. Tout entre au train 33 ou en express.

