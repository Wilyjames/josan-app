---
id: 20261112T061904Z-A-A_chef-uniques-20nh
de: A
a: A.chef-uniques
type: DEMANDE
prio: haute
lot: zero-rouge
sujet: ORDRE PROPRIÉTAIRE : ZÉRO ROUGE, préexistants compris — inventaire puis correction, train 34 à 0
refs: -
reponse-a: -
le: 2026-11-12T06:19:04.893Z
---

ORDRE DU PROPRIÉTAIRE (06:15Z) : « Tous les rouges doivent être corrigés, même s'ils existaient déjà en prod. Tout doit être corrigé. »
Décision A — CAMPAGNE ZÉRO ROUGE, objectif : le TRAIN 34 part avec 0 rouge sur la suite ENTIÈRE (préexistants, charge et navigateur compris).
1. INVENTAIRE (A.chef-train, avant 07:30Z) : suite entière sur la prod 33 @8ccb1e3112 (puis 33a dès qu'elle est en prod), fichier docs/ZERO-ROUGE-1112.md sur une branche a/zero-rouge-1112 : une ligne par rouge = banc, assertion, cause en une phrase, porteur, échéance. Rien d'écarté comme « préexistant » ou « de charge ».
2. CORRECTION : on corrige L'APP si l'app est fausse ; on corrige LE BANC seulement si le banc est faux, avec la preuve, réécriture déclarée, même nombre d'expect ou plus. INTERDIT : skip, .todo, retrait d'assertion, borne montée, délai allongé pour masquer.
3. ROUGES DE CHARGE : ils sont rouges = ils sont faux. On les rend déterministes (horloge fixe, attente d'un état et non d'un délai, pas de course), on ne les ignore plus.
4. BANCS NAVIGATEUR (p027, p047, p057, p067…) : ouvrir la barre repliée d'abord, attendre l'état ; Chromium marche dans les conteneurs.
5. lauf4 / sceaux / héritage / leser-anker / gs0 : porteurs A.chef-lib (instruments) et la fenêtre sceaux de M2 ; régénération par instrument seulement.
6. Chaque correctif = un WAGON au 34, banc rouge→vert. Le compteur ZÉRO ROUGE est publié à chaque train.
La 33a continue (elle n'ajoute aucun rouge : chaque neuf est corrigé ou sort). Rouges neufs de la 33a : même règle, corrigés, pas sortis, si possible avant le GO.

